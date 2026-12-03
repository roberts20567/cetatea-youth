# CLAUDE.md — Cetatea Youth Website

## 1. Project Overview & Goals
- **Project:** Official identity website for **Cetatea Youth**, the youth ministry of **Biserica Cetatea Alba Iulia** (Romania).
- **Primary Audience:** Teenagers and young adults (14–25) discovering the group via social media or friends, plus existing members looking for meeting times, events, and photo recaps.
- **Primary Language:** Romanian (ro-RO). Always use proper Romanian diacritics (`ă, â, î, ș, ț` — comma-below `ș`/`ț`, never cedilla `ş`/`ţ`).
- **Core Goals:**
  1. Communicate authentic identity: rooted in faith and Biserica Cetatea, energetic, welcoming, and non-cliché.
  2. Showcase real community life using photos and videos provided by the team.
  3. Deliver crisp scroll-driven animations and switchable color themes without sacrificing mobile performance (target Lighthouse Performance >= 95).
  4. Stay 100% static-deployable with zero backend maintenance.

## 2. Tech Stack & Architecture Conventions
- **Framework:** Astro 5 (static output mode, `<ClientRouter />` enabled for View Transitions).
- **Language:** TypeScript (`strict` mode).
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) + semantic CSS variables in `src/styles/themes.css`.
- **Motion:** GSAP + `ScrollTrigger` centralized in `src/scripts/animations.ts`.
- **Fonts:** Self-hosted via `@fontsource` (`@fontsource-variable/space-grotesk`, `@fontsource-variable/plus-jakarta-sans`, `@fontsource-variable/jetbrains-mono`).
- **Content:** Astro Content Collections (`src/content/events/`, `src/content/stories/`) validated with Zod in `src/content.config.ts`.
- **Package Manager:** `npm` only (`package-lock.json` is authoritative). Do not introduce `yarn`, `pnpm`, or `bun`.

### Media Intake Workflow (`media/` folder)
The maintainer drops raw photos and clips into `/media/` for Claude to integrate. When asked to use new files from `/media/`:
1. **Photos (`.jpg`, `.jpeg`, `.png`, `.webp`):** Move or copy them into the appropriate subfolder under `src/assets/media/<album>/` with clean lowercase kebab-case filenames (e.g., `tabara-2026-foc-de-tabara.jpg`). Always render them with Astro's `<Image />` component (`astro:assets`) and descriptive Romanian `alt` text.
2. **Short Video Loops (`.mp4`, `.webm`):** Only place compressed, muted web loops under **10 MB** into `public/media/videos/`. If a file in `/media/` exceeds 10 MB, compress it with `ffmpeg` if available, or stop and flag it to the user to host on YouTube/Vimeo instead of committing a large binary.
3. **Never** leave unused multi-megabyte raw duplicates in `/media/` after organizing them unless the user asks to keep them.

## 3. Exact Commands
Run these from the repository root:

