"use client";

import { handleRealtimeEvent } from "@/lib/voice/events";
import { useExperienceStore } from "@/lib/store/useExperienceStore";
import type { RealtimeServerEvent, RealtimeToken, VoiceClientEvents } from "@/lib/voice/types";

export class RealtimeVoiceClient {
  private pc: RTCPeerConnection | null = null;
  private dc: RTCDataChannel | null = null;
  private stream: MediaStream | null = null;
  private audio: HTMLAudioElement | null = null;
  private outputAudioContext: AudioContext | null = null;
  private outputMeterFrame: number | null = null;
  private pendingEvents: unknown[] = [];

  async connect(events: VoiceClientEvents = {}) {
    this.disconnect();
    const token = await this.fetchToken();
    const pc = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    });
    const audio = new Audio();
    audio.autoplay = true;
    audio.setAttribute("playsinline", "true");
    this.audio = audio;

    pc.ontrack = (event) => {
      audio.srcObject = event.streams[0];
      this.startOutputMeter(event.streams[0]);
      void audio.play().catch(() => undefined);
      events.onRemoteStream?.(event.streams[0]);
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === "failed" || pc.connectionState === "disconnected") {
        events.onEvent?.({ type: "connection.unstable" }, { sendEvent: (payload: unknown) => this.sendEvent(payload) });
      }
      if (pc.connectionState === "connected") {
        events.onEvent?.({ type: "connection.live" }, { sendEvent: (payload: unknown) => this.sendEvent(payload) });
      }
    };

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });
    this.stream = stream;
    pc.addTrack(stream.getAudioTracks()[0], stream);

    const dc = pc.createDataChannel("oai-events");
    this.dc = dc;
    dc.addEventListener("open", () => {
      for (const event of this.pendingEvents) {
        dc.send(JSON.stringify(event));
      }
      this.pendingEvents = [];
    });
    dc.addEventListener("message", (message) => {
      let event: RealtimeServerEvent;
      try {
        event = JSON.parse(message.data);
      } catch {
        return;
      }
      const bridge = { sendEvent: (payload: unknown) => this.sendEvent(payload) };
      events.onEvent?.(event, bridge);
      handleRealtimeEvent(event, bridge);
    });
    dc.addEventListener("close", () => {
      events.onEvent?.({ type: "connection.closed" }, { sendEvent: (payload: unknown) => this.sendEvent(payload) });
    });

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    await waitForIceGathering(pc);

    const response = await fetch("https://api.openai.com/v1/realtime/calls", {
      method: "POST",
      body: pc.localDescription?.sdp ?? offer.sdp,
      headers: {
        Authorization: `Bearer ${token.value}`,
        "Content-Type": "application/sdp",
      },
    });

    if (!response.ok) {
      this.disconnect();
      throw new Error("Realtime call setup failed.");
    }

    await pc.setRemoteDescription({ type: "answer", sdp: await response.text() });
    this.pc = pc;
    return token;
  }

  disconnect() {
    this.pendingEvents = [];
    this.stopOutputMeter();
    this.dc?.close();
    this.pc?.close();
    this.stream?.getTracks().forEach((track) => track.stop());
    if (this.audio) this.audio.srcObject = null;
    this.dc = null;
    this.pc = null;
    this.stream = null;
    useExperienceStore.getState().setVoiceOutputLevel(0);
  }

  sendEvent(event: unknown) {
    if (this.dc?.readyState === "open") {
      this.dc.send(JSON.stringify(event));
      return;
    }
    this.pendingEvents.push(event);
  }

  private async fetchToken(): Promise<RealtimeToken> {
    const response = await fetch("/api/realtime/session", { method: "POST" });
    if (!response.ok) {
      throw new Error("Voice session could not start.");
    }
    return response.json();
  }

  private startOutputMeter(stream: MediaStream) {
    this.stopOutputMeter();

    const AudioContextClass = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;

    try {
      const context = new AudioContextClass();
      const source = context.createMediaStreamSource(stream);
      const analyser = context.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.72;
      source.connect(analyser);

      const data = new Uint8Array(analyser.fftSize);
      const tick = () => {
        analyser.getByteTimeDomainData(data);
        let total = 0;
        for (const sample of data) {
          const centered = (sample - 128) / 128;
          total += centered * centered;
        }
        const rms = Math.sqrt(total / data.length);
        useExperienceStore.getState().setVoiceOutputLevel(Math.min(1, rms * 5.2));
        this.outputMeterFrame = window.requestAnimationFrame(tick);
      };

      this.outputAudioContext = context;
      this.outputMeterFrame = window.requestAnimationFrame(tick);
    } catch {
      useExperienceStore.getState().setVoiceOutputLevel(0);
    }
  }

  private stopOutputMeter() {
    if (this.outputMeterFrame !== null) {
      window.cancelAnimationFrame(this.outputMeterFrame);
      this.outputMeterFrame = null;
    }
    void this.outputAudioContext?.close().catch(() => undefined);
    this.outputAudioContext = null;
  }
}

export const realtimeVoiceClient = new RealtimeVoiceClient();

function waitForIceGathering(pc: RTCPeerConnection) {
  if (pc.iceGatheringState === "complete") return Promise.resolve();

  return new Promise<void>((resolve) => {
    const timeout = window.setTimeout(() => {
      pc.removeEventListener("icegatheringstatechange", onChange);
      resolve();
    }, 1800);

    function onChange() {
      if (pc.iceGatheringState === "complete") {
        window.clearTimeout(timeout);
        pc.removeEventListener("icegatheringstatechange", onChange);
        resolve();
      }
    }

    pc.addEventListener("icegatheringstatechange", onChange);
  });
}
