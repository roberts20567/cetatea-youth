# Cum soliciți modificări pe site (echipa Social Media)

1. Mergi la **Issues → New issue** și alege formularul potrivit (conținut sau design).
2. Completează câmpurile și trage pozele în caseta „Poze / fișiere”.
3. Adaugă tu eticheta `claude-ready` pe issue. Din acel moment Claude pregătește singur un Pull Request (durează câteva minute).
4. În PR vei vedea un rezumat și (dacă e activat) un link de preview. Dacă ceva trebuie schimbat, scrie un comentariu: `@claude fă titlul mai scurt`.
5. Când ești mulțumit, maintainerul aprobă și face merge. Nimic nu ajunge online fără aprobarea lui.

Sfaturi: o cerere = o schimbare logică; scrie textele exact cum vrei să apară; pentru video-uri mari folosește YouTube.

## Setup (maintainer)

- Instalează aplicația GitHub Claude: rulează `/install-github-app` în Claude Code sau vezi https://github.com/apps/claude
- Repo → Settings → Environments → New environment `claude`: Deployment branches = `main` only; adaugă secretul `ANTHROPIC_API_KEY` AICI (nu la repo secrets). Setează și o limită de cheltuieli pe cheia API.
- Creează etichetele: `claude-ready`, `content`, `feature`
- Settings → Rules → Rulesets pentru `main`: require PR, 1 approval, Code Owners review, status check `verify`, block force-push
- Dă colegilor acces `Write` (pot adăuga eticheta singuri). Protecția reală e ruleset-ul de mai sus: fără bypass pentru nimeni (admin inclus), iar `.github/` și `CLAUDE.md` necesită aprobarea ta prin CODEOWNERS.
