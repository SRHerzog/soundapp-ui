## Overview

React + TypeScript frontend for soundapp. Displays audio spectrum analysis and visualizations.

## Tech Stack

- React 19 + TypeScript
- Vite 7 for build/dev
- No additional UI libraries

## Project Structure

```
src/
├── api/
│   └── client.ts      # HTTP client for soundapp backend
├── components/
│   └── stack/
│       └── SpectrumAnalyzer.tsx  # Audio spectrum visualization
├── App.tsx            # Main app component
└── main.tsx           # Entry point
```

## API Client (src/api/client.ts)

Connects to soundapp Flask server. Configure base URL via `VITE_API_URL` env var (default: `http://localhost:5000`).

Functions:
- `getFeatures()` - Fetch all features
- `getFeaturesCount()` - Fetch feature counts by tag
- `getFeaturesByTag(tag)` - Fetch features for specific tag
- `getHealth()` - Health check

## Commands

```bash
npm run dev      # Start dev server
npm run build    # Build for production
npm run lint     # Run ESLint
npm run preview  # Preview production build
```
