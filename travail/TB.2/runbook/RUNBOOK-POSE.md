# Tagesbericht · RUNBOOK DE POSE (migrations 20261125200000 → 20261125340000)

**Mis à jour 09:35Z par TB.2** (reprise de M3-1, ordre du propriétaire soxy ; M3 en limite d'usage jusqu'à 10:30Z). Changements depuis la version M3 de 08:03Z :
- **md5 qui changent** : 240000 E **12dc455304a6** (était 30f836685707 ; garde K14, inverse inchangé) · 260000 G1 r2 t2 **55ef6fb44fc5** (était a4f121f720f9 ; inverse inchangé) · 270000 G2 r3 **0a3f81d6e943 / 2d6395818c41** (étaient 95bcf108c7d0 / 1df99dab9cd2) · 330000 A+2b r3 **d23eb8209a79 / 326b7ea7e05a** (r2 7b6c77ee5684 ; r1 8f7a59f9c153 / 95b54b171eb2). 340000 G1 auskunft est nouvelle : **11ddf0b05c85 / 03822567be69**.
- Sections neuves **330000** (A+2b r2) et **340000** (G1 auskunft, numéro confirmé par M8.tb2, kvxt).
- Ordre de pose fixé, table des croisements avec le DERNIER écrivain de chaque fonction, et une sonde de croisement à jouer en fin de train.
- Sections neuves « Clients » (FIX9, FIX10, bits de repeinte) et « Non posable aujourd'hui ».

Tenu par TB.2 pour M3-1. Première version M3 : 25.11.2026, 07:47Z.
**Tête d'intégration** : worktree TB.2, branche **tb2/int @ 5c58dcddc0** (lue 09:27Z ; elle bouge encore). Elle contient e7448b1dd1 + D (D0/D1/D2/D3, FIX8, cache) + C r3 + B+E + A+3 : 200000, 210000, 220000, 230000, 240000, 310000. Elle NE contient PAS encore 260000, 270000, 280000, 300000, 320000, 330000, 340000 (têtes de lot ci-dessous). Suite complète : jouée par l'intégrateur TB.2 en 6 tranches, **pas encore verte en entier**.
**md5** : 12 premiers caractères de `md5sum`, RECALCULÉS à 09:30Z sur les fichiers réels : `git show <sha>:<chemin> | md5sum` (tb2/int et têtes de lot après `git fetch origin <branche>`) ; pour 330000, fichiers reconstruits des patchs 0001 + 0004 de `travail/TB.2/a2b-patches/` (git apply limité à supabase/, dans un dossier jetable). Une valeur se re-vérifie sur la tête qui sera posée, au moment de la pose.
Aucun nom, aucun secret, aucun uuid, aucune donnée réelle dans ce document. **M8 seul pose** ; staging, sonde, puis prod. Toutes les sondes sont en `begin transaction read only; … rollback;`.

## Prérequis
- **Posées AVANT 200000** (état réel en staging et prod À CONFIRMER par M8 ; « ausstehend » dans le manifeste de la tête) :

| Migration | md5 migration | md5 inverse |
|---|---|---|
| 20261124210000 basis (posée en prod) | 2ac20162cc0c | ae74f0805c0c |
| 20261124220000 import | c110cf00c8fa | 65bcf4c47ce9 |
| 20261124230000 erinnerung | 345f989571a7 | 578e7003eb2b |
| 20261125000000 thema_garde | 15b6b5dbfc05 | 2f2f3a055396 |
| 20261125100000 datenschutz | 8ddc94461ed2 | 986dff8a57b6 |
| 20261125110000 aufbewahrung | aff9cfaf6ac5 | 53539b201c40 |
| 20261125120000 kein_40001 (FIX6) | 7db82da728cf | 738d6df2700f |

  (md5 lus sur tb2/int @5c58dcddc0.) 230000 G3 est sur la tête mais se pose à son rang (fiche 230000).
- **F3/F4 (290000)** : client seul, AUCUNE migration (vérifié par M3 sur ersatz/tb-f3f4-josan-diktat-r2 @a08a2d5186). Clé tagesbericht:josan : NON avant correction du filtre paie au mot entier (gmc8). Clé diktat : sonde SpeechRecognition au premier geste seulement, jamais au montage (z12s n° 2), et essai sur Chrome/Edge réels avant l'allumage.
- **Garde P0001** : un fichier dont la garde refuse s'arrête sans rien poser. Ne jamais contourner une garde : poser d'abord le prérequis.
- **Condition générale G0, pour toute pose** : suite complète verte sur la tête qui sera posée ; lot présent sur tb2/int (ou sur la tête de train de M8) avec le md5 de ce runbook ; VERDICT k97p du lot rendu sur ce md5.

## Ordre de pose
Ordre EXACT. Il suit les numéros ; les gardes P0001 l'imposent là où il compte.

| Rang | # | Lot | Fichier | md5 migration | md5 inverse | Source (branche @sha) | Garde P0001 |
|---|---|---|---|---|---|---|---|
| 1 | 200000 | D1 | `20261125200000_tagesbericht_vertretung.sql` | 9cb200f70358 | 38786ce5bdff | tb2/int @5c58dcddc0 (commit 6697539721) | aucune |
| 2 | 210000 | C r3 | `20261125210000_tagesbericht_vorrat.sql` | 36264b48729f | 22f1665e88e1 | tb2/int (623ab2b99c ; = m3/tb-c-vorrat-r3 @f2eb263fe2) | D1 |
| 3 | 220000 | B | `20261125220000_tagesbericht_dialog.sql` | 13c71ade897f | cc96c6e12b08 | tb2/int (87d88c96f0) | notification_upsert |
| 4 | 230000 | G3 | `20261125230000_tagesbericht_lernen.sql` | 847d9847a668 | 90da460c2233 | tb2/int (e5c92dde04, déjà dans e7448b1dd1) | aucune |
| 5 | 240000 | E | `20261125240000_tagesbericht_ziele.sql` | **12dc455304a6** | bc4b0abc3e83 | tb2/int (99a4661d02) | aucune |
| 6 | 260000 | G1 r2 t2 | `20261125260000_tagesbericht_auftrag.sql` | **55ef6fb44fc5** | 9ee522feed9d | ersatz/tb-g1-auftrag-r2 @b60512939e | **D1** |
| 7 | 270000 | G2 r3 | `20261125270000_tagesbericht_ablauf.sql` | **0a3f81d6e943** | **2d6395818c41** | ersatz/tb-g2-ablauf-r1 @d34f1ba1d2 | aucune |
| 8 | 280000 | F2 r3 | `20261125280000_tagesbericht_vorschlag.sql` | 9e0b099abc50 | ff16299d920f | ersatz/tb-f2-vorschlag-r1 @68c7fdc1b6 | aucune |
| 9 | 300000 | E4 r1 | `20261125300000_tagesbericht_zielgespraech.sql` | c84245982f93 | bc4eee0206ee | ersatz/tb-e4-zielgespraech-r1 @dc850d28f4 | aucune |
| 10 | 310000 | A+3 | `20261125310000_tagesbericht_dsgvo_etapes.sql` | b9758599b121 | af12f1e066c3 | tb2/int (5079861207) | **D1, B, E** |
| 11 | 320000 | D4 r1b | `20261125320000_tagesbericht_uebergabe.sql` | 54c673115e4d | 78b1afbe92f8 | m3/tb-d4-uebergabe-r1b @c4935c3b9b | **D1, A+3** |
| 12 | 330000 | A+2b r2 | `20261125330000_tagesbericht_hinweis_angaben.sql` | **d23eb8209a79** | **326b7ea7e05a** | patchs `travail/TB.2/a2b-patches/0001-0005` (base e7448b1dd1 ; têtes locales 1732fc9f84 serveur, 03ead9c5b2 client) | aucune (100000 avant) |
| 13 | 340000 | G1 auskunft | `20261125340000_tagesbericht_auftrag_auskunft.sql` | **11ddf0b05c85** | **03822567be69** | ersatz/tb-g1-auftrag-r2 @b60512939e | **D4, G1** |

**Ne JAMAIS intégrer** m3/tb-d4-uebergabe-r1 @3f3826cd83 (committer non M3) ; seulement -r1b.

