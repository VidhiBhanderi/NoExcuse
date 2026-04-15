# 🚀 NoExcuse — no excuses. just execute.

**NoExcuse** is a sleek, dark-themed daily routine tracker built with React. Plan your day in time blocks from 7 AM to 11 PM, track completions, and build better habits — all from your browser.

> Your data never leaves your device. Everything is stored in the browser's local storage.

---

## ✨ Features

- **📅 Timeline & List Views** — Visualise your day as a vertical timeline or a simple list
- **✅ One-Tap Completion** — Mark time blocks as done with a single click
- **📊 Daily Stats** — See tasks completed, progress %, and productive hours at a glance
- **📝 Fully Customisable Blocks** — Add, edit, or delete activities with custom name, emoji, color, time range, and category
- **📆 Date Navigation** — Browse past and future days with a built-in week picker
- **🏷️ Category Breakdown** — Activities are grouped into Routine, Health, Productivity, Growth, and Wellness
- **🔴 Live "Now" Indicator** — Highlights whichever block you should be working on right now
- **📱 PWA Ready** — Add to your phone's home screen for an app-like experience
- **🌙 Dark Mode Only** — Beautiful dark UI with a subtle grid background and smooth animations

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | React 18 |
| Build Tool | Create React App (react-scripts 5) |
| Styling | CSS-in-JS (inline styles) |
| Fonts | DM Sans, JetBrains Mono (Google Fonts) |
| Storage | Browser localStorage |
| PWA | Web App Manifest |

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org) (LTS version recommended)

### Run Locally

```bash
# Clone the repository
git clone https://github.com/VidhiBhanderi/NoExcuse.git
cd NoExcuse

# Install dependencies
npm install

# Start the dev server
npm start
```

The app will open automatically at **http://localhost:3000**.

### Production Build

```bash
npm run build
```

The optimised output will be in the `build/` folder, ready for deployment.

---

## ☁️ Deployment

### Vercel (Recommended)

1. Push the repo to GitHub (already done ✅)
2. Go to [vercel.com](https://vercel.com) → Sign up with GitHub
3. Click **Add New Project** → Import your repo
4. Framework Preset will auto-detect as **Create React App**
5. Click **Deploy** — done in ~60 seconds

### Netlify

1. Run `npm run build` locally
2. Go to [app.netlify.com/drop](https://app.netlify.com/drop)
3. Drag the `build/` folder onto the page
4. Get your live URL instantly

### Install as a Phone App (PWA)

- **Android**: Open your deployed URL in Chrome → ⋮ menu → *Add to Home Screen*
- **iPhone**: Open in Safari → Share → *Add to Home Screen*

---

## 🎨 Customisation

### Default Schedule

Edit the `DEFAULT_BLOCKS` array in [`src/DayFlowTracker.js`](src/DayFlowTracker.js) to change the starting schedule for new days. Each block has:

```js
{
  id: "b1",
  habit: "Wake Up & Morning Routine",
  emoji: "🌅",
  start: "07:00",
  end: "07:30",
  color: "#FF6B35",
  category: "routine"   // routine | health | productivity | growth | wellness
}
```

### Categories

Categories and their colours are defined in the `CATEGORIES` object in the same file.

### In-App Editing

You can also add, edit, and delete blocks directly from the app UI — no code changes needed.

---

## 📂 Project Structure

```
noexcuse/
├── public/
│   ├── index.html          # HTML entry point
│   └── manifest.json       # PWA manifest
├── src/
│   ├── DayFlowTracker.js   # Main app component (all UI & logic)
│   └── index.js            # React DOM entry point
├── package.json
└── README.md
```

---

## 💾 Data & Privacy

- All data is stored in your browser's **localStorage** — nothing is sent to any server
- Each day's schedule and completions are saved under the key `dayflow-YYYY-MM-DD`
- Your customised block layout is persisted in `dayflow-config`
- **Clearing browser data will erase your tracking history** — use the same browser to keep your data

---

## 📄 License

This project is open source. Feel free to fork and customise it for your own routine.

---

Built with 💜 — no excuses. just execute.
