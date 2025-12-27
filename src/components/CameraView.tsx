import React, { useEffect, useRef, useState, useCallback, memo } from 'react';
import Webcam from 'react-webcam';
import { Box, CircularProgress, Typography, Alert } from '@mui/material';
import type { HandLandmarker, FaceLandmarker } from '@mediapipe/tasks-vision';
import { initializeMediaPipe } from '../utils/mediapipeInit';
import type { GestureResult } from '../utils/gestureClassifier';
import { classifyGesture } from '../utils/gestureClassifier';
import type { EmotionResult } from '../utils/emotionDetection';
import type { LipActivityResult } from '../utils/lipActivityDetector';
import { normalizeHandLandmarks } from '../utils/handTracking';
import { detectGlobalGesture } from '../utils/globalGestureDetector';
import { detectAdvancedEmotion } from '../utils/advancedEmotionDetector';
import { detectSignLanguageLetter } from '../utils/signLanguageDetector';
import { detectSimpleLetter } from '../utils/simpleLetterDetector';

/**
 * Combined detection result from all vision models
 */
export interface DetectionResult {
  gesture: GestureResult;
  emotion: EmotionResult;
  lipActivity: LipActivityResult;
  timestamp: number;
  faceData?: any;  // MediaPipe Face for production emotion detector
}

interface CameraViewProps {
  /** Callback fired when detection results update */
  onDetection?: (result: DetectionResult) => void;
  /** Camera feed width in pixels */
  width?: number;
  /** Camera feed height in pixels */
  height?: number;
  /** Input mode: 'hand' for gestures or 'signlang' for sign language letters */
  inputMode?: 'hand' | 'signlang';
}

/**
 * CameraView Component
 *
 * Captures video from webcam and runs real-time gesture and emotion detection
 * using MediaPipe Hand Landmarker and Face Landmarker models.
 *
 * Features:
 * - Real-time video streaming with react-webcam
 * - Hand gesture detection (thumbs up/down, peace, OK, open palm)
 * - Facial emotion detection (happy, sad, angry, surprised, neutral)
 * - Speech/lip activity detection
 * - Canvas overlay for visualization
 * - Efficient frame processing with requestAnimationFrame
 *
 * @component
 */
