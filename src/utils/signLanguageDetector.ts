import type { Hand } from './handTracking';
import { HAND_LANDMARKS, getHandCenter } from './handTracking';

/**
 * ASL (American Sign Language) Letter Detection
 * 
 * Detects 26 sign language letters A-Z based on hand landmark positions.
 * Each letter has specific finger configurations.
 */

export interface SignLanguageResult {
  letter: string; // 'A' to 'Z' or 'UNKNOWN'
  confidence: number;
  description?: string;
}

/**
 * Detect ASL letter from hand landmarks
 * 
 * @param hand - Hand object with landmarks from MediaPipe
 * @returns SignLanguageResult with detected letter and confidence
 */
export function detectSignLanguageLetter(hand: Hand): SignLanguageResult {
  const landmarks = hand.landmarks;
  const palmCenter = getHandCenter(hand);

  // Try each letter detector
  const detectors = [
    detectLetterA,
    detectLetterB,
    detectLetterC,
    detectLetterD,
    detectLetterE,
    detectLetterF,
    detectLetterG,
    detectLetterH,
    detectLetterI,
    detectLetterJ,
    detectLetterK,
    detectLetterL,
    detectLetterM,
    detectLetterN,
    detectLetterO,
    detectLetterP,
    detectLetterQ,
    detectLetterR,
    detectLetterS,
    detectLetterT,
    detectLetterU,
    detectLetterV,
    detectLetterW,
    detectLetterX,
    detectLetterY,
    detectLetterZ,
  ];

  const results = detectors.map(detector => detector(landmarks, palmCenter));
  const highest = results.reduce((max, result) =>
    result.confidence > max.confidence ? result : max
  );

  return highest.confidence > 0.6
    ? highest
    : { letter: 'UNKNOWN', confidence: 0 };
}

// Helper function: Check if finger is extended
function isFingerExtended(landmarks: any[], tipIdx: number, pipIdx: number): boolean {
  const tip = landmarks[tipIdx];
  const pip = landmarks[pipIdx];
  return tip.y < pip.y - 0.05; // Tip above PIP joint
}

// Helper function: Check if finger is folded
function isFingerFolded(landmarks: any[], tipIdx: number, _pipIdx: number, mcpIdx: number): boolean {
  const tip = landmarks[tipIdx];
  const mcp = landmarks[mcpIdx];
  const foldedThreshold = 0.03;
  return Math.abs(tip.y - mcp.y) < foldedThreshold;
}

// Helper function: Check if two landmarks are close together
function isClose(l1: any, l2: any, threshold: number = 0.08): boolean {
  const dx = l1.x - l2.x;
  const dy = l1.y - l2.y;
  return Math.sqrt(dx * dx + dy * dy) < threshold;
}

// ============ LETTER DETECTORS ============

function detectLetterA(landmarks: any[], _palmCenter: any): SignLanguageResult {
  // A: Closed fist with thumb out
  const thumbTip = landmarks[HAND_LANDMARKS.THUMB_TIP];
  const indexMCP = landmarks[HAND_LANDMARKS.INDEX_MCP];
  const indexTip = landmarks[HAND_LANDMARKS.INDEX_TIP];

  const allFolded = isFingerFolded(landmarks, HAND_LANDMARKS.INDEX_TIP, HAND_LANDMARKS.INDEX_PIP, indexMCP) &&
    isFingerFolded(landmarks, HAND_LANDMARKS.MIDDLE_TIP, HAND_LANDMARKS.MIDDLE_PIP, HAND_LANDMARKS.MIDDLE_MCP) &&
    isFingerFolded(landmarks, HAND_LANDMARKS.RING_TIP, HAND_LANDMARKS.RING_PIP, HAND_LANDMARKS.RING_MCP) &&
    isFingerFolded(landmarks, HAND_LANDMARKS.PINKY_TIP, HAND_LANDMARKS.PINKY_PIP, HAND_LANDMARKS.PINKY_MCP);

  const thumbOut = !isClose(thumbTip, indexTip, 0.15);

  return {
    letter: 'A',
    confidence: allFolded && thumbOut ? 0.85 : 0.1,
    description: 'Closed fist with thumb extended'
  };
}

