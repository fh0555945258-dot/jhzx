const USER_TOKEN_KEY = 'beiruan_user_token';

export function getUserToken() {
  return localStorage.getItem(USER_TOKEN_KEY) || '';
}

export function setUserToken(token) {
  if (token) {
    localStorage.setItem(USER_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(USER_TOKEN_KEY);
  }
}

async function request(url, options = {}) {
  const token = getUserToken();
  const headers = {
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(url, { ...options, headers });

  if (!res.ok) {
    let message = `请求失败 (${res.status})`;
    try {
      const data = await res.json();
      if (data?.error) message = data.error;
    } catch {
      // ignore
    }
    throw new Error(message);
  }

  return res.json();
}

export const api = {
  register: (payload) =>
    request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/api/auth/me'),
  getCategories: () => request('/api/categories'),
  getVideos: ({ category = 'all', q = '' } = {}) => {
    const params = new URLSearchParams();
    if (category && category !== 'all') params.set('category', category);
    if (q.trim()) params.set('q', q.trim());
    const qs = params.toString();
    return request(`/api/videos${qs ? `?${qs}` : ''}`);
  },
  getVideoDetail: (id) => request(`/api/videos/${id}`),
  recordView: (id) => request(`/api/videos/${id}/view`, { method: 'POST' }),
};
