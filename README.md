# انسان سے انسان · Insaan se Insaan (Human to Human)

> A calm, split‑screen classroom canvas that gives **every learner their own panel** — and lights each one up, in real time, the moment a voice comes alive. Built to be readable in **Urdu and English**, and to feel right on a phone, a tablet, or a projector at the front of the room.

<p align="center">
  <img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-006D77.svg">
  <img alt="React 18" src="https://img.shields.io/badge/React-18-006D77?logo=react&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white">
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-3-38BDF8?logo=tailwindcss&logoColor=white">
  <img alt="Node 18+" src="https://img.shields.io/badge/Node.js-18+-5FA04E?logo=nodedotjs&logoColor=white">
  <img alt="RTL ready" src="https://img.shields.io/badge/RTL-ready-E29578">
  <img alt="PRs welcome" src="https://img.shields.io/badge/PRs-welcome-E29578.svg">
</p>

<p align="center">
  <img src="docs/media/welcome.png" alt="Welcome screen with the Insaan se Insaan wordmark in Urdu" width="880">
</p>

The idea is simple and a little bit human: put many students on **one shared screen**, hand each of them a tile, and let the room's own sound do the talking. When someone speaks, their panel glows with a sweeping teal halo. No accounts, no clutter — just presence.

---

## ✨ What makes it tick

- **🎙️ Real microphone mode** — flip to *mic* in Settings and the panels react to the room's **actual** loudness, measured live with the Web Audio API. Speak, and watch them glow.
- **🪄 Demo mode** — no mic, no problem. A gentle simulation keeps the panels shimmering so you can present the idea anywhere.
- **🧩 Auto‑packing grid** — add or remove learners and the layout re‑flows to fit the screen perfectly, from a single hero tile to a wall of them.
- **🌐 Urdu ⇄ English** — a proper bilingual UI with full **RTL** for Urdu, set in the beautiful *Noto Nastaliq Urdu* face.
- **📱 Responsive to the bone** — the header, the tiles, and the floating control pill all adapt from phone to projector.
- **🎛️ Sensitivity dial** — tune how eagerly the panels respond to sound.
- **♿ Accessible** — labelled controls, keyboard‑reachable buttons, and `prefers-reduced-motion` support for calmer visuals.

<p align="center">
  <img src="docs/media/panels.png" alt="A grid of learner panels, two of them glowing teal while speaking" width="880">
</p>

---

## 🚀 Get it running (beginner‑friendly, promise)

You only need **Node.js 18+** and a terminal. That's it. If `node -v` prints a version, you're good; if not, grab it from [nodejs.org](https://nodejs.org).

```bash
# 1. Clone the repo
git clone https://github.com/waleedsworld/h2h-edu-interaction.git
cd h2h-edu-interaction

# 2. Install the bits and bobs
npm install

# 3. Fire up the dev server
npm run dev
```

Now open the link it prints (usually **http://localhost:8080**) and you're in. Tap **"نیا صارف شامل کریں / Add learner"** at the bottom and start filling the canvas.

> 💡 **Want the mic to actually listen?** Open **Settings** (the gear, top corner) → **Audio source** → **Real microphone**, and allow the browser prompt. Real microphones need a secure context, so use `localhost` (which counts as secure) or an `https://` deploy.

### Build for production

```bash
npm run build     # outputs a static site into dist/
npm run preview   # serve that build locally to check it
```

The output in `dist/` is plain static files — drop them on any static host.

---

## 🎬 A quick tour

| | |
|---|---|
| **Settings sidebar** — switch audio source, tune sensitivity, and change language, all in place. | **Mobile** — the same canvas, re‑packed for a phone, with the control pill collapsed to icons. |
| ![Settings sidebar](docs/media/settings.png) | ![Mobile layout](docs/media/mobile.png) |

---

## 🛠️ Built with

- **[React 18](https://react.dev/)** + **[TypeScript](https://www.typescriptlang.org/)** — typed, tidy components.
- **[Vite](https://vitejs.dev/)** — instant dev server and a lean production build.
- **[Tailwind CSS](https://tailwindcss.com/)** + **[shadcn/ui](https://ui.shadcn.com/)** — the calm teal‑and‑peach look.
- **[Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)** — the real‑time loudness meter behind mic mode.
- **[lucide‑react](https://lucide.dev/)** for icons, **[sonner](https://sonner.emilkowal.ski/)** for the friendly toasts.

## 🗂️ Where things live

```
src/
├─ pages/Index.tsx        # the whole canvas: grid, controls, audio wiring
├─ components/
│  ├─ SettingsPanel.tsx   # the slide‑in settings sidebar
│  └─ ui/                 # shadcn/ui primitives
├─ hooks/use-mic-level.ts # Web Audio mic → live 0..100 loudness
├─ lib/i18n.ts            # Urdu + English strings and text direction
└─ index.css             # theme tokens + the "speaking" halo animation
```

---

## 🌱 Ideas for the next round

- Per‑panel microphones (one device per learner) with WebRTC.
- Name each tile, and remember the roster in `localStorage`.
- A "focus" mode that gently enlarges whoever's speaking.
- Dark theme for the projector at the back of a dim classroom.

---

## 📡 Live demo

Deploying soon — a hosted link will land right here. Until then, the three commands above have you running locally in under a minute.

## 📄 License

Released under the **MIT License** — learn from it, remix it, teach with it. Human to human. 🤝
