// ============================================================
// js/purchases.js - Purchase recording page logic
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

// Load all customers into the dropdown
async function loadCustomersDropdown() {
  const select = document.getElementById('purchase-customer');
  try {
    const res  = await fetch(`${API}/customers`);
    const data = await res.json();
    select.innerHTML = `<option value="">-- Choose Customer --</option>` +
      (data.data || []).map(c =>
        `<option value="${c.customer_id}">${c.name} (${c.phone})</option>`
      ).join('');
  } catch {
    showToast('Failed to load customers', 'error');
  }
}

// Show selected customer's current balance
async function loadCustomerBalance() {
  const id = document.getElementById('purchase-customer').value;
  if (!id) { document.getElementById('balance-display').style.display = 'none'; return; }
  try {
    const res  = await fetch(`${API}/customers/${id}/balance`);
    const data = await res.json();
    document.getElementById('balance-val').textContent = data.data.balance;
    document.getElementById('balance-display').style.display = 'block';
  } catch { /* ignore */ }
}

// Live preview of points to be earned as user types amount
function previewPoints() {
  const amount = parseFloat(document.getElementById('purchase-amount').value);
  const preview = document.getElementById('points-preview');
  if (!isNaN(amount) && amount > 0) {
    const pts = Math.floor(amount / 100);
    preview.innerHTML = `<span class="text-success fw-bold">+${pts} loyalty points</span> will be earned (1 pt per Rs. 100)`;
  } else {
    preview.textContent = '';
  }
}

// Record a purchase
async function recordPurchase() {
  const customer_id = document.getElementById('purchase-customer').value;
  const amount      = document.getElementById('purchase-amount').value;
  const notes       = document.getElementById('purchase-notes').value.trim();

  if (!customer_id) { showToast('Please select a customer', 'error'); return; }
  if (!amount || parseFloat(amount) <= 0) { showToast('Please enter a valid amount', 'error'); return; }

  try {
    const res  = await fetch(`${API}/purchases`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customer_id, amount: parseFloat(amount), notes })
    });
    const data = await res.json();

    if (!data.success) { showToast(data.message, 'error'); return; }

    showToast(data.message, 'success');
    document.getElementById('purchaseForm').reset();
    document.getElementById('balance-display').style.display = 'none';
    document.getElementById('points-preview').textContent = '';
    loadPurchases();
  } catch (err) {
    showToast('Failed to record purchase', 'error');
  }
}

// Load all purchases into the table
async function loadPurchases() {
  document.getElementById('purchases-tbody').innerHTML =
    `<tr><td colspan="6" class="text-center py-4"><div class="spinner"></div></td></tr>`;
  try {
    const res  = await fetch(`${API}/purchases`);
    const data = await res.json();
    const purchases = data.data || [];

    if (purchases.length === 0) {
      document.getElementById('purchases-tbody').innerHTML =
        `<tr><td colspan="6"><div class="empty-state"><i class="bi bi-cart"></i><p>No purchases recorded yet</p></div></td></tr>`;
      return;
    }

    document.getElementById('purchases-tbody').innerHTML = purchases.map((p, i) => `
      <tr>
        <td class="text-muted text-nowrap">${i + 1}</td>
        <td class="text-nowrap">
          <div class="d-flex align-items-center gap-2">
            <div class="avatar">${p.customer_name.charAt(0)}</div>
            <span class="fw-semibold text-dark">${p.customer_name}</span>
          </div>
        </td>
        <td class="fw-bold text-nowrap">₹${Number(p.amount).toLocaleString('en-IN')}</td>
        <td class="text-nowrap"><span class="badge-earn">+${p.points_earned} pts</span></td>
        <td class="text-muted">${p.notes || '—'}</td>
        <td class="text-muted text-nowrap">${formatDate(p.purchase_date)}</td>
      </tr>
    `).join('');
  } catch (err) {
    showToast('Failed to load purchases', 'error');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadCustomersDropdown();
  loadPurchases();
});
