# C2-APPELANTS-A (I78, compte 2, 19.12.2026) — appelants de A5, A16, A20

Base : `reprise/pose-1218-n-essai` @ c66236039a. Branche : `reprise/c2-appelants-a-1219`.

## État des lieux (§0bis)

| A-id | correctif | appelant | où |
|---|---|---|---|
| A5 | `gedaechtnis/rahmenZeilen.js` `mitRahmen` (7f773f1b30, dans n) | **manquait** → enveloppe `gedaechtnis/rahmenLeser.js` (ici) + patch 01 (zone V2-RACCORD) | ci-dessous |
| A16 | `zeit/audit13.js` `schluesseNachQuellen` (5563575f1d, dans n) | **déjà là** : `zeit/schlussFolge.js` appelé par `zeit/lage.js#abhaengigeSchluesse` sous `fix:schluss_veraltet_1219` (fd2eaef39e, compte 1, dans n) | non refait |
| A20 | `zeit/widerspruch.js` `widersprueche` / `mitWiderspruch` (fd2eaef39e, dans n) | **déjà fait, pas encore dans n** : A42 `40ade67b36` sur `reprise/quellen-a16-a20-1218` (compte 1 : `quellen/widerspruchLage.js` + `WiderspruchBand.jsx`, 3 lignes de `V2LageVoll.jsx`, clé `fix:quellen_widerspruch_1219`) | non refait : fusionner cette branche (1 commit au-dessus de n) |

## Patch 01 — A5 : le cadre 15.3 affiché par Josan

Fichier : `src/modules/v2/anschluss/assistent.js` (zone V2-RACCORD, interdite au compte 2). 2 lignes : un import, et
`leser: v2Antworten` → `leser: mitRahmenLeser(v2Antworten)` dans `V2_DOMAENE`. L'Assistent affiche déjà `zeilen` :
les six lignes du cadre (Stand, Umfang, Quelle, Rechnung, Fehlende Daten, Vorgeschlagene Aktion) y arrivent.
`AssistentFrage.jsx` (épinglé) n'est pas touché.

Clé : `concept:v2_audit_14_15_1219` (celle du correctif, fiche `docs/schalter/concept-v2-audit-14-15-1219.md`,
complétée). AUS → `mitRahmenLeser` rend la réponse de `v2Antworten` telle quelle (même objet) : app identique à l'octet.
Prérequis pour voir quelque chose : `concept:v2_assistent_1218` (le domaine V2 de Josan).

Appliquer, depuis la racine :

```
git apply docs/plan-1217/compte2/besoins/appelants-a/01-assistent-rahmen.patch
cp docs/plan-1217/compte2/besoins/appelants-a/raccord-rahmen-a5-1219.test.js.txt src/modules/v2/dossier/__tests__/raccord-rahmen-a5-1219.test.js
TZ=UTC npx vitest run src/modules/v2/dossier/__tests__/raccord-rahmen-a5-1219.test.js --maxWorkers=1
TZ=Europe/Berlin npx vitest run src/modules/v2/dossier/__tests__/raccord-rahmen-a5-1219.test.js --maxWorkers=1
```

Joué sur n @c66236039a + cette branche : **sans le patch 1 rouge / 1 vert** (AN : pas de cadre) ; **avec : 2/2**
UTC et Berlin. Avec le patch, verts aussi UTC+Berlin : `anschluss/__tests__/lot5-signale-assistent-1218` 17/17,
`anschluss/__tests__/einstellen-1218` 7/7, `lib/assistent/wissen/__tests__/gruppe-zwilling-1213` 55/55,
`gedaechtnis/__tests__/reinheit` 3/3.

Paie : rien lu, rien touché ; le cadre ne contient ni montant ni motif d'absence (banc).
