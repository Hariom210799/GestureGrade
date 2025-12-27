/**
 * Simplified Sign Language Letter Detection
 * 
 * Detects basic hand shapes for common letters
 * Much simpler than full ASL recognition
 */

export interface SimpleLetterResult {
  letter: string;
  confidence: number;
  description?: string;
}

/**
 * Calculate distance between two points
 */
function distance(p1: any, p2: any): number {
  const dx = p1.x - p2.x;
  const dy = p1.y - p2.y;
  const dz = (p1.z || 0) - (p2.z || 0);
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/**
 * Check if finger is extended (tip far from knuckle)
 */
function isFingerExtended(tip: any, mcp: any): boolean {
  return distance(tip, mcp) > 0.05;
}

/**
 * Check if finger is folded (tip close to knuckle)
 */
// function isFingerFolded(tip: any, mcp: any): boolean {
//   return distance(tip, mcp) < 0.03;
// }

/**
 * Simple letter detection based on finger positions
 */
export function detectSimpleLetter(landmarks: any[]): SimpleLetterResult {
  if (!landmarks || landmarks.length < 21) {
    return { letter: 'UNKNOWN', confidence: 0 };
  }

  try {
    const lm = landmarks;
    
    // Landmark indices
    const THUMB_TIP = 4, THUMB_MCP = 2;
    const INDEX_TIP = 8, INDEX_MCP = 5;
    const MIDDLE_TIP = 12, MIDDLE_MCP = 9;
    const RING_TIP = 16, RING_MCP = 13;
    const PINKY_TIP = 20, PINKY_MCP = 17;

    // Get finger states
    const thumbExt = isFingerExtended(lm[THUMB_TIP], lm[THUMB_MCP]);
    const indexExt = isFingerExtended(lm[INDEX_TIP], lm[INDEX_MCP]);
    const middleExt = isFingerExtended(lm[MIDDLE_TIP], lm[MIDDLE_MCP]);
    const ringExt = isFingerExtended(lm[RING_TIP], lm[RING_MCP]);
    const pinkyExt = isFingerExtended(lm[PINKY_TIP], lm[PINKY_MCP]);

    // Count extended fingers (excluding thumb initially)
    const extendedCount = [indexExt, middleExt, ringExt, pinkyExt].filter(e => e).length;

    // Helper: Check if two points are very close (touching)
    const isTouching = (p1: any, p2: any, threshold: number = 0.08) => {
      const dx = p1.x - p2.x;
      const dy = p1.y - p2.y;
      const dz = (p1.z || 0) - (p2.z || 0);
      return Math.sqrt(dx * dx + dy * dy + dz * dz) < threshold;
    };

    // ASL Letter Detection (A-Z) - Based on accurate ASL descriptions

    // A: Fist with thumb on side
    if (!indexExt && !middleExt && !ringExt && !pinkyExt && thumbExt) {
      return { letter: 'A', confidence: 0.9, description: 'Fist with thumb on side' };
    }

    // B: All fingers straight together, thumb folded
    if (indexExt && middleExt && ringExt && pinkyExt && !thumbExt) {
      return { letter: 'B', confidence: 0.9, description: 'All fingers up, thumb in' };
    }

    // C: Curved fingers forming C shape
    if (extendedCount >= 3 && !thumbExt && !indexExt) {
      return { letter: 'C', confidence: 0.8, description: 'Curved C shape' };
    }

    // D: Index up, other fingers curled around thumb
    if (indexExt && !middleExt && !ringExt && !pinkyExt && thumbExt) {
      return { letter: 'D', confidence: 0.85, description: 'Index up, circle with thumb' };
    }

    // E: Fingers bent inward, thumb touches fingertips
    if (indexExt && middleExt && ringExt && pinkyExt && thumbExt) {
      return { letter: 'E', confidence: 0.8, description: 'Bent fingers, thumb touching' };
    }

    // F: Thumb and index form circle, other 3 fingers extended
    if (isTouching(lm[THUMB_TIP], lm[INDEX_TIP]) && middleExt && ringExt && pinkyExt) {
      return { letter: 'F', confidence: 0.85, description: 'Thumb-index circle, 3 up' };
    }

    // G: Index and thumb point sideways (gun shape)
    if (indexExt && !middleExt && !ringExt && !pinkyExt && thumbExt) {
      return { letter: 'G', confidence: 0.85, description: 'Index-thumb sideways' };
    }

    // H: Index and middle extended sideways, others folded
    if (indexExt && middleExt && !ringExt && !pinkyExt && !thumbExt) {
      return { letter: 'H', confidence: 0.9, description: 'Index-middle sideways' };
    }

    // I: Only pinky extended, others folded
    if (!indexExt && !middleExt && !ringExt && pinkyExt && !thumbExt) {
      return { letter: 'I', confidence: 0.9, description: 'Pinky up only' };
    }

    // J: Pinky extended (same as I, but with motion - we detect position only)
    if (!indexExt && !middleExt && !ringExt && pinkyExt && !thumbExt) {
      return { letter: 'J', confidence: 0.85, description: 'Pinky up, J motion' };
    }

    // K: Index and middle up, thumb touches middle
    if (indexExt && middleExt && !ringExt && !pinkyExt && thumbExt) {
      if (isTouching(lm[THUMB_TIP], lm[MIDDLE_TIP], 0.1)) {
        return { letter: 'K', confidence: 0.9, description: 'Index-middle up, thumb touches' };
      }
    }

    // L: Index up, thumb out forming L
    if (indexExt && !middleExt && !ringExt && !pinkyExt && thumbExt) {
      return { letter: 'L', confidence: 0.9, description: 'Index up, thumb out (L shape)' };
    }

    // M: Thumb under 3 fingers (visible as 3 bumps on top)
    if (!indexExt && middleExt && ringExt && pinkyExt && !thumbExt) {
      return { letter: 'M', confidence: 0.85, description: 'Three fingers up (M bumps)' };
    }

    // N: Thumb under 2 fingers (visible as 2 bumps)
    if (!indexExt && middleExt && ringExt && !pinkyExt && !thumbExt) {
      return { letter: 'N', confidence: 0.85, description: 'Two fingers up (N bumps)' };
    }

    // O: All fingers touch thumb, forming circle
    if (isTouching(lm[INDEX_TIP], lm[THUMB_TIP]) && 
        isTouching(lm[MIDDLE_TIP], lm[THUMB_TIP]) &&
        isTouching(lm[RING_TIP], lm[THUMB_TIP]) &&
        isTouching(lm[PINKY_TIP], lm[THUMB_TIP])) {
      return { letter: 'O', confidence: 0.9, description: 'All fingers touch thumb (O)' };
    }

    // P: Index and middle up, thumb touches middle, tilted down
    if (indexExt && middleExt && !ringExt && !pinkyExt && thumbExt) {
      if (isTouching(lm[THUMB_TIP], lm[MIDDLE_TIP], 0.1)) {
        return { letter: 'P', confidence: 0.85, description: 'K shape, tilted down' };
      }
    }

    // Q: Index and thumb sideways, tilted down (like G but downward)
    if (indexExt && !middleExt && !ringExt && !pinkyExt && thumbExt) {
      return { letter: 'Q', confidence: 0.8, description: 'G shape, tilted down' };
    }

    // R: Index and middle fingers crossed, others folded
    if (indexExt && middleExt && !ringExt && !pinkyExt && !thumbExt) {
      // Check if they appear crossed (close together)
      if (distance(lm[INDEX_TIP], lm[MIDDLE_TIP]) < 0.08) {
        return { letter: 'R', confidence: 0.85, description: 'Index-middle crossed' };
      }
    }

    // S: Fist with thumb in front
    if (!indexExt && !middleExt && !ringExt && !pinkyExt && thumbExt) {
      return { letter: 'S', confidence: 0.9, description: 'Fist with thumb front' };
    }

    // T: Thumb between index and middle fingers
    if (indexExt && middleExt && !ringExt && !pinkyExt && thumbExt) {
      if (isTouching(lm[THUMB_TIP], lm[INDEX_MCP], 0.12)) {
        return { letter: 'T', confidence: 0.85, description: 'Thumb between fingers' };
      }
    }

    // U: Index and middle together pointing up
    if (indexExt && middleExt && !ringExt && !pinkyExt && !thumbExt) {
      if (distance(lm[INDEX_TIP], lm[MIDDLE_TIP]) < 0.08) {
        return { letter: 'U', confidence: 0.9, description: 'Index-middle together up' };
      }
    }

    // V: Index and middle apart (peace sign)
    if (indexExt && middleExt && !ringExt && !pinkyExt && !thumbExt) {
      if (distance(lm[INDEX_TIP], lm[MIDDLE_TIP]) > 0.08) {
        return { letter: 'V', confidence: 0.9, description: 'Peace sign (V apart)' };
      }
    }

    // W: Index, middle, ring extended (3 fingers up)
    if (indexExt && middleExt && ringExt && !pinkyExt && !thumbExt) {
      return { letter: 'W', confidence: 0.9, description: 'Three fingers up (W)' };
    }

    // X: Index finger bent like a hook
    if (indexExt && !middleExt && !ringExt && !pinkyExt && !thumbExt) {
      return { letter: 'X', confidence: 0.85, description: 'Index hook (X)' };
    }

    // Y: Thumb and pinky out, others folded
    if (thumbExt && !indexExt && !middleExt && !ringExt && pinkyExt) {
      return { letter: 'Y', confidence: 0.9, description: 'Thumb and pinky out' };
    }

    // Z: Index and middle extended (will draw Z with motion)
    if (indexExt && middleExt && !ringExt && !pinkyExt && !thumbExt) {
      return { letter: 'Z', confidence: 0.85, description: 'Index-middle (Z motion)' };
    }

    return { letter: 'UNKNOWN', confidence: 0 };
  } catch (error) {
    console.error('Error in detectSimpleLetter:', error);
    return { letter: 'UNKNOWN', confidence: 0 };
  }
}
