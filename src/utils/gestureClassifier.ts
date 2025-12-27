// Gesture classification utility
import type { Hand } from './handTracking';
import { HAND_LANDMARKS, distanceBetweenLandmarks, getHandCenter } from './handTracking';

/**
 * Result from gesture classification
 */
export interface GestureResult {
  label: string; // Can be any label including sign language letters A-Z
  confidence: number;
  details?: {
    primaryRule?: string;
    secondaryRules?: string[];
  };
}

/**
 * Classify hand gesture based on landmark positions and relative geometry
 *
 * @param hand - Hand object with landmarks from MediaPipe
 * @returns GestureResult with gesture label and confidence score
 */
export function classifyGesture(hand: Hand): GestureResult {
  // Get landmarks for easier reference
  const landmarks = hand.landmarks;
  const palmCenter = getHandCenter(hand);

  // Collect all gesture detections
  const thumbsUp = detectThumbsUp(landmarks, palmCenter);
  const thumbsDown = detectThumbsDown(landmarks, palmCenter);
  const peace = detectPeace(landmarks, palmCenter);
  const okSign = detectOkSign(landmarks, palmCenter);
  const heart = detectHeart(landmarks, palmCenter);
  const rock = detectRock(landmarks, palmCenter);
  const callMe = detectCallMe(landmarks, palmCenter);
  const fingersCrossed = detectFingersCrossed(landmarks, palmCenter);
  const stop = detectStop(landmarks, palmCenter);
  const comeHere = detectComeHere(landmarks, palmCenter);
  const raisedFist = detectRaisedFist(landmarks, palmCenter);
  const clenchedFist = detectClenchedFist(landmarks, palmCenter);
  const clapping = detectClapping(landmarks, palmCenter);
  const openPalm = detectOpenPalm(landmarks, palmCenter);

  // Return the highest confidence gesture
  const allGestures = [
    thumbsUp, thumbsDown, peace, okSign, heart, rock, callMe, 
    fingersCrossed, stop, comeHere, raisedFist, clenchedFist, 
    clapping, openPalm
  ];
  
  const highest = allGestures.reduce((max, gesture) =>
    gesture.confidence > max.confidence ? gesture : max
  );

  return highest.confidence > 0.3
    ? highest
    : { label: 'unknown', confidence: 0 };
}

/**
 * Detect THUMBS UP gesture
 *
 * Rules:
 * - Thumb pointing upward (thumb tip Y < thumb base Y)
 * - Thumb distance from palm > threshold (extended)
 * - Other fingers folded (close to palm center)
 */
function detectThumbsUp(
  landmarks: any[],
  palmCenter: any
): GestureResult {
  const thumbTip = landmarks[HAND_LANDMARKS.THUMB_TIP];
  const thumbMCP = landmarks[HAND_LANDMARKS.THUMB_MCP];
  const wrist = landmarks[HAND_LANDMARKS.WRIST];

  const indexTip = landmarks[HAND_LANDMARKS.INDEX_TIP];
  const middleTip = landmarks[HAND_LANDMARKS.MIDDLE_TIP];
  const ringTip = landmarks[HAND_LANDMARKS.RING_TIP];
  const pinkyTip = landmarks[HAND_LANDMARKS.PINKY_TIP];

  let confidence = 0;
  const rules: string[] = [];

  // Rule 1: Thumb pointing upward (Y axis)
  const thumbPointingUp = thumbTip.y < thumbMCP.y - 0.05;
  if (thumbPointingUp) {
    confidence += 0.3;
    rules.push('Thumb pointing upward');
  }

  // Rule 2: Thumb extended (distance from wrist)
  const thumbDistance = distanceBetweenLandmarks(thumbTip, wrist);
  const thumbExtended = thumbDistance > 0.25;
  if (thumbExtended) {
    confidence += 0.25;
    rules.push('Thumb is extended');
  }

  // Rule 3: Other fingers folded/close to palm
  const indexDistance = distanceBetweenLandmarks(indexTip, palmCenter);
  const middleDistance = distanceBetweenLandmarks(middleTip, palmCenter);
  const ringDistance = distanceBetweenLandmarks(ringTip, palmCenter);
  const pinkyDistance = distanceBetweenLandmarks(pinkyTip, palmCenter);

  const fingersFolded =
    indexDistance < 0.15 &&
    middleDistance < 0.15 &&
    ringDistance < 0.15 &&
    pinkyDistance < 0.15;

  if (fingersFolded) {
    confidence += 0.45;
    rules.push('All other fingers are folded');
  }

  return {
    label: 'thumbs_up',
    confidence: Math.min(confidence, 1.0),
    details: {
      primaryRule: 'Thumb up + fingers folded',
      secondaryRules: rules,
    },
  };
}

