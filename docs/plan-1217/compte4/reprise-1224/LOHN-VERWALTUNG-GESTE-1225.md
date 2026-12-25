# Lohn et Verwaltung · la suite réelle avant chaque geste (concept 1, n° 1)

A6, 25.12.2026. Branche c4/a6-suite-1225 (32e50189a2c, zug47 dedans), clé `zwilling:folgen_vor_geste_1224`. Clé éteinte : l'écran d'hier.
« JOUÉ » = appuyé sur le banc (monde inventé, clés de production), la ligne vue à 1440 et à 390, profils Lohn et Verwaltung. La fenêtre a été refermée sans écrire, sauf « relu ».
« relu » = enregistré, puis le lohn recalculé et comparé au chiffre annoncé.
Rien n'est en production. Aucune ligne n'est donc FINIE au sens du Chef.

| Écran | Geste | Ce que Wily dit avant | Bouton de la solution | État |
|---|---|---|---|---|
| Lohn-Monat | Lohn freigeben | combien sont libres après, combien manquent pour DATEV | non, rien à régler | JOUÉ |
| Lohn-Monat | Freigabe zurücknehmen | ce qui redevient ouvert | non | JOUÉ sur une tête plus ancienne, pas rejoué après le train 47 |
| Lohn-Monat | DATEV-Datei | qui manque dans le fichier | Freigeben | JOUÉ |
| Lohn-Monat | Monat schließen | qui n'est pas encore libre, et qu'il faudra rouvrir | Freigeben | JOUÉ |
| Lohn-Monat | Urlaub kürzen | jours avant et après ; plus que le droit ; droit pas saisi | non | JOUÉ |
| Lohnfragen klären | Entscheiden | si c'est le dernier cas ouvert du mois | non | JOUÉ |
| Lohnabzüge | Vorschuss, Teilbetrag | ce que la personne reçoit après ; ce qui manque | « Nur X € abziehen » quand ça ne suffit pas | JOUÉ |
| Lohnabzüge | Kraftstoff, Fuhrpark, Pfändung | ce que la personne reçoit après | non, sauf l'attente conseillée | JOUÉ |
| Lohnabzüge | Zu viel abgezogen, zurückzahlen | ce qu'elle reçoit après, dans le mois où l'argent part | non | JOUÉ |
| Lohnabzüge | Abzug ablehnen | phrase fixe : rien n'est retenu, la firme garde le montant | non | texte seul |
| Lohnkonditionen | Pausen | qui gagne moins ou plus, le total, par mois | non : relire puis libérer de nouveau | JOUÉ, relu à 1440 (700 € annoncés, 700 € réels) |
| Lohnkonditionen | Zuschläge, Zuschlagssatz, VMA-Regel, Feiertage, Absenzen, Rundung, nur Bestätigtes | combien de Löhne changent et de combien | non | JOUÉ, sauf Rundung : EXISTE, pas appuyé |
| Lohnkonditionen | Stundensatz ab Datum | ancien et nouveau Lohn de la personne | non | JOUÉ à 1440 seulement |
| Arbeitszeitkonto | Einstellung | combien de Löhne changent et de combien | non | JOUÉ, relu à 1440 (7.176 € annoncés et réels) |
| Stundennachweis | AZK-Korrektur | le compte après ; s'il passe sous zéro | « X Stunden abziehen » s'il reste un solde | JOUÉ, bouton pas appuyé |
| Büropersonal | Tag erfassen, löschen | heures du mois après | non | JOUÉ |
| Büropersonal | Kondition | nouveau fixe ou nouvelles heures, et si le Lohn change | non | JOUÉ pour les heures ; le fixe seulement testé |
| Büropersonal | Monat schließen | heures et personnes figées | non | JOUÉ |
| Anträge | Vorschuss genehmigen | quand et combien sera retenu | non | JOUÉ |
| Dokumente | Dokument löschen, unklar, ungültig | Schichten bloquées, la première nommée | Anfordern | JOUÉ ; Anfordern et Rückgängig appuyés |
| Dokumente | geprüft | Schichten de nouveau permises | le geste lui-même | JOUÉ |
| Dokumente | Dokumenttyp Pflicht, löschen | qui n'a pas le document, qui est bloqué | Anfordern | JOUÉ pour Pflicht ; löschen EXISTE |
| Dokumente | Plansperre je Funktion | qui est bloqué, quelles Schichten de cette fonction | Anfordern | JOUÉ |
| Funktionen | Funktion wegnehmen | Schichten prévues avec cette fonction | Funktion behalten | JOUÉ |
| Schulungen | eintragen, löschen | Schichten dans cette période | « Auf Mo … legen », le prochain jour libre | JOUÉ, bouton appuyé ; löschen EXISTE |
| Urlaub (compte) | Anspruch, Genommen | le reste après | non | JOUÉ |
| PSA | geliefert | stock après | non | JOUÉ |
| Kosten | Position löschen | ce qui manque dans le mois | non | JOUÉ |
| Lohn-Monat | Monat wieder öffnen | texte d'hier | non | MANQUE la suite calculée |
| Lohn | PDF, Excel, CSV | rien : aucune donnée ne change | non | rien à dire |

## Réparé en route
- Après l'enregistrement de Zuschläge, l'app disait « NICHT gespeichert » alors que c'était enregistré. Le contrôle lisait la mauvaise place.
- Pour un mois à venir, la ligne disait « keinen Lohn ». Elle dit maintenant « noch nicht verdient ».
- Plansperre : la ligne parlait de Schichten d'autres fonctions et disait « die Planung bleibt » alors que quelqu'un était bloqué.

## Ce qui manque
1. La pose, la clé et la relecture en production.
2. La même phrase dans la ville ouverte directement : pas faite pour Lohn et Verwaltung.
3. « Monat wieder öffnen » : la suite calculée. Les gestes notés EXISTE : à appuyer. Stundensatz à 390.
4. Les autres profils (Geschäftsführung, Administrator) : pas joués.
5. La pièce `ZwillingHier` de SMART-2 n'est pas encore posée sur ces écrans.

Images : `prets/a6-gesten-1225`.
