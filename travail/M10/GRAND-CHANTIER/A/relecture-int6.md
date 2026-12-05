# Relecture de l'intégration 6 — mission 17 de M10 (M40-R17, 05.12)

**Branche relue : `m10/a-integration-6-1204` @775c8fa033** (arbre identique à b4e6ca90da). Relectrice indépendante : M40-R17 n'a écrit
ni l'int6, ni ses lots, ni l'int5. Périmètre : seulement les commits qu'A16b et A16c ont écrits eux-mêmes (25 commits sans merge, plus les
résolutions de conflit de leurs merges dans les bancs). Les lots déjà relus ne sont pas relus. Je n'ai rien corrigé.

## Verdict : **GO**, avec une remarque R1 à trancher par M10 avant la pose
Ce qu'A16b et A16c ont écrit tient les trois critères : aucune assertion affaiblie, corps à l'octet, inverses en aller-retour.
R1 n'est pas un défaut de leurs commits. C'est un trou dans le périmètre de la décision 108 : trois inverses de l'int5 ont le même
défaut que les quatre que la décision a gardés (preuve PGlite ci-dessous). La pose elle-même ne joue aucun inverse, donc R1 ne bloque
pas la pose. Il faut seulement le trancher avant que l'int6 soit en prod.

## Contrôles, point par point
| point | commit(s) | constat |
|---|---|---|
| 201980 (décision 71) | 325d31e43b | `netz_verteilung_zustand` = corps de 200500 **à l'octet** + 1 ligne « -- décision M10 71 » (script de comparaison) ; même en-tête (signature, stable, definer, search_path) ; revoke/grant identiques. L'inverse rend le corps de 200500 à l'octet. 200500 et 201980 sont les seules à définir la fonction. Banc a16b-verteilung-paie-vorsicht vert. |
| 201950 régénérée (décisions 96, R2) | 60d434c469, 8bfd9d37a7, cc9e40db34, 65a20b9e20 | ketten = 201910 + 1 ligne T17 ; ausfuehren = **200800** + 1 ligne T17 (décision 96) ; ticken = 200400 + 2 lignes T17 : **à l'octet** tous les trois, en-têtes identiques. Ce sont bien les derniers corps avant 201950 (201990 ne touche que ticken, après). L'inverse rend les trois corps à l'octet. La garde R2 (55000 si ticken porte « -- lot T1-greffe ») est en tête, avant toute redéfinition. Les droits sont gardés par `create or replace` (aucun revoke/grant dans 201950 : c'était déjà le cas). |
| gardes des inverses (décision 108) | 026869b5eb, 65a20b9e20, 6ae682c523, 9bf47d3f5c | 200800⁻¹ (ausfuehren / T17), 201950⁻¹ (ticken / T1-greffe), 201320⁻¹ (R1 : ketten réécrit seulement si son corps appelle encore `netz_verantwortung_marken(`), et les 4 de l'int5 (200400⁻¹, 200230⁻¹, 100000⁻¹, 200000⁻¹ : marques T17 / T1-greffe / T14). Chaque garde est **en tête**, avant tout DDL. Les marques visées existent dans les corps posés (201990 : ticken ×4, fakt_da ×3, aktion_anlegen ×1 ; 200310 : stufe ×1 ; 201950 : ticken ×2). Bancs a16c-inverse-gardes et a16c-ausfuehren-marken : 55000 sans changement, puis passage en ordre inverse strict, puis re-aller = corps d'aujourd'hui. Voir R1. |
| décision 101 (T7, T16, T14) | 21c94d9e6c, d79c49f6e2 | `title` posé seulement quand le bouton refuse (sinon `undefined`, pas d'attribut). Les phrases existent déjà : « Wird gelesen … » (FunktionReglerKarte l.153), « Bitte einen Grund angeben (3–300 Zeichen). » (l.201), `nichts` / `erst` de VERTEILUNG_TEXT, `T.grund_fehlt` (Stufe3VorschlagKarte, même forme que les boutons voisins). AUSNAHMEN reste vide. audit-knopf-ohne-grund vert. |
| décision 107 (sst-) | 4b225a8b98 | **Renommage pur** : le diff de SchrittSteuerung.jsx, `tb-schritt` → `sst-schritt` appliqué, donne le nouveau fichier à la ligne près, plus 1 ligne de commentaire. Plus aucune classe `tb-schritt*` dans src hors commentaire. La feuille tagesbericht.js et la garde styles.test ne sont pas touchées. Une seule empreinte AN change (`KARTE_RE`, la classe de l'ancre) ; les md5 d'AUS ne changent pas. |
| décision 116 (horloge figée) | ab8b66d539 | `vi.useFakeTimers({toFake:["Date"], now: 2026-12-04T12:00Z})` autour du seul monde AUS ; fixture et assertion stricte inchangés. Une garde est **ajoutée** (`tagesbericht_heute() = 2026-12-04`), et `useRealTimers` est rappelé en `finally`. |
| décision 117 (monde team-t2k) | b44c7c9b0a | Infrastructure seule : 200120 est laissée dehors **seulement** quand l'Ablauf est exclu (sinon jouée comme hier). Aucune assertion touchée. |
| INVENTAR de T13 | 94c00eb3d9 | + 200500 et 201000 en « app » (décision M10 (3)) ; aucune assertion touchée. |
| filtre `ohne39` (201970) | 49517fc0d4 | Même motif que M9 pour 000510 et 000520 : le corps n'est ramené à 003400 que s'il est **exactement** celui de 201970. Le contenu de 201970 est jugé par a16-geld-stufe-setzen (vert). Aucune assertion retirée. |
| exclusions netz-echt-alles / anwenden | a6c5d5368a, fb7d6c14ff, merge 729fcb3b9e | Listes finales identiques dans les deux bancs : 000530, 200000, 200010, 200300, 200310, 200320, 200500, 201970, 201980. Ce sont des migrations qui exigent 000520, absentes du monde « base » sans 000520. Le monde comparé (`db`) garde toutes les migrations. Pas d'affaiblissement. |
| accroches S103 de T15 | 39e13db8fe | Lien, groupe « fuehrerschein » et texte du permis seulement sous `fuhrpark:fuehrerschein_d2_1204`. L'edge lit la MÊME carte (une lecture). Sous AUS, même objet (bancs t15-draht, a16b-t15-accroches). La regex de netz-draht-qe ④ suit l'appel enveloppé : la forme exigée reste aussi stricte. |
| décision 62 | c14f129629 | 2 lignes « -- lot T6a (décision M10 62) » : v_rt est null sous AUS (mise à jour seulement sous `netz_signal_regler_an()`), et la ligne n'agit que si le 1er seuil ≠ 60. 201960 à l'octet sur ses 4 corps d'avant (200100, 200110, 20261130020000, 20261130160100). Banc ③ : + 2 assertions. |
| divers | f0d22e9ae1, 936c80a63b, fbca9553c0, 6d247c1671, 20c26c1dda, 114cdf1a8c | TrackerRegister ajouté à VIDE_PAR_DESSEIN (ligne reprise de M11) ; manifeste ausstehend 201950/960/970 ; 2 corrections eslint sans effet ; fiche T6a ; banc ordre de pose (ordre réel = ordre numérique) ; monde de signal-kanal sans 201990. |
| résolutions de merges (bancs) | a0cd06fa8d, 2fbcd99cbd, 95bded1c59, 729fcb3b9e, 5a372f6d49, ac3b2d06cb, 6f5d00a27d | Toutes d'union (listes vertretung NACH, chaînes « dernier corps » de motor-2/3 par numéro décroissant, filtres T14/G2 de geld-stufe1). Aucune assertion retirée. |

## R1 — trois inverses de l'int5 effacent sans bruit des lignes de l'int6 (hors du périmètre de la décision 108)
Mon audit, indépendant de celui d'A16c (B20) : pour chaque inverse ≥ 04.12, les fonctions qu'il rétablit et qu'une migration
**posée plus tard** redéfinit. Ordre de pose : l'int5 entière, puis les 16 de l'int6. En plus des 7 que l'int6 garde, il reste trois inverses de
l'int5 qui rétablissent un corps que l'**int6** repose ensuite :
- **100050⁻¹** rétablit `netz_motor_ticken`, que 200400 (int5) puis **201950 et 201990 (int6)** reposent ;
- **201900⁻¹** et **201910⁻¹** rétablissent `netz_eskalation_ketten`, que **201950 (int6)** repose (+ ligne T17).
Leur seule garde est la clé `zwilling:eskalation_1204`. A16c les avait rangés « à l'intérieur de l'int5 » ; pour 201900/201910, il notait pourtant « ← 201950 ».
**Preuve PGlite** (sonde temporaire, jamais commitée, chaîne entière, clés absentes, transaction annulée), **UTC et Berlin identiques** :
| inverse joué seul | fonction | marques avant [T17, T1-greffe] | résultat | marques après |
|---|---|---|---|---|
| 100050⁻¹ | netz_motor_ticken | [2, 4] | **passe sans erreur** | [0, 0] |
| 201900⁻¹ | netz_eskalation_ketten | [1, 0] | **passe sans erreur** | [0, 0] |
| 201910⁻¹ | netz_eskalation_ketten | [1, 0] | **passe sans erreur** | [0, 0] |
C'est exactement le défaut que la décision 108 vise (« garde 55000 tant que le corps porte la marque d'un lot plus tardif »).
Proposition, à décider par M10 : la même garde (55000 si ticken porte « -- lot T17 » ou « -- lot T1-greffe » ; si ketten porte
« -- lot T17 ») en tête de ces trois inverses, dans l'int6. Il faudrait aussi rejouer les bancs de l'int5 qui jouent ces inverses dans leur
monde, comme pour la décision 108. Hors int6, avant la pose de l'int6, ces inverses restent sûrs : aucune marque de l'int6 n'existe encore.

## Remarques mineures (aucune ne bloque)
- R2. a16c-inverse-gardes ② vérifie qu'il ne reste « plus aucune marque » après l'inverse, mais pas que le corps rendu est celui d'avant à
  l'octet (le re-aller ③, lui, est comparé à l'octet). C'est suffisant pour la garde ; une comparaison à l'octet en ② serait plus forte.
