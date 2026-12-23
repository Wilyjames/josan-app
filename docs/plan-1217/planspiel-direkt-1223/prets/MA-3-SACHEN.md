# MA-3 · Meine Sachen : fiche du lot 1

**État : PRÊT À RELIRE, pas FINI.** Branche `c4/ma-sachen-1223` @ 05e0694e241, base 630a1ddafe2 (h96e). RECETTE pas passée.
Tableau : `inventaire/MA-3-SACHEN.md` (16 FAIT, 19 MANQUE). Image avant/après : `docs/plan-1217/compte4/captures/ma-sachen-1223/lot1-avant-apres-360.jpg`.
Aucune clé, aucune migration, aucun droit changé. Paie : rien de calculé, rien de modifié.

## Trouvés et corrigés (17)
1. « Meine Meldungen » : la date d'une Panne manquait.
2. « Speichern » sans changement ne répondait rien (quatre cartes du Profil).
3. Push refusé : la cause est dite, et quoi faire.
4. Unterkunft : des mots à la place des images.
5. Le bouton « Ersteinrichtung ansehen » ouvrait l'explication de la page : il s'appelle « Diese Seite erklären ».
6. Explication de six écrans : de vraies phrases.
7. Urlaub et Krank : le message rouge part quand la date est corrigée.
8. Après un Vorschuss ou un Tausch, « Noch keine Anträge. » : les deux sont dans la liste.
9. Tausch : la Schicht, le collègue et le jour de la demande sont dits.
10. « Choose File » : bouton allemand.
11. Suche : Urlaub, Tank, Lohn, Passwort … se trouvent.
12. « Meine Dokumente » : une lecture tombée se dit.
13. La cloche « deine Zusage fehlt » se ferme quand on a répondu.
14. Tank : « Betrag korrigieren » se distingue de « Anfrage korrigieren ».
15. Tank : « Grund » n'est plus dit facultatif deux fois.
16. Fahrgemeinschaft : la phrase n'annonce plus un bouton qui n'existe pas.
17. Une Krankmeldung retirée ne demande plus d'AU.

## Remis à d'autres
- **A5** : retirer son « Ich komme » donne un 403 en console. Le téléphone essaie d'effacer la cloche du conducteur, ce que le serveur refuse.
- **MA-2** : le 403 `bautagebuch_liste`, déjà corrigé chez lui.
- **CSS-TELEFON** : date double dans « Schaden », libellés Tank collés, colonne étroite de « Mein Fahrzeug », boutons Tank qui se touchent, micro peu visible.

## Tests
- Banc : `ma-profil/__tests__/ma-sachen-1223.test.jsx`, `antraege/__tests__/ma3-tausch-glocke-1223.test.js`. Rouges sur la base (12, puis 2), verts après. Les tests de la Fahrgemeinschaft et de l'AU retirée n'ont pas été passés sur la base.
- 1 220 fichiers de tests qui citent les fichiers touchés, joués en UTC pendant le travail ; pas rejoués en bloc sur la tête finale. Rouges venus de mes lignes : tous réglés, puis rejoués verts.
- Déjà rouges sur la base : `b6bis-wa-leser-garde`, `n301`, `praefixliste`. Pas jouables ici, navigateur ou construction manquants : `css-start-schirme-1222`, `f2-zur-anfrage`, deux `p057`. De même `feinschliff-portee-1219-chromium`. `tank-notfall-ghost-chromium`, rouge sous charge, est vert rejoué seul.
- Tests changés, avec la raison écrite dedans : `t2a-e3-antragmodal`, `b9-startpunkt`, `audit-schirm-rendu`, `ma2-profil-ersteinrichtung`, `dossier-warum-1219`. Lignes d'App.jsx et du Profil nommées mot pour mot dans `_komplemente.js` (`MA3_APP`, `MA3_PROFIL`). App.jsx garde son nombre de lignes.

## Pas essayé
La suite entière ; la réunion avec MA-1, MA-2, MA-TELEFON ; un vrai téléphone ; la vraie base ; le démarrage à froid ; les gestes à 1024 et 1440 ; signature de la Rückgabe ; Beleg Tank après paiement ; voix du chat ; « Nicht stören » ; installation de l'app ; lectures lentes.
**À la réunion :** ProfilMaquette.jsx est aussi changé par MA-2 et MA-TELEFON ; TankMa.jsx, MaSonstigeAntraege.jsx et App.jsx par MA-TELEFON.

## Deux décisions pour COORD4
- Menu : « Tutorial » et « Diese Seite erklären » font la même chose. Garder les deux ?
- L'app du Mitarbeiter n'a pas de choix de langue ni d'entrée « App installieren » dans le menu. Voulu ?

**Retour :** revenir au commit d'avant.

## Lot 2, 23.12. : `c4/ma-sachen-1223` @ e64743534d0
Construit sur `c4/ma-tete-1223` @ 6e64e5631b2. MA-RECETTE a jugé BON les trois points joués du lot 1.
- Trois mots techniques retirés : Push au Plan, Kamera, « Eigentum der Maßnahme nicht gelesen » (`src/lib/entscheidungen.js`, le bureau lit aussi la nouvelle phrase).
- Tests : 432 fichiers voisins, UTC, sans les pglite : 18 rouges, les 18 mêmes sur la tête sans mes lignes. Rien de rouge ne vient de MA-3.
- Tableau : 21 FAIT, 20 MANQUE.
