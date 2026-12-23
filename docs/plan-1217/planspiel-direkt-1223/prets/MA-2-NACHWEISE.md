# MA-2 · Meine Nachweise : fiche du lot 1

**État : PRÊT À RELIRE, pas FINI.** Branche `c4/ma-nachweise-1223` @ f1b026c1c7a15e0772708b49e3eac6335b8ea02e, base 630a1ddafe2 (h96e), avec la tête `c4/ma-tete-1223` @ 6e64e5631b2 déjà dedans. RECETTE a rejoué 29a0c612be0, pas la suite.
Tableau : `inventaire/MA-2-NACHWEISE.md` (36 FAIT, 5 MANQUE). Image avant/après : `docs/plan-1217/compte4/captures/ma-nachweise-1223/avant-apres-360.jpg`.
Aucune clé, aucune migration, aucun droit changé. Paie : aucun chiffre changé.
**Ne pas prendre d462826b148 :** mon erreur, le Plan y tombait à partir de 1024. Corrigé dans 29a0c612be0, avec un test.

## Trouvés et corrigés (26)
1. Heute disait « Alles erledigt » alors que trois documents attendaient sa signature (document accroché à l'autre Kasten).
2. Une Ist refusée se lisait « wird geprüft ». Elle dit « abgelehnt », la raison du bureau, et quoi faire.
3. Stunden : 128 h en haut, 120 h au mois. La ligne dit « dazu 8-h-Minimum ».
4. Heures vides acceptées à la saisie.
5. Une nuit en cours n'était pas « heute ».
6. LN : la photo était refusée ; un fichier texte était accepté puis perdu.
7. LN : liste de 58 845 px de haut, maintenant 10 lignes puis « Alle zeigen ».
8. Bautagebuch : aucun chemin depuis la Schicht.
9. Bautagebuch à 360 : « Sturm » hors de l'écran, « Frost » coupé, choix illisible (D8 de RECETTE).
10. Refus 403 à chaque ouverture de Heute (D1).
11. Document à signer : six blocs du bureau avant le formulaire. Ils sont derrière « Mehr zum Dokument ».
12. Après signature, l'écran disait « keine Unterschrift von dir ».
13. PSA signée : elle disparaissait. Elle reste dans « Meine Unterschriften ».
14. Übergabe : la carte restait après la réponse.
15. « Verlust melden » avait disparu, clé pourtant allumée ; sa liste d'articles était vide.
16. « Eigentum der Maßnahme nicht gelesen » → « Material nicht erhalten » (D6).
17. « (NotFoundError) » à la caméra, retiré chez le MA (D6). Le bureau le garde.
18. Nachmelden et Reklamieren : une erreur 400 à chaque envoi.
19. Unfall : il ne voyait pas ses propres déclarations.
20. Nachweis : « gültig bis » sur une date passée → « abgelaufen am ».
21. « gültig » affiché à côté de « ungültig ».
22. Josan disait deux fois la même échéance.
23. Checkliste : « TEMPLATE_LEER » se lisait en tête. Il est derrière « Mehr zum Dokument ».
24. « Bauüberwacher unterschreiben lassen » était offert sans place pour signer. Le bouton passe derrière « Mehr zum Dokument » ; pas supprimé, car le Wortlaut 513 veut qu'il reste.
25. Document déjà signé : l'écran dit « Deine Unterschrift ist gesetzt ».
26. Übergabe : « AL-LES » coupé au milieu du mot.

## Remis à d'autres
- **CSS-TELEFON** : dans « Verlust melden » à 360, « Artikel wählen » est collé au bord gauche.
- **MA-1** : gardes déjà rouges sur 6e64e5631b2 sans mes lignes : `dossier-audit-1219` et `-lot2`, `titel-normal-ma-1222` (App.jsx), `mz-1218` (App.jsx), `ba01-app-heute-tueren-patch`. Pas rejouées sur `c4/ma-tete-1223b`.

## Questions pour le Chef
- Quand le MA a déjà un article chez lui, « Mitnehmen » n'est pas offert pour en prendre d'autres. C'est une décision existante : la garder ?

## Vu, laissé tel quel
Unfall : la Baustelle n'est pas proposée ; A2-TERRAIN l'a fait dans son lot 10. Heute › « Noch offen » ne cite ni une Ist refusée ni une PSA à signer. Nachmeldung et Reklamation : le serveur n'a pas d'accusé de réception pour elles.

## Tests
- Banc : `src/__tests__/ma-nachweise-1223/`, dix fichiers, rouges avant et verts après.
- Voisins sur aebcbfae3d6 : 6 584 verts, 3 rouges, tous déjà rouges sur la tête 6e64e5631b2. Puis, sur f1b026c1c7a, les fichiers qui citent le document : 1 755 verts, aucun rouge.
- Déjà rouges sur h96e : `b6bis-wa-leser-garde`, `n301`.
- Tests changés : la liste fermée de `titel-normal-ma-1222`, et `audit-schirm-rendu` (la liste d'accidents ne montre rien quand elle est vide).
- `xlsx` vient de npm en 0.18.5, pas 0.20.3 (adresse refusée par le réseau) : les tests Excel ne prouvent rien ici.

## Pas essayé
La suite entière ; un vrai téléphone et sa caméra ; la vraie base ; la moitié des gestes à 1024 et 1440 ; le démarrage à froid (21 s au banc, avant comme après) ; « ungültig » vu à l'écran ; la vitesse sur le dernier commit.
**À la réunion** (essais vers 14:10) : sans conflit avec `ma-tete-1223`, `app-mail-konto-1223b`, `app-mail-ln-1223`.
- `c4/ma-tete-1223b` (en production avec h96i) contient déjà mes commits jusqu'à 23b4c05a867. Le reste est à reprendre un par un, pas par fusion : 4e23508e6b6, 3bf9d909303, 604d20b2a37, aebcbfae3d6, f1b026c1c7a. MA-1 s'en charge.
- A2-TERRAIN : conflit dans `BautagebuchEintrag.jsx` et une liste de tests. CSS-TELEFON : seulement le fichier de CSS généré.
- Caméra : MA-3 a corrigé la même chose (`ohneCode`). MA-1 garde `einfach`.

# Lot 2 : signatures et photos sans réseau

**État : PRÊT À RELIRE, pas FINI.** `c4/ma-nachweise-1223b` @ ae3b92be617cedb9f4a8f4d8c5f82db350095a77, base `c4/ma-tete-1223b` @ 5d6a295fe04. Deux commits : f1b026c1c7a du lot 1, repris, et celui-ci. Aucune clé, aucune migration.
1. **Une signature faite sans réseau ne partait que si Heute était ouvert.** L'écran promettait « wird übertragen, sobald Netz da ist » ; en restant sur le document, rien après 100 s. Elle part maintenant de tous les écrans, et après une réouverture. L'envoi lui-même n'a pas changé : un passage à la fois, chaque geste vérifié. Nouveau : `src/lib/dokument/unterschriftNachsenden.js`, branché dans `main.jsx`.
2. **Rückgabe en attente** : la phrase poussait à la rendre une deuxième fois.
3. « Material nicht erhalten » reste simple avec la nouvelle phrase du bureau écrite par MA-3.

Gardés et arrivés au retour : LN photo, Bautagebuch, Unfall, Rückgabe.
Remis à **MA-TELEFON** : sans réseau, une PSA signée ou une réponse à une Übergabe n'est pas gardée. L'app le dit, mais la bande du haut dit au même moment « Deine Eingaben werden gespeichert ».

Tests : bancs `unterschrift-nachsenden` (quatre) et `material-nach-tuer`, rouges avant, verts après pour ce qui est branché dans l'app. Voisins : 2 948 verts, puis 2 510 après la dernière retouche. Rouges restants, déjà rouges sur 5d6a295fe04 sans moi : `praefixliste` (deux), `e5-app-komplett`, `ueberwachung-r8`.
Pas essayé : Nachweis, Verlust, Zeiten, Nachmelden et Reklamieren avec une vraie coupure ; réseau annoncé mais muet (tunnel) ; un vrai téléphone.
