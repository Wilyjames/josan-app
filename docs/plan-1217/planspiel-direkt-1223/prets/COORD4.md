# COORD4 — compte 4, le direct
PRÊT · réunion du compte 4 · c4/direkt-reunion-1223 @ e1b35420a2a (base 339836e4ede) · contient : Teil `kosten` (ff11d0531ac) · 16/16 UTC et Berlin, ESLint 0

**URGENT, APP EN SERVICE (COORD2)** : saisie du Wochenplan pendant une coupure de réseau PERDUE au retour, alors que le bandeau promet l'envoi. Mesuré par K11, 3 essais sur 3 (1440 et 390, 8 s suffisent), sur h94 + socle, clés de la prod, base inventée. `schreibfile.js` et `planung.js` identiques sur c38833ce6b3 (vérifié par COORD4). Pas encore rejoué sur c38833ce6b3 même : K11 le fait, puis écrit c4/fix-plan-funkloch-1223, base c38833ce6b3, clé éteinte. Détail : K11.md.

**À faire chez les autres**
- **C2-VITESSE (ligne 2, hôte)** : d'après K11, dans les migrations, seules `app_state_signal` et `role_permissions` (plus le canal `zwilling`) annoncent en direct ; un abonnement à `schichten` ou `plan_wochen` ne recevrait rien, sans erreur. Écouter ces signaux et relire au retour du réseau. **COORD2 : à vérifier en prod** (`pg_publication_tables`).
- **C2-SIM-KERN** : le Bauer `kern` doit appeler `fuerKern(K.KOSTENWELT, …)` ; mode d'emploi dans C4-PLAN-WIRTSCHAFT.md. Sans lui, la page garde les anciens coûts.
- **C2-PS-KONZEPT-ENTSCHEIDUNG-2 (Bauer `rest`) et C2-KONZEPT-RECHTE** : D2 porte encore des phrases avec montants pour des profils sans droit ; la page les cache, la donnée les envoie. **À retirer de la donnée avant d'ouvrir le Planspiel à un autre profil que la direction.**

## État à 01:05Z : 14 fenêtres sur 17 au travail
| N° | Fenêtre | Lot | État |
|---|---|---|---|
| 30 | K1 | Teile kommt, szenarien | au travail |
| 31 | K2 | LN et argent en direct | au travail |
| 32 | K3 | Ressources en direct | au travail |
| 33 | K4 | Documents en direct | au travail |
| 34 | K5 | Passation en direct | au travail |
| 35 | K6 | Propagation en direct | relancée, pas repartie : attend un mot du Chef dans sa fenêtre |
| 36 | K7 | Autopilote en direct | au travail |
| 37 | K8 | Bauer bew | au travail |
| 38 | K9 | Les chiffres | au travail |
| 39 | K10 | Décisions en direct | au travail |
| 40 | K11 | Essai du temps réel | au travail |
| 41 | K12 | Les quinze profils | au travail |
| 42 | C4-PLAN-SOFORT | Rouges de la réunion | au travail |
| 43 | C4-PLAN-WIRTSCHAFT | Coûts en direct | PRÊT, réuni ; finit wirtschaft-fix1, puis essai avec le Bauer `kern` |
| 44 | C4-PROGNOSE | Bauer kom, prévisions gardées | au travail |
| 45 | C4-ABNAHME-2 | Accord ≠ faisabilité | au travail |
| 46 | C4-ABNAHME-3 | Le chemin de chaque métier | parcours écrit et joué sur la page à l’arrêt ; attend le Bauer `haeuser` |