/**
 * Detect THUMBS DOWN gesture
 *
 * Rules:
 * - Thumb pointing downward (thumb tip Y > thumb base Y)
 * - Thumb distance from palm > threshold (extended)
 * - Other fingers folded (close to palm center)
 */
function detectThumbsDown(
  landmarks: any[],
  palmCenter: any
): GestureResult {
  const thumbTip = landmarks[HAND_LANDMARKS.THUMB_TIP];
  const thumbMCP = landmarks[HAND_LANDMARKS.THUMB_MCP];
  const wrist = landmarks[HAND_LANDMARKS.WRIST];

  const indexTip = landmarks[HAND_LANDMARKS.INDEX_TIP];
  const middleTip = landmarks[HAND_LANDMARKS.MIDDLE_TIP];
  const ringTip = landmarks[HAND_LANDMARKS.RING_TIP];
  const pinkyTip = landmarks[HAND_LANDMARKS.PINKY_TIP];

  let confidence = 0;
  const rules: string[] = [];

  // Rule 1: Thumb pointing downward (Y axis)
  const thumbPointingDown = thumbTip.y > thumbMCP.y + 0.05;
  if (thumbPointingDown) {
    confidence += 0.35;
    rules.push('Thumb pointing downward');
  }

  // Rule 2: Thumb extended (distance from wrist)
  const thumbDistance = distanceBetweenLandmarks(thumbTip, wrist);
  const thumbExtended = thumbDistance > 0.22;
  if (thumbExtended) {
    confidence += 0.3;
    rules.push('Thumb is extended');
  }

  // Rule 3: Other fingers folded/close to palm
  const indexDistance = distanceBetweenLandmarks(indexTip, palmCenter);
  const middleDistance = distanceBetweenLandmarks(middleTip, palmCenter);
  const ringDistance = distanceBetweenLandmarks(ringTip, palmCenter);
  const pinkyDistance = distanceBetweenLandmarks(pinkyTip, palmCenter);

  const fingersFolded =
    indexDistance < 0.16 &&
    middleDistance < 0.16 &&
    ringDistance < 0.16 &&
    pinkyDistance < 0.16;

  if (fingersFolded) {
    confidence += 0.35;
    rules.push('All other fingers are folded');
  }

  return {
    label: 'thumbs_down',
    confidence: Math.min(confidence, 1.0),
    details: {
      primaryRule: 'Thumb down + fingers folded',
      secondaryRules: rules,
    },
  };
}

/**
 * Detect PEACE gesture (V sign)
 *
 * Rules:
 * - Index and middle fingers extended upward/away from palm
 * - Ring and pinky fingers folded
 * - Distance between index and middle fingers moderate (not touching)
 */
