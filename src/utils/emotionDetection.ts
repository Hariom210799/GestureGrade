// Emotion detection utility
import type { Face } from './faceTracking';
import { isMouthOpen as _isMouthOpen, getEyeOpenness, getMouthAspectRatio, isSmiling } from './faceTracking';

/**
 * Result from facial emotion classification
 */
export interface EmotionResult {
  emotion: string; // Can be any emotion label
  confidence: number;
  details?: {
    mouthOpenness: number;
    mouthAspectRatio: number;
    leftEyeOpenness: number;
    rightEyeOpenness: number;
    primaryFeatures: string[];
  };
}

/**
 * Classify facial emotion based on facial features and heuristics
 *
 * This uses simple geometric heuristics based on:
 * - Mouth openness (vertical distance between upper and lower lips)
 * - Mouth curvature/aspect ratio (width to height ratio)
 * - Eye openness (distance between upper and lower eyelids)
 *
 * Detects 11 emotions:
 * Happy, Laughing, Playful/Wink, Sad, Angry, Surprise, Neutral,
 * Love, Approval, Respect, Disgust
 *
 * @param face - Face object with landmarks from MediaPipe
 * @returns EmotionResult with emotion label and confidence score
 */
export function classifyEmotion(face: Face): EmotionResult {
  // Calculate facial metrics
  const metrics = calculateFacialMetrics(face);

  // Detect each emotion and pick the highest confidence one
  const emotions = [
    detectHappy(metrics),
    detectLaughing(metrics),
    detectPlayful(metrics),
    detectSurprise(metrics),
    detectSad(metrics),
    detectAngry(metrics),
    detectDisgust(metrics),
    detectLove(metrics),
    detectApproval(metrics),
    detectNeutral(metrics),
  ];

  // Return highest confidence emotion
  const best = emotions.reduce((max, emotion) =>
    emotion.confidence > max.confidence ? emotion : max
  );

  // Add details to result
  return {
    ...best,
    details: {
      mouthOpenness: metrics.mouthOpenness,
      mouthAspectRatio: metrics.mouthAspectRatio,
      leftEyeOpenness: metrics.leftEyeOpenness,
      rightEyeOpenness: metrics.rightEyeOpenness,
      primaryFeatures: getPrimaryFeatures(metrics),
    },
  };
}

/**
 * Represents calculated facial metrics
 */
interface FacialMetrics {
  mouthOpenness: number; // 0-1 normalized
  mouthAspectRatio: number; // width / height
  leftEyeOpenness: number; // 0-1
  rightEyeOpenness: number; // 0-1
  averageEyeOpenness: number; // 0-1
  isSmiling: boolean;
}

/**
 * Calculate key facial metrics from face landmarks
 */
function calculateFacialMetrics(face: Face): FacialMetrics {
  const eyeOpenness = getEyeOpenness(face);
  const leftEyeOpenness = eyeOpenness;
  const rightEyeOpenness = eyeOpenness;
  const averageEyeOpenness = eyeOpenness;

  // Calculate mouth openness (0-1 normalized, typical max is ~0.08)
  const mouthTop = face.landmarks[13];
  const mouthBottom = face.landmarks[14];
  let mouthOpenness = 0;
  if (mouthTop && mouthBottom) {
    const distance = Math.abs(mouthBottom.y - mouthTop.y);
    mouthOpenness = Math.min(1, distance / 0.08); // Normalize to ~0.08 max
  }

  const mouthAspectRatio = getMouthAspectRatio(face);
  const isSmile = isSmiling(face);

  return {
    mouthOpenness,
    mouthAspectRatio,
    leftEyeOpenness,
    rightEyeOpenness,
    averageEyeOpenness,
    isSmiling: isSmile,
  };
}

/**
 * HAPPY emotion detection
 *
 * Heuristic rules:
 * - Mouth with wide smile (aspect ratio > 3.0)
 * - Mouth moderately open (0.02-0.06)
 * - Eyes open (>0.20)
 * - Positive mouth curvature (corners lifted)
 *
 * Assumption: Smile is strongest indicator of happiness,
 * combined with moderately open mouth and open eyes
 */
