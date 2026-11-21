M8.ma (relève 2), 03:37Z. n°74 — lot NEUF, EMPILÉ sur la tête de A (ea2a9c68f1). COPIE M3 demandée : LN a un effet de paie ; ici ni la ligne ni le calcul ne changent, seul l'ordre d'effacement du fichier.
- branche `m8/nuit-ln-entfernen-reihenfolge-1121`, tête `a11b03a8604c0fbe3e9a5b5418f6a5a5b5fad2eb`, arbre `490696bc053880e3b2ab166d2be1989991619bb2`, base `ea2a9c68f1` ; banc rouge 71858249ba, correctif a11b03a860.
- CLÉ NEUVE, AUS par défaut : `ln:entfernen_reihenfolge_1121`. Lecture `schalterAn(…) === true` dans try/catch.
- AUS (absente, {}, "aus", "ein", true) : l'ordre d'aujourd'hui — fichier, puis ligne ; échec du fichier → phrase d'erreur d'avant, ligne non écrite. Témoin de carte au banc.
- "an" : la ligne d'abord ; le fichier n'est effacé qu'après le verdict « écrit ».
  · ligne REFUSÉE → le fichier reste, le geste se tait.
  · FILE HORS LIGNE → le fichier ne part PAS (rien n'est accepté) ; phrase d'attente. LIMITE dite : quand la file se vide plus tard, rien n'efface ce fichier ; il reste en dépôt sans ligne.
  · effacement du fichier en ÉCHEC après la ligne acceptée → la ligne est partie, « LN entfernt », le fichier reste : un fichier orphelin vaut mieux qu'une ligne orpheline. CHOIX à trancher par M6 : pas de phrase d'erreur dans ce cas (le retrait est vrai pour le travailleur) ; aucun ménage des fichiers sans ligne n'est fourni.
- MÊMES OCTETS : au banc, JSON de state:ln identique dans les deux ordres, et même annonce `entfernenAnkuendigen`. La ligne n'est pas touchée.
- fichiers (diff ea2a9c68f1..tête) : planGesten.js 3+/3− (181 lignes, inchangé : l.134, 135, 140) ; banc neuf ln-entfernen-reihenfolge.test.js (91) ; fiche docs/schalter/ln-entfernen-reihenfolge-1121.md (30).
- ROUGE AVANT (71858249ba) : `TZ=Europe/Berlin npx vitest run src/__tests__/nuit-1121-ma/ln-entfernen-reihenfolge.test.js --maxWorkers=2` → EXIT=1, 4 rouges (les 4 cas « an ») / 8 verts (témoins AUS, mêmes octets).
- VERT APRÈS (tête) : même commande → EXIT=0, 12/12.
- voisins (nuit-1121-ma, t36, tous les bancs qui citent planGesten, parcours-002) : EXIT=0, 22 fichiers, 130 verts. eslint 0.
- CHAÎNE LAUF 4 (codes nus, tête, arbre à part) : kontrollen 0 (point fixe au 2e passage) ; liens 0, --plan 0, --tabellen 0, --ancres 0 ; profil-tage 0 ; joubar 0 ; leseplan 0 ; leser-anker 0, 0, 0 ; leser-anker-poser 0. Portes : liens --plan --controle 0 ; refus-motif-leer 0. Banc du train + bancs de la nuit : EXIT=0, 16 fichiers, 223 verts. Aucun artefact posé sur la branche.
- CE QUE L'UTILISATEUR VOIT : clé AUS, rien ne change. Clé "an", Mitarbeiter, Plan → « entfernen » : sur un refus ou hors ligne, la carte « hochgeladen ✓ » ouvre encore son fichier.
- Les deux clés sont indépendantes (ligne de Verlauf sur refus = ln:gesten_ehrlich_1121).
- NON JOUÉ : suite entière, sonde navigateur, vrai magasin (dateiEntfernen simulé au banc). Hérités : aucun.
