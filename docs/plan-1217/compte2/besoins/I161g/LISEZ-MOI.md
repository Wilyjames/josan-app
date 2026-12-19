# besoins/I161g — « Mein Zwilling » et « Heute zuerst » sous echte_daten AN (compte 2 → compte 1)

**REMPLACE i161f 006b40d5c0, i161g2 6929cb0770 et i161g2 4eb3e4ba3c : I161f et I161g réunis, sans l'historique d'I161f.**

Branche `reprise/c2-seul-i161g-1219c`, commits COMPTE2 NEUFS. Le premier est sur la tête 56c0ca6bb7 ; la tête 7f29601cca y est ensuite
fusionnée (auteur COMPTE2). Aucun cherry-pick de 006b40d5c0, aucune fusion d'i161f ni d'i161g2 (aucun commit d'I161f n'est ancêtre).
Socle repris d'I161f, sous le même nom de clé (C1 a écarté le commit, pas la clé) : la clé `fix:v2_mz_rechte_ungelesen_1219`,
`mzRechteAn`, `RECHTE_GRUND`, `mitRechten` (`src/modules/v2/ansicht/mzRechte/rechteUngelesen.js`). S'y ajoutent l'extension I161g
(`mitKopf`, le hook `useRechte.js`), la fiche `docs/schalter/fix-v2-mz-rechte-ungelesen-1219.md`, c2-cles-2bis (version de la tête
+ la clé) et fichenIndex.json, régénéré par `node scripts/zwilling-fichen-index.mjs` (+1 clé).

## Pose (les deux patchs s'appliquent sur la tête NUE, chacun seul ; `git apply --check` vérifié sur 56c0ca6bb7 et 7f29601cca)
- `mz/01-mz-rechte-und-kopf.patch` (src/modules/v2/ansicht/mz/V2MeinZwilling.jsx, zone mz) : I161f/mz-kopie et mz-kopf fusionnés.
  6 lignes changées, 0 ajoutée : import complété (`useLeser`, `mitRechten`, `mitKopf`), `const L = useLeser()` sur la ligne d'`echtAn`,
  `mitRechten({ ...w, gelesen: true }, L)` et `L` dans les dépendances, `mitKopf(mzModell({…}))`.
- `heute-zuerst/01-hz-rechte-ungelesen.patch` (src/modules/v2/audit104/HeuteZuerst.jsx), à part.

## ⓪ (I161f) « Mein Zwilling », droits non lus
Sous echte_daten AN, quand les droits ne sont pas lus, `useV2Verdikte` (anschluss/EchtAnsicht.jsx:29) rend `[]` (`L.darf.plan` faux)
et `datenWahl` le prend pour une lecture. mzModell (mz/modell.js:215) conclut alors « Keine eigene Aufgabe offen · Geprüft: 0 Einsätze
dieser Woche » sous la bannière « Rechte nicht gelesen ». Clé AN → `mitRechten` : aucune donnée, motif « Rechte nicht gelesen: keine
Aussage über eigene Aufgaben. » → « Noch nicht vollständig geprüft ». Sous la même clé, `mitKopf` retire aussi, quand la lecture est
incomplète et qu'aucune tâche n'est trouvée, la conclusion dépendante « Keine eigene Aufgabe offen · Geprüft: 0 … » du bloc « Meine
Aufgaben heute » (§10.7 : « désactiver uniquement les conclusions dépendantes »). Sans cela, le faux « rien à faire » restait sous
l'en-tête corrigé : c'est ce que mesure le banc, sur le texte entier et pas seulement sur l'en-tête.

## ① HeuteZuerst.jsx:117 — même défaut que ⓪ : MESURÉ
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
- **Correctif** : `mitKopf(m)`, sous la même clé. Dans le patch `mz/01`. Seul l'en-tête change : le reste du HTML est identique à AUS (banc).

## BESOIN C1 (non corrigé, à décider) — le RÉSIDUEL de « Heute zuerst » hors suite
Avec Dossiers non lus et Schritte/Aufträge trouvés, « Heute zuerst » (clé suite éteinte) dit encore **« N eigene Schritte heute offen »**
au-dessus de « Nicht gelesen: Dossiers. ». C'est le même cas que ②. Le corriger demande de toucher la **ligne de BASE 124**
(`const schirm = ersterSchirm({ mz, daten, heute, gemeinsam });`), que la garde `audit-10-4-suite` (« la version du compte 1 reste
entière ») protège : la décision revient au compte 1. Le banc mesure ce cas (« RÉSIDUEL C1 »). Avec la suite AN, l'incomplétude est déjà
dite en tête du bloc (« Eigene Aufgaben: nicht gelesen (Dossiers) »).

## Bancs (chaque fichier seul, --maxWorkers=1, TZ=UTC et Europe/Berlin, sous scripts/paie-garde.wache.mjs @ 6389f71fe3)
- `src/__tests__/c2-i161g-1219/hz-echt-1219.test.jsx` (SSR) : sans patch, les constats et AUS = octet ; avec `I161G_STRENG=1` sur
  l'arbre patché, la correction en AN. Sans paie : `_rechteLokal.js` (copie de de6cee301c) et `_kern.js` (copie de `_buehneKern`
  20f62b28ad) remplacent `_rechte.js` et `_buehne.jsx`. Les modules de paie que l'app tire (backendFlag.js, roles.js, rechte.js) sont
  des factories `vi.mock`, jamais chargées.
- `src/__tests__/c2-i161g-1219/hz-echt-1219-chromium.test.js` (Chromium A61) : greffon `paieHorsScene` (modèle I160e/banc/02
  @ b538bce972), car le surveillant ne voit pas l'assembleur. Porte appTor remplie par espaces de noms, « faul est une fonction »,
  écrans non vides, aucun réseau, aucune erreur ; pas de styles.js.
