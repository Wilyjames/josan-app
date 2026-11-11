# Revue 38 — domaine projekte (11.11.2026)

Branche `a/rev-projekte-1111` = audit `a/mod-projekte-1111 @dbdd7e9cf9` fusionné, relu, plus les corrections ci-dessous.

## Corrections de la revue
| id | gravité | fichier:ligne | entrée → obtenu → attendu | commit |
|---|---|---|---|---|
| PJ1 | moyenne | components/KontrolleVorbereiten.jsx:241 | clic pendant un suivi automatique (l'hôte rend null) → « Kontrollbogen vorbereitet » → aucun message | e28e757d14 |
| H-1 | haute | components/AkteAnsicht.jsx:831, 890, 904 | les trois chaînes de l'Akte sans `drole` → ni « Kette abbrechen » ni « Schritt wiederholen » (impasse) → boutons selon le droit `kette` (aucun droit élargi) | 051a43f269 |
| P079-06 | basse | export.js:12, 34, 73 | projet sans Projekt-Nr. → « Josan_Projekt_-_2026-11-11.pdf » pour tous → titre ou A-Nummer dans le nom | ce326cedcb |
| PJ2 | vitesse | logic.js:494 + fin | registre rebâti sur tout le plan à chaque appel (phasec/gruppe.js) → retenu par tableau de semaines, recalculé dès qu'une semaine change | d6855c8ebc |
| P-16 | basse (TRANCHÉ) | export.js:16, 46 | PDF client d'un Nachtrag Zeitraum/Ausfall : « 2026-11-03 · Baustelle · Nom » → « 03.11.2026 · Baustelle » ; Betreff enregistré inchangé | 68f206803d |
| P-15 | moyenne (TRANCHÉ) | nachtrag.js projektForecast ; ProjekteBereich.jsx:763 | 500 € accordés, 10 000 € consommés, pas d'Erlös → « Marge gesichert −9 500 € » → « Marge nicht messbar », sans « möglich bis » | 11d862f83c |
| P-17 | basse (TRANCHÉ) | lvImport.js:37 | cellule texte « 1.150 » → 1,15 ; « 1.234.567 » → 0 → 1150 et 1234567 (règle zahlAusDe) | ea328d9c37 |
| P069-06/07 | majeure | repository.js anlegen, katalogSetzen | période « bis » avant « von » acceptée, A-Nummern en double, prix de vente −10 €/h accepté → refusés / dédoublonnées | da5e59f2a3 |
| L6b | moyenne | components/AkteAnsicht.jsx:453 | l'équipe de l'Audit-Probe sans `maId` → un titre rangé sous l'identifiant de la personne n'était pas retrouvé → `maId` résolu par les Stammdaten | 659e56200b |
| P-18 | basse (TRANCHÉ) | ProjekteBereich.jsx:428-432 | Nachträge ouverts des projets archivés comptés sans explication → « 1 Nachtrag offen (+1 im Archiv) » | 8ee1f569ff |

## Interrupteurs (règle du 11.11 00:25Z)
P-15 et P-16 réduisent ce que l'on voit : livrés derrière `read_from["projekte:marge-ohne-erloes"]` et `read_from["projekte:pdf-ohne-namen"]`, AUS par défaut ; runbook docs/schalter/projekte-revue-1111.md.

## Verdict sur l'audit
9aff564174 BON · 3d69cd845c BON · 608ef3e7a4 BON · 0fa8e7db94 BON · dbdd7e9cf9 BON.

## Hors périmètre
- P-19 `src/lib/befehle.metier.js:246` : la commande juge le pas sur le statut de l'écran ; sans effet depuis 9aff564174 (le magasin ignore un pas déjà fait). Correction proposée : lire le statut du magasin avant `nachtragStatus`.
- P-20 (i18n) : SANS OBJET — depuis le 26.10.2026 l'app ne parle qu'allemand, `tt` est l'identité (src/i18n.js), il n'existe plus de dictionnaire.
- Bancs `.rouge` des parcours 019 et 079 (`src/__tests__/parcours-019-1111/…`, `src/__tests__/parcours-079-1111/pj-pdf-dateiname.rouge.test.js`) : repris verts dans `src/modules/projekte/__tests__/` ; les fichiers `.rouge` d'origine sont à ne pas fusionner (ou à retirer à la fusion).
