import React from 'react';
import {
  AppBar,
  Toolbar,
  Box,
  Typography,
  Chip,
  Stack,
} from '@mui/material';
import { Videocam } from '@mui/icons-material';

interface AppBarHeaderProps {
  mode: 'hand' | 'signlang';
  fps: number;
  cameraActive: boolean;
  onCameraToggle?: () => void;
}

export const AppBarHeader: React.FC<AppBarHeaderProps> = ({
  mode,
  fps,
  cameraActive,
  onCameraToggle,
}) => {
  return (
    <AppBar
      position="sticky"
      sx={{
        backdropFilter: 'blur(10px)',
        backgroundColor: 'rgba(15, 23, 42, 0.8)',
        backgroundImage:
          'linear-gradient(135deg, rgba(30, 58, 138, 0.1) 0%, rgba(59, 130, 246, 0.05) 100%)',
        borderBottom: '1px solid rgba(148, 163, 184, 0.1)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
        bottom: '1px',
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between', py: 1 }}>
        {/* Left: Logo + Title */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 24,
              fontWeight: 'bold',
              color: 'white',
            }}
          >
            ✋
          </Box>
          <Box>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                m: 0,
              }}
            >
              GestureGrade
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: 'rgba(148, 163, 184, 0.8)',
                fontSize: '0.7rem',
                fontWeight: 500,
                letterSpacing: '0.5px',
              }}
            >
              See. Sign. Score.
            </Typography>
          </Box>
        </Box>

        {/* Right: Status Chips */}
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <Chip
            icon={<Videocam sx={{ fontSize: 16 }} />}
            label={cameraActive ? 'Camera: ON' : 'Camera: OFF'}
            size="small"
            onClick={onCameraToggle}
            sx={{
              backgroundColor: cameraActive
                ? 'rgba(34, 197, 94, 0.15)'
                : 'rgba(239, 68, 68, 0.15)',
              color: cameraActive ? '#22c55e' : '#ef4444',
              borderRadius: '20px',
              fontWeight: 600,
              fontSize: '0.75rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              '&:hover': {
                backgroundColor: cameraActive
                  ? 'rgba(34, 197, 94, 0.25)'
                  : 'rgba(239, 68, 68, 0.25)',
                boxShadow: cameraActive
                  ? '0 0 12px rgba(34, 197, 94, 0.4)'
                  : '0 0 12px rgba(239, 68, 68, 0.4)',
              },
              '& .MuiChip-icon': {
                color: 'inherit',
              },
            }}
          />

          <Chip
            label={`${fps} FPS`}
            size="small"
            sx={{
              backgroundColor: 'rgba(148, 163, 184, 0.04)',
              color: 'rgba(148, 163, 184, 0.5)',
              borderRadius: '20px',
              fontWeight: 500,
              fontSize: '0.65rem',
              border: 'none',
              opacity: 0.7,
            }}
          />

          <Chip
            label={mode === 'hand' ? '🖐️ Hand Mode' : '🤟 Sign A–Z'}
            size="small"
            sx={{
              backgroundColor: 'rgba(139, 92, 246, 0.15)',
              color: '#a78bfa',
              borderRadius: '20px',
              fontWeight: 600,
              fontSize: '0.75rem',
            }}
          />
        </Stack>
      </Toolbar>
    </AppBar>
  );
};
