# A4-RESSOURCEN · Fuhrpark, Fahrgemeinschaft, Kraftstoff, Material, Unterkunft

**Lots 1 à 4 PRÊTS À RÉUNIR** : @ 829d873f873. **Lots 5 et 6 (INFO-STANDARD) PRÊTS** : @ 48f0c874c89. **Lot 7 PRÊT** : @ daf0bf16a5c, sans clé (stock libre contre Mindestbestand, Führerschein pas enregistré, voiture bloquée). Branche `c4/app-a4-ressourcen-1223`, réunie avec `c4/app-entiere-tete-1223` @ 6e4abeff5d9 · **deux clés neuves, éteintes** : `ressourcen:zuweisen_ab_heute_1223` et `ressourcen:info_1223` (une fiche chacune dans `docs/schalter/`) · aucune migration.

**Lot 10 PRÊT** : `c4/app-a4-ressourcen-1223` @ bd2d66f3c3e. Sans clé ni migration. Un Mitarbeiter part avec une voiture : le Fuhrpark reçoit la demande de la récupérer avec la clé. Détail : inventaire, « Lot 10 ».
- Tests au commit f93b875d036 : Fuhrpark, Verwaltung, Stammdaten, Mitteilungen, Fahrgemeinschaft, 4 096 verts. Gardes : 3 042 verts, 3 rouges : 2 rouges aussi sans ce lot (`n301`, `k713-1215`), 1 citait une ligne que j'ai changée (`aud-d10-fuhrpark-rest`), mis à jour, vert.

**Lot 9 PRÊT** : `c4/app-a4-ressourcen-1223` @ d54c448a97a, posé sur `c4/app-gesamt-1223`. Sans clé, sans migration. Le téléphone du conducteur et du passager dit « Fahrzeug gesperrt » et la raison ; stock libre dans la ville ; raison du besoin de lit (clé `ressourcen:info_1223`, éteinte). Sept points : inventaire, « Lot 9 ».
- Tests au commit 444a83847cf : mes cinq modules, 7 205 verts, aucun rouge. zwillingRegler, Planspiel, gardes, téléphone et assistant : 12 369 verts, 9 rouges, tous les 9 aussi sur la base sans mon travail. Un des neuf venait de mon lot 7 (`audit-schirm-rendu`) : corrigé, vert.
- Les commits suivants (jours sans lit, formulaire en lecture seule) et la base du soir : tests des écrans touchés rejoués, 2 050 verts, 1 rouge (`plan-f11`, assistant ; rouge aussi sur la base). La grande série n'a pas été relancée.

**`c4/a4-direkt-zu-1223` @ eb1763d30c4 : ne pas réunir.** Votre réunion c4788a4ae8e fait déjà le travail.

**Lot 8 PRÊT, branche à part** : `c4/a4-direkt-zu-1223` @ 08230a2c844, à réunir **avec ou après** le socle de Z0 (7eff5570717). Clé de Z0 `ui:direkt_zu_1223`, éteinte. Tests : `gemeinsam` et les gardes de la fiche, 1 064 verts, 1 rouge par lenteur (vert rejoué seul), 1 fichier qui ne se charge pas (`ln-postfach-design-1212`, pareil sans mon travail).

51 défauts trouvés et corrigés (17 + 10 + 12 + 12), dont un par P1-PROJEKTE. Tableau, preuves et images : `inventaire/A4-RESSOURCEN.md`.

