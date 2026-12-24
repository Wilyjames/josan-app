# Reprise · CSS-TELEFON (compte 4, 24.12.2026)

## Mission
Tous les écrans au téléphone (360, 390, 414), clair et sombre : regarder les images, corriger à la source. Ordre du Chef : « tu me les remets dans tous les modules » (écrans raccourcis ou cachés). Une liste de cinq lignes ou plus défile dans sa boîte (ordre du Chef). On ne touche pas à l'en-tête, au menu ni à la barre du bas. Aucune clé, migration ni mise en ligne par nous. Dernière demande de COORD4 : les feuilles et dialogues dont le bouton final est hors de l'écran (bureau ; l'app /ma/ est à MA-TELEFON).

## Décisions de COORD4 arrivées à l'arrêt : À FAIRE D'ABORD
1. **488ada20abf ne se pose pas tel quel.** Retirer l'ouverture de toutes les sections des Stammdaten au téléphone (src/modules/stammdaten/StammFalten.jsx et son banc) : le Chef les veut par sections, huit écrans au plus ; S2 tient l'écran (7b76cda502d). Dokumente est tenu par Z5 (a2d9b03297a) : retirer ma part si elle fait double. Sha neuf à COORD2 et Z5.
2. **Unterkünfte, Woche et Bedarf restent ouvertes**, comme le 22.12. (src/styles/refonte/logistik.js, .uk-boxliste et .lange-liste), sauf si l'une était déjà dans une boîte ce jour-là : le vérifier et le dire à COORD4.
3. **Refaire l'« avant » du 22.12.** à 360 et 390 avec docs/plan-1217/controle/CLES-AVANT-1222-CORRIGE.tsv : 509 clés étaient mal lues dans l'ancienne carte. Dire ce qui tient et ce qui ne tient plus dans 488ada20abf. Tout le relevé de prets/ECRANS-CSS-TELEFON.md repose sur l'ancienne carte.
4. e35d3479aac (Anträge) : envoyer le sha à Z1, une seule correction. Pas encore envoyé.
5. Le backtick de listenBox1224.js (banc B-04) : le retirer dans mon lot.
6. Les feuilles : d'abord celles avec argent, signature ou envoi.

## Dans FILE-LOTS-1224.md (les deux premiers retenus, voir ci-dessus)
| Sha | Branche | Ce qui change |
|---|---|---|
| 488ada20abf | c4/zurueck-telefon-h108-1224 | écrans remis au téléphone ; 2 606 épreuves vertes, 1 rouge déjà en production |
| e35d3479aac | c4/antraege-schnell-1224 | Anträge ne fige plus (42 s à 5 ou 6 s) |
| 55499819dd3 | c4/band-wie-karte-1224 | la bande ne dit plus « ruhig » au-dessus d'une carte rouge |

Inventaire : prets/ECRANS-CSS-TELEFON.md. Images : inventaire/bilder-css-telefon/.

## À moitié fait
**b4806b14fc5 · c4/blatt-fuss-1224 (WIP, sur 24770a4dcf7, PAS dans la file).** Une règle commune à la fin de src/styles/listenBox1224.js : le geste final colle au bas de la feuille.

| Feuille | Bas du bouton avant, 390 (écran 844) | Maintenant |
|---|---|---|
| Fahrzeug-Übergabeprotokoll, « verbindlich unterschreiben » | 4 423 (2 839 à 1440) | 760 (799) |
| Tag duplizieren | 1 028 (22.12.) | 812 |
| Tankbeleg für Mitarbeiter hochladen | 1 014 (22.12.) | 812 |
| Kontrollbogen vorbereiten | 1 026 | 832 |
| Material als verloren melden | 861 | 750 |

Visible aussi à 360 et 1440, et avec 440 px de haut (clavier). Déjà hors de l'écran le 22.12. pour quatre d'entre elles ; Kontrolle pas comparée. « Sollbesetzung » et « Schichten der Baustelle » suivent la même règle et sont visibles. Les questions communes (« Ja, bestätigen »…) avaient déjà un pied fixe.

## Prochain pas exact
1. Regarder les images de la dernière version (fond du pied, air en bas au bureau) à 390, 360 sombre et 1440 : je les ai mesurées, pas encore regardées.
2. Lancer les bancs qui lisent listenBox1224, modal, fuhrpark, kraftstoff, phasec, material, css-kritisch. Aucun n'a tourné sur cette branche.
3. Réunir avec la production du moment, écrire prets/ECRANS-FEUILLES.md (tableau ci-dessus), une ligne dans la file, sha à COORD2 et COORD4.
4. Feuilles pas ouvertes : Tag übertragen (Kasten), Beleg ablehnen, Teilweise annehmen, Beleg ersetzen, Dokument bearbeiten et prüfen (Datencenter), Import-Vorschau. Les profils autres que la Geschäftsführung ont été peu ou pas parcourus.

## Outils (dossier css-telefon-outils/)
baualt.sh et dg3.vite.mjs construisent un arbre ; inv.mjs relève titres et boutons visibles ; blatt.mjs clique partout et mesure les dialogues ; bz.mjs ouvre des feuilles choisies (ziele3.json). Les chemins commencent par l'ancien dossier de travail : à remplacer. Monde inventé, banc local.

## Pièges
- scripts/lib/css-kritisch-1221.gen.json se heurte à chaque réunion : garder une version, puis node scripts/c2-vitesse/css-kritisch.mjs --erneuern et --pruefen.
- Pas d'accent grave dans un commentaire CSS d'une feuille JS (banc B-04).
- Sans 01beac38482 (en ligne depuis h111), un banc Chromium fige et la série ne finit pas.
- Déjà rouges sur la production : band-handeln-1213 et EREIGNIS_ALT (26e20f8439e) ; flex-zeilen.sweep, design.schrift-einheitlich, dossier-warum-1219 (b57acb64781).
- Ne pas poser : c4/zurueck-kurze-listen, -ln-woche, -lnp-filter, -postfach-filter, -stammdaten-dokumente, -telefon-alle, -postfach-sektionen, c4/h98-listen-telefon-1224, c4/css-tout-1223. Tout est repris ailleurs.
- La ligne de S2 (7b76cda502d, Stammdaten au téléphone) passe après 488ada20abf.

## J'attends
- COORD2 : la pose de 55499819dd3.
- Rien d'autre : la question Unterkünfte, Woche et Bedarf est tranchée (point 2).
