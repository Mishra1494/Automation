export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;
export const VIDEO_FPS = 30;

export interface CueTiming {
  id: string;
  text: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
}

export interface WordTiming {
  word: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
}

export interface TimingsManifest {
  id: string;
  fps: number;
  durationSeconds: number;
  durationInFrames: number;
  audioFile: string | null;
  voiceId?: string;
  modelId?: string;
  generatedAt: string;
  mode: 'elevenlabs' | 'edge-tts' | 'estimated';
  cues: Record<string, CueTiming>;
  cueOrder: string[];
  words?: WordTiming[];
}

export interface DynamicSceneSpec {
  id: string;
  badgeLabel: string; // e.g. "01 / 03 • KNOWLEDGE LAB"
  title: string;
  glowColor: 'teal' | 'cyan' | 'purple' | 'emerald' | 'amber';
  activeTab: 'left' | 'right';
  insightText: string;
  cueId: string;
  kind: 'icon-stack' | 'code-compare' | 'bullet-cards';
  // For icon-stack
  icons?: Array<{
    label: string;
    accent: 'cyan' | 'pink' | 'purple' | 'amber';
    appearCueId?: string;
  }>;
  // For code-compare
  leftCode?: {
    title: string;
    lines: string[];
    highlightLines?: number[];
    highlightCueId?: string;
  };
  rightCode?: {
    title: string;
    lines: string[];
    highlightLines?: number[];
    highlightCueId?: string;
  };
  // For bullet-cards
  cards?: Array<{
    heading: string;
    body: string;
    accent: 'cyan' | 'pink' | 'purple' | 'amber';
    appearCueId?: string;
  }>;
}

export interface DynamicExplainerProps {
  id: string;
  leftTabLabel: string;
  rightTabLabel: string;
  scenes: DynamicSceneSpec[];
  timings: TimingsManifest;
}

export interface CompositionMetadataSummary {
  id: string;
  title: string;
  description: string;
  prompt: string;
  kind: 'custom-tsx' | 'dynamic-spec';
  durationInFrames: number;
  durationSeconds: number;
  fps: number;
  width: number;
  height: number;
  audioFile: string | null;
  voiceMode: 'elevenlabs' | 'edge-tts' | 'estimated';
  narrationScript: string;
  cues: Record<string, CueTiming>;
  cueOrder: string[];
  hasRenderedMp4?: boolean;
}