function detectHappy(metrics: FacialMetrics): EmotionResult {
  let confidence = 0;

  // Rule 1: Smiling face (wide mouth) - PRIMARY indicator
  if (metrics.isSmiling && metrics.mouthAspectRatio > 2.5) {
    confidence += 0.55;  // Increased from 0.5
  }

  // Rule 2: Mouth slightly open or closed
  if (metrics.mouthOpenness >= 0.0 && metrics.mouthOpenness < 0.08) {
    confidence += 0.25;
  }

  // Rule 3: Eyes open
  if (metrics.averageEyeOpenness > 0.20) {  // Increased from 0.15
    confidence += 0.2;
  }

  return {
    emotion: 'happy',
    confidence: Math.min(confidence, 1.0),
  };
}

/**
 * SURPRISE emotion detection
 *
 * Heuristic rules:
 * - Eyes very open (>0.60)
 * - Mouth wide open (>0.06)
 * - Quick transition (not sustained)
 * - Less emphasis on smile than happiness
 *
 * Assumption: Surprise is characterized by maximum eye opening
 * and open mouth, with less smile curvature than happy.
 * Often includes raised eyebrows (which affect eye openness measurement)
 */
function detectSurprise(metrics: FacialMetrics): EmotionResult {
  let confidence = 0;

  // Rule 1: Eyes very open (primary surprise indicator) - lowered from 0.6
  if (metrics.averageEyeOpenness > 0.45) {
    confidence += 0.5;
  }

  // Rule 2: Mouth open
  if (metrics.mouthOpenness > 0.04) {
    confidence += 0.35;
  }

  // Rule 3: Mouth should NOT be strongly smiling
  if (!metrics.isSmiling || metrics.mouthAspectRatio < 2.8) {
    confidence += 0.15;
  }

  return {
    emotion: 'surprise',
    confidence: Math.min(confidence, 1.0),
  };
}

/**
 * SAD emotion detection
 *
 * Heuristic rules:
 * - Eyes partially closed or normal (0.15-0.45)
 * - Mouth closed or slightly open (<0.03)
 * - Mouth corners DOWN (low aspect ratio, <2.0)
 * - Low energy overall
 *
 * Assumption: Sadness shows as downturned mouth, reduced eye openness,
 * and overall low facial muscle engagement. The mouth corners
 * naturally droop when sad.
 */
function detectSad(metrics: FacialMetrics): EmotionResult {
  let confidence = 0;

  // Rule 1: Mouth corners down (PRIMARY)
  if (metrics.mouthAspectRatio < 2.4) {
    confidence += 0.45;  // Increased from 0.4
  }

  // Rule 2: Mouth closed or mostly closed
  if (metrics.mouthOpenness < 0.05) {  // Increased from 0.04
    confidence += 0.28;  // Increased from 0.25
  }

  // Rule 3: Eyes not overly open
  if (metrics.averageEyeOpenness > 0.1 && metrics.averageEyeOpenness < 0.5) {
    confidence += 0.18;  // Slightly increased from 0.25 but conditional
  }

  // Rule 4: NOT smiling
  if (!metrics.isSmiling) {
    confidence += 0.09;  // Increased from 0.1
  }

  return {
    emotion: 'sad',
    confidence: Math.min(confidence, 1.0),
  };
}

/**
 * ANGRY emotion detection
 *
 * Heuristic rules:
 * - Eyes narrow/squinting (low openness, <0.20)
 * - Mouth closed and tight (low openness, <0.02)
 * - Mouth corners DOWN (aspect ratio < 2.0)
 * - High muscle tension
 *
 * Assumption: Anger shows as squinting eyes, clenched jaw (closed mouth),
 * and downturned mouth corners. The overall expression is tense.
 * Very similar to sad but with even lower eye openness.
 */
function detectAngry(metrics: FacialMetrics): EmotionResult {
  let confidence = 0;

  // Rule 1: Eyes narrowed/squinting - PRIMARY for anger
  if (metrics.averageEyeOpenness < 0.30) {  // Lowered from 0.35
    confidence += 0.4;
  }

  // Rule 2: Mouth tight and closed
  if (metrics.mouthOpenness < 0.03) {
    confidence += 0.3;
  }

  // Rule 3: Mouth corners DOWN (frown)
  if (metrics.mouthAspectRatio < 2.2) {
    confidence += 0.2;  // Increased from 0.2
  }

  // Rule 4: NOT smiling
  if (!metrics.isSmiling) {
    confidence += 0.1;
  }

  return {
    emotion: 'angry',
    confidence: Math.min(confidence, 1.0),
  };
}

