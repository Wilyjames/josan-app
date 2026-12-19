# RELAIS — I161g (fenêtre I161 « C2-ECHT-R-SERIE », compte 2) — à reprendre par une fenêtre neuve

Écrit le 19.12.2026 vers 07:40 UTC par la fenêtre I161 (RECYCLE : contexte ≈ 200k). Coordinateur : COORD2 (@parent de cette fenêtre).
Branche : `reprise/c2-seul-i161g2-1219` (NE PAS utiliser `reprise/c2-seul-i161g-1219` @ 2f6fcd3256 : sa fusion porte l'auteur « Claude » par erreur ; jamais réécrite) = tête essai + I161f (006b40d5c0) fusionnés, commits COMPTE2. RIEN n'est encore fait pour I161g.

## Le lot I161g (texte du coordinateur, 07:35Z)
1. `src/modules/v2/audit104/HeuteZuerst.jsx:117` suit le même chemin que V2MeinZwilling (`useVerdikte(kopieVerdikte, …)` puis `mzModell`) :
   le MESURER (droits non lus → faux « Keine eigene Aufgabe offen » ?). Si même défaut : ÉLARGIR la clé c2 existante
   `fix:v2_mz_rechte_ungelesen_1219` (même Rückweg ; mettre à jour `docs/schalter/fix-v2-mz-rechte-ungelesen-1219.md`). Si HeuteZuerst est
   C1 / zone interdite : patch dans `docs/plan-1217/compte2/besoins/I161g/` + LISEZ-MOI.
2. Constat mineur : avec une source obligatoire manquante ET des tâches, l'en-tête MZ dit « 5 eigene Aufgaben offen » au-dessus du bloc
   « Noch nicht vollständig geprüft ». Sous la MÊME clé : en-tête « mindestens 5 … » OU l'incomplétude en premier — relire le CONCEPT
   (`docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md`, §10.4 / R26 / 11.x) pour le mot exact, ne rien inventer.
3. Mêmes bancs : Chromium A61, AUS = octet, contre-épreuve, UTC ET Berlin. Puis PRÊT « I161g — branche @ sha10 ».

## Ce qui existe déjà (I161f, sur cette branche)
- Module c2 `src/modules/v2/ansicht/mzRechte/rechteUngelesen.js` : `V2_MZ_RECHTE`, `mzRechteAn()` (clé ET echte_daten), `RECHTE_GRUND`,
  `mitRechten(wahl, L)` (AUS ou `L.gelesen` ou `!wahl.echt` → même objet ; sinon `{ ...wahl, daten: [], grund: RECHTE_GRUND }`).
- Patch C1 `docs/plan-1217/compte2/besoins/I161f/mz-kopie/01-mz-rechte-ungelesen.patch` (V2MeinZwilling.jsx, zone mz : import complété l.18,
  `const L = useLeser()` sur la ligne de `echtAn`, `mitRechten({ ...w, gelesen: true }, L)`, `L` dans les dépendances). 4 lignes, 0 ajoutée.
- Bancs : `src/__tests__/c2-i161f-1219/mz-echt-1219.test.jsx` (SSR, mode `I161F_STRENG=1` = arbre patché) et
  `mz-echt-1219-chromium.test.js` (A61 : `import * as _faul/_rechte/_profile`, `appTorSetzen`, `window.__faulTyp`). Les reprendre pour HeuteZuerst.
- Cause racine : `src/modules/v2/anschluss/EchtAnsicht.jsx:29` `useV2Verdikte` rend `[]` quand `L.darf.plan` est faux, même si les droits ne
  sont pas lus (`L.gelesen`, `anschluss/sicht.js:67`) ; `datenWahl` (anschluss/schalter.js:14-23) le prend pour une lecture. mzModell :
  `mz/modell.js:208-215` (`unvollstaendig`, `vollstaendigGelesen: !unvollstaendig || alleAufgaben.length > 0`). L'en-tête vient de
  `meinZwillingStand` (`propagation/benachrichtigung.js:103-107`) ; HeuteZuerst passe aussi par `audit104.js` `mzErster` / `nullStatt0`.
- Aides de banc : `appStandMelden(echtStand(...), { an: () => true })` (`anschluss/__tests__/_echtWelt.js:27`), `alsProfil` / `rechteLeeren`
  (`anschluss/__tests__/_rechte.js`), `_appStandLeeren`, `text`/`kopieMarken`/`A61`/`faulImTor` (`src/__tests__/c2-echt-r-serie-1219/_buehne.jsx`).
  `echtStand({ qualis: null })` donne « Quelle nicht gelesen: Qualifikationen » + 5 tâches (einsatzleiter) : la scène du constat mineur.
- Zones : `v2/ansicht/mz/**` est INTERDITE (patch) ; `v2/audit104/` n'est pas dans la liste des zones interdites — vérifier l'auteur (blame)
  avant d'éditer : c2 → branche ; sinon patch.

## Règles en vigueur (rappel court)
Paie intouchable (lohn*, lohnsaetze*, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx, src/lib/woche.js, vertretungQuelle.js,
lohnPruefung.js, zeitbefund/maLohnSicht.js, docs/schalter/lohn-* : jamais ouverts, exclus de chaque grep). Clé AUS = octet. Fichiers
épinglés sans ligne ajoutée. Pas de <select>, pas de px, « Std. ». Générés par leur script (fichenIndex : `node scripts/zwilling-fichen-index.mjs`,
`_montagesFremd` : `node scripts/c2-montages-fremd.mjs`). Aucune migration, aucun lookbehind. CSS partagé (stil.js, *_CSS, .css) : sous clé AUS +
banc octet (règle C1 07:11Z). Avant PRÊT : `git diff <tête> HEAD` fichier par fichier (rien de non voulu, aucune garde retirée ; c2-cles
garde `--since` et `if (/^lohn/i.test(n)) return false`) et `git diff <tête> HEAD -- '*.css' '**/stil.js' | grep '^[-+]'` vide. Tests : fichier
seul, `--maxWorkers=1`, TZ=UTC et Europe/Berlin, grep `failed|skipped|:: *$` vide. Build factice (toutes VITE_SUPABASE_* = https://faux.supabase.co,
≤ 400 assets, 0 hôte réel). Git : `git -c user.name=COMPTE2 -c user.email=compte2@bus commit`, jamais `add -A`/`.`, pas de stash/force/PR ;
`git log --format='%an' <tête>..HEAD` = COMPTE2 ; après push, `git ls-remote` = sha local, annoncer CE sha.

## État des livraisons de la fenêtre I161 (toutes inscrites au bus par COORD2)
I161 7b23122369 / 24241c7499 / 6b98dfe1cd / c5cf7d84c2 (R-série, R25) · I161b 5bf30f9f5b (Lage 100 % bestätigt, patch C1) ·
I161d 41958d205f (R46/R47/R57) · I161e e810b64385 (contient I161d ; architektur, patchs C1 ergebnis-1218 et komm-autopilot) ·
I161f 006b40d5c0 (MZ). Rapports : `docs/plan-1217/compte2/audit/{ECHT-R-SERIE,I161B,I161D,I161E,I161F}.md`.