```bash
# Development server (local VS Code)
npm run dev

# Full production build (static output to dist/)
npm run build

# Preview production build locally
npm run preview

# Type-checking (Astro + TypeScript)
npm run check

# Linting & formatting
npm run lint
npm run format:check
npm run format

# Unit / schema / smoke tests (Vitest)
npm run test

# Mandatory pre-commit verification gate (runs check + lint + test + build)
npm run verify
``
**Rule**: Every code change MUST pass npm run verify before committing or opening a PR.

4. Coding Standards & UI/UX Guidelines

Semantic Theme Tokens Only: Never hardcode brand/surface/text hex colors inside .astro or .ts components. Always map Tailwind utilities to CSS variables defined in src/styles/themes.css (--bg-primary, --bg-surface, --text-primary, --text-muted, --accent-primary, --accent-secondary, --border-subtle) so all themes (citadel-dark, lumina-light, camp-neon) stay consistent.

Zero Theme Flash (Anti-FOUC): Theme state is stored in localStorage under cetatea-theme and applied to document.documentElement.dataset.theme via an inline is:inline script in BaseLayout.astro before first paint.

View Transitions + GSAP Lifecycle: Always initialize and clean up ScrollTriggers on Astro astro:page-load and astro:before-swap events (ScrollTrigger.getAll().forEach(t => t.kill())) so animations never duplicate or break on client-side navigation.

Reduced Motion: Wrap all scroll and entrance animations inside gsap.matchMedia() checking (prefers-reduced-motion: no-preference). If reduced motion is enabled, elements must remain immediately visible (opacity: 1).

Mobile-First & Touch-Friendly: Design for 375px–430px viewports first (primary traffic comes from Instagram/WhatsApp links). Minimum interactive touch target: 44x44px.

Accessibility: Maintain WCAG AA contrast across every theme, use semantic landmarks (<header>, <main>, <section>, <footer>), visible focus rings, and keyboard-navigable modals/lightboxes.

Component Hygiene: Prefer native .astro components and small vanilla TypeScript modules over heavy client-side JS frameworks. Only add a UI framework island if genuine stateful interactivity requires it.

5. Git Workflow (Local VS Code + Cloud/Mobile Sync)

This repository is worked on from both a local PC (VS Code) and remote cloud sessions (claude.ai/code / mobile app while the PC is asleep). Follow these rules strictly to prevent merge conflicts:
Never commit directly to main. All changes—local or cloud—go on a dedicated branch and merge via Pull Request.

    Branch Naming:

        feat/<short-kebab-name> — new pages, sections, animations, themes

        fix/<short-kebab-name> — bug fixes, layout tweaks

        content/<short-kebab-name> — new events, copy updates, gallery drops

        chore/<short-kebab-name> — dependencies, CI, tooling

    Cloud / Mobile Session Rules:

        Start from the latest origin/main.

        Keep each session scoped to one logical change so PRs stay small and reviewable on mobile.

        Run npm run verify before committing.

        Push the branch and open a GitHub PR with a concise summary of changed files, new routes, and screenshots/notes if relevant.

    Local VS Code Sync Rules:

        Before starting local work, always run git checkout main && git pull --ff-only.

        To continue a cloud session at the desk, either check out its remote branch (git fetch origin && git checkout <branch>) or use Claude's /teleport workflow.

        Merge PRs via Squash and Merge on GitHub and delete merged remote branches so history stays linear.

    Lockfile & Config Safety:

        Never manually edit package-lock.json.

        Never commit .env files, API secrets, or raw uncompressed video files.

---

## 3. `claude.ai/code` Environment Variables, Setup Script & Project Hook

Cloud sessions run on an isolated Ubuntu 24.04 container with Node.js 20–22 already available. Split configuration cleanly into two layers: **Cloud Environment Settings** (OS-level caching + env vars) and **`.claude/settings.json`** (repo-level dependency install).

### A. Cloud Environment Settings (`claude.ai/code` -> Environment Selector -> New/Edit Environment)

*   **Network access:** Keep **Limited** (default). It allows `registry.npmjs.org` and `github.com`, which is all `npm ci` and `@fontsource` need.
*   **Environment variables** (paste in `.env` format):
    ```env
    NODE_ENV=development
    ASTRO_TELEMETRY_DISABLED=1
    PUBLIC_SITE_URL=https://cetateayouth.ro
    BASH_DEFAULT_TIMEOUT_MS=300000
    ```
    *   `NODE_ENV=development` ensures `npm ci` always installs `devDependencies` (Astro, TypeScript, ESLint, Vitest).
    *   `BASH_DEFAULT_TIMEOUT_MS=300000` gives 5 minutes of headroom for heavy Sharp image optimization builds.
    *   If you later add a third-party form endpoint (e.g., Formspree/Web3Forms), add `PUBLIC_FORM_ENDPOINT=...` here. If you ever introduce a private API token, use **Network secrets** instead of plain environment variables so the secret never leaks into shell variables or files.
*   **Setup script** (runs as root before the session starts; Anthropic snapshots the disk for ~7 days when it finishes under 5 minutes and exits `0`):
    ```bash
    #!/bin/bash
    set -euo pipefail

    # Optional media tools so Claude can optimize dropped images/short video loops
    apt-get update -qq && apt-get install -y -qq ffmpeg webp || true

    # Pre-warm npm cache directory
    mkdir -p /root/.npm
    node -v
    npm -v
    exit 0
    ```
    Notice `|| true` on the `apt-get` line and explicit `exit 0`—a non-zero exit prevents the cloud session from starting.

### B. Project `SessionStart` Hook (`.claude/settings.json`)

Commit this file into the repo so any fresh cloud VM automatically runs `npm ci` if `node_modules` is missing, without slowing down your local Windows/Mac VS Code sessions:

```json
{
  "hooks": {
    "SessionStart": [
      {
        "matcher": "startup",
        "hooks": [
          {
            "type": "command",
            "command": "bash -c 'if [ \"$CLAUDE_CODE_REMOTE\" = \"true\" ] && [ ! -d node_modules ]; then npm ci --prefer-offline --no-audit; fi'"
          }
        ]
      }
    ]
  }
}