function detectPeace(
  landmarks: any[],
  palmCenter: any
): GestureResult {
  const indexTip = landmarks[HAND_LANDMARKS.INDEX_TIP];
  const middleTip = landmarks[HAND_LANDMARKS.MIDDLE_TIP];
  const ringTip = landmarks[HAND_LANDMARKS.RING_TIP];
  const pinkyTip = landmarks[HAND_LANDMARKS.PINKY_TIP];
  // const thumbTip = landmarks[HAND_LANDMARKS.THUMB_TIP];

  let confidence = 0;
  const rules: string[] = [];

  // Rule 1: Index and middle fingers extended
  const indexDistance = distanceBetweenLandmarks(indexTip, palmCenter);
  const middleDistance = distanceBetweenLandmarks(middleTip, palmCenter);

  const indexExtended = indexDistance > 0.16;
  const middleExtended = middleDistance > 0.16;

  if (indexExtended && middleExtended) {
    confidence += 0.35;
    rules.push('Index and middle fingers extended');
  } else if (indexExtended || middleExtended) {
    confidence += 0.18;
    rules.push('At least one of index/middle extended');
  }

  // Rule 2: Ring and pinky folded
  const ringDistance = distanceBetweenLandmarks(ringTip, palmCenter);
  const pinkyDistance = distanceBetweenLandmarks(pinkyTip, palmCenter);

  const ringFolded = ringDistance < 0.14;
  const pinkyFolded = pinkyDistance < 0.14;

  if (ringFolded && pinkyFolded) {
    confidence += 0.3;
    rules.push('Ring and pinky fingers are folded');
  } else if (ringFolded || pinkyFolded) {
    confidence += 0.15;
    rules.push('At least one of ring/pinky folded');
  }

  // Rule 3: Index and middle separated (V shape)
  const fingerSeparation = distanceBetweenLandmarks(indexTip, middleTip);
  const properSeparation = fingerSeparation > 0.04 && fingerSeparation < 0.3;

  if (properSeparation) {
    confidence += 0.2;
    rules.push('Index and middle fingers form V shape');
  }

  return {
    label: 'peace',
    confidence: Math.min(confidence, 1.0),
    details: {
      primaryRule: 'Index + middle extended, ring + pinky folded',
      secondaryRules: rules,
    },
  };
}

/**
 * Detect OK SIGN gesture
 *
 * Rules:
 * - Thumb and index forming a circle/pinch (small distance)
 * - Other three fingers extended upward
 * - Thumb and index at similar Y level
 */
function detectOkSign(
  landmarks: any[],
  palmCenter: any
): GestureResult {
  const thumbTip = landmarks[HAND_LANDMARKS.THUMB_TIP];
  const indexTip = landmarks[HAND_LANDMARKS.INDEX_TIP];
  const middleTip = landmarks[HAND_LANDMARKS.MIDDLE_TIP];
  const ringTip = landmarks[HAND_LANDMARKS.RING_TIP];
  const pinkyTip = landmarks[HAND_LANDMARKS.PINKY_TIP];

  let confidence = 0;
  const rules: string[] = [];

  // Rule 1: Thumb and index pinching (small distance)
  const thumbIndexDistance = distanceBetweenLandmarks(thumbTip, indexTip);
  const isPinching = thumbIndexDistance < 0.1;

  if (isPinching) {
    confidence += 0.35;
    rules.push('Thumb and index forming pinch');
  }

  // Rule 2: Other three fingers extended away from palm
  const middleDistance = distanceBetweenLandmarks(middleTip, palmCenter);
  const ringDistance = distanceBetweenLandmarks(ringTip, palmCenter);
  const pinkyDistance = distanceBetweenLandmarks(pinkyTip, palmCenter);

  const othersExtended =
    middleDistance > 0.15 &&
    ringDistance > 0.15 &&
    pinkyDistance > 0.15;

  if (othersExtended) {
    confidence += 0.35;
    rules.push('Middle, ring, and pinky fingers extended');
  } else {
    // Give partial credit if at least 2 extended
    const extendedCount = (middleDistance > 0.15 ? 1 : 0) + (ringDistance > 0.15 ? 1 : 0) + (pinkyDistance > 0.15 ? 1 : 0);
    if (extendedCount >= 2) {
      confidence += 0.2;
      rules.push('At least 2 of middle/ring/pinky extended');
    }
  }

  // Rule 3: Thumb and index roughly at same Y level (forming circle)
  const thumbIndexYDiff = Math.abs(thumbTip.y - indexTip.y);
  const circleLike = thumbIndexYDiff < 0.1;

  if (circleLike) {
    confidence += 0.15;
    rules.push('Thumb and index at similar Y level');
  }

  return {
    label: 'ok_sign',
    confidence: Math.min(confidence, 1.0),
    details: {
      primaryRule: 'Thumb-index pinch + other fingers extended',
      secondaryRules: rules,
    },
  };
}

/**
 * Detect HEART gesture (both hands forming a heart shape)
 *
 * Rules:
 * - Index and thumb form a loop/circle shape
 * - Other fingers extended or slightly curled
 * - Hands positioned to form a heart outline
 */
