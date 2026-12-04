# Container Escape 3D

A 3D neon cyberpunk puzzle game built with **Three.js**. Collect data tokens and escape the container!

## 🎮 Gameplay
You are a hacker bot trapped in a data container. Collect all **10 data tokens** to escape while avoiding the sweeping **firewalls**!

## 🕹️ Controls
| Key | Action |
|-----|--------|
| **W / ↑** | Move Forward |
| **S / ↓** | Move Back |
| **A / ←** | Move Left |
| **D / →** | Move Right |

## 🎯 Objective
- Collect all **10 data tokens** (green) to win
- Avoid **firewalls** (red, moving) - touching them costs a life
- **Blue** blocks are static obstacles that block your path
- You have **3 lives** - lose them all and it's game over

## 🚀 Tech Stack
- **Three.js** - 3D rendering (loaded via CDN)
- **HTML / CSS / JavaScript** - UI and game logic
- **Vercel** - Deployment

## 📦 Run Locally
Just open `index.html` in a browser, or use a local server:
```bash
npx serve
```

## ☁️ Deploy to Vercel
1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click **"New Project"**
4. Import this GitHub repo
5. Click **"Deploy"**

Vercel will auto-detect it as a static site and deploy it instantly.

## 📁 Project Structure
```
container-escape-3d/
├── index.html      # Main HTML + UI screens
├── css/
│   └── style.css   # Cyberpunk neon styling
├── js/
│   └── game.js     # Three.js game logic
├── vercel.json     # Vercel config
└── README.md
```
