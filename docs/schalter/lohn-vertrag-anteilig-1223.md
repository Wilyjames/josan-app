# Interrupteur `lohn:vertrag_anteilig_1223` : deux contrats dans un mois, le Soll se partage (A6)

**Position par défaut : AUS.** Clé CLIENT seule (aucune migration). Seul le texte `"an"` allume.

## Pour le Chef
Quand le contrat d'une personne change au milieu d'un mois, les heures à faire ce mois-là se partagent selon les jours de travail de chaque contrat ; aujourd'hui, le nouveau contrat compte pour le mois entier.

Qui : une personne dont le contrat change un autre jour que le 1er. Sens : **plus** ce mois-là pour Vollzeit → Minijob ou Teilzeit, **moins** pour l'inverse. L'écart n'est pas perdu : ces heures sont au compte AZK.

## Règle
Point tranché le 23.12.2026 (`prets/CHEF-2243-LOHN-UND-ALLES.md` sur le bus). Jours de travail : lundi à vendredi, Feiertage compris.
Soll = (Soll A × jours A + Soll B × jours B) / jours du mois, à deux décimales.

## Ce qu'elle change
- `vertragAbDatum.js#vertragDesMonats`, lu par `nachweisMonat` seul : Lohn-Monat, Nachweis, PDF, AZK et DATEV lisent le même Soll.
- L'en-tête du Nachweis nomme les deux contrats et leurs dates.
- La question « gültig ab? » (`lohn:vertrag_ab_datum_1223`) l'annonce.
- **À partir de janvier 2027 seulement** (`VERTRAG_ANTEILIG_AB`). Un mois déjà clos garde son argent, mais le mois suivant paierait moins depuis l'AZK : la personne perdrait la différence. Si la clé s'allume après la clôture de janvier 2027, remonter d'abord ce mois dans le code.
- Ne change pas : un mois sans changement, un changement au 1er, deux contrats au même volume, un contrat sans volume connu, un Soll réglé à la main dans l'AZK (il garde la priorité), le Büro.

## Avant et après (données inventées, 16,00 €/h, octobre 2027 plein, changement le 15)
| Changement | Soll AUS → AN | Brutto AUS | Brutto AN |
|---|---|---|---|
| Vollzeit 168 → Geringfügig 40 | 40 → 100,95 h | 808,00 € | 1 783,20 € |
| Geringfügig 40 → Vollzeit 168 | 168 → 107,05 h | 2 688,00 € | 1 880,80 € |
| Vollzeit 168 → Teilzeit 80 | 80 → 121,90 h | 1 448,00 € | 2 118,40 € |

## Banc
`src/modules/lohn/__tests__/a6-vertrag-anteilig-1223.test.js`.
`src/__tests__/a6-anteilig-1226/januar-2027.test.js` (26.12.) : octobre 2026 à février 2027, huit personnes inventées, toutes les surfaces au même centime, Feiertag, retour. `KARTE=<fichier clé⇥valeur>` le joue avec la carte de production.
La statistique et la somme du serveur ne bougent pas : elles comptent le travail le mois où il est fait, sans l'argent du compte AZK.

## Revenir
Retirer la clé. Aucune donnée n'est écrite par elle.