function detectLetterB(landmarks: any[], _palmCenter: any): SignLanguageResult {
  // B: Open hand, all fingers extended
  const allExtended =
    isFingerExtended(landmarks, HAND_LANDMARKS.INDEX_TIP, HAND_LANDMARKS.INDEX_PIP) &&
    isFingerExtended(landmarks, HAND_LANDMARKS.MIDDLE_TIP, HAND_LANDMARKS.MIDDLE_PIP) &&
    isFingerExtended(landmarks, HAND_LANDMARKS.RING_TIP, HAND_LANDMARKS.RING_PIP) &&
    isFingerExtended(landmarks, HAND_LANDMARKS.PINKY_TIP, HAND_LANDMARKS.PINKY_PIP);

  const thumbFolded = !isFingerExtended(landmarks, HAND_LANDMARKS.THUMB_TIP, HAND_LANDMARKS.THUMB_MCP);

  return {
    letter: 'B',
    confidence: allExtended && thumbFolded ? 0.85 : 0.15,
    description: 'Open hand, all fingers extended, thumb down'
  };
}

function detectLetterC(landmarks: any[], _palmCenter: any): SignLanguageResult {
  // C: Open hand curved, like holding a ball
  const allExtended =
    isFingerExtended(landmarks, HAND_LANDMARKS.INDEX_TIP, HAND_LANDMARKS.INDEX_PIP) &&
    isFingerExtended(landmarks, HAND_LANDMARKS.MIDDLE_TIP, HAND_LANDMARKS.MIDDLE_PIP) &&
    isFingerExtended(landmarks, HAND_LANDMARKS.RING_TIP, HAND_LANDMARKS.RING_PIP) &&
    isFingerExtended(landmarks, HAND_LANDMARKS.PINKY_TIP, HAND_LANDMARKS.PINKY_PIP);

  const thumbExtended = isFingerExtended(landmarks, HAND_LANDMARKS.THUMB_TIP, HAND_LANDMARKS.THUMB_MCP);
  const fingersCurved = !isClose(landmarks[HAND_LANDMARKS.INDEX_TIP], landmarks[HAND_LANDMARKS.PINKY_TIP], 0.2);

  return {
    letter: 'C',
    confidence: allExtended && thumbExtended && fingersCurved ? 0.8 : 0.1,
    description: 'Curved hand, holding ball shape'
  };
}

function detectLetterD(landmarks: any[], _palmCenter: any): SignLanguageResult {
  // D: Index finger extended, others folded, thumb to side
  const indexExtended = isFingerExtended(landmarks, HAND_LANDMARKS.INDEX_TIP, HAND_LANDMARKS.INDEX_PIP);
  const othersFolded =
    isFingerFolded(landmarks, HAND_LANDMARKS.MIDDLE_TIP, HAND_LANDMARKS.MIDDLE_PIP, HAND_LANDMARKS.MIDDLE_MCP) &&
    isFingerFolded(landmarks, HAND_LANDMARKS.RING_TIP, HAND_LANDMARKS.RING_PIP, HAND_LANDMARKS.RING_MCP) &&
    isFingerFolded(landmarks, HAND_LANDMARKS.PINKY_TIP, HAND_LANDMARKS.PINKY_PIP, HAND_LANDMARKS.PINKY_MCP);

  return {
    letter: 'D',
    confidence: indexExtended && othersFolded ? 0.8 : 0.15,
    description: 'Index finger up, others folded'
  };
}

