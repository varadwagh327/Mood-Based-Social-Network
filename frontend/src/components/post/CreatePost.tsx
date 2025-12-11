'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send } from 'lucide-react';
import { MoodSelector } from '@/components/mood/MoodSelector';
import { MoodType } from '@/services/post.service';
import Button3D from '@/components/ui/Button3D';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { createPost } from '@/redux/slices/postSlice';
import toast from 'react-hot-toast';

interface CreatePostProps {
  onPostCreated: () => void;
}

export function CreatePost({ onPostCreated }: CreatePostProps) {
  const dispatch = useAppDispatch();
  const { isLoading } = useAppSelector((state) => state.posts);
  const [content, setContent] = useState('');
  const [selectedMood, setSelectedMood] = useState<MoodType | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!content.trim()) {
      toast.error('Please write something');
      return;
    }
    
    if (!selectedMood) {
      toast.error('Please select a mood');
      return;
    }

    setIsSubmitting(true);
    try {
      await dispatch(createPost({
        text: content.trim(),
        mood: selectedMood,
      })).unwrap();
      toast.success('Post created successfully! 🎉');
      setContent('');
      setSelectedMood(null);
      onPostCreated();
    } catch (error: any) {
      toast.error(error || 'Failed to create post');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Mood Selector */}
        <div>
          <label className="block text-lg font-bold text-gray-900 mb-4">
            How are you feeling?
          </label>
          <MoodSelector
            selectedMood={selectedMood}
            onSelectMood={(mood) => setSelectedMood(mood)}
          />
        </div>

        {/* Content Input */}
        <AnimatePresence>
          {selectedMood && (
            <motion.div
              initial={{ opacity: 0, y: 20, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -20, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              <label className="block text-lg font-bold text-gray-900 mb-3">
                Share your thoughts
              </label>
              <motion.textarea
                initial={{ scale: 0.98 }}
                animate={{ scale: 1 }}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="What's on your mind? Express yourself..."
                rows={5}
                className="w-full px-5 py-4 rounded-2xl border-2 border-gray-200 
                         focus:outline-none focus:ring-4 focus:ring-purple-500/30 focus:border-purple-500
                         transition-all resize-none text-base bg-gray-50"
                maxLength={500}
              />
              <div className="flex justify-between items-center mt-3">
                <span className={`text-sm font-semibold ${
                  content.length > 450 ? 'text-red-600' : 'text-gray-500'
                }`}>
                  {content.length}/500 characters
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Submit Button */}
        <AnimatePresence>
          {selectedMood && content.trim() && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Button3D
                type="submit"
                variant="gradient"
                size="lg"
                loading={isSubmitting}
                className="w-full"
                fullWidth
              >
                <span className="flex items-center justify-center gap-2">
                  {!isSubmitting && <Send className="w-5 h-5" />}
                  {isSubmitting ? 'Sharing...' : 'Share Post'}
                </span>
              </Button3D>
            </motion.div>
          )}
        </AnimatePresence>
      </form>
    </div>
  );
}
