# PROGRAMME D'ALLUMAGE — M1.allumage, 13.11 16:05Z (ordre M4 …qnjw, OK propriétaire …e3di)

M4 exécute TOUTES les écritures app_config. Outil : `node scripts/v10/balayage/sql-mondes.mjs <staging|production> "<sql>"` (cwd = REPO).
Pour chaque geste : sonde AVANT → écriture → sonde APRÈS → `err24.mjs <monde> 0.3` à +15 min → ligne au registre. STAGING d'abord, PROD ensuite.
Règle DÉJÀ : si la sonde AVANT montre déjà la valeur EIN, la clé sort de l'écriture ET du retour.
SQL complet et commenté : branche m1/allumage-1113 @71fa63451f, docs/ALLUMAGE-37/LOT-NACH-PROD-37.sql (lot 1) et LOT-2-NACH-PROD-37.sql (⑤ 315, ⑦ 334, ⑧ arbzg_tor).

## 0. Déclencheur commun : la PROD DU 37
Prod aujourd'hui @5e92b454df. Tête candidate a/train37-1113 @3bba51ba4b (16:00Z).
Le 37 change src/modules/assistent et src/modules/smart (dont josanSchalter.js) → AVANT tout allumage, rejeu des bancs de rendu
sur le SHA DE PROD DU 37 (M1.allumage prépare les arbres de merge, nav37 joue) :
- rendu-37 21 its + postfach-334 7 + dokumente-315 4 (m1/rendu-37-1113) ;
- vorwarnung 25 + lernen 7 + lot2 9 (m1/rendu-vorwarnung-1113).
Vert partout = feu vert des étapes 1 à 4. Un rouge = la clé concernée sort, les autres continuent.

## 1. T+0 après la prod du 37 et le rejeu vert : LOT 1 (12 clés) — OK propriétaire 15:55Z
Staging puis prod, même SQL. En STAGING, staffelstab_lage, dauerauftrag_server, radar_lage et josan.ma_heute sont déjà « ein » depuis 05:03Z (registre l.285) : règle DÉJÀ, sans effet sur le résultat.
```sql
-- sonde AVANT / APRÈS (attendu AVANT ∅, APRÈS = colonne ein)
select k, coalesce((select value->>k from public.app_config where key='read_from'),'∅') as wert from unnest(array['ma:plan_nur_echter_storno','komm:anfragen_nur_mit_recht','smart.zwilling_woche','smart.ma_pastille','josan.ma_heute','smart.morgen_abend','smart.kette_kompass','smart.vorschau_kette','smart.staffelstab_lage','smart.radar_lage','smart.ziele_44','smart.dauerauftrag_server']) as k;
-- allumer (une écriture)
update public.app_config set value = value || jsonb_build_object('ma:plan_nur_echter_storno','an','komm:anfragen_nur_mit_recht','an','smart.zwilling_woche','an','smart.ma_pastille','ein','josan.ma_heute','ein','smart.morgen_abend','ein','smart.kette_kompass','an','smart.vorschau_kette','an','smart.staffelstab_lage','ein','smart.radar_lage','ein','smart.ziele_44','ein','smart.dauerauftrag_server','ein') where key='read_from' returning value;
-- RETOUR
update public.app_config set value = value - array['ma:plan_nur_echter_storno','komm:anfragen_nur_mit_recht','smart.zwilling_woche','smart.ma_pastille','josan.ma_heute','smart.morgen_abend','smart.kette_kompass','smart.vorschau_kette','smart.staffelstab_lage','smart.radar_lage','smart.ziele_44','smart.dauerauftrag_server']::text[] where key='read_from' returning value;
```
Qui perd quoi (registre) : seule komm:anfragen_nur_mit_recht (326) est classe C — Teamleiter et QM perdent « LN prüfen » et « Bewerten » dans Team › Anfragen ; écrans LN et Stellungnahme restent lisibles ; aucun droit serveur ne change.

## 2. T+15 min (err24 du lot 1 propre) : postfach:domaenen (334) — OK propriétaire 15:55Z
```sql
select coalesce((select value->>'postfach:domaenen' from public.app_config where key='read_from'),'∅');   -- attendu ∅
update public.app_config set value = value || jsonb_build_object('postfach:domaenen','an') where key='read_from' returning value->>'postfach:domaenen';
-- RETOUR
update public.app_config set value = value - 'postfach:domaenen' where key='read_from' returning coalesce(value->>'postfach:domaenen','∅');
```
Classe A, personne ne perd rien.

