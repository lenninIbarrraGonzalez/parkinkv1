# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 15.5.5 application using the App Router architecture with TypeScript, React 19, and Tailwind CSS v4. The project was bootstrapped with `create-next-app` and uses Turbopack for faster development builds.

## Development Commands

### Running the Application
- `npm run dev` - Start the development server with Turbopack at http://localhost:3000
- `npm run build` - Create an optimized production build using Turbopack
- `npm start` - Start the production server (run after build)

### Code Quality
- `npm run lint` - Run ESLint to check for code issues

## Architecture

### Directory Structure
- `app/` - Next.js App Router directory containing routes and layouts
  - `layout.tsx` - Root layout with Geist font configuration
  - `page.tsx` - Homepage component
  - `globals.css` - Global Tailwind CSS styles
- `public/` - Static assets (SVG files, images)

### Key Technologies
- **Framework**: Next.js 15.5.5 with App Router
- **Build Tool**: Turbopack (enabled by default in dev and build)
- **Styling**: Tailwind CSS v4 with PostCSS
- **TypeScript**: Strict mode enabled, target ES2017
- **Fonts**: Geist Sans and Geist Mono via next/font

### TypeScript Configuration
- Path alias `@/*` maps to the root directory for cleaner imports
- Strict mode is enabled
- Module resolution set to "bundler" for optimal compatibility

### Linting
ESLint is configured with Next.js recommended rules:
- `next/core-web-vitals`
- `next/typescript`

Ignored directories: `node_modules`, `.next`, `out`, `build`, `next-env.d.ts`

## Development Notes

### App Router Conventions
This project uses the Next.js App Router (not the legacy Pages Router):
- Routes are defined by folder structure in `app/`
- `layout.tsx` defines shared UI for route segments
- `page.tsx` defines the unique UI for a route
- Server Components are the default; use "use client" directive for Client Components

### Turbopack
The project uses `--turbopack` flag in both dev and build scripts. Turbopack is Next.js's next-generation bundler that's significantly faster than Webpack.

### Tailwind CSS v4
This project uses Tailwind CSS v4, which has a different architecture than v3:
- No `tailwind.config.js` file (configuration is done via PostCSS plugin)
- Uses `@tailwindcss/postcss` plugin
- CSS variables and modern CSS features are utilized
