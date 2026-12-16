import {
  VIDEO_FPS,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
  type TimingsManifest,
} from '../lib/types';
import xmlVsJsonTimings from './timings/xml-vs-json.timings.json';
import dockerVsKubernetesTimings from './timings/docker-vs-kubernetes.timings.json';
import aiVideoAutomationTimings from './timings/ai-video-automation-reel.timings.json';
import hinglishClippingTimings from './timings/hinglish-clipping-pipeline.timings.json';
import cursorVsWindsurfTimings from './timings/cursor-vs-windsurf-reel.timings.json';
import cnnTimings from './timings/cnn-how-ai-sees-images.timings.json';
import linearSearchTimings from './timings/linear-search-brute-force.timings.json';
import aiElevatorPart1Timings from './timings/ai-elevator-part1.timings.json';
import aiVsAutomationHinglishTimings from './timings/ai-vs-automation-hinglish.timings.json';
import aiVsAutomationEnglishTimings from './timings/ai-vs-automation-english.timings.json';
import googlePhotosFaceTimings from './timings/google-photos-face-recognition.timings.json';
import day03RagTimings from './timings/day03-rag-explainer.timings.json';
import ep01AiMlDlTimings from './timings/ep01-ai-vs-ml-vs-dl.timings.json';
import ep02AiWithoutMlTimings from './timings/ep02-ai-without-ml.timings.json';
import gradientDescent3dTimings from './timings/gradient-descent-3d.timings.json';
import ep03PythonTimings from './timings/ep03-python-multiline-comments.timings.json';
import ep04NnTimings from './timings/ep04-neural-network-learning.timings.json';
import ep05RagTimings from './timings/ep05-rag-explainer.timings.json';
import ep05RagPart2Timings from './timings/ep05-rag-part2.timings.json';
import ep06TokenizationTimings from './timings/ep06-tokenization.timings.json';
import ep07LangChainTimings from './timings/ep07-langchain.timings.json';
import ep08OverfittingMlTimings from './timings/ep08-overfitting-ml.timings.json';
import knnExplainer20sTimings from './timings/knn-explainer-20s.timings.json';

export interface CompositionMetadataEntry {
  id: string;
  title: string;
  description: string;
  prompt: string;
  kind: 'custom-tsx' | 'dynamic-spec';
  fps: number;
  width: number;
  height: number;
  narrationScript: string;
  timings: TimingsManifest;
  defaultProps: Record<string, unknown>;
}

export const XML_VS_JSON_PROMPT =
  'Create a 30s vertical explainer comparing XML and JSON with neon icon cards, side-by-side code comparison with highlighted matching fields, and a clear takeaway.';

export const XML_VS_JSON_SCRIPT = `[[cue:s1_xml]] XML and JSON are both ways to structure data for sharing between systems.
[[cue:s1_json]] They look different, but serve the same purpose.
[[cue:s2_xml]] For example, a book record in XML uses tags like book, title Example, and author Jane Doe.
[[cue:s2_json]] In JSON, the same record uses clean key-value pairs.
[[cue:s2_highlight]] Notice how both represent the exact same title field and value.
[[cue:s3_json]] JSON is often shorter and easier to read in code,
[[cue:s3_xml]] while XML supports more complex data types and metadata. Choose based on your system needs.`;

export const DOCKER_VS_K8S_PROMPT =
  'Create a 30s vertical explainer comparing Docker and Kubernetes with container vs orchestration cards, side-by-side docker run vs Deployment YAML with highlighted scaling lines, and when to use each.';

export const DOCKER_VS_K8S_SCRIPT = `[[cue:s1_docker]] Docker packages your app into a single portable container.
[[cue:s1_k8s]] Kubernetes orchestrates containers at scale.
[[cue:s2_docker]] With Docker, one command runs a single container on port 3000.
[[cue:s2_k8s]] In Kubernetes, a Deployment YAML defines your cluster state.
[[cue:s2_highlight]] Replicas three automatically scales and self-heals your app.
[[cue:s3_docker]] Use Docker for local dev and single hosts,
[[cue:s3_k8s]] and Kubernetes for auto-scaling across multi-node clusters.`;

export const AI_VIDEO_AUTOMATION_PROMPT =
  'Create a high-retention 30-35s 9:16 Instagram Reel explaining how to automate viral explainer videos with AI, featuring a 0-3s pattern-interrupt hook, 3 fast chapters with 2.5-3.5s transitions, and a Follow + Comment WORKFLOW CTA.';

export const AI_VIDEO_AUTOMATION_SCRIPT = `[[cue:hook]] Stop spending 6 hours editing Reels.
[[cue:hook_sub]] One prompt builds this automatically.
[[cue:c1_manual]] Manual editing wastes hours on timelines.
[[cue:c1_ai]] Instead, an AI skill writes React scenes.
[[cue:c2_voice]] ElevenLabs creates voice with word timestamps.
[[cue:c2_highlight]] Code highlights lock to the exact frame.
[[cue:c3_render]] FFmpeg renders crisp 1080p vertical MP4s.
[[cue:c3_scale]] Ship daily Reels from one text prompt.
[[cue:cta_follow]] Follow for more AI and dev breakdowns,
[[cue:cta_comment]] and comment 'WORKFLOW' below—I'll send you the complete step-by-step PDF.`;

export const HINGLISH_CLIPPING_PROMPT =
  'Create a 1080x1920 30fps Hinglish Instagram Reel explaining how to automate a video clipping channel using yt-dlp, ClipsAI, Postiz, and Claude Code, with karaoke captions and 3-step pipeline tracker.';

export const HINGLISH_CLIPPING_SCRIPT = `[[cue:hook_video]] Clipping channel start karne ka plan hai?
[[cue:hook_repos]] Toh pehle ye teen GitHub repositories dekh lo.
[[cue:hook_flow]] Ye teen open-source tools milkar aapka shorts aur reels creation workflow
[[cue:hook_automate]] kafi had tak automate kar sakte hain!
[[cue:ytdlp_intro]] Number ek, YT-DLP.
[[cue:ytdlp_cmd]] Kisi supported YouTube video ya stream ka link do aur ye uska video download kar sakta hai.
[[cue:ytdlp_done]] Matlab editing ke liye raw footage ready.
[[cue:clips_intro]] Number do, Clips.ai.
[[cue:clips_analyze]] Ye long videos ko analyze karke, transcript ke basis par potential clips identify kar sakta hai,
[[cue:clips_trim]] unhe trim kar sakta hai aur
[[cue:clips_reframe]] vertical format mein reframe bhi kar sakta hai.
[[cue:postiz_intro]] Number teen, Postiz.
[[cue:postiz_manual]] Ab ready clips ko alag-alag social media platforms par manually upload karne ki zarurat nahi.
[[cue:postiz_schedule]] Postiz se multiple platforms par posts schedule aur manage kar sakte ho.
[[cue:claude_intro]] Lekin asli magic hai Claude Code!
[[cue:claude_prompt]] In teeno repositories ko ek workflow mein integrate karne ke liye, Claude code ko bolo: "Build an automated video clipping and publishing pipeline using these three repositories."
[[cue:claude_pipeline]] Ye setup karne ke baad aapke paas ek workflow ho sakta hai, jo video download kare, clips generate kare aur publishing ke liye posts prepare ya schedule kare!
[[cue:cta_comment]] Teeno GitHub links chahiye? Comment karo "Clip".
[[cue:cta_save]] Video save karo aur apne clipping wale dost ko share kar do.
[[cue:cta_follow]] Follow kar lo daily AI automation aur GitHub hacks ke liye!`;

