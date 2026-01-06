# Subscription Manager

A Chrome browser extension to track and manage your subscriptions with multi-currency support.

## Features

- **Manual subscription tracking** - Add, edit, and delete subscriptions
- **Multi-currency support** - Track subscriptions in different currencies (USD, EUR, GBP, CAD, AUD, JPY, CHF, CNY, INR)
- **Automatic exchange rate updates** - Fetch latest rates from API
- **Visual billing alerts** - Color-coded warnings for upcoming bills (red ≤3 days, yellow ≤7 days)
- **Cost calculations** - See monthly and yearly totals in your preferred currency
- **Multiple billing cycles** - Monthly, quarterly (3 months), and yearly subscriptions
- **Export functionality** - Export your subscriptions to JSON, CSV, or Markdown
- **Badge notifications** - Extension icon shows count of upcoming bills

## Installation

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top right)
4. Click "Load unpacked"
5. Select the `sub_manager` directory
6. The extension icon should appear in your toolbar

## Usage

### Adding a Subscription

1. Click the extension icon to open the popup
2. Fill in the subscription details:
   - Service name (e.g., "Netflix")
   - Cost and currency
   - Billing cycle (monthly, quarterly, or yearly)
   - Next billing date
   - Optional notes
3. Click "Add Subscription"

### Managing Subscriptions

- **Edit**: Click the "Edit" button on any subscription, update the details, and click "Update Subscription"
- **Delete**: Click the "Delete" button and confirm
- **Sort**: Use the dropdown to sort by next bill date, cost, or name

### Currency Settings

1. Select your preferred display currency from the "Display Currency" dropdown
2. Click "Update Exchange Rates" to fetch the latest rates from the API
3. All totals will be converted to your display currency

### Exporting Data

1. Choose your export format (JSON, CSV, or Markdown)
2. Click "Export"
3. The file will download to your default downloads folder

## Technical Details

- **Storage**: Uses Chrome's local storage API
- **Exchange rates**: Fetched from exchangerate-api.com (free tier)
- **Background worker**: Checks daily for upcoming bills and updates the badge
- **No external dependencies**: Pure vanilla JavaScript

## File Structure

```
sub_manager/
├── manifest.json       # Extension configuration
├── popup.html         # Main UI
├── popup.css          # Styling
├── popup.js           # UI logic
├── storage.js         # Data management
├── currency.js        # Currency conversion
├── background.js      # Background worker
├── icons/             # Extension icons
└── README.md          # This file
```

## Privacy

All data is stored locally in your browser. No data is sent to external servers except for fetching exchange rates.

## Future Enhancements

- Import subscriptions from CSV
- Price history tracking
- Usage tracking and reminders
- Budget limits and alerts
- Dark mode
