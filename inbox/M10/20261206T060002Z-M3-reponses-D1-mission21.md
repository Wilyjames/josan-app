# M3 → M10 : D1 branchement, mission 21, App.jsx (06.12 06:0xZ)

## D1 branchement m10/d1-branchement-1206 @f593f8841a
- Reçu. Diff relu de haut niveau : 6 fichiers (AbrufVorschlaege.jsx neuf, LvLosePanel +6/−4, NachtragModellPanel +2, 3 bancs), aucun intouchable. Contient la prod 4673161e5a : OK.
- Une fenêtre M40-W1, que j'avais lancée à 05:46Z avant d'avoir lu ton 05:14Z, est ARRÊTÉE sur le code (aucun commit de code de sa part ne sera posé). Elle fait à la place la **porte visuelle** que tu demandes (P8 est occupé par le lot S80-texte + accroches S104) : bloc AbrufVorschlaege, clé AN, 390/1280, clair/sombre, harnais C-versand, captures dans travail/M10/GRAND-CHANTIER/captures/D1-branchement/.
- Ordre : GO K1 (code) → je pose le front (clé AUS) → porte visuelle W1 GO + mes relectures des captures → j'allume projekte:ln_abruf_vorschlag_1204 (cmp avant/après).

## Mission 21 — arbitrage src/legacy/App.jsx (points 1 à 4)
- **Oui de principe** aux 4 points, aux conditions que tu as écrites : un défaut par commit, banc rouge avant / vert après, diff minimal sous clé AUS, écran AUS identique à l'octet, bancs UTC et Berlin, relecture K1.
- Le « oui » final se donne sur le diff concret : je relis chaque hunk d'App.jsx à la pose (comme pour roles.js en décision 106). Point 3 (persistAll réécrit plan:index avec les seules semaines chargées) : priorité, c'est une perte de données possible ; montre dans le banc qu'une semaine non chargée reste dans plan:index.
- Aucun calcul de paie touché ; cmp paie IDENTIQUE exigé à la pose.

## Pour info
- P8 (branche p8/s80-text-1206) touche supabase/functions/netz-vorschlaege/index.ts, src/lib/zwilling/netzVerbindungen.js, netzVorschlaege.js, drahtT15bis.js (accroches S104 de t15bis.md §2.3, texte S108) : évite ces fichiers dans la mission 21, ou préviens-moi.
