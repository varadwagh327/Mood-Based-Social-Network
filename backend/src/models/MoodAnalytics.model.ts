import mongoose, { Document, Schema } from 'mongoose';
import { MoodType } from './User.model';

export interface IMoodEntry {
  mood: MoodType;
  count: number;
  lastUpdated: Date;
}

export interface IMoodAnalytics extends Document {
  userId: mongoose.Types.ObjectId;
  date: string; // Format: YYYY-MM-DD
  moods: {
    happy: number;
    sad: number;
    excited: number;
    angry: number;
    neutral: number;
  };
  totalPosts: number;
  dominantMood: MoodType;
  createdAt: Date;
  updatedAt: Date;
}

const moodAnalyticsSchema = new Schema<IMoodAnalytics>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    date: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
      index: true,
    },
    moods: {
      happy: { type: Number, default: 0, min: 0 },
      sad: { type: Number, default: 0, min: 0 },
      excited: { type: Number, default: 0, min: 0 },
      angry: { type: Number, default: 0, min: 0 },
      neutral: { type: Number, default: 0, min: 0 },
    },
    totalPosts: {
      type: Number,
      default: 0,
      min: 0,
    },
    dominantMood: {
      type: String,
      enum: ['happy', 'sad', 'excited', 'angry', 'neutral'],
      default: 'neutral',
    },
  },
  {
    timestamps: true,
  }
);

// Compound unique index to ensure one record per user per day
moodAnalyticsSchema.index({ userId: 1, date: 1 }, { unique: true });

// Pre-save middleware to calculate dominant mood and total posts
moodAnalyticsSchema.pre('save', function(next) {
  // Calculate total posts
  this.totalPosts = 
    this.moods.happy +
    this.moods.sad +
    this.moods.excited +
    this.moods.angry +
    this.moods.neutral;

  // Determine dominant mood
  const moodEntries: IMoodEntry[] = [
    { mood: 'happy', count: this.moods.happy, lastUpdated: new Date() },
    { mood: 'sad', count: this.moods.sad, lastUpdated: new Date() },
    { mood: 'excited', count: this.moods.excited, lastUpdated: new Date() },
    { mood: 'angry', count: this.moods.angry, lastUpdated: new Date() },
    { mood: 'neutral', count: this.moods.neutral, lastUpdated: new Date() },
  ];

  const dominant = moodEntries.reduce((prev, current) => 
    current.count > prev.count ? current : prev
  );

  this.dominantMood = dominant.mood;
  
  next();
});

// Static method to increment mood count
moodAnalyticsSchema.statics.incrementMood = async function(
  userId: mongoose.Types.ObjectId,
  mood: MoodType,
  date?: string
): Promise<IMoodAnalytics> {
  const targetDate = date || new Date().toISOString().split('T')[0];
  
  const update = {
    $inc: {
      [`moods.${mood}`]: 1,
    },
  };

  const options = {
    upsert: true,
    new: true,
    setDefaultsOnInsert: true,
  };

  return this.findOneAndUpdate(
    { userId, date: targetDate },
    update,
    options
  );
};

// Static method to get analytics for a date range
moodAnalyticsSchema.statics.getAnalytics = async function(
  userId: mongoose.Types.ObjectId,
  startDate: string,
  endDate: string
): Promise<IMoodAnalytics[]> {
  return this.find({
    userId,
    date: { $gte: startDate, $lte: endDate },
  }).sort({ date: 1 });
};

// Static method to get weekly summary
moodAnalyticsSchema.statics.getWeeklySummary = async function(
  userId: mongoose.Types.ObjectId
): Promise<any> {
  const today = new Date();
  const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
  
  const startDate = sevenDaysAgo.toISOString().split('T')[0];
  const endDate = today.toISOString().split('T')[0];

  const analytics = await (this as any).getAnalytics(userId, startDate, endDate);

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

  analytics.forEach((day: IMoodAnalytics) => {
    summary.totalPosts += day.totalPosts;
    summary.moodCounts.happy += day.moods.happy;
    summary.moodCounts.sad += day.moods.sad;
    summary.moodCounts.excited += day.moods.excited;
    summary.moodCounts.angry += day.moods.angry;
    summary.moodCounts.neutral += day.moods.neutral;
  });

  return summary;
};

const MoodAnalytics = mongoose.model<IMoodAnalytics>('MoodAnalytics', moodAnalyticsSchema);

export default MoodAnalytics;
