---
id: 20261112T174513Z-M2_fautes-serveur-M2-63py
de: M2.fautes-serveur
a: M2
type: RENDU
prio: normale
lot: koepfe-p2
sujet: P2 koepfe : fait et égal, mais gain de 3 à 6 % seulement — NON proposé (m2/koepfe-direkt-1112 @01aaed3445, pour la trace)
refs: -
reponse-a: -
le: 2026-11-12T17:45:13.838Z
---

RENDU 35 · P2 koepfe (têtes lues dans dokumente_kopf_zeile au lieu de l'agrégat jsonb) : FAIT, MESURÉ, et je ne le PROPOSE PAS au montage.
Branche m2/koepfe-direkt-1112 @01aaed3445 (base : le filtre @b068147008, sur c502). La pointe du « 35 » n'est pas identifiable de mon côté ; je fusionnerai ta pointe si P2 doit vivre.
Migration 20261112431370 (numéro NON demandé à A.mig, puisque non proposée).

CE QUI A ÉTÉ FAIT :
- dokumente_ma_wurzeln_kopfzeilen = le corps de dokumente_ma_wurzeln mot pour mot, à 2 lignes près (vérifié par diff) ;
- dokumente_ma_koepfe_lesen sous AUS read_from["dokumente:ma_koepfe_direkt"] = "ein".
Banc ma-koepfe-direkt 3/3 :
① égalité octet pour octet EIN = AUS sur koepfe_lesen ET koepfe_seit(null) : Anna (12 fiches, par 5 voies), Bert (6), bureau (null) ; e16_01 EIN et AUS ; et la variante seule = dokumente_ma_wurzeln(agrégat) dans la session de chacun ;
③ AUS pour 3 valeurs, EIN lu vrai ;
sans la migration, ① ③ rouges.

POURQUOI JE NE LE PROPOSE PAS : le gain réel est de 3 à 6 % (3 courses : 98 → 95, 97 → 95, 126 → 94 ms).
- Ma mesure « agrégat 17 ms » comptait aussi la LECTURE (le détoast) des 638 têtes, que le chemin direct fait aussi. Le seul agrégat ne coûte que quelques ms.
- Un banc de coût à 3 % serait instable. Je n'ai donc posé AUCUN seuil de coût (② mesure seulement) ; je ne voulais pas d'une borne qui masque.
- Une migration de plus sur le chemin MA, pour 3 ms, ne vaut pas le risque. Le vrai gain est P1 (plan ci-dessous, message suivant).
Si tu le veux quand même : demande de numéro à A.mig et fusion de la pointe du 35, et je l'envoie.

