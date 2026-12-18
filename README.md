# Animated Typography Heart

A full-screen, real-time heart built from thousands of floating text fragments. Every particle is positioned by code on an HTML5 Canvas: there are no videos, GIFs, images or CSS heart shapes.

## Features

- **Procedural heart:** the implicit curve `(x² + y² − 1)³ − x²y³ = 0` drives the silhouette. About 22% of particles sit on the outline for accuracy, and the rest fill the shape.
- **Typography particles:** multilingual words, phrases and hex sequences in pink, rose, magenta and pale white. Size, opacity, rotation, brightness and speed all vary.
- **Animation:** the heart gathers from scattered fragments, pulses with a two-beat heartbeat, drifts and morphs, and shimmers.
- **Seamless loop:** all ambient motion is periodic over a 12-second loop, so it repeats without a visible seam.
- **Sparkles:** four-point twinkling stars, occasional shooting sparkles, and a soft bloom pass.
- **Code terminal:** a translucent panel that types out real snippets of the engine logic with syntax highlighting and auto-scroll.
- **Responsive:** the heart keeps its proportions at any size. Particle count and device pixel ratio are reduced on mobile.

## Project structure

```
src/
├── App.jsx                     Layout: stage + code panel
├── main.jsx                    React entry point
├── components/
│   ├── HeartCanvas.jsx         Mounts the canvas scene and resize observer
│   └── CodePanel.jsx           Typing effect, auto-scroll, highlighted output
├── engine/
│   ├── heartGeometry.js        Implicit heart equation, outline sampling
│   ├── heartParticles.js       Particle creation, heartbeat, per-frame motion
│   ├── typography.js           Fragment batching and text rendering
│   ├── sparkles.js             Four-point stars and shooting sparkles
│   ├── heartScene.js           Owns canvases, layout, aura and bloom
│   └── animationController.js  requestAnimationFrame loop
├── config/
│   ├── settings.js             Palette, fonts, timing, density, bloom
│   └── codeSnippets.js         Snippets shown in the terminal panel
├── utils/
│   ├── math.js                 Easing, seeded PRNG, helpers
│   ├── highlight.js            Lightweight JavaScript tokenizer
│   └── device.js               Mobile detection
└── styles/global.css           Layout, glow, terminal styling
```

## Getting started

Requirements: Node.js 18.18 or later (20+ recommended) and npm.

```bash
npm install
npm run dev       # local dev server at http://localhost:5173
npm run build     # production build into dist/
npm run preview   # serve the production build locally
```

## Deploying

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit: animated typography heart"
git branch -M main
git remote add origin https://github.com/<your-user>/animated-typography-heart.git
git push -u origin main
```

### 2. Deploy on Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and import the GitHub repository.
2. Vercel detects Vite automatically. `vercel.json` already sets the install command, build command (`npm run build`) and output directory (`dist`).
3. Click **Deploy**. Every push to `main` triggers a new deployment.

## Tuning

Most of the look and feel lives in `src/config/settings.js`:

| Setting | Effect |
| --- | --- |
| `LOOP_PERIOD` | Length of the seamless loop (keep `BEAT_PERIOD` a divisor of it) |
| `BEAT_PERIOD`, `HEART_BEAT_AMPLITUDE` | Heartbeat speed and strength |
| `INTRO_DURATION` | How long the formation from scattered text takes |
| `PARTICLE_DENSITY` | Text fragment density per device class |
| `PALETTE`, `STAR_COLORS` | Colours |
| `FRAGMENTS` | Words and phrases used as text |
| `BLOOM_STRENGTH` | Glow intensity |

## Performance notes

- Particles are grouped by colour and size, so the canvas font and fill style change about 20 times per frame instead of once per particle.
- Bloom runs on a downscaled copy of the frame, which avoids expensive `shadowBlur` or CSS filters.
- Device pixel ratio is capped at 2 on desktop and 1.5 on mobile.
- The animation pauses automatically when the tab is hidden, because the browser stops calling `requestAnimationFrame`.
