# Rapport de nuit — 14.12 → 15.12.2026 (REPRISE)

Lu en lecture seule en prod à ~05:45Z (06:45 Berlin). Fenêtre : depuis le 14.12 20:00Z. Aucun nom, aucun montant de paie.

## Ce qui a tourné seul cette nuit
- **Rappels de tâches** : 50 rappels envoyés à 23:00Z (00:00 Berlin).
- **Moteur du réseau** : 29 messages du moteur entre 22:00Z et 23:03Z.
- **Pointage** : 8 rappels « check-in » et 10 alertes « check-in manquant » ; 1 rappel de fin de journée.
- **Carburant** : 1 relance de ticket, 1 ticket vérifié, 2 tickets reçus (02:55Z), 1 ticket mis en file pour Lexoffice.
- **Argent (Lexoffice)** : 2 avertissements à 21:49Z. Ce sont des avertissements seulement.
- Total : 104 notifications, toutes envoyées par push. 101 ne sont encore ni lues ni confirmées.

## Ce qui n'est PAS parti seul
- `autopilot:geld_1214` est toujours **aus**.
- **Aucun envoi Lexoffice automatique** : 0 ticket envoyé cette nuit.
- Les autres domaines de l'autopilote (komm, plan, res, terrain, verw) sont « an », comme avant.

## Ce qui a été posé (REPRISE)
- **Train** reprise/train-1215 @d79d160223 en prod : machbarkeit, textes lisibles, AUTO-KOMM, AUTO-GELD, AUTO-TERRAIN.
  - Staging 04:04Z, prod 04:11Z, carte inchangée.
  - Clés allumées à 04:49Z : hotfix:machbarkeit_paar_1215, hotfix:lesbar_1215, hotfix:regler_messung_1215.
  - Le premier essai des clés s'est arrêté seul : le contrôle de paie était vide, sous la charge de la machine. Rien n'a été écrit. Le second essai est propre.
- **Paie : IDENTIQUE** avant et après chaque étape (prod md5 f967c8e8…, staging 988ef557…). 0 erreur aux contrôles +5.
- Aucune migration nouvelle.

## Ce qui attend un humain
- 101 notifications de la nuit non lues : surtout les rappels de tâches et les check-in manquants.
- Le ticket de carburant en file pour Lexoffice attend une validation : jamais d'envoi automatique.
- Maquette Planspiel V8 : https://claude.ai/artifact/X43PhYRtkUv6dDC381CnWn. La propriétaire doit valider le style.

## À surveiller
- En cours de test avant la pose : correction 15 (le repos d'une semaine à l'autre) et corrections 2, 3 et 4 (nuits, lits et stock), réunies sur une branche.
- Pas encore prêts : la lenteur (121000/121100), l'allègement Wochenplan/Lage/Guten Tag, le registre des chiffres (« Zahlen »), les corrections 7, 8, 9, 10, 12, 13 et 14.
- La machine est chargée : les tests attendent leur tour. Le disque a été plein une fois à 05:15Z ; nettoyé, rien de perdu.
