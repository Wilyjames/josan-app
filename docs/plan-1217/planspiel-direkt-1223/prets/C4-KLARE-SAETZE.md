# C4 · Klare Sätze im Verlauf (ordre du Chef, 23.12., 18:42)

App : `c4/klare-saetze-1223` @ fd94840fa0d (base `reprise/c2-h98-1223` @ d585120c16f). Page : `C4-KLARE-SAETZE.patch`, à appliquer à la racine du dépôt. Il s'applique au dossier `seite/` d'aujourd'hui ET à l'état d83d778d993 (page de h98b). **App et page se posent ensemble.** Aucune clé, aucune migration, aucune écriture.

## Points 1 et 2 : livrés
- Cas exact du Chef (deux personnes remplacées, chaque retrait écrit deux fois, 6 lignes de journal) : deux remplacements, zéro « Einträge », zéro code.
  - titre et bulle : « 2 Personen getauscht: Beispielhausen Bf, Do 24.12. »
  - dessous, une ligne par paire : « Linus Tannreich für Enno Sandmark (Sicherungsposten) »
  - phrase : « Geändert von …, Di 22.12. um 17:54 Uhr. Die Zusage von … gilt nicht mehr, … hat zugesagt. » (état d'aujourd'hui, même juge que toute l'app)
- Phrase du jour : « 5 Personen getauscht, 1 Person aus Schichten genommen, 1 neu eingeteilt », et une ligne par événement.
- Retrait seul : « Der Platz ist offen » seulement si personne n'est venu après ; sinon « neu besetzt mit … ». Semaine remplacée depuis : rien n'est affirmé.
- Plusieurs jours, même personne, même minute : une ligne, et chaque Schicht concernée la retrouve.
- « Eine Person wurde … entfernt » (cause d'une place vide) ne vient plus d'un simple remplacement.

## Où c'est
App : `direkt/klareSaetze.js` (neuf, pur), `teile/verlauf.js`, `teile/faelle_werkzeug.js`, `teile/faelle_a.js`, `teile/faktdaten.js`, `form/rest.js`.
Page : `echt.js`, `klar.js`, `ueberblick.js`, `faden.js`, `stil-w0-klar.css`, `teile/b4-meldung.js`, `teile/b5-jetzt.js`, `teile/b8-verlauf.js`.

## Vérifié
- `klare-saetze-1223.test.js` : 10 tests ; tout `src/modules/planspielFassung` : 1241 verts, 0 rouge.
- App montée, monde inventé, page bâtie avec le patch (moteur identique à celui de h98, 3649cf16), 360 × 780 et 1440 × 900 : bulle, titre, phrase, petit Verlauf, Verlauf du jour (`bilder-C4-KLARE-SAETZE/`).

## À savoir
Le Verlauf dit « Sicherungsaufsicht » (mot de l'ordre) ; ailleurs la page dit encore « Sakra » pour la même fonction (150). Je n'ai pas changé les autres endroits.
