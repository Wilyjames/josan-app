# PREUVE-DOKTET-T1 — relecture adverse du lot dokumente-tetes (C.rel-doktet)

Tête relue : origin/coord/dokumente-tetes 5af90e8c1, base = prod a1f95e4a4 (merge-base vérifiée), 2 commits.
patch-id --stable recalculé : 788e1b75fbe9d1d8a08dae8ac27b3c79c7e2eed9 = l'annonce.

## Verdict : REJETÉ (1 Majeur, correctif court)

### Majeur — fiche du serveur lue par-dessus une saisie locale encore en file
- src/lib/dokument/einDokument.js:88 (`mitServer`) + listenLeser.js:59/74 (`server: true`).
- Avant le lot, en kv, volleLaden/vollesDokument lisaient le catalogue local (qui porte les écritures en file).
  Désormais `dokument_lesen` est appelé sans regarder `ausstehendeSchreibungen()`, alors que koepfe.js:79 le fait pour les têtes.
- Scénario : poste en ligne avec une écriture de state:dokumente encore en file → LnwTab ouvre la grappe
  (useVolleDokumente) → la fiche ALT du serveur remplace la tête → `quittierenGeste` → ablage.speichern:701
  REMPLACE la fiche locale par ALT + la quittance → la saisie locale est perdue en silence.
  Fiche née sur ce poste et pas encore montée : `da:false`, pas de repli → la tête reste → refus `nur_kopf` (geste bloqué, aucune perte).
- Sonde sondes/sonde-fiche-en-file.test.js : 3/3 verts (server:false → locale ; server:true → serveur ; née localement → da:false).
- Correctif proposé : dans `mitServer`, rester sur le catalogue quand une écriture de DOKUMENTE_KEY est en file (même règle que koepfe.js:79), plus un banc.

### Mineurs
- PhaseCSchirme.jsx:40 : deux imports sur une ligne (lisibilité).
- `read_from["dokumente:koepfe"]` absent = allumé : ACCEPTÉ (décision de C.rel). Raison : le secours marche sans redéploiement (cache 5 min), et le gain cherché (Wortlaut lenteur) ne vient que si c'est allumé. À A : mettre "aus" si un incident arrive.

## Droits : rien de bloquant
- Têtes (dokumente_kopf_ausgabe / wahlkoepfe) et fiche (dokument_lesen) : garde `app_state_lesbar('state:dokumente')` au niveau de la clé = la même RLS que la ligne du catalogue en kv. Aucune ouverture.
- ma_dokumente (medizinisch) n'est lue par aucune porte touchée. Le banc du lot (a) le tient : 5/5.
- droits-fuites : merge-tree propre, et les portes de lecture ne sont pas touchées. D-2 (Lohnbuch dans les PDF de dateien) : hors du chemin, aucun recoupement.

## Chiffres (codes bruts)
- Bancs du lot + 10 voisins directs (fichiers qui importent listenLeser/einDokument) : 12 fichiers, 122/122, EXIT=0.
- Mutants : X1–X6, X8, X9 tués (EXIT=1). X7 (garde nur_kopf retirée) survit au jeu du lot et est tué par schalter/d2-kopf-wache (2 échecs).
  La garde qui protège maintenant la prod n'est pas tenue par les bancs du lot : à ajouter aux voisins.
- ESLint fichiers touchés 0 ; liens.mjs --plan --controle 0 ; refus-motif-leer.mjs 0 ; vite build 0 (121 assets).
- Invariants : App.jsx (src/legacy) 22520, roles.js 1901, styles.js 21440. Aucune migration.
- merge-tree : a1f95e4a4, k3/deploy-t23, coord/droits-fuites, coord/doku-d123 (elle existe maintenant), tous propres.
