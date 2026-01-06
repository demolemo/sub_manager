// Initialize extension
chrome.runtime.onInstalled.addListener(async () => {
  // Set up daily alarm to check for upcoming bills
  chrome.alarms.create('checkUpcomingBills', { periodInMinutes: 1440 }); // 24 hours
  
  // Run initial check
  await checkUpcomingBills();
});

// Also check on startup
chrome.runtime.onStartup.addListener(async () => {
  chrome.alarms.create('checkUpcomingBills', { periodInMinutes: 1440 });
  await checkUpcomingBills();
});

// Handle alarm
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'checkUpcomingBills') {
    await checkUpcomingBills();
  }
});

// Check for upcoming bills and update badge
async function checkUpcomingBills() {
  try {
    const data = await chrome.storage.local.get({ subscriptions: [], settings: {} });
    const subscriptions = data.subscriptions || [];
    const settings = data.settings || {};
    const alertDays = settings.visualAlertDays || { red: 3, yellow: 7 };
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let urgentCount = 0;
    let warningCount = 0;
    
    subscriptions.forEach(sub => {
      if (!sub.active) return;
      
      const billDate = new Date(sub.nextBillingDate);
      billDate.setHours(0, 0, 0, 0);
      
      const diffMs = billDate - today;
      const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
      
      if (diffDays < 0 || diffDays <= alertDays.red) {
        urgentCount++;
      } else if (diffDays <= alertDays.yellow) {
        warningCount++;
      }
    });
    
    // Update badge
    const totalCount = urgentCount + warningCount;
    
    if (totalCount > 0) {
      await chrome.action.setBadgeText({ text: totalCount.toString() });
      
      if (urgentCount > 0) {
        await chrome.action.setBadgeBackgroundColor({ color: '#e53935' }); // Red
      } else {
        await chrome.action.setBadgeBackgroundColor({ color: '#fbc02d' }); // Yellow
      }
    } else {
      await chrome.action.setBadgeText({ text: '' });
    }
  } catch (error) {
    console.error('Error checking upcoming bills:', error);
  }
}

// Listen for storage changes to update badge immediately
chrome.storage.onChanged.addListener(async (changes, areaName) => {
  if (areaName === 'local' && changes.subscriptions) {
    await checkUpcomingBills();
  }
});