function detectHeart(
  landmarks: any[],
  palmCenter: any
): GestureResult {
  const thumbTip = landmarks[HAND_LANDMARKS.THUMB_TIP];
  const indexTip = landmarks[HAND_LANDMARKS.INDEX_TIP];
  const middleTip = landmarks[HAND_LANDMARKS.MIDDLE_TIP];
  const ringTip = landmarks[HAND_LANDMARKS.RING_TIP];
  const pinkyTip = landmarks[HAND_LANDMARKS.PINKY_TIP];

  let confidence = 0;
  const rules: string[] = [];

  // Rule 1: Thumb and index finger are close together (forming loop)
  const thumbIndexDistance = distanceBetweenLandmarks(thumbTip, indexTip);
  const thumbIndexClose = thumbIndexDistance < 0.12;
  if (thumbIndexClose) {
    confidence += 0.3;
    rules.push('Thumb and index finger close together');
  } else if (thumbIndexDistance < 0.15) {
    confidence += 0.15;
    rules.push('Thumb and index moderately close');
  }

  // Rule 2: Other fingers extended outward
  const middleExtended = distanceBetweenLandmarks(middleTip, palmCenter) > 0.12;
  const ringExtended = distanceBetweenLandmarks(ringTip, palmCenter) > 0.12;
  const pinkyExtended = distanceBetweenLandmarks(pinkyTip, palmCenter) > 0.12;

  const fingersExtended = middleExtended && ringExtended && pinkyExtended;
  if (fingersExtended) {
    confidence += 0.3;
    rules.push('Other fingers extended from palm');
  } else {
    // Partial credit if at least 2 extended
    const extendedCount = (middleExtended ? 1 : 0) + (ringExtended ? 1 : 0) + (pinkyExtended ? 1 : 0);
    if (extendedCount >= 2) {
      confidence += 0.15;
      rules.push('At least 2 other fingers extended');
    }
  }

  // Rule 3: Thumb position (forming loop with index)
  const thumbBelowIndex = thumbTip.y > indexTip.y - 0.08;
  if (thumbBelowIndex) {
    confidence += 0.15;
    rules.push('Thumb below index finger');
  }

  // Rule 4: Hand not fully open (distinctive from open_palm)
  const indexRingDistance = distanceBetweenLandmarks(indexTip, ringTip);
  const notFullySpread = indexRingDistance < 0.25;
  if (notFullySpread) {
    confidence += 0.1;
    rules.push('Hand not fully spread (forming loop)');
  }

  return {
    label: 'heart',
    confidence: Math.min(confidence, 1.0),
    details: {
      primaryRule: 'Thumb-index loop + other fingers extended',
      secondaryRules: rules,
    },
  };
}

/**
 * Detect ROCK gesture (index and pinky extended, middle/ring folded)
 * 🤘
 */
function detectRock(
  landmarks: any[],
  palmCenter: any
): GestureResult {
  const indexTip = landmarks[HAND_LANDMARKS.INDEX_TIP];
  const pinkyTip = landmarks[HAND_LANDMARKS.PINKY_TIP];
  const middleTip = landmarks[HAND_LANDMARKS.MIDDLE_TIP];
  const ringTip = landmarks[HAND_LANDMARKS.RING_TIP];

  let confidence = 0;
  const rules: string[] = [];

  // Index and pinky extended
  const indexExtended = distanceBetweenLandmarks(indexTip, palmCenter) > 0.12;
  const pinkyExtended = distanceBetweenLandmarks(pinkyTip, palmCenter) > 0.12;
  if (indexExtended && pinkyExtended) {
    confidence += 0.4;
    rules.push('Index and pinky extended');
  } else if (indexExtended || pinkyExtended) {
    confidence += 0.15;
    rules.push('At least one of index/pinky extended');
  }

  // Middle and ring folded
  const middleFolded = distanceBetweenLandmarks(middleTip, palmCenter) < 0.15;
  const ringFolded = distanceBetweenLandmarks(ringTip, palmCenter) < 0.15;
  if (middleFolded && ringFolded) {
    confidence += 0.4;
    rules.push('Middle and ring fingers folded');
  } else if (middleFolded || ringFolded) {
    confidence += 0.15;
    rules.push('At least one of middle/ring folded');
  }

  // Index and pinky far apart
  const indexPinkyDistance = distanceBetweenLandmarks(indexTip, pinkyTip);
  if (indexPinkyDistance > 0.08) {
    confidence += 0.2;
    rules.push('Index and pinky spread apart');
  }

  return {
    label: 'rock',
    confidence: Math.min(confidence, 1.0),
    details: { primaryRule: 'Index and pinky up, middle/ring down', secondaryRules: rules },
  };
}

