# Setup checklist — Cetatea Youth repo, Cloudflare & Claude cloud

One-time setup for the maintainer. Claude's working rules live in `CLAUDE.md`.

## 1. Local PC (done)

- [x] Node 24+ installed (`node -v` → v24 or newer; the PC has Node 26, which is fine).
- [x] Repo pushed to GitHub (`roberts20567/cetatea-youth`, public).
- [ ] Optional: install GitHub CLI for creating PRs from VS Code: `winget install GitHub.cli`, then `gh auth login`.

## 2. GitHub settings

**Settings → General → Pull Requests**

- [ ] Untick **Allow merge commits** and **Allow rebase merging**; keep **Allow squash merging**.
- [ ] Tick **Automatically delete head branches**.

**Settings → Rules → Rulesets → New ruleset → New branch ruleset**

- Ruleset name: `protect-main`, Enforcement status: **Active**
- Target branches: **Add target → Include default branch**
- Rules:
  - [ ] **Restrict deletions**
  - [ ] **Block force pushes**
  - [ ] **Require a pull request before merging** (Required approvals: `0` — you're the only maintainer; allowed merge methods: **Squash** only)
  - [ ] **Require status checks to pass** → add `verify` (appears after CI has run once on a PR)
- Bypass list: leave empty (or add yourself as **Repository admin** if you ever need an emergency fix).

## 3. Cloudflare (hosting + PR previews)

1. Sign up / log in at dash.cloudflare.com (free plan).
2. **Workers & Pages → Create application → Import a repository (GitHub)** → authorize the Cloudflare GitHub app for `cetatea-youth`.
3. Project settings:
   - **Project/Worker name:** `cetatea-youth` (must match `name` in `wrangler.jsonc`, or builds fail)
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy` (default)
   - **Root directory:** `/`
4. **Save and Deploy.** Node version is read from `.nvmrc` (24).
5. The Worker → **Settings → Build → Branch control**: production branch `main`, tick **Enable Preview Builds** (so every PR branch gets a preview URL + PR comment).
6. Later, when the domain is ready: Worker → **Settings → Domains & Routes → Add → Custom domain** (the domain's DNS must be on Cloudflare). Then set the real URL in `astro.config.mjs` / `PUBLIC_SITE_URL`.

Free plan: 3,000 build minutes/month, 1 concurrent build — far more than this site needs.

## 4. Claude Code — VS Code

- [ ] Claude Code extension installed and signed in; open `d:\cetatea-youth` and ask "what does CLAUDE.md say about media?" to confirm it's loaded.

## 5. Claude Code — cloud (claude.ai/code + mobile app Code tab)

1. Open **claude.ai/code** → connect GitHub and install the **Claude GitHub App** on `cetatea-youth`.
2. On the new-session screen, open the environment selector → **New environment**:
   - **Name:** `cetatea-youth`
   - **Network access:** **Limited** with **Allow package managers** ticked (covers npm, GitHub, nodejs.org, Ubuntu apt).
   - **Environment variables:**
     ```env
     NODE_ENV=development
     ASTRO_TELEMETRY_DISABLED=1
     PUBLIC_SITE_URL=https://cetateayouth.ro
     BASH_DEFAULT_TIMEOUT_MS=300000
     ```
   - **Setup script** (runs as root, cached ~7 days if it finishes in < 5 min):

     ```bash
     #!/bin/bash
     set -uo pipefail

     # Media tools for optimizing uploaded photos/video loops (non-critical)
     apt-get update -qq && apt-get install -y -qq ffmpeg webp || true

     # Node 24 (the VM ships Node 22 at an unspecified patch; Astro 7 needs >= 22.23.4)
     if [ ! -x /opt/node24/bin/node ]; then
       base=https://nodejs.org/dist/latest-v24.x
       file=$(curl -fsSL $base/SHASUMS256.txt | grep -o 'node-v[0-9.]*-linux-x64.tar.xz' | head -1) \
         && mkdir -p /opt/node24 \
         && curl -fsSL $base/$file | tar -xJ -C /opt/node24 --strip-components=1 \
         || echo "Node 24 install failed; the SessionStart hook will retry"
     fi
     exit 0
     ```

   - **Add environment.**

3. The repo's `.claude/settings.json` SessionStart hook then puts Node 24 on PATH and runs `npm ci` automatically each session.

## 6. Cloud smoke test (from the phone)

Start a session in the mobile app's **Code** tab on `cetatea-youth` / `main` with the `cetatea-youth` environment:

> Read CLAUDE.md. Run `node -v` and `npm run verify`. Then on a new `feat/base-theme` branch scaffold `BaseLayout.astro` with the three themes (citadel-dark, lumina-light, camp-neon), the anti-flash theme script and a theme switcher, use it in `index.astro`, run verify again, push, and open a PR.

Then: wait for the CI check to go green and the Cloudflare preview comment, open the preview on the phone, and squash-merge.

## 7. Adding photos from the phone

1. In the GitHub app/website, create a branch `content/<name>` (e.g. `content/tabara-2026`).
2. Upload photos/clips into `media/` on that branch (**Add file → Upload files**).
3. Start a Claude cloud session on that branch: _"Integrate the new files in media/ into a gallery for Tabăra 2026."_
4. Review the preview, squash-merge. The raw uploads never reach `main`.
