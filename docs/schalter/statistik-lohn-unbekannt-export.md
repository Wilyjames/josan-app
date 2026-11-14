# Interrupteur `read_from["statistik.lohn_unbekannt_export"]` — GF-10 (train 41, couloir C2a, K4-Lücke G15)

Code :
- `src/modules/statistik/logic.js` : `rentabilitaetExportSicht`, `lohnUnbekanntExportAn`, `LOHN_UNBEKANNT_EXPORT_SCHALTER` (ligne du commentaire du CSV) ; `rentabilitaetCsv(res, { ohneLohn, hinweis })` écrit « unbekannt » au Lohn d'une ligne `lohnUnbekannt` et ferme le fichier par une ligne « Hinweis ».
- `src/modules/statistik/firmenkosten.js` : `lohnOhneSatz` (compte des PERSONNES, jamais de nom) ; `ergebnisAusGeld` porte `ohneSatz` sous EIN seulement.
- `src/modules/statistik/components/StatistikBereich.jsx` (RentabilitaetTab) : CSV, PDF et Excel passent par la vue d'export ; « unbekannt » au lieu de 0,00 € ; le motif en hinweis et au sous-titre Excel.
20 lignes remplacées, aucune ajoutée. Source : fix/cockpit-k23-kachel-luecke d59681812b.
Banc : `src/__tests__/t41-c2a/gf10-lohn-unbekannt-export.test.js`.
Aucune migration. Côté client seulement.

## Ce que c'est
L'écran disait « ? » quand le Lohn manquait ; CSV, PDF et Excel écrivaient Lohn 0,00 € et une marge trop haute de toute la masse salariale, sans un mot.

## AUS (défaut)
Les fichiers d'avant, à l'octet (la vue d'export rend le même objet, sans motif).

## EIN
- Toute la période sans Lohn : Lohn, Kosten, Gewinn, Marge vides sur toutes les lignes et la Summe ; motif « Lohn unbekannt: Für diesen Zeitraum … ».
- Des chantiers sans agrégat de Lohn déposé (`lohnFehlt`) : ces lignes et la Summe vides ; motif « Lohn unbekannt für n Baustelle(n): … ».
- Des hommes avec des heures payées et sans taux : « n Mitarbeiter ohne Lohnsatz: … » (un nombre, jamais un nom).

## Dépendance
Le drapeau par ligne `lohnFehlt` vient de `mitLohnkosten` (statistik/lohnkosten.js l.296), fichier PRÊTÉ à M3.lohnein (P33) : la ligne est remise en lignes, elle n'est pas posée ici. Sans elle, le cas « toute la période » et le compte « ohne Lohnsatz » marchent déjà ; le cas par chantier attend cette ligne.

## Qui perd quoi
Personne. Les montants ne changent pas ; seul ce que le fichier affirme.

## Basculer
`… value || '{"statistik.lohn_unbekannt_export":"an"}'::jsonb …` ; retour : `value - 'statistik.lohn_unbekannt_export'`.
Textes neufs (allemand, à traduire) : « unbekannt », les trois motifs ci-dessus.
