# C4 · Klare Sätze im Verlauf (ordre du Chef, 23.12., 18:42)

App : `c4/klare-saetze-1223` @ ea6666d214f (points 1, 2 et 3 ; points 1 et 2 seuls : fd94840fa0d avec le patch du commit 569dc338f38) (base `reprise/c2-h98-1223` @ d585120c16f). Page : `C4-KLARE-SAETZE.patch`, à appliquer à la racine du dépôt. Il s'applique au dossier `seite/` d'aujourd'hui ET à l'état d83d778d993 (page de h98b). **App et page se posent ensemble.** Aucune clé, aucune migration, aucune écriture.

## Points 1 et 2 : livrés
- Cas exact du Chef (deux personnes remplacées, chaque retrait écrit deux fois, 6 lignes de journal) : deux remplacements, zéro « Einträge », zéro code.
  - titre et bulle : « 2 Personen getauscht: Beispielhausen Bf, Do 24.12. »
  - dessous, une ligne par paire : « Linus Tannreich für Enno Sandmark (Sicherungsposten) »
  - phrase : « Geändert von …, Di 22.12. um 17:54 Uhr. Die Zusage von … gilt nicht mehr, … hat zugesagt. » (état d'aujourd'hui, même juge que toute l'app)
- Phrase du jour : « 5 Personen getauscht, 1 Person aus Schichten genommen, 1 neu eingeteilt », et une ligne par événement.
- Retrait seul : « Der Platz ist offen » seulement si personne n'est venu après ; sinon « neu besetzt mit … ». Semaine remplacée depuis : rien n'est affirmé.
- Plusieurs jours, même personne, même minute : une ligne, et chaque Schicht concernée la retrouve.
- « Eine Person wurde … entfernt » (cause d'une place vide) ne vient plus d'un simple remplacement.

## Point 3 : livré
- « Tankanfrage angenommen: {Person}, Fahrt nach {Baustelle}, Mi 23.12. », « An den Tankbeleg erinnert: … », « Tankbeleg geprüft: …, der Betrag wurde berichtigt / der Beleg stimmt », sans montant.
- « Daten einer Person geändert: Telefonnummer » : le champ seul, jamais la valeur ni la personne ; un champ de paie : « Angaben für den Lohn ».
- « Neue Aufgabe: „…“ » ; une Aufgabe qui parle d'une demande ou d'une paie : « eine Aufgabe aus einem geschlossenen Bereich ».
- « Ablauf gestartet: … », « Schritt erledigt: …, Schritt „Ersatz in der Schicht einsetzen“ » ; « Artikel geändert: {Artikel}, Bestand ».
- « {wer} plant jetzt {Baustelle}, KW 52 » ; « {Baustelle}, KW 52: Planung abgegeben » ; « {Person} hat zugesagt: … ».
- « Notation: ein Vorschlag » ; Anträge et Lohn : « der Inhalt bleibt geschlossen » ; une Meldung reste « eine Meldung ».
- Dehors : `dokumentregister_saat`, `client_fehler`. Le journal de l'app garde tout.
- Le nom vient de la ligne, puis d'une autre ligne du même numéro, puis des magasins que la personne lit déjà (`teile/verlaufSachen.js`, lecture seule). Rien nulle part : « Genaueres steht nicht im Verlauf ».
- Page : « Ereignisse » au lieu de « Einträge » dans les nombres ; une Zusage écrite pour quelqu'un porte le nom de la personne, pas celui de qui l'a saisie ; les jours sans l'année.

Banc : `klare-saetze-sorten-1223.test.js`, toutes les sortes relevées dans le code (plus de 800, donc les 134 vues en production si elles viennent de ce code), avec leurs champs et vides : 0 phrase sans objet, 0 code, 0 « N Einträge », 0 motif, montant, valeur ou nom de fichier.

**Limite, dite clairement** : je n'ai pas lu la production. Avec des champs inventés, environ 300 des 800 sortes finissent encore par « Genaueres steht nicht im Verlauf », parce que l'app n'y écrit pas de nom (ex. `passwort_zurueckgesetzt` si le compte n'a pas de nom lisible). Après la pose, `unklar.mjs` dira combien de vraies lignes cela fait.

## Où c'est
App : `direkt/klareSaetze.js` (neuf, pur), `teile/verlauf.js`, `teile/faelle_werkzeug.js`, `teile/faelle_a.js`, `teile/faktdaten.js`, `form/rest.js`.
Page : `echt.js`, `klar.js`, `ueberblick.js`, `faden.js`, `stil-w0-klar.css`, `teile/b4-meldung.js`, `teile/b5-jetzt.js`, `teile/b8-verlauf.js`.

## Vérifié
- `src/modules/planspielFassung` + `src/modules/verlauf` : 1483 verts, 0 rouge. 20 000 lignes de journal : 0,26 s.
- Profils einsatzleiter, kraftstoff, verwaltung (point 3) : chacun ne voit que ce que le serveur lui donne ; einsatzleiter : même liste « nicht sichtbar » avant et après.
- Pas lancé : la grande série complète.
- App montée, monde inventé, page bâtie avec le patch (moteur identique à celui de h98, 3649cf16), 360 × 780 et 1440 × 900 : bulle, titre, phrase, petit Verlauf, Verlauf du jour (`bilder-C4-KLARE-SAETZE/`).

## À savoir
Le Verlauf dit « Sicherungsaufsicht » (mot de l'ordre) ; ailleurs la page dit encore « Sakra » pour la même fonction (150). Je n'ai pas changé les autres endroits.
