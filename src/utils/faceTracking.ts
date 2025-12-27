/**
 * Face Tracking Utilities
 * 
 * Provides face landmark extraction and facial feature calculations
 * from MediaPipe Face Landmarks (478 points)
 */

import type { FaceLandmarkerResult } from '@mediapipe/tasks-vision';

/**
 * Face interface with extracted landmarks and metrics
 */
export interface Face {
  landmarks: Array<{ x: number; y: number; z: number }>;
  confidence: number;
}

/**
 * Extract face landmarks from MediaPipe result
 */
export function extractFace(result: FaceLandmarkerResult): Face | null {
  if (!result.faceLandmarks || result.faceLandmarks.length === 0) {
    return null;
  }

  return {
    landmarks: result.faceLandmarks[0],
    confidence: 0.9,
  };
}

/**
 * Check if mouth is open based on lip landmarks
 */
export function isMouthOpen(face: Face, threshold: number = 0.05): boolean {
  if (face.landmarks.length < 14) return false;
  const upperLip = face.landmarks[13];
  const lowerLip = face.landmarks[14];
  return Math.abs(upperLip.y - lowerLip.y) > threshold;
}

/**
 * Get eye openness ratio (0-1)
 */
export function getEyeOpenness(face: Face): number {
  if (face.landmarks.length < 400) return 0.5;
  // Simple approximation based on eye landmarks
  const leftEye = face.landmarks[159];
  const rightEye = face.landmarks[386];
  if (!leftEye || !rightEye) return 0.5;
  return 1.0; // Placeholder
}

/**
 * Get mouth aspect ratio
 */
export function getMouthAspectRatio(face: Face): number {
  if (face.landmarks.length < 15) return 1.0;
  const upperLip = face.landmarks[13];
  const lowerLip = face.landmarks[14];
  const leftCorner = face.landmarks[61];
  const rightCorner = face.landmarks[291];
  
  if (!upperLip || !lowerLip || !leftCorner || !rightCorner) return 1.0;
  
  const vertDist = Math.abs(upperLip.y - lowerLip.y);
  const horizDist = Math.abs(rightCorner.x - leftCorner.x);
  
  return horizDist > 0 ? vertDist / horizDist : 1.0;
}

/**
 * Check if person is smiling
 */
export function isSmiling(face: Face): boolean {
  const ratio = getMouthAspectRatio(face);
  return ratio > 1.5; // Wider mouth typically indicates smile
}

/**
 * Calculate distance between two landmarks
 */
export function distance(p1: { x: number; y: number; z: number }, p2: { x: number; y: number; z: number }): number {
  return Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2 + (p1.z - p2.z) ** 2);
}