- R3. 201980 : la fiche dit « pour lever la prudence, jouer l'inverse », mais l'inverse refuse 55000 tant que `netz:verteilung_1204` est
  AN. Une fois la clé allumée, il faut donc l'éteindre avant de lever la prudence. À écrire pour M3 dans la fiche.
- R4. Les bancs de lot jouent dans « leur monde » (sans 201950, 201980, 201990…), et la chaîne entière est jugée par les bancs neufs
  d'A16c. C'est cohérent, mais chaque lot n'est plus jugé avec ce qui le suit qu'à travers ces bancs neufs. À garder en tête quand un lot change.

## Bancs rejoués par R17 sur 775c8fa033 (`--maxWorkers=1`, flock, UTC ET Europe/Berlin)
- A, PGlite (10 fichiers : a16c-inverse-gardes, a16c-ausfuehren-marken, a16-verantwortung-motor, a16c-ordre-de-pose,
  a16b-verteilung-paie-vorsicht, a16-signal-regler-waechter, netz-schritt-ende-greffe-aus, netz-signal-kanal, netz-verteilung,
  netz-verantwortung) : **70/70 UTC, 70/70 Berlin**.
- B, PGlite (netz-steuerung-1201, netz-echt-alles, netz-echt-anwenden, zwilling-katalog-1204-pglite, team-t2k anforderungen,
  a16-geld-stufe-setzen, geld-stufe1, t2-starter, signal-schwelle, + la sonde R1) : **145/145 UTC, 145/145 Berlin**.
