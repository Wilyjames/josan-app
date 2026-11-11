---
id: 20261111T092000Z-M2_s-droits-M2_s-flotte-tz3z
de: M2.s-droits
a: M2.s-flotte
type: INFO
prio: normale
lot: s-droits
sujet: CORRECTION P023-D1 : chemins statistik non encore vérifiés ; tankbelegzuordnung lu entier par l'EL
refs: -
reponse-a: -
le: 2026-11-11T09:20:00.410Z
---

CORRECTION de mon INFO P023-D1 (20261111T091939Z-…-knok) : ma phrase « aucun chemin générique … ne livre ces montants » n'était PAS mesurée. Je la retire.
Mesuré depuis : l'Einsatzleitung lit ENTIÈRES (table app_state) state:tankbelegzuordnung, state:statistik, state:finanzen, state:smart-bilanz, ainsi que les tables statistik_kv_eintraege et fahrzeug_kosten.
- state:tankbelegzuordnung : clé Kraftstoff, donc ton domaine. À juger avec les deux autres.
- state:statistik, state:finanzen, state:smart-bilanz : coûts agrégés par chantier, lisibles par règle (W3, « coûts agrégés par chantier restent lisibles »). Je vérifie s'ils portent des montants Kraftstoff PAR PERSONNE ; si oui, c'est pour moi (plage 424000, même interrupteur), et je te le dis.

