// SportBooker Mobile - API Utility
const API_BASE = window.location.origin + "/api";

const api = {
  token: localStorage.getItem("sb_player_token"),
  user: JSON.parse(localStorage.getItem("sb_player_user") || "null"),

  setAuth(data) {
    this.token = data.token;
    this.user = data;
    localStorage.setItem("sb_player_token", data.token);
    localStorage.setItem("sb_player_user", JSON.stringify(data));
  },

  clearAuth() {
    this.token = null;
    this.user = null;
    localStorage.removeItem("sb_player_token");
    localStorage.removeItem("sb_player_user");
  },

  async request(url, options = {}) {
    const headers = { "Content-Type": "application/json" };
    if (this.token) headers["Authorization"] = `Bearer ${this.token}`;

    const res = await fetch(`${API_BASE}${url}`, {
      ...options,
      headers: { ...headers, ...options.headers },
    });

    if (res.status === 401) {
      this.clearAuth();
      window.location.href = "/index.html";
      return;
    }

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Lỗi hệ thống");
    return data;
  },

  get(url) {
    return this.request(url);
  },
  post(url, body) {
    return this.request(url, { method: "POST", body: JSON.stringify(body) });
  },
  put(url, body) {
    return this.request(url, { method: "PUT", body: JSON.stringify(body) });
  },
  delete(url) {
    return this.request(url, { method: "DELETE" });
  },
};

function showToast(message, type = "success") {
  let c = document.querySelector(".toast-container");
  if (!c) {
    c = document.createElement("div");
    c.className = "toast-container";
    document.body.appendChild(c);
  }
  const icons = { success: "✅", error: "❌" };
  const t = document.createElement("div");
  t.className = `toast ${type}`;
  t.innerHTML = `<span>${icons[type] || ""}</span><span>${message}</span>`;
  c.appendChild(t);
  setTimeout(() => {
    t.style.opacity = "0";
    setTimeout(() => t.remove(), 300);
  }, 3000);
}

function formatVND(a) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(a);
}
function formatDate(d) {
  return new Date(d).toLocaleDateString("vi-VN");
}

function requireAuth() {
  if (!api.token) {
    window.location.href = "/index.html";
    return false;
  }
  return true;
}

function statusBadge(s) {
  const map = {
    PENDING: "badge-pending",
    PAID: "badge-paid",
    CANCELLED: "badge-cancelled",
    COMPLETED: "badge-completed",
  };
  const labels = {
    PENDING: "Chờ duyệt",
    PAID: "Đã thanh toán",
    CANCELLED: "Đã hủy",
    COMPLETED: "Hoàn thành",
  };
  return `<span class="badge ${map[s]}">${labels[s] || s}</span>`;
}
