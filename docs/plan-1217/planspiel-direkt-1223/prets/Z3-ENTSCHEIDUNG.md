# Z3-ENTSCHEIDUNG · Entscheidungen

**Rejoué sur la base neuve, 768 et 1440** · `c4/h98-lohn-entscheidungen-1223` @ acd027e70e9 (contient `c4/h98-essai-1224` @ c0149f8d123)
- Geschäftsführung, tous les boutons à 768 et 1440 : l'écran montre la chose. « Stundenlöhne öffnen » et « Vertragsstunden eintragen » restaient en haut ; `kern/zeigen.js` sautait les noms d'une colonne collée sur le côté. Corrigé, avec un test. Reste : à 360, « Vertragsstunden eintragen » reste en haut (la liste du téléphone ne montre pas cette personne).
- **Migration 20261223658000 mal rangée** (COMPTE2) : elle lit deux fonctions créées par 661000 et 661100. Une base neuve s'arrête là : la fausse base ne démarre pas, 10 fichiers de tests du Lohn sont rouges. Rangée après 661100 dans une copie d'essai, tout passe. À COORD2.

**Vitesse, écriture, chaque bouton** · `c4/h98-lohn-entscheidungen-1223` @ a5f4564782c
- **Blocage vers 13 s (265 à 510 ms), trouvé et retiré** : l'autopilote des documents (`lib/vernetzung/wirkung/verwDokumente.js`) lisait `state:dokumente` en entier (8,3 Mo au banc), sur tous les écrans du bureau. Il lit les têtes, déjà en mémoire ; mêmes faits (test). Plus vu ensuite.
- **Autres blocages** : le démarrage de l'app. `planFolger` (préparation des LN) calcule jusqu'à 777 ms d'un bloc par Baustelle (`planAbleiten`). Pas touché : il écrit de vraies pièces. À découper par qui tient les LN.
- Ouverture 360 ×4, 12 fois : décisions en 0,4 à 1,1 s onze fois, 3,2 s une fois (pendant ce démarrage). Lohn 3,1 à 6,4 s.
- **Écriture par vrais clics** : Lohn freigeben, puis retour : 15 → 14 en 1 s. Un second appareil libère : le bloc ouvert passe de 14 à 13 seul. La fausse base (`pgrest.mjs`) range sans `on_conflict` par la clé primaire, comme la vraie.
- **Chaque bouton** (Geschäftsführung, Administrator, Einsatzleitung, QM, 360) : l'écran s'ouvre sur la chose (véhicule, Baustelle, personne, ligne du Lohn). Exception : « Vertragsstunden eintragen » ouvre Stundenlöhne en haut, sans la personne. « Diesen Weg nehmen » ouvre la feuille ; pas confirmé ici.
- **Pannes** (12 sources coupées une à une chez la direction ; le plan et les dossiers aussi chez EL et QM) : aucune phrase « nichts zu entscheiden ». Corrigé : cette phrase dans le Lohn, et une panne sans code sur les dossiers qui se taisait.
- Tests : 5 439 réussis, 0 rouge. Bancs : `Z3-JEDER-KNOPF-BANK.mjs`, `Z3-PANNE-BANK.mjs`. Production pas essayée.

**Puce « n Mitarbeiter ohne Lohnsatz », vue** · `c4/h98-lohn-entscheidungen-1223` @ 54de0ed86ad
- Zahlen-Cockpit, monde inventé : « 10 Mitarbeiter ohne Lohnsatz » à 360, 768, 1440 en clair ; même nombre que dans le bloc Lohn. Sombre vu à 360 et 1440 avant la retouche. Corrigé : la puce collait au bord et au trait quand elle passe à la ligne.
- Le QM la voit aussi, comme il voit déjà Marge et Lohn sur cet écran (un nombre, aucun nom).
- Tests : 1 994 réussis, 2 rouges (`code-anker-register`, ② et ⑱), déjà rouges dans le konto et chez Z4 : le bouton `data-geste="lohn-monat"` de `ablaeufe/LohnMonat.jsx` prend un nom réservé. À Z4 de le renommer.

