import { Response } from 'express';
import { body, validationResult } from 'express-validator';
import Post from '../models/Post.model';
import MoodAnalytics from '../models/MoodAnalytics.model';
import User from '../models/User.model';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';
import logger from '../utils/logger';
import { MoodType } from '../models/User.model';

// Validation middleware
export const validateCreatePost = [
  body('text')
    .trim()
    .isLength({ min: 1, max: 5000 })
    .withMessage('Post text must be between 1 and 5000 characters'),
  body('mood')
    .isIn(['happy', 'sad', 'excited', 'angry', 'neutral'])
    .withMessage('Invalid mood value'),
  body('isAnonymous')
    .optional()
    .isBoolean()
    .withMessage('isAnonymous must be a boolean'),
  body('visibility')
    .optional()
    .isIn(['public', 'followers', 'private'])
    .withMessage('Invalid visibility value'),
  body('tags')
    .optional()
    .isArray({ max: 10 })
    .withMessage('Maximum 10 tags allowed'),
];

export const validateComment = [
  body('text')
    .trim()
    .isLength({ min: 1, max: 500 })
    .withMessage('Comment must be between 1 and 500 characters'),
];

// Create post
export const createPost = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new AppError('Validation failed', 400, errors.array());
  }

  if (!req.user) {
    throw new AppError('Authentication required', 401);
  }

  const { text, mood, mediaUrl, mediaType, isAnonymous, visibility, tags } = req.body;

  // Create post
  const post = await Post.create({
    author: req.user.id,
    text,
    mood,
    mediaUrl,
    mediaType,
    isAnonymous: isAnonymous || false,
    visibility: visibility || 'public',
    tags: tags || [],
  });

  // Update user's last mood
  await User.findByIdAndUpdate(req.user.id, { lastMood: mood });

  // Update mood analytics
  await (MoodAnalytics as any).incrementMood(req.user.id, mood as MoodType);

  // Populate author for response
  await post.populate('author', 'name avatar');

  logger.info(`Post created by user ${req.user.id}, mood: ${mood}`);

  // Emit socket event (handled in socket layer)
  res.status(201).json({
    success: true,
    message: 'Post created successfully',
    data: { post },
  });
});

// Get posts with filters
export const getPosts = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const { mood, page = 1, limit = 20, sort = 'createdAt' } = req.query;

  const query: any = {
    isHidden: false,
  };

  // Filter by mood
  if (mood && ['happy', 'sad', 'excited', 'angry', 'neutral'].includes(mood as string)) {
    query.mood = mood;
  }

  // Public posts or followed users' posts if authenticated
  if (req.user) {
    const user = await User.findById(req.user.id).select('following blockedUsers');
    query.$or = [
      { visibility: 'public' },
      { visibility: 'followers', author: { $in: user?.following || [] } },
      { author: req.user.id },
    ];
    
    // Exclude blocked users
    if (user?.blockedUsers && user.blockedUsers.length > 0) {
      query.author = { $nin: user.blockedUsers };
    }
  } else {
    query.visibility = 'public';
  }

  const pageNum = parseInt(page as string);
  const limitNum = parseInt(limit as string);
  const skip = (pageNum - 1) * limitNum;

  const posts = await Post.find(query)
    .populate('author', 'name avatar')
    .sort({ [sort as string]: -1 })
    .skip(skip)
    .limit(limitNum)
    .lean();

  const total = await Post.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      posts,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    },
  });
});

// Get single post
export const getPost = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;

  const post = await Post.findById(id)
    .populate('author', 'name avatar')
    .populate('comments.author', 'name avatar');

  if (!post) {
    throw new AppError('Post not found', 404);
  }

  if (post.isHidden && (!req.user || req.user.role !== 'admin')) {
    throw new AppError('Post not found', 404);
  }

  res.status(200).json({
    success: true,
    data: { post },
  });
});

// Update post
export const updatePost = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError('Authentication required', 401);
  }

  const { id } = req.params;
  const { text, visibility } = req.body;

  const post = await Post.findById(id);

  if (!post) {
    throw new AppError('Post not found', 404);
  }

  if (post.author.toString() !== req.user.id) {
    throw new AppError('You can only update your own posts', 403);
  }

  if (text) post.text = text;
  if (visibility) post.visibility = visibility;

  await post.save();

  res.status(200).json({
    success: true,
    message: 'Post updated successfully',
    data: { post },
  });
});

