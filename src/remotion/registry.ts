import type React from 'react';
import { AIElevatorPart1Video } from './compositions/AIElevatorPart1Video';
import { Ep01AiVsMlVsDlVideo } from './compositions/Ep01AiVsMlVsDlVideo';
import { Ep02AiWithoutMlVideo } from './compositions/Ep02AiWithoutMlVideo';
import { GradientDescent3DVideo } from './compositions/GradientDescent3DVideo';
import { Ep03PythonCommentsVideo } from './compositions/Ep03PythonCommentsVideo';
import { Ep04NeuralNetworkVideo } from './compositions/Ep04NeuralNetworkVideo';
import { Day03RagExplainer } from './compositions/Day03RagExplainer';
import { AiVideoAutomationReel } from './compositions/AiVideoAutomationReel';
import { AiVsAutomationEnglishVideo } from './compositions/AiVsAutomationEnglishVideo';
import { AiVsAutomationHinglishVideo } from './compositions/AiVsAutomationHinglishVideo';
import { CnnExplainerReel } from './compositions/CnnExplainerReel';
import { CursorVsWindsurfReel } from './compositions/CursorVsWindsurfReel';
import { DockerVsKubernetesVideo } from './compositions/DockerVsKubernetesVideo';
import { GooglePhotosFaceRecognitionVideo } from './compositions/GooglePhotosFaceRecognitionVideo';
import { HinglishClippingReel } from './compositions/HinglishClippingReel';
import { LinearSearchVideo } from './compositions/LinearSearchVideo';
import { XmlVsJsonVideo } from './compositions/XmlVsJsonVideo';
import {
  COMPOSITION_METADATA,
  type CompositionMetadataEntry,
} from './metadata';

export interface RegisteredComposition extends CompositionMetadataEntry {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: React.FC<any>;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const COMPONENT_MAP: Record<string, React.FC<any>> = {
  'ep04-neural-network-learning': Ep04NeuralNetworkVideo,
  'ep03-python-multiline-comments': Ep03PythonCommentsVideo,
  'gradient-descent-3d': GradientDescent3DVideo,
  'ep02-ai-without-ml': Ep02AiWithoutMlVideo,
  'ep01-ai-vs-ml-vs-dl': Ep01AiVsMlVsDlVideo,
  'day03-rag-explainer': Day03RagExplainer,
  'google-photos-face-recognition': GooglePhotosFaceRecognitionVideo,
  'ai-vs-automation-english': AiVsAutomationEnglishVideo,
  'ai-vs-automation-hinglish': AiVsAutomationHinglishVideo,
  'ai-elevator-part1': AIElevatorPart1Video,
  'linear-search-brute-force': LinearSearchVideo,
  'cnn-how-ai-sees-images': CnnExplainerReel,
  'cursor-vs-windsurf-reel': CursorVsWindsurfReel,
  'hinglish-clipping-pipeline': HinglishClippingReel,
  'ai-video-automation-reel': AiVideoAutomationReel,
  'xml-vs-json': XmlVsJsonVideo,
  'docker-vs-kubernetes': DockerVsKubernetesVideo,
};

export const COMPOSITION_REGISTRY: RegisteredComposition[] =
  COMPOSITION_METADATA.map((meta) => ({
    ...meta,
    component: COMPONENT_MAP[meta.id],
  })).filter((entry) => Boolean(entry.component));

export function getRegisteredComposition(
  id: string
): RegisteredComposition | undefined {
  return COMPOSITION_REGISTRY.find((c) => c.id === id);
}
