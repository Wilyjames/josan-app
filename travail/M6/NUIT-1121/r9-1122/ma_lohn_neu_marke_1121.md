# R9 · ma:lohn_neu_marke_1121 — STAGING seul (niveau 1)

**Verdict : NON prouvé — la pastille n'a pas pu être vue** (aucun bulletin ni aucune cloche `lohn_abrechnung` pour les MA r9 au staging). Le reste est propre à 390 : mise en page intacte, aucune écriture, et la lecture AN demande bien le nouveau type de cloche.

Version servie : `index-Cs82zpVv.js` (inchangé à la fin, 11:58Z). Clé présente dans le paquet (ProfilMaquette-*.js).
Clé avant : absente (= AUS). Clé après : `an` (laissée).

## Mesures (écran réel Profil › « Meine Lohnabrechnungen », compte r9-ma-1118, + r9-sakra-1118 sous AN)
| | 390 AUS | 390 AN |
|---|---|---|
| Section « Meine Lohnabrechnungen » | présente | présente |
| Pastille « neu » | 0 | 0 (rien à marquer) |
| scrollWidth / éléments débordants | 390 / 0 | 390 / 0 |
| Types de cloche lus (`glocke_meldungen`, une lecture) | lohn_verfuegbar | **lohn_verfuegbar + lohn_abrechnung** |
| Écritures RPC | 0 | 0 |
| Console / HTTP ≥ 400 / pageerror | 0 / 0 / 0 | 0 / 0 / 0 |

- 1280 : **non mesuré**. Mon script ouvre le menu du compte dans la barre latérale, mais n'a pas réussi à cliquer sur « Profil » dans la boîte (3 essais). Les captures shots/*-1280.png montrent la page Plan avec le menu ouvert, sans débordement (scrollWidth 1280) et sans erreur. C'est une limite de mon outil, pas un défaut constaté.
- Au staging, une seule cloche `lohn_abrechnung` existe, et pour une fiche non-r9. Il faudrait un bulletin déposé par le compte r9-lohn pour un MA r9, avec sa cloche non lue, pour voir la pastille s'allumer.

Scripts et sorties : r9-1122/k4/ (k4.cjs, shots/).
