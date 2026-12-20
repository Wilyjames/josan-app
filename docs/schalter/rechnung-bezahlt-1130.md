# Interrupteur `rechnung:bezahlt_1130` — le Zahlungseingang sur la Zuordnung, une seule vérité

Nuit du 30.11.2026, lot L3 vague 2 (C12-RECH). Client seul. `"an"` = allumé ; sinon AUS.

- Manque : la facturation s'arrêtait à la Zuordnung (`state:rechnungzuordnung`). Le LV-Tracker tenait son propre `abrufe[].bezahltAm`.
- AN :
  - `rechnungRepository.bezahltSetzen({ nr, datum })` pose `bezahltAm` (AAAA-MM-JJ), `bezahltVon` et `bezahltTs` sur TOUTES les lignes confirmées de la Rechnungs-Nr. ; `datum` vide retire le paiement ;
  - le geste est inscrit au Verlauf (`rechnung_bezahlt`, `rechnung_bezahlt_zurueck`) ;
  - écran : `ZahlungseingangFeld` dans RechnungAbgleich (lignes confirmées) ;
  - le LV-Tracker (`trackerDaten.trackerProjekt`) lit cette date par la Rechnungs-Nr. de l'Abruf ; « Bezahlt am » devient lecture seule dans TrackerLos ;
  - l'ancien champ reste dans les données, inerte.
- AUS : la porte refuse ; le Tracker lit son champ comme hier.
- Prod (30.11, lecture seule) : `state:rechnungzuordnung` vaut `{}`. Il n'y a rien à reprendre.
- Banc : `src/__tests__/nuit-1130-l3/v2-5-rechnung-bezahlt.test.js` (rouge 4/4 → vert 4/4).
