# UI Changes - Tab-Based Layout

## What Changed

Redesigned the popup from a single scrolling page to a **tabbed interface** for easier navigation.

## New Layout

### 3 Tabs (click to switch):

1. **Overview** - Main dashboard
   - Summary (Monthly/Yearly/Active count)
   - Upcoming bills (when applicable)
   - All subscriptions list with sort options

2. **Add** - Form for adding/editing subscriptions
   - Compact form with all fields
   - Only visible when needed (click tab to access)
   - Auto-switches here when editing

3. **Settings** - Configuration
   - Display currency selector
   - Exchange rate updates
   - Export functionality

## Benefits

- **Less scrolling** - All content fits in fixed 500px height
- **More clicking** - Navigate via tabs instead of scroll
- **Cleaner** - Each tab is focused on one task
- **Faster** - Switch between views instantly

## Size

- Width: 380px (unchanged)
- Height: 500px (fixed, no scroll on body)
- Each tab scrolls independently if needed

## User Flow Examples

**Adding a subscription:**
1. Click "Add" tab
2. Fill form
3. Click "Add" button
4. Auto-returns to "Overview" tab

**Editing a subscription:**
1. In "Overview" tab, click "Edit" on a subscription
2. Auto-switches to "Add" tab with form pre-filled
3. Click "Update" button
4. Auto-returns to "Overview" tab

**Exporting:**
1. Click "Settings" tab
2. Select format
3. Click "Export"
