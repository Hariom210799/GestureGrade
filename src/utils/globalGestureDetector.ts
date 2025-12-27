/**
 * Global Gesture Detector
 * Detects hand gestures from around the world
 * Includes gestures from: Western, Middle Eastern, Asian, African, and other cultures
 */

export interface GlobalGestureResult {
  gesture: string;
  confidence: number;
  category: string;
  culturalContext?: string;
}

/**
 * Detect global hand gestures
 * @param landmarks - Hand landmarks from MediaPipe (21 points)
 * @returns Detected gesture with confidence score
 */
export function detectGlobalGesture(landmarks: any): GlobalGestureResult {
  const lm = landmarks;

  const distance = (p1: any, p2: any) => {
    return Math.sqrt(
      Math.pow(p1.x - p2.x, 2) +
      Math.pow(p1.y - p2.y, 2) +
      Math.pow(p1.z - p2.z, 2)
    );
  };

  // Landmark indices
  const THUMB_TIP = 4, THUMB_IP = 3;
  const INDEX_TIP = 8, INDEX_PIP = 6;
  const MIDDLE_TIP = 12;
  const RING_TIP = 16;
  const PINKY_TIP = 20;
  const PALM_CENTER = 9, WRIST = 0;

  const indexDist = distance(lm[INDEX_TIP], lm[PALM_CENTER]);
  const middleDist = distance(lm[MIDDLE_TIP], lm[PALM_CENTER]);
  const ringDist = distance(lm[RING_TIP], lm[PALM_CENTER]);
  const pinkyDist = distance(lm[PINKY_TIP], lm[PALM_CENTER]);
  const thumbDist = distance(lm[THUMB_TIP], lm[PALM_CENTER]);
  const thumbUp = lm[THUMB_TIP].y < lm[THUMB_IP].y;

  // ===== GREETING GESTURES =====

  // Wave (hand open, moving sideways implied)
  if (
    indexDist > 0.15 && middleDist > 0.15 && ringDist > 0.15 && 
    pinkyDist > 0.15 && thumbDist > 0.1
  ) {
    return { gesture: 'wave', confidence: 0.9, category: 'greeting', culturalContext: 'Universal' };
  }

  // ===== POSITIVE GESTURES =====

  // Thumbs Up (Western positive)
  if (
    thumbUp &&
    indexDist < 0.2 && middleDist < 0.2 && ringDist < 0.25 && pinkyDist < 0.25
  ) {
    return { gesture: 'thumbs_up', confidence: 0.9, category: 'positive', culturalContext: 'Western' };
  }

  // Thumbs Down (Western negative)
  if (
    !thumbUp &&
    indexDist < 0.2 && middleDist < 0.2 && ringDist < 0.25 && pinkyDist < 0.25
  ) {
    return { gesture: 'thumbs_down', confidence: 0.9, category: 'negative', culturalContext: 'Western' };
  }

  // V-Sign / Peace (index + middle up, others down)
  if (
    indexDist > 0.12 && middleDist > 0.12 &&
    ringDist < 0.15 && pinkyDist < 0.15 &&
    distance(lm[INDEX_TIP], lm[MIDDLE_TIP]) < 0.1
  ) {
    return { gesture: 'peace_sign', confidence: 0.85, category: 'positive', culturalContext: 'Western' };
  }

  // OK Sign (thumb + index touching, others extended)
  if (
    distance(lm[THUMB_TIP], lm[INDEX_TIP]) < 0.08 &&
    middleDist > 0.1 && ringDist > 0.1 && pinkyDist > 0.1
  ) {
    return { gesture: 'ok_sign', confidence: 0.85, category: 'positive', culturalContext: 'Western' };
  }

  // Victory / Two Fingers (like peace but more relaxed)
  if (
    indexDist > 0.1 && middleDist > 0.1 &&
    ringDist < 0.12 && pinkyDist < 0.12
  ) {
    return { gesture: 'victory', confidence: 0.8, category: 'positive', culturalContext: 'Western' };
  }

  // ===== POINTING GESTURES =====

  // Index Finger Point (only index extended)
  if (
    indexDist > 0.15 &&
    middleDist < 0.12 && ringDist < 0.12 && pinkyDist < 0.12 &&
    thumbDist < 0.12
  ) {
    return { gesture: 'pointing', confidence: 0.85, category: 'gesture', culturalContext: 'Universal' };
  }

  // Index + Middle (two-finger point)
  if (
    indexDist > 0.12 && middleDist > 0.12 &&
    ringDist < 0.12 && pinkyDist < 0.12
  ) {
    return { gesture: 'two_finger_point', confidence: 0.8, category: 'gesture', culturalContext: 'Universal' };
  }

  // ===== HAND POSITIONS =====

  // Open Palm (all fingers spread wide)
  if (
    indexDist > 0.15 && middleDist > 0.15 &&
    ringDist > 0.15 && pinkyDist > 0.15 && thumbDist > 0.12
  ) {
    return { gesture: 'open_palm', confidence: 0.85, category: 'gesture', culturalContext: 'Universal' };
  }

  // Closed Fist (all fingers folded)
  if (
    indexDist < 0.08 && middleDist < 0.08 &&
    ringDist < 0.08 && pinkyDist < 0.08 && thumbDist < 0.08
  ) {
    return { gesture: 'fist', confidence: 0.85, category: 'gesture', culturalContext: 'Universal' };
  }

  // Pinch (thumb + index close, others relaxed)
  if (
    distance(lm[THUMB_TIP], lm[INDEX_TIP]) < 0.06 &&
    middleDist > 0.08 && ringDist > 0.08 && pinkyDist > 0.08
  ) {
    return { gesture: 'pinch', confidence: 0.8, category: 'gesture', culturalContext: 'Universal' };
  }

  // Three Fingers (index, middle, ring extended) - "W" hand
  if (
    indexDist > 0.12 && middleDist > 0.12 && ringDist > 0.12 &&
    pinkyDist < 0.12
  ) {
    return { gesture: 'three_fingers', confidence: 0.8, category: 'gesture', culturalContext: 'Universal' };
  }

  // Rock On (index + pinky up, middle + ring down) - Heavy Metal
  if (
    indexDist > 0.12 && pinkyDist > 0.12 &&
    middleDist < 0.12 && ringDist < 0.12
  ) {
    return { gesture: 'rock_on', confidence: 0.8, category: 'gesture', culturalContext: 'Western' };
  }

  // ===== ASIAN GESTURES =====

  // Chinese "Come Here" (fingers curled inward, palm facing you)
  if (
    indexDist < 0.12 && middleDist < 0.12 && ringDist < 0.12 && pinkyDist < 0.12 &&
    lm[INDEX_PIP].y > lm[INDEX_TIP].y
  ) {
    return { gesture: 'come_here', confidence: 0.75, category: 'gesture', culturalContext: 'Asian' };
  }

  // Chinese "Go Away" (hand pushed forward, palm down)
  if (
    indexDist > 0.1 && middleDist > 0.1 && ringDist > 0.1 && pinkyDist > 0.1 &&
    lm[WRIST].y > lm[MIDDLE_TIP].y
  ) {
    return { gesture: 'go_away', confidence: 0.75, category: 'gesture', culturalContext: 'Asian' };
  }

  // ===== MIDDLE EASTERN GESTURES =====

  // Talk to Hand (palm forward, gesture dismissive)
  if (
    indexDist > 0.15 && middleDist > 0.15 && ringDist > 0.15 && pinkyDist > 0.15 &&
    lm[WRIST].x < lm[PALM_CENTER].x
  ) {
    return { gesture: 'talk_to_hand', confidence: 0.7, category: 'gesture', culturalContext: 'Middle Eastern' };
  }

  // ===== DEFAULT =====

  return { gesture: 'unknown', confidence: 0.3, category: 'unknown' };
}