export const CURSOR_VS_WINDSURF_PROMPT =
  'Create a 1080x1920 30fps Hinglish Instagram Reel comparing Cursor vs Windsurf with zero logos/watermarks, strict Instagram safe zones, karaoke captions, and 5 animated rounds.';

export const CURSOR_VS_WINDSURF_SCRIPT = `[[cue:hook_split]] Abhi bhi VS Code pe manually code likh rahe ho?
[[cue:hook_battle]] Cursor aur Windsurf ne coding ka game poora badal diya hai—par dono mein se kaunsa best hai?
[[cue:r1_title]] Pehla difference: Speed aur Autocomplete.
[[cue:r1_cursor]] Cursor ka Tab prediction next-level hai—ye aapka agla poora edit aur cursor jump pehle hi predict kar leta hai.
[[cue:r1_windsurf]] Windsurf fast hai, par multi-line jump prediction mein Cursor abhi bhi king hai.
[[cue:r2_title]] Doosra difference: Large Codebase understanding.
[[cue:r2_windsurf]] Yahan Windsurf ka Cascade agent baazi maar leta hai—ye bina manual file tagging ke poore project ka context khud samajh kar multi-file changes run karta hai.
[[cue:r3_price]] Teesri cheez: Pricing. Windsurf fifteen dollars per month se start hota hai, jabki Cursor twenty dollars ka hai.
[[cue:r3_verdict]] Simple rule: Fast daily coding ke liye Cursor lo, aur bade full-stack projects ke liye Windsurf!
[[cue:cta_pdf]] Aur seekhna hai ki in dono ko pro level pe kaise use karein?
[[cue:cta_comment]] Neeche comment karo "PDF", aur main aapko complete setup aur prompts guide DM kar dunga—aur follow zaroor kar lena!`;

export const CNN_EXPLAINER_PROMPT =
  'Create a 1080x1920 30fps Manim-style Hinglish Reel explaining How CNNs Actually See Images using progressive 16x16 diamond sword pixel-grid, 3x3 sliding convolution, 3D isometric feature maps, hierarchical layers, classifier bars, and looping PDF CTA.';

export const CNN_EXPLAINER_SCRIPT = `[[cue:hook]] AI ko aapki photo nahi dikhti—sirf numbers ka ek grid dikhta hai!
[[cue:pixels]] Jab hum neighboring pixels ke ek chhote group ko dekhte hain, toh ek local pattern milta hai.
[[cue:conv]] Aur jab ek chhota filter poore image par slide karke us pattern ko detect karta hai—ise kehte hain Convolution!
[[cue:fmaps]] Alag-alag patterns detect karne ke liye AI alag-alag filters seekhta hai, jisse bante hain Feature Maps—aur inhe stack karne par banti hai ek Convolutional Layer!
[[cue:layers]] Jab aisi kai convolutional layers ko stack kiya jata hai, toh network pehle edges, phir textures, shapes, aur finally complex visual features samajhne lagta hai.
[[cue:predict]] In saare features ko combine karke network predict karta hai ki image mein kya hai—aur yahi hai Convolutional Neural Network!
[[cue:cta]] Deep Learning aur CNNs ko zero se master karna hai? Neeche comment karo "PDF", main aapko complete visual notes DM kar dunga—aur follow zaroor kar lena!`;

export const LINEAR_SEARCH_PROMPT =
  'Create a 20s 1080x1920 30fps Hinglish explainer on the Linear Search brute-force algorithm with Indian male voice, @remotion/captions karaoke, animated index scanning, and O(n) complexity verdict.';

export const LINEAR_SEARCH_SCRIPT = `[[cue:hook]] Unsorted array mein target element kaise dhoondhein?
[[cue:brute]] Brute force yaani Linear Search! Index zero se ek-ek karke har element ko target se match karo.
[[cue:match]] Jab value mil jaaye, index return kar do.
[[cue:complexity]] Time complexity hoti hai O(n)!`;

export const AI_ELEVATOR_PART1_PROMPT =
  'Build a 9:16 explainer video called "Is Your Elevator AI?" contrasting fixed-rule automation (elevator) against data-driven AI (face unlock / chatbot) with 3 lab scenes and male voiceover.';

export const AI_ELEVATOR_PART1_SCRIPT = `[[cue:s1_a]] Is your elevator AI? Many people think so.
[[cue:s1_b]] A basic elevator follows fixed rules. If button five is pressed, go to floor five.
[[cue:s2_left]] Automation gives the same output for the same input, every time.
[[cue:s2_right]] AI learns from data. Your phone's face unlock gets better as it sees more of your face.
[[cue:s2_highlight]] Automation: fixed if-then rules. AI: learns from examples.
[[cue:s3_a]] Simple test: does it improve with more data? If not, it's automation.
[[cue:s3_b]] Automation follows rules. AI learns from data. Comment one device you think is AI.`;

export const AI_VS_AUTO_HINGLISH_PROMPT =
  'Create a brisk Hinglish Reel explaining AI vs Automation vs Machine Learning using the elevator example and research.txt brief, with Indian male voice (+16% rate) and @remotion/captions.';

export const AI_VS_AUTO_HINGLISH_SCRIPT = `[[cue:hook]] Tumhara elevator khud decide karta hai kis floor pe jaana hai... but kya woh AI hai?
[[cue:s1_auto]] Not really! Most elevators bas pre-programmed instructions follow karte hain. No learning, no intelligence — just automation!
[[cue:s2_ai]] AI tab hota hai jab machines data se patterns identify karke predictions, recommendations ya decisions generate karti hain.
[[cue:s3_examples]] Jaise phone ka face unlock, Netflix recommendations, ya ChatGPT. Ye sab AI ke examples hain!
[[cue:s4_diff]] Simple difference samjho: Automation follows fixed rules. AI uses data aur inference to handle tasks intelligently.
[[cue:s5_ml]] Machine Learning, AI ka ek subset hai, jahan systems training data se patterns learn karte hain. Matlab, all ML is AI, but all AI is not ML!
[[cue:ending]] Toh yaad rakho — har smart machine AI nahi hoti! Smart lagna aur actually AI use karna, dono alag cheezein hain. Follow for more AI, simply explained!`;

export const AI_VS_AUTO_ENGLISH_PROMPT =
  'Create an energetic 9:16 English Instagram Reel explaining AI vs Automation vs Machine Learning using ElevenLabs male voice (Adam, Reels-mastered 1.25x + loudnorm) and the 7-scene storyboard from research.txt.';

export const AI_VS_AUTO_ENGLISH_SCRIPT = `[[cue:s1_hook]] Your elevator knows which floor to take you to... automatically. But does that mean it's using AI?
[[cue:s2_auto]] Actually, no. Most elevators just follow fixed instructions. They don't learn or adapt from data—they're just automated machines.
[[cue:s3_ai]] Real AI systems infer patterns from data. For example, face-recognition on your phone or a chatbot like ChatGPT learn from examples to improve their output.
[[cue:s4_diff]] The difference is rules versus learning. Automation executes the same rules every time, but AI learns and adapts to new inputs.
[[cue:s5_quote]] As one source explains, automation follows "predefined rules" while AI "learns and adapts".
[[cue:s6_ml]] Machine Learning—a subset of AI—trains on data to improve. A calculator or fixed-timer traffic light don't improve themselves at all. Remember: all ML is AI, but not all AI is ML.
[[cue:s7_outro]] So, in summary: just because a machine acts 'smart' doesn't make it AI. AI means data-driven intelligence, not just automation. Follow for more AI explained simply!`;

export const GOOGLE_PHOTOS_FACE_PROMPT =
  'DAY 2: How does Google Photos recognise your face? 9:16 Instagram Reel (~55-60s) with cinematic dark obsidian theme, white typography, electric-blue highlights, real reference portrait variations, 3D face embedding coordinate space, ElevenLabs Reel-speed male voiceover, and ambient + click/whoosh SFX.';