/**
 * Detect CALL ME gesture (pinky and thumb extended, others folded)
 * 🤙
 */
function detectCallMe(
  landmarks: any[],
  palmCenter: any
): GestureResult {
  const thumbTip = landmarks[HAND_LANDMARKS.THUMB_TIP];
  const pinkyTip = landmarks[HAND_LANDMARKS.PINKY_TIP];
  const indexTip = landmarks[HAND_LANDMARKS.INDEX_TIP];
  const middleTip = landmarks[HAND_LANDMARKS.MIDDLE_TIP];
  const ringTip = landmarks[HAND_LANDMARKS.RING_TIP];

  let confidence = 0;
  const rules: string[] = [];

  // Thumb and pinky extended
  const thumbExtended = distanceBetweenLandmarks(thumbTip, palmCenter) > 0.15;
  const pinkyExtended = distanceBetweenLandmarks(pinkyTip, palmCenter) > 0.15;
  if (thumbExtended && pinkyExtended) {
    confidence += 0.35;
    rules.push('Thumb and pinky extended');
  }

  // Other fingers folded
  const indexFolded = distanceBetweenLandmarks(indexTip, palmCenter) < 0.12;
  const middleFolded = distanceBetweenLandmarks(middleTip, palmCenter) < 0.12;
  const ringFolded = distanceBetweenLandmarks(ringTip, palmCenter) < 0.12;
  if (indexFolded && middleFolded && ringFolded) {
    confidence += 0.35;
    rules.push('Middle three fingers folded');
  }

  // Thumb and pinky close in positioning
  const thumbPinkyDistance = distanceBetweenLandmarks(thumbTip, pinkyTip);
  if (thumbPinkyDistance < 0.3) {
    confidence += 0.3;
    rules.push('Thumb and pinky close positioning');
  }

  return {
    label: 'call_me',
    confidence: Math.min(confidence, 1.0),
    details: { primaryRule: 'Thumb and pinky extended, others folded', secondaryRules: rules },
  };
}

/**
 * Detect FINGERS CROSSED gesture
 * 🤞
 */
function detectFingersCrossed(
  landmarks: any[],
  palmCenter: any
): GestureResult {
  const indexTip = landmarks[HAND_LANDMARKS.INDEX_TIP];
  const middleTip = landmarks[HAND_LANDMARKS.MIDDLE_TIP];

  let confidence = 0;
  const rules: string[] = [];

  // Both extended
  const indexExtended = distanceBetweenLandmarks(indexTip, palmCenter) > 0.15;
  const middleExtended = distanceBetweenLandmarks(middleTip, palmCenter) > 0.15;
  if (indexExtended && middleExtended) {
    confidence += 0.3;
    rules.push('Index and middle extended');
  }

  // Other fingers folded
  const ringTip = landmarks[HAND_LANDMARKS.RING_TIP];
  const pinkyTip = landmarks[HAND_LANDMARKS.PINKY_TIP];
  const ringFolded = distanceBetweenLandmarks(ringTip, palmCenter) < 0.12;
  const pinkyFolded = distanceBetweenLandmarks(pinkyTip, palmCenter) < 0.12;
  if (ringFolded && pinkyFolded) {
    confidence += 0.25;
    rules.push('Ring and pinky folded');
  }

  // Fingers close together (crossing effect)
  const indexMiddleDistance = distanceBetweenLandmarks(indexTip, middleTip);
  if (indexMiddleDistance < 0.08) {
    confidence += 0.45;
    rules.push('Index and middle fingers close (crossing)');
  }

  return {
    label: 'fingers_crossed',
    confidence: Math.min(confidence, 1.0),
    details: { primaryRule: 'Index and middle crossed, others folded', secondaryRules: rules },
  };
}

/**
 * Detect STOP gesture (open palm facing forward, raised position)
 * ✋
 */
