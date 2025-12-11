'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/cn';
import { useState } from 'react';

interface MoodOption {
  emoji: string;
  label: string;
  color: string;
  value: string;
}

const moods: MoodOption[] = [
  { emoji: '😊', label: 'Happy', color: '#FFD700', value: 'happy' },
  { emoji: '😢', label: 'Sad', color: '#4169E1', value: 'sad' },
  { emoji: '😠', label: 'Angry', color: '#DC143C', value: 'angry' },
  { emoji: '😰', label: 'Anxious', color: '#9370DB', value: 'anxious' },
  { emoji: '🤩', label: 'Excited', color: '#FF6347', value: 'excited' },
  { emoji: '😌', label: 'Calm', color: '#98FB98', value: 'calm' },
  { emoji: '😐', label: 'Neutral', color: '#D3D3D3', value: 'neutral' },
];

interface MoodSelector3DProps {
  onSelect: (mood: string) => void;
  selected?: string;
  className?: string;
}

export default function MoodSelector3D({ onSelect, selected, className }: MoodSelector3DProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <div className={cn('relative', className)}>
      {/* Title */}
      <motion.h3
        className="text-2xl font-bold text-center mb-8 neon-text"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        How are you feeling?
      </motion.h3>

      {/* Mood Grid */}
      <div className="grid grid-cols-4 gap-6 md:gap-8">
        {moods.map((mood, index) => {
          const isSelected = selected === mood.value;
          const isHovered = hoveredIndex === index;

          return (
            <motion.button
              key={mood.value}
              className={cn(
                'relative group',
                'w-full aspect-square',
                'rounded-3xl',
                'flex flex-col items-center justify-center gap-2',
                'glass-card hover-lift',
                'transition-all duration-300',
                isSelected && 'ring-4 ring-primary-500'
              )}
              style={{
                backgroundColor: isSelected || isHovered ? `${mood.color}20` : undefined,
              }}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                delay: index * 0.1,
                type: 'spring',
                stiffness: 260,
                damping: 20,
              }}
              whileHover={{
                scale: 1.1,
                rotateY: 10,
                z: 50,
              }}
              whileTap={{ scale: 0.9 }}
              onClick={() => onSelect(mood.value)}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {/* Emoji with 3D rotation */}
              <motion.div
                className="text-4xl md:text-5xl"
                animate={{
                  rotateY: isHovered ? 360 : 0,
                  scale: isHovered ? 1.2 : 1,
                }}
                transition={{ duration: 0.6 }}
              >
                {mood.emoji}
              </motion.div>

              {/* Label */}
              <motion.span
                className="text-sm md:text-base font-semibold text-gray-700"
                animate={{
                  scale: isHovered ? 1.1 : 1,
                }}
              >
                {mood.label}
              </motion.span>

              {/* Selection indicator */}
              <AnimatePresence>
                {isSelected && (
                  <motion.div
                    className="absolute -top-2 -right-2 w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                  >
                    <svg
                      className="w-5 h-5 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={3}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Glow effect on hover */}
              <AnimatePresence>
                {isHovered && (
                  <motion.div
                    className="absolute inset-0 rounded-3xl"
                    style={{
                      boxShadow: `0 0 30px ${mood.color}`,
                    }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.5 }}
                    exit={{ opacity: 0 }}
                  />
                )}
              </AnimatePresence>

              {/* Particle effect on hover */}
              {isHovered && (
                <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none">
                  {[...Array(8)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute w-2 h-2 rounded-full"
                      style={{
                        backgroundColor: mood.color,
                        left: '50%',
                        top: '50%',
                      }}
                      animate={{
                        x: [0, (Math.random() - 0.5) * 100],
                        y: [0, (Math.random() - 0.5) * 100],
                        opacity: [1, 0],
                        scale: [1, 0],
                      }}
                      transition={{
                        duration: 1,
                        repeat: Infinity,
                        delay: i * 0.1,
                      }}
                    />
                  ))}
                </div>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Selected mood display */}
      <AnimatePresence>
        {selected && (
          <motion.div
            className="mt-8 text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <div className="inline-flex items-center gap-3 px-6 py-3 glass-card rounded-full">
              <span className="text-2xl">
                {moods.find(m => m.value === selected)?.emoji}
              </span>
              <span className="text-lg font-semibold text-gray-700">
                You&apos;re feeling {moods.find(m => m.value === selected)?.label.toLowerCase()}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