**Ce que les gens voient de nouveau**
- Fuhrpark : une voiture attribuée jusqu'à une date le dit, « bis 25.12.2026: Name ». Avant : « niemand zugeordnet » et « frei ».
- Fahrgemeinschaft : un trajet « Problem » montre son motif, et le Zwilling ne dit plus « Alle … passen ».
- Unterkunft : une personne logée pour une partie de ses jours le voit écrit, avec le premier jour sans lit.
- Kraftstoff : la section « Tatsächlicher Verbrauch — von Tank zu Tank » apparaît, dès qu'un véhicule a deux pleins avec le km-Stand. Elle existait mais restait toujours vide. Réparée sans clé ; si le Chef préfère une clé, le dire.
- Kraftstoff, Zuordnung : le motif dit « Ziel der Fahrt » quand il n'y a pas de Schicht.
- Material : une Rückgabe se laisse freigeben quand la sortie ne porte que le nom. Lager-Abgleich : « reicht · danach noch 2 Stück ».
- Mitarbeiter, « Mein Material » : plus de « Alles sauber zurück. » quand il reste du matériel ; pourquoi un bouton est gris est écrit.
- Lecture tombée : Material, Unterkunft, Fahrgemeinschaft et « Mein Material » ne disent plus « rien à signaler » ou « Gerade ist kein Material bei dir ». Ils disent que ce n'est pas chargé.
- Fahrgemeinschaft : la carte « Vorschläge · echte Daten » montre les propositions. Avant, elle disait toujours « nicht gelesen » quand on ouvrait l'écran directement.
- Mitarbeiter : une perte se lit « als Verlust gebucht ». Unterkunft : un loyer trop payé dit combien.

- Unterkunft : le bloc s'appelle « Eingeplant, noch ohne Unterkunft ». Fahrgemeinschaft : « durchgeführt » seulement après le départ prévu.

**Clé éteinte = comme avant. Allumée** (COORD4 : oui) **:** « Zuordnen » commence aujourd'hui, plus au lundi passé. « zuweisen » aussi, et la date se choisit dans « Einzug am ».

**Tests**
- Au commit 87278fe9f79, les cinq modules entiers, zwillingRegler et 274 fichiers de garde : 11 884 verts, 5 rouges.
  - 3 rouges venaient de mots ou de lignes que je venais de changer : tests mis à jour, rejoués seuls, verts.
  - 2 sont rouges aussi sur la base : `n301`, `k713-1215`.
- Après ce commit : ces tests, et le texte d'une cloche Unterkunft (« Seit 7 Tagen », 55 fichiers de tests rejoués, verts). La grande série n'a pas été relancée au commit d6ae7584831.
- Après la réunion : Fahrgemeinschaft, Unterkunft, gemeinsam et les fichiers qui les citent, 3 009 verts, 9 fichiers rouges. Les 9 sont rouges aussi sur `c4/app-entiere-tete-1223` sans mon travail : `entete-alle-1058-c`, `n316`, `n318`, `r3638-tempo-archiv-unterkunft`, `ba01-t42`, `f2-unterkunft-entscheidung-rendu`, `k322`, `nuit1121-datum-schirm`, `r33-entscheidung`. Puis tout rejoué au commit 829d873f873 : Kraftstoff, Fuhrpark, Fahrgemeinschaft, Material, Unterkunft, 7 141 verts et 8 rouges ; zwillingRegler et 274 gardes, 4 086 verts et 3 rouges ; 7 fichiers ne se chargent pas. En plus des 8 de cette liste qui touchent ces modules : `ma-telefon-schaden-ohne-netz-1223`, `audit-schirm-rendu`, `perf-0311/unterkunft-liste`, `n301`, `k713-1215`, `kein-falsches-gruen-1219` ⑦ (`NeuInTeamQuellen.jsx`). Tous rouges aussi sur 6e4abeff5d9 sans mon travail.
- Lot 5 au commit 6f5f9925472 : cinq modules, zwillingRegler, la ville du Planspiel et les gardes, 14 339 verts, 11 rouges, 9 fichiers qui ne se chargent pas. Tous rouges aussi sur 6e4abeff5d9 sans mon travail : ceux de la réunion, et deux bancs du Planspiel qui ne se construisent pas (`ansicht-1222-chromium`, `ville-autopilot-chromium`).
- Lot 6 au commit 48f0c874c89 : Fuhrpark, Unterkunft et les tests qui citent les fichiers touchés, 3 363 verts, aucun rouge nouveau.
- v2 entier, au commit 125553b22e0 : 9 029 verts, 18 rouges. 9 sont rouges aussi sur la base (`lage-desktop-1221`, `ueberwachung-r8`). 9 sont verts rejoués seuls (`c2-cles-2bis`, `registre-1217`, `perf-lauf-worker`, `zugang-c1`) : fichier temporaire disparu ou machine trop chargée.
- Des textes attendus par des tests ont changé avec l'écran. Quatre gardes « ligne à ligne » portent un complément nommé A4 : `sget-ehrlich-1219`, `lexoffice-tab-1212`, `kein-falsches-gruen-1219`, `kein-falsches-gruen-basis-km-1219`.
- Pas joué : la suite entière du dépôt, la vraie base. Teamleiter, Einsatzleiter et Geschäftsführung : première page de ces écrans seulement ; les autres profils pas ouverts.

