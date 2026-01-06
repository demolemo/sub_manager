// DOM elements
const monthlyTotalEl = document.getElementById('monthly-total');
const yearlyTotalEl = document.getElementById('yearly-total');
const subCountEl = document.getElementById('sub-count');
const upcomingSectionEl = document.getElementById('upcoming-section');
const upcomingListEl = document.getElementById('upcoming-list');
const subscriptionsListEl = document.getElementById('subscriptions-list');
const formEl = document.getElementById('subscription-form');
const formTitleEl = document.getElementById('form-title');
const editIdInput = document.getElementById('edit-id');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const sortBySelect = document.getElementById('sort-by');
const displayCurrencySelect = document.getElementById('display-currency');
const updateRatesBtn = document.getElementById('update-rates-btn');
const ratesStatusEl = document.getElementById('rates-status');
const exportBtn = document.getElementById('export-btn');
const exportFormatSelect = document.getElementById('export-format');

// State
let currentSettings = null;
let currentSubscriptions = [];
let editingId = null;

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
  await loadData();
  attachEventListeners();
  initTabs();
});

// Load all data and render
async function loadData() {
  const data = await getData();
  currentSettings = data.settings;
  currentSubscriptions = data.subscriptions || [];
  
  // Set display currency
  displayCurrencySelect.value = currentSettings.displayCurrency;
  
  // Render everything
  renderSummary();
  renderUpcomingBills();
  renderSubscriptionsList();
  updateRatesStatus();
}

// Render summary section
function renderSummary() {
  const totals = calculateTotals(
    currentSubscriptions,
    currentSettings.displayCurrency,
    currentSettings.exchangeRates
  );
  
  monthlyTotalEl.textContent = formatCurrency(totals.monthly, currentSettings.displayCurrency);
  yearlyTotalEl.textContent = formatCurrency(totals.yearly, currentSettings.displayCurrency);
  subCountEl.textContent = currentSubscriptions.filter(sub => sub.active).length;
}

// Render upcoming bills (next 30 days)
function renderUpcomingBills() {
  const today = new Date();
  const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
  
  const upcoming = currentSubscriptions
    .filter(sub => {
      if (!sub.active) return false;
      const billDate = new Date(sub.nextBillingDate);
      return billDate >= today && billDate <= thirtyDaysFromNow;
    })
    .sort((a, b) => new Date(a.nextBillingDate) - new Date(b.nextBillingDate));
  
  if (upcoming.length === 0) {
    upcomingSectionEl.style.display = 'none';
    return;
  }
  
  upcomingSectionEl.style.display = 'block';
  upcomingListEl.innerHTML = '';
  
  upcoming.forEach(sub => {
    const li = document.createElement('li');
    const urgency = getUrgencyClass(sub.nextBillingDate);
    if (urgency) li.classList.add(urgency);
    
    const daysUntil = getDaysUntil(sub.nextBillingDate);
    const daysText = daysUntil === 0 ? 'today' : 
                     daysUntil === 1 ? 'tomorrow' : 
                     `in ${daysUntil} days`;
    
    li.innerHTML = `
      <div class="upcoming-name">${escapeHtml(sub.name)}</div>
      <div class="upcoming-details">
        ${formatCurrency(sub.cost, sub.currency)}/${getCycleShort(sub.billingCycle)} • Due ${daysText}
      </div>
    `;
    
    upcomingListEl.appendChild(li);
  });
}

// Render subscriptions list
function renderSubscriptionsList() {
  if (currentSubscriptions.length === 0) {
    subscriptionsListEl.innerHTML = '<li class="empty-state">No subscriptions yet. Add one above!</li>';
    return;
  }
  
  const sorted = sortSubscriptions([...currentSubscriptions], sortBySelect.value);
  subscriptionsListEl.innerHTML = '';
  
  sorted.forEach(sub => {
    const li = document.createElement('li');
    const urgency = getUrgencyClass(sub.nextBillingDate);
    if (urgency) li.classList.add(urgency);
    
    const monthlyEquiv = getMonthlyEquivalent(sub.cost, sub.billingCycle);
    const converted = convertToDisplayCurrency(
      monthlyEquiv,
      sub.currency,
      currentSettings.displayCurrency,
      currentSettings.exchangeRates
    );
    
    const daysUntil = getDaysUntil(sub.nextBillingDate);
    const daysText = daysUntil < 0 ? `${Math.abs(daysUntil)} days overdue` :
                     daysUntil === 0 ? 'due today' :
                     daysUntil === 1 ? 'due tomorrow' :
                     `due in ${daysUntil} days`;
    
    li.innerHTML = `
      <div class="sub-header">
        <div class="sub-name">${escapeHtml(sub.name)}</div>
        <div class="sub-actions">
          <button class="edit-btn" data-id="${sub.id}">Edit</button>
          <button class="delete-btn" data-id="${sub.id}">Delete</button>
        </div>
      </div>
      <div class="sub-details">
        <div class="sub-cost">
          ${formatCurrency(sub.cost, sub.currency)}/${getCycleShort(sub.billingCycle)}
          ${sub.currency !== currentSettings.displayCurrency ? 
            ` (${formatCurrency(converted, currentSettings.displayCurrency)}/mo)` : ''}
        </div>
        <div class="sub-date">${sub.nextBillingDate} (${daysText})</div>
        ${sub.notes ? `<div class="sub-notes">${escapeHtml(sub.notes)}</div>` : ''}
      </div>
    `;
    
    subscriptionsListEl.appendChild(li);
  });
  
  // Attach edit/delete handlers
  document.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', () => startEdit(btn.dataset.id));
  });
  
  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => handleDelete(btn.dataset.id));
  });
}

