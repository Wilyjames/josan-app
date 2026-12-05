# Relecture de l'intégration 7 (M40-R17, 05.12) — D55

**Branche relue : `m10/a-integration-7-1204` @5b9e71d74f**, base `m10/a-integration-6-1204` @230e947068 (décisions M10 111 et 115 ; M40 D43).
Relectrice indépendante : R17 n'a écrit ni l'int7, ni T3-bis, ni T6a-bis, ni T15-bis, ni D43. Le contenu des lots, déjà relu, n'est pas
relu ici. Je relis seulement ce que l'intégration a écrit : 3 merges, le banc de chaîne 277b58100a, et D43 5b9e71d74f. Je n'ai rien corrigé.

## Verdict : **GO**, avec une remarque R1 à trancher par M10 (même famille que D43, ne bloque pas la pose)

## Contrôles
| point | constat |
|---|---|
| merges et résolutions | Seuls 4 fichiers diffèrent des deux parents d'un merge : ETAT-CIBLE.md (0bfb941d05, b75cef3e84), ETAT-CIBLE.json (b75cef3e84, 0705c54194), manifest-abweichungen.json et vertretung-pglite (b75cef3e84, 0705c54194). Mon script compare ligne à ligne, ou entrée à entrée pour le JSON, et le nom de migration à nom de migration pour NACH. **Aucune entrée ajoutée par un côté n'est perdue, aucune entrée n'est inventée.** NACH : 172+172 → 174, puis 174+175 → 179, sans doublon, triée. Tous les autres fichiers des lots sont pris tels quels. |
| 201910 | Le blob `11a631ab65` est **identique** dans l'int7, dans l'int6 @230e947068 et dans l'int6 @775c8fa033 (md5 bcd0d915…). L'ancien a35f9cdcdb (md5 ff61ff96…) n'est pas revenu. Le banc de chaîne ① le vérifie (md5, refus de l'ancien md5, marque « Décision M10 n° 82 », plus de 5 lignes « -- lot A1b »). |
| ordre et numéros | 7 migrations neuves : 202100–202140 (minute 21, %15 = 6) et 202210–202220 (minute 22, %15 = 7) ; aucune n'est dans {0, 1, 14}. Aucun numéro en double sur la chaîne. Elles suivent 201990 directement et précèdent 300000. |
| aucune migration posée réécrite | `git diff 230e947068 5b9e71d74f -- supabase` : **ajouts seulement** (7 migrations, 7 inverses, le manifeste). Aucun fichier existant de `supabase/migrations` n'est modifié. |
| D43 : 202110⁻¹, 202120⁻¹, 202130⁻¹ | Les gardes sont dans le bloc `do $inv$`, après le refus sous AN et **avant tout DDL**. La signature visée, `netz_plan_server_fakten(date)`, est la bonne (`p_heute date`) : `to_regprocedure` ne rend donc pas null, et la garde n'est pas morte. Les marques sont les vraies : le corps posé par 202140 porte « -- lot T15-bis (S57/S90/S70/S80, 2021x0) », une fois chacune. 202110⁻¹ réagit à S90, S70 et S80, 202120⁻¹ à S70 et S80, 202130⁻¹ à S80. Banc ⑤ : les 3 donnent 55000, sans changement ; rouge avant la garde selon le rapport d'I7. Banc ④ : à rebours = monde SANS les 7, et re-aller à l'octet. |
| aucune assertion affaiblie ; AUS = hier | L'intégration n'ajoute que des bancs (le banc de chaîne et ⑤) et des entrées de liste. Les empreintes AUS de T3-bis et de T6a-bis ont été prises sur l'int6 nue avant fusion, et les md5 sont égaux (rapport I7 §5) ; leurs bancs AUS sont verts chez moi. |

## R1 — 202100⁻¹ n'est pas gardé : joué hors ordre, il efface sans bruit S57 à S80
D43 a durci 202110⁻¹, 202120⁻¹ et 202130⁻¹. **202100⁻¹** n'a que le refus sous AN, alors qu'il **supprime**
`netz_plan_server_fakten` et 8 fonctions auxiliaires `netz_plan_js_*` / `_sid` / `_fnv1a`…, que les règles posées plus tard (202110–202140) utilisent ou reposent.
**Preuve PGlite** (sonde temporaire, jamais commitée, chaîne entière, clé AUS, transaction annulée), **UTC = Berlin à l'octet** :
- avant : `fakten` présent, `netz_plan_s80_fakten` présent, `netz_plan_js_text` présent, 31 fonctions `netz_plan_*`, et
  `tagesbericht_netz_ereignisse_plan` appelle `netz_plan_server_fakten` ;
