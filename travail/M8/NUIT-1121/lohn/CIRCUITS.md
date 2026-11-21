# M8.lohn — tableau des lots (nuit 21.11)

| module | circuit | état |
|---|---|---|
| Lohn-Monat (App.jsx, ZuschlagConfig) | contraste des dates « Zuschläge & Feiertage » | défaut → lot m8/nuit-css-lohn-feiertage-1121 @c3bf6de0f8 RENDU |
| Zeitbefund | cloche « bitte qualifizieren » jamais retirée | défaut → lot m8/nuit-zeitbefund-qualifiziert-glocke-1121 @21f28acdf6 RENDU (clé AUS) |
| Zeit / check-in (dispoteam/komm, Postfach › Aktionen) | correction à quatre yeux → cloche au travailleur | défaut → lot m8/nuit-checkin-korrektur-glocke-1121 @47c5f81b95 RENDU (clé AUS ; texte figé par M3, egv8) |
| Lohnabrechnung (App.jsx LohnView ; ma-profil) | B : cloche d'un bulletin supprimé ; A : pastille « neu » | défaut → lot m8/nuit-lohnabrechnung-neu-1121 @8c8661879a RENDU (2 clés AUS) |

## Hors lot, signalé (aucun code)
- Zeitbefund `melden` : le compte Mitarbeiter du Sakra ne lit que SES lignes de `state:anwesen` (mesuré au PGlite). Le motif reconduit (`vorherGrund`) et la garde « Sakra hebt Qualifizierung nicht auf » lisent cette même case → à vérifier côté M3 (transmis par F3).
- Même famille que « bitte qualifizieren » : `ist-abweichung:<case>` n'est retirée par personne quand l'Ist est validé.
- `checkin_korrigiert` n'est pas dans la liste de push de la fonction `notify` (pas de deploy) : cloche dans l'app seulement.

## PÉRIMÈTRE CLOS — 4 lots rendus, aucun module « pas encore lu ».
