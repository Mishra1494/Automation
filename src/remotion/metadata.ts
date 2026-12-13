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

export const COMPOSITION_METADATA: CompositionMetadataEntry[] = [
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
