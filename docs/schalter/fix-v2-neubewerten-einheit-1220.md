# fix:v2_neubewerten_einheit_1220 — V2 · 16.8 « recalculer ou redemander l'accord » : une seule règle pour les deux entrées (concept §16.8, audit §16)

**Clé** : `read_from["fix:v2_neubewerten_einheit_1220"] = "an"` — AUS par défaut (absente), client seulement. Lue par
`src/modules/v2/anschluss/neuberechnen.js` (`neubewertenEinheitAn`, le moteur posé par `anschluss/echt.js`), appliquée par
`src/modules/v2/zeit/neuBewertung168.js` (`neuBewerten168`, `neuBewertungLauf` ; deux lignes complétées, aucune ajoutée).
N'agit qu'avec `concept:v2_neuberechnen_1219` AN (en prod : an). **Empfehlung: an**.

**Profil** : kein Bildschirm — Rechenkern. Betrifft alle Profile, deren V2-Ansicht die Neubewertung liest (heute kein sichtbarer Text ändert sich).

**Ce que fait la clé** : la décision « neu_rechnen / neue_zustimmung / beibehalten » vivait dans le `switch` de
`zeit/vertraege.js#neuBewerten`, et seuls les textes étaient dans le tableau `ZEILEN_168`. Deux endroits pour une règle.
Clé AN : `ENTSCHEIDUNG_168`, posé à côté de `ZEILEN_168`, donne la décision aux deux entrées :
- `neuBewerten168` (un changement) : même décision qu'hier sur les cinq arts (banc : égalité avec l'ancien `switch`) ;
- `neuBewertungLauf` (deux lectures réelles) reçoit en plus `entscheidung` : la plus forte des lignes touchées ;
  « conséquences changées » = l'accord relu tombe (`freigabe.neueFreigabe`).
`vertraege.js` n'est pas modifié (il reste la sortie AUS, à l'octet).

**Rückweg** : clé absente ou ≠ "an" → les deux fonctions rendent exactement la sortie d'hier (banc `JSON.stringify`
identique, et `purete-168-1219` inchangé). Rien n'est écrit ni lu en base : aucune donnée, aucune migration.

Lohn/Projekte : manuell, auf Wunsch des Chefs — aucune lecture de paie ni de projet.

## Valeurs par défaut
Aucune valeur à régler : un interrupteur.

## Preuve
`src/modules/v2/zeit/__tests__/neubewerten-einheit-1220.test.js` (UTC et Europe/Berlin) : clé ; tableau = lignes de
`ZEILEN_168` ; décision du tableau = ancien `switch` sur 5 arts × 2 ; `neuBewerten168` AUS octet, AN mêmes sorties ;
sans moteur posé = AUS ; `neuBewertungLauf` AUS octet, AN : horaire changé sans accord → neu_rechnen, avec un accord qui
tombe → neue_zustimmung (= la même décision que l'entrée « un changement »), libellé seul → beibehalten ; le reste de la
sortie inchangé.