export const GOOGLE_PHOTOS_FACE_SCRIPT = `[[cue:s1_question]] How does Google Photos recognise your face,
[[cue:s2_challenge]] even when you're older, wearing glasses, or photographed from a completely different angle?
[[cue:s3_obvious]] You might think it simply compares your eyes, nose, and mouth with another photo.
[[cue:s4_appearance]] But think about it. Change the lighting, turn your face sideways, wear glasses, or grow a beard,
[[cue:s5_failure]] and the same face can look completely different. Comparing pictures directly wouldn't be reliable.
[[cue:s6_ml]] This is where machine learning comes in.
[[cue:s7_embedding]] A face recognition model converts a face into a numerical representation.
[[cue:s8_intro]] In computer vision, this is commonly called a face embedding.
[[cue:s8_space]] Think of it like giving every face a position in a huge mathematical space. Faces that belong to the same person should have similar representations, even if the photos look different.
[[cue:s9_gphotos]] Google Photos uses numerical face models to estimate which faces are likely to belong to the same person, then groups those photos together.
[[cue:s10_clues]] And here's something even more interesting: Google says it can sometimes use clues like photos taken close together in time or the same clothing to group pictures,
[[cue:s10_hidden]] even when someone's face isn't visible.
[[cue:s11_takeaway]] So Google Photos isn't searching for an identical picture of your face. It's estimating whether two different pictures represent the same person.
[[cue:s12_closing]] That's machine learning working behind a feature you probably use every day.`;

export const DAY03_RAG_PROMPT =
  'Day 03 Reel — What is RAG? How is it different from fine-tuning? Minimal dark technical explainer (#0a0a0a, white text, electric blue #2f7bff highlights), @mlexplainer persistent chrome, 6 scenes + end card, ElevenLabs male voice.';

export const DAY03_RAG_SCRIPT = `[[cue:s1_hook]] Ask an AI about your company's refund policy, and it answers confidently. But it has never read that policy. So how does it know?
[[cue:s2_intro]] There are two ways to make an AI work with your data.
[[cue:s2_finetune]] Fine-tuning changes the model itself.
[[cue:s2_rag]] RAG gives it the right documents at the moment it answers.
[[cue:s3_acronym]] RAG stands for Retrieval-Augmented Generation.
[[cue:s3_retrieve]] Retrieve the relevant information.
[[cue:s3_augment]] Augment the prompt with it.
[[cue:s3_generate]] Generate the answer.
[[cue:s4_split]] First, long documents are split into small chunks.
[[cue:s4_search]] Each chunk is searched on its own, so a question can reach just the part it needs.
[[cue:s5_policy]] Say a policy document says returns take 7 days, refunds go to the original payment method, and delivery takes 3 to 5 days.
[[cue:s5_pull]] A question about refunds pulls only the refund chunk.
[[cue:s6_answer]] The model answers from that chunk, not from memory.
[[cue:s6_update]] Update the policy document, and the answer changes. No retraining needed. That is why RAG is so practical.`;

export const EP01_AI_ML_DL_PROMPT =
  'Create a 9:16 (1080x1920, 30fps, ~62s) motion-graphics explainer video titled "AI vs ML vs DL" as Episode 1 of MLEXPLAINER with Interview hook, Common Misconception, AI robot, ML house prices, Deep Neural Network, nested hierarchy circles, cliffhanger CTA, and ElevenLabs Reel male voice.';

export const EP01_AI_ML_DL_SCRIPT = `[[cue:interview_hook]] An interviewer asked, "What is the difference between AI, Machine Learning, and Deep Learning?"
[[cue:misconception]] The candidate replied, "Sir, aren't all three basically the same thing?" The interviewer smiled and said, "That is the biggest confusion of all. Let's break it down."
[[cue:ai_section]] First, Artificial Intelligence, or AI. It enables machines to perform tasks that normally require human intelligence—such as reasoning, problem solving, and decision making.
[[cue:ml_section]] Next, Machine Learning. It is a subset of AI where machines learn patterns from data to make predictions—for example, predicting house prices from historical data.
[[cue:dl_section]] Now, Deep Learning. It is a subset of Machine Learning that uses multi-layered neural networks to learn complex patterns—like face recognition and object detection in self-driving cars.
[[cue:hierarchy_recap]] So remember: AI is the broadest concept. Inside AI sits Machine Learning. And inside Machine Learning sits Deep Learning.
[[cue:outro_cta]] Now here's an interesting question for you: is AI possible even without Machine Learning and Deep Learning? Drop your answer in the comments—we'll explain it in the next video!`;

export const EP02_AI_WITHOUT_ML_PROMPT =
  'Create a 9:16 (1080x1920, 30fps) vertical motion-graphics explainer for MLEXPLAINER EP 02 / AI answering whether AI is possible without Machine Learning using Chess & Minimax, Traditional AI vs ML spam detection, nested Venn circles with NON-ML AI callout, rule-based chatbot CTA, and ElevenLabs male voiceover.';

export const EP02_AI_WITHOUT_ML_SCRIPT = `[[cue:s1_hook]] An interviewer asked: Is Artificial Intelligence possible without Machine Learning and Deep Learning? The candidate replied, No, because ML and DL are the core foundations of AI. The interviewer smiled and said, That's the biggest misconception of all. Actually, the answer is YES—and here's how.
[[cue:s2_chess]] Imagine a chess-playing computer. It is given the rules of chess and an algorithm called Minimax.
[[cue:s3_minimax]] This algorithm evaluates all possible moves and the opponent's responses to pick the optimal next move.
[[cue:s4_noml]] It doesn't need to learn from historical data—yet the computer is still reasoning and making decisions. And that is a classic example of Artificial Intelligence.
[[cue:s5_trad_vs_ml]] In Traditional AI, machines make decisions based on predefined rules and algorithms. Whereas in Machine Learning, machines learn patterns from data—for example, a spam detection model learns from email data to identify which emails are spam.
[[cue:s6_recap]] So remember: every Machine Learning system is part of AI, but not every AI system uses Machine Learning.
[[cue:s7_cta]] Now here's an interview question for you: Can a rule-based chatbot be built without Machine Learning? Drop your answer in the comments!`;

export const GRADIENT_DESCENT_3D_PROMPT =
  'Create a 15s (450 frames @ 30fps) 9:16 3D motion-graphics Reel for MLEXPLAINER EP 03 / ML ALGOS visualizing Gradient Descent with @remotion/three paraboloid loss bowl, golden weight sphere, Spider-hero mascot shooting web lines, synchronized Python code highlights, synthwave beat, and web-zip/tick SFX.';

export const GRADIENT_DESCENT_3D_SCRIPT = 'No spoken voiceover — 15s beat-driven 3D visualization with synchronized gradient_descent.py code highlights.';

export const EP03_PYTHON_PROMPT =
  'Create a 9:16 (1080x1920, 30fps, ~44s) engineering-grade Instagram Reel for MLEXPLAINER EP 03 / PYTHON explaining why Python does not support multiline comments and how triple-quoted string literals behave like comments, with ElevenLabs male voiceover and terminal/ambient SFX.';

export const EP03_PYTHON_SCRIPT = `[[cue:s1_hook]] An interviewer asked: How do we write a multiline comment in Python? The candidate replied: We write multiline comments using triple double-quotes or triple single-quotes. The interviewer smiled and said: No. Python does not support multiline comments. Here's why.
[[cue:s2_docs]] If you check the official Python documentation, it only defines single-line comments using hash. So what are triple double-quotes and triple single-quotes? They're actually string literals which are used as comments—but how do they behave like comments?
[[cue:s3_code]] Take a triple-quoted string, assign it to a variable text, and run print text—it prints straight to the console! That means triple double-quotes or triple single-quotes is just a string literal—and because it sits unused during code execution, it behaves like a comment.
[[cue:s4_runtime]] But wait—if it's a string literal, does it still take up space in memory during runtime? Comment your answer below, and follow mlexplainer for more!`;

