const TOKEN_KEY = 'beiruan_admin_token';

export function getAdminToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setAdminToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(url, options = {}) {
  const token = getAdminToken();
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
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export const adminApi = {
  login: (username, password) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  me: () => request('/api/auth/me'),
  getStats: () => request('/api/admin/stats'),
  getVideos: () => request('/api/admin/videos'),
  createVideo: (payload) =>
    request('/api/admin/videos', { method: 'POST', body: JSON.stringify(payload) }),
  updateVideo: (id, payload) =>
    request(`/api/admin/videos/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteVideo: (id) => request(`/api/admin/videos/${id}`, { method: 'DELETE' }),
  getCategories: () => request('/api/admin/categories'),
  createCategory: (payload) =>
    request('/api/admin/categories', { method: 'POST', body: JSON.stringify(payload) }),
  deleteCategory: (id) => request(`/api/admin/categories/${id}`, { method: 'DELETE' }),
  getUsers: () => request('/api/admin/users'),
  updateUserStatus: (id, status) =>
    request(`/api/admin/users/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  uploadFile: (type, file) => {
    const fd = new FormData();
    fd.append('file', file);
    return request(`/api/admin/upload/${type}`, { method: 'POST', body: fd });
  },
};
