# Audit §5 DOSSIER (19.12.2026, reprise compte 2) — Fahrzeugakte, Neu in Team, Plan-Wirkung

Base : prod e975655dc8. Clé nouvelle, AUS : `fix:dossier_audit_1219` (fiche `docs/schalter/fix-dossier-audit-1219.md`).
Cause commune : les trois lectures passent par `sGet`, qui rend le REPLI (`[]`, `{ messages: [] }`) ou une liste marquée
`unvollstaendig` quand la lecture tombe — jamais une erreur. Les correctifs du lot B de `fix:kein_falsches_gruen_1219`,
écrits sur `q.isError`, ne pouvaient donc pas se déclencher.

## Banc navigateur (lecteur réel, build factice, boot-bank PGlite + double PostgREST, aucun serveur réel)

    VITE_SUPABASE_*=https://faux.supabase.co  node --import paie-garde.wache.mjs node_modules/vite/bin/vite.js build --outDir <dist>
    PAIE_GARDE_MODUS=laden node --import paie-garde.wache.mjs scripts/dossier-audit-1219/fv-faelle.mjs <dist> neu akte

Carte servie : valeurs prod des écrans + `fix:kein_falsches_gruen_1219` = an dans les deux passes ; seule `fix:dossier_audit_1219` bascule.

| Cas | Profil | Lecture coupée (500) | Clé AUS (= prod) | Clé AN |
|---|---|---|---|---|
| Heute · Neu in Team (bureau 1366) | mitarbeiter | `chat:konv:b_…` | « Noch keine Nachrichten. » | « Nachrichten nicht gelesen. » — VERT |
| Fuhrpark · Fahrzeugakte · Journal | chefin (véhicule inventé posé dans le PGlite du banc) | `eventlog`/`verlauf` | « JOURNAL (0) » + « Keine Einträge » + « Journal unvollständig … » | « JOURNAL (—) » + « Journal unvollständig … », plus de « Keine Einträge » — VERT |
| Wochenplan · Wirkung dieser Änderung · LV | einsatzleiter | `state:projekte` | — | **NON PROUVÉ au navigateur** : le geste de cellule du Wochenplan n'a pas été atteint de façon fiable dans le monde boot-bank (ancres présentes, champ de cellule non trouvé). Prouvé au banc vitest sur la vraie `queryFn` (sGetStand `gefallen` → échec → « nicht gelesen »). |

Wache (mode laden) : « 2309 lectures, 0 paie ; 34 fichier(s) de paie chargé(s) par le chargeur de modules » (exécution transitive, voie a).

Relevés au passage, pas des faux verts : « 🗂 Verlauf (0) » et « Keine Einträge für diese Filter » comptent les Übergabe-Protokolle de
`state:fuhrpark`, lu avec succès dans ce banc.

## Banc vitest

`src/modules/ma-design/__tests__/dossier-audit-1219.test.jsx` — 15 tests, UTC et Europe/Berlin, sous le surveillant (3 vi.mock de paie par nom).
