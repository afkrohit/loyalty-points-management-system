// ============================================================
// js/rewards.js - Rewards management page logic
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
  setTimeout(() => toast.remove(), 4000);
}

let rewardsData = [];

async function loadRewards() {
  document.getElementById('rewards-tbody').innerHTML =
    `<tr><td colspan="7" class="text-center py-4"><div class="spinner"></div></td></tr>`;
  try {
    const res  = await fetch(`${API}/rewards`);
    const data = await res.json();
    rewardsData = data.data || [];

    if (rewardsData.length === 0) {
      document.getElementById('rewards-tbody').innerHTML =
        `<tr><td colspan="7"><div class="empty-state"><i class="bi bi-gift"></i><p>No rewards created yet. Add your first reward!</p></div></td></tr>`;
      return;
    }

    document.getElementById('rewards-tbody').innerHTML = rewardsData.map((r, i) => `
      <tr>
        <td class="text-muted text-nowrap">${i + 1}</td>
        <td class="fw-semibold text-dark text-nowrap">${r.name}</td>
        <td class="text-muted text-truncate" style="max-width:240px;" title="${r.description || ''}">${r.description || '—'}</td>
        <td class="text-nowrap"><span class="points-badge"><i class="bi bi-coin"></i> ${r.points_required} pts</span></td>
        <td class="text-nowrap">
          <span class="${r.stock <= 5 ? 'text-danger fw-bold' : ''}">
            ${r.stock} ${r.stock <= 5 && r.stock > 0 ? '⚠️' : r.stock === 0 ? '❌' : ''}
          </span>
        </td>
        <td class="text-nowrap">${r.is_active ? '<span class="badge-active">Active</span>' : '<span class="badge-inactive">Inactive</span>'}</td>
        <td class="text-nowrap">
          <div class="d-flex gap-1">
            <button class="btn btn-sm btn-warning" onclick="openEditRewardModal(${r.reward_id})" title="Edit">
              <i class="bi bi-pencil"></i>
            </button>
            <button class="btn btn-sm btn-danger" onclick="deleteReward(${r.reward_id}, '${r.name}')" title="Delete">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    showToast('Failed to load rewards', 'error');
  }
}

async function addReward() {
  const name            = document.getElementById('add-reward-name').value.trim();
  const description     = document.getElementById('add-reward-desc').value.trim();
  const points_required = document.getElementById('add-reward-points').value;
  const stock           = document.getElementById('add-reward-stock').value;

  if (!name || !points_required) { showToast('Name and Points Required are mandatory', 'error'); return; }
  if (parseInt(points_required) <= 0) { showToast('Points must be greater than 0', 'error'); return; }

  try {
    const res  = await fetch(`${API}/rewards`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, description, points_required: parseInt(points_required), stock: parseInt(stock) || 0 })
    });
    const data = await res.json();
    if (!data.success) { showToast(data.message, 'error'); return; }

    showToast(data.message, 'success');
    bootstrap.Modal.getInstance(document.getElementById('addRewardModal')).hide();
    document.getElementById('add-reward-name').value = '';
    document.getElementById('add-reward-desc').value = '';
    document.getElementById('add-reward-points').value = '';
    document.getElementById('add-reward-stock').value = '';
    loadRewards();
  } catch (err) {
    showToast('Failed to add reward', 'error');
  }
}

function openEditRewardModal(id) {
  const r = rewardsData.find(r => r.reward_id === id);
  if (!r) return;
  document.getElementById('edit-reward-id').value     = r.reward_id;
  document.getElementById('edit-reward-name').value   = r.name;
  document.getElementById('edit-reward-desc').value   = r.description || '';
  document.getElementById('edit-reward-points').value = r.points_required;
  document.getElementById('edit-reward-stock').value  = r.stock;
  document.getElementById('edit-reward-active').checked = !!r.is_active;
  new bootstrap.Modal(document.getElementById('editRewardModal')).show();
}

async function updateReward() {
  const id              = document.getElementById('edit-reward-id').value;
  const name            = document.getElementById('edit-reward-name').value.trim();
  const description     = document.getElementById('edit-reward-desc').value.trim();
  const points_required = document.getElementById('edit-reward-points').value;
  const stock           = document.getElementById('edit-reward-stock').value;
  const is_active       = document.getElementById('edit-reward-active').checked ? 1 : 0;

  if (!name || !points_required) { showToast('Name and Points Required are mandatory', 'error'); return; }

  try {
    const res  = await fetch(`${API}/rewards/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, description, points_required: parseInt(points_required), stock: parseInt(stock), is_active })
    });
    const data = await res.json();
    if (!data.success) { showToast(data.message, 'error'); return; }

    showToast(data.message, 'success');
    bootstrap.Modal.getInstance(document.getElementById('editRewardModal')).hide();
    loadRewards();
  } catch (err) {
    showToast('Failed to update reward', 'error');
  }
}

async function deleteReward(id, name) {
  if (!confirm(`Delete reward "${name}"? This cannot be undone.`)) return;
  try {
    const res  = await fetch(`${API}/rewards/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!data.success) { showToast(data.message, 'error'); return; }
    showToast(data.message, 'success');
    loadRewards();
  } catch (err) {
    showToast('Failed to delete reward', 'error');
  }
}

document.addEventListener('DOMContentLoaded', loadRewards);