**Lohn, ouvert tout seul** · `c4/h98-lohn-entscheidungen-1223` @ 097ebb8130e (contient `c4/zwilling-lohn-1223` @ 481224229d1 et le konto)
- Sur Entscheidungen, le bloc Lohn s'affiche sans toucher, après les décisions du plan. Il relit quand un magasin de la paie change (`lohnHoeren` dans `lohnSicht.js`).
- 360, processeur ×4, 9 ouvertures : plan 0,8 à 3,0 s, Lohn 3,4 à 6,6 s. Dépassements de 200 ms : 218 ms une fois ; 459 ms une fois, 6 s après le Lohn ; cause pas trouvée. Une ouverture ×1 à froid : 5,7 s et un bloc de 220 ms.
- Sombre vu à 360, 768 et 1440 : contraste le plus bas 6,34 (clair 5,26). QM ne voit rien.
- Tests : 4 171 réussis (zwillingNeu, lohn, anciens), 0 rouge ; après la dernière retouche, 719 réussis (zwillingNeu, design, css).
- La relecture après écriture : prouvée par test, pas dans l'app (la fausse base refuse cette écriture). Production pas essayée.

**EN COURS · lot 25** · `c4/zwilling-neu-entscheidung-1223` @ 8db5eb6bf8e, réunie avec la base neuve `c4/app-gesamt-1223` (2a344601f4a). Clé `zwilling:nach_planspiel_1223`, éteinte. **À poser avant** : les migrations de Z5.

**Lot 25 (8db5eb6bf8e), le contrôle des secrets chez les autres profils**
- `ROLLEN=statistiker,teamleiter,… node scripts/planspiel-abnahme-1222/entscheidungen-geheim.mjs` lit Entscheidungen, « Mein digitaler Zwilling » et la Lage, 40 éléments dépliés au plus par écran.
- Entscheidungen existe chez l'Einsatzleitung (avec sa clé), le Qualitätsmanagement et la direction ; Statistiker, Teamleiter, Fuhrpark, Unterkunft, LN-Management, Verwaltung et Lohn arrivent sur la Lage. Rien n'a été élargi.
- Aucune marque inventée, à l'écran ni dans les envois du calcul, chez Einsatzleitung, QM, Statistiker, Teamleiter, Fuhrpark, Unterkunft, LN-Management, Lohn. La Verwaltung lit le nom des Nachweise médicaux, c'est son travail, et rien d'autre de marqué.
- « Krankmeldung » et « Krankheit » dans la Lage : des phrases générales (« Krankmeldung bestätigen / ablehnen », « Krankheit wird nicht vorhergesagt »), aucune personne nommée.
- Pas jugé : les autres données que l'app charge pour ces profils ; la Lage de la direction (le script s'est arrêté à ma limite de temps).

**Lot 24 (e02c4e3cabb), la première ouverture ne demande plus deux fois la même chose**
- Direction, au banc : 98 demandes au lot 23, 69 maintenant ; doublons 7 → 0. Aussi 0 doublon chez l'Einsatzleitung (47 demandes) et le QM (53). Deuxième ouverture (direction, avec le reste de l'app) : 48 → 39.
- Vitesse : pas de différence nette (360, ×4, quatre premières ouvertures : liste 1,2 à 1,6 s, Vorschlag 5,3 à 6,0 s, contre 1,1 à 1,7 s et 5,1 à 6,0 s). Un blocage de 204 ms vu une fois en huit ouvertures (lot 23 : 207 et 203 ms). Montants et nombre de Wege inchangés.
- Reste : `lohnkosten_je_baustelle` part 6 fois, une par mois ; il faudrait une fonction du serveur qui prend plusieurs mois.
- Tests `zwillingNeu` et `planspielFassung` : 1 470 réussis, 1 rouge déjà rouge sur la base neuve (`steuerung.test.js` attend « Abläufe & Netz », la page h97c dit « Abläufe » ; à Z2). Grande série et suite complète pas rejouées sur la base neuve.

