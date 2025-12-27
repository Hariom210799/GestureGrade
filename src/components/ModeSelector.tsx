import React from 'react';
import {
  Box,
  Tabs,
  Tab,
  styled,
} from '@mui/material';

interface ModeSelectorProps {
  value: 'hand' | 'signlang';
  onChange: (mode: 'hand' | 'signlang') => void;
}

const StyledTab = styled(Tab)(() => ({
  textTransform: 'none',
  fontSize: '1rem',
  fontWeight: 600,
  color: 'rgba(148, 163, 184, 0.6)',
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  position: 'relative',
  
  '&.Mui-selected': {
    color: '#3b82f6',
    textShadow: '0 0 10px rgba(59, 130, 246, 0.5)',
  },
  
  '&:hover': {
    color: 'rgba(148, 163, 184, 0.9)',
  },
}));

export const ModeSelector: React.FC<ModeSelectorProps> = ({ value, onChange }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        mb: 0.5,
        px: 1.5,
      }}
    >
      <Box
        sx={{
          backgroundColor: 'rgba(30, 41, 59, 0.5)',
          backdropFilter: 'blur(10px)',
          borderRadius: '12px',
          border: '1px solid rgba(148, 163, 184, 0.1)',
          p: 0.5,
          display: 'inline-flex',
          boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
        }}
      >
        <Tabs
          value={value === 'hand' ? 0 : 1}
          onChange={(_, newValue) => {
            onChange(newValue === 0 ? 'hand' : 'signlang');
          }}
          sx={{
            minHeight: 'auto',
            '& .MuiTabs-indicator': {
              height: 3,
              backgroundColor: '#3b82f6',
              borderRadius: '4px 4px 0 0',
              boxShadow: '0 0 10px rgba(59, 130, 246, 0.6)',
            },
          }}
        >
          <StyledTab
            label="🤚 Hand Gestures"
            icon={<span style={{ marginRight: 8 }}>🤚</span>}
            iconPosition="start"
            sx={{ minHeight: 'auto', py: 1, px: 3 }}
          />
          <StyledTab
            label="🤟 Sign A–Z"
            icon={<span style={{ marginRight: 8 }}>🤘</span>}
            iconPosition="start"
            sx={{ minHeight: 'auto', py: 1, px: 3 }}
          />
        </Tabs>
      </Box>
    </Box>
  );
};