function detectLetterE(landmarks: any[], _palmCenter: any): SignLanguageResult {
  // E: Curved hand with all fingertips down
  const allFolded =
    isFingerFolded(landmarks, HAND_LANDMARKS.INDEX_TIP, HAND_LANDMARKS.INDEX_PIP, HAND_LANDMARKS.INDEX_MCP) &&
    isFingerFolded(landmarks, HAND_LANDMARKS.MIDDLE_TIP, HAND_LANDMARKS.MIDDLE_PIP, HAND_LANDMARKS.MIDDLE_MCP) &&
    isFingerFolded(landmarks, HAND_LANDMARKS.RING_TIP, HAND_LANDMARKS.RING_PIP, HAND_LANDMARKS.RING_MCP) &&
    isFingerFolded(landmarks, HAND_LANDMARKS.PINKY_TIP, HAND_LANDMARKS.PINKY_PIP, HAND_LANDMARKS.PINKY_MCP);

  return {
    letter: 'E',
    confidence: allFolded ? 0.75 : 0.1,
    description: 'Curved fist, all fingers folded'
  };
}

function detectLetterF(landmarks: any[], _palmCenter: any): SignLanguageResult {
  // F: Index and middle extended, ring and pinky folded, thumb and index pinching
  const indexExtended = isFingerExtended(landmarks, HAND_LANDMARKS.INDEX_TIP, HAND_LANDMARKS.INDEX_PIP);
  const middleExtended = isFingerExtended(landmarks, HAND_LANDMARKS.MIDDLE_TIP, HAND_LANDMARKS.MIDDLE_PIP);
  const ringFolded = isFingerFolded(landmarks, HAND_LANDMARKS.RING_TIP, HAND_LANDMARKS.RING_PIP, HAND_LANDMARKS.RING_MCP);
  const thumbIndexClose = isClose(landmarks[HAND_LANDMARKS.THUMB_TIP], landmarks[HAND_LANDMARKS.INDEX_TIP], 0.1);

  return {
    letter: 'F',
    confidence: indexExtended && middleExtended && ringFolded && thumbIndexClose ? 0.75 : 0.1,
    description: 'Index and middle up, thumb pinching index'
  };
}

function detectLetterG(landmarks: any[], _palmCenter: any): SignLanguageResult {
  // G: Index finger extended sideways, others folded
  const indexExtended = isFingerExtended(landmarks, HAND_LANDMARKS.INDEX_TIP, HAND_LANDMARKS.INDEX_PIP);
  const othersFolded =
    !isFingerExtended(landmarks, HAND_LANDMARKS.MIDDLE_TIP, HAND_LANDMARKS.MIDDLE_PIP) &&
    !isFingerExtended(landmarks, HAND_LANDMARKS.RING_TIP, HAND_LANDMARKS.RING_PIP) &&
    !isFingerExtended(landmarks, HAND_LANDMARKS.PINKY_TIP, HAND_LANDMARKS.PINKY_PIP);

  const indexXOffset = Math.abs(landmarks[HAND_LANDMARKS.INDEX_TIP].x - landmarks[HAND_LANDMARKS.MIDDLE_TIP].x) > 0.08;

  return {
    letter: 'G',
    confidence: indexExtended && othersFolded && indexXOffset ? 0.75 : 0.1,
    description: 'Index finger pointing sideways'
  };
}

function detectLetterH(landmarks: any[], _palmCenter: any): SignLanguageResult {
  // H: Index and middle extended side by side, others folded
  const indexExtended = isFingerExtended(landmarks, HAND_LANDMARKS.INDEX_TIP, HAND_LANDMARKS.INDEX_PIP);
  const middleExtended = isFingerExtended(landmarks, HAND_LANDMARKS.MIDDLE_TIP, HAND_LANDMARKS.MIDDLE_PIP);
  const ringFolded = !isFingerExtended(landmarks, HAND_LANDMARKS.RING_TIP, HAND_LANDMARKS.RING_PIP);
  const pinkyFolded = !isFingerExtended(landmarks, HAND_LANDMARKS.PINKY_TIP, HAND_LANDMARKS.PINKY_PIP);

  const indexMiddleClose = isClose(landmarks[HAND_LANDMARKS.INDEX_TIP], landmarks[HAND_LANDMARKS.MIDDLE_TIP], 0.12);

  return {
    letter: 'H',
    confidence: indexExtended && middleExtended && ringFolded && pinkyFolded && indexMiddleClose ? 0.8 : 0.15,
    description: 'Two fingers up, side by side'
  };
}

