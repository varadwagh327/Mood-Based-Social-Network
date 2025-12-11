import { Response } from 'express';
import MoodAnalytics from '../models/MoodAnalytics.model';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

// Get weekly summary
export const getWeeklySummary = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError('Authentication required', 401);
  }

  const summary = await (MoodAnalytics as any).getWeeklySummary(req.user.id);

  res.status(200).json({
    success: true,
    data: { summary },
  });
});

// Get monthly summary
export const getMonthlySummary = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError('Authentication required', 401);
  }

  const today = new Date();
  const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
  
  const startDate = thirtyDaysAgo.toISOString().split('T')[0];
  const endDate = today.toISOString().split('T')[0];

  const analytics = await (MoodAnalytics as any).getAnalytics(req.user.id, startDate, endDate);

  const summary = {
    totalPosts: 0,
    moodCounts: {
      happy: 0,
      sad: 0,
      excited: 0,
      angry: 0,
      neutral: 0,
    },
    dailyBreakdown: analytics,
  };

  analytics.forEach((day: any) => {
    summary.totalPosts += day.totalPosts;
    summary.moodCounts.happy += day.moods.happy;
    summary.moodCounts.sad += day.moods.sad;
    summary.moodCounts.excited += day.moods.excited;
    summary.moodCounts.angry += day.moods.angry;
    summary.moodCounts.neutral += day.moods.neutral;
  });

  res.status(200).json({
    success: true,
    data: { summary },
  });
});

// Get analytics for custom date range
export const getUserAnalytics = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError('Authentication required', 401);
  }

  const { startDate, endDate } = req.query;

  if (!startDate || !endDate) {
    throw new AppError('Start date and end date are required', 400);
  }

  const analytics = await (MoodAnalytics as any).getAnalytics(
    req.user.id,
    startDate as string,
    endDate as string
  );

  res.status(200).json({
    success: true,
    data: { analytics },
  });
});