export const EP04_NN_PROMPT =
  'Create a 9:16 (1080x1920, 30fps, ~73s) Deep Learning explainer Reel for MLEXPLAINER EP 04 / DL localized into English from instappa-reel-DgFWMMzRZdf.mp4 covering Forward Pass, Loss Function, Backpropagation, Gradient Descent, Training Loop, and Learning Rate CTA with ElevenLabs Adam male voice.';

export const EP04_NN_SCRIPT = `[[cue:s1_hook]] An interviewer asked: How does a neural network actually learn? The candidate replied: Sir, we feed it data and the model makes a prediction. The interviewer smiled and said: Prediction is easy—but how does the model fix its mistakes? That's where the real magic of Deep Learning begins.
[[cue:s2_house]] Imagine you're training a neural network to predict house prices. As inputs, you feed in the area of 1200 square feet, and 3 bedrooms.
[[cue:s3_forward]] These inputs pass through the network's neurons, where calculations happen using weights and biases—and the network predicts a house price of 50 lakhs.
[[cue:s4_loss]] But the actual price is 60 lakhs—meaning there is a 10-lakh difference in the prediction. Now, the Loss Function measures exactly how wrong that prediction is.
[[cue:s5_backprop]] Next comes Backpropagation. Using the Chain Rule, it calculates how much each weight contributed to that loss.
[[cue:s6_gd]] Then Gradient Descent uses those gradients to update the weights so the loss goes down.
[[cue:s7_loop]] The network makes another prediction—and this time it predicts 55 lakhs. During training, this loop repeats over and over: Forward Pass, Loss Calculation, Backpropagation, and Weight Update—gradually adjusting parameters to make better predictions.
[[cue:s8_cta]] So remember: Neural Networks don't do magic—they learn from their prediction errors. Now here's the interviewer's final question: What happens to Gradient Descent if the learning rate is set too high? Drop your answer in the comments, and follow mlexplainer for more!`;

export const KNN_EXPLAINER_20S_PROMPT =
  'Create a 9:16 3D KNN explainer with ElevenLabs male voiceover, opening "What is KNN? Let\'s visualize it in 3D!" hook, 24 mulberry32-seeded spheres, glowing white->red cube, sequential gold nearest-3 cylinder lines, 2D vote chips, and low-volume synthwave music.';

export const KNN_EXPLAINER_20S_SCRIPT = `[[cue:s0_title]] What is KNN? Let's visualize it in 3D!
[[cue:s1_hook]] A new white point drops in—should it be red or blue?
[[cue:s2_setup]] KNN classifies by looking at its closest neighbours.
[[cue:s3_find]] First, we measure distances and find the 3 nearest points.
[[cue:s4_found]] Notice the other dots fade away—2 are red, 1 is blue.
[[cue:s5_vote]] Red wins the majority vote!
[[cue:s6_result]] So KNN predicts red—and works the exact same way for any new point.`;

const KNN_EXPLAINER_20S_TIMINGS: TimingsManifest = {
  id: 'knn-explainer-20s',
  fps: VIDEO_FPS,
  durationSeconds: 20,
  durationInFrames: 600,
  audioFile: 'audio/synthwave-beat.wav',
  generatedAt: '2026-12-13T00:00:00.000Z',
  mode: 'estimated',
  cues: {},
  cueOrder: [],
};

export const ML_ALGORITHMS_3D_V2_SILENT_PROMPT =
  'Create a silent 40-second (1200 frames @ 30fps) 9:16 phone-readable 3D explainer video introducing KNN, K-Means (2 clusters), and Decision Trees with 64px+ captions, 32px+ top tabs, 36px+ legends, large 0.25-radius 3D clouds filling ~70% width, gold star centres, white->red cube, and opaque cut planes.';

export const ML_ALGORITHMS_3D_V2_SILENT_SCRIPT =
  'Silent phone-readable 40s (1200 frames @ 30fps) 3D explainer covering KNN, K-Means (2 clusters), and Decision Trees.';

const ML_ALGORITHMS_3D_V2_SILENT_TIMINGS: TimingsManifest = {
  id: 'ml-algorithms-3d-v2-silent',
  fps: VIDEO_FPS,
  durationSeconds: 40,
  durationInFrames: 1200,
  audioFile: null,
  generatedAt: '2026-12-13T00:00:00.000Z',
  mode: 'estimated',
  cues: {},
  cueOrder: [],
};

export const ML_ALGORITHMS_3D_INTRO_SILENT_PROMPT =
  'Create a silent 30-second (900 frames @ 30fps) 9:16 3D explainer video introducing 3 ML algorithms (KNN, K-Means, Decision Tree) with @remotion/three, seeded mulberry32 3D point clouds, 3D stars and cut planes, top 3-segment progress tabs, and single-line captions.';

export const ML_ALGORITHMS_3D_INTRO_SILENT_SCRIPT =
  'Silent visuals-only 30s (900 frames @ 30fps) 3D introduction to KNN, K-Means, and Decision Trees.';

const ML_ALGORITHMS_3D_INTRO_SILENT_TIMINGS: TimingsManifest = {
  id: 'ml-algorithms-3d-intro-silent',
  fps: VIDEO_FPS,
  durationSeconds: 30,
  durationInFrames: 900,
  audioFile: null,
  generatedAt: '2026-12-13T00:00:00.000Z',
  mode: 'estimated',
  cues: {},
  cueOrder: [],
};

export const ML_DECISION_TREE_3D_SILENT_PROMPT =
  'Create a silent, visuals-only 10-second 9:16 3D ML Decision Tree video showing dark-blue 3D nodes and branches, a glowing yellow sample orb traversing splits to a leaf node with a fading trail, orbiting follow camera, and "leaf prediction" card.';

export const ML_DECISION_TREE_3D_SILENT_SCRIPT =
  'Silent visuals-only 10s (300 frames @ 30fps) 3D ML decision tree traversal animation.';

const ML_DECISION_TREE_3D_SILENT_TIMINGS: TimingsManifest = {
  id: 'ml-decision-tree-3d-silent',
  fps: VIDEO_FPS,
  durationSeconds: 10,
  durationInFrames: 300,
  audioFile: null,
  generatedAt: '2026-12-13T00:00:00.000Z',
  mode: 'estimated',
  cues: {},
  cueOrder: [],
};

export const ML_GRADIENT_DESCENT_3D_SILENT_PROMPT =
  'Create a silent, visuals-only 10-second 9:16 3D video visualizing gradient descent on a paraboloid loss bowl with a faint grid floor, electric-blue glow ring, rolling sphere with fading trail, camera orbit, minimum pulse, and floating "minimum loss" card.';

export const ML_GRADIENT_DESCENT_3D_SILENT_SCRIPT =
  'Silent visuals-only 10s (300 frames @ 30fps) 3D gradient descent animation.';

const ML_GRADIENT_DESCENT_3D_SILENT_TIMINGS: TimingsManifest = {
  id: 'ml-gradient-descent-3d-silent',
  fps: VIDEO_FPS,
  durationSeconds: 10,
  durationInFrames: 300,
  audioFile: null,
  generatedAt: '2026-12-13T00:00:00.000Z',
  mode: 'estimated',
  cues: {},
  cueOrder: [],
};

