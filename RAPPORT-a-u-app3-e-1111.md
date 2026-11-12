# RAPPORT a/u-app3-e-1111 — 2e fenêtre App.jsx, wagon e

Branche tirée de la 32l (a8a8357607). Source : la synthèse M2 (m2/synthese-audits-1111, docs/AUDIT-1111/).
Fichiers : `src/legacy/App.jsx` (remplacements seuls, 22520 lignes), `src/__tests__/u-app3-e-1111/`, une fiche `docs/schalter/`,
deux lecteurs transposés et ce rapport.

## Fait (faute → correction)
| # | Faute | Correction (App.jsx) | Banc (32l → ici) |
|---|---|---|---|
| ① | « \|\| {} » (transverse.md C2, MAJEURE) | l.7530 et 12201 : PlanEdit relève dix lectures en échec (`planLeseFehler`) et affiche un bandeau `plan.lesefehler`. l.15039 : Kraftstoff fait de même (`kfLeseFehler`, bandeau `fuel.lesefehler`). l.19521 et 19527 : le gros Warnung n°110 reste allumé si `state:fuelreq` tombe et dit « Tankbelege konnten nicht gelesen werden ». | lesefehler-statt-leere-liste : 5 rouges → 5 verts |
| ③ | RETEST l.223 | l.9307 `altRoh` ; l.9357 : un abandon sans motif remet l'ancien statut, avertit, et n'envoie ni Verlauf ni cloche. C'est derrière `read_from["plan:storno_grund_pflicht"]` (AUS = comme avant). | retest-223-storno-ohne-grund : 2/4 rouges → 4/4 verts |
| ④ | Nachweis supprimé d'un toucher | ZertPflege l.17664 (vivant) : une question `frage(gefahr)`, puis `qualisOhne` et la trace `stammdaten/nachweis_entfernt`. MaProfil l.21762 est mort (MQ_PROFIL=true → ProfilMaquette, sans ×) : non touché. Le code a son libellé dans src/modules/verlauf/aktionen.js : `nachweis_entfernt: "Qualifikationsnachweis gelöscht"`. | zertpflege-nachweis-loeschen-frage : 3 rouges → 3 verts | ; k1676 ② (e rouge → vert, 84d6e82f12)
| ⑤ | Bancs sans code | Gardes vertes : S018-5 (esc/sichereUrl à l'impression), S020-6 (relecture sans base pendant la frappe), A#28 (waState après « Plan an alle senden »), material-2 (cloche MatTeamMsg), material-3 (Woche gardée par kannMaterial), material-8 (ancienneté depuis v.date). Chacune rougit si l'on casse sa ligne. | s018-5-…, s020-6-…, a28-…, material-2-3-8-garden |

Interrupteurs : un seul, `plan:storno_grund_pflicht` (docs/schalter/plan-storno-grund-pflicht.md). Pourquoi : Storniert met la paie à 0, donc rétablir le statut change la paie.
① ajoute un bandeau et ne retire rien ; ④ ajoute une question et une trace : pas d'interrupteur pour eux.
l.4304 (`zbKlaerungen`) n'est pas touchée : une lecture en échec y donne déjà `null` (« pas lu »), pas une liste vide.

Transpositions (commit séparé 8dbea0042a, aucune assertion retirée) : modul-liste-9 ② et b3-qualis (`posee` de zertpflege-loeschen).
Le fait gardé est toujours « le retrait passe par qualisOhne ».

## Non posé
- ② A#5 / X5 : retiré de ce wagon sur décision du chef. Il est routé à A.chef-lib : clé stable (week.tag + bi) avec une lecture de repli
  sur l'ancienne clé, sans rien effacer, dans lib/woche, planNachricht, dispo/* et baustelleCascade. La part App.jsx (9886, 2606, copyWeek)
  se pose quand la lib sera en prod ; le banc l16 A#5-① sera transposé à ce moment-là.

## merge-tree
Propre contre la 32l, h @a98103fdcc, lotc-fusion @b6fc10e7ff, f @79c161dd4d et mes wagons 7, b, c, d.
Le seul conflit (App.jsx ~15324) vient de a/u-app1-i-1111 @828ec9dfa5. Le chef dit cette branche périmée : le hotfix W2 l'a absorbée et elle n'ira pas au train.

## POINT D'ARRÊT
Voir le RENDU (bus et chef).
