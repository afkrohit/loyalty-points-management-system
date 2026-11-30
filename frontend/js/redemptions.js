// ============================================================
// js/redemptions.js - Redemption management page logic
// ============================================================

const API = 'http://localhost:3000/api';

function toggleSidebar() { document.getElementById('sidebar').classList.toggle('open'); }

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const icons = { success: 'bi-check-circle-fill', error: 'bi-x-circle-fill', info: 'bi-info-circle-fill' };
  const toast = document.createElement('div');
  toast.className = `toast-msg ${type}`;
  toast.innerHTML = `<i class="bi ${icons[type] || icons.info}"></i> ${message}`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 5000);
}

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

let rewardsCache = [];

async function loadCustomersDropdown() {
  const select = document.getElementById('redeem-customer');
  try {
    const res  = await fetch(`${API}/customers`);
    const data = await res.json();
    select.innerHTML = `<option value="">-- Choose Customer --</option>` +
      (data.data || []).map(c => `<option value="${c.customer_id}">${c.name} (${c.phone})</option>`).join('');
  } catch { showToast('Failed to load customers', 'error'); }
}

async function loadRewardsDropdown() {
  const select = document.getElementById('redeem-reward');
  try {
    const res  = await fetch(`${API}/rewards?active=true`);
    const data = await res.json();
    rewardsCache = (data.data || []).filter(r => r.is_active && r.stock > 0);
    select.innerHTML = `<option value="">-- Choose Reward --</option>` +
      rewardsCache.map(r => `<option value="${r.reward_id}">${r.name} (${r.points_required} pts) — ${r.stock} left</option>`).join('');
  } catch { showToast('Failed to load rewards', 'error'); }
}

async function loadRedeemBalance() {
  const id = document.getElementById('redeem-customer').value;
  const infoEl = document.getElementById('redeem-balance-info');
  if (!id) { infoEl.style.display = 'none'; return; }
  try {
    const res  = await fetch(`${API}/customers/${id}/balance`);
    const data = await res.json();
    document.getElementById('redeem-balance-val').textContent = data.data.balance;
    infoEl.style.display = 'block';
  } catch { /* ignore */ }
}

function showRewardDetails() {
  const rewardId = parseInt(document.getElementById('redeem-reward').value);
  const box = document.getElementById('reward-detail-box');
  if (!rewardId) { box.style.display = 'none'; return; }
  const r = rewardsCache.find(r => r.reward_id === rewardId);
  if (!r) { box.style.display = 'none'; return; }
  document.getElementById('rd-points').textContent = r.points_required + ' points';
  document.getElementById('rd-stock').textContent  = r.stock + ' units left';
  document.getElementById('rd-desc').textContent   = r.description || 'No description';
  box.style.display = 'block';
}

async function redeemReward() {
  const customer_id = document.getElementById('redeem-customer').value;
  const reward_id   = document.getElementById('redeem-reward').value;
  const notes       = document.getElementById('redeem-notes').value.trim();

  if (!customer_id) { showToast('Please select a customer', 'error'); return; }
  if (!reward_id)   { showToast('Please select a reward', 'error'); return; }

  try {
    const res  = await fetch(`${API}/redemptions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customer_id, reward_id, notes })
    });
    const data = await res.json();

    if (!data.success) {
      showToast(data.message, 'error');
      return;
    }

    showToast(data.message, 'success');

    // Reset form
    document.getElementById('redeem-customer').value = '';
    document.getElementById('redeem-reward').value   = '';
    document.getElementById('redeem-notes').value    = '';
    document.getElementById('redeem-balance-info').style.display  = 'none';
    document.getElementById('reward-detail-box').style.display    = 'none';

    // Refresh all data
    loadRedemptions();
    loadRewardsDropdown();
  } catch (err) {
    showToast('Failed to process redemption', 'error');
  }
}

async function loadRedemptions() {
  document.getElementById('redemptions-tbody').innerHTML =
    `<tr><td colspan="6" class="text-center py-4"><div class="spinner"></div></td></tr>`;
  try {
    const res  = await fetch(`${API}/redemptions`);
    const data = await res.json();
    const redemptions = data.data || [];

    if (redemptions.length === 0) {
      document.getElementById('redemptions-tbody').innerHTML =
        `<tr><td colspan="6"><div class="empty-state"><i class="bi bi-ticket-perforated"></i><p>No redemptions yet</p></div></td></tr>`;
      return;
    }

    document.getElementById('redemptions-tbody').innerHTML = redemptions.map((r, i) => `
      <tr>
        <td class="text-muted text-nowrap">${i + 1}</td>
        <td class="text-nowrap">
          <div class="d-flex align-items-center gap-2">
            <div class="avatar">${r.customer_name.charAt(0)}</div>
            <span class="fw-semibold text-dark">${r.customer_name}</span>
          </div>
        </td>
        <td class="fw-semibold text-nowrap">${r.reward_name}</td>
        <td class="text-nowrap"><span class="badge-redeem">-${r.points_used} pts</span></td>
        <td class="text-nowrap">
          <span class="badge ${r.status === 'COMPLETED' ? 'bg-success' : r.status === 'CANCELLED' ? 'bg-danger' : 'bg-warning'} text-white">
            ${r.status}
          </span>
        </td>
        <td class="text-muted text-nowrap">${formatDate(r.redemption_date)}</td>
      </tr>
    `).join('');
  } catch (err) {
    showToast('Failed to load redemptions', 'error');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadCustomersDropdown();
  loadRewardsDropdown();
  loadRedemptions();
});