const CameraView: React.FC<CameraViewProps> = memo(({
  onDetection,
  width = 640,
  height = 480,
  inputMode = 'hand',
}) => {
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | undefined>(undefined);

  const [handLandmarker, setHandLandmarker] = useState<HandLandmarker | null>(null);
  const [faceLandmarker, setFaceLandmarker] = useState<FaceLandmarker | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [initError, setInitError] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [_detectionResult, _setDetectionResult] = useState<DetectionResult>({
    gesture: { label: 'unknown', confidence: 0 },
    emotion: { emotion: 'unknown', confidence: 0 },
    lipActivity: { isSpeaking: false, confidence: 0, mouthOpenness: 0, lipMovement: 0 },
    timestamp: Date.now(),
  });

  // Initialize MediaPipe models
  useEffect(() => {
    const initializeModels = async () => {
      try {
        const { handLandmarker, faceLandmarker } = await initializeMediaPipe();
        setHandLandmarker(handLandmarker);
        setFaceLandmarker(faceLandmarker);
        setIsInitializing(false);
        setInitError(null);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error('Failed to initialize MediaPipe:', error);
        setInitError(`Failed to load vision models: ${errorMessage}`);
        setIsInitializing(false);
      }
    };

    initializeModels();

    // Cleanup on unmount
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  // Detect gesture from hand landmarks using gesture classifier
  const detectGesture = useCallback(
    (landmarks: any, handResults: any): GestureResult => {
      try {
        if (!landmarks || landmarks.length === 0) {
          return { label: 'unknown', confidence: 0 };
        }

        // Normalize landmarks to ensure we have a valid Landmark[] array
        const normalizedLandmarks = normalizeHandLandmarks(landmarks);
        if (!normalizedLandmarks || normalizedLandmarks.length < 21) {
          return { label: 'unknown', confidence: 0 };
        }

        console.log('Hand detected with', normalizedLandmarks.length, 'landmarks');

        // Create a Hand object for gestureClassifier
        const hand = {
          landmarks: normalizedLandmarks,
          handedness: (handResults && handResults.handedness && handResults.handedness.length > 0) 
            ? (handResults.handedness[0].displayName === 'Right' ? 'Right' : 'Left') 
            : 'Right' as 'Left' | 'Right',
          confidence: (handResults && handResults.handedness && handResults.handedness.length > 0)
            ? handResults.handedness[0].score || 0.9
            : 0.9,
          handIndex: 0,
        };

        // SIGN LANGUAGE MODE: Prioritize letter detection over gestures
        if (inputMode === 'signlang') {
          // Try simple letter detection first
          try {
            const simpleLetter = detectSimpleLetter(normalizedLandmarks);
            console.log('Simple letter result:', simpleLetter);
            if (simpleLetter.confidence > 0.4) {
              return {
                label: simpleLetter.letter,
                confidence: simpleLetter.confidence,
              };
            }
          } catch (e) {
            console.error('Simple letter detection error:', e);
          }

          // Try complex sign language detection as second priority
          if (handResults && handResults.handedness && handResults.handedness.length > 0) {
            try {
              const signLanguageResult = detectSignLanguageLetter(hand);
              console.log('Sign language result:', signLanguageResult);
              if (signLanguageResult.confidence > 0.4) {
                return {
                  label: signLanguageResult.letter,
                  confidence: signLanguageResult.confidence,
                };
              }
            } catch (e) {
              console.error('Sign language detection error:', e);
            }
          }

          // Fallback to global gesture detector
          const result = detectGlobalGesture(normalizedLandmarks);
          console.log('Global gesture result:', result);
          return {
            label: result.gesture,
            confidence: result.confidence,
          };
        }

        // GESTURE MODE: Prioritize gesture detection
        // Use gesture classifier for all gestures first
        const gestureResult = classifyGesture(hand);
        console.log('Gesture classifier result:', gestureResult);
        
        // If gesture classifier found something with decent confidence, return it
        if (gestureResult.confidence > 0.2) {
          return gestureResult;
        }

        // Fallback to global gesture detector
        const result = detectGlobalGesture(normalizedLandmarks);
        console.log('Global gesture result:', result);
        return {
          label: result.gesture,
          confidence: result.confidence,
        };
      } catch (error) {
        console.error('Error in detectGesture:', error);
        return { label: 'unknown', confidence: 0 };
      }
    },
    [inputMode]
  );

  // Detect emotion from face landmarks using advanced emotion detector
  const detectEmotion = useCallback(
    (faceLandmarks: any): EmotionResult => {
      try {
        if (!faceLandmarks || faceLandmarks.length === 0) {
          return { emotion: 'unknown', confidence: 0 };
        }

        const lm = faceLandmarks[0];
        if (!lm || !Array.isArray(lm) || lm.length < 478) {
          return { emotion: 'unknown', confidence: 0 };
        }

        // Use advanced emotion detector
        const result = detectAdvancedEmotion(lm);
        return {
          emotion: result.emotion,
          confidence: result.confidence,
        };
      } catch (error) {
        console.error('Error in detectEmotion:', error);
        return { emotion: 'unknown', confidence: 0 };
      }
    },
    []
  );

  // Process video frames
  const processFrame = useCallback(async () => {
    if (
      !webcamRef.current ||
      !canvasRef.current ||
      !handLandmarker ||
      !faceLandmarker
    ) {
      animationFrameRef.current = requestAnimationFrame(processFrame);
      return;
    }

    const video = webcamRef.current.video;
    if (!video || video.readyState !== video.HAVE_ENOUGH_DATA) {
      animationFrameRef.current = requestAnimationFrame(processFrame);
      return;
    }

    try {
      // Detect hands and faces
      const handResults = handLandmarker.detectForVideo(
        video,
        performance.now()
      );
      const faceResults = faceLandmarker.detectForVideo(
        video,
        performance.now()
      );

      // Process detections
      let gestureResult: GestureResult = { label: 'unknown', confidence: 0 };
      let emotionResult: EmotionResult = { emotion: 'unknown', confidence: 0 };
      let faceData: any = null;

      if (handResults.landmarks && handResults.landmarks.length > 0) {
        gestureResult = detectGesture(handResults.landmarks, handResults);
      }

      if (faceResults.faceLandmarks && faceResults.faceLandmarks.length > 0) {
        emotionResult = detectEmotion(faceResults.faceLandmarks);
        // Pass face data wrapped for production detector (expects face.landmarks property)
        faceData = {
          landmarks: faceResults.faceLandmarks[0]
        };
        console.log('📊 Face data prepared:', {
          numLandmarks: faceResults.faceLandmarks[0]?.length || 0,
          hasData: !!faceData.landmarks
        });
      } else {
        console.log('⚠️ No face results');
      }

      // Update state
      const newResult: DetectionResult = {
        gesture: gestureResult,
        emotion: emotionResult,
        lipActivity: { isSpeaking: false, confidence: 0.5, mouthOpenness: 0, lipMovement: 0 },
        timestamp: Date.now(),
        faceData,
      };

      _setDetectionResult(newResult);

      // Call callback if provided
      if (onDetection) {
        onDetection(newResult);
      }

      // Draw canvas overlays (optional visualization)
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    } catch (error) {
      console.error('Error processing frame:', error);
    }

    animationFrameRef.current = requestAnimationFrame(processFrame);
  }, [handLandmarker, faceLandmarker, detectGesture, detectEmotion, onDetection]);

  // Start processing frames once models are loaded
  useEffect(() => {
    if (!isInitializing && handLandmarker && faceLandmarker) {
      animationFrameRef.current = requestAnimationFrame(processFrame);
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isInitializing, handLandmarker, faceLandmarker, processFrame]);

  return (
    <Box sx={{ width: '100%' }}>
      {initError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {initError}
        </Alert>
      )}

      {cameraError && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {cameraError}
        </Alert>
      )}

      <Box
        sx={{
          position: 'relative',
          width: width,
          height: height,
          border: '2px solid #ccc',
          borderRadius: '8px',
          overflow: 'hidden',
          backgroundColor: '#000',
        }}
      >
        <Webcam
          ref={webcamRef}
          videoConstraints={{
            width: { ideal: width },
            height: { ideal: height },
          }}
          onUserMediaError={(error) => {
            console.error('Webcam error:', error);
            setCameraError('Unable to access camera. Please check permissions.');
          }}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            transform: 'scaleX(-1)',
          }}
        />

        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
          }}
        />

        {isInitializing && (
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              color: '#fff',
              textAlign: 'center',
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              padding: '16px 32px',
              borderRadius: '8px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <CircularProgress sx={{ color: '#fff' }} />
            <Typography sx={{ color: '#fff', fontSize: '14px' }}>
              Initializing vision models...
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
});

// Display name for debugging
CameraView.displayName = 'CameraView';

export default CameraView;
