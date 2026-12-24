# SonicType

**SonicType** is a minimalist, distraction-free touch-typing trainer and WPM speed test built with React, Vite, and Tailwind CSS v4.

**Live Site:** [https://sonictype.vercel.app](https://sonictype.vercel.app)

## Features
- **Practice modes**: Words (`Home Row`, `Top/Bottom Row`, `Mixed`), Quotes, Paragraphs, Code (with auto-indent), Weak Keys (weighted drills), Classic Drills (`Exercise 1`–`Exercise 15`), and Custom text
- **Error rules**: `Flow` and `Stop-on-Error`
- **Keyboard-first controls**: `Esc` to stop an active session, `Enter` to start the next test, and `Tab+Enter` to restart
- **Interactive ANSI keyboard** with optional finger-zone guide, homing bumps, next-key glow, and keystroke flashes
- **Synthesized sound & voice**: Mech, Membrane, Typewriter, and Mute (Web Audio API), plus Voice Prompt and Voice Feedback (`speechSynthesis`), with error audio cues muted when Mute is selected
- **Focus mode**, **Dark / Light themes**, and **local progress tracking** (best WPM, streak, weak keys, mistake pairs)
- **Results modal** with WPM consistency chart, weak-key heatmap, and confusion insights

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Production assets are output to the `dist` directory. You can preview the build locally with:

```bash
npm run preview
```

## Deploy

### Vercel
1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the project in the Vercel dashboard.
3. Confirm the detected settings:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Click **Deploy**.

### Netlify
1. Push this repository to your Git provider.
2. Create a new site in Netlify and import the repository.
3. Set the build configuration:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
4. Click **Deploy site**.
