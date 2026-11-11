# Interrupteur `lohn_minute_streng` — une minute impossible ne se paie pas (P031-F2, audit lib G5)

**Position par défaut : AUS.** C'est une règle de PAIE : la bascule revient au propriétaire (Wilfrid).

## Ce qu'il change
- AUS (aujourd'hui) : `netMinutes`, `istTagVersatz` et `zuschlaegeFuer` (src/lib/lohn.js) lisent « 07:60 » comme 08:00,
  « 15:75 » comme 16:15, et les paient — le calcul d'hier, inchangé.
- AN : une minute > 59 dans la saisie (« 07:60 », « 15:75 ») rend la saisie impossible : 0 minute payée, aucune
  majoration, aucun décalage de jour. Les heures > 24:00 valaient déjà 0 dans les deux positions (G16).

Aucun chiffre déjà enregistré ne bouge (clôtures et instantanés restent tels quels) ; seuls les calculs refaits après
la bascule suivent la règle. Le refus à la SAISIE (champ Uhrzeit, App.jsx:10231) est l'affaire du Lot C et devrait
être en place avant la bascule, pour qu'aucune Schicht ne tombe silencieusement à 0 h.

## Bascule
Variable de build `VITE_LOHN_MINUTE_STRENG=an` (Vercel → Environment Variables → redéployer). Retour : supprimer la
variable (ou `aus`) et redéployer. Dans un banc : `lohnMinuteStrengSetzen(true|false)` (src/lib/lohn.js).

## Avant de basculer
Chercher dans les semaines ouvertes les Uhrzeit à minute > 59 (Diagnose ou export) : elles passeraient de N heures à 0.

## Bancs
src/__tests__/rev-lib-1111/uhrzeit-minute-unmoeglich.test.js (AN et AUS),
src/__tests__/mod-lib-1111/g1-g7-geld-und-zahlen.test.js (G5 AN et AUS).
