# Interrupteur `read_from["statistik.entscheidung_frist_pflicht"]` — ST-02 (train 41, couloir C2a, QCM K20.15)

Code : `src/modules/statistik/wirtschaft.js` (`entscheidungFehler` ; `entscheidungFristPflichtAn` et `ENTSCHEIDUNG_FRIST_PFLICHT_SCHALTER` sur la ligne vide qui suivait) ; `src/modules/statistik/components/WirtschaftCockpit.jsx` (les deux libellés « Frist »). 6 lignes remplacées, aucune ajoutée. Lecteur pur `lib/schalterKarte.js`.
Source : feat/qcm-g1 d2702ad865 (part statistik ; la part koordination reste à C1).
Banc : `src/__tests__/t41-c2a/st02-entscheidung-frist-pflicht.test.js`.
Aucune migration. Côté client seulement.

## Ce que c'est
Décision du propriétaire (K20.15) : « Échéance obligatoire, effet attendu facultatif ». Une mesure sans date n'est jamais en retard, donc jamais relancée ; le Befund exigeait déjà sa Frist, la décision non.

## AUS (défaut)
La porte d'avant : problème, mesure, responsable, Baustelle. Libellé « Frist ».

## EIN
Sans Frist, la décision est refusée (« Frist ist Pflicht (K20.15) »), à la proposition comme à la correction (même porte). Le potentiel (`potenzialKosten`, `potenzialErloes`) reste facultatif. Les deux champs disent « Frist (Pflicht) ».

## Qui perd quoi
Personne ne perd de droit. Sous EIN, corriger une ancienne décision sans Frist demande d'en poser une.

## Basculer
`… value || '{"statistik.entscheidung_frist_pflicht":"an"}'::jsonb …` ; retour : `value - 'statistik.entscheidung_frist_pflicht'`.
Textes neufs (allemand, à traduire) : « Frist (Pflicht) », « Frist ist Pflicht (K20.15) ».
