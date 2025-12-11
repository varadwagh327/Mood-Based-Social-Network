import mongoose, { Document, Schema } from 'mongoose';
import { MoodType } from './User.model';

export interface IComment {
  author: mongoose.Types.ObjectId;
  text: string;
  createdAt: Date;
}

export interface IPost extends Document {
  author: mongoose.Types.ObjectId;
  text: string;
  mood: MoodType;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  isAnonymous: boolean;
  likes: mongoose.Types.ObjectId[];
  comments: IComment[];
  shares: number;
  isReported: boolean;
  reportCount: number;
  isHidden: boolean;
  hiddenReason?: string;
  tags: string[];
  visibility: 'public' | 'followers' | 'private';
  createdAt: Date;
  updatedAt: Date;
}

const commentSchema = new Schema<IComment>(
  {
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    text: {
      type: String,
      required: [true, 'Comment text is required'],
      trim: true,
      minlength: [1, 'Comment must be at least 1 character'],
      maxlength: [500, 'Comment cannot exceed 500 characters'],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    _id: true,
  }
);

const postSchema = new Schema<IPost>(
  {
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    text: {
      type: String,
      required: [true, 'Post text is required'],
      trim: true,
      minlength: [1, 'Post must be at least 1 character'],
      maxlength: [5000, 'Post cannot exceed 5000 characters'],
    },
    mood: {
      type: String,
      enum: {
        values: ['happy', 'sad', 'excited', 'angry', 'neutral'],
        message: '{VALUE} is not a valid mood',
      },
      required: [true, 'Mood is required'],
      index: true,
    },
    mediaUrl: {
      type: String,
      default: null,
      validate: {
        validator: function(v: string) {
          return !v || /^https?:\/\/.+/.test(v);
        },
        message: 'Media URL must be a valid URL',
      },
    },
    mediaType: {
      type: String,
      enum: ['image', 'video'],
      default: null,
    },
    isAnonymous: {
      type: Boolean,
      default: false,
      index: true,
    },
    likes: [{
      type: Schema.Types.ObjectId,
      ref: 'User',
    }],
    comments: [commentSchema],
    shares: {
      type: Number,
      default: 0,
      min: 0,
    },
    isReported: {
      type: Boolean,
      default: false,
      index: true,
    },
    reportCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isHidden: {
      type: Boolean,
      default: false,
      index: true,
    },
    hiddenReason: {
      type: String,
      trim: true,
    },
    tags: [{
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 30,
    }],
    visibility: {
      type: String,
      enum: ['public', 'followers', 'private'],
      default: 'public',
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Compound indexes for common queries
postSchema.index({ mood: 1, createdAt: -1 });
postSchema.index({ author: 1, createdAt: -1 });
postSchema.index({ isHidden: 1, createdAt: -1 });
postSchema.index({ visibility: 1, mood: 1, createdAt: -1 });
postSchema.index({ tags: 1 });

// Text index for search
postSchema.index({ text: 'text', tags: 'text' });

// Virtual for like count
postSchema.virtual('likeCount').get(function() {
  return this.likes?.length || 0;
});

// Virtual for comment count
postSchema.virtual('commentCount').get(function() {
  return this.comments?.length || 0;
});

// Pre-save middleware to validate media
postSchema.pre('save', function(next) {
  // If mediaUrl exists, mediaType must be set
  if (this.mediaUrl && !this.mediaType) {
    next(new Error('Media type is required when media URL is provided'));
  }
  
  // Limit tags to 10
  if (this.tags && this.tags.length > 10) {
    this.tags = this.tags.slice(0, 10);
  }
  
  next();
});

// Method to check if user has liked the post
postSchema.methods.hasUserLiked = function(userId: mongoose.Types.ObjectId): boolean {
  return this.likes.some((like: mongoose.Types.ObjectId) => like.equals(userId));
};

// Static method to get trending posts
postSchema.statics.getTrending = async function(
  mood?: MoodType,
  limit: number = 20
): Promise<IPost[]> {
  const query: any = {
    isHidden: false,
    visibility: 'public',
  };

  if (mood) {
    query.mood = mood;
  }

  return this.find(query)
    .populate('author', 'name avatar')
    .sort({ likes: -1, createdAt: -1 })
    .limit(limit);
};

const Post = mongoose.model<IPost>('Post', postSchema);

export default Post;
