import { Response } from 'express';
import { body, validationResult } from 'express-validator';
import Report from '../models/Report.model';
import Post from '../models/Post.model';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';
import logger from '../utils/logger';

// Validation middleware
export const validateReport = [
  body('reportedContent')
    .isMongoId()
    .withMessage('Invalid content ID'),
  body('contentType')
    .isIn(['post', 'comment', 'user'])
    .withMessage('Invalid content type'),
  body('reason')
    .isIn(['spam', 'harassment', 'hate_speech', 'violence', 'nudity', 'false_information', 'other'])
    .withMessage('Invalid report reason'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
];

// Create report
export const createReport = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new AppError('Validation failed', 400, errors.array());
  }

  if (!req.user) {
    throw new AppError('Authentication required', 401);
  }

  const { reportedContent, contentType, reason, description } = req.body;

  // Check if already reported by this user
  const existingReport = await Report.findOne({
    reportedBy: req.user.id,
    reportedContent,
  });

  if (existingReport) {
    throw new AppError('You have already reported this content', 400);
  }

  // Create report
  const report = await Report.create({
    reportedBy: req.user.id,
    reportedContent,
    contentType,
    reason,
    description,
  });

  // If post, increment report count
  if (contentType === 'post') {
    const post = await Post.findById(reportedContent);
    if (post) {
      post.reportCount += 1;
      post.isReported = true;
      
      // Auto-hide if report count exceeds threshold
      if (post.reportCount >= 5) {
        post.isHidden = true;
        post.hiddenReason = 'Multiple reports received';
      }
      
      await post.save();
    }
  }

  logger.info(`Content reported: ${contentType} ${reportedContent} by user ${req.user.id}`);

  res.status(201).json({
    success: true,
    message: 'Report submitted successfully',
    data: { report },
  });
});

// Get user's reports
export const getUserReports = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError('Authentication required', 401);
  }

  const reports = await Report.find({ reportedBy: req.user.id })
    .sort({ createdAt: -1 })
    .populate('reportedContent');

  res.status(200).json({
    success: true,
    data: { reports },
  });
});

// Get all reports (moderator/admin)
export const getAllReports = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const { status, contentType, page = 1, limit = 20 } = req.query;

  const query: any = {};

  if (status) {
    query.status = status;
  }

  if (contentType) {
    query.contentType = contentType;
  }

  const pageNum = parseInt(page as string);
  const limitNum = parseInt(limit as string);
  const skip = (pageNum - 1) * limitNum;

  const reports = await Report.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNum)
    .populate('reportedBy', 'name email')
    .populate('reportedContent')
    .populate('reviewedBy', 'name email');

  const total = await Report.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      reports,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    },
  });
});

// Update report status (moderator/admin)
export const updateReportStatus = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError('Authentication required', 401);
  }

  const { id } = req.params;
  const { status, reviewNotes, actionTaken } = req.body;

  const report = await Report.findById(id);

  if (!report) {
    throw new AppError('Report not found', 404);
  }

  report.status = status;
  report.reviewedBy = req.user.id as any;
  report.reviewedAt = new Date();
  
  if (reviewNotes) report.reviewNotes = reviewNotes;
  if (actionTaken) report.actionTaken = actionTaken;

  await report.save();

  logger.info(`Report ${id} updated to status ${status} by ${req.user.email}`);

  res.status(200).json({
    success: true,
    message: 'Report updated successfully',
    data: { report },
  });
});
