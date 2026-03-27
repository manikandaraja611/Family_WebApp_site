# 👨‍👩‍👧‍👦 Family App — Setup Guide

## Folder Structure
```
family_app/
├── app.py
├── requirements.txt
└── static/
    ├── family_app.html
    ├── family_app.css
    └── family_app.js
```

## ▶️ Run the App

### Step 1 — Install dependencies
```bash
pip install -r requirements.txt
```

### Step 2 — Start the server
```bash
python app.py
```

### Step 3 — Open in browser
```
http://localhost:5000
```

## 📱 Open on Phone (same WiFi)
1. Find your computer's IP: run `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
2. On your phone browser go to: `http://YOUR_IP:5000`
   Example: `http://192.168.1.5:5000`

## 🖥️ Responsive Layout
- **Phone** — Full screen app, bottom navigation
- **Tablet** — Phone frame centered with rounded corners
- **Laptop/Desktop** — Sidebar navigation + wide content panel

## 🐛 Fixes Applied
- ✅ Static file paths fixed (was: `static/family_app.html`, now correct)
- ✅ Dates are now dynamic (no more hardcoded 2026-03-26)
- ✅ Date input auto-fills today's date
- ✅ Date is now sent to the API when adding transactions
- ✅ Chat input works on both mobile and desktop
- ✅ Desktop sidebar layout added
- ✅ Tablet responsive view added
- ✅ All screens render correctly on all devices
