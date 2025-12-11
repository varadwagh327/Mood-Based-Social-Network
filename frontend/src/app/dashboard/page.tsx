'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Home, Search, PlusSquare, Heart, User, TrendingUp, Filter } from 'lucide-react';
import { CreatePost } from '@/components/post/CreatePost';
import { PostCard } from '@/components/post/PostCard';
import { MoodSelector } from '@/components/mood/MoodSelector';
import { MoodType } from '@/services/post.service';
import { LoadingSpinner } from '@/components/ui/Loading';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { fetchPosts, setFilter, clearError } from '@/redux/slices/postSlice';
import toast from 'react-hot-toast';
import { cn } from '@/lib/cn';

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const { posts, isLoading, filter: selectedFilter, error } = useAppSelector((state) => state.posts);
  const { user } = useAppSelector((state) => state.auth);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [showMoodFilter, setShowMoodFilter] = useState(false);
  const [hasFetched, setHasFetched] = useState(false);

  useEffect(() => {
    if (!hasFetched) {
      dispatch(fetchPosts(selectedFilter || undefined));
      setHasFetched(true);
    }
  }, [dispatch, hasFetched, selectedFilter]);

  useEffect(() => {
    if (hasFetched) {
      dispatch(fetchPosts(selectedFilter || undefined));
    }
  }, [selectedFilter, dispatch, hasFetched]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const handleFilterChange = (mood: MoodType) => {
    dispatch(setFilter(mood === selectedFilter ? null : mood));
  };

  const handleRefresh = () => {
    dispatch(fetchPosts(selectedFilter || undefined));
    setShowCreatePost(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Instagram-style Top Bar */}
      <div className="fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-40 lg:left-72">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 bg-clip-text text-transparent">
            MoodNet
          </h1>
          
          <div className="flex items-center gap-6">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowMoodFilter(!showMoodFilter)}
              className={cn(
                'p-2 rounded-lg transition-colors',
                showMoodFilter ? 'bg-purple-100 text-purple-600' : 'hover:bg-gray-100 text-gray-700'
              )}
            >
              <Filter className="w-6 h-6" />
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowCreatePost(true)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <PlusSquare className="w-6 h-6 text-gray-700" />
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white text-sm font-bold"
            >
              {user?.username?.charAt(0).toUpperCase()}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="pt-20 pb-20 lg:pb-8">
        <div className="max-w-5xl mx-auto px-4 space-y-6">
          
          {/* Mood Filter Section */}
          <AnimatePresence>
            {showMoodFilter && (
              <motion.div
                initial={{ opacity: 0, height: 0, y: -20 }}
                animate={{ opacity: 1, height: 'auto', y: 0 }}
                exit={{ opacity: 0, height: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="bg-white rounded-3xl p-6 shadow-lg border border-gray-100"
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900">How are you feeling?</h2>
                  {selectedFilter && (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => dispatch(setFilter(null))}
                      className="text-sm font-semibold text-purple-600 hover:text-purple-700"
                    >
                      Clear Filter
                    </motion.button>
                  )}
                </div>
                <MoodSelector
                  selectedMood={selectedFilter}
                  onSelectMood={handleFilterChange}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Posts Feed */}
          <div className="space-y-6">
            {isLoading ? (
              <div className="flex justify-center py-20">
                <LoadingSpinner />
              </div>
            ) : !posts || posts.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-3xl p-12 text-center shadow-lg border border-gray-100"
              >
                <div className="w-20 h-20 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-10 h-10 text-purple-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No posts yet</h3>
                <p className="text-gray-600 mb-6">
                  {selectedFilter
                    ? `No posts found with ${selectedFilter} mood`
                    : 'Be the first to share your mood!'}
                </p>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowCreatePost(true)}
                  className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold shadow-lg"
                >
                  Create Your First Post
                </motion.button>
              </motion.div>
            ) : (
              <AnimatePresence mode="popLayout">
                {posts.map((post, index) => (
                  <motion.div
                    key={post._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ 
                      delay: index * 0.05,
                      type: "spring",
                      stiffness: 300,
                      damping: 30
                    }}
                    layout
                  >
                    <PostCard post={post} onUpdate={handleRefresh} />
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>

      {/* Create Post Modal */}
      <AnimatePresence>
        {showCreatePost && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
              onClick={() => setShowCreatePost(false)}
            />
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="w-full max-w-2xl max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="bg-white rounded-3xl shadow-2xl">
                  <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-3xl z-10">
                    <h2 className="text-xl font-bold text-gray-900">Create New Post</h2>
                    <motion.button
                      whileHover={{ scale: 1.1, rotate: 90 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setShowCreatePost(false)}
                      className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-600"
                    >
                      ✕
                    </motion.button>
                  </div>
                  <div className="p-6">
                    <CreatePost onPostCreated={handleRefresh} />
                  </div>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40">
        <div className="flex items-center justify-around py-2">
          <motion.button whileTap={{ scale: 0.9 }} className="p-3">
            <Home className="w-6 h-6 text-gray-900" />
          </motion.button>
          <motion.button whileTap={{ scale: 0.9 }} className="p-3">
            <Search className="w-6 h-6 text-gray-600" />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setShowCreatePost(true)}
            className="p-3"
          >
            <PlusSquare className="w-6 h-6 text-gray-600" />
          </motion.button>
          <motion.button whileTap={{ scale: 0.9 }} className="p-3">
            <Heart className="w-6 h-6 text-gray-600" />
          </motion.button>
          <motion.button whileTap={{ scale: 0.9 }} className="p-3">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
          </motion.button>
        </div>
      </div>
    </div>
  );
}
