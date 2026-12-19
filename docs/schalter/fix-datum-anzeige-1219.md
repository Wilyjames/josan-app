# fix:datum_anzeige_1219

**Clé** : `read_from["fix:datum_anzeige_1219"]` = "an" (`schalterAn`, lue par `src/modules/v2/ansicht/datumAnzeige.js`). Livrée AUS.
Clé du compte 2 (I146c, 19.12.2026). Lohn/Projekte : manuell, auf Wunsch des Chefs.
**Profil** : jedes Profil, das heute schon die V2-Kennzahlen (V2Tafel unter der Lage) oder die Pilot-Seite (PilotBranche) sieht; der Schlüssel ändert nicht, wer diese Bildschirme sieht.
**Rückweg** : remettre la clé à « aus » (ou la retirer) ; absente, illisible ou différente de "an" (« aus », « AN », « ») →
`datumAnzeige(x)` rend `x` lui-même : V2Tafel et PilotBranche sont identiques à la tête, à l'octet (banc ①). Rien n'est écrit en
base : aucune donnée ne reste.

**Pourquoi** : règle d'écran n° 4 du Chef — aucune date ISO à l'écran, TT.MM.JJJJ. I158 (`09873ecc77`) avait corrigé
V2Tafel et PilotBranche sans clé ; C1 l'a renvoyé : la correction passe derrière cette clé.

**Ce que fait la clé** :
- `src/modules/v2/zeit/anzeigeDatum.js` (I158, apporté tel quel) : « 2026-12-18 » → « 18.12.2026 » ; « 2026-12-18 21:50 UTC »
  → « 18.12.2026, 22:50 » (heure de Berlin) ; un texte déjà allemand reste tel quel ; pas de lookbehind ;
- `tafel/V2Tafel.jsx` : « Stand: {tt(datumAnzeige(b.stand))} » ; `pilotbranche/PilotBranche.jsx` : chaque source de
  « Gemessen an » passe par `datumAnzeige`. Une ligne d'import existante complétée par fichier, aucune ligne ajoutée.

**Empfehlung: an** — aucune valeur à régler (Standardwerte : aucun ; règle n° 4 du Chef, source `zeit/anzeigeDatum.js`).

**Ce que la clé ne fait PAS** : aucune lecture, aucune écriture, aucune horloge nouvelle ; aucune paie ; aucun fichier épinglé.

**Banc** : `src/modules/v2/ansicht/__tests__/datum-anzeige-1219.test.jsx` (① AUS octet, ② AN, ③ contre-épreuve).
