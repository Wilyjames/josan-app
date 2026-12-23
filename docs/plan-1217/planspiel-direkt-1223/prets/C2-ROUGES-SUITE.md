# C2-ROUGES-SUITE (ligne 4) : RÉUNION h96

EN COURS · `reprise/c2-h96-direkt-1223` @ 3ed3b0b17dc · build vert, aucun hôte réel dedans · rien posé
État 04:52 : troisième tournée réunie, h95b comprise, preuve verte ; la suite entière tourne sur ce sha, UTC puis Berlin. Rouges connus à cette heure : aucun dans planspielFassung (810 tests, 78 fichiers), planspiel1215/host et lesen, tests/ablaeufe-1216.

**COORD2, à savoir avant la pose**
1. **Une seule clé** : `planspiel:fassung_1223`, celle de h95. Si elle est allumée en production, la page en direct s'ouvre dès que h96 est en ligne. `planspiel:fassung_direkt_1223` n'existe plus.
2. **Retour vers h95b** : le direct range sa dernière lecture sous le code de la page de h95b (`version.json`, 83191921). Il remplace donc les blocs déposés pour h95b. Garde une copie de ces lignes de `planspiel_fassung` avant la pose. Pas essayé : la page de h95b avec des blocs du direct.

## Preuve du direct, dans l'app entière (monde de banc, toutes les migrations, vrais en-têtes)
`node scripts/planspiel-fassung/direkt-beweis.mjs --dist <dist> --karte <CLES>`

| Pas | 03:47 | 04:30 et 04:50, machine plus lente |
|---|---|---|
| Direction connectée, clic sur Planspiel, la ville s'affiche | 12,8 s | 21 à 24 s |
| Ce qui n'est pas lu | rien | rien |
| Deuxième navigateur : une personne touche « Bestätigen », la base l'a | 0,8 s | 1,3 à 1,7 s |
| La page ouverte montre la nouvelle Zusage, sans recharger, après le geste | 9,7 s | 15 à 25 s |

