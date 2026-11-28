/**
 * Smart Mentor - API and State Helper
 */
const API_BASE = 'http://localhost:8080';

const SmartMentorAPI = {
  // Local storage management
  getStudentId: () => localStorage.getItem('studentId'),
  getStudentName: () => localStorage.getItem('studentName'),
  setSession: (studentId, studentName) => {
    localStorage.setItem('studentId', studentId);
    if (studentName) localStorage.setItem('studentName', studentName);
  },
  clearSession: () => {
    localStorage.removeItem('studentId');
    localStorage.removeItem('studentName');
  },
  isAuthenticated: () => !!localStorage.getItem('studentId'),

  // API operations
  async getUsers() {
    const res = await fetch(`${API_BASE}/users`);
    if (!res.ok) {
      throw new Error(`Failed to fetch users: HTTP ${res.status}`);
    }
    return await res.json();
  },

  async getUserById(id) {
    const res = await fetch(`${API_BASE}/users/${id}`);
    if (!res.ok) {
      throw new Error(`Failed to fetch user ${id}: HTTP ${res.status}`);
    }
    return await res.json();
  },

  async createUser(userData) {
    const res = await fetch(`${API_BASE}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(errText || `Failed to create user: HTTP ${res.status}`);
    }
    return await res.json().catch(() => ({}));
  },

  async updateUser(id, userData) {
    const res = await fetch(`${API_BASE}/users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(errText || `Failed to update user: HTTP ${res.status}`);
    }
    return await res.json().catch(() => ({}));
  },

  async deleteUser(id) {
    const res = await fetch(`${API_BASE}/users/${id}`, {
      method: 'DELETE'
    });
    if (!res.ok) {
      throw new Error(`Failed to delete user: HTTP ${res.status}`);
    }
    return true;
  },

  // Helper to extract last name or first name cleanly
  getLastName(fullName) {
    if (!fullName) return 'User';
    const parts = fullName.trim().split(/\s+/);
    return parts.length > 1 ? parts[parts.length - 1] : parts[0];
  },

  // Notification toast alert
  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container') || (() => {
      const el = document.createElement('div');
      el.id = 'toast-container';
      el.className = 'fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none';
      document.body.appendChild(el);
      return el;
    })();

    const toast = document.createElement('div');
    const bgColors = {
      success: 'bg-emerald-600 text-white',
      error: 'bg-rose-600 text-white',
      warning: 'bg-amber-500 text-white',
      info: 'bg-slate-800 text-white'
    };
    const icons = {
      success: 'fa-check-circle',
      error: 'fa-circle-exclamation',
      warning: 'fa-triangle-exclamation',
      info: 'fa-info-circle'
    };

    toast.className = `${bgColors[type] || bgColors.info} px-5 py-3.5 rounded-xl shadow-2xl flex items-center space-x-3 text-sm font-medium transition-all transform translate-y-4 opacity-0 pointer-events-auto`;
    toast.innerHTML = `<i class="fa-solid ${icons[type] || icons.info} text-lg"></i><span>${message}</span>`;
    container.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.remove('translate-y-4', 'opacity-0');
      toast.classList.add('translate-y-0', 'opacity-100');
    });

    setTimeout(() => {
      toast.classList.add('opacity-0', 'translate-y-4');
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }
};
