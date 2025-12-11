'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';

interface LoadingSkeletonProps {
  variant?: 'card' | 'text' | 'circle' | 'button';
  count?: number;
  className?: string;
}

export default function LoadingSkeleton({ 
  variant = 'card', 
  count = 1,
  className = '' 
}: LoadingSkeletonProps) {
  const skeletons = Array.from({ length: count }, (_, i) => i);

  const variants = {
    card: (
      <div className={cn('p-6 glass-card rounded-2xl space-y-4', className)}>
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-2xl skeleton" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-32 skeleton rounded-lg" />
            <div className="h-3 w-24 skeleton rounded-lg" />
          </div>
          <div className="h-8 w-20 skeleton rounded-full" />
        </div>
        <div className="space-y-2">
          <div className="h-4 skeleton rounded-lg" />
          <div className="h-4 skeleton rounded-lg" />
          <div className="h-4 w-3/4 skeleton rounded-lg" />
        </div>
        <div className="flex space-x-3 pt-3 border-t-2 border-gray-100">
          <div className="h-10 w-24 skeleton rounded-xl" />
          <div className="h-10 w-24 skeleton rounded-xl" />
        </div>
      </div>
    ),
    text: (
      <div className={cn('space-y-2', className)}>
        <div className="h-4 skeleton rounded-lg" />
        <div className="h-4 skeleton rounded-lg" />
        <div className="h-4 w-2/3 skeleton rounded-lg" />
      </div>
    ),
    circle: <div className={cn('w-12 h-12 rounded-full skeleton', className)} />,
    button: <div className={cn('h-12 w-32 skeleton rounded-xl', className)} />,
  };

  return (
    <>
      {skeletons.map((i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
        >
          {variants[variant]}
        </motion.div>
      ))}
    </>
  );
}