export const EP05_RAG_PROMPT =
  'Create a high-retention 9:16 dark-mode minimalist 3D wireframe and UI-card tech-explainer reel (EP 05 / RAG) matching VisualRefrence with ElevenLabs Adam 1.25x male voiceover, 3D Fibonacci dot ball & clusters, segmented progress bar, perspective grid, chunking, embeddings, similarity search, grounded LLM prompt, and TYPES OF RAG mystery outro CTA.';

export const EP05_RAG_SCRIPT = `[[cue:s1_hook]] If an interviewer asks what RAG is and how it works internally, explain it like this.
[[cue:s2_acronym]] RAG means Retrieval Augmented Generation.
[[cue:s2_flow]] It's a technique where an LLM retrieves relevant information from external data sources before generating an answer.
[[cue:s3_docs]] Imagine an e-commerce company has thousands of pages of return, refund, and delivery policies,
[[cue:s3_chatbot]] and wants its AI chatbot to answer customer questions based on these documents.
[[cue:s4_chunking]] First, these documents are split into smaller text segments called chunks.
[[cue:s5_embed]] Each chunk is passed through an embedding model to convert it into a vector of numbers that captures the text's semantic meaning.
[[cue:s5_space]] These vectors represent the meaning of the text, placing similar ideas close together.
[[cue:s5_vectordb]] These embeddings are stored in a vector database with references to the original text. At this point, our data is ready.
[[cue:s6_ask]] Now, suppose a customer asks the chatbot: "Can I return my phone after 10 days?"
[[cue:s6_q_embed]] This question is converted into an embedding using the exact same model,
[[cue:s6_search]] and the vector database runs a similarity search to find the closest matching chunks.
[[cue:s7_retrieve]] Suppose the company's return policy states that phones can be returned within 7 days of delivery—that relevant chunk gets retrieved.
[[cue:s7_augment]] Both the customer's original question and the retrieved policy are passed into the LLM prompt,
[[cue:s7_generate]] and the LLM generates an accurate answer grounded in that exact information.
[[cue:s8_outro]] Before you go—do you know the different types of RAG? Drop your answer in the comments, and follow ML Explainer for more!`;

export const EP05_RAG_PART2_PROMPT =
  'Create a vertical 9:16 1.0x English tech-explainer reel (EP 05 / RAG Part 2) combining the animated AI Engineer Interview Round 2 hook (7d42f4ab) with the matte-black 3D wireframe RAG internals breakdown (af047fa6), ElevenLabs Adam 1.0x male voiceover, 3D dot clusters, and Interview Scorecard Outro.';

export const EP05_RAG_PART2_SCRIPT = `[[cue:s1_intro]] Second question in your AI Engineer interview: "Explain the core idea of RAG in 30 seconds. Try it."
[[cue:s1_basic]] If you say, "Sir, giving external data to an LLM for context is RAG"—that's a basic definition.
[[cue:s1_comp]] Your competitor will explain it better and land the job.
[[cue:s1_followups]] Even worse, the interviewer will ask two follow-ups, and you'll get stuck again.
[[cue:s1_reveal]] Here is how RAG actually works internally.
[[cue:s2_acronym]] RAG means Retrieval Augmented Generation—a technique where an LLM retrieves relevant information from external data sources before generating an answer.
[[cue:s3_docs]] Imagine an e-commerce company has thousands of pages of return, refund, and delivery policies,
[[cue:s3_chatbot]] and wants its AI chatbot to answer customer questions based on these documents.
[[cue:s4_chunking]] First, these documents are split into smaller text segments called chunks.
[[cue:s5_embed]] Each chunk is passed through an embedding model to convert it into a vector of numbers that captures the text's semantic meaning.
[[cue:s5_space]] These vectors represent the meaning of the text, placing similar ideas close together.
[[cue:s5_vectordb]] These embeddings are stored in a vector database with references to the original text. At this point, our data is ready.
[[cue:s6_ask]] Now, suppose a customer asks the chatbot: "Can I return my phone after 10 days?"
[[cue:s6_q_embed]] This question is converted into an embedding using the exact same model,
[[cue:s6_search]] and the vector database runs a similarity search to find the closest matching chunks.
[[cue:s7_retrieve]] Suppose the company's return policy states that phones can be returned within 7 days of delivery—that relevant chunk gets retrieved.
[[cue:s7_augment]] Both the customer's original question and the retrieved policy are passed into the LLM prompt,
[[cue:s7_generate]] and the LLM generates an accurate answer grounded in that exact information.
[[cue:s8_outro]] Before you go—do you know the different types of RAG? Give your answer in the comments, and follow ML Explainer for more!`;

export const EP06_TOKENIZATION_PROMPT =
  'Create a 9:16 1.25x English ML EXPLAINER EP 06 / TOKENIZATION Reel combining a dark minimal Google 50 Lakh interview hook (OOP reference style) with step-by-step tokenization UI diagrams (Raw Words vs Numbers, Tokenizer chunks, Tokenization is easy splitting, Unique Token IDs, Next-Token Prediction / Context Limit / API Cost, and Emoji Challenge CTA) plus ElevenLabs Adam 1.25x voiceover.';

export const EP06_TOKENIZATION_SCRIPT = `[[cue:s1_google]] Google has asked this question for a 50 Lakh package job:
[[cue:s1_question]] "What is Tokenization, and how does AI actually read your text?"
[[cue:s1_simple]] Let's understand it in the simplest way possible.
[[cue:s2_send]] When you message ChatGPT, AI cannot read raw words.
[[cue:s2_numbers]] Computers only understand numbers.
[[cue:s2_pieces]] That's why text must first be broken down into smaller pieces before an LLM can process it.
[[cue:s3_def]] Breaking text into smaller chunks is called tokenization,
[[cue:s3_tokens]] and those chunks are called tokens!
[[cue:s4_myth]] Does 1 word always equal 1 token? No!
[[cue:s4_example]] Look at "Tokenization is easy."
[[cue:s4_common]] Common words like "is" and "easy" become single tokens.
[[cue:s4_split]] But long words like "Tokenization" are split into "Token" and "ization",
[[cue:s4_punct]] and punctuation like full stops count as tokens too! That's 3 words turning into 5 tokens.
[[cue:s5_ids]] Next, every single token is mapped to a unique number, or Token ID.
[[cue:s5_reads]] This numerical array is what the AI model actually reads and processes.
[[cue:s6_predict]] Why does this matter? AI models predict the next token, not the next word.
[[cue:s6_cards]] It's also why context limits and API billing are calculated in tokens, not words!
[[cue:s7_outro]] Now challenge: Do you know how a tokenizer handles emojis? Drop your answer in the comments, and follow ML Explainer for more!`;

export const EP07_LANGCHAIN_PROMPT =
  'Create a 9:16 1.25x English MLEXPLAINER EP 07 / LANGCHAIN Reel replicating VisualRefrence/instappa-post-Dgu0dt_S4oO.mp4 with obsidian grid theme, karaoke captions lifted 165px, @mlexplainer watermark, LangChain != AI Model hook, Standalone LLM vs LangChain bridge + model swap, Company PDF Chatbot + Order Status API workflow, When to Use comparison, Interview 2-line answer quote card, CTA end screen, and ElevenLabs Adam 1.25x voiceover.';