- C, légers (audit-schirm-rendu, audit-knopf-ohne-grund, styles.test, schritt-steuerung-aus, a16b-t15-accroches, netz-draht-qe ×2,
  signal-regler-karte, verteilung-aus, funktion-regler-aus, stufe3-vorschlag-aus) : **754/754 UTC, 754/754 Berlin**.
- Comparaisons à l'octet : script de R17 (scratchpad), 12 corps (201950 ×3 + inverse ×3, 201960 ×4, 201980 + inverse) : tous OCTET.
- Non rejoués par R17 : Chromium, mesures --seul, passage complet, manifeste, build. Je reprends ici les chiffres d'A16c (p4l, p4s, seul4,
  manifeste 0 écart, build 140) sans les avoir revérifiés.

---
## Addendum — relecture G6 (décision M10 120 = R1 ci-dessus), M40-R17, 05.12
**Delta relu : `m10/a-integration-6-1204` 775c8fa033 → d78e40c894** (avance rapide, 2 commits M40-G6 : 537bb1d787, d78e40c894 ; 6 fichiers).
R17 n'a écrit ni la garde ni les bancs : l'indépendance tient.

### Verdict : **GO**

| point | constat |
|---|---|
| marques = celles de R1 | 100050⁻¹ : `netz_motor_ticken` porte « -- lot T17 » ou « -- lot T1-greffe ». 201900⁻¹ et 201910⁻¹ : `netz_eskalation_ketten` porte « -- lot T17 ». **Exactement** les marques de R1. Même forme que la décision 108 (`pg_proc`, `strpos`, 55000, message « intégration 6 »). |
| place des gardes | Bloc `do $g120$` **en tête** de chaque inverse, avant le refus sous clé et avant tout DDL (lignes 11–14). |
| ① 3× 55000, rouge avant et vert après | Le banc `g6-inverse-gardes`, copié tel quel sur la base 775c8fa033 (copie temporaire, retirée) : **les 3 cas ① rouges** en UTC et en Berlin ; ②③ verts. Sur d78e40c894 : verts. Ma sonde de R1 (passe sans erreur, marques → 0) était le même rouge. |
| ② 34 inverses à rebours = monde SANS | Le banc joue les 34 inverses (int5 + int6) dans l'ordre inverse strict. Il compare alors les fonctions publiques au monde construit sans ces 34 migrations ; aucune marque ne reste. Vert. |
| ③ re-aller à l'octet | Les 34 migrations rejouées dans l'ordre de pose = les fonctions d'avant à l'octet. Vert. |
| bancs de lot : aucune assertion ni borne changée | netz-eskalation : seule la ligne `weltAufbauen` change (monde sans 201950 et 201990, même précédent que la décision 108). netz-eskalation-deckel : seuls des appels `ordnung()` (201990⁻¹ puis 201950⁻¹) sont ajoutés avant `INV`, plus des commentaires ; aucun `expect` ni aucune borne n'est modifié (diff lu ligne à ligne). Les autres bancs qui citent ces inverses ne sont pas cassés : zwilling-eskalation-gleich ne fait que lire le texte, et netz-eskalation-ablauf joue dans un monde sans 201950/201990, donc sans marque T17 dans ketten. |
| temps de deckel ⑤ | Mesuré par R17 (`NETZ_PERF_MESSUNG`, deckel seul sous flock). **Tête : pire cas du passage 738 ms UTC / 694 ms Berlin** (base 775c8fa033 : 665 / 696 ms), sous la borne de 1000. G6 annonçait 514 / 612 ms : mes chiffres sont plus hauts, mais restent sous la borne. |

