import type { Face } from './faceTracking';
import { distance } from './faceTracking';

/**
 * Represents a snapshot of mouth position/state
 */
interface MouthSnapshot {
  timestamp: number;
  mouthOpenness: number; // Vertical distance between top and bottom lips
  lipDistance: number; // Distance between left and right mouth corners
  verticalVariance: number; // Change in openness from previous frame
}

/**
 * Result from lip activity detection
 */
export interface LipActivityResult {
  isSpeaking: boolean;
  confidence: number; // 0-1, higher = more confident speaking
  mouthOpenness: number;
  lipMovement: number; // 0-1, rate of lip movement
  details?: {
    snapshots: MouthSnapshot[];
    averageVariance: number;
    peakVariance: number;
  };
}

/**
 * Lip Activity Detector
 *
 * Detects whether a person is speaking based on mouth landmark movement patterns.
 * Uses a rolling window of mouth openness measurements to detect speech-like patterns.
 *
 * Key assumption: Speaking produces frequent, moderate changes in mouth openness,
 * whereas silent/still face has low variance in mouth position.
 */
export class LipActivityDetector {
  private windowSize: number;
  private snapshots: MouthSnapshot[] = [];
  private mouthOpenessThreshold: number;
  private varianceThreshold: number;

  /**
   * Create a new lip activity detector
   *
   * @param windowSize - Number of frames to analyze (default: 15)
   * @param mouthOpenessThreshold - Min openness to consider as speaking (default: 0.01)
   * @param varianceThreshold - Min mouth movement variance to trigger speaking (default: 0.002)
   */
  constructor(
    windowSize: number = 15,
    mouthOpenessThreshold: number = 0.01,
    varianceThreshold: number = 0.002
  ) {
    if (windowSize < 3) {
      throw new Error('Window size must be at least 3');
    }
    this.windowSize = windowSize;
    this.mouthOpenessThreshold = mouthOpenessThreshold;
    this.varianceThreshold = varianceThreshold;
  }

  /**
   * Update detector with new face and detect speaking state
   *
   * @param face - Face object with landmarks
   * @returns LipActivityResult with speaking detection
   */
  public update(face: Face): LipActivityResult {
    // Calculate current mouth metrics
    const mouthMetrics = calculateMouthMetrics(face);

    // Calculate variance from previous frame
    const verticalVariance = this.calculateVariance(mouthMetrics.mouthOpenness);

    // Create snapshot
    const snapshot: MouthSnapshot = {
      timestamp: performance.now(),
      mouthOpenness: mouthMetrics.mouthOpenness,
      lipDistance: mouthMetrics.lipDistance,
      verticalVariance,
    };

    this.snapshots.push(snapshot);

    // Keep window size fixed
    if (this.snapshots.length > this.windowSize) {
      this.snapshots.shift();
    }

    // Analyze for speaking
    const result = this.analyzeSpeaking();

    return result;
  }

  /**
   * Calculate vertical variance from previous measurement
   */
  private calculateVariance(currentOpenness: number): number {
    if (this.snapshots.length === 0) {
      return 0;
    }

    const previousOpenness = this.snapshots[this.snapshots.length - 1].mouthOpenness;
    return Math.abs(currentOpenness - previousOpenness);
  }

  /**
   * Analyze mouth movement patterns to detect speaking
   *
   * Heuristics:
   * 1. Speaking produces repetitive mouth movements
   * 2. Average variance > threshold indicates active speech
   * 3. Must have multiple movement events (not just one gesture)
   * 4. Mouth must periodically open/close
   */
  private analyzeSpeaking(): LipActivityResult {
    if (this.snapshots.length < 3) {
      return {
        isSpeaking: false,
        confidence: 0,
        mouthOpenness: this.snapshots.length > 0 ? this.snapshots[this.snapshots.length - 1].mouthOpenness : 0,
        lipMovement: 0,
        details: {
          snapshots: [...this.snapshots],
          averageVariance: 0,
          peakVariance: 0,
        },
      };
    }

    // Calculate statistics from window
    const variances = this.snapshots.map((s) => s.verticalVariance);
    const openness = this.snapshots.map((s) => s.mouthOpenness);

    // Average mouth movement
    const averageVariance = variances.reduce((a, b) => a + b, 0) / variances.length;

    // Peak/max movement (indicates active speech)
    const peakVariance = Math.max(...variances);

    // Count how many frames have significant movement (variance > threshold)
    const movementFrames = variances.filter(
      (v) => v > this.varianceThreshold
    ).length;

    // Percentage of frames with movement
    const movementRatio = movementFrames / variances.length;

    // Current mouth openness
    const currentOpenness = this.snapshots[this.snapshots.length - 1].mouthOpenness;

    // Calculate lip movement intensity (0-1)
    const lipMovement = Math.min(1, averageVariance * 50); // Scale to 0-1 range

    // Decision logic for speaking:
    // 1. Average variance exceeds threshold (ongoing mouth movement)
    // 2. At least 30% of frames show movement (not just random noise)
    // 3. Mouth periodically opens (not constantly closed)
    const hasConsistentMovement = averageVariance > this.varianceThreshold;
    const hasRepeatedMovement = movementRatio > 0.3;
    const mouthIsActivelyMoving = Math.max(...openness) > this.mouthOpenessThreshold;

    const isSpeaking = hasConsistentMovement && hasRepeatedMovement && mouthIsActivelyMoving;

    // Calculate confidence
    let confidence = 0;

    if (hasConsistentMovement) {
      confidence += 0.3;
    }

    if (hasRepeatedMovement) {
      confidence += Math.min(movementRatio * 0.4, 0.4); // Up to 0.4
    }

    if (mouthIsActivelyMoving) {
      confidence += 0.3;
    }

    return {
      isSpeaking,
      confidence: Math.min(confidence, 1.0),
      mouthOpenness: currentOpenness,
      lipMovement,
      details: {
        snapshots: [...this.snapshots],
        averageVariance,
        peakVariance,
      },
    };
  }

