// SportBooker Admin - API Utility
const API_BASE = window.location.origin + "/api";

const api = {
  token: localStorage.getItem("sb_token"),
  user: JSON.parse(localStorage.getItem("sb_user") || "null"),

  setAuth(data) {
    this.token = data.token;
    this.user = data;
    localStorage.setItem("sb_token", data.token);
    localStorage.setItem("sb_user", JSON.stringify(data));
  },

  clearAuth() {
    this.token = null;
    this.user = null;
    localStorage.removeItem("sb_token");
    localStorage.removeItem("sb_user");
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
      window.location.href = "/admin/index.html";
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

// Toast notifications
function showToast(message, type = "success") {
  let container = document.querySelector(".toast-container");
  if (!container) {
    container = document.createElement("div");
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const icons = { success: "✅", error: "❌", warning: "⚠️" };
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type] || ""}</span><span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(100%)";
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Format currency VND
function formatVND(amount) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
}

// Format date
function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

// Check auth
function requireAuth() {
  if (!api.token || !api.user) {
    window.location.href = "/admin/index.html";
    return false;
  }
  return true;
}

// Status badge HTML
function statusBadge(status) {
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
  return `<span class="badge ${map[status] || ""}">${labels[status] || status}</span>`;
}

function sportBadge(type) {
  if (type === "FOOTBALL")
    return '<span class="badge badge-football">⚽ Bóng đá</span>';
  if (type === "BADMINTON")
    return '<span class="badge badge-badminton">🏸 Cầu lông</span>';
  return type;
}

// Update sidebar user info
function updateUserInfo() {
  const el = document.getElementById("userInfo");
  if (el && api.user) {
    el.innerHTML = `
      <div class="user-avatar">${api.user.full_name?.charAt(0) || "U"}</div>
      <div class="user-details">
        <h4>${api.user.full_name}</h4>
        <p>${api.user.role === "OWNER" ? "Chủ sân" : "Admin"}</p>
      </div>
    `;
  }
}

// Logout
function logout() {
  api.clearAuth();
  window.location.href = "/admin/index.html";
}
