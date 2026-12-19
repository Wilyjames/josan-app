# Preuve de lecture — etude-3.md · 1060 lignes lues sur 1060 (`wc -l` = 1060)

Fichier : `/tmp/claude-0/s/431028195639/scratchpad/bus/docs/plan-1217/coord-compte1/controle/etude-3.md`
Lu avec l'outil Read en 7 morceaux consécutifs, sans trou, de la ligne 1 à la ligne 1060. Aucun autre fichier ouvert.

## Plages lues et faits cités

| Plage lue | Fait précis cité (avec numéro de ligne) |
|---|---|
| 1-150 | l. 29 : le Planspiel en prod relit **une seule chose** (les dossiers en cours) **toutes les 60 secondes** ; l. 58 : `quellenLesen` fait 14 lectures en parallèle (`quellen.js:46-54`) ; l. 136 : `host/planspiel.gen.js` fait 17 066 lignes, généré par `scripts/planspiel-1215/app-bauen.mjs`. |
| 151-300 | l. 151 : `stadt/motor-echt.gen.js` figé au 2026-12-15T14:34:17Z ; l. 240 : canal ① `app_state_signal` mesuré à « +0,3 s » ; l. 248 : « 43 % der DB-Zeit = realtime list_changes » quand 61 tables étaient publiées. |
| 301-450 | l. 355 : « 83 / 83 rangés » (dossiers `src/modules/**`) ; l. 373 : concept V2 `JOSAN-Jumeau-numerique-V2.md` révision 2.1 du 15.12.2026, lu l. 1 à 1801 ; l. 415 (CV:958) : la ville ne doit pas devenir un second producteur d'alertes. |
| 451-600 | l. 480 : `anschlussLesen` sur K seulement, clé `concept:v2_echte_daten_1217` → AUS ; l. 539 : `zwilling_auftraege_lesen` et `zwilling_ablauf_stufen_lesen` absents du relevé, ajoutés au lot E1 (décision du 18.12.) ; l. 559 : `read_from.verlauf` = `tables`, `verlauf:kv` = `aus`, `verlauf:ganz` = `an`. |
| 601-750 | l. 605 : total visé ≈ 3 à 5 s geste → ville, à prouver par mesure ; l. 614 : pire cas théorique 15 profils × 30 relectures/min = 450 lectures/min ; l. 737 : clé neuve `planspiel:jumeau_live_1218` livrée AUS. |
| 751-900 | l. 772 : `MAX_ASSETS = 140` (`public/sw.js:38`), mesuré 139 le 16.12. ; l. 766 : `MeinZwilling.jsx` figé à 268 lignes ; l. 880 : E5 « Les quartiers V2 réels » = 24 Std. |
| 901-1060 | l. 993 : total des lots = **113** Std., aucune migration ; l. 1002 : `src/modules/planspiel1215/**` = 96 fichiers ; l. 1060 : « Aucun fichier de paie ouvert. » |

## Ce qui reste à faire / décisions ouvertes

1. **l. 798 (E0)** : savoir quand **K** est posée en prod (E5 dépend de `src/modules/v2/anschluss/**`, K seulement) — ouvert.
2. **l. 799 (E0)** : savoir quand **P1** (pupitre) est posé (E6 réutilise ses lectures) — ouvert.
3. **l. 900-904 (E5)** : faire **valider par la fenêtre V2-RACCORD** que le Planspiel passe `fuhrpark`, `unterkuenfte`, `material`, `vertretungsplan`, `katalog` à `anschlussLesen` ; sinon garage, maisons d'hôte, entrepôt et mairie restent « nicht gelesen ».
4. **l. 893-896 (E5)** : brancher les « juges » (`qualifikationFuer`, `abwesenheitAm`) sans tirer la paie — travail de V2-RACCORD ; sans eux, aucun verdict « bereit ».
5. **l. 770** : « E6 et E3 portent chacun une **décision** à prendre avant de coder » (pour E6 la décision du relevé est prise, l. 921-922 ; celle d'E3 n'est pas nommée explicitement).
6. **l. 545-548 (D.2 ⑵)** : exception discutée (lot facultatif) — nouveau déclencheur si la mesure montre que ① ne réveille pas un domaine qui écrit **seulement** au Verlauf ; décision ouverte, dépend d'une mesure.
7. **l. 603, 604, 605, 615-616, 859-860** : latence `verlauf_seite`, calcul + peinture, total 3-5 s et charge (lectures/min) **non mesurés** ; mesure staging obligatoire (E3, E9) avant d'allumer.
8. **l. 775** : remesurer `MAX_ASSETS` (139/140) au lot E1 sur la prod du jour.
9. **l. 618** : taille du tampon du fil en mémoire — « proposition : 200 », pas encore fixée.
10. **l. 744-745, 955-956** : suppression effective des fichiers figés seulement après plusieurs jours AN sans retour arrière ; banc `app-pruefung-1215.test.js:93-104` à changer ce jour-là (l. 791, 950-951).
11. **l. 771, 283, 292, 318, 439, 553, 642, 693, 718** : « paie : à vérifier par la fenêtre B » — vérification déléguée, non faite ici.
12. **l. 637** : une « ville du Mitarbeiter » n'est pas proposée (hors ordre) — choix à confirmer par la Chefin si souhaité.
13. **l. 974-976 (E10)** : allumage progressif (staging → un profil Leitung → bureau) et critères d'arrêt ; seuil de « charge acceptée » à fixer.
14. **l. 995-996** : estimations (113 Std.) hors attente des poses K et P1.
15. **l. 1035-1036, 1041** : couverture partielle honnête — lignes générées de `schicht-kern.js` (l. 13, 843), `schicht-netz.js` (l. 19, 21, 23, 116), `schicht-verbindung.js` l. 6 et `RECHTE-MATRIX.md` après l. 60 non lues ligne par ligne par l'étude.
16. **l. 797, 800, 801** : déjà tranchés (mode Verlauf, relevé garde ③, noms de clés) — fermés, rappelés pour mémoire.
