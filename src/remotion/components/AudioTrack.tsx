import React from 'react';
import { Audio, staticFile } from 'remotion';

export interface AudioTrackProps {
  audioFile: string | null | undefined;
  volume?: number | ((frame: number) => number);
  loop?: boolean;
  startFrom?: number;
  endAt?: number;
}

export const AudioTrack: React.FC<AudioTrackProps> = ({
  audioFile,
  volume,
  loop,
  startFrom,
  endAt,
}) => {
  if (!audioFile) {
    return null;
  }
  const normalized = audioFile.startsWith('/') ? audioFile.slice(1) : audioFile;
  return (
    <Audio
      src={staticFile(normalized)}
      volume={volume}
      loop={loop}
      startFrom={startFrom}
      endAt={endAt}
    />
  );
};
