# CLAUDE.md — Cetatea Youth Website

## 1. Project Overview & Goals

- **Project:** Official identity website for **Cetatea Youth**, the youth ministry of **Biserica Cetatea Alba Iulia** (Romania).
- **Primary audience:** Teenagers and young adults (14–25) discovering the group via Instagram/WhatsApp links or friends, plus existing members looking for meeting times, events, and photo recaps.
- **Language:** Romanian (`ro-RO`, `<html lang="ro">`). Always use proper diacritics `ă â î ș ț` — comma-below `ș`/`ț`, never cedilla `ş`/`ţ` (a test enforces this in `src/`).
- **Core goals:**
  1. Communicate authentic identity: rooted in faith and Biserica Cetatea, energetic, welcoming, non-cliché.
  2. Showcase real community life using photos and videos provided by the team.
  3. Crisp scroll-driven animations and switchable color themes without hurting mobile performance (target Lighthouse Performance ≥ 95).
  4. 100% static output, zero backend maintenance.

## 2. Tech Stack

- **Framework:** Astro 7 (`output: 'static'`), `<ClientRouter />` (from `astro:transitions`) for View Transitions.
- **Runtime:** Node **24** (pinned in `.nvmrc`; used by CI, Cloudflare and cloud sessions). Astro requires Node ≥ 22.23.4.
- **Language:** TypeScript, `strict`.
- **Styling:** Tailwind CSS v4 via `@tailwindcss/vite` (wired in `astro.config.mjs`) + semantic CSS variables in `src/styles/themes.css`.
- **Motion:** GSAP + `ScrollTrigger`, centralized in `src/scripts/animations.ts`.
- **Fonts:** Self-hosted `@fontsource-variable/space-grotesk`, `plus-jakarta-sans`, `jetbrains-mono`.
- **Content:** Astro Content Collections (`src/content/events/`, `src/content/stories/`) validated with Zod in `src/content.config.ts`.
- **Hosting:** Cloudflare Workers static assets (`wrangler.jsonc`, serves `dist/`). Every non-`main` branch gets a preview URL posted on its PR.
- **Tooling:** ESLint (flat config, `typescript-eslint` + `eslint-plugin-astro`), Prettier (+ `prettier-plugin-astro`), Vitest (`tests/**/*.test.ts`).
- **Package manager:** `npm` only. Never introduce yarn/pnpm/bun. Never hand-edit `package-lock.json`.

## 3. Commands

Run from the repository root:

```bash
npm run dev            # dev server (for agents: `npx astro dev --background`, see AGENTS.md)
npm run build          # static build -> dist/
npm run preview        # preview the production build
npm run check          # astro check (types)
npm run lint           # eslint
npm run format         # prettier --write
npm run format:check   # prettier --check
npm run test           # vitest
npm run verify         # check + lint + format:check + test + build — the mandatory gate
```

**Rule:** every change MUST pass `npm run verify` before committing. Run `npm run format` first if `format:check` fails.

## 4. Coding Standards & UI/UX

- **Semantic theme tokens only:** never hardcode brand/surface/text hex colors in `.astro`/`.ts`. Map Tailwind utilities to the CSS variables in `src/styles/themes.css` (`--bg-primary`, `--bg-surface`, `--text-primary`, `--text-muted`, `--accent-primary`, `--accent-secondary`, `--border-subtle`) so every theme (`citadel-dark`, `lumina-light`, `camp-neon`) stays consistent.
- **Zero theme flash:** theme is stored in `localStorage` under `cetatea-theme` and applied to `document.documentElement.dataset.theme` by an `is:inline` script in `BaseLayout.astro` before first paint. Re-apply it on `astro:after-swap` so View Transitions don't reset it.
- **GSAP + View Transitions lifecycle:** initialize animations on `astro:page-load`; on `astro:before-swap` kill them (`ScrollTrigger.getAll().forEach((t) => t.kill())` / revert the `gsap.matchMedia()` context) so nothing duplicates after client-side navigation.
- **Reduced motion:** wrap all scroll/entrance animations in `gsap.matchMedia()` with `(prefers-reduced-motion: no-preference)`. With reduced motion, content must be immediately visible (`opacity: 1`) — never hide content in CSS waiting for JS.
- **Mobile-first:** design for 375–430px first (most traffic comes from Instagram/WhatsApp in-app browsers). Touch targets ≥ 44×44px.
- **Accessibility:** WCAG AA contrast in every theme, semantic landmarks (`<header>`, `<main>`, `<section>`, `<footer>`), visible focus rings, keyboard-navigable menus/modals/lightboxes.
- **Component hygiene:** prefer `.astro` components and small vanilla TS modules. Add a UI-framework island only when real stateful interactivity requires it.

