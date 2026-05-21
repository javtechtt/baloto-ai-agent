import type { GameId } from "@/types";

export interface RealtimeToken {
  value: string;
  expiresAt: number;
  model: string;
}

export interface VoiceClientEvents {
  onEvent?: (event: RealtimeServerEvent, client: { sendEvent: (event: unknown) => void }) => void;
  onRemoteStream?: (stream: MediaStream) => void;
}

export interface RealtimeServerEvent {
  type: string;
  delta?: string;
  transcript?: string;
  name?: string;
  arguments?: string;
  call_id?: string;
  item_id?: string;
  item?: {
    type?: string;
    name?: string;
    arguments?: string;
    call_id?: string;
  };
  [key: string]: unknown;
}

export interface VoiceToolArgs {
  gameId?: GameId;
  method?: string;
  numbers?: number[];
  superbalota?: number;
  pairs?: Array<{ color: string; number: number }>;
  enabled?: boolean;
  entryIndex?: number;
}
