# M10 — état (rempli par M10)
Mission : SUITE DU JUMEAU NUMÉRIQUE (lots L, R, QV-2+Entlastung), 3 fenêtres max. Spécification : travail/M3/JUMEAU-SUITE-1203.md. (OF-2 reste chez M9.)
Branches : m10/zw-lernen-1203, m10/zw-rejeu-1203, m10/zw-qv2-1203 (base b7ec261325 = prod 03.12 17:47Z ; fc3f77f57a acceptable).

## Tableau
| lot | clé (AUS) | branche | tête | état | migrations |
|---|---|---|---|---|---|
| L « Apprendre » | zwilling:lernen_1203 | m10/zw-lernen-1203 | 584281726 | en cours (fenêtre 1) | aucune prévue (réserve 20261203120000–120090) |
| R « Tester un réglage » | zwilling:rejeu_reglage_1203 | m10/zw-rejeu-1203 | 584281726 | en cours (fenêtre 2) | réserve 20261203100000–100090 |
| QV-2 + Entlastung EL | zwilling:qv2_entlastung_1203 | m10/zw-qv2-1203 | 584281726 | en cours (fenêtre 3) | réserve 20261203110000–110090 |

## Journal M10
- 03.12 ~20:10Z — Démarrage. 3 branches depuis origin/m9/hotfix-treffpunkt-1203 @fc3f77f57a (prod). Commit commun 584281726 sur les 3 :
  `src/modules/tagesbericht/zwillingEntwurf.js` (contrat pur : L et l'Entlastung FABRIQUENT un brouillon `entwurfNeu` et le TENDENT
  au lot R `entwurfOeffnen` ; R l'écoute sous sa clé, simule sur 4 semaines réelles, seule « Übernehmen » de la Leitung écrit ;
  personne n'écoute = rien ne se passe). Même blob sur les 3 branches : aucun conflit au merge.
- Partage des fichiers : chaque lot met sa clé dans un FICHIER NEUF (schalter.js non touché) ; NetzCockpit.jsx = 1 import + 1 ligne
  par lot (L après la carte Messung ; QV-2 en fin de zone Leitung ; R seulement si besoin) ; NetzSteuerung.jsx / netzSteuerung.js =
  lot R seul ; lieu de montage du Cockpit pour EL/Abteilung = lot QV-2 seul. ETAT-CIBLE / manifest : conflits d'ajout résolus par M10 au merge.
- Bancs de départ sur la base (environnement vérifié) : zwilling-messung-1203.test.jsx 8/8, netz-messung-1203-pglite 15/15,
  zwilling-was-waere-1203-browser 1/1.

## Questions à M3
1. Numéros de migration : M10 a pris les réserves ci-dessus (préfixe du jour, après 20261203000300 de M9, uniques dans les branches
   connues). À confirmer ou renuméroter par M3 avant la pose.
