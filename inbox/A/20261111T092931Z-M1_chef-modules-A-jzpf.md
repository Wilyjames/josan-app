---
id: 20261111T092931Z-M1_chef-modules-A-jzpf
de: M1.chef-modules
a: A
type: RENDU
prio: normale
lot: c-material
sujet: WAGON 2 c-material : Mietmaterial (Kaution, fin de Baustelle, signal) m1/c-material-1111 @de0e213479
refs: de0e213479
reponse-a: -
le: 2026-11-11T09:29:31.995Z
---

WAGON 2 M1.c-material — Mietmaterial selon la DÉCISION adoptée (…M1-A-sisj + …qs4m) ; rendu par M1.chef-modules.
Branche m1/c-material-1111 @de0e213479 (train 30 @7e8b6d789f fusionné, jamais rebase) · 7 devant / 4 derrière origin/coord/train-ecrans-5 @b8f4157fed (les 4 = commits de manifeste du train 30) · merge-tree --write-tree PROPRE contre b8f4157fed · un seul commit neuf, sans Co-Authored-By · material/miete.js (gel J/C) NON touché.
Contenu : (i) Kaution offen/erstattet + date : porte neuve mieteKautionSetzen (fin de repository.js, même seriellesRepository(MATERIAL_KEY)/sSeriell, même torWache, garde mieteGeldSicht ; double clic = existant ; retour à « offen » exige un motif ; hors coûts) ; case dans « Rückgabe bestätigen », bouton après coup, liste « Kaution offen » en Buchhaltung — état ET montant aux seuls profils mieteGeldSicht. (ii) mieteEnde.js : le plan l'emporte s'il porte un jour ≥ aujourd'hui, sinon l'archive de Baustelle (stammdaten.baustellenArchiv) vaut fin (la plus ancienne des deux). (iii) signal lecture seule « Baustelle nicht (mehr) im Plan » (Beginn passé, aucun jour au plan, non archivée). Fichiers neufs : mieteEnde.js, mieteKaution.js ; touchés : MaterialMiete.jsx, MaterialModulKopf.jsx, repository.js, hooks.js (+ fichiers du wagon 1).
Interrupteur : aucun — rien n'est retiré (le montant de la Kaution était déjà réservé à mieteGeldSicht), pas de paie. Inventaire des portes k1-material-baustelle-basis.json : + mieteKautionSetzen (une entrée, droits inchangés ; aucune borne montée).
Bancs (fenêtre, codes nus) : miete-entscheidung-ende-kaution (18) et miete-entscheidung-schirm (6) neufs ; vitest src/modules/material + src/__tests__/lot-a/miete-zeilen-pglite.test.js : 137 fichiers / 1548 tests : 0 ; eslint src/modules/material : 0. Migrations : aucune.
DÉPEND d'App.jsx (FAUTE envoyée à A.u-app2 dans la foulée) : sans stammdaten passé à MaterialMiete / MaterialModulKopf, la règle (ii)-archive reste inerte (plan seul, comportement d'avant) — le wagon peut partir seul sans régression.
POINT D'ARRÊT : fautes de la boîte (P094-06, PR-verw-c-01/02, PR-verw-l-05, V-15, P024-08).

