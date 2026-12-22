# Preuves C2-PS-INNEN-W1 (audit du Chef, AU-4.2a, AU-4.2b, AU-4.2i, et le Sakra)

- **Version** : `c2/planspiel-innen-w1-1222` @ 2262c49912d (contient h94 50f7da4be46 et le socle 6494241ec98).
- **Clés** : celles de la production de 08:16Z, plus `planspiel:innen_modell_1222` et `planspiel:innen_projekte_1218`.
- **Rôle** : Geschäftsführung. **Largeurs** : 1440 (souris) et 390 (doigt).
- **Données** : app montée du banc, semaine KW 52 inventée. Jamais la vraie base.
- **Captures** : `captures-innen-1222/parcours-w1/<parcours>-<largeur>-<étape>.jpg` (haus, karte, mehr, ersatz, app).
- Chaque parcours : toucher le lieu dans la ville, l'objet, son geste, puis revenir par « Zurück ».

| Parcours | Départ | Attendu | Obtenu à 1440 et 390 | Verdict |
|---|---|---|---|---|
| **AU-4.2a Wochenplan** (gare 2) | Beispielhausen Bf, 22.12.2026, une personne absente | Chercher un remplaçant depuis la Schicht, voir réponses et points restants | « Ersatz suchen » : 12 personnes possibles après clarification, avec le motif ; réponses reçues ; rien d'autre d'ouvert ; « Ersatz einteilen » ouvre le Kasten de la Baustelle ; retour à la même Schicht | vert |
| **AU-4.2b Baustelle** | Probeheim Strecke, LV à 1080 sur 1260 Std. | Auftrag, LV, prévu, constaté | Objet « Auftrag » dans Bedarf : position presque épuisée, 4 Schichten (90 Std.), 22,5 Std. constatées ; « Projekt ansehen » ouvre Projekte ; retour | vert |
| **AU-4.2b Projekte** (gare 1) | Projekt Übung Zwei, 2100 Std. prévues pour 1800 | Écart, poste manquant localisé, Nachtrag, alertes regroupées | 300 Std. au-dessus du contrat ; poste manquant le 25.12.2026 à Testdorf BÜ ; alertes LV en une ligne ; « Nachtrag für Mehrstunden erfassen » ouvre Projekte ; retour | vert, limite 1 |
| **AU-4.2i Berichte et LN** (gare 5) | Un LN de KW 51 refusé, « Unterschrift fehlt » | Le refus rouvre le dossier et dit la correction | Dossier arrêté dans « Korrektur », motif visible, « Erwartet: ein korrigierter Nachweis » ; « Korrektur nachfassen » ouvre LN, KW 51 ; retour | vert, limite 2 |
| **Sakra** (signalement d'ABNAHME) | Trois questions perdues, semaine « nicht gelesen », LN des semaines passées absents | Tout retrouvé | Les trois questions dans « Alle bisherigen Angaben », KW 52, « 14 Tage aus früheren Wochen » ; « Sakra einteilen » ouvre le Kasten ; retour | vert |

## Défauts trouvés par l'essai, corrigés
1. Au doigt et à la souris, un petit signe se dépliait et sautait juste avant le clic : la porte ou l'objet voisin s'ouvrait.
2. La fiche courte du téléphone (socle) cachait ce que l'Autopilot (h94) y montre : visible seulement une fois les deux réunis.
3. Le bouton de retour disait toujours « Einsatzleitung » : il nomme le bâtiment d'où l'on vient.
4. Une porte couvrait le numéro d'une pièce à 390.
5. « Danach noch offen » citait l'absence que le remplaçant règle.

## Limites
1. Projekte n'a pas d'adresse par projet : le geste ouvre la liste, pas le projet choisi.
2. Les parcours s'arrêtent au vrai écran. L'affectation, la confirmation, le Nachtrag et l'acceptation ou le refus d'un LN **n'ont pas été enregistrés** : les états viennent de la semaine inventée.
3. Un seul rôle essayé. Pas essayé sur la vraie base.
4. Le Projektmanager dit « Nichts ist blockiert » quand Projekte dit « 300 Std. mehr als im Vertrag » (DEFAUTS-H94, AU-4.2b) : pas corrigé ici, le bâtiment est à W3.

## Tests
- Planspiel et zwillingRegler sur bbc42b778a0, avant la dernière correction : 14 rouges en UTC, 15 à Berlin. 13 sont aussi sur h94 e501a72ff2c seule ; l'Autopilot à 390 venait de la fusion et est corrigé ; `innen-antraege-lesen-1220` rouge une fois à Berlin, vert ensuite.
- Après la dernière correction (f212e98e498) : intérieurs et Autopilot 1463 sur 1463 en UTC et à Berlin ; la suite entière n'a pas été relancée.
- Scènes et tous les lieux dans Chromium : verts. Vraie app : 52 sur 52, clé AUS comprise (sur c8fedf9ffd4, avant le seul déplacement du LN refusé vers « Korrektur »).

## AU-2.9 : les questions d'avant
Essayé à 1440 et 390 sur dix lieux (gares 1 à 5, LN-Management, Mitarbeiter, « Der Mitarbeiter », Sakra, une Baustelle) : « Was ist das? », « Was passiert hier? » et « Was wäre, wenn? » s'ouvrent depuis « Alle bisherigen Angaben ». Une Baustelle n'a jamais eu d'onglet « Was wäre, wenn? » : pas de bouton.
