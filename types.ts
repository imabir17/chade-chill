export interface AudioChannelState {
  id: string;
  name: string;
  volume: number; // 0 to 1
  isMuted: boolean;
  isPlaying: boolean;
}

export interface SoundboardState {
  masterVolume: number;
  fogDensity: number; // Global Low Pass Filter frequency (inverted logic for UI)
  isRaidMode: boolean;
  isPlaying: boolean;
  channels: {
    dj: AudioChannelState;
    fannush: AudioChannelState;
    police: AudioChannelState;
    track1: AudioChannelState;
    track2: AudioChannelState;
  };
}

export type ChannelId = 'dj' | 'fannush' | 'police' | 'track1' | 'track2' | 'aunty' | 'potka';