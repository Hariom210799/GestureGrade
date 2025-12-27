import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Stack,
  LinearProgress,
} from '@mui/material';
import { Videocam } from '@mui/icons-material';
import CameraView from './CameraView';
import type { DetectionResult } from './CameraView';

interface CameraCardProps {
  onDetection: (detection: DetectionResult) => void;
  detectedLabel: string;
  confidence: number;
  mode: 'hand' | 'signlang';
  isStable?: boolean;
  cameraActive?: boolean;
}

export const CameraCard: React.FC<CameraCardProps> = ({
  onDetection,
  detectedLabel,
  confidence,
  mode,
  isStable = false,
  cameraActive = true,
}) => {
  return (
    <Card
      sx={{
        height: '100%',
        background: 'linear-gradient(135deg, rgba(30, 58, 138, 0.2) 0%, rgba(59, 130, 246, 0.08) 100%)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(59, 130, 246, 0.2)',
        borderRadius: '16px',
        boxShadow: '0 8px 32px rgba(59, 130, 246, 0.1)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <CardContent sx={{ p: 1, pb: 1, flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <Stack direction="row" spacing={0.6} sx={{ mb: 0.8, alignItems: 'center' }}>
          <Videocam sx={{ fontSize: 16, color: '#3b82f6' }} />
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#f1f5f9', fontSize: '0.9rem' }}>
            Live Camera
          </Typography>
        </Stack>

        {/* Camera Container with Overlays */}
        <Box
          sx={{
            position: 'relative',
            borderRadius: '12px',
            overflow: 'hidden',
            backgroundColor: '#0f172a',
            border: '2px solid rgba(148, 163, 184, 0.2)',
            aspectRatio: '4/3',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'inset 0 2px 8px rgba(0, 0, 0, 0.3)',
          }}
        >
          {/* Camera Feed or Offline Message */}
          {cameraActive ? (
            <Box sx={{ width: '100%', height: '100%', position: 'relative' }}>
              <CameraView onDetection={onDetection} width={480} height={360} inputMode={mode} />

            {/* Top-Left: Status Indicator (Hold Steady) - ENHANCED */}
            <Box
              sx={{
                position: 'absolute',
                top: 12,
                left: 12,
                zIndex: 10,
                display: 'flex',
                alignItems: 'center',
                gap: 0.8,
                backgroundColor: 'rgba(15, 23, 42, 0.7)',
                backdropFilter: 'blur(8px)',
                px: 1.4,
                py: 0.7,
                borderRadius: '8px',
                border: `1px solid ${isStable ? 'rgba(34, 197, 94, 0.5)' : 'rgba(180, 130, 71, 0.5)'}`,
              }}
            >
              <Box
                sx={{
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  backgroundColor: isStable ? '#22c55e' : '#b48247',
                  boxShadow: isStable
                    ? '0 0 10px rgba(34, 197, 94, 0.8)'
                    : '0 0 8px rgba(180, 130, 71, 0.7)',
                  animation: !isStable ? 'pulse 2s ease-in-out infinite' : 'none',
                  '@keyframes pulse': {
                    '0%, 100%': { opacity: 1 },
                    '50%': { opacity: 0.5 },
                  },
                }}
              />
              <Typography sx={{ fontSize: '0.85rem', color: isStable ? '#22c55e' : '#d9a97c', fontWeight: 600 }}>
                {isStable ? 'Stable' : 'Hold steady'}
              </Typography>
            </Box>

            {/* Top-Right: Subtle Mode Indicator - SINGLE BADGE */}
            {mode === 'signlang' && (
              <Box
                sx={{
                  position: 'absolute',
                  top: 12,
                  right: 12,
                  zIndex: 10,
                  backgroundColor: 'rgba(15, 23, 42, 0.5)',
                  backdropFilter: 'blur(5px)',
                  px: 1,
                  py: 0.4,
                  borderRadius: '6px',
                  border: '1px solid rgba(148, 163, 184, 0.2)',
                }}
              >
                <Typography sx={{ fontSize: '0.65rem', color: '#cbd5e1', fontWeight: 600 }}>
                  {detectedLabel === 'unknown' ? '🤟 —' : `🤟 ${detectedLabel.toUpperCase()}`}
                </Typography>
              </Box>
            )}

            {/* Bottom-Left: Main Detection Info - PROMINENT */}
            <Box
              sx={{
                position: 'absolute',
                bottom: 10,
                left: 10,
                backgroundColor: 'rgba(15, 23, 42, 0.95)',
                backdropFilter: 'blur(12px)',
                borderRadius: '8px',
                px: 1.5,
                py: 0.8,
                border: '1px solid rgba(148, 163, 184, 0.3)',
                zIndex: 10,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mb: 0.4 }}>
                <Typography
                  sx={{
                    color: '#f1f5f9',
                    fontSize: '1.4rem',
                    fontWeight: 700,
                    letterSpacing: '0.5px',
                    lineHeight: 1,
                  }}
                >
                  {detectedLabel === 'unknown' ? '—' : detectedLabel.toUpperCase()}
                </Typography>
              </Box>
              {confidence > 0 ? (
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.8,
                  }}
                >
                  <Box
                    sx={{
                      backgroundColor: 'rgba(251, 146, 60, 0.2)',
                      px: 0.8,
                      py: 0.2,
                      borderRadius: '4px',
                      border: '1px solid rgba(251, 146, 60, 0.4)',
                    }}
                  >
                    <Typography sx={{ fontSize: '0.85rem', color: '#fb923c', fontWeight: 700 }}>
                      {(confidence * 100).toFixed(0)}%
                    </Typography>
                  </Box>
                </Box>
              ) : (
                <Typography
                  sx={{
                    fontSize: '0.9rem',
                    color: 'rgba(148, 163, 184, 0.7)',
                    fontWeight: 500,
                    animation: 'pulse 1.5s ease-in-out infinite',
                    '@keyframes pulse': {
                      '0%, 100%': { opacity: 0.7 },
                      '50%': { opacity: 1 },
                    },
                  }}
                >
                  Waiting…
                </Typography>
              )}
            </Box>

            {/* Bottom-Right: Confidence Bar - KEPT FOR CONTEXT */}
            {confidence > 0 && (
              <Box
                sx={{
                  position: 'absolute',
                  bottom: 12,
                  right: 12,
                  backgroundColor: 'rgba(15, 23, 42, 0.85)',
                  backdropFilter: 'blur(10px)',
                  borderRadius: '10px',
                  p: 1,
                  minWidth: 140,
                  border: '1px solid rgba(148, 163, 184, 0.2)',
                  zIndex: 10,
                }}
              >
                <Stack spacing={0.5}>
                  <Typography sx={{ fontSize: '0.65rem', color: '#cbd5e1', fontWeight: 600 }}>
                    Confidence: {(confidence * 100).toFixed(0)}%
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={Math.min(confidence * 100, 100)}
                    sx={{
                      height: 6,
                      borderRadius: '3px',
                      backgroundColor: 'rgba(148, 163, 184, 0.2)',
                      '& .MuiLinearProgress-bar': {
                        borderRadius: '3px',
                        background: 'linear-gradient(90deg, #3b82f6 0%, #06b6d4 100%)',
                        boxShadow: '0 0 8px rgba(59, 130, 246, 0.6)',
                      },
                    }}
                  />
                </Stack>
              </Box>
            )}
          </Box>
          ) : (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                width: '100%',
                height: '100%',
                gap: 2,
              }}
            >
              <Videocam sx={{ fontSize: 60, color: 'rgba(148, 163, 184, 0.4)' }} />
              <Typography
                sx={{
                  fontSize: '1.1rem',
                  color: 'rgba(148, 163, 184, 0.6)',
                  fontWeight: 500,
                  textAlign: 'center',
                }}
              >
                Camera is OFF
              </Typography>
              <Typography
                sx={{
                  fontSize: '0.85rem',
                  color: 'rgba(148, 163, 184, 0.5)',
                  textAlign: 'center',
                }}
              >
                Click "Camera: OFF" in the header to turn it back on
              </Typography>
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};
