/**
 * Emotion Feedback Mapper
 * Maps facial emotions to feedback words and contextual responses
 */

export interface EmotionMapping {
  emotion: string;
  emoji: string;
  meaning: string;
  words: string[];
  context: string;
}

/**
 * Emotion mappings with meanings and associated feedback words
 */
export const EMOTION_MAPPINGS: Record<string, EmotionMapping> = {
  happy: {
    emotion: 'happy',
    emoji: '😄',
    meaning: 'Happiness / Joy',
    words: ['Great!', 'Awesome!', 'Wonderful!', 'Excellent!', 'Perfect!', 'Love it!'],
    context: 'User is happy and satisfied',
  },
  laughing: {
    emotion: 'laughing',
    emoji: '😂',
    meaning: 'Laughter / Very Happy',
    words: ['Hilarious!', 'So funny!', 'Amazing!', 'Best ever!', 'Incredible!'],
    context: 'User is having a great time',
  },
  playful: {
    emotion: 'playful',
    emoji: '😉',
    meaning: 'Playful / Fun',
    words: ['Fun!', 'Interesting!', 'Cool!', 'Nice!', 'Engaging!'],
    context: 'User is in a playful mood',
  },
  sad: {
    emotion: 'sad',
    emoji: '😢',
    meaning: 'Sadness / Disappointment',
    words: ['Disappointing', 'Could be better', 'Not great', 'Sad', 'Unhappy'],
    context: 'User is unhappy with something',
  },
  angry: {
    emotion: 'angry',
    emoji: '😠',
    meaning: 'Anger / Frustration',
    words: ['Terrible!', 'Awful!', 'Unacceptable!', 'Frustrated', 'Angry'],
    context: 'User is frustrated or angry',
  },
  surprised: {
    emotion: 'surprised',
    emoji: '😮',
    meaning: 'Surprise / Shock',
    words: ['Wow!', 'Unexpected!', 'Surprising!', 'Amazing!', 'Incredible!'],
    context: 'User is surprised or shocked',
  },
  neutral: {
    emotion: 'neutral',
    emoji: '😐',
    meaning: 'Neutral / Indifferent',
    words: ['Okay', 'Alright', 'Fine', 'So-so', 'Average'],
    context: 'User is neutral or indifferent',
  },
  love: {
    emotion: 'love',
    emoji: '😍',
    meaning: 'Love / Adoration',
    words: ['Love it!', 'Adore!', 'Beautiful!', 'Perfect!', 'Stunning!'],
    context: 'User loves something',
  },
  approval: {
    emotion: 'approval',
    emoji: '😊',
    meaning: 'Approval / Satisfaction',
    words: ['Good job!', 'Well done!', 'Nice!', 'Good!', 'Approved!'],
    context: 'User approves or is satisfied',
  },
  disgust: {
    emotion: 'disgust',
    emoji: '🤢',
    meaning: 'Disgust / Displeasure',
    words: ['Disgusting!', 'Gross!', 'Unpleasant!', 'Terrible!', 'Yuck!'],
    context: 'User finds something unpleasant',
  },
  respect: {
    emotion: 'respect',
    emoji: '🙏',
    meaning: 'Respect / Admiration',
    words: ['Impressive!', 'Respectable!', 'Admirable!', 'Great!', 'Well done!'],
    context: 'User shows respect or admiration',
  },
};

/**
 * Emotional intensity mappings for additional context
 */
export const EMOTION_INTENSITY_WORDS: Record<string, Record<string, string[]>> = {
  subtle: {
    positive: ['Good', 'Nice', 'Fine', 'Okay', 'Decent'],
    negative: ['Not ideal', 'Could be better', 'Meh', 'Alright', 'So-so'],
  },
  moderate: {
    positive: ['Great', 'Excellent', 'Very good', 'Amazing', 'Wonderful'],
    negative: ['Bad', 'Not good', 'Poor', 'Disappointing', 'Frustrating'],
  },
  strong: {
    positive: ['Incredible!', 'Outstanding!', 'Fantastic!', 'Brilliant!', 'Phenomenal!'],
    negative: ['Terrible!', 'Awful!', 'Horrible!', 'Disgusting!', 'Unacceptable!'],
  },
};

