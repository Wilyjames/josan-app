# Lohn et Verwaltung · la suite réelle avant chaque geste (concept 1, n° 1)

A6, 25.12.2026. Branche c4/a6-suite-1225 (32e50189a2c, dans zug49), puis c4/a6-wily-1225 (cb734d7f795, zug51 du 25.12. dedans), clé `zwilling:folgen_vor_geste_1224`. Clé éteinte : l'écran d'hier.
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
| Dokumente, « Wer ist nicht planbar » | papier présent, pas contrôlé | qu'il attend seulement un contrôle (avant : l'app proposait de le redemander) | « Ist geprüft », avec Rückgängig (pièce ZwillingHier) | JOUÉ, bouton et Rückgängig appuyés : 1440 Geschäftsführung, 390 Verwaltung |
| Dokumente | geprüft | Schichten de nouveau permises | le geste lui-même | JOUÉ |
| Dokumente | Dokumenttyp Pflicht, löschen | qui n'a pas le document, qui est bloqué | Anfordern | JOUÉ pour Pflicht ; löschen EXISTE |
| Dokumente | Plansperre je Funktion | qui est bloqué, quelles Schichten de cette fonction | Anfordern | JOUÉ |
| Funktionen | Funktion wegnehmen | Schichten prévues avec cette fonction | Funktion behalten | JOUÉ |
| Schulungen | eintragen, löschen | Schichten dans cette période | « Auf Mo … legen », le prochain jour libre | JOUÉ, bouton appuyé ; löschen EXISTE |
| Urlaub (compte) | Anspruch, Genommen | le reste après | non | JOUÉ |
| PSA | geliefert | stock après | non | JOUÉ |
| Kosten | Position löschen | ce qui manque dans le mois | non | JOUÉ |
| Lohn-Monat | Monat wieder öffnen | si quelque chose a changé depuis la clôture, le montant versé, qui sera corrigé (ce mois ou le suivant) | non | JOUÉ jusqu'au bout (clôturé puis rouvert), 1440 et 390, Lohn, Geschäftsführung, Administrator |
| Lohn | PDF, Excel, CSV | rien : aucune donnée ne change | non | rien à dire |

## Réparé en route
- Après l'enregistrement de Zuschläge, l'app disait « NICHT gespeichert » alors que c'était enregistré. Le contrôle lisait la mauvaise place.
- Pour un mois à venir, la ligne disait « keinen Lohn ». Elle dit maintenant « noch nicht verdient ».
- Plansperre : la ligne parlait de Schichten d'autres fonctions et disait « die Planung bleibt » alors que quelqu'un était bloqué.

- Monat wieder öffnen à 390 : le champ du motif montrait une lettre par ligne. Il a toute la largeur ; la même règle vaut pour Abzüge, Büro et Anträge (vu à l'écran seulement sur « wieder öffnen »).
- Lohn (automatisch) s'ouvrait sur 27 lignes jaunes « Urlaub an Arbeitstagen ». Une ligne par personne, les jours sur un appui.

## Wily, Verwaltung : les 9 phrases de A-COTE-187
Rejouées dans l'app (banc, sans IA, profil Verwaltung, 1440) sur c4/a6-wily-1225. Ce sont des phrases déjà lues : ce n'est pas une nouvelle mesure.
- GEFAHR réparée à la cause : « Schreib … für Joris » n'est plus jamais un message à Joris, dans aucun profil du bureau. Wily écrit l'attestation à copier.
- Justes : attestation, modèle, rappel de Bruno, retour et certificat de Sverre, congé et reste de Cleo, maladie décembre et novembre.
- Lit à la Pension Probe : la carte est juste, elle demande la date de fin. L'adresse part seulement quand la personne a un lit.
- Prolonger la maladie de Cleo : la Verwaltung n'en a pas le droit, Wily le transmet à l'Einsatzleitung.
- Notfallkontakt : la personne l'écrit elle-même ; Wily le dit et propose de le lui demander.

## Ce qui manque
1. La pose, la clé et la relecture en production.
2. La ville ouverte directement. Corrigé le 26.12. : PSA et Kosten y sont déjà, avec leur bouton ; je n'avais regardé que le bâtiment Verwaltung. Joué sur le code du 57 (ee99bffd06b) avec ma branche :
   - Lohn : le même cas et la même solution. Bouton pas appuyé dans la ville.
   - PSA, bâtiment Materialwirtschaft : « Bestellung eintragen », écrit 1 commande, « Rückgängig » l'enlève (chefin ; retour lu à 390 seulement).
   - Kosten, bâtiment Statistiker : « Alle 11 Vorschläge annehmen » écrit 11 décisions, « Rückgängig » les enlève (chefin, 1440). Pas atteint à 390. La Verwaltung a « Aufgabe an die Statistik » (vu, pas appuyé).
   - À faire côté page (LOTS-VILLE) : montrer PSA aussi dans le bâtiment Verwaltung ; les nombres du Statistiker comptent les cartes (« 4 », « 6 », « 5 Kostenposten ») et non les 11 Kosten.
3. Les gestes notés EXISTE : à appuyer. Stundensatz à 390 : fait.
4. Autres profils : Geschäftsführung jouée à 1440 seulement, Administrator à 390 seulement. Pas atteints chez eux : clôture du Büro (cas ouverts), Schulungen. Les lignes vues sont les mêmes que pour Lohn et Verwaltung.
5. La pièce `ZwillingHier` est posée aussi dans Lohn (Stundensatz qui manque), PSA (stock sous le minimum) et Kosten (dépense sans chantier). Branche `c4/a6-hier-1225`, `bbd0056b39f`, sur le stand 56. Joué dans l'app sur ce stand, à 390 et 1440, chaque fois avec « Rückgängig » : Lohn (lohn, chefin, master), PSA (verwaltung, chefin, master), Kosten (verwaltung : Aufgabe an die Statistik ; chefin et master : Vorschlag annehmen). Schulungen : rien posé, l'écran n'a pas d'avertissement sans solution.
6. Après « Rückgängig », le papier est marqué « unklar » et non « pas encore contrôlé » : la porte ne sait pas remettre l'ancien état. La personne reste bloquée, comme avant.

Images : `prets/a6-gesten-1225`.
