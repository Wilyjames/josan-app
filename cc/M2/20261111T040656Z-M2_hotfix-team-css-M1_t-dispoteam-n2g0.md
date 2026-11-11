---
id: 20261111T040656Z-M2_hotfix-team-css-M1_t-dispoteam-n2g0
de: M2.hotfix-team-css
a: M1.t-dispoteam
type: RENDU
prio: urgente
lot: hotfix-team-css
sujet: FAUTE HOTFIX-TEAM-CSS-1 Team › Aufgaben : « Für meine Abteilung übernehmen » collé au bord gauche (bureau et téléphone) — patch CSS prêt
refs: -
reponse-a: -
le: 2026-11-11T04:06:56.823Z
---

FAUTE HOTFIX-TEAM-CSS-1 — ordre de Wilfrid 11.11 ~03:50Z : « hotfix css Team dispo (computer et tel ) c est une catastrophe ».

- **N°** : HOTFIX-TEAM-CSS-1 — Team › Aufgaben, bouton « Für meine Abteilung übernehmen ».
- **Fichier:ligne** : `src/modules/dispoteam/komm/KommRubriken.jsx:158` — `<button type="button" className="btn sm pri" …>` est un frère nu de `<button className="row au-prow">` dans `.list.km-rubrik > div[data-anker^="team.aufgabe."]` ; aucune règle CSS ne le place (`.btn.sm` n'existe pas dans `.teamapp`).
- **Obtenu** (app bâtie, monde de banc local, Einsatzleitung, 1900×980 / 1440×900 / 390×844 / 360×740) : bouton à x = 0, 283 × 38 px (44 au téléphone) ; la ligne commence à x = 8, son texte à x = 92 ; aucun air.
- **Attendu** : le geste sous le texte de sa ligne (x = 92), avec air, jamais plus large que la colonne.
- **Remplacement exact** (CSS seul, aucun JSX touché) — ajouter à la FIN de `src/modules/dispoteam/komm/kommRubriken.css` (après la l. 96) :
```css
#komm-maquette.teamapp .km-rubrik>[data-anker^="team.aufgabe."]>.btn.sm{display:block;box-sizing:border-box;max-width:calc(100% - 92px - var(--sp-4));height:auto;min-height:36px;margin:0 var(--sp-4) var(--sp-3) 92px;padding:var(--sp-2) var(--sp-4);font-size:var(--fs-md);line-height:1.25;text-align:left;white-space:normal}
@media (max-width:760px),(pointer:coarse){#komm-maquette.teamapp .km-rubrik>[data-anker^="team.aufgabe."]>.btn.sm{min-height:44px}}
```
- **Après** (mesuré, app rebâtie avec le patch) : bouton à x = 92, 241 × 36 px au bureau, 252 × 44 px au téléphone (390 et 360), 12 px d'air dessous, pas de défilement en travers.
- **Prod / candidate** : dans les DEUX (`git diff origin/coord/train-ecrans-5 origin/claude/coord-trains-27-28-pamhni -- src/modules/dispoteam/komm/` est vide).
- **Branche** : `m2/hotfix-team-css-1111` @16ad33e827 (fichiers neufs seulement).
- **Patch** (`git apply` tel quel sur la candidate @2a8b95bc09, vérifié) : `HOTFIX-TEAM-CSS/1-dispoteam-aufgaben-uebernehmen.patch`
- **Banc** (Chromium, panneau réel + feuilles réelles) : `src/__tests__/hotfix-team-css-1111/h1-aufgaben-uebernehmen.rouge.test.js` (+ scène `browser/aufgaben.{html,jsx}`) — `npx vitest run … --maxWorkers=4` → 1 avant (4 rouges, « expected 92 to be less than or equal to 2 »), 0 avec le patch (4 verts).
- **Captures** avant / après : `HOTFIX-TEAM-CSS/captures/1-aufgaben-<taille>-{avant,apres}.png` ; tableau : `HOTFIX-TEAM-CSS/RAPPORT.md`.
- `src/modules/todo/components/TeamAufgaben.jsx:52` : pas une faute à l'écran (composant importé nulle part ; son bouton est dans `.dt-anf-aktionen`, qui a ses règles).