/**
 * Get a random feedback word for an emotion
 */
export function getRandomEmotionWord(emotionKey: string, intensity?: string): string | null {
  const mapping = EMOTION_MAPPINGS[emotionKey.toLowerCase()];
  if (!mapping) return null;
  
  if (intensity && EMOTION_INTENSITY_WORDS[intensity]) {
    // Use intensity-based words
    const isPositive = ['happy', 'laughing', 'playful', 'love', 'approval', 'respect', 'surprised'].includes(emotionKey.toLowerCase());
    const intenseWords = EMOTION_INTENSITY_WORDS[intensity][isPositive ? 'positive' : 'negative'] || [];
    if (intenseWords.length > 0) {
      return intenseWords[Math.floor(Math.random() * intenseWords.length)];
    }
  }
  
  // Use standard emotion words
  const randomIndex = Math.floor(Math.random() * mapping.words.length);
  return mapping.words[randomIndex];
}

/**
 * Get all words for an emotion
 */
export function getEmotionWords(emotionKey: string): string[] | null {
  const mapping = EMOTION_MAPPINGS[emotionKey.toLowerCase()];
  return mapping ? mapping.words : null;
}

/**
 * Get the meaning of an emotion
 */
export function getEmotionMeaning(emotionKey: string): string | null {
  const mapping = EMOTION_MAPPINGS[emotionKey.toLowerCase()];
  return mapping ? mapping.meaning : null;
}

/**
 * Get the emoji for an emotion
 */
export function getEmotionEmoji(emotionKey: string): string | null {
  const mapping = EMOTION_MAPPINGS[emotionKey.toLowerCase()];
  return mapping ? mapping.emoji : null;
}

/**
 * Get contextual description for an emotion
 */
export function getEmotionContext(emotionKey: string): string | null {
  const mapping = EMOTION_MAPPINGS[emotionKey.toLowerCase()];
  return mapping ? mapping.context : null;
}

/**
 * Format emotion label to friendly format
 * e.g., "laughing" -> "Laughing"
 */
export function formatEmotionLabel(label: string): string {
  return label.charAt(0).toUpperCase() + label.slice(1);
}

/**
 * Determine emotion sentiment (positive/negative/neutral)
 */
export function getEmotionSentiment(emotionKey: string): 'positive' | 'negative' | 'neutral' {
  const positiveEmotions = ['happy', 'laughing', 'playful', 'love', 'approval', 'respect', 'surprised'];
  const negativeEmotions = ['sad', 'angry', 'disgust'];
  
  const emotion = emotionKey.toLowerCase();
  if (positiveEmotions.includes(emotion)) return 'positive';
  if (negativeEmotions.includes(emotion)) return 'negative';
  return 'neutral';
}

/**
 * Get all available emotions
 */
export function getAllEmotions(): EmotionMapping[] {
  return Object.values(EMOTION_MAPPINGS);
}

/**
 * Search emotions by word
 */
export function searchEmotionsByWord(word: string): EmotionMapping[] {
  const lowerWord = word.toLowerCase();
  return Object.values(EMOTION_MAPPINGS).filter((mapping) =>
    mapping.words.some((w) => w.toLowerCase().includes(lowerWord))
  );
}

/**
 * Get suggested response based on emotion and user gesture
 */
export function getEmotionGestureResponse(emotion: string, gesture: string): string | null {
  const emotionKey = emotion.toLowerCase();
  const gestureKey = gesture.toLowerCase();
  
  // Some smart combinations
  const responses: Record<string, Record<string, string>> = {
    happy: {
      thumbs_up: 'Perfect! You are happy and approving!',
      clapping: 'Amazing! Your happiness shows!',
      peace_sign: 'Great vibes all around!',
    },
    sad: {
      thumbs_down: 'I understand your disappointment',
      facepalm: 'That\'s frustrating, I know',
    },
    angry: {
      raised_fist: 'Strong emotion detected!',
      thumbs_down: 'You clearly disapprove!',
    },
  };
  
  return responses[emotionKey]?.[gestureKey] || null;
}
