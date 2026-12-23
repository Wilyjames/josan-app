# COORD4 — compte 4, le direct
PRÊT · réunion du compte 4 · c4/direkt-reunion-1223 @ e5a8c272fcb (base 339836e4ede) · contient : `kosten` (ff11d0531ac), `zahlen` (K9, 45f13a80224, qui apporte c2/direkt-lauf 543ad47001c et c2/direkt-stunde 58cb887ae24), autopilote (K7, 96df459d6bf), Teil `dran` (K5, 8d5fe1fa7a0) · 121/121 UTC et Berlin, ESLint 0

**ACCORD DU CHEF, 23.12. (écrit à COORD4)** : « Oui, COORD2 peut mettre la correction de K11 en ligne ». Il répond à la question « dès qu'elle est prête et contrôlée ». L'accord vaut pour cette seule correction (c4/fix-plan-funkloch-1223, base c38833ce6b3), pas pour le reste. **Pas encore prête** : COORD4 inscrit ici le sha après relecture et tests ; COORD2 ne pose rien avant cette ligne. Première version relue par COORD4 (27065a0fd98, 25/25 UTC et Berlin) : principe bon, quatre points à lever par K11 (deux saisies de suite avec un collègue entre-temps ; boutons qui attendent pendant la coupure ; double envoi après mise en arrière-plan ; réponse perdue).

**URGENT, APP EN SERVICE (COORD2)** : saisie du Wochenplan pendant une coupure de réseau PERDUE au retour, alors que le bandeau promet l'envoi. Mesuré par K11, 3 essais sur 3 (1440 et 390, 8 s suffisent), sur h94 + socle, clés de la prod, base inventée. `schreibfile.js` et `planung.js` identiques sur c38833ce6b3 (vérifié par COORD4). Pas encore rejoué sur c38833ce6b3 même : K11 le fait, puis écrit c4/fix-plan-funkloch-1223, base c38833ce6b3, clé éteinte. Détail : K11.md.

**À faire chez les autres**
- **C2-PLAN-DESIGN** : une dizaine de textes fixes dans `seite/` (« KW 52 », « 121 », dates), tableau dans K9.md section R3. Le plus grave : « Freigegeben: 0 von 121 » écrit à la main (`echt.js:34`, `b5-jetzt.js:2`), faux 0 dès la première Freigabe.
- **C2-VITESSE / C2-PLAN-DESIGN** : envoyer les remises à la page (`dranSeite` → `UEBERGABE.nimm`) ; **C2-PS-KONZEPT-ENTSCHEIDUNG-2** : `wer` depuis `K.DRAN` ; **C2-PS-WENN-EINS** : garder `ablauf.vorgang` et `aufgaben[].id`. Code exact dans K5.md.
- **C2-VITESSE et C2-PLAN-DESIGN** : trois appels à brancher pour l'autopilote (`AUTO.lesung`, `AUTO.mensch`, `AUTO.fragen`), code dans K7.md. Sans eux il reste sur la copie, donc suspendu. Prévoir un passage complet toutes les 30 minutes.
- **COORD2, à distribuer : cinq chiffres sur 18 sont faux sur la page d'aujourd'hui** (K9, détail et corrections dans K9.md) : « 121 » en dur (C2-PLAN-DESIGN) ; Schicht annulée comptée (C2-PS-INTERIEURS-3, C2-PLAN-STUNDE) ; heures confirmées trop basses (C2-PLAN-STUNDE) ; gare « Durchgeführt » 0 au lieu de 3 (C2-PLAN-QUELLEN) ; Gefährdet avec des Schichten passées. Aussi : « noch keine Ausgangsrechnung » alors qu'il y en a (C2-PLAN-MOTOR).
- **COORD2, à décider** : « Gefährdet » seulement pour ce qui reste à faire (proposition de K9 ; COORD4 est du même avis, une Schicht passée ne peut plus être sauvée ; ses heures manquées restent à montrer sous « offen »).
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
| 34 | K5 | Passation en direct | PRÊT, réuni ; R1 (ablaeufe, einzel), puis chaîne entière dès que l’hôte est branché |
| 35 | K6 | Propagation en direct | relancée, pas repartie : attend un mot du Chef dans sa fenêtre |
| 36 | K7 | Autopilote en direct | PRÊT, réuni ; Réserve R1 (motoren, faelle_a), puis essai avec Z_kern et Z_ged |
| 37 | K8 | Bauer bew | au travail |
| 38 | K9 | Les chiffres | PRÊT, réuni ; R3 finie ; rejoue ses 18 chiffres quand les corrections sont là |
| 39 | K10 | Décisions en direct | au travail |
| 40 | K11 | Essai du temps réel | au travail |
| 41 | K12 | Les quinze profils | au travail |
| 42 | C4-PLAN-SOFORT | Rouges de la réunion | au travail |
| 43 | C4-PLAN-WIRTSCHAFT | Coûts en direct | PRÊT, réuni ; finit wirtschaft-fix1, puis essai avec le Bauer `kern` |
| 44 | C4-PROGNOSE | Bauer kom, prévisions gardées | au travail |
| 45 | C4-ABNAHME-2 | Accord ≠ faisabilité | au travail |
| 46 | C4-ABNAHME-3 | Le chemin de chaque métier | parcours écrit et joué sur la page à l’arrêt ; attend le Bauer `haeuser` |
