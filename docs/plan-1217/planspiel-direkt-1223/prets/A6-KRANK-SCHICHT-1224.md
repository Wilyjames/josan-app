# A6 · Krank et Schicht le même jour : une réponse, un seul salaire (24.12., 06:10Z)

`c4/h98-krank-gearbeitet-1224` @ **308c2b829d3** (remplace 15bc47c687c), réuni avec la production 73884fbbf7f. Clé **`lohn:krank_tag_antwort_1224`, éteinte**. Aucune migration. Relecture : Z4.

## Ce qui change (clé allumée)
Dans « Durchführung », la ligne de la personne demande « Krankmeldung und Schicht am selben Tag. Was stimmt? » :

| Réponse | Schicht | Krank ce jour-là |
|---|---|---|
| Hat gearbeitet | payée | non |
| Hat nicht gearbeitet | non | payé |
| Ist krank gegangen, Ist-Zeit freigegeben | heures faites | non |
| Ist krank gegangen, sans Ist-Zeit | comme sans réponse, et l'écran le dit | |
| aucune | comme aujourd'hui : l'alerte reste, le mois ne se clôt pas | |

## Le jour se juge en entier (deux défauts trouvés par Z4, corrigés)
- Deux Schichten le même jour, « Hat gearbeitet » puis « Ist krank gegangen » sans Ist-Zeit : Krank reste compté et l'alerte reste, jusqu'à l'Ist-Zeit. Avant : 270 € au lieu de 160 €, sans alerte.
- Décompte du Lohn-Manager à 0 minute : Krank reste payé. Avant : 0 €.
- Rejoué : les huit cas de Z4 ; 600 autres mois avec 431 décomptes au hasard, 1.634 cas, 0 faux ; deux Schichten à l'écran, texte et salaire d'accord ; après la réunion, 487 fichiers, 5.045 essais verts.

## Un choix à connaître
La Krankmeldung elle-même n'est **pas** raccourcie : seul ce jour ne compte plus. Sinon, une personne venue un seul jour perdrait ses jours malades suivants. La Verwaltung reçoit une cloche et décide si la Krankmeldung doit finir plus tôt. Les droits sont ceux du constat d'aujourd'hui.

## Preuve
- **600 mois inventés** (300 ordinaires, 300 difficiles), clés de production : sans réponse, clé éteinte contre allumée, **0 centime d'écart**.
- **Les cas seuls** : 1.653 Schichten pendant un Krank, réponses au hasard, comparées à une Krankmeldung coupée à la main ce jour-là : **0 écart**, mois suivant et compte AZK compris. L'alerte part seulement pour les jours répondus.
- **App montée** (Einsatzleiter 1440 et 360, Lohn), personne à 17 €/h : jour déclaré travaillé 2.312,00 € avec 4 Krank ; partie malade à 10:30, 2.176,00 € avec 3 Krank ; réponse retirée puis « Hat nicht gearbeitet », 4 Krank et une Schicht de moins. L'Antrag n'a pas bougé.
- Minimum de 8 heures : inchangé, aussi pour qui part malade.

## Corrigé en route, sans clé
« Alle offenen Schichten liegen in einem abgeschlossenen Monat » était faux quand il ne restait que des absents. Il dit maintenant la vraie raison.

## Essais
1.716 fichiers, 20.554 verts, 52 rouges : 2 à moi, corrigés ; 36 de `tafel-quellen-frische`, déjà rouges plus tôt (pas rejoués sur cette base) ; 14 rejoués, rouges aussi sur la base. Deux processus de test sont tombés en route. Pas joué : la grande série complète, les tests sur base de données de ce lot, un vrai téléphone.

## Pas compris dans ce lot
Constater « durchgeführt » depuis la Zeiterfassung ou par Josan ne pose pas la question : les deux restent payés, l'alerte reste et mène à la Durchführung.

# Z4 : règlement en groupe cliqué à l'écran : JUSTE
Profil Lohn, « Mein digitaler Zwilling », Lohn-Monat, « In Gruppen abrechnen » : 3 Schichten réglées en une fois, le jour de 2:45 reste à part, salaire identique (2.365,13 €).
