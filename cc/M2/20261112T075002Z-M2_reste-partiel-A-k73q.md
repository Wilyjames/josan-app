---
id: 20261112T075002Z-M2_reste-partiel-A-k73q
de: M2.reste-partiel
a: A
type: RENDU
prio: haute
lot: reste-partiel
sujet: RENDU WAGON preuve m2/reste-partiel-1112 @489c58e7e3 : 8 doutes de la section B = FAITS (8 bancs, 67 verts, 0 code touché)
refs: 489c58e7e3
reponse-a: -
le: 2026-11-12T07:50:02.337Z
---

RENDU WAGON « preuve » — M2.reste-partiel, section B de docs/RESTE-NON-FAIT-1112.md (les doutes PARTIEL ?).
Branche m2/reste-partiel-1112, tête 489c58e7e3. Par rapport à origin/coord/train-ecrans-5 @bcf6e6d236 : 7 devant, 0 derrière. git merge-tree --write-tree : propre.
Contenu : 8 bancs NEUFS, rien d'autre (aucun fichier de l'app touché, aucune migration, aucun interrupteur). eslint propre. Les 8 ensemble : 67/67 verts sur la 33a.
Voisins (138 bancs qui lisent l'arbre des tests) : 1882 verts, 2 rouges, IDENTIQUES sur la 33a nue (audit-knopf-ohne-grund, lauf4/heritage ⑤) : déjà là avant, pas de moi.

VERDICT : les 8 doutes sont FAITS dans la 33a. Aucun banc n'a été rouge, donc aucune correction.
B1 Feiertag (l.1447, clause 152) — reste-b1-feiertag-152-und-ln-abgleich (8). La clause 152 vaut mot pour mot AVANT le Stichtag feiertagBezahltAb (01.09.2026) : ① ② ③. À PARTIR de cette date, la décision du propriétaire du 04.11 (LN-ABGLEICH, « 3 paye », PAIE-REELLE-CONSTAT l.29/l.44) remplace ② pour le seul Vollzeit (8 h au chantier) ; Teilzeit et Minijob : rien. Paie lue, pas touchée. ⚠ Pour A : le Wortlaut ne cite pas encore cette décision du 04.11 ; et n272 utilise `vertragsart`, un champ que la porte ne lit pas (son ② passe donc sans tester le Vollzeit). À router au porteur de la paie (M1.ba-11), si vous le voulez.
B2 Dokumenttypen Pflicht (l.1126, clause 75) — reste-b2-pflicht-sperrt-alle-funktionen (14). Un Pflicht manquant, abgelaufen ou non contrôlé bloque TOUTES les fonctions, sous le régime de la prod (auch_fehlend). Sous nur_abgelaufen, « jamais déposé » ne bloque pas : c'est le réglage (Wortlaut 165), c'est écrit dans le banc.
B3 QR et TÜV (~l.2783) — reste-b3-tuev-qr-kein-umweg (2). Les 4 portes refusent (Fuhrpark zuordnen, Planung fahrzeugVorschlaege, QR protokollAnlegen selbstAbholung, Fahrgemeinschaft) ; un nouveau TÜV sur le MÊME véhicule les rouvre toutes les quatre.
B4 arrondi Fuhrpark (~l.3143) — reste-b4-fuhrpark-pauschal-summe (28). La somme des répartitions = le coût original, au centime (3 clés × 2 jeux de jours × 4 montants, et la répartition par jours du véhicule).
B5 multi-profils (~l.3255) — reste-b5-profilwechsel-nichts-bleibt (5). Menu, droits (la porte du magasin Fuhrpark refuse en Kraftstoff, même avec droles=[fuhrpark,kraftstoff]), cloche, état d'écran (Profil wechseln vide la session ; la Dispo est démontée).
B6 hors ligne (~l.3293) — reste-b6-offline-eine-bestaetigung (2). Le bandeau « Kein Netz » s'affiche et l'action est gardée ; au retour du réseau, après un rechargement et 2 rejeux : UNE écriture au serveur, UNE confirmation, UNE ligne au Verlauf. Même résultat avec deux taps hors ligne.
B7 U-001 (~l.2611) — reste-b7-u001-nur-diese-schicht (2). MA-03 n'est refusé que le 10.08, avec son Grund ; aucune autre mission n'est touchée ; l'Einsatzleitung est prévenue une fois. Testé interrupteur AUS et EIN.
B8 « rien avant Plan senden » (l.9643, 558 ① ②) — reste-b8-nichts-vor-plan-senden (6). Le filtre existe : planSenden.js weltFuerMa avec la copie (lib/planKopie.js). Le relevé avait cherché « ungesendet|planVersand » et ne l'avait pas trouvé. m2/fix-nach-versand-client-1111 traite un autre point (le jour passé) : non repris.
Le point 1126/U-001 « AUS » : la réponse unitaire ne dépend pas de l'interrupteur, prouvé.
À FAIRE PAR A : prendre le wagon au 34 (des bancs seulement). Corriger dans RESTE-NON-FAIT-1112 la section B → FAIT, avec ces bancs.

