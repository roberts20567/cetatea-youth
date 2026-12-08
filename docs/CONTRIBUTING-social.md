# Cum soliciți modificări pe site (echipa Social Media)

1. Mergi la **Issues → New issue** și alege formularul potrivit (conținut sau design).
2. Completează câmpurile și trage pozele în caseta „Poze / fișiere”.
3. Un maintainer verifică cererea și adaugă eticheta `claude-ready`. Din acel moment Claude pregătește singur un Pull Request.
4. În PR vei vedea un rezumat și (dacă e activat) un link de preview. Dacă ceva trebuie schimbat, scrie un comentariu: `@claude fă titlul mai scurt`.
5. Când ești mulțumit, maintainerul aprobă și face merge. Nimic nu ajunge online fără aprobarea lui.

Sfaturi: o cerere = o schimbare logică; scrie textele exact cum vrei să apară; pentru video-uri mari folosește YouTube.

## Setup (maintainer)

- Instalează aplicația GitHub Claude: rulează `/install-github-app` în Claude Code sau vezi https://github.com/apps/claude
- Repo → Settings → Secrets → Actions: `ANTHROPIC_API_KEY`
- Creează etichetele: `claude-ready`, `content`, `feature`
- Settings → Rules → Rulesets pentru `main`: require PR, 1 approval, Code Owners review, status check `verify`, block force-push
- Dă colegilor acces `Read` (pot deschide issues) – nu `Write`
