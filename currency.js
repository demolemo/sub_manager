// Fetch exchange rates from API
async function fetchExchangeRates(baseCurrency = 'USD') {
  try {
    const response = await fetch(`https://api.exchangerate-api.com/v4/latest/${baseCurrency}`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch exchange rates');
    }
    
    const data = await response.json();
    
    // Extract rates for supported currencies
    const supportedCurrencies = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CHF', 'CNY', 'INR'];
    const rates = {};
    
    supportedCurrencies.forEach(currency => {
      if (data.rates[currency]) {
        rates[currency] = data.rates[currency];
      }
    });
    
    // Normalize to USD base
    if (baseCurrency !== 'USD') {
      const usdRate = data.rates['USD'];
      const normalizedRates = {};
      
      supportedCurrencies.forEach(currency => {
        normalizedRates[currency] = data.rates[currency] / usdRate;
      });
      
      return normalizedRates;
    }
    
    return rates;
  } catch (error) {
    console.error('Error fetching exchange rates:', error);
    return null;
  }
}

// Update exchange rates in storage
async function updateExchangeRates() {
  const rates = await fetchExchangeRates();
  
  if (rates) {
    await updateSettings({
      exchangeRates: rates,
      ratesLastUpdated: new Date().toISOString()
    });
    return {
      success: true,
      rates: rates,
      timestamp: new Date().toISOString()
    };
  } else {
    return {
      success: false,
      error: 'Failed to fetch exchange rates'
    };
  }
}

// Get formatted timestamp for last update
function formatLastUpdated(timestamp) {
  if (!timestamp) return 'Never';
  
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  
  return date.toLocaleDateString();
}