**Livré à part :** la cloche qui cachait des alertes kritisch, `c4/a4-glocke-kritisch-1223` @ 86deff3feb5, sur h96i 7bed6130f5b.

**Clé `ressourcen:info_1223` allumée** : une cause = une ligne, avec le jour, l'effet et un bouton ; « Alles dazu » donne les sept réponses. Une même voiture sans TÜV tenait 3 lignes, elle en tient une. Avant / après compté : inventaire, « Lot 5 ».

**À trancher :** allumer `ressourcen:info_1223` après le BON ? Je le propose. Et, pour le Chef : une personne sans Führerschein enregistré peut-elle recevoir une voiture (rappel fort), ou le refus d'aujourd'hui reste-t-il ?
- Lot 7, trois séries : au commit 4fafc77065b, Fahrgemeinschaft et zwillingRegler, 2 291 verts. Au 7ee69981341, Material et Planspiel, 7 291 verts, 6 rouges : 4 rouges aussi sur la base, 2 venaient de moi, corrigés. Au 5aabdaf907b, Fuhrpark, Fahrgemeinschaft et les gardes, 2 700 verts, 3 rouges : 1 connu sur la base, 2 venaient de moi, corrigés. Les tests corrigés ont été rejoués seuls, verts ; les séries entières n'ont pas été relancées au commit daf0bf16a5c.

## Lots 11 et 12, 23.12. au soir : `c4/app-a4-ressourcen-1223` @ be1b215a053

- Détail : inventaire, « Lots 11 et 12 ». Pas de clé neuve.
- **Une migration, pas posée : 20261223530000**, retour dans `supabase/rollback`. Sans elle, une cloche pour un profil sans compte va seulement à l'Administrator.
- Tests : Fuhrpark, Fahrgemeinschaft, Kraftstoff, Material et Unterkunft, 7 219 verts, 1 rouge à moi, corrigé. Zwilling, gardes, Planspiel et app du Mitarbeiter, 12 359 verts, 24 rouges : 23 sont rouges aussi sans mes lots, 1 à moi, corrigé. Les deux corrigés ont été rejoués seuls, les séries entières non.
- Pas joué : la suite entière du dépôt, la vraie base. Les propositions de voiture (Fahrzeugbedarf, Zwilling) : par test seulement.
- **À faire par le compte 2** : une ligne dans la page du Planspiel (« für Fuhrpark »), texte exact dans l'inventaire, point 6.
- Reste chez moi : la bande rouge du Kraftstoff répète la ligne du dessous (fichier gelé `KraftstoffLeitstand.jsx`).
- Bilan du soir : 7 points examinés, 5 corrigés, 1 à moitié (Planspiel, attend la page), 1 déjà bon.

## Lot 13, 23.12. au soir : `c4/app-a4-ressourcen-1223` @ 22656d40838

- L'ordre de 19:40 sur Fuhrpark, Material et Kraftstoff, clé `ressourcen:platz_1223` (éteinte, fiche avec retour, sans migration). Mesures et images : inventaire, « Lot 13 ».
- Réuni avec `c4/app-gesamt-next-1223` @ 6a34d38bd87.
- Tests : 19 617 verts, 25 rouges au commit 47b2af6e4a8. 22 sont rouges aussi sur la base, 3 à moi, corrigés ; Kraftstoff entier et les fichiers touchés rejoués, 2 474 verts. Pas joué : la suite entière du dépôt.
- À trancher : toucher `App.jsx` pour replier les Baustellen du Material.

## Lot 14, 23.12. au soir : PRÊT, `c4/app-a4-ressourcen-1223` @ 8ba9fd00e91

