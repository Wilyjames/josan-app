# C4 · Klare Sätze im Verlauf (ordre du Chef, 23.12., 18:42)

> **Stand vom 23.12., nach ABNAHME-2 : dieser Absatz gilt vor dem Rest.**
> App : `c4/klare-saetze-h97b-1223` @ **eea138c074e** (base 1333b21de7e = h97b 3e990376b56 + point 3). Page : `C4-KLARE-SAETZE.patch`, refait. App et page se posent ensemble. Aucune clé, aucune migration.
> 1. **Fausse Baustelle : réparé.** Une ligne ne prend plus jamais la Baustelle, le jour ou la personne d'une autre ligne. Sans Baustelle : « Planung abgegeben: Baustelle steht nicht im Verlauf, KW 52 ». L'app écrit maintenant la Baustelle à « abgegeben » et à la ligne supprimée : les prochaines lignes la diront.
> 2. **Paie : réparé.** « Angaben für den Lohn » avec le nom seulement pour qui a `lohn.betraege_lesen`. Les autres : « Daten einer Person geändert: der Inhalt bleibt geschlossen », sans nom, sans sujet, sans numéro de personne.
> 3. « 25.12.. » : un seul point. Un seul deux-points par sorte (« Antrag genehmigt: … »). La fonction s'écrit maintenant aussi quand l'app retire une personne ; dans une ancienne ligne sans fonction, rien n'est inventé.
> 4. Page : qui l'a fait est dans la liste du jour et dans la bulle (« von … ») ; « 5 Sachen warten in deinem Haus » à la place de « Einträge ».
> 5. Vorschlag für die Bewertung : pour qui, pourquoi, où, quand et ce qu'il change, seulement avec l'écran Bewertung ; les autres lisent seulement qu'il y en a un. Il ne se cache plus sous « Technik der App ».
> 6. L'app écrit la chose là où la ligne n'avait qu'un numéro : Fahrgemeinschaft, Unterkunft, Statistik, Abweichungen, Dossiers, PSA, Schwarzes Brett. Seulement si le même domaine la nomme déjà.
>
> Bancs, rouges avant, verts après : `klare-saetze-schreiben-1223.test.js`, « ABNAHME-2 » (deux Baustellen dans la même semaine). App montée, monde inventé : Geschäftsführung, Einsatzleiter, Statistiker, Fuhrpark, Lohn, 1440 et 360.
> **Limite du rang : réglée (8f4bc6d3b60, commit à part).** Une ligne qui n'a que le rang de la Baustelle garde le nom seulement si aucune Baustelle de cette semaine n’a été insérée au milieu, supprimée ou déplacée après elle (à la fin : le nom reste), si la semaine n'a pas été remplacée, et si le profil lit le Verlauf du plan. Sinon : « Baustelle steht nicht im Verlauf ». Banc `klare-saetze-rang-1223.test.js` (11 rouges avant, 14 verts). Au banc, 19 sortes sur 756 n'ont que le rang ; la production (fd94840fa0d) a encore cette limite.
> **Mots de machine : réglés (e4c588a549c, liste de S5).** Le travail du serveur (registres, index, nettoyages) sort du Verlauf de la ville ; l'écran Verlauf de l'app garde tout ; dix codes sans mot allemand en ont un.
> **Tête à prendre : `c4/klare-saetze-h97b-1223` @ 0a140bc6686.** Le patch de la page ne change pas.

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
- Anträge et Lohn : « der Inhalt bleibt geschlossen » ; une Meldung reste « eine Meldung ».
- Dehors : `dokumentregister_saat`, `client_fehler`. Le journal de l'app garde tout.
- Le nom vient de la ligne , puis des magasins que la personne lit déjà (`teile/verlaufSachen.js`, lecture seule). Rien nulle part : « Genaueres steht nicht im Verlauf ».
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
