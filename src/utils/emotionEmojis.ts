/**
 * Emotion to Emoji & Emoticon Mapping
 * Maps detected emotions to their corresponding emojis and emoticons
 */

export const emotionMap: Record<string, { emoji: string; emoticons: string[]; category: string }> = {
  happy: {
    emoji: '🙂',
    emoticons: [':)', ':-)', ':D', ':-D', '^^', '^_^'],
    category: 'Happy / Smiling',
  },
  laughing: {
    emoji: '😂',
    emoticons: ['xD', 'XD', ':P', ':-P', ':p', ';-)'],
    category: 'Laughing / Fun',
  },
  playful: {
    emoji: '😉',
    emoticons: [';)', ';-)', ':*', ':-*'],
    category: 'Wink / Playful',
  },
  sad: {
    emoji: '😢',
    emoticons: [':(', ':-(', ":'("],
    category: 'Sad / Crying',
  },
  angry: {
    emoji: '😡',
    emoticons: ['>:(', ':-/', ':/'],
    category: 'Angry / Annoyed',
  },
  surprise: {
    emoji: '😲',
    emoticons: [':O', ':-O', ':0'],
    category: 'Shock / Surprise',
  },
  disgust: {
    emoji: '🤢',
    emoticons: ['://', '>:/'],
    category: 'Disgust',
  },
  love: {
    emoji: '❤️',
    emoticons: ['<3', '</3'],
    category: 'Love / Affection',
  },
  approval: {
    emoji: '👍',
    emoticons: [],
    category: 'Approval / Disapproval',
  },
  neutral: {
    emoji: '😐',
    emoticons: [':|', ':-|', ':\\', ':-\\'],
    category: 'Neutral / Confused',
  },
  unknown: {
    emoji: '❓',
    emoticons: [],
    category: 'Unknown',
  },
};

/**
 * Get emoji for an emotion
 */
export function getEmotionEmoji(emotion: string): string {
  const normalized = emotion.toLowerCase();
  return emotionMap[normalized]?.emoji || '❓';
}

/**
 * Get all emotion options with emojis
 */
export function getAllEmotions(): Array<{ emotion: string; emoji: string; category: string }> {
  return Object.entries(emotionMap).map(([emotion, data]) => ({
    emotion,
    emoji: data.emoji,
    category: data.category,
  }));
}

/**
 * Format emotion with emoji
 */
export function formatEmotionWithEmoji(emotion: string): string {
  const emoji = getEmotionEmoji(emotion);
  return `${emoji} ${emotion.toUpperCase()}`;
}
