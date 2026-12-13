import React from 'react';
import { Composition } from 'remotion';
import type { TimingsManifest } from '../lib/types';
import { COMPOSITION_REGISTRY } from './registry';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {COMPOSITION_REGISTRY.map((comp) => (
        <Composition
          key={comp.id}
          id={comp.id}
          component={comp.component}
          durationInFrames={comp.timings.durationInFrames}
          fps={comp.fps}
          width={comp.width}
          height={comp.height}
          defaultProps={comp.defaultProps}
          calculateMetadata={({ props }) => {
            const timings = (props?.timings as TimingsManifest | undefined) ?? comp.timings;
            return {
              durationInFrames: Math.max(30, timings.durationInFrames),
              fps: timings.fps || comp.fps,
            };
          }}
        />
      ))}
    </>
  );
};
