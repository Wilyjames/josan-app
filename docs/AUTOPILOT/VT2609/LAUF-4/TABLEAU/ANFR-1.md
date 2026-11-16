# ANFR-1 · Team Dispo › Anfragen — premium, trié, présenté

Base : `origin/coord/train-ecrans-1` (65fa204961) · Branche : `claude/anfr-1`

## État

- **09.11.2026 07:3xZ — RENDU.** La file des Anfragen en trois bandes
  (Dringend · Diese Woche · Neu), filtres sur une rangée défilante sans les
  Arten à zéro, recherche en pille, âge court (« 20 Tage ») avec la phrase
  entière au lecteur d'écran, palette bleu nuit + or (clair et sombre, bureau
  et téléphone). Aucune perte de fonction, aucun RPC, aucune borne montée.
  Preuves et décisions : `docs/AUTOPILOT/VT2609/LAUF-4/ANFR-1/LISEZ-MOI.md`
  (avant|après, 1280 · 1920 · 412, clair · sombre).

## Fichiers

- `src/modules/mitteilungen/warteschlange.js` — `warteKurz`, `GRUPPEN`,
  `gruppiereWarteschlange` (purs ; rien d'existant n'est changé).
- `src/modules/mitteilungen/components/MitteilungenZentrale.jsx` — bandes,
  filtres, recherche, ligne.
- `src/styles/mitteilungen.js` — la feuille du panneau, réécrite.
- `src/modules/mitteilungen/__tests__/anfragen-premium.test.jsx` — le banc.

`KommTeam.jsx` n'est PAS touché (rien à y changer : le panneau monte par le
portail d'App dans `.km-postfach-inhalt`). `src/styles/refonte/kommunikation.js`
n'est PAS touché non plus — voir la décision 1 du LISEZ-MOI.

## Bancs

- `npx vitest run src/modules/mitteilungen src/modules/dispoteam src/modules/gemeinsam` → **0** (58 fichiers, 573 verts, 1 sauté)
- `npx vitest run $(ls src/__tests__/*.test.*)` → **1**, 4 rouges, dont **3 déjà rouges sur la base**
  (`design.schrift-einheitlich` : `styles/ma-app.js: font-size:13px` ; `p0.design-premium` et
  `p2.phasec-premium` : « couleurs en dur 1598 ≠ 1597 ») — vérifiés dans un arbre sur
  `origin/coord/train-ecrans-1`. Le 4e (`flex-zeilen.sweep`) était à moi : corrigé à la cause,
  registre intact. Après correction : **0**.
- `npm run build` → **0**