function detectLetterI(landmarks: any[], _palmCenter: any): SignLanguageResult {
  // I: Only pinky extended
  const pinkyExtended = isFingerExtended(landmarks, HAND_LANDMARKS.PINKY_TIP, HAND_LANDMARKS.PINKY_PIP);
  const othersFolded =
    !isFingerExtended(landmarks, HAND_LANDMARKS.INDEX_TIP, HAND_LANDMARKS.INDEX_PIP) &&
    !isFingerExtended(landmarks, HAND_LANDMARKS.MIDDLE_TIP, HAND_LANDMARKS.MIDDLE_PIP) &&
    !isFingerExtended(landmarks, HAND_LANDMARKS.RING_TIP, HAND_LANDMARKS.RING_PIP);

  return {
    letter: 'I',
    confidence: pinkyExtended && othersFolded ? 0.8 : 0.15,
    description: 'Only pinky extended up'
  };
}

function detectLetterJ(landmarks: any[], _palmCenter: any): SignLanguageResult {
  // J: Pinky extended and curved
  const pinkyExtended = isFingerExtended(landmarks, HAND_LANDMARKS.PINKY_TIP, HAND_LANDMARKS.PINKY_PIP);
  const othersFolded =
    !isFingerExtended(landmarks, HAND_LANDMARKS.INDEX_TIP, HAND_LANDMARKS.INDEX_PIP) &&
    !isFingerExtended(landmarks, HAND_LANDMARKS.MIDDLE_TIP, HAND_LANDMARKS.MIDDLE_PIP) &&
    !isFingerExtended(landmarks, HAND_LANDMARKS.RING_TIP, HAND_LANDMARKS.RING_PIP);

  const pinkyTip = landmarks[HAND_LANDMARKS.PINKY_TIP];
  const pinkyPIP = landmarks[HAND_LANDMARKS.PINKY_PIP];
  const curved = pinkyTip.x > pinkyPIP.x + 0.05; // Tip to the side

  return {
    letter: 'J',
    confidence: pinkyExtended && othersFolded && curved ? 0.75 : 0.1,
    description: 'Pinky extended and curved sideways'
  };
}

function detectLetterK(landmarks: any[], _palmCenter: any): SignLanguageResult {
  // K: Index, middle, ring extended; pinky folded
  const indexExtended = isFingerExtended(landmarks, HAND_LANDMARKS.INDEX_TIP, HAND_LANDMARKS.INDEX_PIP);
  const middleExtended = isFingerExtended(landmarks, HAND_LANDMARKS.MIDDLE_TIP, HAND_LANDMARKS.MIDDLE_PIP);
  const ringExtended = isFingerExtended(landmarks, HAND_LANDMARKS.RING_TIP, HAND_LANDMARKS.RING_PIP);
  const pinkyFolded = !isFingerExtended(landmarks, HAND_LANDMARKS.PINKY_TIP, HAND_LANDMARKS.PINKY_PIP);

  const thumbOut = Math.abs(landmarks[HAND_LANDMARKS.THUMB_TIP].x - landmarks[HAND_LANDMARKS.INDEX_TIP].x) > 0.08;

  return {
    letter: 'K',
    confidence: indexExtended && middleExtended && ringExtended && pinkyFolded && thumbOut ? 0.75 : 0.1,
    description: 'Three fingers up with thumb out'
  };
}

function detectLetterL(landmarks: any[], _palmCenter: any): SignLanguageResult {
  // L: Index and thumb extended, others folded
  const indexExtended = isFingerExtended(landmarks, HAND_LANDMARKS.INDEX_TIP, HAND_LANDMARKS.INDEX_PIP);
  const thumbExtended = isFingerExtended(landmarks, HAND_LANDMARKS.THUMB_TIP, HAND_LANDMARKS.THUMB_MCP);
  const othersFolded =
    !isFingerExtended(landmarks, HAND_LANDMARKS.MIDDLE_TIP, HAND_LANDMARKS.MIDDLE_PIP) &&
    !isFingerExtended(landmarks, HAND_LANDMARKS.RING_TIP, HAND_LANDMARKS.RING_PIP) &&
    !isFingerExtended(landmarks, HAND_LANDMARKS.PINKY_TIP, HAND_LANDMARKS.PINKY_PIP);

  const indexThumbAngled = Math.abs(landmarks[HAND_LANDMARKS.INDEX_TIP].x - landmarks[HAND_LANDMARKS.THUMB_TIP].x) > 0.08;

  return {
    letter: 'L',
    confidence: indexExtended && thumbExtended && othersFolded && indexThumbAngled ? 0.8 : 0.15,
    description: 'Thumb and index at right angle'
  };
}