- L'ordre de 19:40 sur la semaine du Material, Unterkunft, Fahrgemeinschaft et tout le Fuhrpark. Même clé `ressourcen:platz_1223`, éteinte. Pas de migration. Détail, mesures et images : inventaire, « Lot 14 ».
- **La clé du lot 13 ne s'allume pas sans ce lot** : « Direkt zu : Fahrer wechseln » y était cassé.
- Réuni avec `c4/app-gesamt-next-1223` @ ab3cbbd9952.
- Tests au 6406c5e4a15 : 20 823 verts, 21 rouges, les mêmes 21 sur la base. Au 73c3185c213 (Fahrgemeinschaft, gemeinsam, v2, gardes) : 12 798 verts, 21 rouges : 18 aussi sur la base, 2 à moi, corrigés et rejoués, 1 sous charge (« Krise »), vert rejoué seul.
- Pas joué : la suite entière du dépôt, la vraie base, « Ja, übernehmen » au banc.
- Rouges de la base à donner à leurs auteurs : `verwaltung/UrlaubVoraus` et `koordination/HauptZahl` ne sont pas déclarés dans `audit-schirm-rendu`. Tant qu'ils y sont, ils cachent les oublis des autres.

## Lot 15, 23.12. au soir : PRÊT, `c4/app-a4-ressourcen-1223` @ 79381961d62

- Material en fiches, Kraftstoff : le coût après les demandes, « Ja, übernehmen » joué. Détail : inventaire, « Lot 15 ». Clé éteinte, pas de migration.
- Contient le lot 14 et `c4/app-gesamt-next-1223` @ 084f3df40cb.
- Tests : 17 882 verts, 38 rouges, les mêmes 38 sur la base. La base contient mon lot 13 ; les messages relus ne nomment aucun de mes fichiers. Pas joué : la suite entière du dépôt, la vraie base.
- À décider : le bouton « Szenario … übernehmen » offert à des profils que le serveur refuse.

## Lot 16, 23.12. au soir : PRÊT, `c4/app-a4-ressourcen-1223` @ 8fd04c0f34c

- Le bouton « Übernehmen » du Szenario n'est plus offert à qui le serveur refuse (Fahrgemeinschaft, Einsatzleiter) ; une panne ne le retire pas. Aucun droit changé. Contient le lot 15.
- Tests : 30 verts, et joué au banc avec trois profils. Pas de clé, pas de migration. Pas joué : la suite entière du dépôt, la vraie base.

## Anciens lots de mon domaine, 24.12. : 23 branches décidées ; PRÊT, `c4/anciens-ressourcen-1223` @ 0aff3544c7a

- Registre rempli (`registre/ANCIENS-LOTS-1223.tsv`) : 1 REPRIS, 17 REMPLACÉ, 4 ABANDONNÉ, 1 qui n'est pas ancien (krank-morgen, de Z5).
- Repris : « Noch aktuell » (Unterkunft, Übersicht) ne s'offre plus à Teamleiter et Fahrgemeinschaft, que la porte refuse après le clic. Clé neuve `unterkunft:nachfassen_nach_recht_1223`, **éteinte**, pas de migration. Le 10.11., il a été noté de ne rien changer avant la décision du propriétaire : la clé attend cette décision.
- Posé sur h98-konto 4494228e4d4. Tests : 1 690 verts (Unterkunft), 529 verts (fiches et voisins), 0 rouge. Pas joué : l'écran dans le navigateur, la suite entière.
- « Allumée » dans le registre vient du relevé de la production du 20.12., pas d'une lecture d'aujourd'hui.

## Lot 17, 24.12. : PRÊT, `c4/ressourcen-ungelesen-1223` @ 7ebba436372

- Plan ou personnes non lus : plus aucun trajet mis sur « Problem » à tort, plus d'avis de chauffeur absent à tort, treize phrases fausses retirées. Pas de clé (erreur certaine), pas de migration, `App.jsx` non touché.
- Posé sur h98-konto 8f0c2c781f1. Joué au banc avant et après (quatre profils pour les écritures, Einsatzleiter pour les phrases). Tests voisins : 5 633 verts.
- Rouges déjà là sans mon lot : `n301` ④ (GanzUnten, PlanLink pas dans la liste des portails), `q9-textes-garde` (`ganzUnten.css:6`, .875rem), `band-handeln-1213` ⑥ (81 migrations de paie, 80 attendues).
- Pas joué : la suite entière du dépôt, la vraie base.
- **Pour next-tout (tête B)** : conflits déjà réglés dans `c4/ressourcen-ungelesen-next-1223` @ dd463df8d75 (sur 683ad3103c1), 3 472 tests voisins verts.

