/**
 * Mood Theme Configuration System
 */

export type MoodType = 'happy' | 'sad' | 'excited' | 'angry' | 'neutral';

export interface MoodColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  gradient: {
    start: string;
    middle?: string;
    end: string;
    direction: string;
  };
  shadow: string;
}

export interface MoodFonts {
  heading: {
    family: string;
    weight: string;
    letterSpacing: string;
  };
  body: {
    family: string;
    weight: string;
    lineHeight: string;
  };
  size: {
    scale: number;
    baseSize: string;
  };
}

export interface MoodAnimations {
  speed: number;
  easing: string;
  intensity: 'subtle' | 'moderate' | 'vibrant';
  effects: {
    hover: string;
    focus: string;
    transition: string;
  };
}

export interface MoodSounds {
  notification: string;
  interaction: string;
  success: string;
  error: string;
  backgroundMusic?: string;
}

export interface MoodUIBehavior {
  borderRadius: string;
  spacing: number;
  iconStyle: 'outlined' | 'filled' | 'rounded';
  shadowIntensity: 'light' | 'medium' | 'heavy';
  particleEffect: boolean;
  iconSize: string; // ⭐ NEW — added for controlling icon size
}

export interface MoodContentSuggestions {
  quotes: string[];
  activities: string[];
  tips: string[];
}

export interface MoodTheme {
  mood: MoodType;
  displayName: string;
  emoji: string;
  description: string;
  colors: MoodColors;
  fonts: MoodFonts;
  animations: MoodAnimations;
  sounds: MoodSounds;
  uiBehavior: MoodUIBehavior;
  contentSuggestions: MoodContentSuggestions;
}

// ============================================================================
// MOOD THEMES
// ============================================================================

