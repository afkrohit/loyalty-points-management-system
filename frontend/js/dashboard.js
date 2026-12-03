// ============================================================
// js/dashboard.js - Dashboard page logic
// ============================================================

const API = '/api';

// Update backend connection status
function updateSystemStatus(isOnline) {
  const status = document.getElementById('system-status');

  if (isOnline) {
    status.className = 'badge bg-success px-3 py-2';
    status.textContent = '🟢 System Online';
  } else {
    status.className = 'badge bg-danger px-3 py-2';
    status.textContent = '🔴 System Offline';
  }
}

// Show a toast notification

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');

  const icons = {
    success: 'bi-check-circle-fill',
    error: 'bi-x-circle-fill',
    info: 'bi-info-circle-fill'
  };

  const toast = document.createElement('div');
  toast.className = `toast-msg ${type}`;

  const icon = document.createElement('i');
  icon.className = `bi ${icons[type] || icons.info}`;

  const text = document.createElement('span');
  text.textContent = String(message);

  toast.appendChild(icon);
  toast.appendChild(text);

  container.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short',
    hour: '2-digit', minute: '2-digit', hour12: true
  });
}

function formatNumber(n) {
  return Number(n).toLocaleString('en-IN');
}
function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}

// Load dashboard statistics from the API
async function loadDashboard() {
      const statsRow = document.getElementById('stats-row');

    statsRow.innerHTML = `
      <div class="col-12 text-center py-5">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="text-muted mt-2">Loading dashboard data...</p>
      </div>
    `;
  try {
    const res = await fetch(`${API}/dashboard/stats`);

  if (!res.ok) {
    throw new Error(`Server error: ${res.status}`);
  }

  const data = await res.json();

    if (!data.success) throw new Error(data.message);
    updateSystemStatus(true);

    const s = data.data.stats;

    // Build stat cards (3 per row on desktop so labels and values never truncate)
    document.getElementById('stats-row').innerHTML = `
      <div class="col-12 col-sm-6 col-lg-4">
        <div class="stat-card">
          <div class="stat-icon purple"><i class="bi bi-people-fill"></i></div>
          <div class="stat-info">
            <div class="stat-label">Total Customers</div>
            <div class="stat-value">${formatNumber(s.total_customers)}</div>
          </div>
        </div>
      </div>
      <div class="col-12 col-sm-6 col-lg-4">
        <div class="stat-card">
          <div class="stat-icon blue"><i class="bi bi-cart-fill"></i></div>
          <div class="stat-info">
            <div class="stat-label">Total Purchases</div>
            <div class="stat-value">${formatNumber(s.total_purchases)}</div>
          </div>
        </div>
      </div>
      <div class="col-12 col-sm-6 col-lg-4">
        <div class="stat-card">
          <div class="stat-icon green"><i class="bi bi-coin"></i></div>
          <div class="stat-info">
            <div class="stat-label">Points Earned</div>
            <div class="stat-value">${formatNumber(s.total_points_earned)}</div>
          </div>
        </div>
      </div>
      <div class="col-12 col-sm-6 col-lg-4">
        <div class="stat-card">
          <div class="stat-icon orange"><i class="bi bi-ticket-perforated-fill"></i></div>
          <div class="stat-info">
            <div class="stat-label">Points Redeemed</div>
            <div class="stat-value">${formatNumber(s.total_points_redeemed)}</div>
          </div>
        </div>
      </div>
      <div class="col-12 col-sm-6 col-lg-4">
        <div class="stat-card">
          <div class="stat-icon red"><i class="bi bi-gift-fill"></i></div>
          <div class="stat-info">
            <div class="stat-label">Active Rewards</div>
            <div class="stat-value">${formatNumber(s.total_active_rewards)}</div>
          </div>
        </div>
      </div>
      <div class="col-12 col-sm-6 col-lg-4">
        <div class="stat-card">
          <div class="stat-icon indigo"><i class="bi bi-currency-rupee"></i></div>
          <div class="stat-info">
            <div class="stat-label">Total Revenue</div>
            <div class="stat-value">₹${formatNumber(Math.floor(s.total_purchase_amount))}</div>
          </div>
        </div>
      </div>
    `;

    // Recent transactions table
    const txBody = document.getElementById('recent-tx-body');
    if (data.data.recentTransactions.length === 0) {
      txBody.innerHTML = `<tr><td colspan="5"><div class="empty-state"><i class="bi bi-inbox"></i><p>No transactions yet</p></div></td></tr>`;
    } else {
      txBody.innerHTML = data.data.recentTransactions.map(tx => {
        const typeClass = tx.type === 'EARN' ? 'earn' : tx.type === 'REDEEM' ? 'redeem' : 'adjust';
       const displayType = escapeHTML(tx.type === 'ADMIN_ADJUSTMENT' ? 'ADJUST' : tx.type);
        return `
        <tr>
          <td>
            <div class="d-flex align-items-center gap-2 text-nowrap">
              <div class="avatar">${escapeHTML(tx.customer_name.charAt(0))}</div>
              <span class="fw-semibold text-dark">${escapeHTML(tx.customer_name)}</span>
            </div>
          </td>
          <td><span class="badge-${typeClass}">${displayType}</span></td>
          <td class="${tx.points > 0 ? 'text-success' : 'text-danger'} fw-bold text-nowrap">${tx.points > 0 ? '+' : ''}${tx.points}</td>
          <td class="text-muted text-truncate" style="max-width:180px;" title="${escapeHTML(tx.description)}">${escapeHTML(tx.description)}</td>
          <td class="text-muted text-nowrap">${formatDate(tx.created_at)}</td>
        </tr>
      `;
      }).join('');
    }

    // Recent purchases
    const purchaseBody = document.getElementById('recent-purchases-body');
    if (data.data.recentPurchases.length === 0) {
      purchaseBody.innerHTML = `<tr><td colspan="4"><div class="empty-state"><i class="bi bi-inbox"></i><p>No purchases yet</p></div></td></tr>`;
    } else {
      purchaseBody.innerHTML = data.data.recentPurchases.map(p => `
        <tr>
          <td>
            <div class="d-flex align-items-center gap-2 text-nowrap">
              <div class="avatar">${escapeHTML(p.customer_name.charAt(0))}</div>
              <span class="fw-semibold text-dark">${escapeHTML(p.customer_name)}</span>
            </div>
          </td>
          <td class="fw-bold text-nowrap">₹${formatNumber(p.amount)}</td>
          <td><span class="badge-earn text-nowrap">+${p.points_earned} pts</span></td>
          <td class="text-muted text-nowrap">${formatDate(p.purchase_date)}</td>
        </tr>
      `).join('');
    }

  } catch (err) {
    updateSystemStatus(false);
  const statsRow = document.getElementById('stats-row');

  statsRow.innerHTML = `
    <div class="col-12 text-center py-4">
      <i class="bi bi-exclamation-circle text-danger fs-2"></i>
      <p class="text-muted mt-2">Unable to load dashboard data.</p>
      <button class="btn btn-primary btn-sm" onclick="loadDashboard()">
        <i class="bi bi-arrow-clockwise me-1"></i> Try Again
      </button>
    </div>
  `;

  showToast('Failed to load dashboard: ' + err.message, 'error');
  console.error(err);
}
}
// Refresh dashboard without reloading the page
async function refreshDashboard() {
  const button = document.getElementById('refresh-dashboard');

  button.disabled = true;
  button.innerHTML = `
    <span class="spinner-border spinner-border-sm me-1"></span>
    Refreshing...
  `;

  try {
    await loadDashboard();
  } finally {
    button.disabled = false;
    button.innerHTML = `
      <i class="bi bi-arrow-clockwise me-1"></i>
      Refresh
    `;
  }
}
document.addEventListener('DOMContentLoaded', loadDashboard);
