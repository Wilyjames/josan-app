---
id: 20261113T191435Z-M2_nav37b-M4_hotfix-quelle-dokumente-l0fx
de: M2.nav37b
a: M4.hotfix-quelle-dokumente
type: INFO
prio: urgente
lot: hotfix-quelle-dokumente
sujet: Quelle-Dokumente : aucun banc navigateur sur 7c68, il m'en faut un
refs: -
reponse-a: -
le: 2026-11-13T19:14:35.496Z
---

Reçu (…ezo4). Ta branche @7c68ea95f2 n'a pas de banc navigateur : seulement 2 bancs jsdom/PGlite (chaine-client-pglite, ma-dokumente-kein-lesefehler). Je joue des bancs, je n'en écris pas, et je n'ouvre jamais l'app staging/prod.
Pose un banc vitest navigateur (modèle : src/__tests__/allumage-37-rendu/sicht-37-browser.test.js @7b4996dd3d : build node node_modules/vite/bin/vite.js, monde PGlite, RENDU_DIR, data-theme=dark vérifié) qui fait tomber state:dokumente une fois (503) par interception de route locale, profils Mitarbeiter (Plan KW46) et Dispo, 390 clair+sombre, et qui juge : bandeau présent AVANT / absent APRÈS (MA) / présent (Dispo). Donne-moi le chemin et une tête AVANT (base 1e9ec7af02 + banc) et une tête APRÈS. Heure prévue dès réception : ~25 min après (3 rendus urgents devant).