## Lot 18, 24.12. : PRÊT, `c4/h98-buero-gelesen-1224` @ b3d3fa799d9

- Posé sur h98-essai 9ed1a0987f6, contient le lot 17. Pas de clé, pas de migration ; `App.jsx` : 4 endroits, nommés.
- Tests voisins : 349 fichiers, 2 rouges déjà là sur la base (`k436` ②, `ma-optionen-1219`). Rejoué au banc avec chefin. Pas joué : la vraie base ; la part 5/6 tourne.

## Lot 19 — PRÊT : c4/oeffnen-schreibt-1224 @ 90ed6f06a2f (contient c4/rouges-drei-1224 @ 88e139d1dc6)
Base c4/h98-essai-1224 @ b57a84fab94. Ni clé ni migration. Retour : retirer la fusion.
Essais : 3 736 joués chez les voisins, 1 rouge : mz-1218 « hôte V2TerrainMa », délai de 240 s dépassé, comme sur la base. À rejouer sur une machine libre. Banc réel : voir l'inventaire.

## Lot 20 — PRÊT, POUR LA PRODUCTION : c4/oeffnen-schreibt-prod-1224 @ 03dd8c42dbb, base b0fc4a154d08 (c2/h99b-1224)
Seulement les corrections du lot 19, plus une neuve : **ouvrir une autre semaine dans le plan, sans aucune panne, fermait 8 vrais faits de cette semaine pour tout le monde** (banc : 8 avant, 0 après). Ni clé ni migration.
À reprendre aussi dans la tête du jour : fusionner cette branche (elle s'y pose sans accroc).
Essais : les rouges restants sont ceux de la base b0fc4a154d08 (replis-statique, gesten-an, brouillon-et-minute, rev-ma-profil, signale, kein-nacktes-lazy, ZentraleBand), réparés pour la plupart dans 90ed6f06a2f ; mz-1218 : délai.

**Migration, APRÈS cette version de l'app** : 20261223684000 (c4/fakten-wieder-offen-1224 @ fd042ff52de, avec inverse et banc). Elle rouvre les faits fermés à tort que plus aucune app n'a mesurés depuis ; le premier navigateur confirme ou referme.
**Avant, en lecture seule** : A4-ZU-UNRECHT-GESCHLOSSEN.sql (combien) et A4-WOCHENBILD.sql (photos de la semaine pas entières). Si « ohne_durchgang_danach » est à 0 partout, la migration ne sert à rien.

## Lot 21 — c4/h98-listen-ressourcen-1224 @ a77c7a978a2 (24.12.)

Sur c4/h98-naechste-1224 @ 9e23fe3b6a8. Pages longues : toutes les pages A4 sous 8 écrans, onglets compris. Aucune clé, aucune migration. Répare aussi la feuille critique illisible de la tête commune (marques de conflit) et deux gardes rouges du téléphone.
Vérifié : 1 512 bancs voisins verts ; reste rouge, déjà avant : ZentraleBand.jsx (nombre de lignes contre h86). Attente changée sur ordre : `ressourcen-css-1222-chromium` (une longue liste défile dans sa boîte au téléphone).

## Lot 22 — « LN fehlt » se fermait à chaque ouverture (24.12.)

- **Production : c4/oeffnen-schreibt-prod-1224 @ 16f4401d10e** (un commit sur 03dd8c42dbb, deux fichiers). **Tête : c4/h98-listen-ressourcen-1224 @ 797d7dc5737.** Aucune clé, aucune migration.
- Cause : « LN fehlt » a deux sources. À l'ouverture, le simple total (4) partait avant la liste précise ; le serveur fermait alors les 4 cas nommés pour tout le monde. 45 s plus tard, la liste les rouvrait. Changer de semaine (ou fermer l'app avant) empêchait la réouverture. Feuilleter n'était pas la cause.
- Mesuré, Chefin, KW 52 → KW 50 par la flèche : avant 4 fermés et 1 total ouvert ; après 0 et 0, sur les deux branches.
- Les profils sans la liste des Leistungsnachweise ne publient plus « LN fehlt » du tout ; leur total reste sur leur écran.
- `A4-ZU-UNRECHT-GESCHLOSSEN.sql` : même règle de Frist que 684000.
- Même tête, lot séparé (adefbea4f4b) : une lecture tombée ne crée plus de faux Aufträge « Funktion fehlt » (24 au banc). Mesure finale à suivre.

