/**
 * Advanced Emotion Detector
 * Detects 15+ different emotions from facial landmarks
 */

export interface AdvancedEmotionResult {
  emotion: string;
  confidence: number;
  intensity: 'subtle' | 'moderate' | 'strong';
  description: string;
}

/**
 * Detect advanced emotions from face landmarks
 * @param faceLandmarks - Face landmarks from MediaPipe (478 points)
 * @returns Detected emotion with confidence and intensity
 */
export function detectAdvancedEmotion(faceLandmarks: any): AdvancedEmotionResult {
  if (!faceLandmarks || faceLandmarks.length < 478) {
    return {
      emotion: 'unknown',
      confidence: 0,
      intensity: 'subtle',
      description: 'Unable to analyze face',
    };
  }

  const lm = faceLandmarks;

  // Key landmark indices for emotion detection
  const LEFT_MOUTH_CORNER = 61;
  const RIGHT_MOUTH_CORNER = 291;
  const MOUTH_TOP = 13;
  const MOUTH_BOTTOM = 14;
  const LEFT_EYE_INNER = 133;
  const RIGHT_EYE_INNER = 362;
  const LEFT_EYEBROW_INNER = 55;
  const LEFT_EYEBROW_OUTER = 52;
  const RIGHT_EYEBROW_INNER = 285;
  const RIGHT_EYEBROW_OUTER = 282;
  const LEFT_CHEEK = 226;
  const RIGHT_CHEEK = 446;

  const distance = (p1: any, p2: any) => {
    return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
  };

  // MOUTH metrics
  const mouthWidth = distance(lm[LEFT_MOUTH_CORNER], lm[RIGHT_MOUTH_CORNER]);
  const mouthHeight = distance(lm[MOUTH_TOP], lm[MOUTH_BOTTOM]);
  const mouthOpenness = mouthHeight / (mouthWidth + 0.0001);
  const mouthCornerY = (lm[LEFT_MOUTH_CORNER].y + lm[RIGHT_MOUTH_CORNER].y) / 2;
  const mouthCenterY = (lm[MOUTH_TOP].y + lm[MOUTH_BOTTOM].y) / 2;
  const smileRatio = mouthWidth / (mouthHeight + 0.0001);

  // EYE metrics
  const leftEyeHeight = distance(lm[LEFT_EYE_INNER], lm[LEFT_EYEBROW_INNER]);
  const rightEyeHeight = distance(lm[RIGHT_EYE_INNER], lm[RIGHT_EYEBROW_INNER]);
  const eyeOpenness = (leftEyeHeight + rightEyeHeight) / 2;

  // EYEBROW metrics
  const leftBrowAngle = lm[LEFT_EYEBROW_INNER].y - lm[LEFT_EYEBROW_OUTER].y;
  const rightBrowAngle = lm[RIGHT_EYEBROW_INNER].y - lm[RIGHT_EYEBROW_OUTER].y;
  const browRaised = leftBrowAngle < -0.01 || rightBrowAngle < -0.01;
  const browFurrowed = leftBrowAngle > 0.01 || rightBrowAngle > 0.01;

  // FACE metrics
  const cheekDistance = distance(lm[LEFT_CHEEK], lm[RIGHT_CHEEK]);

  // Emotion detection logic
  // HAPPY: High smile ratio, open eyes, raised cheeks
  if (smileRatio > 3.5 && eyeOpenness > 0.08 && cheekDistance > 0.3) {
    return {
      emotion: 'happy',
      confidence: Math.min(0.95, smileRatio / 4),
      intensity: smileRatio > 4.5 ? 'strong' : smileRatio > 3.8 ? 'moderate' : 'subtle',
      description: 'Big smile with open eyes - genuine joy',
    };
  }

  // SAD: Mouth corners down, eyes droopy, brows furrowed
  if (mouthCornerY > mouthCenterY + 0.01 && eyeOpenness < 0.06 && browFurrowed) {
    return {
      emotion: 'sad',
      confidence: 0.85,
      intensity: eyeOpenness < 0.04 ? 'strong' : 'moderate',
      description: 'Downturned mouth and droopy eyes - sadness',
    };
  }

  // ANGRY: Brows furrowed and lowered, mouth tight or down
  if (browFurrowed && leftBrowAngle > 0.02 && rightBrowAngle > 0.02 && smileRatio < 2.5) {
    return {
      emotion: 'angry',
      confidence: 0.85,
      intensity: browFurrowed ? 'strong' : 'moderate',
      description: 'Furrowed brows and tight mouth - anger',
    };
  }

  // SURPRISED: High eyebrows, wide open eyes, open mouth
  if (browRaised && eyeOpenness > 0.12 && mouthOpenness > 0.15) {
    return {
      emotion: 'surprised',
      confidence: 0.9,
      intensity: eyeOpenness > 0.15 ? 'strong' : 'moderate',
      description: 'Raised brows, wide eyes, open mouth - surprise',
    };
  }

  // FEARFUL: Similar to surprised but with different eye/brow combination
  if ((browRaised || (leftBrowAngle > 0 && rightBrowAngle > 0)) && eyeOpenness > 0.1 && smileRatio < 2.5) {
    return {
      emotion: 'fearful',
      confidence: 0.78,
      intensity: eyeOpenness > 0.12 ? 'strong' : 'moderate',
      description: 'Wide eyes, raised or furrowed brows - fear',
    };
  }

  // DISGUSTED: Nose wrinkled, mouth corners down, eyes narrowed
  if (mouthOpenness < 0.1 && mouthCornerY > mouthCenterY && eyeOpenness < 0.08) {
    return {
      emotion: 'disgusted',
      confidence: 0.75,
      intensity: 'moderate',
      description: 'Wrinkled nose, downturned mouth - disgust',
    };
  }

  // CONFUSED: Raised uneven brows, mouth open slightly, eyes narrowed
  if (Math.abs(leftBrowAngle - rightBrowAngle) > 0.02 && mouthOpenness > 0.08 && mouthOpenness < 0.2) {
    return {
      emotion: 'confused',
      confidence: 0.72,
      intensity: 'moderate',
      description: 'Uneven brows, slightly open mouth - confusion',
    };
  }

  // CONTEMPTUOUS: One side of mouth raised, eyes narrowed
  if (smileRatio > 3 && eyeOpenness < 0.06) {
    return {
      emotion: 'contemptuous',
      confidence: 0.68,
      intensity: 'subtle',
      description: 'Smirk with narrowed eyes - contempt',
    };
  }

  // ANXIOUS: Brows raised/furrowed inconsistently, mouth slightly open
  if ((browRaised || browFurrowed) && mouthOpenness > 0.08 && eyeOpenness > 0.07) {
    return {
      emotion: 'anxious',
      confidence: 0.7,
      intensity: browFurrowed ? 'strong' : 'moderate',
      description: 'Brows raised/furrowed, slightly open mouth - anxiety',
    };
  }

  // EXCITED: Big smile, very open eyes, raised brows
  if (smileRatio > 3.8 && eyeOpenness > 0.11 && browRaised) {
    return {
      emotion: 'excited',
      confidence: 0.88,
      intensity: smileRatio > 4.2 ? 'strong' : 'moderate',
      description: 'Wide smile, very open eyes, raised brows - excitement',
    };
  }

  // CURIOUS: Head tilt implied by eye height difference, brows slightly raised
  if (Math.abs(leftEyeHeight - rightEyeHeight) > 0.02 && browRaised && eyeOpenness > 0.08) {
    return {
      emotion: 'curious',
      confidence: 0.65,
      intensity: 'moderate',
      description: 'Slight head tilt, raised brows - curiosity',
    };
  }

  // SKEPTICAL: One brow raised, mouth slightly down
  if (Math.abs(leftBrowAngle - rightBrowAngle) > 0.03 && smileRatio < 2.8) {
    return {
      emotion: 'skeptical',
      confidence: 0.7,
      intensity: 'moderate',
      description: 'One brow raised, skeptical expression',
    };
  }

  // THOUGHTFUL: Eyes partially closed, mouth relaxed
  if (eyeOpenness < 0.07 && eyeOpenness > 0.04 && smileRatio > 2.5 && smileRatio < 3.5) {
    return {
      emotion: 'thoughtful',
      confidence: 0.68,
      intensity: 'subtle',
      description: 'Partially closed eyes, relaxed mouth - thoughtful',
    };
  }

  // PAIN/HURT: Eyes squeezed, mouth corners down, brows furrowed
  if (eyeOpenness < 0.05 && mouthCornerY > mouthCenterY + 0.01 && browFurrowed) {
    return {
      emotion: 'pain',
      confidence: 0.72,
      intensity: eyeOpenness < 0.03 ? 'strong' : 'moderate',
      description: 'Squeezed eyes, downturned mouth - pain',
    };
  }

  // STRESSED/ANXIOUS: Tight mouth, raised shoulders (implied), rapid micro-expressions
  if (mouthOpenness < 0.08 && (browFurrowed || browRaised) && eyeOpenness > 0.05) {
    return {
      emotion: 'stressed',
      confidence: 0.7,
      intensity: mouthOpenness < 0.05 ? 'strong' : 'moderate',
      description: 'Tight mouth, tense features - stress/anxiety',
    };
  }

  // NEUTRAL: Balanced metrics
  if (Math.abs(smileRatio - 3) < 0.5 && eyeOpenness > 0.06 && eyeOpenness < 0.1) {
    return {
      emotion: 'neutral',
      confidence: 0.8,
      intensity: 'subtle',
      description: 'Neutral expression',
    };
  }

  // DEFAULT
  return {
    emotion: 'unknown',
    confidence: 0.3,
    intensity: 'subtle',
    description: 'Unable to determine emotion',
  };
}

