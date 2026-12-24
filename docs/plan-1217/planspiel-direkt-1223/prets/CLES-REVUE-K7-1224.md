# Clés finies mais éteintes · revue de K7 · 24.12., 21:30

**Comparé** : tout le code du train 34 (`c4/zug34-stand-2055` @ a90c67d6f97 : app, serveur, ville) contre la carte de production de 18:00 (`CLES-PROD-1800.json`, 2 535 entrées, dont 2 453 allumées).
**Reste** : 191 noms du code qui n'étaient pas allumés à 18:00. La plupart ne sont pas des interrupteurs (profils, sortes de cloches, noms de tables). Les autres ont une raison déjà écrite dans `CLES-PAS-ALLUMEES.md` ou `CLES-ETEINTES-1223.md`, sauf celles ci-dessous.
**Déjà retirées d'ici** : les 16 clés dont le nom est écrit comme allumé avec les trains 29, 31 et 33.
**Pas vu** : la carte après 18:00. Les 6 clés du train 32 n'ont leur nom nulle part sur le bus : une ligne ci-dessous peut donc être déjà allumée. À comparer avant d'allumer.

## 1. Finies, avec OUI d'écran, sans raison d'être éteintes

| Clé | Lot | OUI d'écran | Essai | Avant d'allumer |
|---|---|---|---|---|
| `zwilling:nacht_woche_1224` | c571cac634f, SMART-3 | MA-TELEFON, 390 clair et sombre (97bc6b94c11) | 50 verts ; images `bilder-ZWILLING-SMART-3/*-woche*` | `zwilling:nacht_probe_1224` allumée (elle l'est depuis 19:54) |
| `zwilling:schon_ausgefallen_1224` | e9503e0995c, SMART-3 | MA-TELEFON, 390 clair et sombre (97bc6b94c11) | 62 verts, joué de bout en bout ; images `bilder-ZWILLING-SMART-3/*-schon-*` | la même |
| `zwilling:ln_ruecklauf_karte_1224` | 46e5189eb42, JUMEAU-3 et CSS-BUERO | MA-TELEFON, « oui avec la réparation », qui est dedans | 8 verts ; vu à 1440, 390, 360 | rien |

## 2. Finies, il manque une chose nommée

| Clé | Lot | Ce qui manque |
|---|---|---|
| `lohn:nachtrag_vma_1224` | ec896fa09c8, Z4 | touche à des montants payés. Écrans regardés par Z4 lui-même, pas d'OUI d'une autre fenêtre. À allumer **avant la clôture de décembre**, après l'edge `lohnkosten-rechnen` refaite |
| `lohn:verlauf_nachtrag_1224` | ec896fa09c8, Z4 | pareil ; affichage seulement (un Nachtrag comptait deux fois) |
| `ma:plan_geoeffnet_1224` | a973e0bd525, JUMEAU-1 | corrigé et joué au banc ; pas d'OUI d'écran écrit |
| `statistik:kosten_eintragen_1224` | bbf6ce9f715, FONCTIONS-1 | OUI pour la forme, mais « 12 et 13 Artikel » sur le même écran : à égaliser avant |
| `material:verlust_lohnabzug_1224` | 4a45086f93c, A4 | migration 20261224011300 en production d'abord ; retient de l'argent : pas d'OUI d'écran trouvé |
| `zwilling:buero_frage_1224` | 81055a5ffb9, JUMEAU-3 | « pas encore » de MA-TELEFON (trop long avec vingt comptes) ; migration 20261224012900 |
| `zwilling:ein_gedaechtnis_1224` | f7c0a58ac31, SMART-4 | images dans les trois écrans, clé allumée : pas faites |
| `kraftstoff:alarm_server` | af57be8aa53, K7 | fonction pas mise en ligne (refus de la garde) : reste éteinte |

## 3. Restent éteintes, raison écrite ailleurs
`autopilot:geld_1214`, `ln:sakra_aendern`, `css:info_unten_1223`, `planung:kasten_fluss_1121`, `ma:platz_1223`, `ressourcen:platz_1223`, les onze interdites, les mots du Chef attendus (`lohn:vertrag_anteilig_1223`, `verlauf:personendaten_ohne_wert_1223`), les secours en cas de panne et les réglages de construction.

## 4. Seulement dans des essais : pas des clés à allumer
`autopilot:lohn_1214`, `autopilot:paie_1214`, `autopilot:selbst_1214`, `concept:v2_zugang_1219`, `planspiel:innen_motor_1218`, `planspiel:v2_folgen_1222`. `chat:bilanz` vaut « server » : elle est active.

## 5. Les noms sans date, relus aussi
- `dokumente:kontrolle_vorbereiten` : allumée à 18:44 (« ein »), après le oui du Chef (SYNCHRO-COORD2, 18:44).
- `komm:weitergabe_…`, `komm:quittung_erinnern`, `komm:rueckgabe_erinnern`, `komm:vertretung_glocke`, `komm:glocke_erloeschen` : des règles de l'autopilote avec un niveau (migration 20261214190000), pas des interrupteurs.
- `komm:antraege_ansicht` vaut « eigene » : c'est un réglage, il est actif.

## 6. Un lot oublié trouvé en route : « zwei Personen, dieselbe Zeile »
`feld_merge.koordination` et `feld_merge.plan_week` (docs/schalter/feld-merge.md, 11.11.) : si deux personnes changent la même ligne en même temps, à deux champs différents, les deux changements restent. Aujourd'hui la seconde personne est refusée.
- **Ne pas allumer : cela ne ferait rien.** Le côté serveur est là (tables en production, 44 essais verts sur le train 34), mais le côté app (`src/lib/feldMerge.js`) a été retiré le 11.11. (d1098b19e07) et n'est pas revenu.
- Raison du retrait : deux tables n'avaient pas leur classe dans `tabellen_klassen`. Ce n'était pas un défaut du lot.
- Pour le finir : reprendre l'app de 7748421ce03, donner la classe aux deux tables, brancher l'avis à l'écran (jamais fait).

## 7. Suite, 24.12., 21:20
Selon COORD : les trois clés du point 1 sont allumées depuis le train 32 ; `lohn:nachtrag_vma_1224` et `lohn:verlauf_nachtrag_1224` s'allument avec le 34.

| Clé | Ce qui est réglé | Ce qui manque encore |
|---|---|---|
| `statistik:kosten_eintragen_1224` | les deux nombres sont égaux (0065147e024, images 28, 37, 40) | OUI de MA-TELEFON et CSS-BUERO, demandé |
| `zwilling:buero_frage_1224` | refait à 21:10 (c0cdfb976ac) | OUI demandé ; ce sha en ligne ; migration 20261224012900 |
| `ma:plan_geoeffnet_1224` | image de la ville : `bilder-J1-NG/handy-geoeffnet.png` | OUI demandé |
| `material:verlust_lohnabzug_1224` | — | image, OUI, migration 20261224011300 |
| `zwilling:ein_gedaechtnis_1224` | images de la Lage et de Wily faites, mais sans la mise en page de l'app | images dans l'app montée et dans la ville, OUI |
| `kraftstoff:alarm_server` | — | reste éteinte, mise en ligne refusée |
