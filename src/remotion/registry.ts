import type React from 'react';
import { AIElevatorPart1Video } from './compositions/AIElevatorPart1Video';
import { Ep01AiVsMlVsDlVideo } from './compositions/Ep01AiVsMlVsDlVideo';
import { Ep02AiWithoutMlVideo } from './compositions/Ep02AiWithoutMlVideo';
import { GradientDescent3DVideo } from './compositions/GradientDescent3DVideo';
import { KnnExplainer20sVideo } from './compositions/KnnExplainer20sVideo';
import { MlAlgorithms3DIntroSilentVideo } from './compositions/MlAlgorithms3DIntroSilentVideo';
import { MlAlgorithms3DIntroSilentV2Video } from './compositions/MlAlgorithms3DIntroSilentV2Video';
import { MlDecisionTree3DSilentVideo } from './compositions/MlDecisionTree3DSilentVideo';
import { MlGradientDescent3DSilentVideo } from './compositions/MlGradientDescent3DSilentVideo';
import { Ep03PythonCommentsVideo } from './compositions/Ep03PythonCommentsVideo';
import { Ep04NeuralNetworkVideo } from './compositions/Ep04NeuralNetworkVideo';
import { Ep05RagExplainerVideo } from './compositions/Ep05RagExplainerVideo';
import { Ep05RagPart2Video } from './compositions/Ep05RagPart2Video';
import { Ep06TokenizationVideo } from './compositions/Ep06TokenizationVideo';
import { Ep07LangChainVideo } from './compositions/Ep07LangChainVideo';
import { Ep08OverfittingMlVideo } from './compositions/Ep08OverfittingMlVideo';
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
  'ep08-overfitting-ml': Ep08OverfittingMlVideo,
  'ep07-langchain': Ep07LangChainVideo,
  'ep06-tokenization': Ep06TokenizationVideo,
  'knn-explainer-20s': KnnExplainer20sVideo,
  'ml-algorithms-3d-v2-silent': MlAlgorithms3DIntroSilentV2Video,
  'ml-algorithms-3d-intro-silent': MlAlgorithms3DIntroSilentVideo,
  'ep05-rag-part2': Ep05RagPart2Video,
  'ep05-rag-explainer': Ep05RagExplainerVideo,
  'ml-decision-tree-3d-silent': MlDecisionTree3DSilentVideo,
  'ml-gradient-descent-3d-silent': MlGradientDescent3DSilentVideo,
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
