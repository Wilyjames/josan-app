# C2-ROUGES-SUITE (ligne 4) : RÉUNION h96

EN COURS · `reprise/c2-h96-direkt-1223` @ 48fd4451927 · build vert, aucun hôte réel dedans · rien posé
État 03:55 : le direct marche dans l'app montée ; la suite de h96 commence.

## Preuve du direct, dans l'app entière (monde de banc, toutes les migrations, vrais en-têtes)
`node scripts/planspiel-fassung/direkt-beweis.mjs --dist <dist> --karte <CLES>`

| Pas | Mesure |
|---|---|
| Direction connectée, clic sur Planspiel, la ville s'affiche avec « Direkt · Stand 03:47:02 » | 12,8 s |
| Ce qui n'est pas lu | rien |
| Deuxième navigateur, téléphone : une personne touche « Bestätigen », la base l'a | 0,8 s |
| La page ouverte montre la nouvelle Zusage, sans recharger : Bestätigt 390 → 397,5 Std. | 9,7 s après le geste |

- Réseau du banc sans délai ; en vrai, compter plus.
- Les 12,8 s viennent du premier passage : `letzteHolen` (host/letzte.js, C2-VITESSE) rend encore null. Lire la dernière lecture gardée montrerait la ville tout de suite.
- Vu en route : « Übernahme nicht unterschrieben: » s'affiche avec deux-points et rien derrière (C2-PLAN-DESIGN).

## La paie : fait
`bau` et `stunde` ne lisent plus aucune clé de paie. Mesuré sur un passage complet de la direction (74 Teile) : seulement la somme par Baustelle (`state:lohnkosten` et `lohnkosten_je_baustelle`). `rechte.test.js` est vert : cette somme est nommée Teil par Teil, et une épreuve de plus montre qu'elle n'est pas lue sans le droit aux montants.

## Migrations à poser par COORD2, dans l'ordre
20261222152000 lese_sicht · 20261222152100 fassung_fakten_meine · 20261222160100 fassung_fakten · 20261222188000 kom_lesen (sans elle la page ne s'ouvre pas) · 20261222188100 prognose_datiert · 20261223005900 planspiel_fassung (h95) · 20261223010000 signale_zahlen · 20261223011000 gedaechtnis_zahlen · 20261223020000 motoren_lesen · 20261223023000 regler_zahlen · 20261223030000 erinnerungen_zurueckgezogen · 20261223110000 fassung_ablegen

## Clé à allumer
`planspiel:fassung_direkt_1223`. Les autres : celles de CLES-CONTROLE-H94.tsv, avec lesquelles la preuve a été faite.

## Réunis
h94 + socle, h95 @ 6644c4b4d23, et tous les lots de ta liste de 01:54Z, plus ablaeufe c03536e548e, einstellen 8e93759eb17, stunde b3efdd8870a, kosten-kern b778405cc02, tempo f3d9a2bfd9f, reunion c4 a3621d66d47, bau 9fd5fc6dd06, rechte 74fdb375a65.

La page est celle du bus de 03:16. `index.html` de h95 et ses fichiers ne bougent pas : leur ligne dans la table reste valable. `direkt.html` et `stadt.html` s'ajoutent ; elles seules se laissent encadrer, par nous seulement.

**Pas pris : c4/wirtschaft-fix1-1222 @ 927db7f511e.** Il compte Finanzen sur toutes les années, la maison de C2-PS-INNEN-W3 sur l'année en cours comme l'écran de l'app. C4-PLAN-WIRTSCHAFT : à refaire sur h96 si tu y tiens.

## Suite entière de h94 seule (@ b9a53bf7539, 40 parts, UTC puis Berlin)
UTC 16/40 parts. Berlin : pas commencé.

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
| 10 | ma-optionen-1219 | refuse toute ligne d'App.jsx d'un autre lot après le point commun avec l'essai | reste rouge ; pas affaibli |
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
