# 🧘 Serenity — Enhanced Meditation App

An upgraded version of [kunal-kushwaha/MeditationApp](https://github.com/kunal-kushwaha/MeditationApp) with a polished UI/UX and additional features.

## ✨ What's New

| Original | Enhanced |
|---|---|
| 2 scene buttons (icon only) | 4 scene cards with name & mood tag |
| 3 time buttons | 5 time buttons (2, 5, 10, 15, 30 min) |
| Static white ring | Animated glow ring with dynamic accent colour |
| Plain time text | Full time display + linear progress bar |
| No volume control | Volume slider with live % label |
| No breathing guide | Animated breath orb with in/out label |
| No stats | Streak · Total minutes · Sessions · Longest |
| No quotes | Rotating affirmations (auto + manual) |
| No particles | Ambient floating particle canvas |
| No keyboard shortcut | Space bar play/pause |
| No session completion | Toast notification + pulse animation |
| Plain background | Glassmorphism panels + cinematic overlay |

## 🚀 How to Run

### Option 1 — VS Code Live Server
Open the folder in VS Code and click **Go Live** (bottom right).

### Option 2 — Python HTTP server
```bash
cd MeditationAppEnhanced
python -m http.server 8080
# Open http://localhost:8080
```

### Option 3 — Node.js
```bash
npx serve .
```

> ⚠️ Must be served over HTTP (not `file://`) — browsers block `<video>` and `<audio>` from local files.

## 📁 File Structure

```
MeditationAppEnhanced/
├── index.html       # App shell & all markup
├── style.css        # Glassmorphism + responsive styles
├── app.js           # Timer, audio, particles, stats, keyboard
├── sounds/
│   ├── rain.mp3
│   └── beach.mp3
├── video/
│   ├── rain.mp4
│   └── beach.mp4
└── svg/
    ├── rain.svg
    ├── beach.svg
    ├── play.svg
    └── pause.svg
```

## 🎨 Design System

- **Display type:** Cormorant Garamond (serif, 300–400 weight)
- **Body type:** DM Sans (300–500 weight)
- **Base palette:** Deep navy overlay + glassmorphism panels
- **Accent:** `#018EBA` (shifts per scene via CSS custom property)
- **Signature element:** Animated breathing orb synced to 4s in / 4s out rhythm

## 🔧 Extending

To add a new sound scene:
1. Drop your `.mp3` in `sounds/` and `.mp4` in `video/`
2. Copy a `<button class="scene-btn">` block in `index.html`
3. Update `data-sound`, `data-video`, `data-name`, `data-color`

---
Built on top of the original by Kunal Kushwaha.
