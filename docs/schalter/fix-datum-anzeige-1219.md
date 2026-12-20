# fix:datum_anzeige_1219

**Clé** : `read_from["fix:datum_anzeige_1219"]` = "an" (`schalterAn`, lue par `src/modules/v2/ansicht/datumAnzeige.js`). Livrée AUS.
Clé du compte 2 (I146c, 19.12.2026). Lohn/Projekte : manuell, auf Wunsch des Chefs.
**Profil** : jedes Profil, das heute schon die V2-Kennzahlen (V2Tafel unter der Lage), die Pilot-Seite (PilotBranche, Tagesplan), den Zwilling auf dem echten Plan (Unternehmen, Fristen, Karte), die Audit-Reste, die Versprechen, die Rahmen-Zeilen des Gedächtnisses oder den Ausführungs-Nachweis sieht; der Schlüssel ändert nicht, wer diese Bildschirme sieht.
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

**I163e (19.12) — les sept dates sans année des lignes du compte 2, sous la MÊME clé** (aucune clé de plus) :

| Écran / fonction | AUS (comme avant) | AN |
|---|---|---|
| Zwilling réel « Nicht gelesen: … » (`ansicht/zwilling/reel.js` `tagKurz`) | « Fr 18.12. » | « Fr 18.12.2026 » |
| Zwilling réel, Fristen et Karte (`ansicht/zwilling/ReelModi.jsx` `tagKurz`) | « Fr 18.12. » | « Fr 18.12.2026 » |
| Audit-Reste « überfällig seit … » (`auditreste/reste.js` `datumText`) | « 18.12. 21:05 » | « 18.12.2026 21:05 » |
| Versprechen « bis … » (`versprechen/versprechen.js` `berlinZeitText`) | « 18.12. 21:05 » | « 18.12.2026 21:05 » |
| Rahmen « Stand: … » (`gedaechtnis/rahmenZeilen.js` `berlinMinute`) | « Fr 18.12. 21:05 » | « Fr 18.12.2026 21:05 » |
| Ausführungs-Nachweis « Letzte Erinnerung … » (`ausfuehrung/nachweis.js` `berlinText`) | « Mo 14.12., 18:00 » | « Mo 14.12.2026, 18:00 » |
| Pilot, Tagesplan (`pilot/plan.js` `tagesplan`, via `ansicht/pilot/V2Pilot.jsx`) | « Mo 21.12. » | « Mo 21.12.2026 » |

Lecture : les écrans (`ansicht/`) passent par `datumAnzeigeAn()` et `zeit/anzeigeDatum.js`. Les moteurs gardent les règles de couches
du concept 16.1 :
- `versprechen/` et `gedaechtnis/` lisent `schalterAn("fix:datum_anzeige_1219") === true` et `zeit/anzeigeDatum.js` ;
- `auditreste/reste.js` garde ses seuls imports (zeit, dossier, kern : banc audit-reste) : le format est passé par l'appelant.
  Aucun écran n'appelle `fristStandDatiert` aujourd'hui ; l'appelant de demain passera `datumAnzeigeAn() === true ? anzeigeDatum : null` ;
- `ausfuehrung/` n'a le droit ni à `zeit/` ni à `ansicht/` : l'année y vient du même `Intl` (Europe/Berlin) ;
- `pilot/plan.js` reste sans import : `V2Pilot` lui passe le format sous AN.

Une entrée illisible garde le texte d'avant.

**Ce que la clé ne fait PAS** : aucune lecture, aucune écriture, aucune horloge nouvelle ; aucune paie ; aucun fichier épinglé.

**Banc** : `src/modules/v2/ansicht/__tests__/datum-anzeige-1219.test.jsx` (① AUS octet, ② AN, ③ contre-épreuve) ;
`src/modules/v2/ansicht/__tests__/datum-anzeige-i163e-1219.test.js` (I163e : ① AUS = sorties d'avant à l'octet, `datum-i163e/aus-gold.json` ;
② AN ; ③ contre-épreuve ; ④ sources, couches, pas de lookbehind).
