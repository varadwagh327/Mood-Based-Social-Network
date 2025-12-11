import mongoose, { Document, Schema } from 'mongoose';

export type ReportReason = 
  | 'spam'
  | 'harassment'
  | 'hate_speech'
  | 'violence'
  | 'nudity'
  | 'false_information'
  | 'other';

export type ReportStatus = 'pending' | 'reviewed' | 'resolved' | 'dismissed';

export interface IReport extends Document {
  reportedBy: mongoose.Types.ObjectId;
  reportedContent: mongoose.Types.ObjectId;
  contentType: 'post' | 'comment' | 'user';
  reason: ReportReason;
  description?: string;
  status: ReportStatus;
  reviewedBy?: mongoose.Types.ObjectId;
  reviewedAt?: Date;
  reviewNotes?: string;
  actionTaken?: string;
  createdAt: Date;
  updatedAt: Date;
}

const reportSchema = new Schema<IReport>(
  {
    reportedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    reportedContent: {
      type: Schema.Types.ObjectId,
      required: true,
      refPath: 'contentType',
      index: true,
    },
    contentType: {
      type: String,
      enum: ['post', 'comment', 'user'],
      required: true,
    },
    reason: {
      type: String,
      enum: ['spam', 'harassment', 'hate_speech', 'violence', 'nudity', 'false_information', 'other'],
      required: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'resolved', 'dismissed'],
      default: 'pending',
      index: true,
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewedAt: {
      type: Date,
    },
    reviewNotes: {
      type: String,
      trim: true,
      maxlength: [2000, 'Review notes cannot exceed 2000 characters'],
    },
    actionTaken: {
      type: String,
      trim: true,
      maxlength: [500, 'Action description cannot exceed 500 characters'],
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes
reportSchema.index({ reportedContent: 1, reportedBy: 1 }, { unique: true });
reportSchema.index({ status: 1, createdAt: -1 });
reportSchema.index({ contentType: 1, status: 1 });

const Report = mongoose.model<IReport>('Report', reportSchema);

export default Report;