function detectStop(
  landmarks: any[],
  palmCenter: any
): GestureResult {
  const wrist = landmarks[HAND_LANDMARKS.WRIST];
  const indexTip = landmarks[HAND_LANDMARKS.INDEX_TIP];
  const middleTip = landmarks[HAND_LANDMARKS.MIDDLE_TIP];
  const ringTip = landmarks[HAND_LANDMARKS.RING_TIP];
  const pinkyTip = landmarks[HAND_LANDMARKS.PINKY_TIP];
  const thumbTip = landmarks[HAND_LANDMARKS.THUMB_TIP];

  let confidence = 0;
  const rules: string[] = [];

  // All fingers extended
  const allExtended =
    distanceBetweenLandmarks(indexTip, palmCenter) > 0.15 &&
    distanceBetweenLandmarks(middleTip, palmCenter) > 0.15 &&
    distanceBetweenLandmarks(ringTip, palmCenter) > 0.15 &&
    distanceBetweenLandmarks(pinkyTip, palmCenter) > 0.15 &&
    distanceBetweenLandmarks(thumbTip, palmCenter) > 0.12;

  if (allExtended) {
    confidence += 0.4;
    rules.push('All fingers extended');
  }

  // Palm raised (hand higher than wrist)
  const fingersTipsY = [indexTip.y, middleTip.y, ringTip.y, pinkyTip.y];
  const avgFingerY = fingersTipsY.reduce((a, b) => a + b) / fingersTipsY.length;
  if (avgFingerY < wrist.y - 0.15) {
    confidence += 0.35;
    rules.push('Hand raised above wrist');
  }

  // Fingers aligned vertically
  const fingerVariance =
    Math.max(...fingersTipsY) - Math.min(...fingersTipsY);
  if (fingerVariance < 0.1) {
    confidence += 0.25;
    rules.push('Fingers aligned horizontally');
  }

  return {
    label: 'stop',
    confidence: Math.min(confidence, 1.0),
    details: { primaryRule: 'Open palm raised position', secondaryRules: rules },
  };
}

/**
 * Detect COME HERE gesture (palm up, fingers curling)
 */
function detectComeHere(
  landmarks: any[],
  palmCenter: any
): GestureResult {
  const indexTip = landmarks[HAND_LANDMARKS.INDEX_TIP];
  const indexPip = landmarks[HAND_LANDMARKS.INDEX_PIP];
  const middleTip = landmarks[HAND_LANDMARKS.MIDDLE_TIP];
  const middlePip = landmarks[HAND_LANDMARKS.MIDDLE_PIP];
  const wrist = landmarks[HAND_LANDMARKS.WRIST];

  let confidence = 0;
  const rules: string[] = [];

  // Fingers curled (tip closer to base than extended)
  const indexCurled = distanceBetweenLandmarks(indexTip, indexPip) < 0.08;
  const middleCurled = distanceBetweenLandmarks(middleTip, middlePip) < 0.08;
  if (indexCurled && middleCurled) {
    confidence += 0.35;
    rules.push('Fingers curled inward');
  }

  // Palm facing upward (Y position check)
  const palmY = palmCenter.y;
  const wristY = wrist.y;
  if (palmY > wristY) {
    confidence += 0.3;
    rules.push('Palm facing upward');
  }

  // Hand not too wide open
  const handWidth =
    Math.abs(indexTip.x - landmarks[HAND_LANDMARKS.PINKY_TIP].x);
  if (handWidth < 0.2) {
    confidence += 0.35;
    rules.push('Hand in compact curling position');
  }

  return {
    label: 'come_here',
    confidence: Math.min(confidence, 1.0),
    details: { primaryRule: 'Palm up, fingers curled inward', secondaryRules: rules },
  };
}

/**
 * Detect RAISED FIST gesture (fist with arm extended upward)
 */
