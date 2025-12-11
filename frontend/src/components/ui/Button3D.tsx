'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';
import { ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

interface Button3DProps {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'glass' | 'gradient' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  loading?: boolean;
  type?: 'button' | 'submit' | 'reset';
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  fullWidth?: boolean;
}

export function Button3D({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  type = 'button',
  onClick,
  disabled,
  className = '',
  fullWidth = false,
}: Button3DProps) {
  const variants = {
    primary: 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl',
    secondary: 'bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 text-gray-900 shadow-md hover:shadow-lg',
    glass: 'bg-white/20 backdrop-blur-md border border-white/30 hover:bg-white/30 text-gray-900 shadow-glass hover:shadow-glass-lg',
    gradient: 'bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 hover:from-purple-700 hover:via-pink-700 hover:to-orange-600 text-white shadow-xl hover:shadow-2xl',
    outline: 'bg-transparent border-2 border-gray-300 hover:border-gray-400 hover:bg-gray-50 text-gray-700 shadow-sm hover:shadow-md',
    ghost: 'bg-transparent hover:bg-gray-100 text-gray-700'
  };

  const sizes = {
    sm: 'px-4 py-2 text-sm font-semibold rounded-lg',
    md: 'px-6 py-3 text-base font-semibold rounded-xl',
    lg: 'px-8 py-4 text-lg font-bold rounded-xl',
    xl: 'px-10 py-5 text-xl font-bold rounded-2xl'
  };

  return (
    <motion.button
      type={type}
      onClick={onClick}
      className={cn(
        'relative overflow-hidden',
        'transition-all duration-300 ease-out',
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100',
        'focus:outline-none focus:ring-4 focus:ring-primary-500/30',
        'transform-gpu',
        variants[variant],
        sizes[size],
        fullWidth && 'w-full',
        className
      )}
      whileHover={{ 
        scale: disabled || loading ? 1 : 1.02,
        y: disabled || loading ? 0 : -2,
      }}
      whileTap={{ 
        scale: disabled || loading ? 1 : 0.98,
        y: disabled || loading ? 0 : 0,
      }}
      disabled={disabled || loading}
      style={{
        transformStyle: 'preserve-3d',
      }}
    >
      {/* Ripple effect layer */}
      <span className="absolute inset-0 overflow-hidden rounded-xl">
        <span className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
      </span>

      {/* Content */}
      <span className="relative z-10 flex items-center justify-center gap-2">
        {loading && (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          >
            <Loader2 className="w-5 h-5" />
          </motion.div>
        )}
        {children}
      </span>

      {/* Shine effect */}
      {!disabled && !loading && (
        <motion.span
          className="absolute inset-0 rounded-xl"
          animate={{
            background: [
              'linear-gradient(45deg, transparent 30%, rgba(255,255,255,0.1) 50%, transparent 70%)',
              'linear-gradient(45deg, transparent 30%, rgba(255,255,255,0.1) 50%, transparent 70%)',
            ],
            backgroundSize: ['200% 200%', '200% 200%'],
            backgroundPosition: ['-100% 0', '200% 0'],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            repeatDelay: 1,
          }}
        />
      )}
    </motion.button>
  );
}

export default Button3D;