function detectLetterM(landmarks: any[], _palmCenter: any): SignLanguageResult {
  // M: Index, middle, ring folded at knuckles (fist with 3 fingers on palm)
  const allFolded =
    isFingerFolded(landmarks, HAND_LANDMARKS.INDEX_TIP, HAND_LANDMARKS.INDEX_PIP, HAND_LANDMARKS.INDEX_MCP) &&
    isFingerFolded(landmarks, HAND_LANDMARKS.MIDDLE_TIP, HAND_LANDMARKS.MIDDLE_PIP, HAND_LANDMARKS.MIDDLE_MCP) &&
    isFingerFolded(landmarks, HAND_LANDMARKS.RING_TIP, HAND_LANDMARKS.RING_PIP, HAND_LANDMARKS.RING_MCP);

  const thumbOut = !isFingerFolded(landmarks, HAND_LANDMARKS.THUMB_TIP, HAND_LANDMARKS.THUMB_MCP, HAND_LANDMARKS.THUMB_DIP);

  return {
    letter: 'M',
    confidence: allFolded && thumbOut ? 0.7 : 0.1,
    description: 'Three fingers folded, thumb visible'
  };
}

function detectLetterN(landmarks: any[], _palmCenter: any): SignLanguageResult {
  // N: Similar to M but pinky also visible
  const allFolded =
    isFingerFolded(landmarks, HAND_LANDMARKS.INDEX_TIP, HAND_LANDMARKS.INDEX_PIP, HAND_LANDMARKS.INDEX_MCP) &&
    isFingerFolded(landmarks, HAND_LANDMARKS.MIDDLE_TIP, HAND_LANDMARKS.MIDDLE_PIP, HAND_LANDMARKS.MIDDLE_MCP);

  const thumbOut = !isFingerFolded(landmarks, HAND_LANDMARKS.THUMB_TIP, HAND_LANDMARKS.THUMB_MCP, HAND_LANDMARKS.THUMB_DIP);
  const pinkyVisible = isFingerExtended(landmarks, HAND_LANDMARKS.PINKY_TIP, HAND_LANDMARKS.PINKY_PIP);

  return {
    letter: 'N',
    confidence: allFolded && thumbOut && !pinkyVisible ? 0.7 : 0.1,
    description: 'Two fingers folded, thumb and ring visible'
  };
}

function detectLetterO(landmarks: any[], _palmCenter: any): SignLanguageResult {
  // O: All fingers bunched together, making a circle
  const allTipsTouching = isClose(landmarks[HAND_LANDMARKS.INDEX_TIP], landmarks[HAND_LANDMARKS.MIDDLE_TIP], 0.08) &&
    isClose(landmarks[HAND_LANDMARKS.MIDDLE_TIP], landmarks[HAND_LANDMARKS.RING_TIP], 0.08) &&
    isClose(landmarks[HAND_LANDMARKS.RING_TIP], landmarks[HAND_LANDMARKS.PINKY_TIP], 0.08);

  return {
    letter: 'O',
    confidence: allTipsTouching ? 0.8 : 0.15,
    description: 'All fingertips touching, making circle'
  };
}