## 3. 315 dokumente:ma_beteiligt_schluessel — CONDITIONNEL (OK propriétaire 15:55Z, mais les conditions décident)
Conditions, TOUTES : migrations 432390 (verrou ACCESS EXCLUSIVE → heures creuses) et 432400 posées par A.mig ; sonde de cohérence = 0 ;
et (condition de M2) 30 min après la bascule du filtre 431340, dokumente_ma_koepfe_lesen encore > 150 ms. Si ≤ 150 ms : la clé n'apporte rien, on ne l'allume pas.
```sql
select coalesce((select value->>'dokumente:ma_beteiligt_schluessel' from public.app_config where key='read_from'),'∅');   -- attendu ∅
select count(*) as abweichend from public.dokumente_kopf_zeile where beteiligt is distinct from public.dokumente_kopf_beteiligt_schluessel(kopf);   -- attendu 0
select calls, round(mean_exec_time::numeric,1) as ms from pg_stat_statements where query ilike '%dokumente_ma_koepfe_lesen%' order by calls desc limit 3;
update public.app_config set value = value || jsonb_build_object('dokumente:ma_beteiligt_schluessel','ein') where key='read_from' returning value->>'dokumente:ma_beteiligt_schluessel';
-- RETOUR
update public.app_config set value = value - 'dokumente:ma_beteiligt_schluessel' where key='read_from' returning coalesce(value->>'dokumente:ma_beteiligt_schluessel','∅');
```
Classe B : serveur seul, réponse identique à AUS. Banc dokumente-315 4/4 vert.

## 4. T+30 min (err24 du 334 propre) : josan.vorwarnen — OK propriétaire 15:55Z
État prod (sonde M1 12:41Z) : "aus" (clé PRÉSENTE). Le retour remet donc "aus", pas `value - clé`.
Condition : vorwarnung-rendu 25/25 vert sur le SHA DE PROD DU 37 (étape 0).
```sql
select coalesce((select value->>'josan.vorwarnen' from public.app_config where key='read_from'),'∅');   -- attendu aus (ou ∅)
update public.app_config set value = value || jsonb_build_object('josan.vorwarnen','ein') where key='read_from' returning value->>'josan.vorwarnen';   -- attendu ein
-- RETOUR (rouge à l'écran, err24 > 0,3, ou plainte) : remettre l'état d'avant
update public.app_config set value = value || jsonb_build_object('josan.vorwarnen','aus') where key='read_from' returning value->>'josan.vorwarnen';
```
Effet : carte « Josan warnt vor » en tête de la Lage, une phrase par fait chez le profil qui doit agir. Lecture seule, aucun droit ne change.
Le retour doit pouvoir partir en 1 min : err24 à +15 min ET à +60 min.

## 5. Après la PROD DU 38 : josan.arbzg_tor (ÉTEINT par M4 13:50Z, "aus")
Conditions : wagon 36 (« Gemeldet als » 390 px, s-wagons37b) en prod ; arbzg-rendu-browser VERT sur le sha de prod du 38, AUS ET EIN dans 390 px ;
planung:arbzg_streng = "an" (sonde).
```sql
select k, coalesce((select value->>k from public.app_config where key='read_from'),'∅') from unnest(array['josan.arbzg_tor','planung:arbzg_streng']) as k;   -- attendu aus, an
update public.app_config set value = value || jsonb_build_object('josan.arbzg_tor','ein') where key='read_from' returning value->>'josan.arbzg_tor';
-- RETOUR
update public.app_config set value = value || jsonb_build_object('josan.arbzg_tor','aus') where key='read_from' returning value->>'josan.arbzg_tor';
```
Classe C : un compte plan.write sans droit d'exception perd l'écriture d'une Schicht qui viole l'ArbZG.

