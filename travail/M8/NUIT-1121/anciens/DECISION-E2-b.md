# DECISION-E2-b — les 4 autres ROUGES de MESURE-E2 (n°61, 64, 68, 85), à trancher par M3

Préparé par M8.css-mobile, en lecture seule, sans code. Prod = 726322de76. Méthode pour chaque n° :
- branche comparée à la prod ;
- les bancs de la PROD (leurs copies réécrites) joués sur la prod ;
- la carte read_from du 20.11 (travail/M6/carte-prod-1120.txt) lue.

**Les quatre sont ABSORBÉS en prod, avec bancs verts.** Chaque rouge mesuré vient d'une copie ancienne du banc : clé non forcée, ancien numéro de migration, épingle de texte réécrite depuis, ou défaut du banc lui-même.

## n°61 — m2/hotfix-ln-zeitraum-1111 @6da4d2d25e (2 bancs, 33 essais)
- **Ce que le banc exige.** Le Leistungszeitraum réglé par Baustelle (Woche / Je Tag / 2 Wochen / 2 Monate) découpe LN et Checkliste par période. Le Tankbeleg va au LN de SA période.
- **Remplaçant en prod : OUI, 35dbeb8fa1** (14.11, t41 C-LN-a, P3 P74, cherry-pick de m5/t41-ln-a-1114-r). Il apporte leistungszeitraumZuordnung.js (identique à l'octet), LnZeitraumEinstellung.jsx et lnwPlanEingaben.js, sous la clé `ln:zeitraum_baustelle`. Cette clé est **"an" dans la carte prod**.
- Les deux bancs sont en prod sous le même chemin (src/__tests__/hotfix-ln-zeitraum-1111/), avec une « RÉÉCRITURE DÉCLARÉE » qui force la clé AN. **Sur 726322 : 33/33 verts.**
- Les 6 rouges mesurés viennent de la copie de la branche : elle ne force pas la clé, et planAbleiten ne lit le réglage que sous la clé.
- **Recommandation : ABANDONNER** (absorbé).

## n°64 — a/u-app3-fzteam-1112 @4568b863f0 (6 bancs, 38 essais)
- **Ce que le banc exige.** La vue fzteam (les Fahrzeuge du Teamleiter, en lecture seule) : route, entrée NAVG filtrée, ansicht.fzteam, lecture serveur team_fahrzeuge.
- **Remplaçant en prod : OUI, b691f1e98d** (12.11, décision du propriétaire 14:18Z, voie (b) / option (B) de M2), plus 5c040ea241 (épingle NAV réécrite, déclarée).
  - App.jsx route fzteam ; roles.js ; TeamFahrzeuge(.jsx|Ansicht.jsx), teamDerWoche.js, teamFahrzeugeLesen.js.
  - Les migrations sont **renumérotées** 20261113432730_m2_fzteam_ansicht et 20261113432740_m2_fzteam_team_fahrzeuge_lesen (au lieu de 1112431250 / 431260). C'est pourquoi la mesure ne les trouve pas.
  - Le hotfix `ui:fzteam_leer_klartext_1119` est "an" dans la carte.
- Bancs prod (u-app3-fzteam-1112/*, sim5-t11-decisions, sim5-teamleiter-nur-lesen) : **77/77 verts.**
- Les +4 rouges « avec carte » de la mesure (ba05-terrain-fotos) sont des fixtures sans Übergabeprotokoll complet. Ils ne relèvent pas de fzteam.
- **Recommandation : ABANDONNER** (absorbé).

## n°68 — m2/zero-ein-fix-stunden-1111 @a000822ffa (3 bancs, 130 essais) — LA MIGRATION ABSENTE
- **Ce que le banc exige.** À `stunden_ohne_plan_write` EIN, un compte Disposition qui porte aussi une fiche Mitarbeiter écrit SES heures (ist / wa / conf / conf2 / durchfuehrung / anwesen) sans 42501. Migration 20261111428600_lot_l_stunden_eigene_fiche_wie_mitarbeiter.
- **La migration est DÉJÀ REMPLACÉE en prod, sans pose nouvelle à décider.**
  - Elle est dans 726322 sous **20261113433300_lot_l_stunden_eigene_fiche_wie_mitarbeiter.sql**, posée par **6dec298e86** (14.11, « t40 SQL du 40 (v2) · A.mig », décision M4 P04–P07, NUMEROS.md).
  - Corps **identique ligne pour ligne** (diff : seules 3 lignes d'en-tête ajoutées, md5 601aafdc cité). Renumérotée pour s'appliquer après 432530, qui redéfinit app_state_schreibbar.
  - L'interrupteur qu'elle lit, `stunden_ohne_plan_write`, vaut **"ein" dans la carte prod**, et cette migration compare à 'ein' : elle est donc active.
  - 20261111428600 ne doit **jamais** être posée : elle doublerait 433300, dans le mauvais ordre.
  - Je n'ai aucune lecture SQL : vérifier que 433300 est appliquée en base relève de M6 (schema_migrations). Ce n'est pas une décision de pose.
- Bancs prod (src/__tests__/zero-preuve-ein-1111/*, qui citent 433300) : **170/170 verts.**
- La mesure exige aussi « l'inventaire audité des plumes directes » (App.jsx / PlanEdit au 11.11). Ces épingles de lignes ont expiré, et la prod les a réécrites.
- **Recommandation : ABANDONNER** (absorbé).

## n°85 — mises-a-jour-374-379 @b4b2c130ba (5 bancs, 49 essais)
- **Ce que le banc exige.** Wortlaut 374 / 375 / 379 : la Schicht incomplète se nomme (.wm-unvollstaendig), le jour se duplique, Früh / Spät / Nacht / « rund um die Uhr » sur la même ligne, les groupes « Zu tun ».
- **La TypeError NE RÉVÈLE AUCUN DÉFAUT EN PROD.** C'est un défaut du banc lui-même, à sa ligne 34 :
  `expect(new Set(w.blocks.filter(…).length)).toEqual(new Set([3]))` construit `new Set(3)` à partir d'un NOMBRE, qui lève toujours « number 3 is not iterable », quelle que soit la prod.
  - La signature de spurenAnlegen(week, bi, gewuenscht) est inchangée depuis e28c4b1117.
  - La prod a corrigé ce banc dès **d6871d4332** (07.10) : `expect(….length, "trois Kästen sur la même ligne").toBe(3)`, VERT. La branche (base 4fb68befca) porte l'ancienne copie.
- **Les 3 épingles de texte sont réécrites en prod**, et le comportement est vert :
  - `.wm-card.wm-unvollstaendig{border:2px solid #7F1D1D` → le jeton `${C.bordeaux}` plus tokens.js (b233962548, 26.10, P18 palette) ;
  - `JSON.stringify(jetzt)!==JSON.stringify(u.nachher)` → `form(w,jetzt)!==form(w,e.nachher)`, comparaison sur la forme stockée ;
  - la feuille « dupliquer le jour » est étendue (④ du dimanche au lundi suivant, concept §5.6 / §8.2).
  - L'essai « cinq traductions » a été retiré par 18fa24bc4c (26.10, « Regressionsbank nur-deutsch »).
- Bancs prod (les 5 mêmes chemins) : **53/53 verts.**
- **Recommandation : ABANDONNER** (absorbé ; Wortlaut 374 / 375 / 379 vivant et prouvé par les bancs de la prod).

Note de manipulation : pour le n°61, j'ai brièvement écrasé puis restauré (git checkout HEAD) les bancs prod de hotfix-ln-zeitraum-1111 dans ma copie locale. Rien n'a été commité ni poussé, et l'arbre est propre.
