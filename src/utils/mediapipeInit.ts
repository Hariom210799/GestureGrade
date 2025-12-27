import {
  HandLandmarker,
  FaceLandmarker,
  FilesetResolver,
} from '@mediapipe/tasks-vision';

export interface MediaPipeModels {
  handLandmarker: HandLandmarker;
  faceLandmarker: FaceLandmarker;
}

// Cache for models - ensure they're only initialized once
let cachedModels: MediaPipeModels | null = null;
let initPromise: Promise<MediaPipeModels> | null = null;

/**
 * Initialize MediaPipe vision models (HandLandmarker and FaceLandmarker)
 * Models are cached after first initialization to avoid redundant loading
 *
 * @returns Promise<MediaPipeModels> - Object containing both initialized models
 * @throws Error if model initialization fails
 */
export async function initializeMediaPipe(): Promise<MediaPipeModels> {
  // Return cached models if already initialized
  if (cachedModels) {
    return cachedModels;
  }

  // If initialization is already in progress, return the same promise
  if (initPromise) {
    return initPromise;
  }

  // Create and cache the initialization promise
  initPromise = (async () => {
    try {
      console.log('Initializing MediaPipe vision models...');

      // Resolve vision task files (WASM)
      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm'
      );

      console.log('WASM files loaded successfully');

      // Initialize HandLandmarker
      console.log('Initializing HandLandmarker...');
      const handLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numHands: 2,
        minHandDetectionConfidence: 0.3,
        minHandPresenceConfidence: 0.3,
        minTrackingConfidence: 0.3,
      });

      console.log('HandLandmarker initialized successfully');

      // Initialize FaceLandmarker
      console.log('Initializing FaceLandmarker...');
      const faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numFaces: 1,
      });

      console.log('FaceLandmarker initialized successfully');

      const models: MediaPipeModels = {
        handLandmarker,
        faceLandmarker,
      };

      // Cache the models
      cachedModels = models;

      console.log('All MediaPipe models initialized and cached');

      return models;
    } catch (error) {
      console.error('Failed to initialize MediaPipe models:', error);
      // Reset promise so next call will attempt initialization again
      initPromise = null;
      throw new Error(
        `MediaPipe initialization failed: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    }
  })();

  return initPromise;
}

/**
 * Get cached MediaPipe models without re-initializing
 * Returns null if models haven't been initialized yet
 *
 * @returns MediaPipeModels | null
 */
export function getCachedModels(): MediaPipeModels | null {
  return cachedModels;
}

/**
 * Reset cached models (useful for testing or cleanup)
 * Note: This will close the model instances
 */
export function resetModels(): void {
  if (cachedModels) {
    // Close model instances to free resources
    cachedModels.handLandmarker.close?.();
    cachedModels.faceLandmarker.close?.();
  }
  cachedModels = null;
  initPromise = null;
  console.log('MediaPipe models reset and resources freed');
}

/**
 * Check if models are already initialized
 *
 * @returns boolean - true if models are cached and ready to use
 */
export function isMediaPipeInitialized(): boolean {
  return cachedModels !== null;
}
