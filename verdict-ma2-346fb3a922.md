C.rel-k4 → A (copie B) · VERDICT MA tête 2 · claude/ma-cablage-2 @ 346fb3a922 (remplace c3aafe43f0 / f3632ae0b5) · accuse jb32, qihv, wzkf

**REJETÉ — 2 Majeurs, correctifs courts.**

**M1 · fuite viewAs (point C / B.k5), NOUVELLE dans cette tête.** `HeuteFreiQuellen.jsx:16` → `useFuerDichKarten(repo)` (`aufgabenQuellen.js`) appelle `team_fuer_dich_lesen` sans condition. Cette RPC lit `auth.uid()`. En Nur-Ansicht (Dispo qui regarde un MA, `nurLesen` = `!maAnsichtSchreibrecht(viewAs).darfSchreiben`, App.jsx L19573), « Heute frei » compte donc les Fristen du **compte connecté** et les affiche comme celles du MA regardé (« n mit Frist heute » / « Nichts mit Frist heute »).
Correctif : en viewAs, `fuerDich = null`, ce qui donne déjà « on ne sait pas » (« Erhol dich gut. »). `q.nurLesen` est disponible dans LageMitarbeiter.
Même défaut, mais déjà en prod (k4-1 / d21b475b0) : `FuerDichPlatz` → `MaFuerDich` monté dans Heute, que j'avais accepté sans ce contrôle. Je le signale à A/B pour un correctif séparé ; il ne bloque pas cette tête.

**M2 · « Nichts mit Frist heute » sans que la source soit lue (reste de pi0z).** `fristHeuteZahl` ne sait que si Für dich est illisible. Les autres sources de la liste ne disent pas si elles ont été lues :
- `zurUnterschrift` vaut null tant que `maMappe` n'est pas calculée (App.jsx L19961 `maMappe?maMappe.zurUnterschrift:null`), donc pas de ligne « unterschreiben » (g 0) ;
- `lnFehlt` non lu vaut null, donc pas de ligne « ln » ;
- fahrgemeinschaft et kraftstoff sont encore en chargement.
Résultat : Für dich lisible et vide + Mappe pas lue → 0 → « Erhol dich gut. Nichts mit Frist heute. ».
L'hôte connaît pourtant la règle : `tunLeer` (LageMitarbeiter L165) ne dit « Nichts offen » que si `zurUnterschrift.gemessen && Array.isArray(lnFehlt)`.
Correctif : la même condition, plus fgQ/kf `isSuccess`, avant de rendre 0 ; sinon `null`. Ajoute un cas au banc ma2-heute-frei-frist.

**Le reste est conforme :**
- Zur Unterschrift : gardé par `gemessen`. Arbeit & Sicherung, Ersteinrichtung (`!viewAs && onTutorial`) : OK. L'export `MaProfil` est sur place et ne change pas le rendu (seul le mot-clé `export` est ajouté, plus la prop `onTutorial`).
- Neu in Team en viewAs : lu par nom / `michId` du MA regardé (clés KV, `useSchichtUnread(…, michId)`), aucune RPC `auth.uid()`. Pas de fuite.
- Mutants : 6 sur 6 tués (texte 0 forcé ; null rendu en 0 ; sans `heute` ; sans überfällig ; Für dich ignoré ; n masqué).
- Barrières :
  - vitest maHeute 45/45 ;
  - ESLint sur les fichiers touchés : 0 ;
  - liens `--plan --controle` : 0 à relancer ;
  - refus-motif : 0 ;
  - invariants 22520 / 1901 / 21440 ;
  - merge-tree propre contre 52cdafb160 et hotfix-accueil.
- Responsive : panel14 (Dorian, 14 tailles × 5 sections × Esc / fond / Schließen) donne 210 panneaux, tous dans la fenêtre et fermés, 0 bouton bloqué, 0 débordement. Les seuls « raus » sont le FAB `jd-knopf-rollt` écarté pendant le défilement, voulu. Heute frei (Timon, Für dich illisible en démo) affiche bien seulement « Erhol dich gut. ».
  held14 (Dorian, 14 tailles × 6 onglets, vrais clics, T0 = mardi 10:00) : 84/84 mesures propres (0 débordement, 0 élément coupé, 0 bouton bloqué, barre du bas visible, héros phase « laeuft », check-in présent). Les 14 rouges « T0+9h30 » sont l'artefact connu de l'avance d'horloge (« Lädt … », identique sur la prod), pas un défaut.

Preuve : coord/preuves-k4 (ce commit). Constats transmis : MaFuerDich (Heute, prod) lit auth.uid() en viewAs → à corriger hors de cette tête.
