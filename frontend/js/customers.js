// ============================================================
// js/customers.js - Customer management page logic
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
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

let allCustomers = [];

// Load all customers from the API
async function loadCustomers() {
  document.getElementById('customers-tbody').innerHTML =
    `<tr><td colspan="7" class="text-center py-4"><div class="spinner"></div></td></tr>`;
  try {
    const res = await fetch(`${API}/customers`);
    const data = await res.json();
    allCustomers = data.data || [];
    renderCustomers(allCustomers);
  } catch (err) {
    showToast('Failed to load customers', 'error');
  }
}

function renderCustomers(customers) {
  document.getElementById('customer-count').textContent = customers.length;
  const tbody = document.getElementById('customers-tbody');
  if (customers.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state">
      <i class="bi bi-people"></i><p>No customers found. Add your first customer!</p>
    </div></td></tr>`;
    return;
  }
  tbody.innerHTML = customers.map((c, i) => `
    <tr>
      <td class="text-muted text-nowrap">${i + 1}</td>
      <td class="text-nowrap">
        <div class="d-flex align-items-center gap-2">
          <div class="avatar">${c.name.charAt(0)}</div>
          <span class="fw-semibold text-dark">${c.name}</span>
        </div>
      </td>
      <td class="text-nowrap">${c.email}</td>
      <td class="text-nowrap">${c.phone}</td>
      <td class="text-nowrap"><span class="points-badge"><i class="bi bi-coin"></i> ${c.points_balance} pts</span></td>
      <td class="text-muted text-nowrap">${formatDate(c.created_at)}</td>
      <td class="text-nowrap">
        <div class="d-flex gap-1">
          <button class="btn btn-sm btn-outline-primary" onclick="viewCustomer(${c.customer_id})" title="View Details">
            <i class="bi bi-eye"></i>
          </button>
          <button class="btn btn-sm btn-warning" onclick="openEditModal(${c.customer_id}, '${c.name}', '${c.email}', '${c.phone}')" title="Edit">
            <i class="bi bi-pencil"></i>
          </button>
          <button class="btn btn-sm btn-danger" onclick="deleteCustomer(${c.customer_id}, '${c.name}')" title="Delete">
            <i class="bi bi-trash"></i>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

// Search customers
async function searchCustomers() {
  const keyword = document.getElementById('searchInput').value.trim();
  if (!keyword) { loadCustomers(); return; }
  try {
    const res = await fetch(`${API}/customers?search=${encodeURIComponent(keyword)}`);
    const data = await res.json();
    renderCustomers(data.data || []);
  } catch (err) {
    showToast('Search failed', 'error');
  }
}

// Allow Enter key to trigger search
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('searchInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') searchCustomers();
  });
  loadCustomers();
});

// Add a new customer
async function addCustomer() {
  const name = document.getElementById('add-name').value.trim();
  const email = document.getElementById('add-email').value.trim();
  const phone = document.getElementById('add-phone').value.trim();

  if (!name || !email || !phone) {
    showToast('All fields are required', 'error'); return;
  }

  try {
    const res = await fetch(`${API}/customers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, phone })
    });
    const data = await res.json();
    if (!data.success) { showToast(data.message, 'error'); return; }

    showToast(data.message, 'success');
    bootstrap.Modal.getInstance(document.getElementById('addCustomerModal')).hide();
    document.getElementById('addCustomerForm').reset();
    loadCustomers();
  } catch (err) {
    showToast('Failed to add customer', 'error');
  }
}

// Open the edit modal and pre-fill data
function openEditModal(id, name, email, phone) {
  document.getElementById('edit-id').value = id;
  document.getElementById('edit-name').value = name;
  document.getElementById('edit-email').value = email;
  document.getElementById('edit-phone').value = phone;
  new bootstrap.Modal(document.getElementById('editCustomerModal')).show();
}

// Update existing customer
async function updateCustomer() {
  const id = document.getElementById('edit-id').value;
  const name = document.getElementById('edit-name').value.trim();
  const email = document.getElementById('edit-email').value.trim();
  const phone = document.getElementById('edit-phone').value.trim();

  if (!name || !email || !phone) { showToast('All fields are required', 'error'); return; }

  try {
    const res = await fetch(`${API}/customers/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, phone })
    });
    const data = await res.json();
    if (!data.success) { showToast(data.message, 'error'); return; }

    showToast(data.message, 'success');
    bootstrap.Modal.getInstance(document.getElementById('editCustomerModal')).hide();
    loadCustomers();
  } catch (err) {
    showToast('Failed to update customer', 'error');
  }
}

