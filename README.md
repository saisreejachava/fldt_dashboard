# FLDT Digital Twin Website

A cinematic, scroll-driven React website for presenting a Jacksonville-focused digital twin concept. The project combines an animated skyline hero, geospatial platform messaging, interactive capability sections, roadmap content, updates, partner information, and a footer experience into a polished single-page web application.

## Project Overview

This website was created as a take-home assessment project to communicate the vision of a Florida / Jacksonville digital twin platform. It uses motion, canvas animation, WebGL-ready dependencies, and responsive UI sections to make the concept feel immersive and modern.

The site highlights:

- A dynamic Jacksonville skyline hero with animated day/night ambience.
- Platform capability cards for 3D geospatial visualization, real-time data layers, infrastructure modeling, and research collaboration.
- FLDT product and institutional pillar sections.
- A project roadmap with complete, active, and upcoming phases.
- Blog/update and partner-style sections for a fuller product narrative.
- A polished footer with Jacksonville visitor and city-resource content.

## Tech Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- GSAP
- Three.js ecosystem packages:
  - `three`
  - `@react-three/fiber`
  - `@react-three/drei`
  - `@react-three/postprocessing`

## Project Structure

```text
jax-city-2/
├── src/
│   ├── components/
│   │   ├── BlogSection.tsx
│   │   ├── CinematicSection.tsx
│   │   ├── ContentSection.tsx
│   │   ├── CustomCursor.tsx
│   │   ├── Footer.tsx
│   │   ├── HeroSection.tsx
│   │   ├── InteractiveSection.tsx
│   │   ├── Navbar.tsx
│   │   ├── PartnersSection.tsx
│   │   ├── ProjectOverview.tsx
│   │   └── TimelineSection.tsx
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
└── vite.config.ts
```

## Getting Started

### Prerequisites

Install Node.js and npm before running the project. This project was built with a modern Node/Vite setup.

Recommended:

- Node.js 20 or newer
- npm 10 or newer

### Installation

```bash
npm install
```

### Run Locally

```bash
npm run dev
```

Then open the local URL shown in the terminal, usually:

```text
http://localhost:5173
```

### Build for Production

```bash
npm run build
```

The production build will be generated in the `dist/` folder.

### Preview Production Build

```bash
npm run preview
```

## Available Scripts

```bash
npm run dev
```

Starts the Vite development server.

```bash
npm run build
```

Runs TypeScript build checks and creates the production Vite build.

```bash
npm run preview
```

Serves the production build locally for review.

```bash
npm run lint
```

Runs ESLint across the project.

## Design and Development Notes

- Google Stitch was used for design exploration, prototyping, and visual style direction.
- Claude Code was used to help generate and refine the website implementation.
- The final project was reviewed, organized, and prepared for GitHub/Vercel deployment.

## Deployment

This project is ready to deploy on Vercel as a Vite React application.

Recommended Vercel settings:

- Framework Preset: `Vite`
- Build Command: `npm run build`
- Output Directory: `dist`
- Install Command: `npm install`

## GitHub

This folder may not already be initialized as a Git repository. If it is your first time pushing this project, initialize Git, commit the files, create a GitHub repository, and push the code to GitHub.

## Author

Saisreeja Chava

## Acknowledgements

This project was completed as part of a take-home assessment. Google Stitch was used for design/prototyping support, and Claude Code was used as an AI-assisted coding tool during website generation and refinement.
