// SportBooker Mobile – API Service
import * as SecureStore from 'expo-secure-store';

// Change this to your computer's LAN IP when testing on a physical device
const API_BASE = 'http://10.0.2.2:5001/api'; // Android emulator default

class ApiService {
  constructor() {
    this.token = null;
    this.user = null;
    this._loaded = false;
  }

  async loadAuth() {
    if (this._loaded) return;
    try {
      const token = await SecureStore.getItemAsync('sb_token');
      const userStr = await SecureStore.getItemAsync('sb_user');
      if (token) this.token = token;
      if (userStr) this.user = JSON.parse(userStr);
    } catch (e) {
      console.log('Failed to load auth:', e);
    }
    this._loaded = true;
  }

  async setAuth(data) {
    this.token = data.token;
    this.user = data;
    await SecureStore.setItemAsync('sb_token', data.token);
    await SecureStore.setItemAsync('sb_user', JSON.stringify(data));
  }

  async clearAuth() {
    this.token = null;
    this.user = null;
    await SecureStore.deleteItemAsync('sb_token');
    await SecureStore.deleteItemAsync('sb_user');
  }

  async request(url, options = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (this.token) headers['Authorization'] = `Bearer ${this.token}`;

    const res = await fetch(`${API_BASE}${url}`, {
      ...options,
      headers: { ...headers, ...options.headers },
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Lỗi hệ thống');
    return data;
  }

  get(url) {
    return this.request(url);
  }

  post(url, body) {
    return this.request(url, { method: 'POST', body: JSON.stringify(body) });
  }

  put(url, body) {
    return this.request(url, { method: 'PUT', body: JSON.stringify(body) });
  }

  delete(url) {
    return this.request(url, { method: 'DELETE' });
  }
}

export const api = new ApiService();

// Helpers
export function formatVND(amount) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount);
}

export function formatDate(d) {
  return new Date(d).toLocaleDateString('vi-VN');
}

export function getStatusInfo(status) {
  const map = {
    PENDING: { label: 'Chờ duyệt', color: '#fdcb6e', bg: 'rgba(253,203,110,0.15)' },
    PAID: { label: 'Đã thanh toán', color: '#00b894', bg: 'rgba(0,184,148,0.15)' },
    CANCELLED: { label: 'Đã hủy', color: '#e17055', bg: 'rgba(225,112,85,0.15)' },
    COMPLETED: { label: 'Hoàn thành', color: '#00cec9', bg: 'rgba(0,206,201,0.15)' },
  };
  return map[status] || { label: status, color: '#a0a0c0', bg: 'rgba(160,160,192,0.15)' };
}

export function getServerBaseUrl() {
  // Strip /api from API_BASE
  return API_BASE.replace('/api', '');
}
