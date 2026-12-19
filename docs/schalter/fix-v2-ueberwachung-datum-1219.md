# `fix:v2_ueberwachung_datum_1219` — l'écran « Überwachung » dit ses dates TT.MM.JJJJ

**Clé** : `read_from["fix:v2_ueberwachung_datum_1219"] = "an"` — AUS par défaut (absente), client seulement. Lecteur :
`src/modules/v2/ansicht/ueberwachung/schalter.js#ueberwachungDatumAn` (`schalterAn(clé) === true` : « an » strict ; absente,
« aus », « AUS », "", `false` → AUS). Lot I163d (compte 2, 19.12.2026), défaut remonté par I165.

**Profil** : nur die Geschäftsführung, die unter „Selbstständigkeit“ die Überwachung öffnet (hinter `concept:v2_ueberwachung_1218`);
Disponenten und Mitarbeiter sehen dieses Fenster nicht.

**Ce que fait la clé AN** : « Stand », « Letzte Meldung (eines Browsers) » et la dernière exécution de chaque job disent
« Fr 18.12.2026, 19:00 » (heure de Berlin, `src/modules/v2/zeit/anzeigeDatum.js`) au lieu de « Fr 18.12., 19:00 » (règle d'écran :
TT.MM.JJJJ). `modell.js` reste pur : l'écran (`V2Ueberwachung.jsx`) lui passe le format sous AN. Rien d'autre ne change ; aucune
lecture de plus, aucune écriture.

**Empfehlung: an** : une date sans année est ambiguë au passage de l'année (« letzte Meldung 30.12. » lue le 02.01.).

**Valeurs par défaut** : aucune valeur à régler — interrupteur (source : `ansicht/ueberwachung/schalter.js`), le format vient de
`zeit/anzeigeDatum.js` (TT.MM.JJJJ, heure de Berlin).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** La clé ne lit ni n'affiche aucune donnée de paie ni de projet.

**Rückweg** : clé absente ou ≠ "an" (« aus », « AUS », "", false) → App identique : l'écran est identique à l'octet au code
d'avant (banc Chromium : même sha d5a6880a2cb28d0b, remesuré sur la tête fd4be69fb7 sans le correctif). Rien n'est écrit, aucune migration : rien ne reste en base, rien n'est à
défaire.

**Banc** : `scripts/c2-ueberwachung-datum/ueberwachung-datum.chromium.test.mjs` (UTC et Europe/Berlin) ;
`src/modules/v2/__tests__/c2-cles-2bis-1219.test.js` (lecteur strict, fiche, index).
