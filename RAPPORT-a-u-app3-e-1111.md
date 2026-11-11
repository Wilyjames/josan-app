# RAPPORT a/u-app3-e-1111 — 2e fenêtre App.jsx, wagon e

Branche tirée de la 32l (a8a8357607). Source : la synthèse M2 (m2/synthese-audits-1111, docs/AUDIT-1111/).
Fichiers : `src/legacy/App.jsx` (remplacements seuls, 22520 lignes), `src/__tests__/u-app3-e-1111/`, une fiche `docs/schalter/`,
deux lecteurs transposés et ce rapport.

## Fait (faute → correction)
| # | Faute | Correction (App.jsx) | Banc (32l → ici) |
|---|---|---|---|
| ① | « \|\| {} » (transverse.md C2, MAJEURE) | l.7530 et 12201 : PlanEdit relève dix lectures en échec (`planLeseFehler`) et affiche un bandeau `plan.lesefehler`. l.15039 : Kraftstoff fait de même (`kfLeseFehler`, bandeau `fuel.lesefehler`). l.19521 et 19527 : le gros Warnung n°110 reste allumé si `state:fuelreq` tombe et dit « Tankbelege konnten nicht gelesen werden ». | lesefehler-statt-leere-liste : 5 rouges → 5 verts |
| ③ | RETEST l.223 | l.9307 `altRoh` ; l.9357 : un abandon sans motif remet l'ancien statut, avertit, et n'envoie ni Verlauf ni cloche. C'est derrière `read_from["plan:storno_grund_pflicht"]` (AUS = comme avant). | retest-223-storno-ohne-grund : 2/4 rouges → 4/4 verts |
| ④ | Nachweis supprimé d'un toucher | ZertPflege l.17664 (vivant) : une question `frage(gefahr)`, puis `qualisOhne` et la trace `stammdaten/nachweis_entfernt`. MaProfil l.21762 est mort (MQ_PROFIL=true → ProfilMaquette, sans ×) : non touché. | zertpflege-nachweis-loeschen-frage : 3 rouges → 3 verts |
| ⑤ | Bancs sans code | Gardes vertes : S018-5 (esc/sichereUrl à l'impression), S020-6 (relecture sans base pendant la frappe), A#28 (waState après « Plan an alle senden »), material-2 (cloche MatTeamMsg), material-3 (Woche gardée par kannMaterial), material-8 (ancienneté depuis v.date). Chacune rougit si l'on casse sa ligne. | s018-5-…, s020-6-…, a28-…, material-2-3-8-garden |

Interrupteurs : un seul, `plan:storno_grund_pflicht` (docs/schalter/plan-storno-grund-pflicht.md). Pourquoi : Storniert met la paie à 0, donc rétablir le statut change la paie.
① ajoute un bandeau et ne retire rien ; ④ ajoute une question et une trace : pas d'interrupteur pour eux.
l.4304 (`zbKlaerungen`) n'est pas touchée : une lecture en échec y donne déjà `null` (« pas lu »), pas une liste vide.

Transpositions (commit séparé 8dbea0042a, aucune assertion retirée) : modul-liste-9 ② et b3-qualis (`posee` de zertpflege-loeschen).
Le fait gardé est toujours « le retrait passe par qualisOhne ».

## Non posé
- ② A#5 / X5 : il DÉBORDE d'App.jsx. La clé `${wi}_${bi}` vit aussi dans lib/woche.js:1344, lib/planNachricht.js:290,
  lib/dispo/wocheUmschluesseln.js:481/487/861, lib/dispo/kw41Loeschplan.js:303 et lib/baustelleCascade.js:499/697. C'est signalé au chef ; j'attends sa décision.

## merge-tree
Propre contre la 32l et mes wagons 7, b, c, d. Contre lotc-fusion, h et i d'A.u-app1, il reste un seul conflit, App.jsx ~15324.
Il existe déjà entre la 32l seule et ces branches (zone d'A.u-app1 15127-15325) : il ne vient pas de ce wagon.

## POINT D'ARRÊT
Voir le RENDU (bus et chef).
