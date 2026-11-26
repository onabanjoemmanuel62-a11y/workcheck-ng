const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(endpoint, options = {}) {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Something went wrong. Please try again.');
  }
  return data;
}

export const api = {
  getFeed: () => request('/reviews/feed'),

  getCompanies: (search = '') =>
    request(`/companies${search ? `?search=${encodeURIComponent(search)}` : ''}`),

  getCompanyProfile: (slug) => request(`/companies/${slug}`),

  submitReview: (payload) =>
    request('/reviews', { method: 'POST', body: JSON.stringify(payload) }),

  upvoteReview: (id) => request(`/reviews/${id}/upvote`, { method: 'POST' }),

  reportReview: (id) => request(`/reviews/${id}/report`, { method: 'POST' }),

  getComments: (reviewId) => request(`/comments/${reviewId}`),

  postComment: (reviewId, payload) =>
    request(`/comments/${reviewId}`, { method: 'POST', body: JSON.stringify(payload) }),

  reportComment: (id) => request(`/comments/${id}/report`, { method: 'POST' }),
};