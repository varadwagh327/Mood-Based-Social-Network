'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type MoodType = 'happy' | 'sad' | 'excited' | 'angry' | 'neutral';

interface MoodThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  gradient: string;
  shadow: string;
}

interface MoodTheme {
  mood: MoodType;
  displayName: string;
  emoji: string;
  colors: MoodThemeColors;
  animations: {
    speed: number;
    easing: string;
  };
  borderRadius: string;
}

interface MoodContextType {
  currentMood: MoodType;
  setCurrentMood: (mood: MoodType) => void;
  theme: MoodTheme;
  isTransitioning: boolean;
}

const MoodContext = createContext<MoodContextType | undefined>(undefined);

// Mood theme configurations
const MOOD_THEMES: Record<MoodType, MoodTheme> = {
  happy: {
    mood: 'happy',
    displayName: 'Happy',
    emoji: '😀',
    colors: {
      primary: '#FFD700',
      secondary: '#FFA500',
      accent: '#FF8C00',
      background: '#FFFBF0',
      surface: '#FFF9E6',
      text: '#5C4D00',
      textSecondary: '#8B7500',
      border: '#FFE87C',
      gradient: 'linear-gradient(135deg, #FFD700, #FFA500, #FF8C00)',
      shadow: 'rgba(255, 215, 0, 0.3)'
    },
    animations: {
      speed: 300,
      easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)'
    },
    borderRadius: '16px'
  },
  sad: {
    mood: 'sad',
    displayName: 'Sad',
    emoji: '😢',
    colors: {
      primary: '#4A90E2',
      secondary: '#89CFF0',
      accent: '#5DADE2',
      background: '#F0F8FF',
      surface: '#E6F3FF',
      text: '#1E3A5F',
      textSecondary: '#4A6B8A',
      border: '#B8D8F0',
      gradient: 'linear-gradient(135deg, #4A90E2, #89CFF0)',
      shadow: 'rgba(74, 144, 226, 0.2)'
    },
    animations: {
      speed: 500,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
    },
    borderRadius: '12px'
  },
  excited: {
    mood: 'excited',
    displayName: 'Excited',
    emoji: '🤩',
    colors: {
      primary: '#FF1493',
      secondary: '#FF6347',
      accent: '#FFD700',
      background: '#FFF0F5',
      surface: '#FFE4F0',
      text: '#8B0045',
      textSecondary: '#C71585',
      border: '#FFB6D9',
      gradient: 'linear-gradient(135deg, #FF1493, #FF6347, #FFD700)',
      shadow: 'rgba(255, 20, 147, 0.4)'
    },
    animations: {
      speed: 200,
      easing: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)'
    },
    borderRadius: '20px'
  },
  angry: {
    mood: 'angry',
    displayName: 'Angry',
    emoji: '😡',
    colors: {
      primary: '#DC143C',
      secondary: '#8B0000',
      accent: '#FF4500',
      background: '#FFF5F5',
      surface: '#FFE4E4',
      text: '#5C0000',
      textSecondary: '#8B0000',
      border: '#FFB4B4',
      gradient: 'linear-gradient(135deg, #DC143C, #8B0000)',
      shadow: 'rgba(220, 20, 60, 0.3)'
    },
    animations: {
      speed: 250,
      easing: 'cubic-bezier(0.6, -0.28, 0.735, 0.045)'
    },
    borderRadius: '8px'
  },
  neutral: {
    mood: 'neutral',
    displayName: 'Neutral',
    emoji: '😐',
    colors: {
      primary: '#708090',
      secondary: '#A9A9A9',
      accent: '#778899',
      background: '#F8F9FA',
      surface: '#FFFFFF',
      text: '#2C3E50',
      textSecondary: '#5D6D7E',
      border: '#D5DBDB',
      gradient: 'linear-gradient(135deg, #708090, #A9A9A9)',
      shadow: 'rgba(112, 128, 144, 0.15)'
    },
    animations: {
      speed: 300,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
    },
    borderRadius: '12px'
  }
};

interface MoodProviderProps {
  children: ReactNode;
}

export function MoodProvider({ children }: MoodProviderProps) {
  const [currentMood, setCurrentMoodState] = useState<MoodType>('neutral');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [theme, setTheme] = useState<MoodTheme>(MOOD_THEMES.neutral);

  // Apply theme to CSS variables
  const applyTheme = (mood: MoodType) => {
    const newTheme = MOOD_THEMES[mood];
    const root = document.documentElement;

    // Set CSS custom properties
    root.style.setProperty('--mood-primary', newTheme.colors.primary);
    root.style.setProperty('--mood-secondary', newTheme.colors.secondary);
    root.style.setProperty('--mood-accent', newTheme.colors.accent);
    root.style.setProperty('--mood-background', newTheme.colors.background);
    root.style.setProperty('--mood-surface', newTheme.colors.surface);
    root.style.setProperty('--mood-text', newTheme.colors.text);
    root.style.setProperty('--mood-text-secondary', newTheme.colors.textSecondary);
    root.style.setProperty('--mood-border', newTheme.colors.border);
    root.style.setProperty('--mood-gradient', newTheme.colors.gradient);
    root.style.setProperty('--mood-shadow', newTheme.colors.shadow);
    root.style.setProperty('--mood-border-radius', newTheme.borderRadius);
    root.style.setProperty('--mood-animation-speed', `${newTheme.animations.speed}ms`);
    root.style.setProperty('--mood-animation-easing', newTheme.animations.easing);

    // Update body background
    document.body.style.background = newTheme.colors.background;
    document.body.style.transition = `background ${newTheme.animations.speed}ms ${newTheme.animations.easing}`;

    setTheme(newTheme);
  };

  // Handle mood change with transition
  const setCurrentMood = (mood: MoodType) => {
    if (mood === currentMood) return;

    setIsTransitioning(true);
    setCurrentMoodState(mood);
    applyTheme(mood);

    // Store in localStorage
    localStorage.setItem('userMood', mood);

    // End transition after animation completes
    setTimeout(() => {
      setIsTransitioning(false);
    }, MOOD_THEMES[mood].animations.speed);
  };

  // Load mood from localStorage on mount
  useEffect(() => {
    const savedMood = localStorage.getItem('userMood') as MoodType;
    if (savedMood && MOOD_THEMES[savedMood]) {
      setCurrentMoodState(savedMood);
      applyTheme(savedMood);
    } else {
      applyTheme('neutral');
    }
  }, []);

  const value: MoodContextType = {
    currentMood,
    setCurrentMood,
    theme,
    isTransitioning
  };

  return <MoodContext.Provider value={value}>{children}</MoodContext.Provider>;
}

export function useMood() {
  const context = useContext(MoodContext);
  if (context === undefined) {
    throw new Error('useMood must be used within a MoodProvider');
  }
  return context;
}

// Hook to get theme colors
export function useMoodTheme() {
  const { theme } = useMood();
  return theme;
}

// Hook to get current mood
export function useCurrentMood() {
  const { currentMood, setCurrentMood } = useMood();
  return { currentMood, setCurrentMood };
}

// Hook to check if transitioning
export function useMoodTransition() {
  const { isTransitioning } = useMood();
  return isTransitioning;
}

// Utility function to get mood theme without hook
export function getMoodTheme(mood: MoodType): MoodTheme {
  return MOOD_THEMES[mood];
}

// Export types
export type { MoodTheme, MoodThemeColors };
