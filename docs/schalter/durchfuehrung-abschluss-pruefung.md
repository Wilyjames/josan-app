# Interrupteur `read_from["durchfuehrung.abschluss_pruefung"]` — FAUTE-A2-partiels-11 (M2.a2-durch, 13.11.2026)

Code : `src/modules/durchfuehrung/components/PraesenzKontrolle.jsx` (`entscheiden`, la garde AUD-D07-G2-007 ; nom de l'interrupteur en fin de fichier).
Bancs : `src/__tests__/m2-a2-durch-1113/gesten-schalter.test.js` ; `src/__tests__/audit-a2-partiels-1113/durchfuehrung-gesten.rouge.test.js` (lecture du source).
Aucune migration. Côté client seulement.

## Ce que c'est
`bestaetigenPruefung` (pas avant le début de la Schicht ; « noch nicht geprüft » et « vor Ort malgré une AU » nommés) ne jouait que pour « ✓ Situation bestätigen ». « 🔒 Kontrolle abschließen », le geste plus fort, n'y passait pas : à 03:13, une Schicht de 07:00 se fermait et s'attestait.

## AUS (défaut)
« abschließen » mot pour mot comme aujourd'hui (seul le contrôle des lacunes S63).

## EIN
« abschließen » passe aussi par `bestaetigenPruefung` : refus avant le début planifié ; boîte « Kontrolle trotzdem abschließen? » qui nomme les non-contrôlés et les contradictions.

## Qui perd quoi
| rôle | AUS | EIN |
|---|---|---|
| EL (et qui porte la Kontrolle) | ferme avant le début de la Schicht | ne ferme qu'à partir du début |

## Basculer
`… value || '{"durchfuehrung.abschluss_pruefung":"an"}'::jsonb …` ; retour : `value - 'durchfuehrung.abschluss_pruefung'`.
Textes neufs : « Kontrolle trotzdem abschließen? », « Trotzdem abschließen ».