/**
 * Get all available emotions
 */
export function getAvailableEmotions() {
  return [
    'happy',
    'sad',
    'angry',
    'surprised',
    'fearful',
    'disgusted',
    'confused',
    'contemptuous',
    'anxious',
    'excited',
    'curious',
    'skeptical',
    'thoughtful',
    'pain',
    'stressed',
    'neutral',
    'unknown',
  ];
}

/**
 * Get emotion descriptions
 */
export function getEmotionDescriptions() {
  return {
    happy: { description: 'Joy and happiness', color: '#FFD700' },
    sad: { description: 'Sadness and sorrow', color: '#4169E1' },
    angry: { description: 'Anger and frustration', color: '#FF4500' },
    surprised: { description: 'Surprise and amazement', color: '#FF69B4' },
    fearful: { description: 'Fear and apprehension', color: '#8B008B' },
    disgusted: { description: 'Disgust and distaste', color: '#228B22' },
    confused: { description: 'Confusion and uncertainty', color: '#FFB6C1' },
    contemptuous: { description: 'Contempt and disdain', color: '#DC143C' },
    anxious: { description: 'Anxiety and nervousness', color: '#DAA520' },
    excited: { description: 'Excitement and enthusiasm', color: '#FF8C00' },
    curious: { description: 'Curiosity and interest', color: '#20B2AA' },
    skeptical: { description: 'Skepticism and doubt', color: '#696969' },
    thoughtful: { description: 'Deep thought and reflection', color: '#8A8A8A' },
    pain: { description: 'Pain and discomfort', color: '#C41E3A' },
    neutral: { description: 'Neutral expression', color: '#A9A9A9' },
  };
}