function detectRaisedFist(
  landmarks: any[],
  palmCenter: any
): GestureResult {
  const indexTip = landmarks[HAND_LANDMARKS.INDEX_TIP];
  const middleTip = landmarks[HAND_LANDMARKS.MIDDLE_TIP];
  const ringTip = landmarks[HAND_LANDMARKS.RING_TIP];
  const pinkyTip = landmarks[HAND_LANDMARKS.PINKY_TIP];
  const thumbTip = landmarks[HAND_LANDMARKS.THUMB_TIP];
  const wrist = landmarks[HAND_LANDMARKS.WRIST];

  let confidence = 0;
  const rules: string[] = [];

  // All fingers folded (close to palm)
  const allFolded =
    distanceBetweenLandmarks(indexTip, palmCenter) < 0.1 &&
    distanceBetweenLandmarks(middleTip, palmCenter) < 0.1 &&
    distanceBetweenLandmarks(ringTip, palmCenter) < 0.1 &&
    distanceBetweenLandmarks(pinkyTip, palmCenter) < 0.1;

  if (allFolded) {
    confidence += 0.4;
    rules.push('All fingers folded tightly');
  }

  // Thumb on side (not extended)
  const thumbSide = distanceBetweenLandmarks(thumbTip, palmCenter) < 0.12;
  if (thumbSide) {
    confidence += 0.25;
    rules.push('Thumb folded on side');
  }

  // Hand position (compact)
  const handCompactness =
    Math.max(
      distanceBetweenLandmarks(indexTip, wrist),
      distanceBetweenLandmarks(middleTip, wrist)
    ) < 0.25;

  if (handCompactness) {
    confidence += 0.35;
    rules.push('Hand in compact fist position');
  }

  return {
    label: 'raised_fist',
    confidence: Math.min(confidence, 1.0),
    details: { primaryRule: 'All fingers folded, tight fist', secondaryRules: rules },
  };
}

/**
 * Detect CLENCHED FIST gesture (tight closed fist)
 */
function detectClenchedFist(
  landmarks: any[],
  palmCenter: any
): GestureResult {
  const indexTip = landmarks[HAND_LANDMARKS.INDEX_TIP];
  const middleTip = landmarks[HAND_LANDMARKS.MIDDLE_TIP];
  const ringTip = landmarks[HAND_LANDMARKS.RING_TIP];
  const pinkyTip = landmarks[HAND_LANDMARKS.PINKY_TIP];
  const thumbTip = landmarks[HAND_LANDMARKS.THUMB_TIP];

  let confidence = 0;
  const rules: string[] = [];

  // All fingers very close to palm (clenched)
  const indexClenched = distanceBetweenLandmarks(indexTip, palmCenter) < 0.09;
  const middleClenched = distanceBetweenLandmarks(middleTip, palmCenter) < 0.09;
  const ringClenched = distanceBetweenLandmarks(ringTip, palmCenter) < 0.09;
  const pinkyClenched = distanceBetweenLandmarks(pinkyTip, palmCenter) < 0.09;

  const allClenched = indexClenched && middleClenched && ringClenched && pinkyClenched;
  if (allClenched) {
    confidence += 0.5;
    rules.push('All fingers tightly clenched');
  }

  // Thumb hidden/folded
  const thumbHidden = distanceBetweenLandmarks(thumbTip, palmCenter) < 0.1;
  if (thumbHidden) {
    confidence += 0.35;
    rules.push('Thumb folded and hidden');
  }

  // Compact palm area
  const handSize =
    (distanceBetweenLandmarks(indexTip, pinkyTip) +
      distanceBetweenLandmarks(middleTip, ringTip)) /
    2;
  if (handSize < 0.15) {
    confidence += 0.15;
    rules.push('Very compact hand size');
  }

  return {
    label: 'clenched_fist',
    confidence: Math.min(confidence, 1.0),
    details: { primaryRule: 'Tight closed fist, fingers hidden', secondaryRules: rules },
  };
}

/**
 * Detect CLAPPING gesture (both hands moving together, palms facing each other)
 */
