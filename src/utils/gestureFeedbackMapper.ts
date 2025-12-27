/**
 * Gesture Feedback Mapper
 * Maps hand gestures to feedback words and meanings
 */

export interface GestureMapping {
  gesture: string;
  emoji: string;
  meaning: string;
  words: string[];
}

export interface GestureCombo {
  gestures: string[];
  output: string;
}

/**
 * Single gesture mappings with meanings and associated words
 */
export const GESTURE_MAPPINGS: Record<string, GestureMapping> = {
  thumbs_up: {
    gesture: 'thumbs_up',
    emoji: '👍',
    meaning: 'Approval / Positive feedback',
    words: ['Good', 'Great', 'Excellent', 'Bravo', 'Perfect', 'Awesome', 'Amazing', 'Wonderful'],
  },
  thumbs_down: {
    gesture: 'thumbs_down',
    emoji: '👎',
    meaning: 'Disapproval / Negative feedback',
    words: ['Bad', 'Not good', 'Poor', 'Dislike', 'Terrible', 'Awful', 'Disappointing'],
  },
  peace_sign: {
    gesture: 'peace_sign',
    emoji: '✌️',
    meaning: 'Success / Positivity',
    words: ['Victory', 'Success', 'Peace', 'Win'],
  },
  ok_sign: {
    gesture: 'ok_sign',
    emoji: '👌',
    meaning: 'Everything is fine',
    words: ['OK', 'Perfect', 'Fine', 'Exactly'],
  },
  stop: {
    gesture: 'stop',
    emoji: '✋',
    meaning: 'Halt / Pause',
    words: ['Stop', 'Wait', 'Hold on', 'Pause'],
  },
  raised_hand: {
    gesture: 'raised_hand',
    emoji: '🤚',
    meaning: 'Attention / Question',
    words: ['I have a question', 'Excuse me', 'Me', 'Listen'],
  },
  pointing: {
    gesture: 'pointing',
    emoji: '👉',
    meaning: 'Direction / Selection',
    words: ['This', 'That', 'There', 'Look'],
  },
  call_me: {
    gesture: 'call_me',
    emoji: '🤙',
    meaning: 'Communication request',
    words: ['Call me', 'Contact me', 'Phone', 'Ring'],
  },
  fingers_crossed: {
    gesture: 'fingers_crossed',
    emoji: '🤞',
    meaning: 'Hope / Wish',
    words: ['Hope', 'Wish', 'Good luck', 'Fingers crossed'],
  },
  namaste: {
    gesture: 'namaste',
    emoji: '🙏',
    meaning: 'Respect / Gratitude',
    words: ['Thank you', 'Respect', 'Sorry', 'Please'],
  },
  fist_bump: {
    gesture: 'fist_bump',
    emoji: '👊',
    meaning: 'Agreement / Support',
    words: ['Nice', 'Cool', 'Well done', 'Agreed'],
  },
  raised_fist: {
    gesture: 'raised_fist',
    emoji: '✊',
    meaning: 'Strength / Determination',
    words: ['Strong', 'Power', 'Fight', 'Determined'],
  },
  handshake: {
    gesture: 'handshake',
    emoji: '🤝',
    meaning: 'Agreement / Deal',
    words: ['Deal', 'Agree', 'Welcome', 'Partnership'],
  },
  open_arms: {
    gesture: 'open_arms',
    emoji: '🤗',
    meaning: 'Affection / Comfort',
    words: ['Welcome', 'Care', 'Support', 'Love'],
  },
  facepalm: {
    gesture: 'facepalm',
    emoji: '🤦',
    meaning: 'Mistake / Disappointment',
    words: ['Oops', 'Mistake', 'Oh no', 'Why'],
  },
  shoulder_shrug: {
    gesture: 'shoulder_shrug',
    emoji: '🤷',
    meaning: 'Uncertainty',
    words: ["I don't know", 'Maybe', 'Not sure', 'Whatever'],
  },
  smile: {
    gesture: 'smile',
    emoji: '😄',
    meaning: 'Happiness',
    words: ['Happy', 'Glad', 'Enjoy', 'Nice'],
  },
  cry: {
    gesture: 'cry',
    emoji: '😢',
    meaning: 'Sadness',
    words: ['Sad', 'Upset', 'Hurt', 'Cry'],
  },
  angry: {
    gesture: 'angry',
    emoji: '😠',
    meaning: 'Anger',
    words: ['Angry', 'Mad', 'Annoyed', 'Frustrated'],
  },
  surprise: {
    gesture: 'surprise',
    emoji: '😮',
    meaning: 'Shock',
    words: ['Wow', 'Oh', 'Surprised', 'Unexpected'],
  },
  calm: {
    gesture: 'calm',
    emoji: '😌',
    meaning: 'Peace / Relaxation',
    words: ['Calm', 'Relax', 'Peaceful', 'Fine'],
  },
  thinking: {
    gesture: 'thinking',
    emoji: '🤔',
    meaning: 'Thought / Consideration',
    words: ['Thinking', 'Maybe', 'Considering', 'Idea'],
  },
  clapping: {
    gesture: 'clapping',
    emoji: '👏',
    meaning: 'Appreciation',
    words: ['Well done', 'Excellent', 'Nice job', 'Amazing'],
  },
  hands_up: {
    gesture: 'hands_up',
    emoji: '🙌',
    meaning: 'Celebration',
    words: ['Yay', 'Awesome', 'Great', 'Celebrate'],
  },
  writing: {
    gesture: 'writing',
    emoji: '✍️',
    meaning: 'Note / Feedback',
    words: ['Feedback', 'Review', 'Comment', 'Write'],
  },
  eyes_open: {
    gesture: 'eyes_open',
    emoji: '👀',
    meaning: 'Attention',
    words: ['Look', 'Watch', 'Focus', 'See'],
  },
  crossed_arms: {
    gesture: 'crossed_arms',
    emoji: '❌',
    meaning: 'Rejection',
    words: ['No', 'Reject', 'Not allowed', 'Denied'],
  },
  nod_yes: {
    gesture: 'nod_yes',
    emoji: '✅',
    meaning: 'Yes / Agreement',
    words: ['Yes', 'Agree', 'Correct', 'Okay'],
  },
  head_shake_no: {
    gesture: 'head_shake_no',
    emoji: '❎',
    meaning: 'No / Disagree',
    words: ['No', 'Disagree', 'Wrong', 'Not correct'],
  },
};

