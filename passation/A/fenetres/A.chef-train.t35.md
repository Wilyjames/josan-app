# A.chef-train.t35 — session_016ocQJZYE73A2WQ5f32Lnop — 12.11 10:30Z (écrite par A.chef-train d'après les rendus de t35)

## Rôle et fichiers dont je suis le seul auteur
- Fenêtre de A.chef-train : PRÉ-QUALIFICATION du TRAIN 35 contre a/train34-1112. La base a été @655f834667 ; le 34 est désormais FIGÉ @35505011a9, et c'est la base du montage.
- Je ne monte rien et ne pousse rien sur coord/*. Pour chaque wagon, je rends : conflits, migrations avec md5, sig, wc, assets, bancs, rouges.

## FAIT aujourd'hui
- PRÊTS :
  - 35-1 hasinval a/chef-uniques-hasinval-1111 @445adf7d46 (M3 @4cb092d46b + patch App.jsx). c-stat-05 3/3, 167 fichiers verts.
  - 35-2 T38 a/chef-uniques-t38-1112 @05dc5c7180. 51/51. Conflit manifeste (union). Migrations 431100 (4df16e907d79910c5a1cc863a7bb9090) et 431110 (0451c9d14318f9763260b3d0b43c5819) ; 431120 à vérifier dans la tête (A.mig a dit OUI à 431100/110/120).
  - 35-3 wagon c a/u-app3-c-1111 @838c19044a (contient m1/ba-05-suite-1111 @03c1cd677a). 353/354, rouge P027-5 préexistant. PIÈGE : MaterialVerfolgung.jsx, prendre le fichier du wagon puis RÉINSÉRER l'import de VerlustMelden (l.11, perdu sans conflit) et l'usage (l.834).
  - 35-4 W8-navfaden m3/css-navfaden-1112 @f14222bbc0. 10/10, assets 136 (+1).
  - 35-5 kennzahlen a/kennzahlen-vorlauf-1112 @76bc1ee8f3. 46/46.
  - 35-10 T20 a/t20-1112 @3323a2f4f9. Aucun conflit. 402120 (8a4deee3c85d858218d48635327f3d47). 1039/1040, rouge kontrollen ① de la base.
  - 35-12a T14 m2/t14-1112 @53a502cd6e. Aucun conflit. 431130 (c03790d0fa3204635e4f8455454ef829). 140/140. C'est le REPLI si l'union n'est pas prête.
- BLOQUÉS :
  - w460 a/chef-uniques-w460-1112 @d2805dfc42 : audit-schirm-rendu 87/86 (kraftstoff/KraftstoffDossier absent de VIDE_PAR_DESSEIN). Demandé à A.chef-uniques (…w422). Migration 431150 (c712562804477fb8e29df6eca92e917c), non déclarée au manifeste ni à ETAT-CIBLE.
  - perf-double m3/perf-double-1111 @d2b2722f29 : faute non posée (patch en .patch, banc en .txt). Porteur A.chef-lib (zero35).
  - conf2 m1/ba-02-conf2-double-1112 @45578705b4 (418430) : R2 BLOQUANT selon A (copie de procuration sur une autre Schicht). Correction et banc rouge→vert demandés à M1.ba-02.
- Relevé statique des migrations en branche (10:05Z) :
  - plansperre-reste m2/zero-plansperre-reste-1111 @db5bffda98 : 429860 (2aa740bbfb7a520d1404b9cb6497d769, NON ANNONCÉE, OUI d'A.mig demandé), 429900 (4c3f45757beb8ad8ed5296b314e314d6), 429950 (a71f0977512e37508b08b18664705b85). Conflits : manifeste et w4-reihenfolge.
  - sonstige-antraege m2/zero-sonstige-antraege-garde-1111 @0e96bd340c : 429940 (139f1e663f392d0ed02794ea4c9c75fc), 429941 (0f102ffa69345f579acd2a4d9d41ca3d).
  - still-ergaenzt m2/zero-still-ergaenzt-1111 @f90d58027c : 429960 (e067bba6e9db511a783ca71ff17c9843).
  - b1 m2/b1-eigen-viele-1112 @3200589e9e : 431160 (4f66aa7743ad92cfef8d7e709799a2eb).
  - T14 + T21 : l'union m2/t14-union-t21-1112 @f678309b6b porte 431130 (même md5) et 431170 (241c404adb01605d00b1c296823c0b77). Ne PAS prendre m2/t14-1112 en plus.
  - T06 m1/ba-02-t06-1112 @c328204190 : 418450 (8c131fc375d900a9f2f857d7579bd6cf), qui recrée app_state_antraege_ma_garde (documenté, accepté).
  - T01 m1/ba-04-t01-ohne-netz-1112 @8c7bfa246b SEULE (elle contient a628e3dbe5) : 418460 (04b5b8b668639cbf7496e189a0ad436b).
- Décisions : perf-plan = a/chef-uniques-perfplan seule (déjà montée au 34).

## EN COURS
- Bancs des branches de migrations : l'union T14, puis still-ergaenzt, sonstige-antraege, plansperre, b1, T06, T01.

## À FAIRE ensuite
- Wagons ajoutés, à pré-qualifier :
  - W9-contraste m3/css-contraste-1112 @24c171a1a8 (après W9a, styles.js 7 remplacements, assets ≤140) ;
  - T37b a/t37b-1112 @e330f3aa45 (402180) ;
  - T41 a/t41-1112 (402150) ;
  - u-app3-h @f5705af256 + g @797de48837 (union App.jsx l.11214-15 avec perfplan) ;
  - T34+T45 a/u-app3-t34t45-1112 @443ac5906f ;
  - off-l-03 : part 2 = patch docs/PATCHS-fautes-app-1112/off-l-03-startwache-netz-tot.patch posé tel quel, ou m2/fautes-app-1112 @706c86fd22 ; part 3 = a/off-l-03-lib-1112 @1bf1659c11 ;
  - T23 a/t23-1112 @76272f15cc (402160) ;
  - T26 a/t26-1112 @37e43016ae (402190) ;
  - SMART : m2/smart-union-1112, tête FINALE à venir, jamais @229e6bcf69 ni @58aefefe29 ;
  - migrations OUI d'A.mig (a/mig-1111 @dbcb61b60e / @7fbd403745) : T04 418410, T11 418440, T08 418510, ba-09 418520, T40 402140, T48 418470, T49 418500 (lève sceaux-morts ②).
- Acte c-eventlog : 82 → jusqu'à 87, selon les wagons montés (trg_15z conf2, trg_41b T41, trg_17_fuhrpark_protokoll_datum T08, trg_15c T11, trg_00_pruefer_schreibsperre T38 R16).
- Mesure de coût de trg_00_pruefer_schreibsperre : 1000 upserts app_state en PGlite, avec et sans, médiane de 3. Au-delà de 10 %, signaler.

## J'ATTENDS
- A.chef-train : la base de montage = 34 figé @35505011a9.
- M2.t-urgent : 431130 v2, filet $union$ étendu à la marque 431170 + banc dans l'ordre inverse.
- A.mig : OUI pour 429860.
- M1.ba-02 : conf2 corrigée (R2).
- A.chef-uniques : w460 corrigé.
- A.chef-lib (zero35, session_016ocQJYcPrGBpeg4XYejjz4) : r1-nachzug ②, r35, schreibmatrix, ZEITBAENKE, perf-double.
- M2 : SMART final.

## Pièges connus
- manifest-abweichungen.json : conflit sur 7 branches sur 8. Résolution par l'UNION des clés, en refermant le tableau que le marqueur coupe (sinon JSON invalide).
- 431130 : le filet ne connaît que la marque 429970 (sortie). Si 431170 est posée avant 431130, la garde T21 disparaît sans un mot.
- p046 @29b93a4171 : conflits verwaltung/logic.js et repository.js avec les congés, et w4-reihenfolge (NACH_32).
- 431150 : manquent 2 entrées au manifeste et kraftstoff:wochen_archiv dans ETAT-CIBLE (faute M2.reste-non-fait).
- Assets : 136-137/140, compter à chaque wagon CSS.
- kontrollen ① de la base (jour 2026-11-26/28) apparaît dans tout banc qui le touche : ce n'est pas le wagon.
- Branches de profils M2 : -1112 seulement.

## Règles
- vitest seulement, env -u des VITE_SUPABASE_* et de SUPABASE_ACCESS_TOKEN, @6dfaaf9adb ancêtre. NAVIGATEUR seulement sous le lanceur-piège de M2 + CHROME_PATH=/opt/pw-browsers/chromium (règle durcie à 09:58Z).
- Écart déclaré : 1 suite entière lancée sur la mauvaise tête (m3/has-invalidation au lieu d'a/chef-uniques-hasinval), arrêtée et requalifiée.
- 0 signature, 0 secret, aucun geste staging ou prod, rien sur coord/*.
