import axios from 'axios';

// Use environment variable for production API URL, fallback to local proxy
const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem('token');
      if (!window.location.pathname.includes('/admin/login')) {
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (email, password, name) => api.post('/auth/register', { email, password, name }),
  me: () => api.get('/auth/me')
};

// Categories API
export const categoriesAPI = {
  getAll: () => api.get('/categories'),
  getAdmin: () => api.get('/admin/categories'),
  create: (data) => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      if (data[key] !== undefined && data[key] !== null) {
        formData.append(key, data[key]);
      }
    });
    return api.post('/admin/categories', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  update: (id, data) => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      if (data[key] !== undefined && data[key] !== null) {
        formData.append(key, data[key]);
      }
    });
    return api.put(`/admin/categories/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  delete: (id) => api.delete(`/admin/categories/${id}`)
};

// Products API
export const productsAPI = {
  getAll: (params = {}) => api.get('/products', { params }),
  getBySlug: (slug) => api.get(`/products/${slug}`),
  getAdmin: (params = {}) => api.get('/admin/products', { params }),
  create: (data) => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      if (key === 'images' && Array.isArray(data[key])) {
        data[key].forEach(file => formData.append('images', file));
      } else if (data[key] !== undefined && data[key] !== null) {
        formData.append(key, data[key]);
      }
    });
    return api.post('/admin/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  update: (id, data) => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      if (key === 'images' && Array.isArray(data[key])) {
        data[key].forEach(file => formData.append('images', file));
      } else if (data[key] !== undefined && data[key] !== null) {
        formData.append(key, data[key]);
      }
    });
    return api.put(`/admin/products/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  delete: (id) => api.delete(`/admin/products/${id}`),
  deleteImage: (id, imageUrl) => api.delete(`/admin/products/${id}/images`, { data: { imageUrl } })
};

// Content Pages API
export const pagesAPI = {
  getBySlug: (slug) => api.get(`/pages/${slug}`),
  getAdmin: () => api.get('/admin/pages'),
  create: (data) => api.post('/admin/pages', data),
  update: (id, data) => api.put(`/admin/pages/${id}`, data),
  delete: (id) => api.delete(`/admin/pages/${id}`)
};

// Settings API
export const settingsAPI = {
  getAll: () => api.get('/settings'),
  getAdmin: () => api.get('/admin/settings'),
  update: (key, value, type = 'string') => {
    if (value instanceof File) {
      const formData = new FormData();
      formData.append('value', value);
      formData.append('type', type);
      return api.put(`/admin/settings/${key}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    }
    return api.put(`/admin/settings/${key}`, { value, type });
  },
  uploadLogo: (file) => {
    const formData = new FormData();
    formData.append('logo', file);
    return api.post('/admin/upload-logo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }
};

// Orders API
export const ordersAPI = {
  create: (data) => api.post('/orders', data),
  getAdmin: (params = {}) => api.get('/admin/orders', { params }),
  update: (id, data) => api.put(`/admin/orders/${id}`, data)
};

// Dashboard API
export const dashboardAPI = {
  getStats: () => api.get('/admin/dashboard')
};

export default api;