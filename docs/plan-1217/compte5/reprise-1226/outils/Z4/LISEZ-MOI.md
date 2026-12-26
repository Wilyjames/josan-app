# Outils et mesures de Z4
Tout est inventé (personnes, chantiers, montants). Les chemins `/tmp/claude-0/s/…` dans les scripts sont ceux de l'ancienne machine : mettre le nouveau scratchpad à la place, dans `banc/env.sh`, `banc/r.sh`, `banc/bus.sh`, `banc/bus.py`.
| Dossier | Quoi |
|---|---|
| `banc/` | `env.sh` (variables S, KARTE, DIST, BANK_TMP) ; `bau.mjs <worktree>` (construit l'app dans `$BANK_TMP/dist`) ; `repl.mjs` + `r.sh` (monde ouvert où l'on envoie du code morceau par morceau) ; `bus.sh` + `bus.py` (une ligne dans FILE-LOTS et dans Z4.md, puis push) |
| `radar/` | `radar-vor.json` (train 66, huit profils, 1440) et `radar-nach.json` (avec mon travail, trois profils, 1440) |
| `bilder/` | le nouveau Radar vu par QM, Geschäftsführung, Verwaltung à 1440 |
| `mesures/` | temps réel : `zwei-*.json` et `z*.txt` (deux appareils, ms par geste), `last-an/aus.json` (lectures par minute, clé allumée ou éteinte), `live-*.json` (sortes de la bande Live) ; `z11-*.txt` : onzième passage des dix essais (25.12.) |
| `lohn/` | mondes de paie inventés : `jw*.mjs` (changement d'année), `mf*.mjs` (cas mêlés), `pf*.mjs` (Pfändung), `lohn6.mjs` ; `sechzig*.mjs` (60 appuis, réseau lent, session renouvelée), `spur.mjs` (ordre des appels), `stadt.mjs` (la ville montée). Servent de modèle, pas rejoués aujourd'hui. |
La carte de clés du banc est `docs/plan-1217/compte4/reprise-1224/Z4-KARTE-BANK-1225.tsv` (identique à celle que j'utilisais).