**Lot 23 (ac8d196a718), à avoir AVANT d'allumer `zwilling:entscheidungen_einsatzleitung_1223`**
- **Défaut trouvé** : jusqu'au lot 22, l'Einsatzleitung lisait le nom d'un examen médical (« …: Bahnarzt-Untersuchung fehlt »). Le cas vient d'un fait du serveur, que la règle de la Verwaltung ne voit pas. Corrigé dans le calcul partagé, donc aussi pour la Lage et « Mein digitaler Zwilling » : « Pflichtnachweis fehlt », la date et le geste restent. En clair seulement : Administrator, Geschäftsführung, Verwaltung.
- Dossiers écrits au bureau (texte libre) : santé, famille, salaire ou montant deviennent « geschützt ». Filtré dans la page : le serveur les envoie encore à tout profil du bureau, comme aujourd'hui.
- La page recevait l'état entier de l'app (avec demandes et dossiers) pour sa première liste ; elle ne reçoit plus que les semaines, les noms et les véhicules.
- **Contrôle rejouable** : `scripts/planspiel-abnahme-1222/entscheidungen-geheim.mjs`. Marques inventées dans la paie, l'IBAN, les motifs, les messages, les pièces médicales et les dossiers ; cherchées dans l'écran et dans tout ce que le calcul envoie. Einsatzleitung 0 et 0, Qualitätsmanagement 0 et 0 ; la direction en montre, donc le contrôle voit. Avec le SQL de Z5. Les autres données que l'app charge pour ce profil hors de cette page ne sont pas jugées ici.
- À froid, rien ne saute : aucun cas ne s'ouvre seul avant la liste entière. Direction, 360, ×4 : liste à 1,4 s sans cas ouvert, puis le TÜV en retard ouvert avec son Vorschlag à 6,3 s (le Vorschlag seul venait avant vers 4,5 à 6,2 s). Liste gardée : 1,3 s.
- « Mo 28.12. » : ce jour-là seul le véhicule change ; la ligne Fahrzeug le dit (« nur das Fahrzeug wechselt, keine neue Person »).
- Sans Worker (repli rare) : le nom de l'examen est retiré sur cette page seulement.

**Lots 19 à 22 (23.12.)**
- Lot 19 (8b44c18ffe2), points d'ABNAHME-3 : le cas en retard est premier et ouvert ; deux Wege qui ne diffèrent que par les jours n'en font qu'un, avec le jour par personne. « Entscheidung anlegen » se voit pour Administrator, Geschäftsführung, Qualitätsmanagement (écran neuf seulement). Une étape qui attend un Ja est sous « Hängt ».
- Lot 20 (ebc4ad2b6d6), INFO-STANDARD pour Entscheidungen : la ligne dit depuis quand et les heures en danger ; la carte ouverte dit Warum, Betrifft, Sonst, Woher.
- Lot 21 (1349002976f), INFO-STANDARD pour Abläufe : la carte qui hängt dit la cause ET la Frist (avant une seule des deux) et ce qui attend derrière ; Woher au détail. Une étape de la paie est comptée, jamais nommée.
- Lot 22 (614a7f90585), « Fahrt nicht gelesen » : les distances des Mehrkosten servent aussi à la Fahrt (« 38 km, etwa 46 Min. », « geschätzt nach den Kollegen », « Entfernung nicht bekannt »). Direction : 25 Wege sur 25 disaient « nicht gelesen », il en reste 3, sans personne à amener. Un profil sans droit aux montants ne reçoit pas ces distances : il lit toujours « nicht gelesen » (Qualitätsmanagement 22 sur 22). Lui ouvrir les distances serait un droit de plus : pas fait.

**Preuve INFO-STANDARD § 6** (compté par mon script sur les mots, donc plutôt généreux ; RECETTE peut refaire le tableau)

| | Avant | Après |
|---|---|---|
| Entscheidungen, ligne (15 cas) | 2,1 sur 7 | 3,1 sur 7 |
| Entscheidungen, carte ouverte (15 cas) | 3,4 sur 7 | 6,8 sur 7 |
| Abläufe, liste (8 en cours, dont 2 qui hängen) | 3,4 sur 7 | 3,8 sur 7 |
| Abläufe, hauteur à 390 et 1440 | 2 234 et 1 080 | 2 280 et 1 063 |

Pour les Abläufe qui tournent bien, la carte ne dit pas de « Sonst » exprès. Clics : inchangés. Nombre affiché = liste : 15 sur 15 après « Alle ansehen ». Images : `captures/zwilling-1223/z3-info-vor-nach-390.png`, `-1440.png`, `z3-abl-vor-nach-390.png`, `-1440.png`. Vitesse, lot 20, 3 passages : liste 0,6 à 1,4 s, Vorschlag 0,6 à 4,5 s, aucun blocage au-dessus de 200 ms après l'ouverture ; pas remesurée en alternance.

**Sens inverse, joué avec deux sessions** (monde inventé, clé du geste allumée au banc) : la page du Planspiel est ouverte dans l'une, la décision est prise dans Entscheidungen dans l'autre ; elle est dans la page 27 s après le Ja. **Aucun patch de `seite/` n'est nécessaire.** Le banc n'a pas les sonnettes de la vraie base, le délai en ligne n'est donc pas connu.

