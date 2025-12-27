import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Stack,
  Chip,
  Tooltip,
} from '@mui/material';
import { Lightbulb } from '@mui/icons-material';

interface QuickPhrasesCardProps {
  onPhraseSelect: (phrase: string) => void;
  currentDetection: string;
}

// Gesture-based phrase suggestions
const GESTURE_PHRASES: { [key: string]: Array<{ label: string; phrase: string }> } = {
  'thumbs_up': [
    { label: '👍 Great job', phrase: 'Great job!' },
    { label: '❤️ I loved it', phrase: 'I loved it!' },
    { label: '⭐ Excellent', phrase: 'Excellent!' },
    { label: '✨ Well done', phrase: 'Well done!' },
  ],
  'ok_sign': [
    { label: '👌 Looks good', phrase: 'Looks good!' },
    { label: '❤️ I loved it', phrase: 'I loved it!' },
    { label: '✓ Correct', phrase: 'That\'s correct!' },
    { label: '✨ Nice work', phrase: 'Nice work!' },
  ],
  'peace': [
    { label: '✌️ Keep it up', phrase: 'Keep it up!' },
    { label: '❤️ I loved it', phrase: 'I loved it!' },
    { label: '🚀 Great effort', phrase: 'Great effort!' },
    { label: '⭐ Amazing', phrase: 'Amazing progress!' },
  ],
  'come_here': [
    { label: '👉 Good point', phrase: 'Good point!' },
    { label: '❤️ I loved it', phrase: 'I loved it!' },
    { label: '🎯 Spot on', phrase: 'Spot on!' },
    { label: '✨ Excellent focus', phrase: 'Excellent focus!' },
  ],
  'rock': [
    { label: '🤘 Rock on', phrase: 'Rock on!' },
    { label: '❤️ I loved it', phrase: 'I loved it!' },
    { label: '🔥 Amazing', phrase: 'Amazing work!' },
    { label: '✨ Keep going', phrase: 'Keep going!' },
  ],
  'thumbs_down': [
    { label: '👎 Not great', phrase: 'Not great' },
    { label: '❤️ I loved it', phrase: 'I loved it!' },
    { label: '⚠️ Needs work', phrase: 'Needs work' },
    { label: '🔄 Try again', phrase: 'Try again!' },
  ],
  'heart': [
    { label: '❤️ Love it', phrase: 'I love it!' },
    { label: '💕 Amazing', phrase: 'Amazing!' },
    { label: '✨ Beautiful', phrase: 'Beautiful work!' },
    { label: '🌟 Perfect', phrase: 'Perfect!' },
  ],
  'stop': [
    { label: '🛑 Stop', phrase: 'Stop!' },
    { label: '❤️ I loved it', phrase: 'I loved it!' },
    { label: '⏸️ Pause', phrase: 'Pause!' },
    { label: '✋ Hold on', phrase: 'Hold on!' },
  ],
  'clapping': [
    { label: '👏 Bravo', phrase: 'Bravo!' },
    { label: '❤️ I loved it', phrase: 'I loved it!' },
    { label: '🎉 Fantastic', phrase: 'Fantastic!' },
    { label: '⭐ Amazing', phrase: 'Amazing performance!' },
  ],
  'raised_fist': [
    { label: '✊ Strong', phrase: 'Strong work!' },
    { label: '❤️ I loved it', phrase: 'I loved it!' },
    { label: '💪 Power', phrase: 'Power!' },
    { label: '🔥 Awesome', phrase: 'Awesome!' },
  ],
  'open_palm': [
    { label: '👋 Great', phrase: 'Great!' },
    { label: '❤️ I loved it', phrase: 'I loved it!' },
    { label: '✋ Nice', phrase: 'Nice work!' },
    { label: '⭐ Excellent', phrase: 'Excellent!' },
  ],
  'unknown': [
    { label: '👍 Good job', phrase: 'Good job!' },
    { label: '❤️ I loved it', phrase: 'I loved it!' },
    { label: '⭐ Excellent', phrase: 'Excellent!' },
    { label: '✨ Amazing', phrase: 'Amazing!' },
  ],
};

export const QuickPhrasesCard: React.FC<QuickPhrasesCardProps> = ({
  onPhraseSelect,
  currentDetection,
}) => {
  const getPhrases = () => {
    const detection = currentDetection?.toLowerCase().replace(/\s+/g, ' ').trim() || 'unknown';
    return GESTURE_PHRASES[detection] || GESTURE_PHRASES['unknown'];
  };

  const phrases = getPhrases();

  return (
    <Card
      sx={{
        height: '100%',
        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.04) 0%, rgba(16, 185, 129, 0.01) 100%)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(16, 185, 129, 0.12)',
        borderRadius: '16px',
        boxShadow: '0 4px 16px rgba(16, 185, 129, 0.02)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <CardContent sx={{ p: 1.2, flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'auto', '&::-webkit-scrollbar': { display: 'none' }, scrollbarWidth: 'none', '&:last-child': { pb: 1.2 } }}>
        <Stack direction="row" spacing={0.8} sx={{ alignItems: 'center', mb: 0.7 }}>
          <Lightbulb sx={{ fontSize: 16, color: '#10b981' }} />
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#f1f5f9', fontSize: '0.85rem' }}>
            💬 Quick Phrases
          </Typography>
        </Stack>

        <Typography
          sx={{
            fontSize: '0.6rem',
            color: 'rgba(148, 163, 184, 0.8)',
            mb: 0.6,
            fontWeight: 500,
          }}
        >
          {currentDetection && currentDetection !== 'unknown'
            ? `For "${currentDetection}":`
            : 'Click a phrase:'}
        </Typography>

        {/* Phrase List - 2 Column Grid */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 0.5,
            flex: 1,
            minHeight: 0,
            alignContent: 'start',
          }}
        >
          {phrases.map((item, idx) => (
            <Tooltip key={idx} title="Add to feedback">
              <Chip
                label={item.label}
                onClick={() => onPhraseSelect(item.phrase)}
                size="small"
                sx={{
                  backgroundColor: 'rgba(16, 185, 129, 0.08)',
                  color: 'rgba(16, 185, 129, 0.9)',
                  border: '1px solid rgba(16, 185, 129, 0.15)',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  fontSize: '0.75rem',
                  height: 'auto',
                  padding: '6px 10px',
                  justifyContent: 'center',
                  '&:hover': {
                    backgroundColor: 'rgba(16, 185, 129, 0.13)',
                    transform: 'translateY(-1px)',
                    boxShadow: '0 2px 4px rgba(16, 185, 129, 0.1)',
                  },
                }}
              />
            </Tooltip>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
};