## 6. Clés livrées AUS — ce qui manque, clé par clé
| Clé (valeur EIN) | Où / quand | Ce qui est prouvé | PREUVE QUI MANQUE |
|---|---|---|---|
| rechnung.register_v5 ("an") | express rech m3/rechnung-register-v5-1113, APRÈS la prod du 37 ; client seul, pas de migration | banc hotfix-1113-register-v5 (EIN/AUS, faux classeur) | (a) l'express en prod ; (b) banc de rendu nav : EXISTE, hotfix-1113-register-v5-browser 6/6 VERT (AUS bureau + 390 px ; EIN liste multiple, 3 factures, 600 €, Storno refusé, 390 px) @d11941064c, nav37b o9y0, 0 tentative — à REJOUER sur la tête de l'express après merge du sha de prod du 37 (M3.rech) ; (c) les en-têtes RÉELS des onglets Stornobearbeitung / Ersatz-Zuordnung : la fiche les a SUPPOSÉS (« Nummer »/« Storno-Nr. », « Ersatz-Nr. »). Nous n'ouvrons pas l'app du staging : il faut au propriétaire 1 ligne, les NOMS des colonnes de ces 2 onglets (pas de données). |
| planung:arbzg_nacht ("an") | m2/a2-plan-09-nacht-1113, train 38 | banc arbzg-nacht.rouge (logique) | (a) prod du 38 ; (b) le CHOIX `arbzg.nachtAusgleichszeitraum` = "4_wochen" ou "kalendermonat" (sans choix : « nicht bewertet » partout) — M4 tranche (recommandation de la fiche : aucune ; ma recommandation : "4_wochen", §6 II, la plus courte) ; (c) le câblage App.jsx de l'affichage (jeton App.jsx, pas fait : sans lui EIN ne montre rien de neuf au plan) ; (d) banc de rendu nav exigé par ORDRE-38 l.236 (préparé quand (c) existe). Limites écrites : la porte ne refuse jamais la nuit ; le serveur ne la juge pas. |
| app_state.ma_schreiben_nur_regel ("ein") | m2/s-maplan37-torwache-1113 @c35045cfbb, migration 432530, train 38 ; serveur seul | pglite rouge→vert, anon 42501, 15 profils AUS = EIN | (a) migration 432530 posée (A.mig, 38) ; (b) sonde staging : un MA écrit encore ses propres entrées (clé avec Schreibregel) sous EIN — banc de rendu nav « MA écrit sa journée » préparé → nav37. Personne ne perd rien aujourd'hui (trg_15 refuse déjà). |
| verlauf:austritt_satz_maske ("an") | m2/a2-droits-verlauf-1113 @7c8cb15515, migration 432360, FILE-38 ; serveur seul | pglite 9/9 (TL/QM masqués, Lohn/Admin inchangés) | (a) migration 432360 posée (38) ; (b) sonde md5 des corps avant/après (A.mig) ; (c) la sonde de la fiche « en Teamleiter, une ligne de sortie → — » ne peut pas se faire en ouvrant l'app : je la remplace par le banc pglite rejoué sur la tête de prod du 38. Classe C (TL/QM perdent le Stundenlohn d'un sorti, ils ne devaient pas le voir). |
| fuhrpark:fahrzeug_notiz_eng ("an") | m1/a3-sql-fix-1113 @ce4a8bd17b, migration 432410, TRAIN 38 (ORDRE-38 n°11 ; ABSENTE de a/train37-1113 @3bba51ba4b, vérifié) ; serveur seul | pglite rouge→vert + preuve 19 comptes | (a) prod du 38 et migration 432410 posée ; (b) sonde relacl avant/après ; (c) la fiche demande « Kraftstoff-Anfrage d'un MA montre toujours la liste et le TÜV » à l'écran local : banc de rendu nav préparé → nav37. Classe C (8 profils perdent la lecture REST directe de notiz/daten, qu'ils ne devaient pas voir). |

SQL commun des 5 (staging puis prod, chacune seule, err24 entre deux) :
```sql
select coalesce((select value->>'<clé>' from public.app_config where key='read_from'),'∅');   -- attendu ∅
update public.app_config set value = value || jsonb_build_object('<clé>','<valeur EIN>') where key='read_from' returning value->>'<clé>';
-- RETOUR
update public.app_config set value = value - '<clé>' where key='read_from' returning coalesce(value->>'<clé>','∅');
```
Plus, par clé : app_state.ma_schreiben_nur_regel et verlauf:austritt_satz_maske → md5 des fonctions avant/après (sonde A.mig) ;
fuhrpark:fahrzeug_notiz_eng → `select relacl::text from pg_class where oid='public.fahrzeuge'::regclass;` avant/après (AN : plus de authenticated=r sur la table ; retour : authenticated=arwd/postgres).

## 7. C6 (#209-#213, montants de paie) — RESTE DEHORS
Preuves qui manquent :
- le harnais C6 + preuve de paie de s-lohn04 (m2/s-lohn04-c6-preuve-1113 @a5c64b3738, ORDRE-38 n°13) JOUÉ et VERT après la prod du 37 (porteur s-noms37, complément #210/#211) ;
- le wagon É1 en prod (ORDRE-38, lot ba-03 + É1, migrations 420700/431250/431260 en FILE-38).
Tant que ces deux preuves manquent : aucune écriture.

## Calendrier (relatif à la prod du 37 = P37, à celle du 38 = P38)
| Quand | Quoi |
|---|---|
| P37 | M1.allumage merge le sha de prod dans les 2 branches de bancs, nav37 rejoue (≈ 45 min) |
| P37 + rejeu vert | 1. lot 1 (staging, err24, prod) |
| + 15 min | 2. 334 |
| + 30 min | 4. josan.vorwarnen |
| heures creuses après pose 432390/432400 | 3. 315 (si > 150 ms) |
| express rech en prod + rendu vert + noms des colonnes | rechnung.register_v5 |
| P38 + rejeu vert | josan.arbzg_tor ; app_state.ma_schreiben_nur_regel ; verlauf:austritt_satz_maske ; fuhrpark:fahrzeug_notiz_eng |
| P38 + choix + câblage App.jsx + rendu vert | planung:arbzg_nacht |
| preuves C6 | C6 |

## MISE À JOUR 16:5xZ — prod du 37 @3bba51ba4b (16:35Z), rejeu des bancs (nav37 vfqc)
- VERT sur 3bba : 11 clés du lot 1 (toutes sauf smart.morgen_abend), 334, 315, lernen. Liste et SQL sans morgen_abend : RENDU msqs.
- SUSPENDU (M4 rpmb) : smart.morgen_abend + josan.vorwarnen (carte heute-zuerst : textes collés ; le 37 a changé cette carte, Lage.jsx : A2-outils-12 « Offene Aufgaben: N » et liste start.entwuerfe) — cause app/banc en cours chez nav37.
- 312 unterkunft:meldung_status : wagon T03 v2 + 432200 RETIRÉS du 37 (revert 7d49d3b0ba) → au 38. Pas une régression.
- lot2 (josan.woher, zustaendig, handeln, deutsch_zuerst, DÉJÀ ein en prod) : build du banc cassé (dist partagé) → corrigé @5c021c21c5, rejeu urgent demandé. woher et handeln couverts en partie par E9 (vert).

## MISE À JOUR 17:28Z — ordre du propriétaire 17:14Z « allumer avec contrôle CSS » (M4 s7ip, gi2p, gj9m)
- lot2 9/9 VERT sur 37 (nav37 yeo3) : woher, zustaendig, handeln, deutsch_zuerst prouvées.
- heute-zuerst : défaut de l'APP (carte changée au 37), corrigé par CSS en prod ac4659d5b8 ; vorwarnung 25/25.
- 17:23Z : planung:arbzg_streng = aus (staging + prod), ordre du propriétaire ; josan.arbzg_tor reste aus ; correctif « pause réelle du plan » demandé (s-wagons37b).
- josan.vorwarnen : RETIRÉE (M4 gi2p) — reste aus.
- PARTENT après contrôle visuel nav (défauts 0 ou corrigés par M4.hotfix-ln-css) : A (storno 307, komm 326, postfach 334), projekte:nachtrag_tracker, smart.band_sieben, smart.erfahrung_verbunden, smart.verbunden_alle.
- smart.auftragsbuch_server : NE PART PAS avant la levée de l'interdit (sonde PT409, 2 bancs, ligne de registre : RENDU 8r5n).
- smart.kein_modell : NE PART PAS sans décision nominative du propriétaire.