// Delete a customer (with confirmation)
async function deleteCustomer(id, name) {
  if (!confirm(`Are you sure you want to delete customer "${name}"?\nThis cannot be undone.`)) return;
  try {
    const res = await fetch(`${API}/customers/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!data.success) { showToast(data.message, 'error'); return; }
    showToast(data.message, 'success');
    loadCustomers();
  } catch (err) {
    showToast('Failed to delete customer', 'error');
  }
}

// View full customer details in a modal
async function viewCustomer(id) {
  document.getElementById('view-customer-body').innerHTML = `<div class="text-center py-4"><div class="spinner"></div></div>`;
  new bootstrap.Modal(document.getElementById('viewCustomerModal')).show();

  try {
    const [custRes, txRes] = await Promise.all([
      fetch(`${API}/customers/${id}`),
      fetch(`${API}/points/customer/${id}`)
    ]);
    const custData = await custRes.json();
    const txData = await txRes.json();

    const c = custData.data;
    const tx = txData.data.transactions || [];

    document.getElementById('view-customer-body').innerHTML = `
      <div class="row g-3">
        <div class="col-md-5">
          <div class="text-center mb-3">
            <div class="avatar mx-auto mb-2" style="width:60px;height:60px;font-size:24px">${c.name.charAt(0)}</div>
            <h5 class="mb-0">${c.name}</h5>
            <span class="text-muted small">Customer #${c.customer_id}</span>
          </div>
          <div class="detail-row"><span class="detail-label">Email</span><span class="detail-value">${c.email}</span></div>
          <div class="detail-row"><span class="detail-label">Phone</span><span class="detail-value">${c.phone}</span></div>
          <div class="detail-row"><span class="detail-label">Registered</span><span class="detail-value">${formatDate(c.created_at)}</span></div>
          <div class="detail-row"><span class="detail-label">Purchases</span><span class="detail-value">${c.total_purchases}</span></div>
          <div class="detail-row"><span class="detail-label">Redemptions</span><span class="detail-value">${c.total_redemptions}</span></div>
          <div class="detail-row">
            <span class="detail-label">Points Balance</span>
            <span class="detail-value"><span class="points-badge"><i class="bi bi-coin"></i> ${c.points_balance} pts</span></span>
          </div>
        </div>
        <div class="col-md-7">
          <div class="fw-bold mb-2">Recent Transactions</div>
          <div class="table-responsive" style="max-height:280px;overflow-y:auto">
            <table class="loyalty-table">
              <thead><tr><th>Type</th><th>Points</th><th>Description</th><th>Date</th></tr></thead>
              <tbody>
                ${tx.length === 0
        ? `<tr><td colspan="4" class="text-center text-muted py-3">No transactions yet</td></tr>`
        : tx.slice(0, 15).map(t => `
                    <tr>
                      <td><span class="badge-${t.type === 'EARN' ? 'earn' : t.type === 'REDEEM' ? 'redeem' : 'adjust'}">${t.type}</span></td>
                      <td class="${t.points > 0 ? 'text-success' : 'text-danger'} fw-bold">${t.points > 0 ? '+' : ''}${t.points}</td>
                      <td class="text-muted small">${t.description}</td>
                      <td class="text-muted small" style="white-space:nowrap">${formatDate(t.created_at)}</td>
                    </tr>
                  `).join('')
      }
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  } catch (err) {
    document.getElementById('view-customer-body').innerHTML = `<p class="text-danger">Failed to load customer details.</p>`;
  }
}