## Lot 23 — écritures pendant une panne de lecture (24.12.)

**c4/h98-listen-ressourcen-1224 @ 93448ab07b5** (contient les lots 21 et 22). Aucune clé, aucune migration.

- **Faux Aufträge** : la lecture de la Verwaltung tombe → 24 ordres « Funktion fehlt » pour des gens dont la fonction est connue. Après : 0. Ce qu'un déclencheur trouve pendant qu'une lecture tombe ne part plus ; le passage suivant relit (`src/lib/vernetzung/lauf.js`, une seule place pour tous les déclencheurs).
- **Auftrag déjà là redemandé** : quand un passage n'avait qu'un seul fait, il ne vérifiait pas s'il existait. Il vérifie.
- **Heures d'un cas** (`zwilling_messung_stunden_setzen`) : rien ne part si le plan n'est pas entièrement lu.
- **« Nachweis läuft ab »** : l'événement attend que tout soit relu.

Script de RECETTE (panne-schreiben.js), deux tours sans panne d'abord : Chefin 3 → 1, Verwaltung 1. Il reste `zwilling_vorwarnung_melden`, corps vide : l'app n'envoie aucune donnée, le serveur juge ses propres cas.
Une lecture en panne à la fois, monde inventé : Fuhrpark, Unterkunft, Fahrgemeinschaft, Material (semaine, Stammdaten, Fuhrpark, Unterkunft) et Kraftstoff (semaine, Stammdaten) : 0 cas fermé ; aucune cloche fausse chez Fuhrpark (semaine), Fahrgemeinschaft, Material et Kraftstoff ; cloches de l'Unterkunft non comparées.
Bancs voisins : 735 verts, 2 rouges déjà là avant (kette-v4, schutz-v3).

## Clés encore éteintes de mon domaine (24.12., 06:20)

Lu : carte de la production (`registre/stand-prod.json`, relevée le 24.12. à 05:30) et toutes les fiches Fuhrpark, Unterkunft, Fahrgemeinschaft, Material, Kraftstoff : 247 allumées, 2 à allumer.

| Clé | État | Ce qui manque |
|---|---|---|
| `fix:tank_adressen_bekannt_1224` | **prête** (K7 BON) | la version suivante, puis COORD2 |
| `ressourcen:platz_1223` | **prête dans la tête B** (K7 BON) | pas dans c4/h98-naechste-1224. Porter les neuf commits à part refait les conflits déjà résolus dans la tête B : à prendre avec elle. À rejouer une fois après la réunion, car les listes ont depuis leur boîte (lot 21) |
| `unterkunft:nachfassen_nach_recht_1223` | déjà **allumée** | rien |
| `unterkunft:fristen_server` | absente = elle marche (seul « aus » arrête) | rien, ne pas toucher |
| `zwilling:material_klassement_1213` | retirée, ne commande plus rien (remplacée par `zwilling:q3_konzept_1213`) | rien |

**Cloches de l'Unterkunft pendant une panne** : tous ses écrans, magasin de cloches de la production, cinq lectures tombées une à une (Unterkunft, Verwaltung, Stammdaten, semaine, Anträge). Sans panne : 3 cloches, toutes de documents qui expirent. Avec chaque panne : les 3 mêmes. Aucune fausse, aucun cas fermé. Pas couvert : une cloche propre à l'Unterkunft (Miete, Vertrag), mon monde inventé n'en produit pas pendant cette visite.