**Les demandes à la première ouverture** (100 au banc, 50 à la seconde ; 4 avec la clé éteinte) viennent du calcul commun, pas de cet écran. Doublons exacts : la liste des comptes 4 fois (`innenBauLesen1220`, `innenW1Lesen1222`, `innenW3Lesen1222`, `innenQuellen1220` la demandent chacun), le catalogue 2, l'index des semaines 2, `state:fuhrpark` 2, les Regler 2. S'y ajoutent 6 lectures `lohnkosten_je_baustelle` (une par mois) et une vingtaine de clés lues une par une. À Z0.

**Ce qui marche** (app montée, monde inventé, clés de production)
- `/entscheidungen` (Administrator, Geschäftsführung, Qualitätsmanagement) montre les décisions du Planspiel : mêmes données ; ce qui coûte une Schicht d'abord (la plus proche en tête), puis le reste par délai. La page d'hier est sous « Bisherige Ansicht ».
- Lot 8, les mots de la page (`seite/klar.js`) : où, quand, ce qui manque (« Beispielhausen Bf: Helfer fällt morgen aus »), « überfällig seit 07:00 Uhr », aucun code (« für 200 » devient « für Helfer »). Ils sont repris dans `entscheidung/worte.js`, à la main : si la page change, ce fichier est à suivre.
- **Lots 16 et 18, plus de blocage** (direction, 360, processeur ×4, en alternance avec la version d'avant, 3 passages chacune). La cause était à moi : les Mehrkosten relisaient tout le plan dans la page, et la première liste relisait la semaine. Les deux passent maintenant dans le Worker que la liste a déjà ouvert ; s'il ne démarre pas, la page calcule comme avant. Après l'ouverture, le plus long blocage est de 196 ms (avant : 583 à 812 ms). Première liste 1,3 à 1,9 s (avant : 2,4 à 2,6 s), premier Vorschlag 4,3 à 5,2 s. Textes et montants identiques avant et après sur 15 cas (direction, 21 montants en €) et 12 cas (Qualitätsmanagement, aucun €), au lot 16. **Prix** : à la réouverture, plus de lectures du serveur en arrière-plan (51 au lieu de 34). **Reste** : le Leistungsnachweis de la Schicht n'est pas dans le Fall, donc pas montré ; suite complète du dépôt ; ouverture de la coque (Z4 la prend).

## Lot 26 : une ligne par chose (ordre du Chef, 23.12., 19:40), 20:25
Branche `c4/h98-entscheidungen-platz-1223` @ d0d8a31a76b (base h98-konto bfb3bda0fd7, ligne de Z0 comprise). Clés inchangées, aucune allumée. App.jsx pas touché.
Geschäftsführung, 360 × 780, monde inventé, avant → après :

| Écran | Mots, premier écran | Hauteur de page | Choses entières visibles | Hauteur d'une ligne |
|---|---|---|---|---|
| Entscheidungen | 108 → 67 | 1896 → 780 px | 0 sur 5 → 5 sur 5 | 48 à 49 px |
| Abläufe | 54 → 80 | 3079 → 1121 px | 0 sur 8 → 5, puis « Alle zeigen (8) » | 48 à 49 px |
| Zwilling-Steuerung | 93 → 58 | 1819 → 1038 px | 3 sur 10 → 10 sur 10 | 46 à 48 px |

- Abläufe a plus de mots : avant, le début d'une seule carte remplissait l'écran ; maintenant cinq Abläufe.
- Rien ne s'ouvre seul. Bis, Sonst, Warum, qui décide, les Wege : dans la feuille ouverte. Déjà décidé, fait aujourd'hui, pas lu : un bloc fermé tout en bas, dont le titre dit « n nicht gelesen ».
- Essayé à 360 : Alle zeigen, ouvrir, « Anderes Fahrzeug zuordnen » → Fahrzeuge, « 15 warten auf dein Ja » → Mein digitaler Zwilling, la question avant « Alles anhalten », Weitergeben et sa question, Öffnen → Leistungsnachweise.
- Pièce de Z0 : `ZnEintrag` ne porte que ses propres cas ; mes lignes ont la même forme mais leur code reste dans mes écrans (la feuille contient les Wege, les étapes ou les réglages).
- Tests : 5 090 réussis, 4 rouges, les mêmes 4 sur la base sans ce lot. Suite complète pas jouée.
- Pas essayé : production, sombre, 768, vitesse, « Ja » d'un arrêt ou d'une Weitergabe.
- Images : `captures/zwilling-1223/platz-{ent,abl,reg}-360.png`.

Faux zéros, 1re partie : `c4/zwilling-neu-entscheidung-1223` @ bf79ced13ce ; la suite (Projekte, Lage, Leistungsnachweise) reprend.

## Lot 27 : papiers nommés et jour lisible, 21:15
Branche `c4/h98-entscheidungen-recht-1223` @ e3bfed3e419 (base h98-konto 5817345f6a9).
- Aufenthaltstitel, Arbeitserlaubnis, Ausweis, Führungszeugnis, examens médicaux : nommés seulement avec `dokumente.medizinisch.select`, comme chez Z0. Les autres lisent « Pflichtnachweis ». Titre, feuille et données d'Entscheidungen ; occasion et raison d'un Ablauf. Banc sur tous les profils.
- Restent nommées les qualifications du travail (Prüfungsschein Sakra, SiPo, Führerschein, Erste Hilfe) : sans elles, personne ne trouve un remplaçant.
- Le jour est en tête de chaque ligne et ne se coupe pas ; le titre se coupe. Lignes toujours de 48 à 49 px.
- Le monde inventé n'a pas de cas Aufenthaltstitel : ce point est prouvé au banc, pas vu à l'écran.

## « Stufe zu hoch » (nachtragAusLosBeantragen) : pas de code changé
Clé `vernetzung:wirkung_projekte_1217` absente : aucune demande. Allumée sans 20261223421000/422000 : 2 refus. Avec : 0 refus, 1 ordre « wartet_ja ». Poser 421000, 422000, 423000 avant la clé, avec `vernetzung:auto_max_1217` déjà allumée ; sinon elles n'écrivent rien.

## Faux zéros, 2e partie
`c4/zwilling-neu-entscheidung-1223` @ ede93fca276. Plan coupé : Projekte dit « – / 3.600,0 Std. · Wochenplan nicht gelesen » ; Lage (Tempo), Leistungsnachweise corrigés. Tout coupé : « Projekte & Nachträge (–) ».
Corrigé mais pas rejoué dans l'app : « Alle – / Kritisch – » (Entscheidungsfeld).
Reste : LN-Management, Lage, « 0 % der offenen Punkte » avec le plan coupé ; adresses de Kraftstoff dans App.jsx.

## Après le lot 27 (23.12., 21:30)

- **Papiers personnels, corrigé.** Cacher Aufenthaltstitel, Ausweis, Führungszeugnis et Vertrag était un choix neuf. L'app ne réserve que les pièces médicales (`dokumente.medizinisch.select`). Ils sont de nouveau nommés. Branche `c4/h98-entscheidungen-recht-1223` @ b90f31a30e9.
- **Un nom non reconnu reste caché** : le Fall ne porte pas la catégorie du document.
- **Faux zéros, 3e partie.** Branche `c4/zwilling-neu-entscheidung-1223` @ cd7d936cf5b (contient konto 47221c09c94, aucun conflit avec f69f3b499a4). Rejoué dans l'app, monde inventé, 1440 :
  - Lage (Leistungsnachweise), plan coupé : plus de « 0 % der offenen Punkte ».
  - Unterkunft (Einsatzleitung), plan coupé : plus de « Buchung beenden? » ; « noch ohne Unterkunft (–) » au lieu de (0) ; la liste vide dit que le plan n'est pas chargé.
  - Aufgaben, tout coupé : « WOCHENZIELE (–) ».
  - Plan, Stammdaten coupées : « Die Mitarbeiter sind gerade nicht geladen. »
- Pas essayé : 360 et 768 pour ces états coupés, sombre, production.

## Lignes de Nachweis, Kraftstoff, Stammdaten non lues (23.12., 23:05)
`c4/h98-nachweis-zeile-1223` @ e92796dc0ca, réuni par COORD4 dans `c4/h98-konto-1223` @ 45c372157e5.
- Une ligne dit le document et la personne : « Fehlt: … », dessous le jour, la personne, le lieu. « Warum » dit la même chose. Garde du nom : `kern/nachweisName.js` (Z0).
- Kraftstoff, Adressen : plan non lu ≠ « Noch keine Baustellen ».
- Stammdaten seules coupées : Lage de la Geschäftsführung et Plansperre disent « nicht gelesen », plus de 0. Rejoué dans l'app, 1440 : 0 faux zéro sur ces deux écrans.
- Une personne à qui manquent 4 documents fait 4 lignes : choix ouvert.

## Entscheidungen du Lohn, 1re partie (23.12., 23:20)
`c4/h98-lohn-entscheidungen-1223` @ 09717c595e8. **Pas encore monté** : attend `src/modules/lohn/kette1223/` de Z4.
- `entscheidung/lohn/ausKette.js` : la chaîne de Z4 → décisions. `lohn/faelle.js` : détail (points de la clôture, Prüfassistent par cause, Vorschuss plus haut que le Lohn, contrat ou taux changé en cours de mois, Export à refaire). `lohn/LohnEntscheidungen.jsx` : l'écran.
- Chaque décision : ce qui s'est passé, la proposition, l'effet, un bouton qui ouvre l'écran. Rien n'est écrit, aucun calcul de paie en plus.
- Droits : l'écran Lohn-Monat d'aujourd'hui (`ansichtenVon` contient `lohnmonat`, sans les profils du seul Suivi). Sinon rien, pas même un nombre.
- Banc : 15 tests. Pas essayé : l'app, le téléphone, le sombre.

## Entscheidungen du Lohn, montées (23.12., 23:43)
`c4/h98-lohn-entscheidungen-1223` @ a445c2afeb8, sur la page Entscheidungen, bloc « Entscheidungen im Lohn », lu au toucher (le calcul du mois bloque un téléphone lent 0,4 à 0,7 s ; Z4 le découpe). Vu dans l'app : chefin 360 et 1440, QM ne voit rien. Vus : Freigabe, Vorschuss demandé, Stundensatz manquant, Abschluss bloqué ; le reste au banc.
M3 (ABNAHME-3) : « Name nicht gelesen » quand les Stammdaten ne sont pas lues ; la cloche du bureau attend (banc).

## Anciens lots « Zwilling, Netz, Leitwerk, Josan »
`c4/anciens-zwilling-1223` @ f7750e6c5cd : 13 branches jugées dans `registre/ANCIENS-LOTS-1223.tsv`. 2 reprises (srv2-leitwerk, luecken-statistik en partie), 11 remplacées par du code plus neuf.

## 24.12. (nuit) · tête 9acfde41585, branche `c4/h98-lohn-entscheidungen-1223`

**1. planFolger (4f8ea98dbec).** Un seul chemin de calcul (`planAbleitenSchritte`, `lnwVorbereitenSchritte`), d'un bloc ou en étapes. Avant/après sur les mêmes 26 semaines inventées : fichiers identiques à l'octet. 299 à 398 étapes, la plus longue 15 ms sans ralentissement. Dans l'app (×4, 9 ouvertures), planFolger n'apparaît plus dans aucun bloc relevé ; il reste des blocs de 155 à 271 ms ; ceux lus en détail venaient surtout du calcul Lohn. **À relire par A1** : `src/lib/lnw.js`, `lnwPlanEingaben.js`, `dokument/planFolger.js`.

**2. Boutons Lohn (ab0a14c494f).** « Vertragsstunden eintragen » : la ligne de la personne, déjà choisie. « Stundenlöhne öffnen » : la recherche porte son nom. Vu à 360, 768 et 1440.

**3. « Diesen Weg nehmen » (9acfde41585).** Vrais clics, banc `Z3-DIESEN-WEG-BANK.mjs`, les 8 cas de la chefin (360), 2 à 3 repris en 1440 et par l'Einsatzleitung en 768. Trouvé et corrigé :
- `geste/uebersetzen.js` : la personne malade de la même Schicht était remplacée à la place de celle que le cas nomme.
- véhicule au TÜV expiré : jamais rendu, donc échange refusé. Il est rendu d'abord, et « Rückgängig » n'y promet plus rien.
- « Plan senden » refusé juste après « Ersatz einsetzen » : l'heure du changement suit maintenant la case.
- la feuille fermée ramène à « Entscheidungen ».
- `kern/faelle.js` : un calcul de moins de 5 min restait « frais » après une décision ; elle le fait refaire tout de suite.
- un pas repris, un autre resté : « zum Teil zurückgenommen ».

Reste ouvert après le Ja, à raison : TÜV toujours expiré ; Abwesenheit toujours sans réponse. Vu, pas touché : l'aperçu dit « geht an 1 Person », l'envoi « 2 von 2 » (la personne retirée est aussi prévenue).
Pas essayé : production ; « Diesen Weg nehmen » en sombre ; QM et Administrator avec ce bouton.

## 24.12. (matin) · tête 34f84bbd463 : un cas, une seule décision
Deux personnes prennent le même cas. Avant : au même instant, les deux voyaient « Alles erledigt », avec 2 tâches et 2 envois.
- `geste/einmal.js` (neuf). Le premier Ja réserve le cas au serveur, juste avant d'écrire, par `verlauf_anhaengen` (une même id ne passe qu'une fois). **Aucune migration, aucune clé neuve.**
- L'autre personne lit, dès l'ouverture et toutes les 3 à 15 s : « Wird gerade übernommen » ou « Schon entschieden », quel chemin, par qui, à quelle heure, et si c'est le même que le sien. Son Ja disparaît.
- Nichts geändert ou zurückgenommen : le cas se rouvre. Téléphone mort en route : libre après 5 minutes, pour une seule personne.
- Panne au milieu : l'autre lit « 1 von 3 Schritten ist erledigt » et peut « Offenen Rest prüfen » ; un pas qui attend le réseau n'est pas proposé une deuxième fois.
- Corrigé en plus : après une panne, un pas « nicht bestätigt » n'était plus proposé et bloquait « Plan senden ». Il se relit et repart, une seule fois (`hand/handgriffe/besetzen.js`).
- Au Verlauf, deux lignes par décision (domaine planung, lisible avec le droit du Wochenplan) : ni nom de la personne touchée, ni titre du cas (il peut nommer un document).
- Serveur muet au moment du Ja : rien n'est écrit, et c'est dit. Verlauf éteint : la feuille d'hier.