/**
 * Get all available global gestures
 */
export function getAvailableGestures() {
  return [
    { name: 'thumbs_up', category: 'positive', cultures: ['Western'] },
    { name: 'thumbs_down', category: 'negative', cultures: ['Western'] },
    { name: 'peace_sign', category: 'positive', cultures: ['Western'] },
    { name: 'ok_sign', category: 'positive', cultures: ['Western'] },
    { name: 'victory', category: 'positive', cultures: ['Western'] },
    { name: 'wave', category: 'greeting', cultures: ['Universal'] },
    { name: 'pointing', category: 'gesture', cultures: ['Universal'] },
    { name: 'two_finger_point', category: 'gesture', cultures: ['Universal'] },
    { name: 'open_palm', category: 'gesture', cultures: ['Universal'] },
    { name: 'fist', category: 'gesture', cultures: ['Universal'] },
    { name: 'pinch', category: 'gesture', cultures: ['Universal'] },
    { name: 'three_fingers', category: 'gesture', cultures: ['Universal'] },
    { name: 'rock_on', category: 'gesture', cultures: ['Western'] },
    { name: 'come_here', category: 'gesture', cultures: ['Asian'] },
    { name: 'go_away', category: 'gesture', cultures: ['Asian'] },
    { name: 'talk_to_hand', category: 'gesture', cultures: ['Middle Eastern'] },
  ];
}