- 202100⁻¹ joué alors que 202110–202140 sont posées : **passe sans erreur** ;
- après : `fakten` absent, `js_text` absent, il reste 22 fonctions `netz_plan_*`, dont **s80_fakten, désormais orpheline** (elle appelle des auxiliaires
  supprimés). Le Netz revient au corps de 900800, et les règles S57, S90, S70 et S80 sont perdues sans un mot.
C'est le défaut que visent la décision 108 et D43, sur le seul inverse de T15-bis que D43 n'a pas listé.
Proposition à M10 : en tête de 202100⁻¹, la même garde 55000 si `netz_plan_server_fakten` porte une marque « -- lot T15-bis (S57 | S90 | S70 | S80, …) ». Ou, plus simple, s'il existe encore `netz_plan_s57_fakten(date)`. Le banc ⑤ prendrait un 4e cas.
202140⁻¹ est le dernier et n'a rien à protéger. 202210⁻¹ et 202220⁻¹ ne suppriment que leurs propres objets, que personne ne repose.

## Zones de conflit de la refusion sur l'int6 finale (775c8fa033, puis G6) — signalées, non faites
1. **Texte** (`git merge-tree` 775c8fa033 × 5b9e71d74f, sans worktree) : **un seul conflit**, dans `vertretung-pglite.test.js` (NACH : l'int6 a
   ajouté 20261204400000 par la prod b00df8f9fd ; l'int7 a ajouté 202100–202220). La résolution est une union triée. Le manifeste et ETAT-CIBLE fusionnent tout seuls.
2. **Sens : `a16c-ordre-de-pose-1204-pglite` (int6, absent de la base de l'int7) cassera au montage.** Son monde B est
   `weltAufbauen({ ohne: INT6 })` puis les 16 de l'int6. Après la refusion, les 7 de l'int7 seraient jouées DANS le monde sans l'int6. Or **202210
   refuse 42883 sans `netz_signal_regler_tage/_prio/_an`**, qui viennent de 200700 (int6, T6a), et 202220 exige `netz_signal_regler_leitung` (200700).
   La refusion doit donc placer l'int7 après l'int6 dans ce monde : `ohne: [...INT6, ...INT7]`, puis INT6, puis INT7. Il faudra le dire dans la refusion.
   C'est un ajout de liste, sans assertion touchée.
3. **G6** (gardes de 100050⁻¹, 201900⁻¹ et 201910⁻¹) : aucun fichier en commun avec l'int7, rien à craindre. Le banc ④ de chaîne de l'int7 joue
   seulement les 7 inverses de l'int7 : il ne rencontre pas ces gardes.
4. Rien à ajouter à l'INVENTAR de T13 (94c00eb3d9) : aucune des 7 migrations n'écrit d'Ablauf au sens de `SCHREIBT_ABLAUF` (vérifié).
   Le monde team-t2k (b44c7c9b0a) exclut déjà les « _netz_ », et les 7 en sont.
5. Pose : comme dans l'int6, les numéros 2021xx et 2022xx sont plus petits que 300000 et 400000, déjà posés en prod. M3 pose donc dans
   l'ordre réel (int6, puis int7), pas dans l'ordre numérique de l'outil. C'est à rappeler dans la demande de pose.

## Remarques mineures
- R2. Le banc ⑤ joue les inverses hors transaction. Ce n'est un problème que si une garde manquait, et la photo d'après l'attraperait.
- R3. Le rapport d'I7 (§3) dit « aucun lot plus tardif dont un inverse effacerait la marque » entre lots : c'est exact. À l'intérieur de T15-bis, D43 a
  traité trois inverses sur quatre (voir R1).

## Bancs rejoués par R17 sur 5b9e71d74f (`--maxWorkers=1`, flock, UTC ET Europe/Berlin)
- Chaîne et lots, 16 fichiers : integration-7-kette-pglite, m10-t15bis/* (plan, s22, s57, s70, s80, s90, draht), m10-t6abis/* (seuils, material-lage),
  t6abis-aus, signal-einmal-kanaele (lib et AUS), vertretung-pglite, a16-signal-regler-waechter, plus la sonde R1 : **149/149 UTC, 149/149 Berlin**.
- t12-etat-cible-pglite : **6/6 UTC, 6/6 Berlin**.
- Non rejoués par R17 : les 533 voisins, le Chromium T3-bis, le manifeste, le build et eslint. Je reprends les chiffres d'I7 (5305/5305 ×2, 0 écart, 140, 0 erreur) sans les avoir revérifiés.