/**
 * Gesture combo mappings for combined gestures
 */
export const GESTURE_COMBOS: GestureCombo[] = [
  {
    gestures: ['thumbs_up', 'smile'],
    output: 'Excellent work',
  },
  {
    gestures: ['thumbs_down', 'cry'],
    output: 'Needs improvement',
  },
  {
    gestures: ['stop', 'thinking'],
    output: 'Wait, thinking',
  },
  {
    gestures: ['clapping', 'hands_up'],
    output: 'Outstanding performance',
  },
  {
    gestures: ['shoulder_shrug', 'calm'],
    output: 'Unclear / Neutral feedback',
  },
];

/**
 * Get a random word from a gesture's associated words
 */
export function getRandomFeedbackWord(gestureKey: string): string | null {
  const mapping = GESTURE_MAPPINGS[gestureKey];
  if (!mapping) return null;
  const randomIndex = Math.floor(Math.random() * mapping.words.length);
  return mapping.words[randomIndex];
}

/**
 * Get all words for a gesture
 */
export function getFeedbackWords(gestureKey: string): string[] | null {
  const mapping = GESTURE_MAPPINGS[gestureKey];
  return mapping ? mapping.words : null;
}

/**
 * Get the meaning of a gesture
 */
export function getGestureMeaning(gestureKey: string): string | null {
  const mapping = GESTURE_MAPPINGS[gestureKey];
  return mapping ? mapping.meaning : null;
}

/**
 * Get the emoji for a gesture
 */
export function getGestureEmoji(gestureKey: string): string | null {
  const mapping = GESTURE_MAPPINGS[gestureKey];
  return mapping ? mapping.emoji : null;
}

/**
 * Check if a gesture sequence matches any combo
 */
export function checkGestureCombo(recentGestures: string[]): string | null {
  for (const combo of GESTURE_COMBOS) {
    // Check if recent gestures contain the combo (order-independent for now)
    const hasAllGestures = combo.gestures.every((g) =>
      recentGestures.includes(g)
    );
    if (hasAllGestures) {
      return combo.output;
    }
  }
  return null;
}

/**
 * Convert gesture label to friendly format
 * e.g., "thumbs_up" -> "Thumbs Up"
 */
export function formatGestureLabel(label: string): string {
  return label
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Get all available gestures
 */
export function getAllGestures(): GestureMapping[] {
  return Object.values(GESTURE_MAPPINGS);
}

/**
 * Search gestures by word
 */
export function searchGesturesByWord(word: string): GestureMapping[] {
  const lowerWord = word.toLowerCase();
  return Object.values(GESTURE_MAPPINGS).filter((mapping) =>
    mapping.words.some((w) => w.toLowerCase().includes(lowerWord))
  );
}