export const EP07_LANGCHAIN_SCRIPT = `[[cue:s1_hook]] What is LangChain? Simple:
[[cue:s1_not_ai]] LangChain is NOT an AI model.
[[cue:s2_raw]] A standalone LLM only generates text—it doesn't have your private data, APIs, or memory.
[[cue:s2_lc]] LangChain is an open-source framework that connects LLMs to data, tools, and memory,
[[cue:s2_swap]] and lets you swap models easily.
[[cue:s3_intro]] Take a quick example. Suppose you're building a chatbot on your company PDF,
[[cue:s3_ask]] and a user asks: "What is the refund policy?"
[[cue:s3_rag]] LangChain retrieves the relevant section from the PDF, injects it into the prompt, and the LLM gives a grounded answer.
[[cue:s3_api]] It can even call an API to check order status.
[[cue:s4_when]] Skip it for a single simple prompt—but for multi-step workflows, it's super useful.
[[cue:s5_int_a]] In an interview, say: "LangChain is an open-source framework for building LLM apps and agents.
[[cue:s5_int_b]] It connects models to external data, tools, and memory to orchestrate multi-step workflows."
[[cue:s5_cta]] Follow mlexplainer for more AI engineering concepts!`;

export const EP08_OVERFITTING_ML_PROMPT =
  'Create a 9:16 1.25x English MLEXPLAINER EP 08 / ML Reel replicating VisualRefrence/87540a23-eb53-44e7-a7e5-6a552494bd09.mp4 with obsidian grid background, MLEXPLAINER + lime EP 08 / ML header, 99% Train vs 65% Test Interview Trap, Underfitting / Overfitting / Balanced scatter-plot animations, Train vs Test 3-row table + Generalize takeaway, 3-option Challenge CTA, lifted karaoke captions, and ElevenLabs Adam 1.25x voiceover.';

export const EP08_OVERFITTING_ML_SCRIPT = `[[cue:s1_ask]] An interviewer asked: Your machine learning model has 99% training accuracy, but only 65% test accuracy. What's the problem?
[[cue:s1_cand]] The candidate replied: Sir, the model is almost perfect on the training data!
[[cue:s1_gap]] The interviewer said: Exactly—and that IS the problem.
[[cue:s1_overfit]] This is called Overfitting.
[[cue:s2_under_a]] Imagine you have a set of data points and you're trying to fit a prediction line through them.
[[cue:s2_under_b]] If the model is too simple, it fails to capture even the important pattern in the data. This is called Underfitting.
[[cue:s3_over]] Now, if the model becomes so complex that it zig-zags around every single training point, it starts learning the noise too. That is Overfitting.
[[cue:s4_bal]] But a balanced model learns the overall pattern of the data without chasing unnecessary noise—giving you much better predictions on unseen data.
[[cue:s5_under]] In underfitting, both training and test performance are poor.
[[cue:s5_over]] In overfitting, training performance is excellent, but test performance is significantly worse.
[[cue:s5_bal]] In a balanced model, both training and test performance are reasonably good.
[[cue:s5_goal]] So remember: the goal of machine learning is not to memorize the training data—it's to generalize to new data.
[[cue:s6_ask]] Now here's the interviewer's final question: If your model is overfitting, would you reduce model complexity, use regularization, or add more training data?
[[cue:s6_cta]] Comment below which one you'd try first—and why! Follow mlexplainer for more.`;