Banc `Z3-ZWEI-PERSONEN-BANK.mjs`, vrais clics, monde inventé, 360 : 8 cas au même instant, 8 en décalé, 8 avec panne, 4 avec la sonnette → une seule écriture à chaque fois. La fin après la panne : A reprend (1 cas), B prend le reste (2 cas). « Schon entschieden » vu aussi à 768 (Einsatzleitung) et 1440.

Limites : la page du Planspiel ne dit pas le cas, elle n'est donc pas protégée (il faudrait `fall` et `weg` dans son message ; `seite/` est à COORD2). Chez l'Einsatzleitung, un cas décidé par un autre peut rester jusqu'à 5 min dans la liste ; la feuille l'arrête. Une feuille gardée plus de 5 min sur « Plan senden ? » peut être doublée par quelqu'un d'autre.
Pas essayé : production, sombre à part (la feuille est toujours sombre), téléphone réel, vraie mort d'un téléphone en route (test seulement).

## 24.12. (matin, 2) · tête e0e1e051a4e : ae178fef865 réunie, et le retour en arrière
- ABNAHME-2 a trouvé : après « Rückgängig », deux cas toujours ouverts ne revenaient pas. Causes, sans lien avec la réservation :
  - refus : la copie envoyée entre-temps (« tu es remplacé ») passait pour une nouvelle demande et annulait le refus (`modules/bestaetigung/logic.js`). Vaut pour toute l'app.
  - véhicule : personne ne tenait plus de véhicule, donc le calcul ne voyait plus de manque. Pour le calcul seul, l'équipe garde sept jours son véhicule sans TÜV rendu, tant qu'aucun autre ne lui est donné (`direkt/faelle/tuevLuecke.js`). Rien n'est écrit.
- Repris, même en partie : la réservation rouvre le cas, l'autre personne peut décider tout de suite.
- Rejoué à 360 : les 8 cas reviennent après « Rückgängig » et restent dans la liste 40 s plus tard ; les cas 5 et 6 aussi chez une deuxième personne.
- « geht an 2 Personen » puis « 2 von 2 » : déjà juste avec ae178fef865.
- À savoir : une équipe qui rend un véhicule sans TÜV et n'en a plus besoin garde ce cas ouvert sept jours au plus.

**Limite connue (24.12., laissée sur ordre de COORD4)** : quand une panne coupe un geste de l'Einsatzleitung et que la Geschäftsführung finit le reste, l'Einsatzleitung garde sa propre ligne « nur teilweise … Offen: Plan senden ». Le plan, lui, est bien envoyé une seule fois.
