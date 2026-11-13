# Interrupteur `read_from["durchfuehrung.haken_mit_grund"]` — FAUTE-A2-partiels-10 (M2.a2-durch, 13.11.2026)

Code : `src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx` (bouton `data-anker="df.durchgefuehrt"` ; `hakenSetzen` en fin de fichier).
Bancs : `src/__tests__/m2-a2-durch-1113/gesten-schalter.test.js` (AUS et EIN) ; `src/__tests__/audit-a2-partiels-1113/durchfuehrung-gesten.rouge.test.js` (lecture du source).
Aucune migration. Côté client seulement.

## Ce que c'est
Règle A1-8 (`feststellungZuruecknehmen`) : défaire un constat tranché, « dans les deux sens », demande un motif. ✗→offen le demande. ✗→✓ (repaie la Schicht, retire la note −5 et la cloche) partait sur un clic, Verlauf `grund: null`.

## AUS (défaut)
Le bouton appelle `setze(z, "durchgefuehrt")` tout de suite, comme aujourd'hui.

## EIN
Sur une ligne « nicht durchgeführt » seulement : une boîte (danger) « Schicht doch als durchgeführt festhalten? », motif obligatoire. Le motif part avec le constat (`notiz`, donc `grund` au Verlauf). Annulé ou vide : rien n'est écrit. Une ligne « offen » reste un clic. Le mois clos garde son chemin (`imAbschluss`).

## Qui perd quoi
Personne ne perd le geste : il demande un motif de plus sous EIN.

## Basculer
`… value || '{"durchfuehrung.haken_mit_grund":"an"}'::jsonb …` ; retour : `value - 'durchfuehrung.haken_mit_grund'`.
Textes neufs (allemand, à traduire) : « Schicht doch als durchgeführt festhalten? », « Die Schicht wird wieder vergütet. Die Feststellung „nicht durchgeführt“ und ihr Grund fallen weg. », « Durchgeführt festhalten ».
