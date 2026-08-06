# PolyMind AI 🌐

**Talk in Any Language. Think Without Limits.**

A next-generation multilingual AI chatbot with a cinematic UI: holographic 3D background, glassmorphism design system, and seamless mixed-language conversations (e.g. Telugu + English).

## Features

- **Multilingual intelligence** — auto-detects 100+ languages (script + transliteration detection) and replies in the user's language, including mixed-language messages.
- **Futuristic landing page** — real-time 3D AI orb (React Three Fiber), neural network web, floating particles, mouse-follow glow, and an animated multilingual typing effect.
- **Premium chat UI** — collapsible glass sidebar, animated message bubbles, Markdown + GFM tables + syntax-highlighted code, copy / regenerate / speak actions.
- **Advanced input** — auto-resizing textarea, voice input with live waveform, emoji picker, attachments, character counter, live language detection badge.
- **Rich motion** — Framer Motion spring physics, GSAP-free buttery rAF loops, 3D tilt cards, animated gradient borders, staggered scroll reveals.
- **Dark-first theming** — Dark (default) / Light / Neon with a neon-glow design system.
- **Fully responsive** — mobile bottom nav, drawer sidebar, optimized 3D on small screens.

## Tech Stack

React 18 · TypeScript · Vite 5 · Tailwind CSS · Framer Motion · Three.js / React Three Fiber · Lucide React · Zustand · react-markdown + remark-gfm + react-syntax-highlighter

## Getting Started

```bash
npm install
npm run dev        # http://localhost:5173
```

```bash
npm run build      # production build (code-split chunks)
npm run preview    # preview the production build
```

## Project Structure

```
src/
 ├── api/client.ts          ← AI backend (Gemini streaming)
 ├── components/
 │    ├── animations/       ← ParticleCanvas, TiltCard, TypingText, Reveal, …
 │    ├── cards/            ← FeatureCard, CapabilityCard
 │    ├── chat/             ← Sidebar, ChatInterface, MessageBubble, ChatInput
 │    ├── layout/           ← Navbar, Footer, Hero, ThemeProvider
 │    └── three/            ← AIOrb, NeuralNetwork, ParticleField, Scene3D
 ├── data/                  ← languages, features, capabilities, starter demo
 ├── hooks/                 ← typing, media queries, speech, mouse position
 ├── pages/                 ← LandingPage, ChatPage
 ├── store/                 ← Zustand chat store (persisted to localStorage)
 ├── styles/                ← design system (glassmorphism, neon, themes)
 ├── types/                 ← shared TypeScript types
 └── utils/
      ├── detectLanguage.ts ← script + transliteration detection
      └── mockResponses.ts  ← offline multilingual mock engine
```

## Connecting a Real AI

The chat talks to **Google Gemini** and can answer any question. Get a free API
key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey), then:

1. Copy `.env.example` → `.env`
2. Set `VITE_GEMINI_API_KEY=<your key>`
3. Restart `npm run dev`

The chat talks to the current `gemini-flash-latest` model by default
(`VITE_GEMINI_MODEL`). The free tier allows thousands of requests per day. Set
`VITE_AI_PROVIDER=mock` only for offline demo testing (the landing demo always
uses canned responses).

All requests flow through `src/api/client.ts` (`streamAI` / `queryAI`), so the
UI and language logic never change.

## Language Detection

`src/utils/detectLanguage.ts` combines two signals:

1. **Unicode script ranges** — Telugu, Hindi/Marathi, Tamil, Kannada, Malayalam, Bengali, Urdu, Arabic, Russian, Greek, Thai, CJK, Korean, Spanish accented chars.
2. **Transliteration keywords** — Latin-script Indian words (`enti`, `ela`, `vanakkam`, `kaise`, …) so messages like *"Hi ra, weather enti today?"* resolve to **Telugu + English**.

It returns a dominant language plus mixed-language metadata, which drives the chat's language badge, suggestions, and response routing.