  /**
   * Get current window of mouth snapshots for debugging
   */
  public getSnapshots(): MouthSnapshot[] {
    return [...this.snapshots];
  }

  /**
   * Get detector statistics
   */
  public getStats(): {
    windowSize: number;
    currentSize: number;
    averageVariance: number;
    recentOpenness: number;
  } {
    if (this.snapshots.length === 0) {
      return {
        windowSize: this.windowSize,
        currentSize: 0,
        averageVariance: 0,
        recentOpenness: 0,
      };
    }

    const variances = this.snapshots.map((s) => s.verticalVariance);
    const averageVariance = variances.reduce((a, b) => a + b, 0) / variances.length;
    const recentOpenness = this.snapshots[this.snapshots.length - 1].mouthOpenness;

    return {
      windowSize: this.windowSize,
      currentSize: this.snapshots.length,
      averageVariance,
      recentOpenness,
    };
  }

  /**
   * Reset detector for new session
   */
  public reset(): void {
    this.snapshots = [];
  }

  /**
   * Configure detector parameters
   */
  public configure(config: {
    windowSize?: number;
    mouthOpenessThreshold?: number;
    varianceThreshold?: number;
  }): void {
    if (config.windowSize !== undefined && config.windowSize >= 3) {
      this.windowSize = config.windowSize;
    }
    if (config.mouthOpenessThreshold !== undefined && config.mouthOpenessThreshold >= 0) {
      this.mouthOpenessThreshold = config.mouthOpenessThreshold;
    }
    if (config.varianceThreshold !== undefined && config.varianceThreshold >= 0) {
      this.varianceThreshold = config.varianceThreshold;
    }
  }
}

/**
 * Calculate mouth openness and lip distance from face landmarks
 *
 * Assumptions:
 * - Mouth openness is measured by vertical distance between upper and lower lips
 * - Lip distance is measured by horizontal distance between mouth corners
 * - Both metrics normalized to 0-1 range
 */
function calculateMouthMetrics(face: Face): {
  mouthOpenness: number;
  lipDistance: number;
} {
  const landmarks = face.landmarks;

  // Key mouth landmarks (MediaPipe Face Landmarker indices)
  const mouthTop = landmarks[13];      // Upper lip
  const mouthBottom = landmarks[14];   // Lower lip
  const mouthLeft = landmarks[61];     // Left mouth corner
  const mouthRight = landmarks[291];   // Right mouth corner

  let mouthOpenness = 0;
  let lipDistance = 0;

  if (mouthTop && mouthBottom) {
    // Vertical distance (openness)
    const verticalDistance = Math.abs(mouthBottom.y - mouthTop.y);
    // Normalize to 0-1 (typical max is ~0.08)
    mouthOpenness = Math.min(1, verticalDistance / 0.08);
  }

  if (mouthLeft && mouthRight) {
    // Horizontal distance (lip width)
    lipDistance = distance(mouthLeft, mouthRight);
  }

  return {
    mouthOpenness,
    lipDistance,
  };
}

/**
 * Create singleton lip activity detector
 */
let singletonDetector: LipActivityDetector | null = null;

export function createLipActivityDetector(
  windowSize?: number,
  mouthOpenessThreshold?: number,
  varianceThreshold?: number
): LipActivityDetector {
  if (!singletonDetector) {
    singletonDetector = new LipActivityDetector(
      windowSize,
      mouthOpenessThreshold,
      varianceThreshold
    );
  }
  return singletonDetector;
}

/**
 * Reset the singleton detector
 */
export function resetLipActivityDetector(): void {
  if (singletonDetector) {
    singletonDetector.reset();
  }
}

/**
 * Get the singleton detector instance
 */
export function getLipActivityDetector(): LipActivityDetector | null {
  return singletonDetector;
}

/**
 * Detect speaking from a face (simple function wrapper)
 *
 * Useful for one-off detection without managing detector state
 * For continuous detection, use LipActivityDetector class instead
 *
 * @param face - Face object with landmarks
 * @returns true if likely speaking, false otherwise
 */
export function isSpeaking(face: Face): boolean {
  // Create temporary detector if needed
  if (!singletonDetector) {
    singletonDetector = new LipActivityDetector();
  }

  const result = singletonDetector.update(face);
  return result.isSpeaking;
}