// Delete post
export const deletePost = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError('Authentication required', 401);
  }

  const { id } = req.params;

  const post = await Post.findById(id);

  if (!post) {
    throw new AppError('Post not found', 404);
  }

  if (post.author.toString() !== req.user.id && req.user.role !== 'admin') {
    throw new AppError('You can only delete your own posts', 403);
  }

  await post.deleteOne();

  logger.info(`Post ${id} deleted by user ${req.user.id}`);

  res.status(200).json({
    success: true,
    message: 'Post deleted successfully',
  });
});

// Like/Unlike post (toggle)
export const likePost = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError('Authentication required', 401);
  }

  const { id } = req.params;

  const post = await Post.findById(id).populate('author', 'name avatar');

  if (!post) {
    throw new AppError('Post not found', 404);
  }

  const userId = req.user.id;
  const likeIndex = post.likes.indexOf(userId as any);

  if (likeIndex === -1) {
    // Like the post
    post.likes.push(userId as any);
    await post.save();
    
    res.status(200).json({
      success: true,
      message: 'Post liked successfully',
      data: { post },
    });
  } else {
    // Unlike the post
    post.likes.splice(likeIndex, 1);
    await post.save();
    
    res.status(200).json({
      success: true,
      message: 'Post unliked successfully',
      data: { post },
    });
  }
});

// Unlike post
export const unlikePost = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError('Authentication required', 401);
  }

  const { id } = req.params;

  const post = await Post.findById(id);

  if (!post) {
    throw new AppError('Post not found', 404);
  }

  const userId = req.user.id;
  const likeIndex = post.likes.indexOf(userId as any);

  if (likeIndex === -1) {
    throw new AppError('Post not liked yet', 400);
  }

  post.likes.splice(likeIndex, 1);
  await post.save();

  res.status(200).json({
    success: true,
    message: 'Post unliked successfully',
    data: { likeCount: post.likes.length },
  });
});

// Add comment
export const addComment = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new AppError('Validation failed', 400, errors.array());
  }

  if (!req.user) {
    throw new AppError('Authentication required', 401);
  }

  const { id } = req.params;
  const { text } = req.body;

  const post = await Post.findById(id);

  if (!post) {
    throw new AppError('Post not found', 404);
  }

  const comment = {
    author: req.user.id as any,
    text,
    createdAt: new Date(),
  };

  post.comments.push(comment);
  await post.save();

  await post.populate('comments.author', 'name avatar');

  res.status(201).json({
    success: true,
    message: 'Comment added successfully',
    data: { comment: post.comments[post.comments.length - 1] },
  });
});

// Delete comment
export const deleteComment = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError('Authentication required', 401);
  }

  const { id, commentId } = req.params;

  const post = await Post.findById(id);

  if (!post) {
    throw new AppError('Post not found', 404);
  }

  const comment = post.comments.find(c => (c as any)._id?.toString() === commentId);

  if (!comment) {
    throw new AppError('Comment not found', 404);
  }

  if (comment.author.toString() !== req.user.id && post.author.toString() !== req.user.id && req.user.role !== 'admin') {
    throw new AppError('You can only delete your own comments', 403);
  }

  post.comments = post.comments.filter(c => (c as any)._id?.toString() !== commentId);
  await post.save();

  res.status(200).json({
    success: true,
    message: 'Comment deleted successfully',
  });
});

// Get user posts
export const getUserPosts = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const { userId } = req.params;
  const { page = 1, limit = 20 } = req.query;

  const query: any = {
    author: userId,
    isHidden: false,
  };

  // Check visibility
  if (req.user?.id === userId) {
    // User viewing their own posts - show all
  } else if (req.user) {
    // Other authenticated users - show public and followers
    const user = await User.findById(userId).select('followers');
    if (user?.followers.includes(req.user.id as any)) {
      query.visibility = { $in: ['public', 'followers'] };
    } else {
      query.visibility = 'public';
    }
  } else {
    // Unauthenticated users - show only public
    query.visibility = 'public';
  }

  const pageNum = parseInt(page as string);
  const limitNum = parseInt(limit as string);
  const skip = (pageNum - 1) * limitNum;

  const posts = await Post.find(query)
    .populate('author', 'name avatar')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNum);

  const total = await Post.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      posts,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    },
  });
});
