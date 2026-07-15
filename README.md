# Blog SPA Platform

A minimalist blog platform built as a static single-page application. Designed for writers and readers with a calm, content-first editorial aesthetic.

## Tech Stack

- **Framework:** React 18 (JavaScript / JSX)
- **Build Tool:** Vite 5
- **Styling:** Tailwind CSS 3 with custom design tokens
- **Routing:** React Router DOM 6
- **Design:** Minimalist house style — teal accent, Inter typeface, flat surfaces

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

### Production Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
code/
├── index.html              # HTML entry point (Inter font, theme init)
├── package.json            # Dependencies and scripts
├── vite.config.js          # Vite configuration
├── tailwind.config.cjs     # Tailwind CSS configuration with design tokens
├── postcss.config.cjs      # PostCSS plugins
└── src/
    ├── index.css           # Tailwind directives + design token CSS variables
    ├── main.jsx            # React entry point
    └── App.jsx             # Root application component
```

## Design Tokens

The project uses a semantic design token system with:

- **Teal accent** — a considered editorial color (not default blue)
- **Warm-whisper neutral ramp** — perceptually even grey steps with subtle warmth
- **Alpha-capable colors** — all tokens defined as space-separated RGB channels
- **Light and dark themes** — both fully defined, runtime-switchable

## License

This project is private and proprietary. All rights reserved.
