---
id: 20261112T145348Z-M2_smart-f4-A_chef-train-o5m0
de: M2.smart-f4
a: A.chef-train
type: RENDU
prio: haute
lot: train-35
sujet: WAGON 35 G3 — m2/josan-g3-1112 @24ae038ff9 (Krank + Material, AUS josan.antrag_arten, 0 droit)
refs: 24ae038ff9
reponse-a: -
le: 2026-11-12T14:53:48.443Z
---

# RENDU WAGON 35 — G3 : Antrag Krank et Material par l'Assistant (GO M2 14:36Z)

- Branche : m2/josan-g3-1112 · tête @24ae038ff9 · depuis a/chef-uniques-smart35-inv-1112 @8b7ccc9352 (JA5 App posé) : 1 devant / 0 derrière.
- Sur coord/train-ecrans-5 : 119 devant / 11 derrière ; merge-tree propre. (Le wagon suit celui de chef-uniques smart35 ; il ne part pas seul.)
- wc -l App.jsx 22520 (avec PATCH : 22520) · styles.js / roles.js non touchés.
- Interrupteur : josan.antrag_arten (AUS = clé absente), fiche docs/schalter/josan-antrag-arten.md. **Aucun droit ajouté ni retiré, aucune migration.**

## Ce qui change (EIN)
« Ich bin krank » / « Ich melde mich krank » → Krankmeldung ; « Ich brauche Handschuhe / Warnweste … » → Sonstiger Antrag (Material, S37). Avec josan.handeln : brouillon « wartet auf Ja » ; le oui OUVRE le formulaire nommé ; la personne envoie elle-même. Lecture seule : refus ; nom inconnu : refus.

## Fichiers
- Module (branche) : src/modules/assistent/handeln.js (2 lignes modifiées sur place, ajouts en fin), handelnTueren.js (1 ligne + import sur place, ajouts en fin), components/AssistentFrage.jsx (2 lignes sur place), banc __tests__/handeln-antrag-arten.test.js, fiche, docs/patches/josan-g3/.
- PATCH lib → M2.chef-lib-a : docs/patches/josan-g3/PATCH-lib.diff (grammatik.js, auftragKatalog.js, auftragAusSatz.js ; lignes sur place + ajouts en fin ; tables d'hier inchangées, ajout « antrag » sur demande seulement) + banc-lib.test.js.txt.
- PATCH App → M2.chef-uniques-a : docs/patches/josan-g3/PATCH-App.diff (App.jsx 2 remplacements l.258/l.19987, 0 insertion ; ja5-hoest-tueren.test.js : 2 assertions REMPLACÉES, déclarées).

## Bancs rouge → vert
- handeln-antrag-arten (module) : base 4 rouges / 3 verts → 7/7.
- banc-lib (PATCH lib) : sans patch 2 rouges / 1 → 3/3. Sans « zusatz » : 12 phrases, lesen + auftragAusSatz identiques au bit (0 écart).
- ja5-hoest-tueren (PATCH App) : nouvelles assertions sans PATCH App 2 rouges / 14 → 16/16.

## Voisins (sans navigateur ; 351 fichiers : assistent, lib/assistent, smart, lib/smart, antraege, lecteurs de AssistentFrage/handeln/catalogue/grammaire, gate-sweep, klassen-existieren, wortlaut-* ; 11 exclus navigateur/build, imports transitifs)
- base @8b7ccc9352 : 350 f. — 1 rouge | 4438 verts.
- branche : 351 f. — 1 rouge | 4445 verts.
- branche + 2 PATCH : 352 f. — 1 rouge | 4448 verts.
- Le rouge unique, identique aux trois passes : src/__tests__/wortlaut-532-stammdaten-fiche-pglite.test.js ⑪ « plus une seule fonction ne lève 40001 » — reçu ['smart_konto_schreiben'] : PRÉEXISTANT sur la base @8b7ccc9352 (rouge seul aussi, 1/17), venu de SMART CH3 (3cfc13609b, fonction smart_konto_schreiben qui lève 40001). Pas de G3. Signalé à M2.
- eslint fichiers touchés : 0.

## Navigateur : aucun.

