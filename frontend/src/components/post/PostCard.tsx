'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MessageCircle, MoreVertical, Flag, Trash2, Sparkles } from 'lucide-react';
import { Post } from '@/services/post.service';
import { postService } from '@/services/post.service';
import GlassCard from '@/components/ui/GlassCard';
import Button3D from '@/components/ui/Button3D';
import { getMoodIcon, getMoodColor, getMoodBgColor } from '@/components/mood/MoodSelector';
import { formatDate } from '@/lib/utils';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { likePost, deletePost } from '@/redux/slices/postSlice';
import toast from 'react-hot-toast';
import { cn } from '@/lib/cn';

interface PostCardProps {
  post: Post;
  onUpdate: () => void;
}

export function PostCard({ post, onUpdate }: PostCardProps) {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [isLiking, setIsLiking] = useState(false);
  const [isCommenting, setIsCommenting] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);

  const MoodIcon = getMoodIcon(post.mood);
  const moodColor = getMoodColor(post.mood);
  const moodBgColor = getMoodBgColor(post.mood);

  const isLiked = post.likes.includes(user?.id || '');
  const isAuthor = post.author._id === user?.id;

  const handleLike = async () => {
    if (isLiking) return;
    
    setIsLiking(true);
    try {
      await dispatch(likePost(post._id)).unwrap();
    } catch (error: any) {
      if (!error.includes('already')) {
        toast.error('Failed to update like');
      }
    } finally {
      setIsLiking(false);
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setIsCommenting(true);
    try {
      await postService.addComment(post._id, commentText.trim());
      setCommentText('');
      onUpdate();
      toast.success('Comment added');
    } catch (error) {
      toast.error('Failed to add comment');
    } finally {
      setIsCommenting(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this post?')) return;

    try {
      await dispatch(deletePost(post._id)).unwrap();
      toast.success('Post deleted');
      onUpdate();
    } catch (error) {
      toast.error('Failed to delete post');
    }
  };

  const handleReport = async () => {
    const reason = prompt('Please provide a reason for reporting this post:');
    if (!reason) return;

    try {
      await postService.reportPost(post._id, reason);
      toast.success('Post reported');
      setShowMenu(false);
    } catch (error) {
      toast.error('Failed to report post');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, type: 'spring' }}
      className="relative"
      style={{ perspective: '1000px' }}
    >
      <GlassCard className="overflow-hidden p-6 relative group" hover3d>
        {/* Mood Glow Effect */}
        <motion.div
          className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-500"
          style={{
            background: `radial-gradient(circle at 50% 50%, ${moodColor} 0%, transparent 70%)`,
          }}
        />

        {/* Header */}
        <div className="flex items-start justify-between mb-4 relative z-10">
          <div className="flex items-center space-x-3">
            <motion.div
              whileHover={{ scale: 1.1, rotate: 5 }}
              className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary-400 via-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-lg shadow-lg"
            >
              {post.author.name.charAt(0).toUpperCase()}
            </motion.div>
            <div>
              <p className="font-bold text-gray-900">{post.author.name}</p>
              <p className="text-xs text-gray-500 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                {formatDate(post.createdAt)}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className={cn(
                'flex items-center space-x-2 px-4 py-2 rounded-xl',
                `bg-gradient-to-br ${moodBgColor}`,
                'backdrop-blur-sm shadow-lg'
              )}
            >
              <MoodIcon className="w-5 h-5 text-white" />
              <span className="text-sm font-bold capitalize text-white">
                {post.mood}
              </span>
            </motion.div>
            
            <div className="relative">
              <motion.button
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setShowMenu(!showMenu)}
                className="p-2 rounded-lg hover:bg-white/50 transition-all glass-button"
              >
                <MoreVertical className="w-5 h-5 text-gray-700" />
              </motion.button>
              
              <AnimatePresence>
                {showMenu && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8, y: -10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.8, y: -10 }}
                    className="absolute right-0 mt-2 w-48 glass-card rounded-2xl shadow-glass-lg py-2 z-20"
                  >
                    {isAuthor ? (
                      <motion.button
                        whileHover={{ x: 4, backgroundColor: 'rgba(239, 68, 68, 0.1)' }}
                        onClick={handleDelete}
                        className="w-full flex items-center space-x-2 px-4 py-3 text-red-600 rounded-xl transition-all"
                      >
                        <Trash2 className="w-5 h-5" />
                        <span className="text-sm font-semibold">Delete Post</span>
                      </motion.button>
                    ) : (
                      <motion.button
                        whileHover={{ x: 4, backgroundColor: 'rgba(0, 0, 0, 0.05)' }}
                        onClick={handleReport}
                        className="w-full flex items-center space-x-2 px-4 py-3 text-gray-700 rounded-xl transition-all"
                      >
                        <Flag className="w-5 h-5" />
                        <span className="text-sm font-semibold">Report Post</span>
                      </motion.button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Content */}
        <p className="text-gray-800 text-lg mb-6 whitespace-pre-wrap leading-relaxed">
          {post.text}
        </p>

        {/* Actions */}
        <div className="flex items-center space-x-3 pt-4 border-t-2 border-gray-100">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleLike}
            disabled={isLiking}
            className={cn(
              'flex items-center space-x-2 px-4 py-2.5 rounded-md font-semibold transition-all button-3d',
              isLiked
                ? 'text-red-500 bg-red-50 hover:bg-red-100 shadow-neon'
                : 'text-gray-600 hover:bg-gray-50 glass-button'
            )}
          >
            <motion.div
              animate={isLiked ? { 
                scale: [1, 1.3, 1],
                rotate: [0, 10, -10, 0]
              } : {}}
              transition={{ duration: 0.5 }}
            >
              <Heart 
                className={cn(
                  'w-6 h-6 transition-all',
                  isLiked && 'fill-red-500 stroke-red-500 drop-shadow-lg'
                )} 
              />
            </motion.div>
            <span className="text-sm font-bold">{post.likes.length}</span>
            {isLiked && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: [0, 1.5, 0] }}
                transition={{ duration: 0.6 }}
                className="absolute"
              >
                ❤️
              </motion.div>
            )}
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowComments(!showComments)}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-md text-gray-600 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all glass-button font-semibold"
          >
            <MessageCircle className="w-6 h-6" />
            <span className="text-sm font-bold">{post.comments.length}</span>
          </motion.button>
        </div>

        {/* Comments Section */}
        <AnimatePresence>
          {showComments && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4 }}
              className="mt-6 pt-6 border-t-2 border-gray-100 space-y-4"
            >
              {/* Comment Form */}
              <form onSubmit={handleComment} className="flex space-x-3">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write a comment..."
                  className="flex-1 input-modern"
                />
                <Button3D
                  type="submit"
                  variant="gradient"
                  size="sm"
                  loading={isCommenting}
                  disabled={!commentText.trim()}
                >
                  Post
                </Button3D>
              </form>

              {/* Comments List */}
              <div className="space-y-3">
                {post.comments.map((comment, index) => (
                  <motion.div
                    key={comment._id}
                    initial={{ opacity: 0, x: -20, scale: 0.95 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    transition={{ delay: index * 0.05, type: 'spring' }}
                    className="flex space-x-3 group/comment"
                  >
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      className="w-10 h-10 rounded-lg bg-gradient-to-br from-gray-400 via-gray-500 to-gray-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0 shadow-md"
                    >
                      {comment.author.name.charAt(0).toUpperCase()}
                    </motion.div>
                    <div className="flex-1 glass-card rounded-2xl px-4 py-3 group-hover/comment:shadow-glass-sm transition-all">
                      <p className="text-sm font-bold text-gray-900">
                        {comment.author.name}
                      </p>
                      <p className="text-sm text-gray-700 mt-1 leading-relaxed">
                        {comment.text}
                      </p>
                      <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        {formatDate(comment.createdAt)}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </GlassCard>
    </motion.div>
  );
}
