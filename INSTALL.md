# Quick Installation Guide

## Load the Extension in Chrome

1. Open Chrome browser
2. Navigate to `chrome://extensions/`
3. Enable **Developer mode** (toggle switch in top-right corner)
4. Click **Load unpacked** button
5. Navigate to and select the `sub_manager` folder
6. The extension should now appear in your extensions list
7. Click the puzzle icon in Chrome toolbar and pin the Subscription Manager extension

## First-Time Setup

1. Click the extension icon to open the popup
2. (Optional) Click "Update Exchange Rates" to fetch the latest currency rates
3. Select your preferred display currency from the Settings section
4. Start adding your subscriptions!

## Troubleshooting

### Extension not loading
- Make sure all files are present in the folder
- Check Chrome DevTools console for errors (right-click extension → Inspect popup)

### Exchange rates not updating
- Check your internet connection
- The free API has a rate limit (1,500 requests/month)
- Cached rates are used as fallback

### Badge not showing
- The badge only appears when bills are due within 7 days
- Red badge = bills due in ≤3 days
- Yellow badge = bills due in 4-7 days

## Testing

Try adding a test subscription:
- Name: Netflix
- Cost: 15.99
- Currency: USD
- Billing Cycle: Monthly
- Next Billing Date: (set to tomorrow)
- Notes: Test subscription

You should see it appear in the list with a red warning indicator.
