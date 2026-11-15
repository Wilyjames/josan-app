# Interrupteur · `read_from["kraftstoff:rueckzahlung_ausnahme"]` — l'exception du Tankmanager sur la Tank-Rückzahlung (KS-04)

> M2.chef-serveur-2, 14.11.2026, branche `m5/t41-c5-1114` (couloir C5, train 41), sur verdict de M5 (voie A). Source : `t10-tank-rueckzahlung` @20e016a407.
> **Standard AUS. Ce document ne bascule rien. NE PAS ALLUMER avant une décision du propriétaire sur le retour (ci-dessous).** Pas de migration.

## Clé
`app_config.read_from["kraftstoff:rueckzahlung_ausnahme"]` — `"ein"` = EIN ; absente ou toute autre valeur = AUS. Lue par `ausnahmeAn` (`src/modules/kraftstoff/rueckzahlungAusnahme.js`). Une lecture tombée = AUS.

## AUS (défaut) = l'app d'aujourd'hui
- Leitstand › Rückzahlungen : aucun bouton « Ausnahme gewähren », aucune section « Ausnahmen ».
- `kraftstoffAusnahme.rueckzahlungAusnahmeGewaehren` refuse avant toute lecture (« Diese Funktion ist noch nicht freigeschaltet ») : la créance reste due, le cas reste signalé.

## EIN
- Le Tankmanager (domaine d'écriture `kraftstoff` : master, chefin, kraftstoff) peut dispenser un Mitarbeiter de rembourser l'argent du Tank quand la Schicht a été annulée et qu'il y est allé sans le savoir. Motif Pflicht ; même verrou de rôle et de mois clos que « réclamer » et « solder ».
- L'exception se pose SUR la créance (`status: "ausnahme"`), une créance déjà ouverte est reprise (jamais doublée), la Kennung `ausnahme:<anfrageId>` rend un rejeu sans effet.
- Cloche aux témoins (Geschäftsführung, Teamleiter, QM) et au Mitarbeiter (« Keine Rückzahlung nötig », elle remplace l'avis kritisch). Trace Verlauf `rueckzahlung_ausnahme_gewaehrt` (avant, après, motif, montant, Anfrage, auteur).
- Registre en lecture (« Ausnahmen — Rückzahlung erlassen »), sans bouton, pour le droit existant `berichte_lesen` (master, chefin, teamleiter, qm) et pour `kraftstoff`. Pas de domaine neuf : un domaine de plus ferait monter les bornes de neuf bancs et exigerait une ligne du catalogue serveur des droits (migration). `roles.js` n'est pas touché.

## Écart à l'ordre, dit en clair (voie A, verdict M5)
L'ordre nomme quatre témoins, dont l'Einsatzleitung. Celle-ci n'a pas la vue « fuel », et on ne la lui donne pas : la borne du banc `qm1-das-fuenfzehnte-profil` (33 vues) ne monte pas. Elle ne voit donc ni le registre ni la cloche.

## PAS DE RETOUR
**Une exception accordée n'a aucun chemin de retour.** Aucune porte ne la révoque, et la créance ne revient pas. C'est la question ouverte de la source : qui révoque une exception accordée par erreur, et la créance revient-elle ? Elle n'est pas inventée ici.

## Bancs
`src/modules/kraftstoff/__tests__/t10-die-ausnahme-des-tankmanagers.test.js` (EIN, 3 cas AUS).
