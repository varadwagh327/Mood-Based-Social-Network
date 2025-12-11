import { Router } from 'express';
import { authenticate, optionalAuth } from '../middleware/auth';
import {
  createPost,
  getPosts,
  getPost,
  updatePost,
  deletePost,
  likePost,
  unlikePost,
  addComment,
  deleteComment,
  getUserPosts,
  validateCreatePost,
  validateComment,
} from '../controllers/post.controller';
import { postLimiter } from '../middleware/rateLimiter';

const router = Router();

// Public/Optional auth routes
router.get('/', optionalAuth, getPosts);
router.get('/:id', optionalAuth, getPost);
router.get('/user/:userId', optionalAuth, getUserPosts);

// Protected routes
router.post('/', authenticate, postLimiter, validateCreatePost, createPost);
router.patch('/:id', authenticate, updatePost);
router.delete('/:id', authenticate, deletePost);

// Like/Unlike
router.post('/:id/like', authenticate, likePost);
router.delete('/:id/like', authenticate, unlikePost);

// Comments
router.post('/:id/comments', authenticate, validateComment, addComment);
router.delete('/:id/comments/:commentId', authenticate, deleteComment);

export default router;
