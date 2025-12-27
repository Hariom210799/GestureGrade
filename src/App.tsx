import { useState, useCallback, useEffect, useRef } from 'react';
import {
  ThemeProvider,
  createTheme,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
} from '@mui/material';
import ErrorBoundary from './components/ErrorBoundary';
import { AppBarHeader } from './components/AppBarHeader';
import { ModeSelector } from './components/ModeSelector';
import { CameraCard } from './components/CameraCard';
import { FeedbackBuilder } from './components/FeedbackBuilder';
import { QuickPhrasesCard } from './components/QuickPhrasesCard';
import type { DetectionResult } from './components/CameraView';
import { GESTURE_MAPPINGS, getRandomFeedbackWord } from './utils/gestureFeedbackMapper';

// Premium Dark Theme with Glassmorphism
const theme = createTheme({
  palette: {
    mode: 'dark',
    background: {
      default: '#0f172a',
      paper: 'rgba(30, 41, 59, 0.5)',
    },
    primary: {
      main: '#3b82f6',
      light: '#60a5fa',
      dark: '#1e40af',
    },
    secondary: {
      main: '#8b5cf6',
      light: '#a78bfa',
      dark: '#6d28d9',
    },
    success: {
      main: '#10b981',
    },
    warning: {
      main: '#f97316',
    },
    error: {
      main: '#ef4444',
    },
  },
  typography: {
    fontFamily: '"Inter", "Poppins", "Helvetica", "Arial", sans-serif',
    h4: { fontWeight: 700, letterSpacing: '-0.02em' },
    h6: { fontWeight: 700 },
    button: { fontWeight: 600, textTransform: 'none' },
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          backgroundImage: 'linear-gradient(135deg, rgba(59, 130, 246, 0.05) 0%, rgba(139, 92, 246, 0.05) 100%)',
          backdropFilter: 'blur(10px)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          textTransform: 'none',
          fontWeight: 600,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 600,
        },
      },
    },
  },
});