export const COMPOSITION_METADATA: CompositionMetadataEntry[] = [
  {
    id: 'ep08-overfitting-ml',
    title: 'Overfitting vs Underfitting (EP 08)',
    description:
      '6-scene 77.8s (1.25x) 9:16 MLEXPLAINER EP 08 / ML Reel replicating the obsidian scatter-plot reference with 99% vs 65% Interview Trap, animated Underfitting/Overfitting/Balanced curves, 3-row Train vs Test comparison + Generalize takeaway, 3-option Fix Overfitting CTA, lifted karaoke captions, and ElevenLabs Adam 1.25x voiceover.',
    prompt: EP08_OVERFITTING_ML_PROMPT,
    kind: 'custom-tsx',
    fps: VIDEO_FPS,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    narrationScript: EP08_OVERFITTING_ML_SCRIPT,
    timings: ep08OverfittingMlTimings as TimingsManifest,
    defaultProps: {
      timings: ep08OverfittingMlTimings as TimingsManifest,
    },
  },
  {
    id: 'ep07-langchain',
    title: 'What is LangChain? (EP 07)',
    description:
      '5-scene 54s (1.25x) 9:16 MLEXPLAINER EP 07 / LANGCHAIN Reel replicating the dark obsidian grid reference with LangChain != AI Model hook, Standalone LLM vs LangChain bridge & model swap, Company PDF Chatbot + Order Status API workflow, When to Use comparison, highlighted Interview Answer quote, CTA end screen, lifted karaoke captions, and ElevenLabs Adam 1.25x voiceover.',
    prompt: EP07_LANGCHAIN_PROMPT,
    kind: 'custom-tsx',
    fps: VIDEO_FPS,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    narrationScript: EP07_LANGCHAIN_SCRIPT,
    timings: ep07LangChainTimings as TimingsManifest,
    defaultProps: {
      timings: ep07LangChainTimings as TimingsManifest,
    },
  },
  {
    id: 'ep06-tokenization',
    title: 'What is Tokenization? (EP 06)',
    description:
      '7-scene 73s (1.25x) 9:16 ML EXPLAINER EP 06 / TOKENIZATION Reel combining a Google ₹50 Lakh interview hook with dark-mode tokenization diagrams, live word-vs-token splitting, Token IDs, API billing cards, @mlexplainer corner-star branding, and ElevenLabs Adam 1.25x voiceover.',
    prompt: EP06_TOKENIZATION_PROMPT,
    kind: 'custom-tsx',
    fps: VIDEO_FPS,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    narrationScript: EP06_TOKENIZATION_SCRIPT,
    timings: ep06TokenizationTimings as TimingsManifest,
    defaultProps: {
      timings: ep06TokenizationTimings as TimingsManifest,
    },
  },
  {
    id: 'knn-explainer-20s',
    title: 'KNN Explainer 3D (ElevenLabs)',
    description:
      '21.7s (650 frames @ 30fps) 9:16 phone-readable 3D @remotion/three KNN explainer with opening "What is KNN? Let\'s visualize it in 3D!" hook, ElevenLabs Adam 1.25x voiceover, synthwave beat bed, seeded 24-point cloud, sequential gold 3-nearest cylinders, and 2D vote chips.',
    prompt: KNN_EXPLAINER_20S_PROMPT,
    kind: 'custom-tsx',
    fps: VIDEO_FPS,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    narrationScript: KNN_EXPLAINER_20S_SCRIPT,
    timings: knnExplainer20sTimings as TimingsManifest,
    defaultProps: {
      timings: knnExplainer20sTimings as TimingsManifest,
    },
  },
  {
    id: 'ml-algorithms-3d-v2-silent',
    title: '3 ML Algorithms 3D V2 (Silent)',
    description:
      'Silent 40s (1200 frames @ 30fps) 9:16 phone-first 3D @remotion/three explainer with 66px+ captions, 32px top progress tabs, 36px legends, 70%-width 3D clouds (0.25-radius spheres), KNN neighbor lines + count bar, 2-cluster K-Means with gold stars & faint lines, and sequential Decision Tree cut planes.',
    prompt: ML_ALGORITHMS_3D_V2_SILENT_PROMPT,
    kind: 'custom-tsx',
    fps: VIDEO_FPS,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    narrationScript: ML_ALGORITHMS_3D_V2_SILENT_SCRIPT,
    timings: ML_ALGORITHMS_3D_V2_SILENT_TIMINGS,
    defaultProps: {},
  },
  {
    id: 'ml-algorithms-3d-intro-silent',
    title: '3 ML Algorithms 3D Intro (Silent)',
    description:
      'Silent 30s (900 frames @ 30fps) 9:16 3D @remotion/three explainer introducing KNN, K-Means, and Decision Trees with seeded 3D clouds, nearest-neighbour lines, moving gold star centres, cut planes + 2D tree inset, and top 3-segment progress tabs.',
    prompt: ML_ALGORITHMS_3D_INTRO_SILENT_PROMPT,
    kind: 'custom-tsx',
    fps: VIDEO_FPS,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    narrationScript: ML_ALGORITHMS_3D_INTRO_SILENT_SCRIPT,
    timings: ML_ALGORITHMS_3D_INTRO_SILENT_TIMINGS,
    defaultProps: {},
  },
  {
    id: 'ep05-rag-part2',
    title: 'RAG Interview Hook + Internals (EP 05 Part 2)',
    description:
      '8-scene 95s (1.30x) 9:16 ML EXPLAINER EP 05 / RAG Part 2 Reel combining the animated AI Engineer Interview call hook (4/10 vs 9/10 Offer Letter + 2 sealed follow-ups) with the matte-black 3D wireframe RAG breakdown, 3D dot clusters, raised captions, TYPES OF RAG scorecard outro, and ElevenLabs Adam 1.30x male voiceover.',
    prompt: EP05_RAG_PART2_PROMPT,
    kind: 'custom-tsx',
    fps: VIDEO_FPS,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    narrationScript: EP05_RAG_PART2_SCRIPT,
    timings: ep05RagPart2Timings as TimingsManifest,
    defaultProps: {
      timings: ep05RagPart2Timings as TimingsManifest,
    },
  },
  {
    id: 'ep05-rag-explainer',
    title: 'What is RAG? Internals Explained (EP 05)',
    description:
      '8-scene 84s (1.25x) 9:16 ML EXPLAINER EP 05 / RAG Reel with 3D Fibonacci dot ball & clusters, matte-black wireframe cards, perspective grid, chunking, embeddings waveform, top-K similarity search, grounded prompt, TYPES OF RAG mystery outro, and ElevenLabs Adam 1.25x voiceover + SFX.',
    prompt: EP05_RAG_PROMPT,
    kind: 'custom-tsx',
    fps: VIDEO_FPS,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    narrationScript: EP05_RAG_SCRIPT,
    timings: ep05RagTimings as TimingsManifest,
    defaultProps: {
      timings: ep05RagTimings as TimingsManifest,
    },
  },
  {
    id: 'ml-decision-tree-3d-silent',
    title: 'Decision Tree 3D (Silent)',
    description:
      'Silent 10s (300 frames @ 30fps) 9:16 3D @remotion/three visual showing a 3-level dark-blue decision tree, glowing yellow sample orb traversing splits to a leaf, orbiting follow camera, pulse, and "leaf prediction" card.',
    prompt: ML_DECISION_TREE_3D_SILENT_PROMPT,
    kind: 'custom-tsx',
    fps: VIDEO_FPS,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    narrationScript: ML_DECISION_TREE_3D_SILENT_SCRIPT,
    timings: ML_DECISION_TREE_3D_SILENT_TIMINGS,
    defaultProps: {},
  },
  {
    id: 'ml-gradient-descent-3d-silent',
    title: 'Gradient Descent 3D (Silent)',
    description:
      'Silent 10s (300 frames @ 30fps) 9:16 3D @remotion/three visual showing a paraboloid loss bowl, glowing sphere descending to the minimum with fading trail, orbiting camera, pulse, and "minimum loss" card.',
    prompt: ML_GRADIENT_DESCENT_3D_SILENT_PROMPT,
    kind: 'custom-tsx',
    fps: VIDEO_FPS,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    narrationScript: ML_GRADIENT_DESCENT_3D_SILENT_SCRIPT,
    timings: ML_GRADIENT_DESCENT_3D_SILENT_TIMINGS,
    defaultProps: {},
  },
  {
    id: 'ep04-neural-network-learning',
    title: 'How a Neural Network Learns (EP 04)',
    description:
      '8-scene 73s 9:16 MLEXPLAINER EP 04 / DL Reel featuring 4-layer neural graph forward/backprop pulses, house price prediction, Loss Function, Gradient Descent curve, 01-04 training loop, and ElevenLabs Adam 1.36x voiceover.',
    prompt: EP04_NN_PROMPT,
    kind: 'custom-tsx',
    fps: VIDEO_FPS,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    narrationScript: EP04_NN_SCRIPT,
    timings: ep04NnTimings as TimingsManifest,
    defaultProps: {
      timings: ep04NnTimings as TimingsManifest,
    },
  },
  {
    id: 'ep03-python-multiline-comments',
    title: 'Python Multiline Comments Truth (EP 03)',
    description:
      '4-scene 44s 9:16 MLEXPLAINER EP 03 / PYTHON Reel featuring Interviewer/Candidate cards, docs.python.org proof, live main.py execution, runtime RAM challenge CTA, and ElevenLabs Adam 1.42x voiceover.',
    prompt: EP03_PYTHON_PROMPT,
    kind: 'custom-tsx',
    fps: VIDEO_FPS,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    narrationScript: EP03_PYTHON_SCRIPT,
    timings: ep03PythonTimings as TimingsManifest,
    defaultProps: {
      timings: ep03PythonTimings as TimingsManifest,
    },
  },
  {
    id: 'gradient-descent-3d',
    title: 'Gradient Descent 3D (Episode 03)',
    description:
      '15s 9:16 3D @remotion/three Reel visualizing loss paraboloid J(w, b), Spidy web-pulls with overshoot & convergence, live Python line highlights, and synthwave beat + SFX.',
    prompt: GRADIENT_DESCENT_3D_PROMPT,
    kind: 'custom-tsx',
    fps: VIDEO_FPS,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    narrationScript: GRADIENT_DESCENT_3D_SCRIPT,
    timings: gradientDescent3dTimings as TimingsManifest,
    defaultProps: {
      timings: gradientDescent3dTimings as TimingsManifest,
    },
  },
  {
    id: 'ep02-ai-without-ml',
    title: 'AI Without Machine Learning (Episode 02)',
    description:
      '7-scene 64s 9:16 MLEXPLAINER EP 02 Reel with Interviewer/Candidate hook, Chess & Minimax tree, Traditional AI vs ML spam detection, NON-ML AI Venn diagram, Chatbot CTA, and ElevenLabs Adam 1.21x voiceover.',
    prompt: EP02_AI_WITHOUT_ML_PROMPT,
    kind: 'custom-tsx',
    fps: VIDEO_FPS,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    narrationScript: EP02_AI_WITHOUT_ML_SCRIPT,
    timings: ep02AiWithoutMlTimings as TimingsManifest,
    defaultProps: {
      timings: ep02AiWithoutMlTimings as TimingsManifest,
    },
  },
  {
    id: 'ep01-ai-vs-ml-vs-dl',
    title: 'AI vs ML vs DL (Episode 01)',
    description:
      '7-scene 62s 9:16 MLEXPLAINER EP 01 Reel with ElevenLabs Adam 1.29x male voice, keyword-highlighted subtitles, AI robot, ML regression, DNN, nested hierarchy circles, and ambient + UI SFX.',
    prompt: EP01_AI_ML_DL_PROMPT,
    kind: 'custom-tsx',
    fps: VIDEO_FPS,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    narrationScript: EP01_AI_ML_DL_SCRIPT,
    timings: ep01AiMlDlTimings as TimingsManifest,
    defaultProps: {
      timings: ep01AiMlDlTimings as TimingsManifest,
    },
  },
  {
    id: 'day03-rag-explainer',
    title: 'What is RAG? vs Fine-tuning (Day 03)',
    description:
      'Minimal dark technical 9:16 explainer comparing RAG and fine-tuning across 6 synced scenes + @mlexplainer end card with ElevenLabs Adam 1.18x male voiceover.',
    prompt: DAY03_RAG_PROMPT,
    kind: 'custom-tsx',
    fps: VIDEO_FPS,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    narrationScript: DAY03_RAG_SCRIPT,
    timings: day03RagTimings as TimingsManifest,
    defaultProps: {
      timings: day03RagTimings as TimingsManifest,
    },
  },
  {
    id: 'google-photos-face-recognition',
    title: 'How Google Photos Recognises Your Face (Day 2)',
    description:
      '12-scene cinematic 9:16 tech explainer with real reference portraits, 3D face embedding space, Google Photos grouping UI, ElevenLabs Adam 1.38x male voice, and ambient + UI SFX.',
    prompt: GOOGLE_PHOTOS_FACE_PROMPT,
    kind: 'custom-tsx',
    fps: VIDEO_FPS,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    narrationScript: GOOGLE_PHOTOS_FACE_SCRIPT,
    timings: googlePhotosFaceTimings as TimingsManifest,
    defaultProps: {
      timings: googlePhotosFaceTimings as TimingsManifest,
    },
  },
  {
    id: 'ai-vs-automation-english',
    title: 'AI vs Automation (English Reel)',
    description:
      '7-scene English Instagram Reel with ElevenLabs Adam male voice (Reels 1.25x + -14 LUFS mastered), @remotion/captions, and @mlexplainer CTA.',
    prompt: AI_VS_AUTO_ENGLISH_PROMPT,
    kind: 'custom-tsx',
    fps: VIDEO_FPS,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    narrationScript: AI_VS_AUTO_ENGLISH_SCRIPT,
    timings: aiVsAutomationEnglishTimings as TimingsManifest,
    defaultProps: {
      timings: aiVsAutomationEnglishTimings as TimingsManifest,
    },
  },
  {
    id: 'ai-vs-automation-hinglish',
    title: 'AI vs Automation vs ML (Hinglish)',
    description:
      '7-scene Hinglish Reel based on research.txt with brisk Indian male voice (+16%), @remotion/captions, elevator/traffic light visuals, AI Venn diagram, and quiz CTA.',
    prompt: AI_VS_AUTO_HINGLISH_PROMPT,
    kind: 'custom-tsx',
    fps: VIDEO_FPS,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    narrationScript: AI_VS_AUTO_HINGLISH_SCRIPT,
    timings: aiVsAutomationHinglishTimings as TimingsManifest,
    defaultProps: {
      timings: aiVsAutomationHinglishTimings as TimingsManifest,
    },
  },
  {
    id: 'ai-elevator-part1',
    title: 'Is Your Elevator AI?',
    description:
      '3-scene Knowledge/Discovery/Concept Lab 9:16 explainer comparing fixed-rule Automation (elevator) with data-driven AI (face unlock / chatbot).',
    prompt: AI_ELEVATOR_PART1_PROMPT,
    kind: 'custom-tsx',
    fps: VIDEO_FPS,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    narrationScript: AI_ELEVATOR_PART1_SCRIPT,
    timings: aiElevatorPart1Timings as TimingsManifest,
    defaultProps: {
      timings: aiElevatorPart1Timings as TimingsManifest,
    },
  },
  {
    id: 'linear-search-brute-force',
    title: 'Linear Search — Brute Force (Hinglish)',
    description:
      '18.5s Hinglish Reel with free Indian male voice, @remotion/captions, animated array index scan, live code highlight, and O(n) complexity verdict.',
    prompt: LINEAR_SEARCH_PROMPT,
    kind: 'custom-tsx',
    fps: VIDEO_FPS,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    narrationScript: LINEAR_SEARCH_SCRIPT,
    timings: linearSearchTimings as TimingsManifest,
    defaultProps: {
      timings: linearSearchTimings as TimingsManifest,
    },
  },
  {
    id: 'cnn-how-ai-sees-images',
    title: 'How CNNs See Images (Hinglish)',
    description:
      'Manim-inspired 6-scene Hinglish Reel with @remotion/captions, 16x16 diamond sword matrix, sliding 3x3 convolution, 3D isometric feature stack, hierarchy icons, and 96% classifier bars.',
    prompt: CNN_EXPLAINER_PROMPT,
    kind: 'custom-tsx',
    fps: VIDEO_FPS,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    narrationScript: CNN_EXPLAINER_SCRIPT,
    timings: cnnTimings as TimingsManifest,
    defaultProps: {
      timings: cnnTimings as TimingsManifest,
    },
  },
  {
    id: 'cursor-vs-windsurf-reel',
    title: 'Cursor vs Windsurf (Hinglish)',
    description:
      'Clean-screen 5-scene Hinglish comparison of Cursor vs Windsurf with karaoke captions, strict Instagram safe zones, IDE Tab demo, Cascade tree, and PDF CTA.',
    prompt: CURSOR_VS_WINDSURF_PROMPT,
    kind: 'custom-tsx',
    fps: VIDEO_FPS,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    narrationScript: CURSOR_VS_WINDSURF_SCRIPT,
    timings: cursorVsWindsurfTimings as TimingsManifest,
    defaultProps: {
      timings: cursorVsWindsurfTimings as TimingsManifest,
    },
  },
  {
    id: 'hinglish-clipping-pipeline',
    title: 'Hinglish AI Clipping Pipeline',
    description:
      '6-scene Hinglish 9:16 Reel with karaoke captions, 3-step pipeline tracker, and interactive UIs for yt-dlp, ClipsAI, Postiz, Claude Code, and DM CTA.',
    prompt: HINGLISH_CLIPPING_PROMPT,
    kind: 'custom-tsx',
    fps: VIDEO_FPS,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    narrationScript: HINGLISH_CLIPPING_SCRIPT,
    timings: hinglishClippingTimings as TimingsManifest,
    defaultProps: {
      timings: hinglishClippingTimings as TimingsManifest,
    },
  },
  {
    id: 'ai-video-automation-reel',
    title: 'AI Video Automation Reel',
    description:
      'High-retention 33.5s 9:16 Instagram Reel: 0-3s hook, 3 fast chapters (Manual vs AI, ElevenLabs frame sync, FFmpeg render), and Follow/Comment WORKFLOW CTA.',
    prompt: AI_VIDEO_AUTOMATION_PROMPT,
    kind: 'custom-tsx',
    fps: VIDEO_FPS,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    narrationScript: AI_VIDEO_AUTOMATION_SCRIPT,
    timings: aiVideoAutomationTimings as TimingsManifest,
    defaultProps: {
      timings: aiVideoAutomationTimings as TimingsManifest,
    },
  },
  {
    id: 'xml-vs-json',
    title: 'XML vs JSON',
    description:
      '3-scene Knowledge/Discovery/Concept Lab vertical explainer comparing XML tags and JSON key-value records.',
    prompt: XML_VS_JSON_PROMPT,
    kind: 'custom-tsx',
    fps: VIDEO_FPS,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    narrationScript: XML_VS_JSON_SCRIPT,
    timings: xmlVsJsonTimings as TimingsManifest,
    defaultProps: {
      timings: xmlVsJsonTimings as TimingsManifest,
    },
  },
  {
    id: 'docker-vs-kubernetes',
    title: 'Docker vs Kubernetes',
    description:
      '3-scene vertical explainer comparing single-container Docker runs with multi-replica Kubernetes Deployments.',
    prompt: DOCKER_VS_K8S_PROMPT,
    kind: 'custom-tsx',
    fps: VIDEO_FPS,
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    narrationScript: DOCKER_VS_K8S_SCRIPT,
    timings: dockerVsKubernetesTimings as TimingsManifest,
    defaultProps: {
      timings: dockerVsKubernetesTimings as TimingsManifest,
    },
  },
];