function detectLetterP(landmarks: any[], _palmCenter: any): SignLanguageResult {
  // P: Index and middle extended, thumb and index close together
  const indexExtended = isFingerExtended(landmarks, HAND_LANDMARKS.INDEX_TIP, HAND_LANDMARKS.INDEX_PIP);
  const middleExtended = isFingerExtended(landmarks, HAND_LANDMARKS.MIDDLE_TIP, HAND_LANDMARKS.MIDDLE_PIP);
  const ringFolded = !isFingerExtended(landmarks, HAND_LANDMARKS.RING_TIP, HAND_LANDMARKS.RING_PIP);
  const thumbClose = isClose(landmarks[HAND_LANDMARKS.THUMB_TIP], landmarks[HAND_LANDMARKS.INDEX_TIP], 0.12);

  return {
    letter: 'P',
    confidence: indexExtended && middleExtended && ringFolded && thumbClose ? 0.75 : 0.1,
    description: 'Two fingers up, thumb to index'
  };
}

function detectLetterQ(landmarks: any[], _palmCenter: any): SignLanguageResult {
  // Q: Like P but hand rotated/pointing sideways
  const indexExtended = isFingerExtended(landmarks, HAND_LANDMARKS.INDEX_TIP, HAND_LANDMARKS.INDEX_PIP);
  const middleExtended = isFingerExtended(landmarks, HAND_LANDMARKS.MIDDLE_TIP, HAND_LANDMARKS.MIDDLE_PIP);
  const thumbOut = !isClose(landmarks[HAND_LANDMARKS.THUMB_TIP], landmarks[HAND_LANDMARKS.INDEX_TIP], 0.12);

  return {
    letter: 'Q',
    confidence: indexExtended && middleExtended && thumbOut ? 0.7 : 0.15,
    description: 'Two fingers pointing, thumb apart'
  };
}

function detectLetterR(landmarks: any[], _palmCenter: any): SignLanguageResult {
  // R: Index and middle extended and crossed
  const indexExtended = isFingerExtended(landmarks, HAND_LANDMARKS.INDEX_TIP, HAND_LANDMARKS.INDEX_PIP);
  const middleExtended = isFingerExtended(landmarks, HAND_LANDMARKS.MIDDLE_TIP, HAND_LANDMARKS.MIDDLE_PIP);
  const ringFolded = !isFingerExtended(landmarks, HAND_LANDMARKS.RING_TIP, HAND_LANDMARKS.RING_PIP);

  // Check if fingers are crossed
  const indexX = landmarks[HAND_LANDMARKS.INDEX_TIP].x;
  const middleX = landmarks[HAND_LANDMARKS.MIDDLE_TIP].x;
  const crossed = Math.abs(indexX - middleX) > 0.04;

  return {
    letter: 'R',
    confidence: indexExtended && middleExtended && ringFolded && crossed ? 0.75 : 0.1,
    description: 'Two fingers crossed'
  };
}

function detectLetterS(landmarks: any[], _palmCenter: any): SignLanguageResult {
  // S: Closed fist
  const allFolded =
    isFingerFolded(landmarks, HAND_LANDMARKS.INDEX_TIP, HAND_LANDMARKS.INDEX_PIP, HAND_LANDMARKS.INDEX_MCP) &&
    isFingerFolded(landmarks, HAND_LANDMARKS.MIDDLE_TIP, HAND_LANDMARKS.MIDDLE_PIP, HAND_LANDMARKS.MIDDLE_MCP) &&
    isFingerFolded(landmarks, HAND_LANDMARKS.RING_TIP, HAND_LANDMARKS.RING_PIP, HAND_LANDMARKS.RING_MCP) &&
    isFingerFolded(landmarks, HAND_LANDMARKS.PINKY_TIP, HAND_LANDMARKS.PINKY_PIP, HAND_LANDMARKS.PINKY_MCP);

  const thumbFolded = !isFingerExtended(landmarks, HAND_LANDMARKS.THUMB_TIP, HAND_LANDMARKS.THUMB_MCP);

  return {
    letter: 'S',
    confidence: allFolded && thumbFolded ? 0.85 : 0.1,
    description: 'Closed fist with all fingers folded'
  };
}

