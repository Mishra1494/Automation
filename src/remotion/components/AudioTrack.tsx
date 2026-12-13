import React from 'react';
import { Audio, staticFile } from 'remotion';

export interface AudioTrackProps {
  audioFile: string | null | undefined;
}

export const AudioTrack: React.FC<AudioTrackProps> = ({ audioFile }) => {
  if (!audioFile) {
    return null;
  }
  const normalized = audioFile.startsWith('/') ? audioFile.slice(1) : audioFile;
  return <Audio src={staticFile(normalized)} />;
};
