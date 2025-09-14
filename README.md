# Gemini Frontend Clone Assignment – Kuvaka Tech

A modern React + Vite frontend assignment inspired by Google's Gemini UI, built for Kuvaka Tech.

## Features

- ⚡️ Vite-powered fast development
- 🎨 Tailwind CSS for styling
- 🗂 Modular component structure
- 🔒 Authentication (Login, OTP Verification)
- 💬 Chatroom with enhanced input, typing indicator, and skeleton loaders
- 🧩 Redux Toolkit for state management
- 🌗 Theme toggling (light/dark)
- 🛠 Custom hooks for persistence, infinite scroll, keyboard shortcuts, and more

## Project Structure

```
gemini-clone/
├── public/
│   └── vite.svg
├── src/
│   ├── app/                # Redux store
│   ├── assets/             # Images and SVGs
│   ├── components/         # UI and feature components
│   │   ├── auth/           # Login, OTP
│   │   ├── chatroom/       # Chatroom UI
│   │   ├── common/         # Shared UI elements
│   │   ├── dashboard/      # Dashboard
│   │   ├── demo/           # Demo (empty)
│   │   └── ui/             # Buttons, Inputs, Modals, etc.
│   ├── contexts/           # Theme context
│   ├── features/           # Redux slices
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # Utility functions
│   ├── utils/              # Local storage, toast
│   ├── App.jsx
│   ├── main.jsx
│   ├── App.css
│   └── index.css
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── jsconfig.json
├── eslint.config.js
├── netlify.toml
├── vercel.json
└── components.json
```

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start development server:**
   ```bash
   npm run dev
   ```

3. **Build for production:**
   ```bash
   npm run build
   ```

4. **Preview production build:**
   ```bash
   npm run preview
   ```

## Scripts

- `dev` – Start Vite dev server
- `build` – Build for production
- `preview` – Preview production build
- `lint` – Run ESLint

## Tech Stack

- React
- Vite
- Tailwind CSS
- Redux Toolkit
- ESLint

## Deployment

Supports deployment on Netlify and Vercel (see `netlify.toml` and `vercel.json`).

## License

This project is for educational and assignment purposes at Kuvaka Tech.
