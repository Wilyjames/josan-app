---
name: finanzportal-app
description: "Où vit josan-finanzportal, comment le lancer (2 serveurs), et le piège du mode démo"
metadata: 
  node_type: memory
  type: project
  originSessionId: 4729c755-47c1-413e-881c-765bc06c58b7
  modified: 2026-08-20T17:48:32.231Z
---

**josan-finanzportal** (2e app de le propriétaire, développée avec Claude) ne porte pas son nom sur le disque :
`C:\Users\wilfr\OneDrive - Josan GmbH\Einsatzplanung\Josan GmbH\Dokumente\Josan Eingang&Ausgangsrechnung`

- Pilotage factures entrantes/sortantes Josan GmbH. React 19 + Vite, worker Hono, D1 `josan-ledger`, binding AI, Tesseract/pdfjs côté client.
- Prod : https://josan-ledger.josan-cockpit.workers.dev · doc : `Downloads\Josan Finanzportal — technische Kartografie.pdf`
- Lancement depuis la session josan-app : configs `finanzportal-api` (wrangler dev, port 8787) et `finanzportal` (vite, port 5178) dans `josan-app/.claude/launch.json` — elles font `Set-Location` vers le dossier OneDrive (le `&` du chemin impose `-LiteralPath` et des quotes simples).
- ⚠️ `.env.development.local` contient `VITE_API_MODE=demo` : en dev le front tourne sur le **jeu de données démo intégré**, zéro appel `/api` (badge DEMO dans la sidebar, auto-login). Pour travailler contre le worker + D1 local : retirer/écraser cette variable. Santé du worker : `GET :8787/api/health`.
- L'historique Claude du projet : `.claude\projects\C--Users-wilfr-OneDrive---Josan-GmbH-...-Eingang-Ausgangsrechnung`.