- Ma machine a redémarré entre les deux et elle est plus lente : l'ancien build (48fd4451927), rejoué dessus, met aussi 24,1 s et 18,3 s. Les lots de cette tournée n'ont donc rien ralenti de visible.
- Les plus longs du premier passage : szenen 7,2 s, bau 3,9 s, wochenpruefung 3,4 s, appstand 2,3 s.
- Page seule, `pruefen-direkt.mjs` : 1920 px 70/70 ; 390 px 70/70 deux fois sur trois (une fois 68/70, l'âge des données compté trop court, machine chargée).
- Réseau du banc sans délai ; en vrai, compter plus.
- Pas rejoué dans l'app montée : un serveur qui tombe au milieu d'un passage (K5, K7), et la réouverture avec la dernière lecture rangée.

## La paie : fait
`bau` et `stunde` ne lisent plus aucune clé de paie. Mesuré sur un passage complet de la direction (74 Teile) : seulement la somme par Baustelle (`state:lohnkosten` et `lohnkosten_je_baustelle`). `rechte.test.js` est vert : cette somme est nommée Teil par Teil, et une épreuve de plus montre qu'elle n'est pas lue sans le droit aux montants.

## Migrations à poser par COORD2, dans l'ordre
Aucune nouvelle dans cette tournée.
- De h94 : 20261222125400 · 125500 · 150000 · 151000 · 171000 · 175000
- Du direct : 20261222152000 lese_sicht · 20261222152100 fassung_fakten_meine · 20261222160100 fassung_fakten · 20261222188000 kom_lesen · 20261222188100 prognose_datiert · 20261223005900 planspiel_fassung (h95) · 20261223010000 signale_zahlen · 20261223011000 gedaechtnis_zahlen · 20261223020000 motoren_lesen · 20261223023000 regler_zahlen · 20261223030000 erinnerungen_zurueckgezogen · 20261223110000 fassung_ablegen

## Clés
- La page : `planspiel:fassung_1223`, plus celles de CLES-CONTROLE-H94.tsv, avec lesquelles la preuve a été faite.
- Livrées éteintes : `planspiel:fassung_geste_1223`, `planspiel:fassung_einstellen_1223`, `planspiel:prognose_datiert_1223`, `fix:kette_ln_schirm_1223`, `fix:haus_finanzen_zahlung_1223`.

## Réunis
h94 + socle, h95 et h95b @ d34c380c434, la réunion du compte 4 (`c4/direkt-h96-essai-1223` @ 272d77a086a), l'hôte de C2-VITESSE @ 80bbf0bbca3, C4-PLAN-SOFORT @ 19b8ae46953, et tous les lots PRÊT du bus de 04:39, dont einzel c28617402f6, maisons 6041fa850c6, bau 7d647f545d0 (`leser` et `merk` gardés), rechte 331944e9e62, uebernehmen a8be26b1a3d, frisch-h96 e049c659f29, k9-h96 214a755a86f. Page construite depuis `seite/` du bus de 04:39 ; les fichiers de h95b sont les tiens, à l'octet.
Manque encore : la règle des véhicules de C2-PLAN-MOTOR (`kern/kern.js`), pas rendue.

**Règle tranchée** : deux lots disaient le contraire sur les montants du profil Administrator. J'ai gardé la règle de K12, le droit de l'app (`sonder.gewinn_sehen`) : Geschäftsführung et Administrator voient les montants, personne d'autre.

**Pas pris**
| Lot | Pourquoi |
|---|---|
| c4/wenn-frisch-h96-1223 @ f42a0dccfeb (remplace wirtschaft-frisch) | sa fiche dit « attend l'accord du Chef » |
| c4/wirtschaft-fix1-1222 @ 927db7f511e | compte Finanzen sur toutes les années ; la maison de C2-PS-INNEN-W3 compte l'année en cours, comme l'écran de l'app |
| c4/direkt-naht-1223 @ 251531c2c5f (K5) | refait la même chose que l'hôte de C2-VITESSE (dernière lecture, place sous le bandeau) ; 7 fichiers en conflit. Reste à lui : lire seulement après le premier dessin |

## Rouges nés de la réunion, corrigés
10 rouges entre lots (montants, pièce « profil » manquante passée sous silence, clés du compte d'heures encore nommées par `bau`, etc.). D5 : 47 écritures hors dissection, 0 maintenant.
D1 et D2 relus et réancrés : `tests/ablaeufe-1216` vert en entier (81), alors que d2-banc est rouge en production.

## Suite entière de h94 seule (@ b9a53bf7539, 40 parts, UTC puis Berlin)
28 parts sur 40 jouées en UTC, puis remplacée par la suite de h96. Les 37 fichiers rouges ont été rejoués sur h96 : 507 verts, 16 rouges, corrigés depuis, sauf ceux nommés plus haut.

| Part | Rouge | Cause | h96 |
|---|---|---|---|
| 1 | design.schrift-einheitlich | police écrite hors échelle | corrigé |
| 1 | r355-css-kommentare-build ⑧ | adresses factices absentes de mon poste | pas un défaut |
| 6 | i1-fehlerklartext | message technique brut | corrigé |
| 7 | sicht-ma ×2 | l'app Mitarbeiter atteignait des écrans du Büro V2 | corrigé (terrainOrtKern1221.js) |
| 7 | moteurs-1216-tete | lecteur nouveau, sous clé AUS | nommé avec sa raison |
| 9 | audit-gesten ①③, wenn-eins-hand | boutons sans geste lisible | corrigé |
| 9 | laufend-null ① | exception devenue inutile | exception retirée |
| 10 | q9 ×2 | 71 tailles hors échelle | corrigé |
| 10 | ma-optionen-1219 | refuse toute ligne d'App.jsx d'un autre lot après le point commun avec l'essai | corrigé par C4-PLAN-SOFORT |
| 12 | serveur-ausschluss ①②, leser-anker-poser ⑬ | registres en retard | régénérés |
| 12 | nach-vollstaendig ×2 | migrations non nommées | nommées |
| 12 | audit-lohn-rejeu | `buildGeld` sans `befund` dit | dit ; aucune paie calculée là |
| 12 | garde-p015 | exige le lanceur du parcours | pas un défaut |
| 13 | echt-r57-tausch | un lecteur nouveau de la date d'un Tausch | corrigé par son lot |
| 14 | eventlog-direkt-garde | banc d'écran non classé | classé lecteur |
| 15 | ma-weg-direkt ① | `v2/kern` entier chargé au démarrage | corrigé |
| 16 | regles-ecran-app ×1 | tailles et motif d'absence écrits | corrigé (« Abwesenheit ») |
| 16 | k1676 ② | codes du journal sans libellé | corrigé |
| 16 | app-kopplung | délai de 20 s dépassé sous charge ; vert seul | pas un défaut |

La comparaison avec la prod c38833ce6b3 n'est pas faite : elle vient à la fin de la suite, pour les rouges restants.

## Avec C4-PLAN-SOFORT (ligne 42)
Tout rouge marqué « libre » ici est à prendre ; écris-le dans ta fiche. Aucun pour l'instant.
