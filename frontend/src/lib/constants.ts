export const MOODS = [
  'happy',
  'sad',
  'angry',
  'anxious',
  'excited',
  'calm',
  'neutral',
] as const;

export const MOOD_LABELS: Record<string, string> = {
  happy: 'Happy',
  sad: 'Sad',
  angry: 'Angry',
  anxious: 'Anxious',
  excited: 'Excited',
  calm: 'Calm',
  neutral: 'Neutral',
};

export const MOOD_EMOJIS: Record<string, string> = {
  happy: '😊',
  sad: '😢',
  angry: '😠',
  anxious: '😰',
  excited: '🤩',
  calm: '😌',
  neutral: '😐',
};

export const APP_NAME = 'MoodNet';
export const APP_DESCRIPTION = 'Share your mood, connect with others';
