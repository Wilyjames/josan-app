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

# Lot 3 : une information qui sert

**État : PRÊT À RELIRE, pas FINI (3 MANQUE, chez d'autres fenêtres).** `c4/ma-nachweise-1223b` @ 4f59cabeaca. Commits après ae3b92be617 : 10f8a28a650 (Verlust sans réseau), 43cd04541eb, 0b7e5a25540, 4f59cabeaca. Aucune clé, aucune migration ; droits, paie et chiffres inchangés. Les phrases sont dans `src/modules/ma/infoSatz.js`, faites de valeurs que l'écran avait déjà.

## Preuve du § 6
**1. Dix lignes.** Pas tirées au hasard : ce sont les dix états que mon monde inventé montre sur ces écrans. « Wen » n'est jamais compté : c'est toujours « du ».

| Ligne | Avant | Après | Réponses avant | Après |
|---|---|---|---|---|
| Tuile Ist-Zeit | 3 · Jetzt nachtragen | 3 · Fr., 18.12. und 2 weitere · Jetzt nachtragen | Was, Tun | + Seit |
| Jour sans Ist | Ist-Zeit fehlt. Bis dahin zählt der Plan. | Deine Ist-Zeit fehlt seit Fr., 18.12., 15:00 Uhr. Bis du sie einträgst, zählt der Plan. Ist der Monat abgeschlossen, kannst du sie nicht mehr eintragen. | Was, Folge, Tun | + Seit |
| Ist en contrôle | Bis zur Prüfung zählt der Plan. | Gemeldet am 22.12. um 16:20 Uhr, 1:15 Std. mehr als geplant. Das Büro ist dran. Bis zur Prüfung zählt der Plan. | Was, Folge | + Seit, Tun (wer) |
| Ist refusée | abgelehnt · Laut Sakra Ende um 15:00 | inchangé | Was, Warum, Tun | pareil |
| LN absent | fehlt · hochladen | + Offen seit Mo., 21.12., 15:00 Uhr. Du bist dran: ein Foto vom Blatt genügt. | Was, Tun | + Seit |
| Nachweis échu | gültig bis 01.12. · abgelaufen | + Seit 22 Tagen abgelaufen. Lade den neuen unten hoch. | Was, Seit | + Tun |
| Nachweis bientôt échu | noch 16 Tage | + Kümmere dich bis Fr., 08.01. um den neuen. | Was, Seit | + Tun |
| Unterweisung échue | bis 02.11. · abgelaufen | + Seit 51 Tagen abgelaufen. Frag die Verwaltung im Team nach dem neuen Termin. | Was, Seit | + Tun |
| PSA à signer | Unterschrift fehlt · 21.12. | + Wartet seit 2 Tagen auf dich. Ohne deine Unterschrift ist nicht belegt, dass du sie bekommen hast. | Was, Seit, Tun | + Folge |
| Bautagebuch vide | (rien) | Für diesen Tag steht noch nichts, Schichtende Di., 22.12., 15:00 Uhr. Du bist dran: Wetter und Leistung reichen. Ohne Eintrag fehlt der Tag in der Dokumentation. | aucune | Was, Seit, Folge, Tun |

**Compte : 21 réponses sur 70 avant, 34 après.** « Warum » et « Woher » restent presque toujours absents : l'app n'a pas la raison d'un oubli.
**2. Nombre = liste.** Tuile « Ist-Zeit fehlt » : 3, liste : 3 lignes, avant et après.
**3. Clics.** Inchangés : aucun bouton ajouté, déplacé ou retiré ; les mêmes gestes automatiques passent sur les deux versions.
**4. Images.** `docs/plan-1217/compte4/captures/ma-nachweise-1223/info-360.jpg`, `info-390.jpg`, `info-1440.jpg`. Monde inventé.
**5. Vitesse**, médiane de neuf ouvertures, avant (5d6a295fe04) → après (0b7e5a25540, le dernier commit ne déplace que des phrases) :
| | Stunden | Profil | Plan | Heute |
|---|---|---|---|---|
| 390 | 756 → 756 ms | 760 → 756 | 762 → 753 | 1151 → 1065 |
| 1440 | 750 → 762 ms | 755 → 748 | 764 → 770 | 1084 → 1065 |
Écarts de l'ordre du bruit : pas plus lent, pas plus rapide.

## Tests
Sur 4f59cabeaca, avec les voisins : 15 337 verts, 4 rouges, tous déjà rouges sur 5d6a295fe04 sans moi : `ma-karten-1222`, `titel-normal-ma-1222` (MaKopfTor), `w4-rechte-listen-gleich-katalog`, `dossier-audit-1219-lot2`. Aussi rouges sans moi, hors de cette liste : `b6bis-wa-leser-garde`, `n301`. Gardes adaptées à mes phrases : `titel-normal-ma-1222` (liste fermée), `mq2-nurlesen-schreiben`, `stunden-konto-erklaerung-1202`, `psa-ausgabe-storno-bestand`.

## Pour la réunion
`BautagebuchEintrag.jsx` était déjà en conflit avec A2-TERRAIN ; j'y ajoute une phrase et un état (`da`).

## Pas essayé
La suite entière ; un vrai téléphone ; la phrase d'une Reklamation à l'écran ; un motif de refus de la Verwaltung à l'écran.

# Lot 3, suite : les pires lignes de MA-RECETTE

`c4/ma-nachweise-1223b` @ 37d1325646d, un commit après 4f59cabeaca. Les cinq lignes que `INFO-MA-1223.md` donne à MA-2 : inventaire 49 et 50. Pas ajouté, parce que l'app ne le sait pas ou n'a pas à le calculer ici : une échéance pour un LN, les heures payées d'une Abrechnung.
Tests autour (LN, Profil, Team) : 2 489 verts, un rouge déjà connu (MaKopfTor). La preuve comptée du § 6 et la vitesse n'ont pas été refaites pour ce commit.
Réunion avec MA-TELEFON (c4/app-ma-1223) : garder les deux appels dans `src/main.jsx` et les deux ajouts dans `PsaAusgabeUnterschreiben.jsx`.