## 5. Media Intake Workflow

Raw media arrives in `media/` in one of two ways:

- **From the PC:** the maintainer drops files into `media/` locally.
- **From the phone:** the maintainer uploads files to `media/` on a `content/<name>` branch via the GitHub app/website, then starts a cloud session on that branch.

When asked to integrate media:

1. **Photos** (`.jpg .jpeg .png .webp .heic`): copy into `src/assets/media/<album>/` with lowercase kebab-case names (e.g. `tabara-2026-foc-de-tabara.jpg`). If a photo is larger than ~2560px on its long edge or > 3 MB, downscale it first (`sharp` is installed). `sharp` can't decode HEIC: convert with `ffmpeg` if available, otherwise ask the maintainer to re-upload as JPEG. Render only with Astro's `<Image />`/`<Picture />` from `astro:assets`, always with descriptive Romanian `alt` text.
2. **Video loops** (`.mp4 .webm .mov`): only compressed, muted web loops **< 10 MB** go into `public/media/videos/`. Compress with `ffmpeg` when available (e.g. H.264, `-an`, ≤ 1080p, `-crf 28`, `-movflags +faststart`). If it can't get under 10 MB, stop and tell the maintainer to host it on YouTube/Vimeo instead.
3. **Delete the raw files from `media/`** in the same change. CI fails if anything other than `media/README.md`/`.gitkeep` is left there, and squash-merging keeps the raw originals out of `main`'s history.
4. Never commit files with personal data visible beyond what the team intended (e.g. minors' full names in alt text — use first names or none).

## 6. Git Workflow

The repo is worked on from the local PC (VS Code) and from cloud sessions (claude.ai/code or the Claude mobile app's Code tab). To avoid conflicts:

- **Never commit directly to `main`.** Every change goes on a branch and merges via PR (Squash and Merge; merged branches are auto-deleted).
- **Branch names:** `feat/<name>` (pages, sections, animations, themes), `fix/<name>`, `content/<name>` (events, copy, gallery drops), `chore/<name>` (deps, CI, tooling).
- **One logical change per branch/PR** so it's reviewable on a phone.
- **PR description:** concise summary of changed files, new/changed routes, and anything to check on the Cloudflare preview. Fill in `.github/pull_request_template.md`.

### Cloud sessions (claude.ai/code, mobile)

- Start from the latest `origin/main` unless the maintainer points you at an existing branch (e.g. a `content/...` branch with uploaded media).
- The SessionStart hook (`scripts/cloud-session-start.sh`) puts Node 24 on PATH and runs `npm ci`. If `node -v` isn't v24, run `bash scripts/cloud-session-start.sh` and `export PATH=/opt/node24/bin:$PATH`.
- `gh pr create` does **not** work in cloud sessions (the GitHub proxy blocks GraphQL). After pushing, either tell the maintainer to tap **Create PR** in the session's changes view, or open it via the REST API:
  `gh api repos/{owner}/{repo}/pulls -f title='…' -f head='<branch>' -f base=main -f body='…'`
- The proxy also blocks deleting branches and pushing tags — don't try.

### Local VS Code (Windows)

- Before starting: `git checkout main && git pull --ff-only`, then create a branch.
- To continue a cloud session locally: `claude --teleport` (or `/teleport` inside Claude Code), or `git fetch origin && git checkout <branch>`.
- Line endings are LF everywhere (`.gitattributes`); don't introduce CRLF.

### Safety

- Never commit `.env` files, secrets, or raw/uncompressed video.
- Never hand-edit `package-lock.json`; use `npm install`/`npm uninstall`.

## 7. References

- Human setup checklist (cloud environment, Cloudflare, GitHub settings): `docs/SETUP.md`.
- Astro-specific agent notes and doc links: @AGENTS.md