// Sort subscriptions
function sortSubscriptions(subs, sortBy) {
  switch(sortBy) {
    case 'name':
      return subs.sort((a, b) => a.name.localeCompare(b.name));
    case 'cost':
      return subs.sort((a, b) => {
        const aMonthly = getMonthlyEquivalent(a.cost, a.billingCycle);
        const bMonthly = getMonthlyEquivalent(b.cost, b.billingCycle);
        return bMonthly - aMonthly;
      });
    case 'date':
    default:
      return subs.sort((a, b) => new Date(a.nextBillingDate) - new Date(b.nextBillingDate));
  }
}

// Get urgency class
function getUrgencyClass(dateString) {
  const days = getDaysUntil(dateString);
  if (days < 0) return 'urgent-red';
  if (days <= currentSettings.visualAlertDays.red) return 'urgent-red';
  if (days <= currentSettings.visualAlertDays.yellow) return 'warning-yellow';
  return null;
}

// Get days until date
function getDaysUntil(dateString) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const date = new Date(dateString);
  date.setHours(0, 0, 0, 0);
  const diffMs = date - today;
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

// Get cycle short form
function getCycleShort(cycle) {
  const map = { 'monthly': 'mo', 'quarterly': 'qtr', 'yearly': 'yr' };
  return map[cycle] || cycle;
}

// Handle form submission
async function handleSubmit(e) {
  e.preventDefault();
  
  const subscription = {
    name: document.getElementById('sub-name').value.trim(),
    cost: parseFloat(document.getElementById('sub-cost').value),
    currency: document.getElementById('sub-currency').value,
    billingCycle: document.getElementById('sub-cycle').value,
    nextBillingDate: document.getElementById('sub-date').value,
    notes: document.getElementById('sub-notes').value.trim()
  };
  
  if (editingId) {
    await updateSubscription(editingId, subscription);
  } else {
    await addSubscription(subscription);
  }
  
  await loadData();
  resetForm();
}

// Start editing
function startEdit(id) {
  const sub = currentSubscriptions.find(s => s.id === id);
  if (!sub) return;
  
  editingId = id;
  formTitleEl.textContent = 'Edit Subscription';
  submitBtn.textContent = 'Update';
  cancelBtn.style.display = 'inline-block';
  
  document.getElementById('sub-name').value = sub.name;
  document.getElementById('sub-cost').value = sub.cost;
  document.getElementById('sub-currency').value = sub.currency;
  document.getElementById('sub-cycle').value = sub.billingCycle;
  document.getElementById('sub-date').value = sub.nextBillingDate;
  document.getElementById('sub-notes').value = sub.notes || '';
  
  // Switch to Add tab
  switchTab('add');
}

// Handle delete
async function handleDelete(id) {
  const sub = currentSubscriptions.find(s => s.id === id);
  if (!sub) return;
  
  if (confirm(`Delete subscription "${sub.name}"?`)) {
    await deleteSubscription(id);
    await loadData();
  }
}

// Reset form
function resetForm() {
  editingId = null;
  formTitleEl.textContent = 'Add Subscription';
  submitBtn.textContent = 'Add';
  cancelBtn.style.display = 'none';
  formEl.reset();
  
  // Set default next billing date to 1 month from now
  const nextMonth = new Date();
  nextMonth.setMonth(nextMonth.getMonth() + 1);
  document.getElementById('sub-date').value = nextMonth.toISOString().split('T')[0];
  
  // Switch back to overview tab
  switchTab('overview');
}

// Handle display currency change
async function handleCurrencyChange() {
  await updateSettings({ displayCurrency: displayCurrencySelect.value });
  await loadData();
}

// Handle update rates
async function handleUpdateRates() {
  updateRatesBtn.disabled = true;
  updateRatesBtn.textContent = 'Updating...';
  
  const result = await updateExchangeRates();
  
  if (result.success) {
    await loadData();
  } else {
    alert('Failed to update exchange rates. Using cached rates.');
  }
  
  updateRatesBtn.disabled = false;
  updateRatesBtn.textContent = 'Update Exchange Rates';
}

// Update rates status text
function updateRatesStatus() {
  ratesStatusEl.textContent = `Rates last updated: ${formatLastUpdated(currentSettings.ratesLastUpdated)}`;
}

// Handle export
async function handleExport() {
  const format = exportFormatSelect.value;
  const exportData = await exportData(format);
  
  if (!exportData) return;
  
  // Create download
  const blob = new Blob([exportData.content], { type: exportData.mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = exportData.filename;
  a.click();
  URL.revokeObjectURL(url);
}

// Attach event listeners
function attachEventListeners() {
  formEl.addEventListener('submit', handleSubmit);
  cancelBtn.addEventListener('click', resetForm);
  sortBySelect.addEventListener('change', () => renderSubscriptionsList());
  displayCurrencySelect.addEventListener('change', handleCurrencyChange);
  updateRatesBtn.addEventListener('click', handleUpdateRates);
  exportBtn.addEventListener('click', handleExport);
  
  // Set default next billing date
  const nextMonth = new Date();
  nextMonth.setMonth(nextMonth.getMonth() + 1);
  document.getElementById('sub-date').value = nextMonth.toISOString().split('T')[0];
}

// Escape HTML
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Tab management
function initTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabName = btn.dataset.tab;
      switchTab(tabName);
    });
  });
}

function switchTab(tabName) {
  // Update tab buttons
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
  
  // Update tab content
  document.querySelectorAll('.tab-content').forEach(content => {
    content.classList.toggle('active', content.id === `tab-${tabName}`);
  });
}
