// Default settings
const DEFAULT_SETTINGS = {
  displayCurrency: 'USD',
  exchangeRates: {
    'USD': 1.00,
    'EUR': 1.09,
    'GBP': 1.27,
    'CAD': 0.74,
    'AUD': 0.64,
    'JPY': 0.0067,
    'CHF': 1.14,
    'CNY': 0.14,
    'INR': 0.012
  },
  ratesLastUpdated: null,
  visualAlertDays: {
    red: 3,
    yellow: 7
  }
};

const DEFAULT_DATA = {
  subscriptions: [],
  settings: DEFAULT_SETTINGS
};

// Generate UUID
function generateId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// Get all data from storage
async function getData() {
  const result = await chrome.storage.local.get(DEFAULT_DATA);
  return result;
}

// Get subscriptions
async function getSubscriptions() {
  const data = await getData();
  return data.subscriptions || [];
}

// Get settings
async function getSettings() {
  const data = await getData();
  return data.settings || DEFAULT_SETTINGS;
}

// Add subscription
async function addSubscription(subscription) {
  const data = await getData();
  const newSub = {
    id: generateId(),
    ...subscription,
    addedAt: new Date().toISOString(),
    active: true
  };
  data.subscriptions.push(newSub);
  await chrome.storage.local.set({ subscriptions: data.subscriptions });
  return newSub;
}

// Update subscription
async function updateSubscription(id, updates) {
  const data = await getData();
  const index = data.subscriptions.findIndex(sub => sub.id === id);
  if (index === -1) return null;
  
  data.subscriptions[index] = {
    ...data.subscriptions[index],
    ...updates
  };
  await chrome.storage.local.set({ subscriptions: data.subscriptions });
  return data.subscriptions[index];
}

// Delete subscription
async function deleteSubscription(id) {
  const data = await getData();
  data.subscriptions = data.subscriptions.filter(sub => sub.id !== id);
  await chrome.storage.local.set({ subscriptions: data.subscriptions });
  return true;
}

// Update settings
async function updateSettings(updates) {
  const data = await getData();
  data.settings = {
    ...data.settings,
    ...updates
  };
  await chrome.storage.local.set({ settings: data.settings });
  return data.settings;
}

// Export data
async function exportData(format) {
  const data = await getData();
  const activeSubs = data.subscriptions.filter(sub => sub.active);
  
  // Calculate totals
  const totals = calculateTotals(activeSubs, data.settings.displayCurrency, data.settings.exchangeRates);
  
  const exportDate = new Date().toISOString();
  
  switch (format) {
    case 'json':
      return exportAsJSON(activeSubs, totals, exportDate, data.settings.displayCurrency);
    case 'csv':
      return exportAsCSV(activeSubs, data.settings.displayCurrency, data.settings.exchangeRates);
    case 'markdown':
      return exportAsMarkdown(activeSubs, totals, exportDate, data.settings.displayCurrency);
    default:
      return null;
  }
}

// Export as JSON
function exportAsJSON(subscriptions, totals, exportDate, displayCurrency) {
  const data = {
    exportDate: exportDate,
    displayCurrency: displayCurrency,
    totalMonthly: totals.monthly,
    totalYearly: totals.yearly,
    subscriptions: subscriptions.map(sub => ({
      name: sub.name,
      cost: sub.cost,
      currency: sub.currency,
      billingCycle: sub.billingCycle,
      nextBillingDate: sub.nextBillingDate,
      notes: sub.notes || ''
    }))
  };
  
  return {
    content: JSON.stringify(data, null, 2),
    filename: `subscriptions-${getDateString()}.json`,
    mimeType: 'application/json'
  };
}

// Export as CSV
function exportAsCSV(subscriptions, displayCurrency, rates) {
  let csv = 'Name,Cost,Currency,Billing Cycle,Next Billing Date,Monthly Equivalent (' + displayCurrency + '),Notes\n';
  
  subscriptions.forEach(sub => {
    const monthlyEquiv = convertToDisplayCurrency(
      getMonthlyEquivalent(sub.cost, sub.billingCycle),
      sub.currency,
      displayCurrency,
      rates
    );
    
    csv += `${escapeCSV(sub.name)},${sub.cost},${sub.currency},${sub.billingCycle},${sub.nextBillingDate},${monthlyEquiv.toFixed(2)},${escapeCSV(sub.notes || '')}\n`;
  });
  
  return {
    content: csv,
    filename: `subscriptions-${getDateString()}.csv`,
    mimeType: 'text/csv'
  };
}

// Export as Markdown
function exportAsMarkdown(subscriptions, totals, exportDate, displayCurrency) {
  const date = new Date(exportDate).toLocaleDateString();
  let md = `# Subscriptions Export - ${date}\n\n`;
  md += `**Monthly Total:** ${formatCurrency(totals.monthly, displayCurrency)}\n`;
  md += `**Yearly Total:** ${formatCurrency(totals.yearly, displayCurrency)}\n`;
  md += `**Active Subscriptions:** ${subscriptions.length}\n\n`;
  md += `## Subscriptions\n\n`;
  
  subscriptions.forEach(sub => {
    const cycle = sub.billingCycle === 'monthly' ? 'month' : (sub.billingCycle === 'quarterly' ? 'quarter' : 'year');
    md += `- **${sub.name}** - ${formatCurrency(sub.cost, sub.currency)}/${cycle} - Next bill: ${sub.nextBillingDate}\n`;
    if (sub.notes) {
      md += `  - Notes: ${sub.notes}\n`;
    }
  });
  
  return {
    content: md,
    filename: `subscriptions-${getDateString()}.md`,
    mimeType: 'text/markdown'
  };
}

// Helper: Escape CSV fields
function escapeCSV(field) {
  const str = String(field || '').replace(/"/g, '""');
  return `"${str}"`;
}

// Helper: Get date string for filename
function getDateString() {
  return new Date().toISOString().replace(/[:.]/g, '-').substring(0, 19);
}

// Helper: Format currency
function formatCurrency(amount, currency) {
  const symbols = {
    'USD': '$', 'EUR': '€', 'GBP': '£', 'JPY': '¥',
    'CAD': 'C$', 'AUD': 'A$', 'CHF': 'CHF', 'CNY': '¥', 'INR': '₹'
  };
  const symbol = symbols[currency] || currency;
  return `${symbol}${parseFloat(amount).toFixed(2)}`;
}

// Helper: Get monthly equivalent
function getMonthlyEquivalent(cost, cycle) {
  switch(cycle) {
    case 'monthly': return cost;
    case 'quarterly': return cost / 3;
    case 'yearly': return cost / 12;
    default: return cost;
  }
}

// Helper: Convert currency
function convertToDisplayCurrency(amount, fromCurrency, toCurrency, rates) {
  if (fromCurrency === toCurrency) return amount;
  
  // Convert to USD base, then to target
  const inUSD = amount / rates[fromCurrency];
  const inTarget = inUSD * rates[toCurrency];
  return inTarget;
}

// Helper: Calculate totals
function calculateTotals(subscriptions, displayCurrency, rates) {
  let monthlyTotal = 0;
  
  subscriptions.forEach(sub => {
    if (!sub.active) return;
    
    const monthlyEquiv = getMonthlyEquivalent(sub.cost, sub.billingCycle);
    const converted = convertToDisplayCurrency(monthlyEquiv, sub.currency, displayCurrency, rates);
    monthlyTotal += converted;
  });
  
  return {
    monthly: monthlyTotal.toFixed(2),
    yearly: (monthlyTotal * 12).toFixed(2)
  };
}
