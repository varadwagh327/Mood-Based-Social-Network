'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, Heart, MessageCircle, Trophy, Zap } from 'lucide-react';
import { Post, postService } from '@/services/post.service';
import { PostCard } from '@/components/post/PostCard';
import { LoadingSpinner } from '@/components/ui/Loading';
import { GlassCard } from '@/components/ui/GlassCard';
import { Particle3D } from '@/components/ui/Particle3D';

export default function TrendingPage() {
  const [trendingPosts, setTrendingPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchTrendingPosts();
  }, []);

  const fetchTrendingPosts = async () => {
    setIsLoading(true);
    try {
      const response = await postService.getPosts();
      // Sort by likes and comments count
      const sorted = response.data.sort((a: Post, b: Post) => {
        const aScore = a.likes.length + a.comments.length;
        const bScore = b.likes.length + b.comments.length;
        return bScore - aScore;
      });
      setTrendingPosts(sorted.slice(0, 10));
    } catch (error) {
      console.error('Failed to fetch trending posts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen">
      {/* 3D Particle Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <Particle3D />
      </div>

      <div className="relative z-10 space-y-8 pb-20">
        {/* Animated Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 200 }}
        >
          <GlassCard hover3d className="!bg-gradient-to-r !from-orange-500/10 !via-red-500/10 !to-pink-500/10">
            <div className="flex items-center space-x-4">
              <motion.div
                className="relative"
                animate={{ 
                  rotate: [0, 15, -15, 15, 0],
                  scale: [1, 1.2, 1, 1.2, 1]
                }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-pink-500 rounded-full blur-xl opacity-60 animate-pulse"></div>
                <TrendingUp className="relative w-12 h-12 text-orange-400" />
              </motion.div>
              <div>
                <h1 className="text-4xl font-bold gradient-text">Trending Now</h1>
                <p className="text-white/80 mt-1">Most popular posts in the community</p>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        {/* 3D Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20, rotateX: -15 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ delay: 0.1, type: "spring" }}
          >
            <GlassCard hover3d variant="dark">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/60 text-sm font-medium mb-2">🔥 Hot Posts</p>
                  <motion.p 
                    className="text-4xl font-bold text-white"
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3, type: "spring" }}
                  >
                    {trendingPosts.length}
                  </motion.p>
                </div>
                <motion.div
                  className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center neon-border"
                  animate={{ 
                    boxShadow: [
                      '0 0 20px rgba(249, 115, 22, 0.5)',
                      '0 0 40px rgba(249, 115, 22, 0.8)',
                      '0 0 20px rgba(249, 115, 22, 0.5)'
                    ]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <TrendingUp className="w-8 h-8 text-white" />
                </motion.div>
              </div>
            </GlassCard>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20, rotateX: -15 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ delay: 0.2, type: "spring" }}
          >
            <GlassCard hover3d variant="dark">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/60 text-sm font-medium mb-2">❤️ Total Reactions</p>
                  <motion.p 
                    className="text-4xl font-bold text-white"
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4, type: "spring" }}
                  >
                    {trendingPosts.reduce((acc, post) => acc + post.likes.length, 0)}
                  </motion.p>
                </div>
                <motion.div
                  className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-500 to-pink-500 flex items-center justify-center neon-border"
                  animate={{ 
                    scale: [1, 1.1, 1],
                    boxShadow: [
                      '0 0 20px rgba(239, 68, 68, 0.5)',
                      '0 0 40px rgba(239, 68, 68, 0.8)',
                      '0 0 20px rgba(239, 68, 68, 0.5)'
                    ]
                  }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <Heart className="w-8 h-8 text-white" />
                </motion.div>
              </div>
            </GlassCard>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20, rotateX: -15 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ delay: 0.3, type: "spring" }}
          >
            <GlassCard hover3d variant="dark">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/60 text-sm font-medium mb-2">💬 Conversations</p>
                  <motion.p 
                    className="text-4xl font-bold text-white"
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5, type: "spring" }}
                  >
                    {trendingPosts.reduce((acc, post) => acc + post.comments.length, 0)}
                  </motion.p>
                </div>
                <motion.div
                  className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center neon-border"
                  animate={{ 
                    rotate: [0, 5, -5, 5, 0],
                    boxShadow: [
                      '0 0 20px rgba(59, 130, 246, 0.5)',
                      '0 0 40px rgba(59, 130, 246, 0.8)',
                      '0 0 20px rgba(59, 130, 246, 0.5)'
                    ]
                  }}
                  transition={{ duration: 2.5, repeat: Infinity }}
                >
                  <MessageCircle className="w-8 h-8 text-white" />
                </motion.div>
              </div>
            </GlassCard>
          </motion.div>
        </div>

        {/* Trending Posts Feed */}
        <div className="space-y-6">
          {isLoading ? (
            <div className="flex justify-center py-16">
              <LoadingSpinner />
            </div>
          ) : trendingPosts.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <GlassCard variant="dark" className="text-center py-20">
                <motion.div
                  animate={{ 
                    y: [0, -15, 0],
                    rotate: [0, 10, -10, 0]
                  }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="mb-6"
                >
                  <Trophy className="w-20 h-20 mx-auto text-purple-400 opacity-40" />
                </motion.div>
                <p className="text-white/70 text-xl">No trending posts yet. Be a trendsetter!</p>
              </GlassCard>
            </motion.div>
          ) : (
            <AnimatePresence mode="popLayout">
              {trendingPosts.map((post, index) => (
                <motion.div
                  key={post._id}
                  initial={{ opacity: 0, x: -50, rotateY: -15 }}
                  animate={{ opacity: 1, x: 0, rotateY: 0 }}
                  exit={{ opacity: 0, x: 50, rotateY: 15 }}
                  transition={{ 
                    delay: index * 0.1,
                    type: "spring",
                    stiffness: 200,
                    damping: 20
                  }}
                  className="relative"
                  style={{ perspective: '1000px' }}
                >
                  {/* Ranking Badge */}
                  <motion.div 
                    className="absolute -left-6 top-6 z-20"
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: index * 0.1 + 0.3, type: "spring" }}
                  >
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-full blur-lg opacity-70"></div>
                      <motion.div 
                        className={`relative w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg shadow-2xl ${
                          index === 0 ? 'bg-gradient-to-br from-yellow-400 to-yellow-600 text-yellow-900' :
                          index === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-500 text-gray-900' :
                          index === 2 ? 'bg-gradient-to-br from-orange-400 to-orange-600 text-orange-900' :
                          'bg-gradient-to-br from-purple-500 to-pink-500 text-white'
                        }`}
                        whileHover={{ scale: 1.2, rotate: 360 }}
                        transition={{ type: "spring" }}
                      >
                        {index === 0 && '👑'}
                        {index === 1 && '🥈'}
                        {index === 2 && '🥉'}
                        {index > 2 && `#${index + 1}`}
                      </motion.div>
                    </div>
                  </motion.div>

                  <PostCard post={post} onUpdate={fetchTrendingPosts} />
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
}
