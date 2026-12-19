# besoins/I161g — « Heute zuerst » et l'en-tête de « Mein Zwilling » sous echte_daten AN (compte 2 → compte 1)

Base : `reprise/c2-seul-i161g2-1219` @ 6929cb0770 (= tête d'essai + I161f 006b40d5c0). Commits COMPTE2.
Clé : la clé c2 **existante** `fix:v2_mz_rechte_ungelesen_1219` (AUS), **élargie** : même Rückweg, fiche
`docs/schalter/fix-v2-mz-rechte-ungelesen-1219.md` mise à jour. Aucune clé neuve.

## Ordre de pose
1. `../I161f/mz-kopie/01-mz-rechte-ungelesen.patch` (V2MeinZwilling.jsx, zone mz) — déjà demandé par I161f.
2. `mz-kopf/01-mz-kopf-unvollstaendig.patch` (V2MeinZwilling.jsx, zone mz) — **après** 1 (il complète la ligne d'import posée par 1).
3. `heute-zuerst/01-hz-rechte-ungelesen.patch` (src/modules/v2/audit104/HeuteZuerst.jsx) — indépendant de 1 et 2.

`git apply` de 1, 2, 3 dans cet ordre : propre sur 6929cb0770.

## ① HeuteZuerst.jsx:117 — même défaut qu'I161f : MESURÉ
- **Chemin** : `tagesbericht/index.js:19` injecte `useVerdikte: useV2Verdikte` dans `mitAudit104`. `HeuteZuerst.jsx:117` appelle
  `useVerdikte(kopieVerdikte, …)`, puis l.118-119 `mzModell({ …, gelesen: true })`. Sous echte_daten AN, quand les droits ne sont pas lus,
  `useV2Verdikte` rend `[]` (anschluss/EchtAnsicht.jsx:29, `L.darf.plan` faux). mzModell ne voit donc aucune incomplétude, et
  `ersterSchirm` (erster.js:84) conclut **« Heute keine eigenen Schritte oder Aufträge offen »**. C'est un faux « rien à faire ».
- **Auteur (blame avant édition)** : 105 lignes REPRISE (le fichier du compte 1, f172f69a52 / fab3d265e3) et 31 COMPTE2 (suite I112,
  4cf7d4cb31). Le fichier est du compte 1 → **patch**. Le patch ne change que **deux lignes COMPTE2** (17 et 117, blame 4cf7d4cb31) :
  import complété l.17 (`useMitRechten` de `ansicht/mzRechte/useRechte.js`) et `const gw = useMitRechten(useVerdikte(…))` l.117.
  0 ligne ajoutée. Les lignes de base du compte 1 restent intactes (garde `audit-10-4-suite` « la version du compte 1 reste entière » : verte).
- HeuteZuerst n'importe toujours pas anschluss en direct (en-tête l.99-100). Le hook c2 `useRechte.js` le fait pour lui. Graphe de
  `useRechte.js` : 9 fichiers, aucun de paie (banc).
- **AN** : droits non lus → « Eigene Aufgaben noch nicht vollständig geprüft » · « Nicht gelesen: Dossiers. » · « Erneut prüfen » ;
  suite AN → « Eigene Aufgaben: nicht gelesen (Dossiers) ». **AUS** : `mitRechten` rend `gw` tel quel (même objet), HTML identique.

## ② L'en-tête quand la lecture est incomplète et que des tâches sont trouvées
- **Constat (MZ, clé AUS)** : `echtStand({ qualis: null })` → en-tête « 5 eigene Aufgaben offen » au-dessus de « Noch nicht vollständig
  geprüft » / « Quelle nicht gelesen: Qualifikationen ».
- **Le mot exact (concept, rien d'inventé)** : `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md` l.768, §10.2, ligne *Mein digitaler
  Zwilling* : « Quand la lecture est incomplète, remplacer le premier message par *Eigene Aufgaben noch nicht vollständig geprüft* ».
  §10.4 (l.797) : *Lecture incomplète → Noch nicht vollständig geprüft*. §10.7 (l.819) : « Montrer les étapes exploitables, désactiver
  uniquement les conclusions dépendantes ». R26 (l.1395) : « aucun message global laissant croire que tout est terminé ».
  → l'en-tête devient « Eigene Aufgaben noch nicht vollständig geprüft » ; les tâches trouvées restent listées. C'est le libellé
  qu'`erster.js:83` emploie déjà.
- **Correctif** : `mitKopf(m)` (rechteUngelesen.js, même clé) : AUS, lecture complète ou aucune tâche → même objet ; sinon
  `{ ...m, satz: KOPF_UNVOLLSTAENDIG }`. Patch `mz-kopf/01` : `useMemo(() => mitKopf(mzModell({…})), …)`, 3 lignes changées, 0 ajoutée.
  Seul l'en-tête change : le reste du HTML est identique à AUS (banc).
- **RÉSIDUEL — décision du compte 1** : « Heute zuerst » **hors suite** montre le même cas (« N eigene Schritte heute offen » au-dessus de
  « Nicht gelesen: Dossiers. »). Le corriger demande de toucher la ligne de BASE 124 (`const schirm = ersterSchirm(…)`), que la garde
  `audit-10-4-suite` protège. Le cas est mesuré (banc « RÉSIDUEL C1 »), aucun patch. Avec la suite AN, l'incomplétude est déjà dite
  en tête du bloc : « Eigene Aufgaben: nicht gelesen (Dossiers) ».

## Bancs (UTC et Europe/Berlin, chaque fichier seul, --maxWorkers=1)
- `src/__tests__/c2-i161g-1219/hz-echt-1219.test.jsx` (SSR, 14) : sans patch, les constats et l'AUS = octet ; `I161G_STRENG=1` sur
  l'arbre patché (1+2+3), les AN corrigés.
- `src/__tests__/c2-i161g-1219/hz-echt-1219-chromium.test.js` (Chromium A61, 4) : porte appTor remplie par espaces de noms
  (FaulerBildschirm / rechte / fixProfileSicht1216), « faul est une fonction », écrans montés non vides, aucun réseau, aucune erreur.
- Contre-épreuves : droits lus et lecture complète → les tâches comptées, HTML AN = AUS ; audit 10.4 éteint → l'élément d'hier.
- Arbre patché : voir le rapport `docs/plan-1217/compte2/audit/I161G.md` (bancs voisins).
