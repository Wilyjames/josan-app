# Interrupteur `read_from["durchfuehrung.wiederoeffnen_mit_grund"]` — FAUTE-A2-partiels-27 (M2.a2-durch, 13.11.2026)

Code : `src/modules/durchfuehrung/kontrolle.js` (`kontrolleRepository.setzen` ; `wiederoeffnenMitGrundAn` en fin de fichier) ; `PraesenzKontrolle.jsx` (`entscheiden`, branche `status === "offen"`).
Banc : `src/__tests__/m2-a2-durch-1113/wiederoeffnen-schalter.test.js` (AUS, EIN sans motif, EIN avec motif + Verlauf, écran).
Aucune migration. Côté client seulement.

## Ce que c'est
« ↩ wieder öffnen », en mois ouvert : un clic, sans boîte ni motif. L'attestation (qui, quand) quittait le magasin, et `ersetzt` n'était tracé qu'en mois clos. Règle A1-8 : défaire un constat tranché demande un motif.

## AUS (défaut)
Le geste d'avant, mot pour mot : un clic, pas de motif.

## EIN
En mois ouvert, rouvrir une Kontrolle « bestätigt » ou « abgeschlossen » :
- l'écran ouvre une boîte (danger) « Kontrolle wieder öffnen? », motif obligatoire ; annulé ou vide : rien n'est écrit ;
- la porte (repository) refuse aussi sans motif : « Wieder öffnen braucht einen Grund » ;
- le Verlauf garde le motif (`grund`) et l'attestation défaite (`details.ersetzt` : statut, qui, quand).
Le mois clos garde son chemin (motif déjà obligatoire). Rouvrir ce qui n'est pas décidé reste sans effet.

## Qui perd quoi
Personne ne perd le geste : il demande un motif de plus sous EIN.

## Basculer
`… value || '{"durchfuehrung.wiederoeffnen_mit_grund":"an"}'::jsonb …` ; retour : `value - 'durchfuehrung.wiederoeffnen_mit_grund'`.
Textes neufs (allemand, à traduire) : « Kontrolle wieder öffnen? », « Die Bestätigung bzw. der Abschluss dieser Schicht wird aufgehoben. Wer und wann bleiben im Verlauf. », « Wieder öffnen », « Wieder öffnen braucht einen Grund ».