export const MOOD_THEMES: Record<MoodType, MoodTheme> = {
  happy: {
    mood: 'happy',
    displayName: 'Happy',
    emoji: '😀',
    description: 'Bright, cheerful, and optimistic',

    colors: {
      primary: '#FFD700',
      secondary: '#FFA500',
      accent: '#FF8C00',
      background: '#FFFBF0',
      surface: '#FFF9E6',
      text: '#5C4D00',
      textSecondary: '#8B7500',
      border: '#FFE87C',
      gradient: {
        start: '#FFD700',
        middle: '#FFA500',
        end: '#FF8C00',
        direction: '135deg',
      },
      shadow: 'rgba(255, 215, 0, 0.3)',
    },

    fonts: {
      heading: {
        family: '"Poppins", "Quicksand", sans-serif',
        weight: '700',
        letterSpacing: '-0.02em',
      },
      body: {
        family: '"Inter", "Nunito", sans-serif',
        weight: '400',
        lineHeight: '1.6',
      },
      size: {
        scale: 1.05,
        baseSize: '16px',
      },
    },

    animations: {
      speed: 300,
      easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      intensity: 'vibrant',
      effects: {
        hover: 'scale(1.05) translateY(-2px)',
        focus: 'ring-4 ring-yellow-300',
        transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
    },

    sounds: {
      notification: '/sounds/happy-notification.mp3',
      interaction: '/sounds/happy-click.mp3',
      success: '/sounds/happy-success.mp3',
      error: '/sounds/gentle-error.mp3',
      backgroundMusic: '/sounds/happy-ambient.mp3',
    },

    uiBehavior: {
      borderRadius: '16px',
      spacing: 1.2,
      iconStyle: 'rounded',
      shadowIntensity: 'medium',
      particleEffect: true,
      iconSize: '16px', // ⭐ small icon
    },

    contentSuggestions: {
      quotes: [
        'Happiness is not by chance, but by choice. ✨',
        'Choose to shine today! 🌟',
        'Your smile is your superpower! 😊',
        'Every moment is a fresh beginning. 🌅',
      ],
      activities: [
        'Share a happy memory',
        'Post about something that made you smile',
        'Send encouragement to a friend',
        'Create a gratitude list',
      ],
      tips: ['Express gratitude daily', 'Spread positivity', 'Celebrate wins', 'Share your joy'],
    },
  },

  // SAD THEME
  sad: {
    mood: 'sad',
    displayName: 'Sad',
    emoji: '😢',
    description: 'Calm, reflective, and supportive',

    colors: {
      primary: '#4A90E2',
      secondary: '#89CFF0',
      accent: '#5DADE2',
      background: '#F0F8FF',
      surface: '#E6F3FF',
      text: '#1E3A5F',
      textSecondary: '#4A6B8A',
      border: '#B8D8F0',
      gradient: {
        start: '#4A90E2',
        end: '#89CFF0',
        direction: '135deg',
      },
      shadow: 'rgba(74, 144, 226, 0.2)',
    },

    fonts: {
      heading: {
        family: '"Merriweather", "Lora", serif',
        weight: '600',
        letterSpacing: '-0.01em',
      },
      body: {
        family: '"Source Sans Pro", "Open Sans", sans-serif',
        weight: '400',
        lineHeight: '1.8',
      },
      size: {
        scale: 1.0,
        baseSize: '16px',
      },
    },

    animations: {
      speed: 500,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      intensity: 'subtle',
      effects: {
        hover: 'scale(1.02) translateY(-1px)',
        focus: 'ring-3 ring-blue-300',
        transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
      },
    },

    sounds: {
      notification: '/sounds/soft-notification.mp3',
      interaction: '/sounds/calm-click.mp3',
      success: '/sounds/gentle-success.mp3',
      error: '/sounds/soft-error.mp3',
      backgroundMusic: '/sounds/calm-rain.mp3',
    },

    uiBehavior: {
      borderRadius: '12px',
      spacing: 1.0,
      iconStyle: 'outlined',
      shadowIntensity: 'light',
      particleEffect: false,
      iconSize: '16px',
    },

    contentSuggestions: {
      quotes: [
        "It's okay to not be okay. 💙",
        'This too shall pass. 🌈',
        'You are stronger than you think.',
        'Be kind to yourself today.',
      ],
      activities: ['Write feelings', 'Listen to calm music', 'Talk to a friend', 'Practice self-care'],
      tips: ['Express emotions', 'Seek support', 'Stay mindful', 'Feelings are temporary'],
    },
  },

  // EXCITED THEME
  excited: {
    mood: 'excited',
    displayName: 'Excited',
    emoji: '🤩',
    description: 'Vibrant, energetic, and dynamic',

    colors: {
      primary: '#FF1493',
      secondary: '#FF6347',
      accent: '#FFD700',
      background: '#FFF0F5',
      surface: '#FFE4F0',
      text: '#8B0045',
      textSecondary: '#C71585',
      border: '#FFB6D9',
      gradient: {
        start: '#FF1493',
        middle: '#FF6347',
        end: '#FFD700',
        direction: '135deg',
      },
      shadow: 'rgba(255, 20, 147, 0.4)',
    },

    fonts: {
      heading: {
        family: '"Montserrat", "Raleway", sans-serif',
        weight: '800',
        letterSpacing: '0.02em',
      },
      body: {
        family: '"Roboto", "Helvetica", sans-serif',
        weight: '500',
        lineHeight: '1.6',
      },
      size: {
        scale: 1.1,
        baseSize: '17px',
      },
    },

    animations: {
      speed: 200,
      easing: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
      intensity: 'vibrant',
      effects: {
        hover: 'scale(1.1) rotate(2deg)',
        focus: 'ring-4 ring-pink-400',
        transition: 'all 0.2s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
      },
    },

    sounds: {
      notification: '/sounds/excited-notification.mp3',
      interaction: '/sounds/energetic-click.mp3',
      success: '/sounds/celebration-success.mp3',
      error: '/sounds/gentle-error.mp3',
      backgroundMusic: '/sounds/upbeat-music.mp3',
    },

    uiBehavior: {
      borderRadius: '20px',
      spacing: 1.3,
      iconStyle: 'filled',
      shadowIntensity: 'heavy',
      particleEffect: true,
      iconSize: '16px',
    },

    contentSuggestions: {
      quotes: ['Today is your day to shine!', 'Energy is contagious!', 'Make it happen!', 'Dream big!'],
      activities: ['Share excitement', 'Start something new', 'Inspire others', 'Celebrate wins'],
      tips: ['Use energy positively', 'Set goals', 'Take action', 'Share enthusiasm'],
    },
  },

  // ANGRY THEME
  angry: {
    mood: 'angry',
    displayName: 'Angry',
    emoji: '😡',
    description: 'Strong, intense, but controlled',

    colors: {
      primary: '#DC143C',
      secondary: '#8B0000',
      accent: '#FF4500',
      background: '#FFF5F5',
      surface: '#FFE4E4',
      text: '#5C0000',
      textSecondary: '#8B0000',
      border: '#FFB4B4',
      gradient: {
        start: '#DC143C',
        end: '#8B0000',
        direction: '135deg',
      },
      shadow: 'rgba(220, 20, 60, 0.3)',
    },

    fonts: {
      heading: {
        family: '"Bebas Neue", "Impact", sans-serif',
        weight: '700',
        letterSpacing: '0.05em',
      },
      body: {
        family: '"Arial", "Helvetica", sans-serif',
        weight: '500',
        lineHeight: '1.5',
      },
      size: {
        scale: 1.0,
        baseSize: '16px',
      },
    },

    animations: {
      speed: 250,
      easing: 'cubic-bezier(0.6, -0.28, 0.735, 0.045)',
      intensity: 'moderate',
      effects: {
        hover: 'scale(1.03)',
        focus: 'ring-3 ring-red-400',
        transition: 'all 0.25s cubic-bezier(0.6, -0.28, 0.735, 0.045)',
      },
    },

    sounds: {
      notification: '/sounds/alert-notification.mp3',
      interaction: '/sounds/firm-click.mp3',
      success: '/sounds/strong-success.mp3',
      error: '/sounds/error-sound.mp3',
      backgroundMusic: '/sounds/intense-ambient.mp3',
    },

    uiBehavior: {
      borderRadius: '8px',
      spacing: 1.0,
      iconStyle: 'filled',
      shadowIntensity: 'medium',
      particleEffect: false,
      iconSize: '16px',
    },

    contentSuggestions: {
      quotes: [
        'Take a deep breath.',
        'Transform anger into motivation.',
        'This feeling is temporary.',
        'Choose peace.',
      ],
      activities: ['Breathing exercise', 'Write frustration', 'Workout', 'Talk to someone'],
      tips: ['Pause before reacting', 'Identify causes', 'Stress relief', 'Stay calm'],
    },
  },

  // NEUTRAL THEME
  neutral: {
    mood: 'neutral',
    displayName: 'Neutral',
    emoji: '😐',
    description: 'Balanced, clear, and focused',

    colors: {
      primary: '#708090',
      secondary: '#A9A9A9',
      accent: '#778899',
      background: '#F8F9FA',
      surface: '#FFFFFF',
      text: '#2C3E50',
      textSecondary: '#5D6D7E',
      border: '#D5DBDB',
      gradient: {
        start: '#708090',
        end: '#A9A9A9',
        direction: '135deg',
      },
      shadow: 'rgba(112, 128, 144, 0.15)',
    },

    fonts: {
      heading: {
        family: '"Inter", "Segoe UI", sans-serif',
        weight: '600',
        letterSpacing: '-0.01em',
      },
      body: {
        family: '"Inter", "Segoe UI", sans-serif',
        weight: '400',
        lineHeight: '1.6',
      },
      size: {
        scale: 1.0,
        baseSize: '16px',
      },
    },

    animations: {
      speed: 300,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      intensity: 'subtle',
      effects: {
        hover: 'scale(1.02)',
        focus: 'ring-2 ring-gray-300',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      },
    },

    sounds: {
      notification: '/sounds/neutral-notification.mp3',
      interaction: '/sounds/simple-click.mp3',
      success: '/sounds/simple-success.mp3',
      error: '/sounds/simple-error.mp3',
    },

    uiBehavior: {
      borderRadius: '12px',
      spacing: 1.0,
      iconStyle: 'outlined',
      shadowIntensity: 'light',
      particleEffect: false,
      iconSize: '16px',
    },

    contentSuggestions: {
      quotes: ['Balance is key.', 'Stay curious.', 'Find rhythm.', 'Clarity with calm.'],
      activities: ['Explore interests', 'Organize thoughts', 'Learn new skill', 'Plan goals'],
      tips: ['Maintain balance', 'Focus on important things', 'Stay present', 'Be mindful'],
    },
  },
};

// ============================================================================
// Helper Functions
// ============================================================================

export function getMoodTheme(mood: MoodType): MoodTheme {
  return MOOD_THEMES[mood];
}

export function getAllMoods(): MoodType[] {
  return Object.keys(MOOD_THEMES) as MoodType[];
}

export function getMoodCSSVariables(mood: MoodType): Record<string, string> {
  const theme = getMoodTheme(mood);

  return {
    '--mood-primary': theme.colors.primary,
    '--mood-secondary': theme.colors.secondary,
    '--mood-accent': theme.colors.accent,
    '--mood-background': theme.colors.background,
    '--mood-surface': theme.colors.surface,
    '--mood-text': theme.colors.text,
    '--mood-text-secondary': theme.colors.textSecondary,
    '--mood-border': theme.colors.border,
    '--mood-shadow': theme.colors.shadow,
    '--mood-gradient': `linear-gradient(${theme.colors.gradient.direction}, ${theme.colors.gradient.start}, ${theme.colors.gradient.middle || ''} ${theme.colors.gradient.end})`,
    '--mood-font-heading': theme.fonts.heading.family,
    '--mood-font-body': theme.fonts.body.family,
    '--mood-border-radius': theme.uiBehavior.borderRadius,
    '--mood-animation-speed': `${theme.animations.speed}ms`,
    '--mood-animation-easing': theme.animations.easing,
    '--mood-icon-size': theme.uiBehavior.iconSize, // ⭐ NEW
  };
}

export function getRandomQuote(mood: MoodType): string {
  const quotes = MOOD_THEMES[mood].contentSuggestions.quotes;
  return quotes[Math.floor(Math.random() * quotes.length)];
}

export function getRandomActivity(mood: MoodType): string {
  const activities = MOOD_THEMES[mood].contentSuggestions.activities;
  return activities[Math.floor(Math.random() * activities.length)];
}

export function hasParticleEffect(mood: MoodType): boolean {
  return MOOD_THEMES[mood].uiBehavior.particleEffect;
}

export function getMoodCompatibility(mood1: MoodType, mood2: MoodType): number {
  const compatibility: Record<MoodType, Record<MoodType, number>> = {
    happy: { happy: 1.0, excited: 0.9, neutral: 0.6, sad: 0.3, angry: 0.2 },
    excited: { excited: 1.0, happy: 0.9, neutral: 0.5, sad: 0.2, angry: 0.3 },
    neutral: { neutral: 1.0, happy: 0.6, excited: 0.5, sad: 0.5, angry: 0.4 },
    sad: { sad: 1.0, neutral: 0.5, happy: 0.3, excited: 0.2, angry: 0.4 },
    angry: { angry: 1.0, neutral: 0.4, sad: 0.4, happy: 0.2, excited: 0.3 },
  };

  return compatibility[mood1][mood2];
}

export default MOOD_THEMES;
