import { soundRegistry, type SoundId } from "@/lib/audio/sounds";

export class AudioEngine {
  private context: AudioContext | null = null;
  private gain: GainNode | null = null;
  private ambienceGain: GainNode | null = null;
  private ambienceNodes: OscillatorNode[] = [];

  async ensure() {
    if (typeof window === "undefined") return;
    if (!this.context) {
      this.context = new AudioContext();
      this.gain = this.context.createGain();
      this.gain.gain.value = 0.35;
      this.gain.connect(this.context.destination);
      this.ambienceGain = this.context.createGain();
      this.ambienceGain.gain.value = 0;
      this.ambienceGain.connect(this.gain);
    }

    if (this.context.state === "suspended") {
      await this.context.resume();
    }
  }

  setVolume(volume: number) {
    if (this.gain) this.gain.gain.value = volume;
  }

  async setAmbience(enabled: boolean, volume: number) {
    await this.ensure();
    if (!this.context || !this.ambienceGain) return;

    this.setVolume(volume);

    if (enabled && this.ambienceNodes.length === 0) {
      const low = this.context.createOscillator();
      const high = this.context.createOscillator();
      low.frequency.value = 58;
      high.frequency.value = 116;
      low.type = "sine";
      high.type = "triangle";
      low.connect(this.ambienceGain);
      high.connect(this.ambienceGain);
      low.start();
      high.start();
      this.ambienceNodes = [low, high];
    }

    const target = enabled ? 0.018 : 0;
    this.ambienceGain.gain.cancelScheduledValues(this.context.currentTime);
    this.ambienceGain.gain.linearRampToValueAtTime(target, this.context.currentTime + 0.8);

    if (!enabled) {
      window.setTimeout(() => {
        if (!this.ambienceGain || this.ambienceGain.gain.value > 0.001) return;
        this.ambienceNodes.forEach((node) => node.stop());
        this.ambienceNodes = [];
      }, 1000);
    }
  }

  async play(id: SoundId, enabled: boolean, volume: number) {
    if (!enabled) return;
    await this.ensure();
    if (!this.context || !this.gain) return;

    this.setVolume(volume);
    const sound = soundRegistry[id];
    const oscillator = this.context.createOscillator();
    const envelope = this.context.createGain();
    oscillator.frequency.value = sound.frequency;
    oscillator.type = "sine";
    envelope.gain.value = sound.gain;
    envelope.gain.exponentialRampToValueAtTime(0.0001, this.context.currentTime + sound.duration);
    oscillator.connect(envelope);
    envelope.connect(this.gain);
    oscillator.start();
    oscillator.stop(this.context.currentTime + sound.duration);
  }
}

export const audioEngine = new AudioEngine();
