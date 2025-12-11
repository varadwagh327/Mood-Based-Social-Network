'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';
import { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover3d?: boolean;
  variant?: 'default' | 'dark' | 'panel';
}

export function GlassCard({ 
  children, 
  className = '',
  hover3d = true,
  variant = 'default'
}: GlassCardProps) {
  const variants = {
    default: 'glass-card',
    dark: 'glass-card-dark',
    panel: 'glass-panel'
  };

  return (
    <motion.div
      className={cn(
        variants[variant],
        'rounded-xl',
        hover3d && 'card-3d',
        className
      )}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      whileHover={hover3d ? {
        scale: 1.02,
        rotateX: 2,
        transition: { duration: 0.3 }
      } : undefined}
    >
      {children}
    </motion.div>
  );
}

export default GlassCard;
