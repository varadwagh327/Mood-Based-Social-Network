import api from '@/lib/axios';

export const analyticsService = {
  async getMoodAnalytics(period: 'week' | 'month' | 'year' = 'week') {
    const response = await api.get('/analytics/mood', {
      params: { period },
    });
    return response.data;
  },

  async getUserStats() {
    const response = await api.get('/analytics/user/stats');
    return response.data;
  },
};
