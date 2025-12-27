import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  IconButton,
  Tooltip,
  InputAdornment,
} from '@mui/material';
import {
  VolumeUp,
} from '@mui/icons-material';

interface FeedbackBuilderProps {
  reviewText: string;
  onClear: () => void;
  onBackspace: () => void;
  onSubmit: () => void;
  onTextChange: (text: string) => void;
  capturedChips: string[];
}

export const FeedbackBuilder: React.FC<FeedbackBuilderProps> = ({
  reviewText,
  onSubmit,
  onTextChange,
}) => {
  const handleSpeak = () => {
    if (reviewText.trim()) {
      const utterance = new SpeechSynthesisUtterance(reviewText);
      utterance.rate = 1.2;
      window.speechSynthesis.speak(utterance);
    }
  };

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
      <CardContent sx={{ p: 1.2, pb: 1, flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'auto', '&::-webkit-scrollbar': { display: 'none' }, scrollbarWidth: 'none' }}>
        <Typography variant="h6" sx={{ fontWeight: 700, color: '#f1f5f9', mb: 0.8, fontSize: '0.95rem' }}>
          📝 Feedback Builder
        </Typography>

        {/* Textarea with Speaker Icon Inside */}
        <TextField
          fullWidth
          multiline
          rows={4}
          value={reviewText}
          onChange={(e) => onTextChange(e.target.value)}
          placeholder="Write your feedback here…"
          slotProps={{
            input: {
              endAdornment: (
                <InputAdornment position="end" sx={{ mr: 1, mb: 0, alignSelf: 'flex-end' }}>
                  <Tooltip title="Speak the text">
                    <IconButton
                      onClick={handleSpeak}
                      disabled={!reviewText.trim()}
                      size="small"
                      sx={{
                        backgroundColor: 'rgba(16, 185, 129, 0.15)',
                        color: '#10b981',
                        borderRadius: '8px',
                        border: '1px solid rgba(16, 185, 129, 0.3)',
                        padding: '8px',
                        '&:hover': {
                          backgroundColor: 'rgba(16, 185, 129, 0.25)',
                        },
                        '&:disabled': {
                          opacity: 0.5,
                        },
                      }}
                    >
                      <VolumeUp sx={{ fontSize: 20 }} />
                    </IconButton>
                  </Tooltip>
                </InputAdornment>
              ),
            },
          }}
          sx={{
            mb: 0.5,
            flex: 1,
            minHeight: 0,
            '& .MuiOutlinedInput-root': {
              backgroundColor: 'rgba(15, 23, 42, 0.8)',
              borderRadius: '10px',
              color: '#f1f5f9',
              fontSize: '0.95rem',
              border: '1px solid rgba(59, 130, 246, 0.3)',
              transition: 'all 0.3s ease',
              height: '100%',
              '&:hover': {
                borderColor: 'rgba(59, 130, 246, 0.45)',
                backgroundColor: 'rgba(15, 23, 42, 0.85)',
              },
              '&.Mui-focused': {
                borderColor: '#3b82f6',
                boxShadow: '0 0 16px rgba(59, 130, 246, 0.35)',
                backgroundColor: 'rgba(15, 23, 42, 0.9)',
              },
            },
            '& .MuiOutlinedInput-input': {
              padding: '12px !important',
              lineHeight: '1.5',
              color: '#f1f5f9',
            },
            '& .MuiOutlinedInput-input::placeholder': {
              color: 'rgba(148, 163, 184, 0.6)',
              opacity: 1,
            },
          }}
        />

        {/* Character Count */}
        <Typography
          sx={{
            fontSize: '0.7rem',
            color: 'rgba(148, 163, 184, 0.6)',
            textAlign: 'right',
            mb: 0.5,
          }}
        >
          {reviewText.length} characters
        </Typography>

        {/* Helper Text */}
        <Typography
          sx={{
            fontSize: '0.7rem',
            color: reviewText.trim().length >= 3 
              ? 'rgba(16, 185, 129, 0.8)' 
              : 'rgba(148, 163, 184, 0.6)',
            mb: 1,
            fontStyle: 'italic',
            fontWeight: 500,
            transition: 'color 0.2s ease',
          }}
        >
          {reviewText.trim().length < 3
            ? '✨ Type or use gestures to enable submission'
            : '✨ Ready to submit your feedback!'}
        </Typography>

        {/* Submit Button */}
        <Tooltip title={reviewText.length < 3 ? 'Add at least 3 characters' : 'Submit your feedback'}>
          <span style={{ width: '100%' }}>
            <Button
              fullWidth
              variant="contained"
              onClick={onSubmit}
              disabled={reviewText.length < 3}
              sx={{
                background: reviewText.length >= 3
                  ? 'linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)'
                  : 'linear-gradient(135deg, rgba(59, 130, 246, 0.4) 0%, rgba(6, 182, 212, 0.4) 100%)',
                color: 'white',
                fontWeight: 700,
                textTransform: 'uppercase',
                fontSize: '0.85rem',
                py: 1,
                borderRadius: '10px',
                boxShadow: reviewText.length >= 3 ? '0 4px 15px rgba(59, 130, 246, 0.3)' : 'none',
                transition: 'all 0.3s ease',
                '&:hover:not(:disabled)': {
                  boxShadow: '0 8px 25px rgba(59, 130, 246, 0.4)',
                  transform: 'translateY(-2px)',
                },
                '&:disabled': {
                  opacity: 0.5,
                  cursor: 'not-allowed',
                },
              }}
            >
              Submit Review
            </Button>
          </span>
        </Tooltip>
      </CardContent>
    </Card>
  );
};