function detectLetterT(landmarks: any[], _palmCenter: any): SignLanguageResult {
  // T: Thumb between index and middle
  const indexFolded = !isFingerExtended(landmarks, HAND_LANDMARKS.INDEX_TIP, HAND_LANDMARKS.INDEX_PIP);
  const middleFolded = !isFingerExtended(landmarks, HAND_LANDMARKS.MIDDLE_TIP, HAND_LANDMARKS.MIDDLE_PIP);
  const thumbVisible = !isFingerFolded(landmarks, HAND_LANDMARKS.THUMB_TIP, HAND_LANDMARKS.THUMB_MCP, HAND_LANDMARKS.THUMB_DIP);

  const thumbY = landmarks[HAND_LANDMARKS.THUMB_TIP].y;
  const indexY = landmarks[HAND_LANDMARKS.INDEX_TIP].y;
  const betweenHeights = Math.abs(thumbY - indexY) < 0.1;

  return {
    letter: 'T',
    confidence: indexFolded && middleFolded && thumbVisible && betweenHeights ? 0.7 : 0.1,
    description: 'Thumb between index and middle'
  };
}

function detectLetterU(landmarks: any[], _palmCenter: any): SignLanguageResult {
  // U: Index and middle extended and close together, others folded
  const indexExtended = isFingerExtended(landmarks, HAND_LANDMARKS.INDEX_TIP, HAND_LANDMARKS.INDEX_PIP);
  const middleExtended = isFingerExtended(landmarks, HAND_LANDMARKS.MIDDLE_TIP, HAND_LANDMARKS.MIDDLE_PIP);
  const ringFolded = !isFingerExtended(landmarks, HAND_LANDMARKS.RING_TIP, HAND_LANDMARKS.RING_PIP);
  const pinkyFolded = !isFingerExtended(landmarks, HAND_LANDMARKS.PINKY_TIP, HAND_LANDMARKS.PINKY_PIP);

  const indexMiddleClose = isClose(landmarks[HAND_LANDMARKS.INDEX_TIP], landmarks[HAND_LANDMARKS.MIDDLE_TIP], 0.08);
  const thumbFolded = !isFingerExtended(landmarks, HAND_LANDMARKS.THUMB_TIP, HAND_LANDMARKS.THUMB_MCP);

  return {
    letter: 'U',
    confidence: indexExtended && middleExtended && ringFolded && pinkyFolded && indexMiddleClose && thumbFolded ? 0.85 : 0.15,
    description: 'Two fingers up, close together'
  };
}

function detectLetterV(landmarks: any[], _palmCenter: any): SignLanguageResult {
  // V: Index and middle extended and spread apart, like peace sign
  const indexExtended = isFingerExtended(landmarks, HAND_LANDMARKS.INDEX_TIP, HAND_LANDMARKS.INDEX_PIP);
  const middleExtended = isFingerExtended(landmarks, HAND_LANDMARKS.MIDDLE_TIP, HAND_LANDMARKS.MIDDLE_PIP);
  const ringFolded = !isFingerExtended(landmarks, HAND_LANDMARKS.RING_TIP, HAND_LANDMARKS.RING_PIP);
  const pinkyFolded = !isFingerExtended(landmarks, HAND_LANDMARKS.PINKY_TIP, HAND_LANDMARKS.PINKY_PIP);

  const indexMiddleSpread = !isClose(landmarks[HAND_LANDMARKS.INDEX_TIP], landmarks[HAND_LANDMARKS.MIDDLE_TIP], 0.15);
  const thumbFolded = !isFingerExtended(landmarks, HAND_LANDMARKS.THUMB_TIP, HAND_LANDMARKS.THUMB_MCP);

  return {
    letter: 'V',
    confidence: indexExtended && middleExtended && ringFolded && pinkyFolded && indexMiddleSpread && thumbFolded ? 0.85 : 0.15,
    description: 'Two fingers spread in V shape'
  };
}

