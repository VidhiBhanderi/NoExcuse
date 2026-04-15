# 🚀 DayFlow — Deployment Guide

## Option 1: Deploy on Vercel (Recommended — FREE, 2 minutes)

### Step 1: Create a GitHub account (skip if you have one)
- Go to **https://github.com** and sign up

### Step 2: Upload this project to GitHub
1. Go to **https://github.com/new**
2. Name it **dayflow-tracker**, keep it Public, click **Create repository**
3. Click **"uploading an existing file"** link
4. Drag & drop the entire **dayflow-app** folder contents (all files/folders)
5. Click **Commit changes**

### Step 3: Deploy on Vercel
1. Go to **https://vercel.com** → Sign up with GitHub
2. Click **"Add New Project"**
3. Find **dayflow-tracker** in your repo list → click **Import**
4. Framework Preset will auto-detect as **Create React App**
5. Click **Deploy** — wait ~60 seconds
6. Done! You'll get a live URL like: `https://dayflow-tracker.vercel.app`

### Step 4: Add to your phone home screen (acts like an app!)
- **Android**: Open your URL in Chrome → tap ⋮ menu → "Add to Home Screen"
- **iPhone**: Open in Safari → tap Share → "Add to Home Screen"

---

## Option 2: Deploy on Netlify (Also FREE)

1. Go to **https://app.netlify.com/drop**
2. First, build the project locally:
   - Install Node.js from https://nodejs.org
   - Open terminal in the project folder
   - Run: `npm install` then `npm run build`
3. Drag the **build/** folder onto Netlify's page
4. Get your live URL instantly!

---

## Option 3: Run Locally on Your Computer

1. Install Node.js from **https://nodejs.org** (LTS version)
2. Open terminal/command prompt in the project folder
3. Run these commands:
   ```
   npm install
   npm start
   ```
4. Opens automatically at **http://localhost:3000**

---

## Your Data
- All data is saved in your browser's local storage
- It stays on YOUR device — nothing is sent to any server
- If you clear browser data, your tracking history will be lost
- Tip: Use the same browser each time to keep your data

---

## Customization Tips
- Edit `DEFAULT_BLOCKS` in `src/DayFlowTracker.js` to change your default schedule
- You can also add/edit/delete blocks directly in the app UI

Enjoy building better habits! 💪
