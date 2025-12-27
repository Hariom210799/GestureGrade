/**
 * Hand Tracking Utilities
 * 
 * Provides hand landmark extraction and hand feature calculations
 * from MediaPipe Hand Landmarks (21 points)
 */

import type { HandLandmarkerResult } from '@mediapipe/tasks-vision';

/**
 * Hand interface with landmarks
 */
export interface Hand {
  landmarks: Array<{ x: number; y: number; z: number }>;
  handedness: 'Left' | 'Right';
  confidence: number;
}

// Hand landmark indices
export const HAND_LANDMARKS = {
  WRIST: 0,
  THUMB_MCP: 1,
  THUMB_PIP: 2,
  THUMB_DIP: 3,
  THUMB_TIP: 4,
  INDEX_MCP: 5,
  INDEX_PIP: 6,
  INDEX_DIP: 7,
  INDEX_TIP: 8,
  MIDDLE_MCP: 9,
  MIDDLE_PIP: 10,
  MIDDLE_DIP: 11,
  MIDDLE_TIP: 12,
  RING_MCP: 13,
  RING_PIP: 14,
  RING_DIP: 15,
  RING_TIP: 16,
  PINKY_MCP: 17,
  PINKY_PIP: 18,
  PINKY_DIP: 19,
  PINKY_TIP: 20,
};

/**
 * Extract hand landmarks from MediaPipe result
 */
export function extractHands(result: HandLandmarkerResult): Hand[] {
  if (!result.landmarks || result.landmarks.length === 0) {
    return [];
  }

  return result.landmarks.map((landmarks, idx) => ({
    landmarks,
    handedness: result.handednesses?.[idx]?.[0]?.categoryName as 'Left' | 'Right' || 'Right',
    confidence: result.handednesses?.[idx]?.[0]?.score || 0.9,
  }));
}

/**
 * Calculate distance between two landmarks
 * Returns 0 if either landmark is undefined/null
 */
export function distanceBetweenLandmarks(
  p1: { x: number; y: number; z: number } | undefined,
  p2: { x: number; y: number; z: number } | undefined
): number {
  // Handle undefined or null landmarks
  if (!p1 || !p2) {
    console.warn('[Hand Tracking] distanceBetweenLandmarks: Invalid landmark(s)', {
      p1: !!p1,
      p2: !!p2,
    });
    return 0;
  }

  // Validate properties exist and are numbers
  if (
    typeof p1.x !== 'number' ||
    typeof p1.y !== 'number' ||
    typeof p1.z !== 'number' ||
    typeof p2.x !== 'number' ||
    typeof p2.y !== 'number' ||
    typeof p2.z !== 'number'
  ) {
    console.warn('[Hand Tracking] distanceBetweenLandmarks: Invalid landmark properties', {
      p1,
      p2,
    });
    return 0;
  }

  return Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2 + (p1.z - p2.z) ** 2);
}

/**
 * Normalize hand landmarks to a standard Landmark[] format
 * Handles various input types from MediaPipe
 * 
 * @param input - Can be: Landmark[], Landmark[][], {landmarks: Landmark[]}, null, or undefined
 * @returns Normalized Landmark[] or null if invalid
 */
export function normalizeHandLandmarks(
  input: unknown
): Array<{ x: number; y: number; z: number }> | null {
  // Handle null/undefined
  if (input === null || input === undefined) {
    return null;
  }

  // Handle Landmark[] (already normalized)
  if (Array.isArray(input)) {
    // Check if it's Landmark[] (array of objects with x,y,z)
    if (
      input.length > 0 &&
      typeof input[0] === 'object' &&
      'x' in input[0] &&
      'y' in input[0] &&
      'z' in input[0]
    ) {
      return input as Array<{ x: number; y: number; z: number }>;
    }

    // Check if it's Landmark[][] (array of arrays)
    if (
      input.length > 0 &&
      Array.isArray(input[0]) &&
      input[0].length > 0 &&
      typeof input[0][0] === 'object' &&
      'x' in input[0][0]
    ) {
      return input[0] as Array<{ x: number; y: number; z: number }>;
    }
  }

  // Handle { landmarks: Landmark[] }
  if (
    typeof input === 'object' &&
    'landmarks' in input &&
    Array.isArray((input as any).landmarks)
  ) {
    const landmarks = (input as any).landmarks;
    if (landmarks.length > 0) {
      return landmarks as Array<{ x: number; y: number; z: number }>;
    }
  }

  // Invalid input - log once per unique type
  console.warn(
    '[Hand Tracking] Invalid hand landmarks shape: typeof=' +
      typeof input +
      ', isArray=' +
      Array.isArray(input) +
      ', structure=' +
      (typeof input === 'object' ? JSON.stringify(Object.keys(input as any)).substring(0, 50) : 'N/A')
  );

  return null;
}

/**
 * Get hand center (centroid of all landmarks)
 */
export function getHandCenter(
  landmarks: unknown
): { x: number; y: number; z: number } {
  // Normalize input landmarks
  const normalized = normalizeHandLandmarks(landmarks);

  // Early return with default center if invalid
  if (!normalized || !Array.isArray(normalized) || normalized.length === 0) {
    console.warn(
      '[Hand Tracking] getHandCenter: landmarks is null, not an array, or empty'
    );
    return { x: 0, y: 0, z: 0 };
  }

  // Validate each landmark has required properties
  try {
    const center = normalized.reduce(
      (acc, lm) => {
        if (!lm || typeof lm.x !== 'number' || typeof lm.y !== 'number' || typeof lm.z !== 'number') {
          throw new Error('Invalid landmark structure: missing or non-numeric x/y/z');
        }
        return {
          x: acc.x + lm.x,
          y: acc.y + lm.y,
          z: acc.z + lm.z,
        };
      },
      { x: 0, y: 0, z: 0 }
    );

    const count = normalized.length;
    return {
      x: center.x / count,
      y: center.y / count,
      z: center.z / count,
    };
  } catch (error) {
    console.error('[Hand Tracking] Error calculating hand center:', error);
    return { x: 0, y: 0, z: 0 };
  }
}

/**
 * Check if finger is extended
 */
export function isFingerExtended(
  landmarks: Array<{ x: number; y: number; z: number }>,
  tipIndex: number,
  pipIndex: number
): boolean {
  if (!landmarks[tipIndex] || !landmarks[pipIndex]) return false;
  return landmarks[tipIndex].y < landmarks[pipIndex].y;
}

/**
 * Get hand orientation (palm facing direction)
 */
export function getHandOrientation(landmarks: Array<{ x: number; y: number; z: number }>): string {
  if (landmarks.length < 20) return 'unknown';
  
  const wrist = landmarks[HAND_LANDMARKS.WRIST];
  const palmCenter = landmarks[HAND_LANDMARKS.MIDDLE_MCP];
  
  if (!wrist || !palmCenter) return 'unknown';
  
  // Determine if palm faces left or right
  if (palmCenter.x > wrist.x) {
    return 'right';
  } else {
    return 'left';
  }
}
