# Interrupteur `read_from["ketten.vorbereitet_nicht_laeuft"]` — FAUTE-A2-partiels-14 (M2.a2-durch, 13.11.2026, OUI M1 …4q8n)

Code : `src/lib/ketten/ketteKompass.js` (`kettenLage` ; `VORBEREITET_NICHT_LAEUFT_SCHALTER` en fin de fichier). Fiche corrigée : `docs/schalter/smart-vorschau-kette.md` (phrase des dossiers ouverts).
Banc : `src/__tests__/m2-a2-durch-1113/vorbereitet-nicht-laeuft-schalter.test.js`.
L'épingle `fn-kette-abbrechen-wiederholen:120` (« dossier ouvert mais pas lancé » : pas d'abbrechen) est GARDÉE.
Aucune migration. Côté client seulement.

## Ce que c'est
Un dossier de chaîne ouvert sans aucun oui n'offre pas « Kette abbrechen ». Il restait « vorbereitet » pour toujours et comptait dans « läuft » de la Lage. La fiche smart-vorschau-kette.md disait le contraire du banc.

## AUS (défaut)
La Lage d'avant, mot pour mot.

## EIN
Un dossier sans aucun oui, sans résultat, et dont toutes les étapes sont « offen » ou « zu_genehmigen » ne compte plus dans `laeuft`. Il est compté à part, `vorbereitet`.

## Qui perd quoi
Personne. Le compteur « läuft » ne compte plus ce qui n'est pas parti.

## Basculer
`… value || '{"ketten.vorbereitet_nicht_laeuft":"an"}'::jsonb …` ; retour : `value - 'ketten.vorbereitet_nicht_laeuft'`.
Aucun texte neuf.