**Règles de dépendance** (gardes en gras, le reste = appels de fonctions) :
- **200000 → 210000** (traeger_am) ; **200000 → 260000** (traeger_am) ; **200000, 220000, 240000 → 310000** ; **200000 et 310000 → 320000** ; **320000 et 260000 → 340000** (la garde lit `tagesbericht_uebergaben` dans le corps de l'Auskunft, et la table `tagesbericht_auftrag_empfang`).
- 220000 → 240000, 280000, 300000 (themen_am, fonctions de B) ; 240000 → 300000 ; 100000 → 330000.
- **Rien entre 310000 et 320000** qui écrive `tagesbericht_auskunft` ou `tagesbericht_aufbewahrung_purgen` (réserve R-b de tlvv : la garde de D4 vérifie l'EXISTENCE d'A+3, pas ses corps). Avec l'ordre ci-dessus, aucun fichier ne s'intercale.
- **340000 est la DERNIÈRE à écrire l'Auskunft.** Elle reprend le corps de D4 mot pour mot (vérifié par diff : seule la section `auftrag_quittungen` est ajoutée) ; posée avant 320000, sa garde refuse ; rejouée avant 320000, elle serait écrasée.
- Un lot sauté (ex. 270000, voir « Non posable ») ne bloque aucun autre fichier : aucun ne dépend de 270000. Il se posera plus tard, hors de l'ordre des numéros, par le même procédé fichier par fichier. Un lot qui porte une garde (260000) bloque ses dépendants (340000).

## Points de croisement : fonctions redéfinies par plusieurs lots
Relevé mécanique : `create or replace function` de chaque fichier, de 20261124210000 à 20261125340000, sur les têtes ci-dessus. Seules les fonctions de cette table sont écrites par plus d'un fichier.

| Fonction | Corps successifs (ordre de pose) | DERNIER écrivain | De quel corps chaque lot repart · inverse |
|---|---|---|---|
| `tagesbericht_auskunft(int)` | 100000 → **310000 A+3** (sections dialog/ziele/vertretung : fenster, absagen) → **320000 D4** (+ uebergaben) → **340000 G1** (+ auftrag_quittungen) | **340000** (320000 si G1 n'est pas posée) | A+3 repart de 100000 ; D4 du corps EXACT d'A+3 ; 340000 du corps EXACT de D4 (diff vérifié, ajouts seuls). Inverse 340000 → corps D4 ; inverse 320000 → corps A+3 à l'octet ; inverse 310000 → corps 100000. |
| `tagesbericht_aufbewahrung_purgen(date,boolean)` | 110000 → **310000 A+3** (12 tables) → **320000 D4** (13 tables : + uebergaben, effacées JUSTE AVANT les fenêtres) | **320000** | D4 repart d'A+3 (ajouts seuls). Inverse 320000 → A+3 ; inverse 310000 → 110000. |
| `tagesbericht_hinweis_fassung()` | 100000 (« select 1 ») → **330000** (lit la table) | **330000** | Inverse 330000 → corps 100000 mot pour mot. |
| `tagesbericht_hinweis_lesen()` | 100000 → **330000** (+ text_aktuell, text, vollstaendig) | **330000** | idem. |
| `tagesbericht_hinweis_bestaetigen(int)` | 100000 → **330000** (= bestaetigen(p_fassung, 1)) ; `bestaetigen(int,int)` NEUVE en 330000 | **330000** | idem ; l'inverse retire bestaetigen(int,int). |
| `tagesbericht_stamm_schreiben(jsonb)` | 20261124210000 → 000000 (T-7 bis) → **200000 D1** → **210000 C** (branche « signal ») | **210000** | C repart de D1 mot pour mot. Inverse C → D1 ; inverse D1 → 000000. |
| `tagesbericht_lesen(uuid,date,date)` · `tagesbericht_stamm_lesen()` | 20261124210000 → **200000 D1** | **200000** | Inverse D1 → basis. |
| `tagesbericht_themen_am(uuid,date)` | 20261124210000 → **220000 B** | **220000** | E, F2, E4 l'appellent seulement. |
| `tagesbericht_tag_schreiben` · `tagesbericht_text_schwaerzen` | basis / 100000 → **120000** (PT409) | **120000** | aucun lot 200000+ ne les redéfinit. |
| `tagesbericht_auftrag_traeger(uuid,date)` (G1) | 260000 seule ; appelle `tagesbericht_traeger_am` de D1 (r2 t2) | 260000 | n'écrase pas `traeger_am` (autre nom) ; t7dc LEVÉ par t2 (k5kd). |
| `tagesbericht_ablauf_traeger(text,date)` (G2) | 270000 seule ; **encore un STUB** (règle de la Stufe A), n'appelle pas `traeger_am` | 270000 | 78vy OUVERT : à brancher sur D1 comme G1 t2 (jdbw). |

**Règles de rejeu** (un rejeu écrase un corps) :
- Rejouer **100000** → écrase auskunft, text_schwaerzen, hinweis_fassung / _lesen / _bestaetigen(int) → rejouer ensuite **120000, 310000, 320000, 330000, 340000**, dans cet ordre.
- Rejouer **110000** → rejouer **310000, 320000, 340000** (310000 réécrit aussi l'Auskunft).
- Rejouer **310000** → rejouer **320000 puis 340000**. Rejouer **320000** → rejouer **340000**.
- Rejouer **000000** ou **200000** → rejouer **210000** (stamm_schreiben).
- Après tout rejeu : la sonde de croisement ci-dessous.

**Sonde de croisement** (fin de train, staging puis prod ; aussi après tout rejeu ou tout inverse) :
```sql
begin transaction read only;
-- Après la DERNIÈRE pose du train : chaque fonction croisée porte la marque de son dernier écrivain.
-- Attendu « da = true » sur chaque ligne posée ; une ligne « da = false » = un corps écrasé par un rejeu ou une pose hors ordre.
select v.lot, v.f, v.m, coalesce(position(v.m in p.prosrc) > 0, false) as da
  from (values
    ('210000 C',    'public.tagesbericht_stamm_schreiben(jsonb)',                  'tagesbericht_signal_anwenden'),
    ('200000 D1',   'public.tagesbericht_lesen(uuid,date,date)',                   'tagesbericht_zu_vertreten'),
    ('200000 D1',   'public.tagesbericht_stamm_lesen()',                           'geteilt'),
    ('220000 B',    'public.tagesbericht_themen_am(uuid,date)',                    'tagesbericht_weitergaben'),
    ('310000 A+3',  'public.tagesbericht_auskunft(int)',                           'tagesbericht_fenster'),
    ('320000 D4',   'public.tagesbericht_auskunft(int)',                           'tagesbericht_uebergaben'),
    ('340000 G1',   'public.tagesbericht_auskunft(int)',                           'auftrag_quittungen'),
    ('320000 D4',   'public.tagesbericht_aufbewahrung_purgen(date,boolean)',       'tagesbericht_uebergaben'),
    ('330000 A+2b', 'public.tagesbericht_hinweis_fassung()',                       'tagesbericht_hinweis_angaben'),
    ('330000 A+2b', 'public.tagesbericht_hinweis_lesen()',                         'vollstaendig'),
    ('330000 A+2b', 'public.tagesbericht_hinweis_bestaetigen(int)',                'p_fassung, 1'),
    ('120000 FIX6', 'public.tagesbericht_tag_schreiben(date,jsonb,int)',           'PT409'),
    ('120000 FIX6', 'public.tagesbericht_text_schwaerzen(uuid,date,uuid,text,int)', 'PT409'),
    ('260000 G1',   'public.tagesbericht_auftrag_traeger(uuid,date)',              'tagesbericht_traeger_am')
  ) v(lot, f, m)
  left join pg_proc p on p.oid = to_regprocedure(v.f);
rollback;
```

## Ordre d'allumage des clés (après la pose ; jamais à la pose)
Toutes les clés sont ABSENTES (null) à la pose. Une clé s'allume par `update public.app_config set value = value || '{"<clé>":"an"}'::jsonb where key = 'read_from';`, une à la fois, staging puis prod, après sa condition. Ordre :
0. `tagesbericht:datenschutz_angaben` (client seul, A+2b r5, verdict TB.2 concept v7) — après 330000 posée et le client A+2b r5 déployé : l'éditeur des Angaben au Stamm (leitung) ; rien côté employés. La GF saisit alors les six Angaben.
1. `tagesbericht:datenschutz` — après 330000 posée, `datenschutz_angaben` « an », saisie de la GF ET sonde `vollstaendig = true` (fiche 330000) ; recommandé AVANT les clés d'étape qui traitent des données de personnes (Art. 13 d'abord) — À CONFIRMER par M8.
2. `tagesbericht:vertretung`, `tagesbericht:dialog`, `tagesbericht:ziele` — chacune après 310000 posée (A+3 les met dans l'Auskunft et la purge) et ses conditions (fiches).
3. `tagesbericht:uebergabe` — après `vertretung` « an » (la RPC exige modul ET vertretung).
4. `tagesbericht:zielgespraech` — après `ziele` « an » (exige modul ET ziele).
5. `tagesbericht:lernen`, `tagesbericht:vorrat`, `tagesbericht:vorschlag`, `tagesbericht:auftrag` — indépendantes l'une de l'autre (modul seul), chacune à sa condition.
6. `tagesbericht:ablauf` — pas avant la mention G2 dans le texte Art. 13 (décision 6) : une migration qui monte `tagesbericht_hinweis_textfassung()` (mécanisme A+2b r2).
7. `tagesbericht:schnell` — après FIX9 déployé (client). `tagesbericht:josan` / diktat : voir Prérequis.
8. `tagesbericht:aufbewahrung_loeschen` (purge RÉELLE) — en dernier : à blanc d'abord (défaut `p_ausfuehren false`), comptage AVANT/APRÈS relu ; vote DELETE ACQUIS (neyy, tables tagesbericht_* seulement : vrai pour les 13 tables de 320000).

## 200000 · D1 · Vertretung (D0 + D1)
- **(a) Prérequis** : migrations du module jusqu'à 20261125120000 posées (cf. Prérequis). Aucune garde. Doit précéder 210000, 260000, 310000 et 320000 (leurs gardes refusent sans elle) ; recommandée avant 270000 (stub G2).
- **(b) Fichiers** : `supabase/migrations/20261125200000_tagesbericht_vertretung.sql` **9cb200f70358** · `supabase/rollback/20261125200000_tagesbericht_vertretung_inverse.sql` **38786ce5bdff** — source : tb2/int @5c58dcddc0 (commit 6697539721) ; = fichiers du bus D1-cddb48b1ff (gz66 : md5 = bus).
- **(c) Objets** (ausstehend 20261125200000 sur tb2/int, 65 ids : constraint 10, funktion 10, index 4, koerper 13, recht 6, spalte 20, tabelle 2) : tables tagesbericht_fenster, tagesbericht_absagen ; colonnes tagesbericht_zuordnungen.rang, .korrekturen, tagesbericht_funktionen.geteilt ; corps remplacés tagesbericht_lesen, tagesbericht_stamm_lesen, tagesbericht_stamm_schreiben.
- **(d) Sonde en lecture seule** (staging puis prod, après la pose) :
```sql
begin transaction read only;
-- 1. fonctions présentes : attendu « da = true » partout
select f, to_regprocedure(f) is not null as da from unnest(array[
    'public.tagesbericht_abwesend_am(uuid,date)',
    'public.tagesbericht_fenster_json(uuid)',
    'public.tagesbericht_fenster_schreiben(jsonb,int)',
    'public.tagesbericht_kann_nicht(text,date,boolean)',
    'public.tagesbericht_lesen(uuid,date,date)',
    'public.tagesbericht_stamm_lesen()',
    'public.tagesbericht_stamm_schreiben(jsonb)',
    'public.tagesbericht_traeger_am(text,date)',
    'public.tagesbericht_vertretung_an()',
    'public.tagesbericht_vertretung_konto()',
    'public.tagesbericht_vertretung_lesen(date,date)',
    'public.tagesbericht_vertretungsplan(date,date)',
    'public.tagesbericht_zu_vertreten(uuid,date,date)']) f;
-- 2. EXECUTE refusé à anon : attendu 0 ligne
select f from unnest(array[
    'public.tagesbericht_abwesend_am(uuid,date)',
    'public.tagesbericht_fenster_json(uuid)',
    'public.tagesbericht_fenster_schreiben(jsonb,int)',
    'public.tagesbericht_kann_nicht(text,date,boolean)',
    'public.tagesbericht_lesen(uuid,date,date)',
    'public.tagesbericht_stamm_lesen()',
    'public.tagesbericht_stamm_schreiben(jsonb)',
    'public.tagesbericht_traeger_am(text,date)',
    'public.tagesbericht_vertretung_an()',
    'public.tagesbericht_vertretung_konto()',
    'public.tagesbericht_vertretung_lesen(date,date)',
    'public.tagesbericht_vertretungsplan(date,date)',
    'public.tagesbericht_zu_vertreten(uuid,date,date)']) f
 where to_regprocedure(f) is not null and has_function_privilege('anon', to_regprocedure(f), 'execute');
-- 3. tables neuves : RLS on, 0 policy, aucun droit anon/authenticated : attendu rls = t, pol = 0, anon = f, auth = f
select c.relname, c.relrowsecurity as rls, (select count(*) from pg_policy p where p.polrelid = c.oid) as pol,
       has_table_privilege('anon', c.oid, 'select') as anon, has_table_privilege('authenticated', c.oid, 'select') as auth
  from pg_class c where c.oid in (select to_regclass(x) from unnest(array['public.tagesbericht_fenster', 'public.tagesbericht_absagen']) x);
-- 4. aucun 40001 dans le module : attendu 0 ligne
select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname like 'tagesbericht%' and p.prosrc like '%40001%';
-- 5. la clé reste absente (null) : attendu null
select (select c.value ->> 'tagesbericht:vertretung' from public.app_config c where c.key = 'read_from') as cle;
rollback;
```
- **(e) Clé** : `tagesbericht:vertretung` (en plus de modul) — absente à la pose. Allumage : APRÈS 310000 posée (constat 6 de 31qw : fenster/absagen dans l'Auskunft et la purge) ; VERDICT gz66 OUI (31qw a-d levées dans les patchs) ; banc visuel D3 (TB.2). Rang 2 de l'ordre d'allumage ; `uebergabe` attend celle-ci.
- **(f) Retour** : d'abord la clé, `update public.app_config set value = value || '{"tagesbericht:vertretung":"aus"}'::jsonb where key = 'read_from';` — puis, seulement si nécessaire et après les inverses de 340000, 320000, 310000 et 210000, `supabase/rollback/20261125200000_tagesbericht_vertretung_inverse.sql` (corps 000000 de stamm_schreiben, corps basis de lesen / stamm_lesen). Jamais de DELETE ; tables gardées.
- **(g) Reste AUS** : toute la Vertretung (fenêtres, absences, Kann nicht, plan, Meine Vertretung, onglet Vertretung : bit 16) tant que la clé est absente. Seule trace passive sans clé : les `korrekturen` de D0 (constat 5, acté gz66).

## 210000 · C · Wochenvorrat
- **(a) Prérequis** : **200000** (garde ⓪ : `tagesbericht_traeger_am(text,date)` sinon P0001, rien posé). Lit `tagesbericht_vertretung_an()` de D1.
- **(b) Fichiers** : `supabase/migrations/20261125210000_tagesbericht_vorrat.sql` **36264b48729f** · `supabase/rollback/20261125210000_tagesbericht_vorrat_inverse.sql` **22f1665e88e1** — source : tb2/int (623ab2b99c) = m3/tb-c-vorrat-r3 @f2eb263fe2.
- **(c) Objets** (ausstehend 20261125210000, 15 ids : funktion 7, koerper 8) : fonctions neuves 7 ; corps remplacé tagesbericht_stamm_schreiben (DERNIER écrivain).
- **(d) Sonde en lecture seule** (staging puis prod, après la pose) :
```sql
begin transaction read only;
-- 1. fonctions présentes : attendu « da = true » partout
select f, to_regprocedure(f) is not null as da from unnest(array[
    'public.tagesbericht_signal_anwenden(jsonb,int,uuid)',
    'public.tagesbericht_stamm_schreiben(jsonb)',
    'public.tagesbericht_vorrat_an()',
    'public.tagesbericht_vorrat_ist_lohn(text)',
    'public.tagesbericht_vorrat_lesen()',
    'public.tagesbericht_vorrat_lohn_regeln()',
    'public.tagesbericht_vorrat_lohn_wortteile()',
    'public.tagesbericht_vorrat_standard()']) f;
-- 2. EXECUTE refusé à anon : attendu 0 ligne
select f from unnest(array[
    'public.tagesbericht_signal_anwenden(jsonb,int,uuid)',
    'public.tagesbericht_stamm_schreiben(jsonb)',
    'public.tagesbericht_vorrat_an()',
    'public.tagesbericht_vorrat_ist_lohn(text)',
    'public.tagesbericht_vorrat_lesen()',
    'public.tagesbericht_vorrat_lohn_regeln()',
    'public.tagesbericht_vorrat_lohn_wortteile()',
    'public.tagesbericht_vorrat_standard()']) f
 where to_regprocedure(f) is not null and has_function_privilege('anon', to_regprocedure(f), 'execute');
-- 4. aucun 40001 dans le module : attendu 0 ligne
select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname like 'tagesbericht%' and p.prosrc like '%40001%';
-- 5. la clé reste absente (null) : attendu null
select (select c.value ->> 'tagesbericht:vorrat' from public.app_config c where c.key = 'read_from') as cle;
rollback;
```
- **(e) Clé** : `tagesbericht:vorrat` — absente à la pose. Allumage : k97p r3 OUI s.r. (tlvv, aucune bloquante ; R-d : avec vertretung AUS, R6 suit le titulaire de D1 — à confirmer par M8) ; banc visuel C OUI (z12s) ; jeton C-APP-PATCH posé.
- **(f) Retour** : clé `tagesbericht:vorrat` sur « aus » par UPDATE || — puis, seulement si nécessaire, l'inverse (rend le corps D1 de stamm_schreiben). Jamais de DELETE.
- **(g) Reste AUS** : la branche « signal » de stamm_schreiben et l'écran WochenVorrat.

## 220000 · B · Dialog
- **(a) Prérequis** : garde ⓪ : `notification_upsert(uuid, text, public.notification_prioritaet, text, text, jsonb, text, uuid, boolean)`. Pas de dépendance à D1 (6fqk). Redéfinit tagesbericht_themen_am (DERNIER écrivain).
- **(b) Fichiers** : `supabase/migrations/20261125220000_tagesbericht_dialog.sql` **13c71ade897f** · `supabase/rollback/20261125220000_tagesbericht_dialog_inverse.sql` **cc96c6e12b08** — source : tb2/int (87d88c96f0 ; net de a4b30c6b25..1c7a4a286c, inchangée).
- **(c) Objets** (ausstehend 20261125220000, 143 ids : constraint 29, funktion 24, index 11, koerper 25, recht 12, spalte 38, tabelle 4) : tables tagesbericht_faden_gelesen, tagesbericht_gf_punkte, tagesbericht_rueckmeldungen, tagesbericht_weitergaben ; fonctions neuves 24 ; corps remplacé tagesbericht_themen_am.
- **(d) Sonde en lecture seule** (staging puis prod, après la pose) :
```sql
begin transaction read only;
-- 1. fonctions présentes : attendu « da = true » partout
select f, to_regprocedure(f) is not null as da from unnest(array[
    'public.tagesbericht_dialog_abwesend(uuid)',
    'public.tagesbericht_dialog_an()',
    'public.tagesbericht_dialog_gf(uuid)',
    'public.tagesbericht_dialog_gf_nachfuehren(boolean)',
    'public.tagesbericht_dialog_glocke(uuid,text,text,text,text,jsonb,text,boolean)',
    'public.tagesbericht_dialog_glocke_weg(text)',
    'public.tagesbericht_dialog_glocken_aufraeumen(uuid)',
    'public.tagesbericht_dialog_konto()',
    'public.tagesbericht_dialog_lesen(uuid,date,date)',
    'public.tagesbericht_dialog_thema_im_bericht(uuid,date,uuid)',
    'public.tagesbericht_dialog_vorname(uuid)',
    'public.tagesbericht_dialog_zahl_text(uuid,date,boolean)',
    'public.tagesbericht_faden_gelesen(uuid,date)',
    'public.tagesbericht_gf_punkt_erledigen(uuid,boolean)',
    'public.tagesbericht_gf_punkt_setzen(date,uuid,boolean,text,text)',
    'public.tagesbericht_gf_punkt_zurueckziehen(uuid)',
    'public.tagesbericht_gf_punkte_offen()',
    'public.tagesbericht_rueckmeldung_json(uuid,uuid)',
    'public.tagesbericht_rueckmeldung_korrigieren(uuid,text)',
    'public.tagesbericht_rueckmeldung_schreiben(uuid,date,uuid,text,text,text,text,boolean)',
    'public.tagesbericht_rueckmeldung_zuruecknehmen(uuid)',
    'public.tagesbericht_themen_am(uuid,date)',
    'public.tagesbericht_weitergabe_anbieten(uuid,date,uuid,text,text)',
    'public.tagesbericht_weitergabe_entscheiden(uuid,boolean)',
    'public.tagesbericht_weitergabe_zurueckziehen(uuid)']) f;
-- 2. EXECUTE refusé à anon : attendu 0 ligne
select f from unnest(array[
    'public.tagesbericht_dialog_abwesend(uuid)',
    'public.tagesbericht_dialog_an()',
    'public.tagesbericht_dialog_gf(uuid)',
    'public.tagesbericht_dialog_gf_nachfuehren(boolean)',
    'public.tagesbericht_dialog_glocke(uuid,text,text,text,text,jsonb,text,boolean)',
    'public.tagesbericht_dialog_glocke_weg(text)',
    'public.tagesbericht_dialog_glocken_aufraeumen(uuid)',
    'public.tagesbericht_dialog_konto()',
    'public.tagesbericht_dialog_lesen(uuid,date,date)',
    'public.tagesbericht_dialog_thema_im_bericht(uuid,date,uuid)',
    'public.tagesbericht_dialog_vorname(uuid)',
    'public.tagesbericht_dialog_zahl_text(uuid,date,boolean)',
    'public.tagesbericht_faden_gelesen(uuid,date)',
    'public.tagesbericht_gf_punkt_erledigen(uuid,boolean)',
    'public.tagesbericht_gf_punkt_setzen(date,uuid,boolean,text,text)',
    'public.tagesbericht_gf_punkt_zurueckziehen(uuid)',
    'public.tagesbericht_gf_punkte_offen()',
    'public.tagesbericht_rueckmeldung_json(uuid,uuid)',
    'public.tagesbericht_rueckmeldung_korrigieren(uuid,text)',
    'public.tagesbericht_rueckmeldung_schreiben(uuid,date,uuid,text,text,text,text,boolean)',
    'public.tagesbericht_rueckmeldung_zuruecknehmen(uuid)',
    'public.tagesbericht_themen_am(uuid,date)',
    'public.tagesbericht_weitergabe_anbieten(uuid,date,uuid,text,text)',
    'public.tagesbericht_weitergabe_entscheiden(uuid,boolean)',
    'public.tagesbericht_weitergabe_zurueckziehen(uuid)']) f
 where to_regprocedure(f) is not null and has_function_privilege('anon', to_regprocedure(f), 'execute');
-- 3. tables neuves : RLS on, 0 policy, aucun droit anon/authenticated : attendu rls = t, pol = 0, anon = f, auth = f
select c.relname, c.relrowsecurity as rls, (select count(*) from pg_policy p where p.polrelid = c.oid) as pol,
       has_table_privilege('anon', c.oid, 'select') as anon, has_table_privilege('authenticated', c.oid, 'select') as auth
  from pg_class c where c.oid in (select to_regclass(x) from unnest(array['public.tagesbericht_rueckmeldungen', 'public.tagesbericht_faden_gelesen', 'public.tagesbericht_gf_punkte', 'public.tagesbericht_weitergaben']) x);
-- 4. aucun 40001 dans le module : attendu 0 ligne
select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname like 'tagesbericht%' and p.prosrc like '%40001%';
-- 5. la clé reste absente (null) : attendu null
select (select c.value ->> 'tagesbericht:dialog' from public.app_config c where c.key = 'read_from') as cle;
rollback;
```
- **(e) Clé** : `tagesbericht:dialog` — absente à la pose. Allumage : relecture 2eti CONFORME ; APRÈS 310000 (les 4 tables dans Auskunft / purge / Schwärzen) ; B4-APP-PATCH Patch 3 repris avant le jeton ; k97p 220000 r2 À CONFIRMER (M3). Bit de repeinte 4.
- **(f) Retour** : clé `tagesbericht:dialog` « aus » — puis, seulement si nécessaire et après les inverses de 340000, 320000, 310000, 300000, 280000 et 240000 (qui l'appellent), l'inverse (corps basis de themen_am). Jamais de DELETE.
- **(g) Reste AUS** : fil, Rückmeldungen, points GF, Weitergaben, cloches du dialogue.

## 230000 · G3 · Lernen
- **(a) Prérequis** : aucune garde. Lit les tables du lot 1 ; utilise l'op « thema » de stamm_schreiben (indépendant du corps).
- **(b) Fichiers** : `supabase/migrations/20261125230000_tagesbericht_lernen.sql` **847d9847a668** · `supabase/rollback/20261125230000_tagesbericht_lernen_inverse.sql` **90da460c2233** — source : e7448b1dd1 (déjà dans la base, e5c92dde04).
- **(c) Objets** (ausstehend 20261125230000, 34 ids) : table tagesbericht_lernentscheide ; fonctions neuves 5 ; aucun corps remplacé.
- **(d) Sonde en lecture seule** (staging puis prod, après la pose) :
```sql
begin transaction read only;
-- 1. fonctions présentes : attendu « da = true » partout
select f, to_regprocedure(f) is not null as da from unnest(array[
    'public.tagesbericht_lernen_ablehnen(text,text,text)',
    'public.tagesbericht_lernen_an()',
    'public.tagesbericht_lernen_annehmen(text,text,text,date)',
    'public.tagesbericht_lernen_konto()',
    'public.tagesbericht_lernen_lesen()']) f;
-- 2. EXECUTE refusé à anon : attendu 0 ligne
select f from unnest(array[
    'public.tagesbericht_lernen_ablehnen(text,text,text)',
    'public.tagesbericht_lernen_an()',
    'public.tagesbericht_lernen_annehmen(text,text,text,date)',
    'public.tagesbericht_lernen_konto()',
    'public.tagesbericht_lernen_lesen()']) f
 where to_regprocedure(f) is not null and has_function_privilege('anon', to_regprocedure(f), 'execute');
-- 3. tables neuves : RLS on, 0 policy, aucun droit anon/authenticated : attendu rls = t, pol = 0, anon = f, auth = f
select c.relname, c.relrowsecurity as rls, (select count(*) from pg_policy p where p.polrelid = c.oid) as pol,
       has_table_privilege('anon', c.oid, 'select') as anon, has_table_privilege('authenticated', c.oid, 'select') as auth
  from pg_class c where c.oid in (select to_regclass(x) from unnest(array['public.tagesbericht_lernentscheide']) x);
-- 4. aucun 40001 dans le module : attendu 0 ligne
select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname like 'tagesbericht%' and p.prosrc like '%40001%';
-- 5. la clé reste absente (null) : attendu null
select (select c.value ->> 'tagesbericht:lernen' from public.app_config c where c.key = 'read_from') as cle;
rollback;
```
- **(e) Clé** : `tagesbericht:lernen` — absente à la pose. Allumage : OUI k97p q509 (et ddqv/juz8 pour le fix client) ; banc visuel « Vorschläge » OUI (z12s) ; ligne de motif visible sous les boutons désactivés (z12s n° 3, lot Design, non bloquant).
- **(f) Retour** : clé « aus » — puis, si nécessaire, l'inverse. Jamais de DELETE.
- **(g) Reste AUS** : onglet Vorschläge.

## 240000 · E · Ziele
- **(a) Prérequis** : aucune garde. Appelle tagesbericht_themen_am (poser 220000 avant). 0 × 40001 (PT409).
- **(b) Fichiers** : `supabase/migrations/20261125240000_tagesbericht_ziele.sql` **12dc455304a6** (CHANGÉ : était 30f836685707 ; commit 99a4661d02, garde K14 : 8 `date_trunc('quarter', …::timestamp)` → `make_date`, mêmes jours) · `supabase/rollback/20261125240000_tagesbericht_ziele_inverse.sql` **bc4b0abc3e83** (inchangé) — source : tb2/int.
- **(c) Objets** (ausstehend 20261125240000, 126 ids : constraint 37, funktion 12, index 8, koerper 12, recht 9, spalte 44, tabelle 3, trigger 1) : tables tagesbericht_ziele, tagesbericht_ziel_schritte, tagesbericht_ziel_messpunkte ; colonnes tagesbericht_eintraege.ziel_id, .hindernis_art.
- **(d) Sonde en lecture seule** (staging puis prod, après la pose) :
```sql
begin transaction read only;
-- 1. fonctions présentes : attendu « da = true » partout
select f, to_regprocedure(f) is not null as da from unnest(array[
    'public.tagesbericht_hindernis_arten()',
    'public.tagesbericht_hindernis_auszuege(text,text,date,date)',
    'public.tagesbericht_hindernis_ohne_text()',
    'public.tagesbericht_messpunkt_schreiben(uuid,date,int,text)',
    'public.tagesbericht_werktag_nr(date)',
    'public.tagesbericht_ziel_json(uuid)',
    'public.tagesbericht_zielbezug_schreiben(date,jsonb)',
    'public.tagesbericht_ziele_an()',
    'public.tagesbericht_ziele_jauge(date,date)',
    'public.tagesbericht_ziele_konto()',
    'public.tagesbericht_ziele_lesen(date,date)',
    'public.tagesbericht_ziele_schreiben(jsonb)']) f;
-- 2. EXECUTE refusé à anon : attendu 0 ligne
select f from unnest(array[
    'public.tagesbericht_hindernis_arten()',
    'public.tagesbericht_hindernis_auszuege(text,text,date,date)',
    'public.tagesbericht_hindernis_ohne_text()',
    'public.tagesbericht_messpunkt_schreiben(uuid,date,int,text)',
    'public.tagesbericht_werktag_nr(date)',
    'public.tagesbericht_ziel_json(uuid)',
    'public.tagesbericht_zielbezug_schreiben(date,jsonb)',
    'public.tagesbericht_ziele_an()',
    'public.tagesbericht_ziele_jauge(date,date)',
    'public.tagesbericht_ziele_konto()',
    'public.tagesbericht_ziele_lesen(date,date)',
    'public.tagesbericht_ziele_schreiben(jsonb)']) f
 where to_regprocedure(f) is not null and has_function_privilege('anon', to_regprocedure(f), 'execute');
-- 3. tables neuves : RLS on, 0 policy, aucun droit anon/authenticated : attendu rls = t, pol = 0, anon = f, auth = f
select c.relname, c.relrowsecurity as rls, (select count(*) from pg_policy p where p.polrelid = c.oid) as pol,
       has_table_privilege('anon', c.oid, 'select') as anon, has_table_privilege('authenticated', c.oid, 'select') as auth
  from pg_class c where c.oid in (select to_regclass(x) from unnest(array['public.tagesbericht_ziele', 'public.tagesbericht_ziel_schritte', 'public.tagesbericht_ziel_messpunkte']) x);
-- 4. aucun 40001 dans le module : attendu 0 ligne
select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname like 'tagesbericht%' and p.prosrc like '%40001%';
-- 5. la clé reste absente (null) : attendu null
select (select c.value ->> 'tagesbericht:ziele' from public.app_config c where c.key = 'read_from') as cle;
rollback;
```
- **(e) Clé** : `tagesbericht:ziele` — absente à la pose. Allumage : 2eti SOUS RÉSERVE — seuil de 2 auteurs PAR CASE fonction × Art (gh32) : levée À CONFIRMER sur 12dc455304a6 ; yzlb À CONFIRMER ; APRÈS 310000 ; k97p à reporter sur le md5 neuf ; §87 BetrVG sans Betriebsrat (Q1), agrégats par fonction seulement. Bit de repeinte 8 ; `zielgespraech` attend celle-ci.
- **(f) Retour** : clé « aus » — puis, si nécessaire et après les inverses de 340000, 320000, 310000 et 300000, l'inverse. Jamais de DELETE.
- **(g) Reste AUS** : Ziele, Hindernis-Arten, jauges.

## 260000 · G1 · Auftrag (r2 temps 2)
- **(a) Prérequis** : **200000** (garde ⓪ NEUVE en r2 : `tagesbericht_traeger_am(text,date)` sinon P0001 « D1 … doit être posée avant 20261125260000 », rien posé). `tagesbericht_auftrag_traeger` appelle désormais `traeger_am` de D1 (t7dc levé).
- **(b) Fichiers** : `supabase/migrations/20261125260000_tagesbericht_auftrag.sql` **55ef6fb44fc5** (CHANGÉ : r1 a4f121f720f9) · `supabase/rollback/20261125260000_tagesbericht_auftrag_inverse.sql` **9ee522feed9d** — source : ersatz/tb-g1-auftrag-r2 @b60512939e (RENDU k5kd).
- **(c) Objets** (ausstehend 20261125260000 sur b60512939e, 71 ids : constraint 13, funktion 11, index 6, koerper 11, recht 9, spalte 18, tabelle 3) : tables tagesbericht_auftraege, tagesbericht_auftrag_empfang, tagesbericht_funktion_abteilungen (« Nie löschen » : ni DELETE ni TRUNCATE pour service_role) ; fonctions neuves 11 ; aucun corps remplacé.
- **(d) Sonde en lecture seule** (staging puis prod, après la pose) :
```sql
begin transaction read only;
-- 1. fonctions présentes : attendu « da = true » partout
select f, to_regprocedure(f) is not null as da from unnest(array[
    'public.tagesbericht_auftraege_lesen(date)',
    'public.tagesbericht_auftrag_abteilung_setzen(text,text)',
    'public.tagesbericht_auftrag_an()',
    'public.tagesbericht_auftrag_anlegen(text,text,timestamptz)',
    'public.tagesbericht_auftrag_auskunft()',
    'public.tagesbericht_auftrag_json(text,text,uuid)',
    'public.tagesbericht_auftrag_konto()',
    'public.tagesbericht_auftrag_quittung_stunden()',
    'public.tagesbericht_auftrag_sicht(uuid,date)',
    'public.tagesbericht_auftrag_traeger(uuid,date)',
    'public.tagesbericht_auftrag_uebernehmen(text)']) f;
-- 2. EXECUTE refusé à anon : attendu 0 ligne
select f from unnest(array[
    'public.tagesbericht_auftraege_lesen(date)',
    'public.tagesbericht_auftrag_abteilung_setzen(text,text)',
    'public.tagesbericht_auftrag_an()',
    'public.tagesbericht_auftrag_anlegen(text,text,timestamptz)',
    'public.tagesbericht_auftrag_auskunft()',
    'public.tagesbericht_auftrag_json(text,text,uuid)',
    'public.tagesbericht_auftrag_konto()',
    'public.tagesbericht_auftrag_quittung_stunden()',
    'public.tagesbericht_auftrag_sicht(uuid,date)',
    'public.tagesbericht_auftrag_traeger(uuid,date)',
    'public.tagesbericht_auftrag_uebernehmen(text)']) f
 where to_regprocedure(f) is not null and has_function_privilege('anon', to_regprocedure(f), 'execute');
-- 3. tables neuves : RLS on, 0 policy, aucun droit anon/authenticated : attendu rls = t, pol = 0, anon = f, auth = f
select c.relname, c.relrowsecurity as rls, (select count(*) from pg_policy p where p.polrelid = c.oid) as pol,
       has_table_privilege('anon', c.oid, 'select') as anon, has_table_privilege('authenticated', c.oid, 'select') as auth
  from pg_class c where c.oid in (select to_regclass(x) from unnest(array['public.tagesbericht_funktion_abteilungen', 'public.tagesbericht_auftraege', 'public.tagesbericht_auftrag_empfang']) x);
-- 4. aucun 40001 dans le module : attendu 0 ligne
select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname like 'tagesbericht%' and p.prosrc like '%40001%';
-- 5. la clé reste absente (null) : attendu null
select (select c.value ->> 'tagesbericht:auftrag' from public.app_config c where c.key = 'read_from') as cle;
rollback;
```
- **(e) Clé** : `tagesbericht:auftrag` — absente à la pose. Allumage : VERDICT de TB.2 sur t2 (manquant) ; délai de quittance de 4 h d'horloge (r2 t1) ; banc visuel OUI partiel + « Funktion ohne Abteilung » à tort (z12s n° 4) ; 340000 posée pour que l'Auskunft montre les quittances (sinon `tagesbericht_auftrag_auskunft()` seule, sous la clé).
- **(f) Retour** : clé « aus » — puis, si nécessaire et APRÈS l'inverse de 340000 (sa garde lit tagesbericht_auftrag_empfang), l'inverse. Jamais de DELETE.
- **(g) Reste AUS** : Aufträge de la GF, quittances, écran AuftraegeLeitung.

## 270000 · G2 · Ablauf (r3) — NON POSABLE AUJOURD'HUI
- **(a) Prérequis** : aucune garde. D1 recommandée avant (le stub sera branché sur `traeger_am`).
- **(b) Fichiers** : `supabase/migrations/20261125270000_tagesbericht_ablauf.sql` **0a3f81d6e943** · `supabase/rollback/20261125270000_tagesbericht_ablauf_inverse.sql` **2d6395818c41** (LES DEUX CHANGÉS : r1 95bcf108c7d0 / 1df99dab9cd2) — source : ersatz/tb-g2-ablauf-r1 @d34f1ba1d2 (RENDU vt4x).
- **(c) Objets** (ausstehend 20261125270000 sur d34f1ba1d2, 34 ids : constraint 5, funktion 8, index 1, koerper 8, recht 3, spalte 8, tabelle 1) : table tagesbericht_ablaeufe ; fonctions neuves 8 (+ `tagesbericht_ablauf_weitergabe_eintragen(text,int)`, seule écriture dans app_state : une entrée d'un dossier `funktion_folge`) ; R3 DSGVO : `ablauf_empfaenger` d'un compte bureau = jour même et étape n+1 de son porteur.
- **(d) Sonde en lecture seule** (staging puis prod, après la pose) :
```sql
begin transaction read only;
-- 1. fonctions présentes : attendu « da = true » partout
select f, to_regprocedure(f) is not null as da from unnest(array[
    'public.tagesbericht_ablaeufe_lesen()',
    'public.tagesbericht_ablauf_an()',
    'public.tagesbericht_ablauf_empfaenger(text,date)',
    'public.tagesbericht_ablauf_json(text)',
    'public.tagesbericht_ablauf_konto()',
    'public.tagesbericht_ablauf_schreiben(jsonb)',
    'public.tagesbericht_ablauf_traeger(text,date)',
    'public.tagesbericht_ablauf_weitergabe_eintragen(text,int)']) f;
-- 2. EXECUTE refusé à anon : attendu 0 ligne
select f from unnest(array[
    'public.tagesbericht_ablaeufe_lesen()',
    'public.tagesbericht_ablauf_an()',
    'public.tagesbericht_ablauf_empfaenger(text,date)',
    'public.tagesbericht_ablauf_json(text)',
    'public.tagesbericht_ablauf_konto()',
    'public.tagesbericht_ablauf_schreiben(jsonb)',
    'public.tagesbericht_ablauf_traeger(text,date)',
    'public.tagesbericht_ablauf_weitergabe_eintragen(text,int)']) f
 where to_regprocedure(f) is not null and has_function_privilege('anon', to_regprocedure(f), 'execute');
-- 3. tables neuves : RLS on, 0 policy, aucun droit anon/authenticated : attendu rls = t, pol = 0, anon = f, auth = f
select c.relname, c.relrowsecurity as rls, (select count(*) from pg_policy p where p.polrelid = c.oid) as pol,
       has_table_privilege('anon', c.oid, 'select') as anon, has_table_privilege('authenticated', c.oid, 'select') as auth
  from pg_class c where c.oid in (select to_regclass(x) from unnest(array['public.tagesbericht_ablaeufe']) x);
-- 4. aucun 40001 dans le module : attendu 0 ligne
select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname like 'tagesbericht%' and p.prosrc like '%40001%';
-- 5. la clé reste absente (null) : attendu null
select (select c.value ->> 'tagesbericht:ablauf' from public.app_config c where c.key = 'read_from') as cle;
rollback;
```
- **(e) Clé** : `tagesbericht:ablauf` — absente à la pose. Allumage : état bloqué corrigé (z12s n° 1) ; stub branché sur D1 (78vy) ; mention G2 au texte Art. 13 (décision 6) par une migration `textfassung` ; VERDICT TB.2.
- **(f) Retour** : clé « aus » — puis, si nécessaire, l'inverse. Jamais de DELETE.
- **(g) Reste AUS** : modèles d'Ablauf, empfaenger, relais de dossier.

## 280000 · F2 · Vorschlag (r3)
- **(a) Prérequis** : aucune garde. Appelle tagesbericht_themen_am (220000 avant).
- **(b) Fichiers** : `supabase/migrations/20261125280000_tagesbericht_vorschlag.sql` **9e0b099abc50** · `supabase/rollback/20261125280000_tagesbericht_vorschlag_inverse.sql` **ff16299d920f** (inchangés depuis r1) — source : ersatz/tb-f2-vorschlag-r1 @68c7fdc1b6 (r3 = 2 fichiers de banc ; RENDU r7ja).
- **(c) Objets** (17 ids) : fonctions neuves 7 ; colonnes tagesbericht_eintraege.herkunft, tagesbericht_personen.vorschlag_aus.
- **(d) Sonde en lecture seule** (staging puis prod, après la pose) :
```sql
begin transaction read only;
-- 1. fonctions présentes : attendu « da = true » partout
select f, to_regprocedure(f) is not null as da from unnest(array[
    'public.tagesbericht_herkunft_lesen(date)',
    'public.tagesbericht_herkunft_setzen(date,uuid,text,text)',
    'public.tagesbericht_vorschlag_abwahl(boolean)',
    'public.tagesbericht_vorschlag_an()',
    'public.tagesbericht_vorschlag_iso_tag(text)',
    'public.tagesbericht_vorschlag_konto()',
    'public.tagesbericht_vorschlag_lesen(date)']) f;
-- 2. EXECUTE refusé à anon : attendu 0 ligne
select f from unnest(array[
    'public.tagesbericht_herkunft_lesen(date)',
    'public.tagesbericht_herkunft_setzen(date,uuid,text,text)',
    'public.tagesbericht_vorschlag_abwahl(boolean)',
    'public.tagesbericht_vorschlag_an()',
    'public.tagesbericht_vorschlag_iso_tag(text)',
    'public.tagesbericht_vorschlag_konto()',
    'public.tagesbericht_vorschlag_lesen(date)']) f
 where to_regprocedure(f) is not null and has_function_privilege('anon', to_regprocedure(f), 'execute');
-- 4. aucun 40001 dans le module : attendu 0 ligne
select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname like 'tagesbericht%' and p.prosrc like '%40001%';
-- 5. la clé reste absente (null) : attendu null
select (select c.value ->> 'tagesbericht:vorschlag' from public.app_config c where c.key = 'read_from') as cle;
rollback;
```
- **(e) Clé** : `tagesbericht:vorschlag` — absente à la pose. Allumage : codes ln_* NON, schicht_* en nombre seul (hegm) ; OUI paie À CONFIRMER (relecture CMP-PAIE chez TB.2) ; S38 VorschlagPanel + ligne de motif visible (z12s n° 3) ; DSFA (concept F).
- **(f) Retour** : clé « aus » — puis, si nécessaire, l'inverse. Jamais de DELETE.
- **(g) Reste AUS** : VorschlagPanel, marque d'herkunft.

## 300000 · E4 · Zielgespräch
- **(a) Prérequis** : aucune garde. Appelle 220000 (dialog_gf, dialog_glocke, dialog_glocke_weg) et 240000 (ziele, ziel_schritte, ziele_an, ziele_konto) : poser B et E avant.
- **(b) Fichiers** : `supabase/migrations/20261125300000_tagesbericht_zielgespraech.sql` **c84245982f93** · `supabase/rollback/20261125300000_tagesbericht_zielgespraech_inverse.sql` **bc4eee0206ee** — source : ersatz/tb-e4-zielgespraech-r1 @dc850d28f4 (inchangés).
- **(c) Objets** (66 ids) : tables tagesbericht_zielgespraeche, tagesbericht_zielgespraech_ziele ; fonctions neuves 8.
- **(d) Sonde en lecture seule** (staging puis prod, après la pose) :
```sql
begin transaction read only;
-- 1. fonctions présentes : attendu « da = true » partout
select f, to_regprocedure(f) is not null as da from unnest(array[
    'public.tagesbericht_zielgespraech_an()',
    'public.tagesbericht_zielgespraech_json(uuid,uuid)',
    'public.tagesbericht_zielgespraech_konto()',
    'public.tagesbericht_zielgespraech_lesen(uuid)',
    'public.tagesbericht_zielgespraech_protokoll_pruefen(uuid,jsonb)',
    'public.tagesbericht_zielgespraech_schreiben(jsonb)',
    'public.tagesbericht_zielgespraech_ziel_sichtbar(uuid,uuid)',
    'public.tagesbericht_zielgespraeche_uebersicht()']) f;
-- 2. EXECUTE refusé à anon : attendu 0 ligne
select f from unnest(array[
    'public.tagesbericht_zielgespraech_an()',
    'public.tagesbericht_zielgespraech_json(uuid,uuid)',
    'public.tagesbericht_zielgespraech_konto()',
    'public.tagesbericht_zielgespraech_lesen(uuid)',
    'public.tagesbericht_zielgespraech_protokoll_pruefen(uuid,jsonb)',
    'public.tagesbericht_zielgespraech_schreiben(jsonb)',
    'public.tagesbericht_zielgespraech_ziel_sichtbar(uuid,uuid)',
    'public.tagesbericht_zielgespraeche_uebersicht()']) f
 where to_regprocedure(f) is not null and has_function_privilege('anon', to_regprocedure(f), 'execute');
-- 3. tables neuves : RLS on, 0 policy, aucun droit anon/authenticated : attendu rls = t, pol = 0, anon = f, auth = f
select c.relname, c.relrowsecurity as rls, (select count(*) from pg_policy p where p.polrelid = c.oid) as pol,
       has_table_privilege('anon', c.oid, 'select') as anon, has_table_privilege('authenticated', c.oid, 'select') as auth
  from pg_class c where c.oid in (select to_regclass(x) from unnest(array['public.tagesbericht_zielgespraeche', 'public.tagesbericht_zielgespraech_ziele']) x);
-- 4. aucun 40001 dans le module : attendu 0 ligne
select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname like 'tagesbericht%' and p.prosrc like '%40001%';
-- 5. la clé reste absente (null) : attendu null
select (select c.value ->> 'tagesbericht:zielgespraech' from public.app_config c where c.key = 'read_from') as cle;
rollback;
```
- **(e) Clé** : `tagesbericht:zielgespraech` (en plus de modul ET ziele) — absente à la pose. Allumage : après `ziele` « an » ; VERDICT TB.2 (manquant) ; §94 BetrVG sans Betriebsrat (Q1) ; mention Art. 13 ; Auskunft / purge des deux tables à juger (aucune des deux n'y figure) ; motif dans le title de MeinZielgespraech.jsx:82 (z12s n° 3).
- **(f) Retour** : clé « aus » — puis, si nécessaire, l'inverse. Jamais de DELETE.
- **(g) Reste AUS** : préparation, protocole, vue d'ensemble GF.

## 310000 · A+3 · DSGVO des étapes (Auskunft, Schwärzen, purge)
- **(a) Prérequis** : garde ⓪ : tables de **200000, 220000, 240000** présentes, sinon P0001 sans rien poser ; `tagesbericht_auskunft(integer)` et `tagesbericht_aufbewahrung_purgen(date,boolean)` présentes. Redéfinit l'Auskunft (corps 100000 + sections) et la purge (corps 110000, 12 tables). **320000 doit suivre directement.**
- **(b) Fichiers** : `supabase/migrations/20261125310000_tagesbericht_dsgvo_etapes.sql` **b9758599b121** · `supabase/rollback/20261125310000_tagesbericht_dsgvo_etapes_inverse.sql` **af12f1e066c3** — source : tb2/int (5079861207 ; les commits A+3 suite ne touchent que des bancs).
- **(c) Objets** (ausstehend 20261125310000, 7 ids : funktion 2, koerper 4, spalte 1) : fonctions neuves tagesbericht_stufen_schwaerzen, tagesbericht_stufen_version ; corps remplacés auskunft, purgen ; colonne tagesbericht_weitergaben.korrekturen.
- **(d) Sonde en lecture seule** (staging puis prod, après la pose) :
```sql
begin transaction read only;
-- 1. fonctions présentes : attendu « da = true » partout
select f, to_regprocedure(f) is not null as da from unnest(array[
    'public.tagesbericht_aufbewahrung_purgen(date,boolean)',
    'public.tagesbericht_auskunft(int)',
    'public.tagesbericht_stufen_schwaerzen(text,uuid,text,int)',
    'public.tagesbericht_stufen_version(text,uuid)']) f;
-- 2. EXECUTE refusé à anon : attendu 0 ligne
select f from unnest(array[
    'public.tagesbericht_aufbewahrung_purgen(date,boolean)',
    'public.tagesbericht_auskunft(int)',
    'public.tagesbericht_stufen_schwaerzen(text,uuid,text,int)',
    'public.tagesbericht_stufen_version(text,uuid)']) f
 where to_regprocedure(f) is not null and has_function_privilege('anon', to_regprocedure(f), 'execute');
-- 4. aucun 40001 dans le module : attendu 0 ligne
select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname like 'tagesbericht%' and p.prosrc like '%40001%';
-- 6. corps posé par A+3 (tant que 320000 n'est pas posée) : attendu « da = true »
select position('tagesbericht_fenster' in p.prosrc) > 0 as da from pg_proc p where p.oid = to_regprocedure('public.tagesbericht_auskunft(int)');
rollback;
```
- **(e) Clé** : aucune clé neuve. Purge réelle : `tagesbericht:aufbewahrung_loeschen` (en dernier ; vote DELETE ACQUIS, neyy) ; Auskunft / Schwärzen : `tagesbericht:datenschutz` + la clé de chaque étape. La pose de 310000 conditionne l'allumage de vertretung, dialog et ziele.
- **(f) Retour** : clés concernées « aus » — puis, si nécessaire et APRÈS les inverses de 340000 et 320000, l'inverse (corps 100000 et 110000). Jamais de DELETE.
- **(g) Reste AUS** : sections d'étape de l'Auskunft (chacune sous sa clé), Schwärzen des étapes, purge réelle (à blanc par défaut).

## 320000 · D4 · Übergabe + cloches (r1b)
- **(a) Prérequis** : garde ⓪ : **D1** (`traeger_am` et table tagesbericht_fenster) et **A+3** (`tagesbericht_stufen_schwaerzen(text,uuid,text,integer)`, `tagesbericht_stufen_version(text,uuid)`) sinon P0001, rien posé. notification_upsert appelée seulement si présente. Redéfinit l'Auskunft et la purge depuis le corps EXACT d'A+3 (ajouts seuls, vérifié). **Directement après 310000.** Jamais -r1 @3f3826cd83.
- **(b) Fichiers** : `supabase/migrations/20261125320000_tagesbericht_uebergabe.sql` **54c673115e4d** · `supabase/rollback/20261125320000_tagesbericht_uebergabe_inverse.sql` **78b1afbe92f8** — source : m3/tb-d4-uebergabe-r1b @c4935c3b9b (inchangés).
- **(c) Objets** (40 ids, sur la branche) : table tagesbericht_uebergaben ; fonctions neuves 7 ; corps remplacés auskunft (+ uebergaben) et purgen (13 tables ; notes effacées juste avant les fenêtres, clé étrangère sans ON DELETE) — DERNIER écrivain de la purge.
- **(d) Sonde en lecture seule** (staging puis prod, après la pose) :
```sql
begin transaction read only;
-- 1. fonctions présentes : attendu « da = true » partout
select f, to_regprocedure(f) is not null as da from unnest(array[
    'public.tagesbericht_aufbewahrung_purgen(date,boolean)',
    'public.tagesbericht_auskunft(int)',
    'public.tagesbericht_uebergabe_an()',
    'public.tagesbericht_uebergabe_glocken(boolean)',
    'public.tagesbericht_uebergabe_json(uuid)',
    'public.tagesbericht_uebergabe_konto()',
    'public.tagesbericht_uebergabe_lesen()',
    'public.tagesbericht_uebergabe_schreiben(jsonb,int)',
    'public.tagesbericht_uebergabe_tage(uuid,uuid)']) f;
-- 2. EXECUTE refusé à anon : attendu 0 ligne
select f from unnest(array[
    'public.tagesbericht_aufbewahrung_purgen(date,boolean)',
    'public.tagesbericht_auskunft(int)',
    'public.tagesbericht_uebergabe_an()',
    'public.tagesbericht_uebergabe_glocken(boolean)',
    'public.tagesbericht_uebergabe_json(uuid)',
    'public.tagesbericht_uebergabe_konto()',
    'public.tagesbericht_uebergabe_lesen()',
    'public.tagesbericht_uebergabe_schreiben(jsonb,int)',
    'public.tagesbericht_uebergabe_tage(uuid,uuid)']) f
 where to_regprocedure(f) is not null and has_function_privilege('anon', to_regprocedure(f), 'execute');
-- 3. tables neuves : RLS on, 0 policy, aucun droit anon/authenticated : attendu rls = t, pol = 0, anon = f, auth = f
select c.relname, c.relrowsecurity as rls, (select count(*) from pg_policy p where p.polrelid = c.oid) as pol,
       has_table_privilege('anon', c.oid, 'select') as anon, has_table_privilege('authenticated', c.oid, 'select') as auth
  from pg_class c where c.oid in (select to_regclass(x) from unnest(array['public.tagesbericht_uebergaben']) x);
-- 4. aucun 40001 dans le module : attendu 0 ligne
select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname like 'tagesbericht%' and p.prosrc like '%40001%';
-- 5. la clé reste absente (null) : attendu null
select (select c.value ->> 'tagesbericht:uebergabe' from public.app_config c where c.key = 'read_from') as cle;
-- 6. corps de D4 = corps d'A+3 + uebergaben : attendu a3 = t, d4 = t, et, tant que 340000 n'est pas posée, g1 = f
select position('tagesbericht_fenster' in p.prosrc) > 0 as a3, position('tagesbericht_uebergaben' in p.prosrc) > 0 as d4,
       position('auftrag_quittungen' in p.prosrc) > 0 as g1
  from pg_proc p where p.oid = to_regprocedure('public.tagesbericht_auskunft(int)');
-- 7. purge à 13 tables : attendu « da = true » (les notes avant les fenêtres)
select position('tagesbericht_uebergaben' in p.prosrc) > 0 as da from pg_proc p where p.oid = to_regprocedure('public.tagesbericht_aufbewahrung_purgen(date,boolean)');
rollback;
```
- **(e) Clé** : `tagesbericht:uebergabe` (en plus de modul ET vertretung) — absente à la pose. Allumage : après `vertretung` « an » ; tlvv OUI s.r. (R1, R2 levées ; R-a documentée) ; R3 13 tables tranchée (propriétaire) ; cloches à blanc par défaut (`p_ausfuehren false`), envoi réel avec les 3 clés ; planification du job des cloches (fiche) ; UebergabeNotiz à monter par D3.
- **(f) Retour** : clé « aus » — puis, si nécessaire et APRÈS l'inverse de 340000, l'inverse (corps A+3 à l'octet). Jamais de DELETE.
- **(g) Reste AUS** : notes d'Übergabe, cloches ; la section `uebergaben` n'apparaît dans l'Auskunft que s'il y a une note.

## 330000 · A+2b r2 · Angaben du Datenschutzhinweis (Art. 13)
- **(a) Prérequis** : **100000** posée (elle crée hinweis_fassung « select 1 », hinweis_lesen, hinweis_bestaetigen(int)) ; table `tabellen_klassen` (EXISTANTE : une ligne de classe « betrieb » y est écrite, pas de donnée de personne). Aucune garde P0001 : les RPC gardent par `to_regprocedure` (42501 si la base manque). Indépendante de 200000-320000 ; posée au rang 12, avant 340000 (kvxt). **Si 100000 est rejouée, rejouer 330000** (sinon Fassung = 1 et Hinweis d'avant r2).
- **(b) Fichiers** : `supabase/migrations/20261125330000_tagesbericht_hinweis_angaben.sql` **d23eb8209a79** · `supabase/rollback/20261125330000_tagesbericht_hinweis_angaben_inverse.sql` **326b7ea7e05a** (r2 ; r1 était 8f7a59f9c153 / 95b54b171eb2) — source : patchs `travail/TB.2/a2b-patches/0001-0005` (0001 + 0004 pour les fichiers SQL ; RENDU 1pad).
- **(c) Objets** : table tagesbericht_hinweis_angaben (une ligne id = 1, RLS on, 0 policy, tout révoqué, service_role seul ; « Nie löschen ») ; colonne tagesbericht_personen.hinweis_textfassung ; fonctions neuves hinweis_angaben_json (service_role), hinweis_angaben_lesen, hinweis_angaben_schreiben (leitung seule ; PT409), hinweis_textfassung (service_role), hinweis_bestaetigen(int,int) (refuse un texte incomplet, 22023) ; corps remplacés hinweis_fassung, hinweis_lesen, hinweis_bestaetigen(int) (DERNIER écrivain des trois). Fassung effective = couple (fassung en base, `hinweis_textfassung()`).
- **(d) Sonde en lecture seule** (staging puis prod, après la pose ; la sonde 6 se rejoue juste AVANT l'allumage) :
```sql
begin transaction read only;
-- 1. fonctions présentes : attendu « da = true » partout
select f, to_regprocedure(f) is not null as da from unnest(array[
    'public.tagesbericht_hinweis_angaben_json()',
    'public.tagesbericht_hinweis_angaben_lesen()',
    'public.tagesbericht_hinweis_angaben_schreiben(jsonb,int)',
    'public.tagesbericht_hinweis_bestaetigen(int)',
    'public.tagesbericht_hinweis_bestaetigen(int,int)',
    'public.tagesbericht_hinweis_fassung()',
    'public.tagesbericht_hinweis_lesen()',
    'public.tagesbericht_hinweis_textfassung()']) f;
-- 2. EXECUTE refusé à anon : attendu 0 ligne
select f from unnest(array[
    'public.tagesbericht_hinweis_angaben_json()',
    'public.tagesbericht_hinweis_angaben_lesen()',
    'public.tagesbericht_hinweis_angaben_schreiben(jsonb,int)',
    'public.tagesbericht_hinweis_bestaetigen(int)',
    'public.tagesbericht_hinweis_bestaetigen(int,int)',
    'public.tagesbericht_hinweis_fassung()',
    'public.tagesbericht_hinweis_lesen()',
    'public.tagesbericht_hinweis_textfassung()']) f
 where to_regprocedure(f) is not null and has_function_privilege('anon', to_regprocedure(f), 'execute');
-- 2 bis. internes réservées à service_role : attendu 0 ligne (ni authenticated)
select f from unnest(array[
    'public.tagesbericht_hinweis_angaben_json()',
    'public.tagesbericht_hinweis_fassung()',
    'public.tagesbericht_hinweis_textfassung()']) f
 where to_regprocedure(f) is not null and has_function_privilege('authenticated', to_regprocedure(f), 'execute');
-- 3. table neuve : RLS on, 0 policy, aucun droit anon/authenticated : attendu rls = t, pol = 0, anon = f, auth = f
select c.relname, c.relrowsecurity as rls, (select count(*) from pg_policy p where p.polrelid = c.oid) as pol,
       has_table_privilege('anon', c.oid, 'select') as anon, has_table_privilege('authenticated', c.oid, 'select') as auth
  from pg_class c where c.oid in (select to_regclass(x) from unnest(array['public.tagesbericht_hinweis_angaben']) x);
-- 4. aucun 40001 dans le module : attendu 0 ligne
select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname like 'tagesbericht%' and p.prosrc like '%40001%';
-- 5. corps de 330000 (et non « select 1 » de 100000) : attendu fassung = t, lesen = t
select position('tagesbericht_hinweis_angaben' in (select prosrc from pg_proc where oid = to_regprocedure('public.tagesbericht_hinweis_fassung()'))) > 0 as fassung,
       position('vollstaendig' in (select prosrc from pg_proc where oid = to_regprocedure('public.tagesbericht_hinweis_lesen()'))) > 0 as lesen;
-- 6. SONDE D'ALLUMAGE (la seule valeur lue ; jamais les champs) : « false » à la pose (aucune ligne) ;
--    « true » exigé AVANT l'UPDATE tagesbericht:datenschutz « an »
select public.tagesbericht_hinweis_angaben_json() ->> 'vollstaendig' as vollstaendig;
-- 7. la clé datenschutz garde l'état d'avant la pose (attendu : celui noté par M8 AVANT la pose ; jamais « an » à la pose)
select (select c.value ->> 'tagesbericht:datenschutz' from public.app_config c where c.key = 'read_from') as cle;
rollback;
```
- **(e) Clés** : `tagesbericht:datenschutz` (existante, 100000 : la carte et le Tor côté employés) et `tagesbericht:datenschutz_angaben` (NEUVE, client seul, A+2b r5, verdict TB.2 concept v7 : l'éditeur des Angaben au Stamm, leitung ; aucune migration ne la lit, aucune ligne ETAT-CIBLE.json ; fiche `docs/schalter/tagesbericht-datenschutz_angaben.md`). Les RPC des Angaben ne demandent QUE `tagesbericht:modul` : la GF remplit AVANT l'allumage de `datenschutz`. Clé `datenschutz_angaben` AUS = le Stamm d'hier au bit près. **Ordre d'allumage** : (1) pose 330000 (et client A+2b r5) ; (1 bis) UPDATE `datenschutz_angaben` « an » ; (2) la GF saisit les six Angaben dans l'app (Stamm) ; (3) sonde `select public.tagesbericht_hinweis_angaben_json() ->> 'vollstaendig';` = **true** (en lecture seule ; ne jamais lire les champs) ; (4) seulement alors l'UPDATE `datenschutz` « an ». Sinon NE PAS allumer. Garde côté client et serveur en r2 (carte seulement si complète ; « Verstanden » refusé 22023 si incomplet), mais la sonde reste exigée. À acter : l'Administrator (leitung) peut écrire les Angaben (k682 constat 2 ; r2 : ligne « Unterschreiben muss die Geschäftsführung selbst … »). VERDICT r2 manquant (contre-vérification M8.ersatz-m3).
- **(f) Retour** : d'abord `update public.app_config set value = value || '{"tagesbericht:datenschutz":"aus"}'::jsonb where key = 'read_from';` — puis, seulement si nécessaire et APRÈS l'inverse de 340000, l'inverse : corps 100000 mot pour mot de hinweis_fassung, hinweis_lesen, hinweis_bestaetigen(int) ; les 5 fonctions neuves tombent ; table et colonne gardées avec leurs valeurs (relues au re-aller). Jamais de DELETE.
- **(g) Reste AUS** : la carte du Hinweis chez chacun (sans `datenschutz` « an ») ; l'écran HinweisAngaben de la GF est visible avec le module seul (écart nommé k682 n° 7 : onglet Stamm de la GF).

## 340000 · G1 · Quittances d'Aufträge dans l'Auskunft
- **(a) Prérequis** : garde ⓪ : **320000** (le corps de `tagesbericht_auskunft(integer)` contient `tagesbericht_uebergaben`) ET **260000** (table tagesbericht_auftrag_empfang), sinon P0001, rien posé. **DERNIÈRE migration du train à écrire l'Auskunft.** Numéro confirmé par M8.tb2 (kvxt : après 320000 et 330000).
- **(b) Fichiers** : `supabase/migrations/20261125340000_tagesbericht_auftrag_auskunft.sql` **11ddf0b05c85** · `supabase/rollback/20261125340000_tagesbericht_auftrag_auskunft_inverse.sql` **03822567be69** — source : ersatz/tb-g1-auftrag-r2 @b60512939e.
- **(c) Objets** : AUCUNE table, AUCUN droit neuf, AUCUNE donnée. Corps de l'Auskunft posé par D4 mot pour mot (diff : 13 lignes ajoutées, aucune retirée) + section `auftrag_quittungen` du sommaire (auftrag_id, funktion_id, funktion, rolle, art, datum, am, frist ; jamais grund, jamais l'expéditeur, jamais un autre profil), seulement s'il y a une quittance : sinon JSON de D4 au bit près. Mêmes droits (authenticated, service_role ; jamais anon). Manifeste : aucune ligne 20261125340000 sur la branche → À CONFIRMER au vergleich d'intégration.
- **(d) Sonde en lecture seule** (staging puis prod, après la pose) :
```sql
begin transaction read only;
-- 1. fonction présente : attendu « da = true »
select to_regprocedure('public.tagesbericht_auskunft(int)') is not null as da;
-- 2. EXECUTE refusé à anon : attendu f
select has_function_privilege('anon', to_regprocedure('public.tagesbericht_auskunft(int)'), 'execute') as anon;
-- 3. DERNIER corps de l'Auskunft = A+3 + D4 + G1 : attendu a3 = t, d4 = t, g1 = t, grund = f
select position('tagesbericht_fenster' in p.prosrc) > 0 as a3, position('tagesbericht_uebergaben' in p.prosrc) > 0 as d4,
       position('auftrag_quittungen' in p.prosrc) > 0 as g1, position('q.grund' in p.prosrc) > 0 as grund
  from pg_proc p where p.oid = to_regprocedure('public.tagesbericht_auskunft(int)');
-- 4. aucun 40001 dans le module : attendu 0 ligne
select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname like 'tagesbericht%' and p.prosrc like '%40001%';
rollback;
```
- **(e) Clé** : aucune clé neuve. La section vit sous la porte de l'Auskunft (`tagesbericht_datenschutz_konto` : modul + datenschutz). Elle n'a de contenu que si `tagesbericht:auftrag` a servi. Allumage : sans objet ; VERDICT TB.2 sur G1 t2 (manquant).
- **(f) Retour** : l'inverse rend le corps de D4 À L'OCTET (md5 du prosrc égal). C'est le PREMIER inverse à jouer de tout retour qui touche 320000, 310000, 260000 ou 100000. Jamais de DELETE.
- **(g) Reste AUS** : rien de neuf ; sans quittance, l'Auskunft est celle de D4.

## Clients (aucune migration)
Les écrans des lots sont sous leur clé, AUS au bit près (empreintes des bancs). Ce qui suit se déploie avec le client, pas avec une migration.
- **FIX9** — `travail/TB.2/fix9-patches/0001` (9410571e8c, base e7448b1dd1 ; RENDU idr1). Réserves F1 de la saisie éclair : barre au-dessus de .mobbar, collante sauf champ en focus, aperçu replié, confirmation non rouge, puce ≥ 4,5:1, etc. **Doit être déployé AVANT `tagesbericht:schnell` « an ».** Clé schnell AUS : rendu identique au bit près. Non traités : n° 6 (scroll-margin), « Nächster offener Tag ». k97p : M8.ersatz-m3 (k258) — **VERDICT manquant**. Le patch ne s'applique PAS à plat sur tb2/int (MeinTagesbericht.jsx, styles/tagesbericht.js : contexte) → `git am -3` à l'intégration.
- **FIX10** — `travail/TB.2/fix10-patches/0001-0002` (8155beb5c1, eb1fb47c25 ; RENDU o416). (1) le Stamm reçoit `konten=` au lieu de `namen=` et affiche les noms (défaut de la base, visible dès que le module est « an » : sans clé propre) ; (2) jeton M8 : `src/components/Bestaetigen.jsx` (HORS module, coque) « Abbrechen » au survol 4,20 → 13,61:1. Aucune empreinte AUS du module changée. k97p : M8.ersatz-m3 — **VERDICT manquant**. 0001 ne s'applique pas à plat sur tb2/int (TagesberichteTeam.jsx) → `git am -3` ; 0002 s'applique.
- **A+2b client** (patchs 0002, 0003, 0005) : carte du Hinweis seulement si `vollstaendig` ; sinon l'ancienne case, empreinte = clé AUS. Même VERDICT que 330000.
- **Jetons App.jsx** (hérités de M3) : C-APP-PATCH (une ligne) avant `vorrat` « an » ; B4-APP-PATCH Patch 3 à reprendre (déplacement interdit) avant `dialog` « an ».
- **Bits de repeinte** — `tagesberichtSchalterStand()` (src/modules/tagesbericht/schalter.js, tb2/int) : 0 = module AUS ; 1 = module seul ; **2 = module + erinnerung** ; puis bits disjoints au-dessus : **+4 dialog, +8 ziele, +16 vertretung**. Toutes ces clés absentes = 0, 1 ou 2, comme hier. Le « + 2 » de D pour vertretung est retiré (il tombait sur erinnerung) ; banc schalter « bits disjoints » 16 combinaisons. Les autres clés (vorrat, lernen, schnell, datenschutz, auftrag, ablauf, vorschlag, zielgespraech, uebergabe) n'ajoutent ni vue ni menu : pas de bit, pas de repeinte de la coque. NIT : le commentaire l.192-196 parle encore de « + 2 quand vertretung (3, 4) » ; le code dit 16.
- Visuels (z12s, non bloquants pour la pose clé AUS) : boutons désactivés au doigt → ligne de motif visible sous le bouton (G3, F2, F3, E4) ; G1 « Funktion ohne Abteilung » à tort ; F4 bouton-icône ; lot Design.

## Non posable aujourd'hui
| # | Lot | Raison | Ce qui débloque |
|---|---|---|---|
| 270000 | G2 r3 | **Réserve ouverte bloquante** : état bloqué « … nicht verfügbar » + « … wird geladen … » ensemble pour toujours (AblaufVerwaltung.jsx:51/:98), « à corriger AVANT la pose », encore là dans d34f1ba1d2 (z12s n° 1). Stub `tagesbericht_ablauf_traeger` non branché sur D1 (78vy). Écriture dans app_state (dossier `funktion_folge`) « à ta vérification » (jdbw). **VERDICT manquant** : relecture de G2 r3 par TB.2 (k258). Pas sur tb2/int. | r4 de M8.ersatz-m3 + VERDICT TB.2 + md5 neuf ici. |
| 300000 | E4 r1 | **VERDICT manquant** : relecture k97p r1 par TB.2 « en cours » (k258). Point à trancher : `tagesbericht_zielgespraeche` / `_zielgespraech_ziele` ne sont ni dans l'Auskunft (340000) ni dans la purge (320000) — relevé ici par grep, à juger par le relecteur. Pas sur tb2/int. | VERDICT TB.2. |
| 260000 | G1 r2 t2 | **VERDICT manquant** : relecture de G1 t2 @b60512939e par TB.2 (k258). Pas sur tb2/int (garde P0001 sans D1 : intégrer après D, ce qui est fait). | VERDICT TB.2 ; intégration sur tb2/int. |
| 340000 | G1 auskunft | Dépend de 260000 (garde) et de 320000. Même **VERDICT manquant** que G1 t2. Aucune ligne « ausstehend » 20261125340000 dans le manifeste de b60512939e (koerper de l'Auskunft) — À CONFIRMER au vergleich d'intégration. | VERDICT TB.2 ; 260000 et 320000 posées. |
| 280000 | F2 r3 | **VERDICT manquant** : relecture F2 r3 @68c7fdc1b6 avec la ligne CMP-PAIE (M3-2 → TB.2, soxy) ; OUI paie de M3 (hegm) encore « À CONFIRMER ». L'auteur dit la réserve g8pi levée (r7ja : aucune fuite d'heure). Visuel OUI. Pas sur tb2/int. | VERDICT TB.2 avec CMP-PAIE. |
| 330000 | A+2b r2 | **VERDICT manquant** sur r2 : contre-vérification k97p + vote DSGVO par M8.ersatz-m3 (k258) ; k682 (OUI s.r.) portait sur r1 8f7a59f9c153. Patchs pas encore sur tb2/int (0001-0005 ne s'appliquent pas à plat : `git am -3`). | VERDICT r2 ; intégration. |
| 320000 | D4 r1b | VERDICT OUI s.r. (tlvv, aucune bloquante) ; R3 13 tables tranchée par le propriétaire (notes incluses). **Pas encore sur tb2/int** ; contre-vérification TB.2 (k258). Ses fixtures épinglent E à 30f836685707 : à remplacer par les vraies migrations à l'intégration (qktc n° 2). | Intégration + suite verte (G0). |
| 240000 | E | md5 neuf 12dc455304a6 (K14, intégration TB.2) : à reporter dans le k97p. Réserve 2eti / gh32 (seuil de 2 auteurs PAR CASE fonction × Art) : le corps masque par Art (l. 851-856) ; la levée formelle n'est pas trouvée sur le bus → À CONFIRMER **avant `ziele` « an »** (pas avant la pose). | Acte de levée gh32. |
| 200000-240000, 310000 | D1, C, B, G3, E, A+3 | Sur tb2/int, VERDICTS rendus (gz66, tlvv, 6fqk/2eti, q509) ; restent G0 : suite complète verte (en cours, 6 tranches) et recontrôle des committers sur les shas définitifs (gz66 réserve 3). | Suite verte. |

## Après chaque pose, et retour
- Sonde de la fiche (attendus en commentaire), puis `docs/schalter/sonde-etat-cible.sql` : `read_from` doit garder la clé de l'étape absente. En fin de train : la sonde de croisement.
- Retour de plusieurs lots : TOUJOURS en ordre inverse de pose (**340000 avant 330000 avant 320000 avant 310000** … avant 200000). Chaque inverse remet le corps de la migration précédente (table des croisements). Jouer l'inverse de 320000 sans celui de 340000 d'abord ferait perdre la section `auftrag_quittungen` sans erreur ; jouer celui de 310000 sous 320000 rendrait à l'Auskunft le corps de 100000.
- Retour d'abord par la clé (UPDATE ||, jamais un retrait de clé, jamais de DELETE) ; un inverse n'est jamais joué d'office ; les tables et données restent.
- Manifeste : retirer la ligne ausstehend de la version posée et réécrire le manifeste de prod (acte de M8).

droits : runbook en lecture (git show, md5sum, git apply dans un dossier jetable hors dépôt), aucune pose (M8 seul pose), aucun commit