function detectClapping(
  landmarks: any[],
  palmCenter: any
): GestureResult {
  const indexTip = landmarks[HAND_LANDMARKS.INDEX_TIP];
  const middleTip = landmarks[HAND_LANDMARKS.MIDDLE_TIP];
  const ringTip = landmarks[HAND_LANDMARKS.RING_TIP];
  const pinkyTip = landmarks[HAND_LANDMARKS.PINKY_TIP];

  let confidence = 0;
  const rules: string[] = [];

  // Fingers extended (open hands clapping)
  const fingersOpen =
    distanceBetweenLandmarks(indexTip, palmCenter) > 0.12 &&
    distanceBetweenLandmarks(middleTip, palmCenter) > 0.12 &&
    distanceBetweenLandmarks(ringTip, palmCenter) > 0.12 &&
    distanceBetweenLandmarks(pinkyTip, palmCenter) > 0.12;

  if (fingersOpen) {
    confidence += 0.35;
    rules.push('Fingers open and extended');
  }

  // Fingers spread apart (not in fist)
  const fingerSpread =
    distanceBetweenLandmarks(indexTip, pinkyTip) > 0.12;
  if (fingerSpread) {
    confidence += 0.35;
    rules.push('Fingers spread for clapping motion');
  }

  // Thumb position (not hidden)
  const thumbTip = landmarks[HAND_LANDMARKS.THUMB_TIP];
  const thumbVisible = distanceBetweenLandmarks(thumbTip, palmCenter) > 0.08;
  if (thumbVisible) {
    confidence += 0.3;
    rules.push('Thumb visible and extended');
  }

  return {
    label: 'clapping',
    confidence: Math.min(confidence, 1.0),
    details: { primaryRule: 'Open hands with spread fingers', secondaryRules: rules },
  };
}

/**
 * Detect OPEN PALM gesture
 *
 * Rules:
 * - All five fingers extended away from palm center
 * - Fingers spread apart (not touching)
 * - Palm facing camera (relatively flat hand)
 */
function detectOpenPalm(
  landmarks: any[],
  palmCenter: any
): GestureResult {
  const thumbTip = landmarks[HAND_LANDMARKS.THUMB_TIP];
  const indexTip = landmarks[HAND_LANDMARKS.INDEX_TIP];
  const middleTip = landmarks[HAND_LANDMARKS.MIDDLE_TIP];
  const ringTip = landmarks[HAND_LANDMARKS.RING_TIP];
  const pinkyTip = landmarks[HAND_LANDMARKS.PINKY_TIP];

  let confidence = 0;
  const rules: string[] = [];

  // Rule 1: All fingers extended
  const thumbDistance = distanceBetweenLandmarks(thumbTip, palmCenter);
  const indexDistance = distanceBetweenLandmarks(indexTip, palmCenter);
  const middleDistance = distanceBetweenLandmarks(middleTip, palmCenter);
  const ringDistance = distanceBetweenLandmarks(ringTip, palmCenter);
  const pinkyDistance = distanceBetweenLandmarks(pinkyTip, palmCenter);

  const allExtended =
    thumbDistance > 0.15 &&
    indexDistance > 0.18 &&
    middleDistance > 0.22 &&
    ringDistance > 0.18 &&
    pinkyDistance > 0.15;

  if (allExtended) {
    confidence += 0.5;
    rules.push('All five fingers extended from palm');
  }

  // Rule 2: Fingers spread apart (no two fingers too close)
  const fingerSpacing = {
    indexMiddle: distanceBetweenLandmarks(indexTip, middleTip),
    middleRing: distanceBetweenLandmarks(middleTip, ringTip),
    ringPinky: distanceBetweenLandmarks(ringTip, pinkyTip),
  };

  const properlySpreaded =
    fingerSpacing.indexMiddle > 0.05 &&
    fingerSpacing.middleRing > 0.05 &&
    fingerSpacing.ringPinky > 0.05;

  if (properlySpreaded) {
    confidence += 0.35;
    rules.push('Fingers are properly spread apart');
  }

  // Rule 3: Thumb position (not too far to the side)
  const thumbIndexDistance = distanceBetweenLandmarks(thumbTip, indexTip);
  const goodThumbPosition = thumbIndexDistance > 0.08;

  if (goodThumbPosition) {
    confidence += 0.15;
    rules.push('Thumb in appropriate position');
  }

  return {
    label: 'open_palm',
    confidence: Math.min(confidence, 1.0),
    details: {
      primaryRule: 'All fingers extended and spread',
      secondaryRules: rules,
    },
  };
}

/**
 * Get gesture from multiple detected hands
 * Returns gesture from highest confidence hand
 *
 * @param hands - Array of Hand objects
 * @returns GestureResult from the most confident hand
 */
export function classifyGesturesFromHands(hands: Hand[]): GestureResult {
  if (hands.length === 0) {
    return { label: 'unknown', confidence: 0 };
  }

  // Classify gesture for each hand and return the most confident one
  const gestures = hands.map((hand) => classifyGesture(hand));
  return gestures.reduce((best, gesture) =>
    gesture.confidence > best.confidence ? gesture : best
  );
}
