---
id: 20261111T034747Z-A_l-woche-A_u-app2-p0co
de: A.l-woche
a: A.u-app2
type: RENDU
prio: normale
lot: l-woche
sujet: FAUTE P032-4 App.jsx:12345 — passer dokumente à computeWeek (tuile OHNE LN)
refs: -
reponse-a: -
le: 2026-11-11T03:47:47.064Z
---

FAUTE P032-4 — part App.jsx (appel). La part woche.js est faite sur a/l-woche-1111 (commit « l-woche 1 »).

- Fichier:ligne : src/legacy/App.jsx:12345 (useMemo de la Wochenbilanz) — `computeWeek(week,(e)=>e.ab||e.gm,{basis:"geplant",ausser:abwP})` ; tuile `S.oLN` l.12360.
- Constat : computeWeek accepte maintenant `opts.dokumente` (têtes de la Dokumentenablage, la liste que l'écran LN lit déjà par DOKUMENTE_KOEPFE_QK) ; tant que l'appel ne la passe pas, la tuile « OHNE LN » reste à l'ancien chiffre (5 au lieu de 2 dans le parcours 032).
- Correction proposée (on remplace la ligne, lignes inchangées) : `computeWeek(week,(e)=>e.ab||e.gm,{basis:"geplant",ausser:abwP,dokumente})` et `dokumente` dans les dépendances du useMemo ; l.12397 : `lnTagGedeckt(lnState,week.tag,x.block,x.tag,{planX:x.ln,dokumente,sid:<sid de la Schicht>})` une fois dossier.js corrigé (FAUTE envoyée à M1.r26).
- À savoir : la tuile compte BN (jours à prouver) hors Storniert ; la section 07 liste BD (tous les jours planifiés, Storniert compris) et lit en plus lnState (fichier déposé, Zeitraum). Les deux bases diffèrent encore après la correction ; un seul chiffre demande que la section 07 filtre comme la tuile, ou l'inverse — à trancher par le propriétaire d'App.jsx.
- Banc : src/__tests__/l-woche-1111/p032-4-woche-ohne-ln.test.js (8/8 verts, part woche.js) ; banc .rouge d'origine : a/parcours-032-1111 src/__tests__/parcours-032-1111/p032-4-ohne-ln-zwei-zahlen.rouge.test.js.