function App() {
  // State Management
  const [gesture, setGesture] = useState<any>(null);
  const [inputMode, setInputMode] = useState<'hand' | 'signlang'>('hand');
  const [reviewText, setReviewText] = useState('');
  const [fps, setFps] = useState(0);
  const [cameraActive, setCameraActive] = useState(true);
  const [isStable] = useState(false);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);

  // References
  const lastGestureRef = useRef<any>(null);
  const lastDetectedGestureRef = useRef<string | null>(null);
  const lastGestureAddedRef = useRef<string | null>(null);
  const lastFeedbackTimeRef = useRef<number>(0);
  const detectionTimestampRef = useRef<number>(0);
  const fpsCounterRef = useRef({ count: 0, lastTime: Date.now() });

  // FPS Counter
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const elapsed = (now - fpsCounterRef.current.lastTime) / 1000;
      const currentFps = Math.round(fpsCounterRef.current.count / elapsed);
      setFps(currentFps);
      fpsCounterRef.current = { count: 0, lastTime: now };
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const getRandomFeedback = (gesture: string): string => {
    const feedback = getRandomFeedbackWord(gesture.toLowerCase());
    return feedback || '';
  };

  const handleDetection = useCallback((detection: DetectionResult) => {
    // Update FPS counter
    fpsCounterRef.current.count++;

    // Update gesture state
    const gestureChanged =
      !lastGestureRef.current ||
      lastGestureRef.current.label !== detection.gesture?.label;

    if (gestureChanged) {
      lastGestureRef.current = detection.gesture;
      setGesture(detection.gesture);
    }

    const gesture = detection.gesture;
    const isLetter = gesture.label && gesture.label.length === 1 && /^[A-Z]$/.test(gesture.label);
    const isGesture = gesture.label && gesture.label.toLowerCase() in GESTURE_MAPPINGS;

    // SIGN LANGUAGE MODE
    if (inputMode === 'signlang') {
      if (
        isLetter &&
        gesture.confidence > 0.35 &&
        gesture.label !== lastDetectedGestureRef.current
      ) {
        const now = Date.now();
        if (now - detectionTimestampRef.current > 300) {
          console.log('✅ Sign Language Mode: Typing letter:', gesture.label);
          setReviewText((prev) => prev + gesture.label);
          lastDetectedGestureRef.current = gesture.label;
          lastGestureAddedRef.current = gesture.label;
          detectionTimestampRef.current = now;
        }
      }
      if (isGesture) {
        console.log('❌ Sign Language Mode: Ignoring gesture -', gesture.label);
        lastGestureAddedRef.current = null;
      }
    }
    // GESTURE MODE
    else if (inputMode === 'hand') {
      const now = Date.now();
      if (
        isGesture &&
        gesture.confidence > 0.20 &&
        gesture.label !== lastGestureAddedRef.current &&
        now - lastFeedbackTimeRef.current > 550
      ) {
        const feedback = getRandomFeedback(gesture.label);
        if (feedback) {
          console.log('✅ Gesture Mode: Adding feedback:', feedback, 'for gesture:', gesture.label);
          setReviewText((prev) => {
            const textToAdd = prev.length === 0 ? feedback : ' ' + feedback;
            return prev + textToAdd;
          });
          lastGestureAddedRef.current = gesture.label;
          lastFeedbackTimeRef.current = now;
        }
      }
      if (isLetter) {
        console.log('❌ Gesture Mode: Ignoring letter -', gesture.label);
        lastDetectedGestureRef.current = null;
      }
    }
  }, [inputMode]);

  const handleSubmitReview = () => {
    if (reviewText.trim()) {
      console.log('Feedback submitted:', reviewText);
      setShowSubmitDialog(true);
      setTimeout(() => {
        setShowSubmitDialog(false);
        setReviewText('');
      }, 2000);
    }
  };

  const handleClearText = () => {
    setReviewText('');
  };

  const handleBackspaceText = () => {
    setReviewText((prev) => prev.slice(0, -1));
  };

  const handleAddPhrase = (phrase: string) => {
    setReviewText((prev) => {
      const textToAdd = prev.length === 0 ? phrase : ' ' + phrase;
      return prev + textToAdd;
    });
  };

  const capturedChips = reviewText.split(/\s+/).filter((chip) => chip.length > 0);

  return (
    <ErrorBoundary>
      <ThemeProvider theme={theme}>
        <Box
          sx={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #0f172a 0%, #1a2847 100%)',
            backgroundAttachment: 'fixed',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Sticky AppBar Header */}
          <AppBarHeader
            mode={inputMode}
            fps={fps}
            cameraActive={cameraActive}
            onCameraToggle={() => setCameraActive(!cameraActive)}
          />

          {/* Main Container */}
          <Box sx={{ py: 0.3, px: 0.8, width: '100%', flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {/* Mode Selector */}
            <ModeSelector
              value={inputMode}
              onChange={setInputMode}
            />

            {/* Main Grid: 2-Column Layout (No Scrolling) */}
            <Box
              sx={{
                display: 'flex',
                gap: 1,
                flex: 1,
                alignItems: 'stretch',
                minHeight: 0,
                px: 0.8,
              }}
            >
              {/* LEFT COLUMN: Camera Card (Larger) */}
              <Box sx={{ flex: 0.9, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                <CameraCard
                  onDetection={handleDetection}
                  detectedLabel={gesture?.label || 'unknown'}
                  confidence={gesture?.confidence || 0}
                  mode={inputMode}
                  isStable={isStable}
                  cameraActive={cameraActive}
                />
              </Box>

              {/* RIGHT COLUMN: Stacked Cards (Fixed Heights, No Scroll) */}
              <Box
                sx={{
                  flex: 1.1,
                  minWidth: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1,
                  minHeight: 0,
                  overflow: 'hidden',
                }}
              >
                {/* Feedback Builder Card */}
                <Box sx={{ flex: '1 1 65%', minHeight: 0 }}>
                  <FeedbackBuilder
                    reviewText={reviewText}
                    onClear={handleClearText}
                    onBackspace={handleBackspaceText}
                    onSubmit={handleSubmitReview}
                    onTextChange={setReviewText}
                    capturedChips={capturedChips}
                  />
                </Box>

                {/* Quick Phrases Card */}
                <Box sx={{ flex: '1 1 35%', minHeight: 0 }}>
                  <QuickPhrasesCard
                    onPhraseSelect={handleAddPhrase}
                    currentDetection={gesture?.label || ''}
                  />
                </Box>
              </Box>
            </Box>
          </Box>

          {/* Submit Dialog */}
          <Dialog
            open={showSubmitDialog}
            onClose={() => setShowSubmitDialog(false)}
            PaperProps={{
              sx: {
                borderRadius: '16px',
                background: 'linear-gradient(135deg, rgba(30, 58, 138, 0.95) 0%, rgba(59, 130, 246, 0.05) 100%)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(148, 163, 184, 0.2)',
              },
            }}
          >
            <DialogTitle sx={{ fontWeight: 700, color: '#f1f5f9', fontSize: '1.3rem' }}>
              ✅ Feedback Submitted
            </DialogTitle>
            <DialogContent>
              <Typography sx={{ color: '#cbd5e1', my: 2 }}>
                Thank you for your feedback! Your review has been recorded successfully.
              </Typography>
            </DialogContent>
            <DialogActions>
              <Button
                onClick={() => setShowSubmitDialog(false)}
                sx={{
                  background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                  color: 'white',
                  fontWeight: 600,
                }}
              >
                Close
              </Button>
            </DialogActions>
          </Dialog>
        </Box>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