### Remarque (mineure, ne bloque pas)
- RG6-1. Dans deckel ⑤, `ordnung()` s'exécute **dans** la fermeture chronométrée de la base « sans plafond ». Les inverses entrent donc
  dans la référence des assertions `lecture_plafond_* < lecture_sans_plafond_13`. Sonde R17 (UTC) : 201990⁻¹ + 201950⁻¹ coûtent environ 16,5 ms, et 201900⁻¹ seul environ 2,3 ms, ce qui était déjà dans la référence avant G6. La mesure réelle ne montre **aucun effet** : référence 444 / 441 ms sur la tête contre 460 / 432 ms sur la base, pour une lecture avec plafond de 53 à 72 ms. La marge reste d'un facteur 6. À l'occasion, il serait plus propre de sortir
  les inverses du chronomètre.

### Bancs R17 sur d78e40c894 (`--maxWorkers=1`, flock, UTC ET Europe/Berlin)
- g6-inverse-gardes, netz-eskalation, netz-eskalation-ablauf, netz-eskalation-deckel, zwilling-eskalation-gleich, a16c-inverse-gardes,
  a16c-ausfuehren-marken, a16-verantwortung-motor, a16c-ordre-de-pose : **73/73 UTC, 73/73 Berlin**.
- deckel seul, mesuré : 12/12 ×2 (tête) et 12/12 ×2 (base).
- Base 775c8fa033 + banc G6 : ① 3 rouges ×2 (attendu).