/**
 * NEUTRAL emotion detection
 *
 * Heuristic rules:
 * - Mouth aspect ratio 2.0-3.0 (neither smile nor frown)
 * - Mouth mostly closed (0.0-0.02)
 * - Eyes normally open (0.30-0.60)
 * - Low emotional intensity overall
 *
 * Assumption: Neutral expression is absence of strong emotional features.
 * It's characterized by relaxed facial muscles and middle-ground metrics
 * across all dimensions. Used as fallback/default state.
 */
function detectNeutral(metrics: FacialMetrics): EmotionResult {
  let confidence = 0;

  // Rule 1: Mouth aspect ratio in middle range (no smile, no frown)
  if (metrics.mouthAspectRatio > 2.0 && metrics.mouthAspectRatio < 3.0) {
    confidence += 0.35;
  }

  // Rule 2: Mouth closed
  if (metrics.mouthOpenness < 0.02) {
    confidence += 0.25;
  }

  // Rule 3: Eyes normally open (not closed, not wide)
  if (metrics.averageEyeOpenness > 0.25 && metrics.averageEyeOpenness < 0.60) {
    confidence += 0.25;
  }

  // Rule 4: NOT smiling
  if (!metrics.isSmiling) {
    confidence += 0.15;
  }

  return {
    emotion: 'neutral',
    confidence: Math.min(confidence, 1.0),
  };
}

/**
 * LAUGHING emotion detection 😂🤣😆
 * Like happy but with much wider mouth opening and more intense expression
 */
function detectLaughing(metrics: FacialMetrics): EmotionResult {
  let confidence = 0;

  // Rule 1: Very wide smile
  if (metrics.isSmiling && metrics.mouthAspectRatio > 3.5) {
    confidence += 0.4;
  }

  // Rule 2: Mouth more open than happy (0.05-0.08)
  if (metrics.mouthOpenness > 0.05 && metrics.mouthOpenness < 0.08) {
    confidence += 0.35;
  }

  // Rule 3: Eyes open with possible squinting from smile
  if (metrics.averageEyeOpenness > 0.15) {
    confidence += 0.25;
  }

  return {
    emotion: 'laughing',
    confidence: Math.min(confidence, 1.0),
  };
}

/**
 * PLAYFUL/WINK emotion detection 😉😋
 * One eye slightly closed (wink) or tongue slightly out
 */
function detectPlayful(metrics: FacialMetrics): EmotionResult {
  let confidence = 0;

  // Rule 1: Asymmetric eye openness (one eye more closed - wink effect)
  const eyeDifference = Math.abs(metrics.leftEyeOpenness - metrics.rightEyeOpenness);
  if (eyeDifference > 0.15) {
    confidence += 0.35;
  }

  // Rule 2: Smiling mouth
  if (metrics.isSmiling && metrics.mouthAspectRatio > 2.8) {
    confidence += 0.35;
  }

  // Rule 3: Slightly open mouth (tongue out effect)
  if (metrics.mouthOpenness > 0.02 && metrics.mouthOpenness < 0.05) {
    confidence += 0.2;
  }

  // Rule 4: Eyes not fully open (playful squint)
  if (metrics.averageEyeOpenness > 0.15 && metrics.averageEyeOpenness < 0.5) {
    confidence += 0.1;
  }

  return {
    emotion: 'playful',
    confidence: Math.min(confidence, 1.0),
  };
}

/**
 * DISGUST emotion detection 😒🤢
 * Mouth twisted/scrunched, eyes slightly narrowed, overall rejection expression
 */
