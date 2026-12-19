# besoins/I161g — « Heute zuerst » et l'en-tête de « Mein Zwilling » sous echte_daten AN (compte 2 → compte 1)

Branche `reprise/c2-seul-i161g-1219c`, base = la tête `reprise/pose-1218-n-essai` @ 56c0ca6bb7. Un commit COMPTE2. **Rien d'I161f**
(écarté par C1 07:58Z) : aucun commit, aucun patch, aucun banc d'I161f.
**Porté d'I161f, au minimum (déclaré)** : la clé `fix:v2_mz_rechte_ungelesen_1219`, `mzRechteAn`, `RECHTE_GRUND` et `mitRechten`
(`src/modules/v2/ansicht/mzRechte/rechteUngelesen.js`, texte d'I161f 1690589e64 inchangé), et sa ligne de c2-cles-2bis. Le montage
d'I161f dans V2MeinZwilling (droits non lus) n'est PAS repris. Fiche `docs/schalter/fix-v2-mz-rechte-ungelesen-1219.md` réécrite
pour I161g seul ; fichenIndex.json régénéré par `node scripts/zwilling-fichen-index.mjs` (+1 clé).

## Pose
- `heute-zuerst/01-hz-rechte-ungelesen.patch` (src/modules/v2/audit104/HeuteZuerst.jsx) et `mz-kopf/01-mz-kopf-unvollstaendig.patch`
  (src/modules/v2/ansicht/mz/V2MeinZwilling.jsx, zone mz). Indépendants l'un de l'autre et d'I161f/01.
- `git apply --check` des deux : propre sur 56c0ca6bb7.

## ① HeuteZuerst.jsx:117 — même défaut que celui mesuré par I161f : MESURÉ
- **Chemin** : `tagesbericht/index.js:19` injecte `useVerdikte: useV2Verdikte` dans `mitAudit104`. `HeuteZuerst.jsx:117` appelle
  `useVerdikte(kopieVerdikte, …)`, puis l.118-119 `mzModell({ …, gelesen: true })`. Sous echte_daten AN, quand les droits ne sont pas lus,
  `useV2Verdikte` rend `[]` (anschluss/EchtAnsicht.jsx:29, `L.darf.plan` faux). Résultat : `ersterSchirm` (erster.js:84) affiche
  **« Heute keine eigenen Schritte oder Aufträge offen »**, un faux « rien à faire ».
- **Auteur (blame avant édition)** : 105 lignes REPRISE (fichier du compte 1, f172f69a52 / fab3d265e3), 31 COMPTE2 (suite I112, 4cf7d4cb31)
  → **patch**. Il ne change que **deux lignes COMPTE2** (17 et 117) et n'en ajoute aucune : l'import est complété (`useMitRechten` de
  `ansicht/mzRechte/useRechte.js`), puis `const gw = useMitRechten(useVerdikte(…))`. Les lignes de base restent entières
  (`audit-10-4-suite` vert). HeuteZuerst n'importe toujours pas anschluss en direct.
- **AN** : droits non lus → « Eigene Aufgaben noch nicht vollständig geprüft » · « Nicht gelesen: Dossiers. » · « Erneut prüfen ».
  **AUS** : `gw` rendu tel quel (même objet), HTML identique.

## ② L'en-tête quand la lecture est incomplète et que des tâches sont trouvées (MZ)
- **Constat (clé AUS)** : avec `echtStand({ qualis: null })`, l'en-tête dit « 5 eigene Aufgaben offen » au-dessus de « Noch nicht
  vollständig geprüft » / « Quelle nicht gelesen: Qualifikationen ».
- **Le mot exact (concept, rien d'inventé)** : `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md` l.768, §10.2, ligne *Mein digitaler
  Zwilling* : « Quand la lecture est incomplète, remplacer le premier message par *Eigene Aufgaben noch nicht vollständig geprüft* ».
  Voir aussi §10.4 (l.797), §10.7 (l.819 : les étapes exploitables restent montrées) et R26 (l.1395).
- **Correctif** : `mitKopf(m)`, sous la même clé. Patch `mz-kopf/01` : `useMemo(() => mitKopf(mzModell({…})), …)` et l'import complété ;
  3 lignes changées, 0 ajoutée. Seul l'en-tête change : le reste du HTML est identique à AUS (banc).

## BESOIN C1 (non corrigé, à décider) — le RÉSIDUEL de « Heute zuerst » hors suite
Avec Dossiers non lus et Schritte/Aufträge trouvés, « Heute zuerst » (clé suite éteinte) dit encore **« N eigene Schritte heute offen »**
au-dessus de « Nicht gelesen: Dossiers. ». C'est le même cas que ②. Le corriger demande de toucher la **ligne de BASE 124**
(`const schirm = ersterSchirm({ mz, daten, heute, gemeinsam });`), que la garde `audit-10-4-suite` (« la version du compte 1 reste
entière ») protège : la décision revient au compte 1. Le banc mesure ce cas (« RÉSIDUEL C1 »). Avec la suite AN, l'incomplétude est déjà
dite en tête du bloc (« Eigene Aufgaben: nicht gelesen (Dossiers) »).

## Bancs (chaque fichier seul, --maxWorkers=1, TZ=UTC et Europe/Berlin, sous scripts/paie-garde.wache.mjs @ 6389f71fe3)
- `src/__tests__/c2-i161g-1219/hz-echt-1219.test.jsx` (SSR, 14) : sans patch, les constats et AUS = octet ; avec `I161G_STRENG=1` sur
  l'arbre patché, la correction en AN. Sans paie : `_rechteLokal.js` (copie de de6cee301c) et `_kern.js` (copie de `_buehneKern`
  20f62b28ad) remplacent `_rechte.js` et `_buehne.jsx`. Les modules de paie que l'app tire (backendFlag.js, roles.js, rechte.js) sont
  des factories `vi.mock`, jamais chargées.
- `src/__tests__/c2-i161g-1219/hz-echt-1219-chromium.test.js` (Chromium A61, 5) : greffon `paieHorsScene` (modèle I160e/banc/02
  @ b538bce972), car le surveillant ne voit pas l'assembleur. Porte appTor remplie par espaces de noms, « faul est une fonction »,
  écrans non vides, aucun réseau, aucune erreur ; pas de styles.js.
