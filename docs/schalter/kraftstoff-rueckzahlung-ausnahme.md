# Interrupteur · `read_from["kraftstoff:rueckzahlung_ausnahme"]` — l'exception du Tankmanager sur la Tank-Rückzahlung (KS-04)

> M2.chef-serveur-2, 14.11.2026, branche `m5/t41-c5-1114` (couloir C5, train 41), sur verdict de M5 (voie A). Source : `t10-tank-rueckzahlung` @20e016a407.
> **Standard AUS. Ce document ne bascule rien.** Pas de migration.
> **M9, 02.12.2026 (demande M3 pour la propriétaire) : le retour existe (« Ausnahme zurücknehmen », ci-dessous) — l'interrupteur PEUT être allumé (par M3).**

## Clé
`app_config.read_from["kraftstoff:rueckzahlung_ausnahme"]` — `"ein"` = EIN ; absente ou toute autre valeur = AUS. Lue par `ausnahmeAn` (`src/modules/kraftstoff/rueckzahlungAusnahme.js`). Une lecture tombée = AUS.

## AUS (défaut) = l'app d'aujourd'hui
- Leitstand › Rückzahlungen : aucun bouton « Ausnahme gewähren », aucune section « Ausnahmen ».
- `kraftstoffAusnahme.rueckzahlungAusnahmeGewaehren` refuse avant toute lecture (« Diese Funktion ist noch nicht freigeschaltet ») : la créance reste due, le cas reste signalé.

## EIN
- Le Tankmanager (domaine d'écriture `kraftstoff` : master, chefin, kraftstoff) peut dispenser un Mitarbeiter de rembourser l'argent du Tank quand la Schicht a été annulée et qu'il y est allé sans le savoir. Motif Pflicht ; même verrou de rôle et de mois clos que « réclamer » et « solder ».
- L'exception se pose SUR la créance (`status: "ausnahme"`), une créance déjà ouverte est reprise (jamais doublée), la Kennung `ausnahme:<anfrageId>` rend un rejeu sans effet.
- Cloche aux témoins (Geschäftsführung, Teamleiter, QM ; depuis le 02.12 aussi l'Einsatzleitung, sans cible d'écran) et au Mitarbeiter (« Keine Rückzahlung nötig », elle remplace l'avis kritisch). Trace Verlauf `rueckzahlung_ausnahme_gewaehrt` (avant, après, motif, montant, Anfrage, auteur).
- Registre en lecture (« Ausnahmen — Rückzahlung erlassen »), sans bouton, pour le droit existant `berichte_lesen` (master, chefin, teamleiter, qm) et pour `kraftstoff`. Pas de domaine neuf : un domaine de plus ferait monter les bornes de neuf bancs et exigerait une ligne du catalogue serveur des droits (migration). `roles.js` n'est pas touché.

## Écart à l'ordre, dit en clair (voie A, verdict M5)
L'ordre nomme quatre témoins, dont l'Einsatzleitung. Celle-ci n'a pas la vue « fuel », et on ne la lui donne pas : la borne du banc `qm1-das-fuenfzehnte-profil` (33 vues) ne monte pas. Elle ne voit donc ni le registre ni la cloche.

## Einsatzleitung — témoin par la cloche (M9, 02.12)
Demande M3 : l'Einsatzleitung reçoit la cloche de l'exception et celle du retour, en témoin. Elle n'a toujours pas la vue « fuel »
(la borne de 33 vues ne monte pas) : sa cloche n'a donc PAS de cible d'écran (`ziel: null`), elle se lit dans la cloche seule.
`ausnahmeZeugen()` (le droit de VOIR, `kraftstoff.ausnahme_zeuge`) ne change pas ; les cloches suivent `ausnahmeGlockenZeugen()` — droit `kraftstoff.ausnahme_glocke` (hors catalogue ; standard chefin, teamleiter, qm, einsatzleiter) ; la cible d'écran suit la vue « fuel » du profil.

## Zurücknehmen — le retour (M9, 02.12 ; avant : « PAS DE RETOUR »)
- Geste « Ausnahme zurücknehmen » dans le registre, sur chaque ligne, pour le **même cercle** que pour accorder (domaine
  `kraftstoff` : master, chefin, kraftstoff) ; les témoins (`berichte_lesen` seul) ne voient toujours aucun bouton.
- Motif **Pflicht** ; même verrou de mois clos (mois de l'Anfrage) ; sous la même clé (AUS : la porte refuse avant toute lecture).
- La créance redevient **`offen`** — même Kennung `ausnahme:<anfrageId>`, les champs de l'exception vidés, l'historique dans
  `revisionen` (`ausnahme_zurueckgenommen` : motif du retour, motif / auteur / date de l'exception reprise).
- **Refus** si la créance n'est pas une exception, si elle est soldée (`erledigt`), si une autre créance de la même Anfrage est
  ouverte ou close, ou si une ligne de paie (`lohnabzuege`, hors « storniert ») la vise : « … die Ausnahme bleibt ».
- **Aucune ligne de paie n'est écrite** : la créance rouverte suit le chemin ordinaire (réclamer, solder, retenue décidée par le Lohn).
- Cloche « Tank-Rückzahlung: Ausnahme zurückgenommen » aux mêmes destinataires que l'exception (témoins + Einsatzleitung) ;
  au Mitarbeiter « Rückzahlung offen » (même id `ks-rueckzahlung:<anfrageId>` : elle remplace « Keine Rückzahlung nötig » ; pas « wieder » : il n'y avait pas toujours de réclamation avant). Chaque retour a son avis chez les témoins (id avec le n° de révision), même au même motif.
- Verlauf `rueckzahlung_ausnahme_zurueckgenommen` (avant « ausnahme », après « offen », motif, montant, Anfrage, auteur, exception reprise).
- Code : `src/modules/kraftstoff/ausnahmeZuruecknehmen.js` (la porte, dans la file `kraftstoffAusnahme`), règles et textes dans
  `rueckzahlungAusnahme.js` ; repository.js garde son nombre de lignes (lignes citées).

## Bancs
`src/modules/kraftstoff/__tests__/t10-die-ausnahme-des-tankmanagers.test.js` (EIN, 3 cas AUS).
`src/modules/kraftstoff/__tests__/ausnahme-zuruecknehmen-1202.test.js` (exception puis retour ⇒ offen ; paie identique ; refus des autres rôles ; AUS à l'octet).
