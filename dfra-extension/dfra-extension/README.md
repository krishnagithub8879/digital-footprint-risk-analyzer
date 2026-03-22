# DFRA Browser Extension

Chrome extension for real-time digital footprint risk monitoring.

## Features
- Risk score badge on the extension icon
- Popup with full risk dashboard
- Real-time alerts from your DFRA backend
- Page alerts when browsing with high risk score
- Auto-refresh every 30 minutes

## Installation in Chrome

### Step 1 — Open Chrome Extensions
Open Chrome and go to:
```
chrome://extensions
```

### Step 2 — Enable Developer Mode
Toggle ON "Developer mode" in the top right corner.

### Step 3 — Load the extension
Click "Load unpacked" and select this folder:
```
C:\Users\RK\digital-footprint-risk-analyzer\browser-extension
```

### Step 4 — Pin the extension
Click the puzzle piece icon in Chrome toolbar → click the pin next to DFRA.

### Step 5 — Sign in
Click the DFRA extension icon → enter your email and password → click Sign In.

The extension will:
- Show your risk score as a badge on the icon
- Display alerts in the popup
- Show a floating alert on websites when your risk is high

## Requirements
- DFRA backend must be running on http://localhost:3000
- You must have a registered account

## Files
```
browser-extension/
├── manifest.json     # Extension config
├── background.js     # Service worker (polling + notifications)
├── content.js        # Injected into pages (floating alerts)
├── popup/
│   ├── popup.html    # Extension popup UI
│   ├── popup.css     # Popup styles
│   └── popup.js      # Popup logic
└── icons/
    ├── icon16.png
    ├── icon32.png
    ├── icon48.png
    └── icon128.png
```
