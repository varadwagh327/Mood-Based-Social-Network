import api from '@/lib/axios';

export type MoodType = 'happy' | 'sad' | 'angry' | 'anxious' | 'excited' | 'calm' | 'neutral';

export interface Post {
  _id: string;
  text: string;
  mood: MoodType;
  author: {
    _id: string;
    name: string;
    avatar?: string;
  };
  likes: string[];
  comments: Comment[];
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  _id: string;
  author: {
    _id: string;
    name: string;
    avatar?: string;
  };
  text: string;
  createdAt: string;
}

export interface CreatePostData {
  text: string;
  mood: MoodType;
}

export const postService = {
  async createPost(data: CreatePostData) {
    const response = await api.post('/posts', data);
    return response.data.data.post; // Extract post from data.post
  },

  async getPosts(mood?: MoodType) {
    const params = mood ? { mood } : {};
    const response = await api.get('/posts', { params });
    return response.data.data.posts; // Extract posts array from data.posts
  },

  async getPost(id: string) {
    const response = await api.get(`/posts/${id}`);
    return response.data.data.post; // Extract post from data.post
  },

  async likePost(id: string) {
    const response = await api.post(`/posts/${id}/like`);
    return response.data.data.post; // Extract post from data.post
  },

  async addComment(postId: string, text: string) {
    const response = await api.post(`/posts/${postId}/comments`, { text });
    return response.data.data.post; // Extract post from data.post
  },

  async deletePost(id: string) {
    const response = await api.delete(`/posts/${id}`);
    return response.data;
  },

  async reportPost(postId: string, reason: string) {
    const response = await api.post('/reports', { postId, reason });
    return response.data;
  },
};
