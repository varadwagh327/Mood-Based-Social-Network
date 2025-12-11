import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { postService, Post, MoodType, CreatePostData } from '@/services/post.service';

interface PostState {
  posts: Post[];
  currentPost: Post | null;
  isLoading: boolean;
  error: string | null;
  filter: MoodType | null;
}

const initialState: PostState = {
  posts: [],
  currentPost: null,
  isLoading: false,
  error: null,
  filter: null,
};

export const fetchPosts = createAsyncThunk(
  'posts/fetchPosts',
  async (mood: MoodType | undefined, { rejectWithValue }) => {
    try {
      const posts = await postService.getPosts(mood);
      return posts; // Already extracted in service
    } catch (error: any) {
      const errorMessage = error.message || error.response?.data?.message || 'Failed to fetch posts';
      return rejectWithValue(errorMessage);
    }
  }
);

export const createPost = createAsyncThunk(
  'posts/createPost',
  async (postData: CreatePostData, { rejectWithValue }) => {
    try {
      const post = await postService.createPost(postData);
      return post; // Already extracted in service
    } catch (error: any) {
      const errorMessage = error.message || error.response?.data?.message || 'Failed to create post';
      return rejectWithValue(errorMessage);
    }
  }
);

export const likePost = createAsyncThunk(
  'posts/likePost',
  async (postId: string, { rejectWithValue }) => {
    try {
      const post = await postService.likePost(postId);
      return post; // Already extracted in service
    } catch (error: any) {
      const errorMessage = error.message || error.response?.data?.message || 'Failed to like post';
      return rejectWithValue(errorMessage);
    }
  }
);

export const deletePost = createAsyncThunk(
  'posts/deletePost',
  async (postId: string, { rejectWithValue }) => {
    try {
      await postService.deletePost(postId);
      return postId;
    } catch (error: any) {
      const errorMessage = error.message || error.response?.data?.message || 'Failed to delete post';
      return rejectWithValue(errorMessage);
    }
  }
);

const postSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {
    setFilter: (state, action: PayloadAction<MoodType | null>) => {
      state.filter = action.payload;
    },
    clearPosts: (state) => {
      state.posts = [];
      state.currentPost = null;
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch posts
      .addCase(fetchPosts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.posts = action.payload;
        state.error = null;
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Create post
      .addCase(createPost.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createPost.fulfilled, (state, action) => {
        state.isLoading = false;
        state.posts.unshift(action.payload);
        state.error = null;
      })
      .addCase(createPost.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Like post
      .addCase(likePost.pending, (state) => {
        state.error = null;
      })
      .addCase(likePost.fulfilled, (state, action) => {
        const index = state.posts.findIndex(p => p._id === action.payload._id);
        if (index !== -1) {
          state.posts[index] = action.payload;
        }
      })
      .addCase(likePost.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      // Delete post
      .addCase(deletePost.pending, (state) => {
        state.error = null;
      })
      .addCase(deletePost.fulfilled, (state, action) => {
        state.posts = state.posts.filter(p => p._id !== action.payload);
      })
      .addCase(deletePost.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { setFilter, clearPosts, clearError } = postSlice.actions;
export default postSlice.reducer;