function detectLetterW(landmarks: any[], _palmCenter: any): SignLanguageResult {
  // W: Index, middle, ring extended, pinky folded
  const indexExtended = isFingerExtended(landmarks, HAND_LANDMARKS.INDEX_TIP, HAND_LANDMARKS.INDEX_PIP);
  const middleExtended = isFingerExtended(landmarks, HAND_LANDMARKS.MIDDLE_TIP, HAND_LANDMARKS.MIDDLE_PIP);
  const ringExtended = isFingerExtended(landmarks, HAND_LANDMARKS.RING_TIP, HAND_LANDMARKS.RING_PIP);
  const pinkyFolded = !isFingerExtended(landmarks, HAND_LANDMARKS.PINKY_TIP, HAND_LANDMARKS.PINKY_PIP);

  const thumbFolded = !isFingerExtended(landmarks, HAND_LANDMARKS.THUMB_TIP, HAND_LANDMARKS.THUMB_MCP);

  return {
    letter: 'W',
    confidence: indexExtended && middleExtended && ringExtended && pinkyFolded && thumbFolded ? 0.8 : 0.15,
    description: 'Three fingers extended'
  };
}

function detectLetterX(landmarks: any[], _palmCenter: any): SignLanguageResult {
  // X: Index finger crooked/bent
  const indexBent = !isFingerExtended(landmarks, HAND_LANDMARKS.INDEX_TIP, HAND_LANDMARKS.INDEX_PIP) &&
    !isFingerFolded(landmarks, HAND_LANDMARKS.INDEX_TIP, HAND_LANDMARKS.INDEX_PIP, HAND_LANDMARKS.INDEX_MCP);

  const othersFolded =
    !isFingerExtended(landmarks, HAND_LANDMARKS.MIDDLE_TIP, HAND_LANDMARKS.MIDDLE_PIP) &&
    !isFingerExtended(landmarks, HAND_LANDMARKS.RING_TIP, HAND_LANDMARKS.RING_PIP) &&
    !isFingerExtended(landmarks, HAND_LANDMARKS.PINKY_TIP, HAND_LANDMARKS.PINKY_PIP);

  return {
    letter: 'X',
    confidence: indexBent && othersFolded ? 0.65 : 0.1,
    description: 'Index finger crooked'
  };
}

function detectLetterY(landmarks: any[], _palmCenter: any): SignLanguageResult {
  // Y: Thumb and pinky extended, others folded
  const thumbExtended = isFingerExtended(landmarks, HAND_LANDMARKS.THUMB_TIP, HAND_LANDMARKS.THUMB_MCP);
  const pinkyExtended = isFingerExtended(landmarks, HAND_LANDMARKS.PINKY_TIP, HAND_LANDMARKS.PINKY_PIP);
  const othersFolded =
    !isFingerExtended(landmarks, HAND_LANDMARKS.INDEX_TIP, HAND_LANDMARKS.INDEX_PIP) &&
    !isFingerExtended(landmarks, HAND_LANDMARKS.MIDDLE_TIP, HAND_LANDMARKS.MIDDLE_PIP) &&
    !isFingerExtended(landmarks, HAND_LANDMARKS.RING_TIP, HAND_LANDMARKS.RING_PIP);

  return {
    letter: 'Y',
    confidence: thumbExtended && pinkyExtended && othersFolded ? 0.8 : 0.15,
    description: 'Thumb and pinky extended'
  };
}

function detectLetterZ(landmarks: any[], _palmCenter: any): SignLanguageResult {
  // Z: Index and middle extended, drawing Z motion (diagonal-like position)
  const indexExtended = isFingerExtended(landmarks, HAND_LANDMARKS.INDEX_TIP, HAND_LANDMARKS.INDEX_PIP);
  const middleExtended = isFingerExtended(landmarks, HAND_LANDMARKS.MIDDLE_TIP, HAND_LANDMARKS.MIDDLE_PIP);
  const ringFolded = !isFingerExtended(landmarks, HAND_LANDMARKS.RING_TIP, HAND_LANDMARKS.RING_PIP);

  // Z has a diagonal shape
  const indexY = landmarks[HAND_LANDMARKS.INDEX_TIP].y;
  const middleY = landmarks[HAND_LANDMARKS.MIDDLE_TIP].y;
  const diagonal = Math.abs(indexY - middleY) > 0.05;

  return {
    letter: 'Z',
    confidence: indexExtended && middleExtended && ringFolded && diagonal ? 0.75 : 0.1,
    description: 'Two fingers with diagonal shape'
  };
}