function detectDisgust(metrics: FacialMetrics): EmotionResult {
  let confidence = 0;

  // Rule 1: Mouth not smiling but slightly open (scrunched face)
  if (!metrics.isSmiling && metrics.mouthOpenness > 0.01 && metrics.mouthOpenness < 0.04) {
    confidence += 0.3;
  }

  // Rule 2: Low mouth aspect ratio (twisted mouth)
  if (metrics.mouthAspectRatio < 2.3) {
    confidence += 0.25;
  }

  // Rule 3: Eyes slightly narrowed but not angry
  if (metrics.averageEyeOpenness > 0.2 && metrics.averageEyeOpenness < 0.35) {
    confidence += 0.25;
  }

  // Rule 4: NOT fully angry (not extremely squinted)
  if (metrics.averageEyeOpenness > 0.15) {
    confidence += 0.2;
  }

  return {
    emotion: 'disgust',
    confidence: Math.min(confidence, 1.0),
  };
}

/**
 * LOVE/AFFECTION emotion detection ❤️😍
 * Soft smile with gentle eyes, overall warm expression
 */
function detectLove(metrics: FacialMetrics): EmotionResult {
  let confidence = 0;

  // Rule 1: Gentle/warm smile (not huge grin)
  if (metrics.isSmiling && metrics.mouthAspectRatio > 2.8 && metrics.mouthAspectRatio < 3.8) {
    confidence += 0.4;  // Increased from 0.35
  }

  // Rule 2: Eyes gently open (soft, not wide)
  if (metrics.averageEyeOpenness > 0.25 && metrics.averageEyeOpenness < 0.5) {
    confidence += 0.3;  // Increased from 0.25
  }

  // Rule 3: Mouth slightly open (tender expression)
  if (metrics.mouthOpenness > 0.02 && metrics.mouthOpenness < 0.07) {
    confidence += 0.2;  // Increased from 0.15
  }

  // Rule 4: Overall gentle expression
  if (metrics.mouthAspectRatio > 2.5) {
    confidence += 0.1;
  }

  return {
    emotion: 'love',
    confidence: Math.min(confidence, 1.0),
  };
}

/**
 * APPROVAL emotion detection 👍🙌
 * Slight smile, confident expression, eyes open
 */
function detectApproval(metrics: FacialMetrics): EmotionResult {
  let confidence = 0;

  // Rule 1: Slight smile (not huge, confident)
  if (metrics.isSmiling && metrics.mouthAspectRatio > 2.5 && metrics.mouthAspectRatio < 3.5) {
    confidence += 0.35;
  }

  // Rule 2: Mouth closed or barely open
  if (metrics.mouthOpenness < 0.02) {
    confidence += 0.25;
  }

  // Rule 3: Eyes confidently open
  if (metrics.averageEyeOpenness > 0.35 && metrics.averageEyeOpenness < 0.7) {
    confidence += 0.25;
  }

  // Rule 4: Not exaggerated
  if (metrics.mouthOpenness < 0.05) {
    confidence += 0.15;
  }

  return {
    emotion: 'approval',
    confidence: Math.min(confidence, 1.0),
  };
}

/**
 * Identify which facial features are most prominent
 * Useful for debugging and understanding classification
 */
function getPrimaryFeatures(metrics: FacialMetrics): string[] {
  const features: string[] = [];

  if (metrics.averageEyeOpenness > 0.6) {
    features.push('Eyes very open');
  } else if (metrics.averageEyeOpenness < 0.25) {
    features.push('Eyes squinting/narrow');
  } else {
    features.push('Eyes normal');
  }

  if (metrics.mouthOpenness > 0.06) {
    features.push('Mouth very open');
  } else if (metrics.mouthOpenness > 0.02) {
    features.push('Mouth slightly open');
  } else {
    features.push('Mouth closed');
  }

  if (metrics.isSmiling && metrics.mouthAspectRatio > 3.0) {
    features.push('Smiling');
  } else if (metrics.mouthAspectRatio < 2.2) {
    features.push('Mouth corners down');
  }

  return features;
}

/**
 * Get emotion from multiple detected faces
 * Returns emotion from first/primary face
 *
 * @param faces - Array of Face objects
 * @returns EmotionResult from primary face
 */
export function classifyEmotionFromFaces(faces: Face[]): EmotionResult {
  if (faces.length === 0) {
    return { emotion: 'unknown', confidence: 0 };
  }

  // Classify emotion for primary face
  return classifyEmotion(faces[0]);
}
