// ============================================================
// js/points.js - Points history page logic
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

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

let allTransactions = [];
let currentFilterType = '';

// Load all customers for the filter dropdown
async function loadCustomersDropdown() {
  const select = document.getElementById('filter-customer');
  try {
    const res  = await fetch(`${API}/customers`);
    const data = await res.json();
    select.innerHTML = `<option value="">All Customers</option>` +
      (data.data || []).map(c => `<option value="${c.customer_id}">${c.name}</option>`).join('');
  } catch { /* ignore */ }
}

// Load all transactions
async function loadAllTransactions() {
  document.getElementById('points-tbody').innerHTML =
    `<tr><td colspan="7" class="text-center py-4"><div class="spinner"></div></td></tr>`;
  try {
    const res  = await fetch(`${API}/points`);
    const data = await res.json();
    allTransactions = data.data || [];
    renderTransactions(allTransactions);
  } catch (err) {
    showToast('Failed to load transactions', 'error');
  }
}

function renderTransactions(transactions) {
  document.getElementById('tx-count').textContent = transactions.length;

  if (transactions.length === 0) {
    document.getElementById('points-tbody').innerHTML =
      `<tr><td colspan="7"><div class="empty-state"><i class="bi bi-coin"></i><p>No transactions found</p></div></td></tr>`;
    return;
  }

  document.getElementById('points-tbody').innerHTML = transactions.map((tx, i) => {
    const badgeClass = tx.type === 'EARN' ? 'earn' : tx.type === 'REDEEM' ? 'redeem' : 'adjust';
    const displayType = tx.type === 'ADMIN_ADJUSTMENT' ? 'ADJUST' : tx.type;
    return `
      <tr>
        <td class="text-muted text-nowrap">${i + 1}</td>
        <td class="text-nowrap">
          <div class="d-flex align-items-center gap-2">
            <div class="avatar">${tx.customer_name.charAt(0)}</div>
            <span class="fw-semibold text-dark">${tx.customer_name}</span>
          </div>
        </td>
        <td><span class="badge-${badgeClass}">${displayType}</span></td>
        <td class="${tx.points > 0 ? 'text-success' : 'text-danger'} fw-bold text-nowrap">
          ${tx.points > 0 ? '+' : ''}${tx.points} pts
        </td>
        <td class="fw-semibold text-nowrap">${tx.balance_after}</td>
        <td class="text-muted text-truncate" style="max-width:260px;" title="${tx.description}">
          ${tx.description}
        </td>
        <td class="text-muted text-nowrap">${formatDate(tx.created_at)}</td>
      </tr>
    `;
  }).join('');
}

// Filter by customer (fetches from API for balance too)
async function filterByCustomer() {
  const customerId = document.getElementById('filter-customer').value;
  const typeFilter = document.getElementById('filter-type').value;

  if (!customerId) {
    document.getElementById('customer-balance-card').style.display = 'none';
    applyLocalTypeFilter(allTransactions, typeFilter);
    return;
  }

  try {
    const res  = await fetch(`${API}/points/customer/${customerId}`);
    const data = await res.json();
    const txs  = data.data.transactions || [];
    const bal  = data.data.balance;

    document.getElementById('filtered-balance').textContent = bal;
    document.getElementById('customer-balance-card').style.display = 'flex';

    const filtered = typeFilter ? txs.filter(t => t.type === typeFilter) : txs;
    renderTransactions(filtered);
  } catch {
    showToast('Failed to load customer transactions', 'error');
  }
}

function filterByType() {
  const customerId = document.getElementById('filter-customer').value;
  if (customerId) { filterByCustomer(); return; }

  const typeFilter = document.getElementById('filter-type').value;
  applyLocalTypeFilter(allTransactions, typeFilter);
}

function applyLocalTypeFilter(transactions, type) {
  if (!type) { renderTransactions(transactions); return; }
  renderTransactions(transactions.filter(t => t.type === type));
}

function resetFilters() {
  document.getElementById('filter-customer').value = '';
  document.getElementById('filter-type').value     = '';
  document.getElementById('customer-balance-card').style.display = 'none';
  renderTransactions(allTransactions);
}

document.addEventListener('DOMContentLoaded', () => {
  loadCustomersDropdown();
  loadAllTransactions();
});
