'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { MoodType } from '@/services/post.service';
import { 
  Smile, 
  Frown, 
  Angry, 
  Zap, 
  Heart, 
  Cloud,
  Meh 
} from 'lucide-react';
import { cn } from '@/lib/cn';

interface MoodSelectorProps {
  selectedMood: MoodType | null;
  onSelectMood: (mood: MoodType) => void;
}

const moods = [
  { 
    type: 'happy' as MoodType,
    label: 'Happy',
    icon: Smile,
    color: '#F59E0B',
    bgGradient: 'from-yellow-400 to-orange-500',
    shadowColor: 'rgba(245, 158, 11, 0.5)'
  },
  { 
    type: 'sad' as MoodType,
    label: 'Sad',
    icon: Frown,
    color: '#3B82F6',
    bgGradient: 'from-blue-400 to-blue-600',
    shadowColor: 'rgba(59, 130, 246, 0.5)'
  },
  { 
    type: 'angry' as MoodType,
    label: 'Angry',
    icon: Angry,
    color: '#EF4444',
    bgGradient: 'from-red-400 to-red-600',
    shadowColor: 'rgba(239, 68, 68, 0.5)'
  },
  { 
    type: 'anxious' as MoodType,
    label: 'Anxious',
    icon: Zap,
    color: '#A855F7',
    bgGradient: 'from-purple-400 to-purple-600',
    shadowColor: 'rgba(168, 85, 247, 0.5)'
  },
  { 
    type: 'excited' as MoodType,
    label: 'Excited',
    icon: Heart,
    color: '#EC4899',
    bgGradient: 'from-pink-400 to-pink-600',
    shadowColor: 'rgba(236, 72, 153, 0.5)'
  },
  { 
    type: 'calm' as MoodType,
    label: 'Calm',
    icon: Cloud,
    color: '#10B981',
    bgGradient: 'from-green-400 to-emerald-600',
    shadowColor: 'rgba(16, 185, 129, 0.5)'
  },
  { 
    type: 'neutral' as MoodType,
    label: 'Neutral',
    icon: Meh,
    color: '#6B7280',
    bgGradient: 'from-gray-400 to-gray-600',
    shadowColor: 'rgba(107, 114, 128, 0.5)'
  },
];

export function MoodSelector({ selectedMood, onSelectMood }: MoodSelectorProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-6">
      {moods.map((mood, index) => {
        const Icon = mood.icon;
        const isSelected = selectedMood === mood.type;

        return (
          <motion.button
            key={mood.type}
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: index * 0.05, type: 'spring', stiffness: 260, damping: 20 }}
            whileHover={{ scale: 1.05, y: -4 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onSelectMood(mood.type)}
            className={cn(
              'relative flex flex-col items-center justify-center',
              'min-h-[320px] sm:min-h-[360px] md:min-h-[400px] lg:min-h-[440px]',
              'p-8 rounded-3xl',
              'transition-all duration-300 group',
              'backdrop-blur-xl border-2',
              'hover:shadow-2xl transform-gpu',
              isSelected
                ? `bg-gradient-to-br ${mood.bgGradient} border-white/50 shadow-2xl`
                : 'bg-white border-gray-200 hover:bg-white hover:border-gray-300'
            )}
            style={{
              boxShadow: isSelected ? `0 20px 60px ${mood.shadowColor}` : '0 2px 8px rgba(0,0,0,0.08)',
            }}
          >
            {/* Glow animation */}
            {isSelected && (
              <motion.div
                className="absolute inset-0 rounded-3xl"
                style={{
                  background: `radial-gradient(circle at center, ${mood.shadowColor}, transparent 70%)`
                }}
                animate={{ opacity: [0.4, 0.7, 0.4], scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            )}

            {/* Icon */}
            <motion.div
              animate={
                isSelected
                  ? { rotate: [0, 4, -4, 4, 0], scale: [1, 1.1, 1, 1.1, 1] }
                  : {}
              }
              transition={{ duration: 0.6 }}
              className="relative z-10 mb-3"
            >
              <Icon
                size={180}  // 🔥 BIG ICON
                color={isSelected ? '#ffffff' : mood.color}
                strokeWidth={1.4}
                style={{
                  filter: isSelected
                    ? 'drop-shadow(0 12px 32px rgba(0,0,0,0.4))'
                    : 'drop-shadow(0 6px 18px rgba(0,0,0,0.15))',
                }}
              />
            </motion.div>

            {/* Label */}
            <span
              className={cn(
                'text-xl sm:text-2xl md:text-3xl font-bold relative z-10 tracking-tight',
                isSelected ? 'text-white' : 'text-gray-900'
              )}
              style={{ textShadow: isSelected ? '0 2px 8px rgba(0,0,0,0.35)' : 'none' }}
            >
              {mood.label}
            </span>

            {/* Selected badge */}
            {isSelected && (
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                className="absolute -top-2 -right-2 w-8 h-8 bg-white rounded-full shadow-xl flex items-center justify-center z-20"
              >
                <div className="w-4 h-4 rounded-full bg-gradient-to-br from-green-400 to-emerald-600" />
              </motion.div>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}

/* Utility Helpers */
export function getMoodIcon(mood: MoodType) {
  return moods.find(m => m.type === mood)?.icon || Meh;
}

export function getMoodColor(mood: MoodType) {
  return moods.find(m => m.type === mood)?.color || '#6B7280';
}

export function getMoodBgColor(mood: MoodType) {
  return moods.find(m => m.type === mood)?.bgGradient || 'from-gray-400 to-gray-600';
}
