# Allumage des 4 clés « après pose l » — contre-épreuve (V2, 18.12.2026)

Ordre COORD 20:45Z. Pour chaque clé : ce qu'elle change, le contrôle SQL **en lecture seule** à lancer sur le **staging puis la
prod juste après l'allumage**, et le retour. Aucune requête ici n'écrit, sauf les blocs « Retour », qui ne servent que si le
contrôle échoue. Aucun secret, aucune paie, aucun nom de personne.

Notation : `:T_AN` = l'heure UTC de l'allumage de la clé (à remplacer, ex. `'2026-12-18 21:30:00+00'`). La carte des clés est
`public.app_config` (`key = 'read_from'`, `value` jsonb) ; toutes les clés ci-dessous sont **AUS tant qu'elles sont absentes**.

Ordre conseillé : `fix:leser_akteur_1218` → `fix:material_gsmr_1218` → `concept:v2_ueberwachung_1218` →
`concept:v2_signal_zustaende_1218`. Les deux premières sont **client seulement** (aucune migration). Les deux dernières ont
leur migration dans la pose l (`20261218200000_v2_ueberwachung.sql`, `20261218170000_v2_signal_marken.sql`) : contrôle 0
de chacune avant l'allumage.

## 0. Contrôle commun (avant et après chaque allumage)

```sql
-- la valeur des 4 clés et des 2 clés dont dépend signal_zustaende
select k, coalesce(c.value ->> k, '(absente = AUS)') as wert
from public.app_config c,
     unnest(array['fix:leser_akteur_1218', 'fix:material_gsmr_1218', 'concept:v2_ueberwachung_1218',
                  'concept:v2_signal_zustaende_1218', 'concept:v2_signale_1218', 'concept:v2_echte_daten_1217']) as k
where c.key = 'read_from'
order by k;
```

Attendu : seule la clé qu'on vient d'allumer change, et elle vaut exactement `an`.

---

## 1. `fix:leser_akteur_1218` (client seulement)

**Effet** : avant que l'acteur de la session soit connu, les lectures `zwilling_schutz_regler_lesen` et
`zwilling_ablauf_stufen_lesen` n'appellent plus le serveur. Un compte Mitarbeiter (ou un compte sans profil du bureau) ne les
appelle plus du tout ; un compte du bureau les appelle une fois. Effet attendu : **0 nouveau 403** sur ces deux RPC dans les
edge_logs.

**Contrôle SQL** : la clé vaut `an` (bloc 0). Les deux fonctions existent, rien d'autre ne change au serveur :

```sql
select p.proname, pg_get_function_identity_arguments(p.oid) as args, p.prosecdef as security_definer
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname in ('zwilling_schutz_regler_lesen', 'zwilling_ablauf_stufen_lesen');
-- attendu : 2 lignes
```

**Contrôle des journaux** (Logs Explorer du projet), forme demandée, prête à l'emploi :

```sql
-- 403 sur les deux lectures depuis l'allumage : attendu 0
select timestamp, event_message
from logs
where source = 'edge_logs'
  and timestamp >= :T_AN
  and (event_message like '%/rest/v1/rpc/zwilling_schutz_regler_lesen%'
       or event_message like '%/rest/v1/rpc/zwilling_ablauf_stufen_lesen%')
  and event_message like '%403%'
order by timestamp desc
limit 200;
```

Même requête sur la fenêtre de comparaison (`timestamp >= :T_AN - interval '60 minutes' and timestamp < :T_AN`) : elle doit
montrer les 403 d'avant (la cause du ROUGE PROD 18:50–19:30Z). Si l'explorateur n'a pas de table `logs` mais `edge_logs` à
colonnes imbriquées, la même chose s'écrit :

```sql
select t.timestamp, r.method, r.path, res.status_code
from edge_logs as t
  cross join unnest(t.metadata) as m
  cross join unnest(m.request) as r
  cross join unnest(m.response) as res
where t.timestamp >= :T_AN
  and r.path in ('/rest/v1/rpc/zwilling_schutz_regler_lesen', '/rest/v1/rpc/zwilling_ablauf_stufen_lesen')
order by t.timestamp desc
limit 200;
-- attendu : aucune ligne avec status_code = 403 ; des 200 seulement pour des comptes du bureau
```

**Ne prouve pas** : qu'un compte Mitarbeiter neuf se soit connecté dans la fenêtre. S'il n'y a eu aucun appel du tout, dire
« pas de trafic, effet non mesuré » (jamais « 0 erreur, donc bon »). Pour le mesurer, se connecter avec un compte Mitarbeiter
de test et relancer la requête.

**Retour** :

```sql
update public.app_config set value = value - 'fix:leser_akteur_1218' where key = 'read_from';
```

Aucun état serveur : l'app revient au comportement d'hier à la prochaine lecture de la carte.

---

## 2. `fix:material_gsmr_1218` (client seulement)

**Effet** : à l'écran et à l'import Excel, un matériel écrit « GSM-R », « Gsmr » ou « GMSR » se rattache à l'article du Lager
« Orange-GSMR » (`std-gmsr`), **s'il est le seul article de cette clé**. La clé n'écrit rien : les semaines déjà posées
(KW 50–52) se rattachent par `scripts/dispo/material-rattacher.mjs`, pas par la clé.

**Contrôle SQL** : la condition « un seul article » est vraie dans l'inventaire.

```sql
-- les articles dont le nom compare comme « gsmr » (sans espaces, tirets ni « orange »)
select a ->> 'id' as id, a ->> 'name' as name
from public.app_state s,
     jsonb_array_elements((s.value::jsonb) -> 'inventar') as a
where s.key = 'state:material'
  and regexp_replace(regexp_replace(lower(a ->> 'name'), '[^a-z0-9]', '', 'g'), '^orange', '') in ('gsmr', 'gmsr');
-- attendu : exactement 1 ligne, id = std-gmsr. 0 ou 2+ lignes : NE PAS allumer (rien ne se rattacherait, ou au hasard).
```

```sql
-- la clé n'écrit rien : aucune semaine du plan modifiée par l'allumage lui-même
select count(*) as wochen_geaendert
from public.app_state
where key like 'plan:week:%' and updated_at >= :T_AN;
-- attendu : seulement les écritures de planification normales (comparer avec la même fenêtre d'hier) ; aucune hausse
```

**Effet à constater à l'écran** (pas en SQL) : une ligne « GSM-R » sans article d'une semaine de test ne dit plus
« Nicht im Lagerbestand ».

**Retour** :

```sql
update public.app_config set value = value - 'fix:material_gsmr_1218' where key = 'read_from';
```

Aucun état serveur. Une ligne rattachée entre-temps par l'import garde son article (comme une saisie à la main).

---

## 3. `concept:v2_ueberwachung_1218` (client ET serveur)

**Effet** : le serveur lit la clé (`public.v2_ueberwachung_an()`). Quand elle est AN :
- un fait de `zwilling_fakten` qui n'est plus redit est fermé avec `ende = 'nicht_mehr_gemeldet'` ; toute autre fermeture prend
  `ende = 'geschlossen'` (déclencheur `zwilling_fakten_ende`) ;
- chaque groupe mesuré laisse son pouls dans `zwilling_melde_puls` ;
- `zwilling_ueberwachung_stand()` répond (sinon 55000) ;
- l'écran « Was läuft ohne offenen Browser? » apparaît sous la Selbstständigkeit, pour la Geschäftsführung.

**Contrôle 0, avant l'allumage** (la migration est là) :

```sql
select
  to_regclass('public.zwilling_melde_puls') is not null as puls_tabelle,
  exists (select 1 from information_schema.columns
          where table_schema = 'public' and table_name = 'zwilling_fakten' and column_name = 'ende') as spalte_ende,
  exists (select 1 from pg_trigger where tgname = 'zwilling_fakten_ende' and not tgisinternal) as ausloeser,
  exists (select 1 from pg_proc where proname = 'zwilling_ueberwachung_stand') as stand_funktion,
  public.v2_ueberwachung_an() as schalter_an;
-- attendu avant : true, true, true, true, false ; après l'allumage : schalter_an = true
```

**Contrôle après l'allumage** (laisser passer au moins un passage du Kompass, c'est-à-dire une ouverture d'app) :

```sql
-- ① les fermetures depuis l'allumage portent toutes leur fin
select ende, count(*)
from public.zwilling_fakten
where not offen and geschlossen_am >= :T_AN
group by ende;
-- attendu : seulement 'nicht_mehr_gemeldet' et/ou 'geschlossen' ; une ligne ende = NULL est un ÉCHEC (déclencheur inactif)

-- ② les faits fermés avant l'allumage ne sont pas réécrits
select count(*) as alt_umgeschrieben
from public.zwilling_fakten
where geschlossen_am < :T_AN and ende is not null;
-- attendu : 0

-- ③ le pouls
select quelle, herkunft, zuletzt
from public.zwilling_melde_puls
order by zuletzt desc
limit 20;
-- attendu : des lignes avec zuletzt >= :T_AN dès qu'un navigateur a publié ; vide = « pas encore mesuré », pas une panne
```

**Ne casse pas** : le nombre de faits ouverts reste du même ordre qu'avant (`select count(*) from public.zwilling_fakten where
offen;`, avant et 30 min après). La surveillance ne ferme rien de plus qu'hier ; elle dit seulement comment c'est fermé.

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_ueberwachung_1218' where key = 'read_from';
-- puis : select public.v2_ueberwachung_an();  → false
```

Le déclencheur et la fonction redeviennent sans effet. Les valeurs `ende` déjà écrites et le pouls restent (faits gardés,
jamais effacés). Retour complet du serveur seulement sur décision : `supabase/rollback/20261218200000_v2_ueberwachung_inverse.sql`.

---

## 4. `concept:v2_signal_zustaende_1218` (client ; table de la migration)

**Effet** : les quatre états d'un signal V2 (« Gelesen », « Übernommen », « Ausgeführt », « Ergebnis geprüft ») sont gardés
par dossier et par profil dans `public.v2_signal_marken`, et la cloche V1 à l'Einsatzleitung (conflit d'absence) porte
l'identifiant de la Schicht `abwesenheit-konflikt:<Woche>:...`, ce qui fait qu'une réémission remplace au lieu d'empiler.
**Sans effet** si `concept:v2_signale_1218` ou `concept:v2_echte_daten_1217` n'est pas AN (bloc 0).

**Contrôle 0, avant l'allumage** :

```sql
select
  to_regclass('public.v2_signal_marken') is not null as tabelle,
  (select relrowsecurity from pg_class where oid = 'public.v2_signal_marken'::regclass) as rls,
  exists (select 1 from pg_trigger where tgname = 'trg_v2_signal_marken_vorwaerts' and not tgisinternal) as vorwaerts,
  (select count(*) from pg_policies where schemaname = 'public' and tablename = 'v2_signal_marken') as politiken;
-- attendu : true, true, true, 3 (lesen, setzen, aendern ; aucune politique de suppression)
```

**Contrôle après l'allumage** :

```sql
-- ① les marques posées depuis l'allumage (par profil, jamais par personne)
select profil,
       count(*) as dossiers,
       count(gelesen_am) as gelesen, count(uebernommen_am) as uebernommen,
       count(ausgefuehrt_am) as ausgefuehrt, count(ergebnis_geprueft_am) as geprueft,
       max(geaendert_am) as zuletzt
from public.v2_signal_marken
where geaendert_am >= :T_AN
group by profil;
-- attendu : des lignes dès qu'un profil a ouvert un dossier ; vide = pas encore utilisé

-- ② les cloches V1 du conflit d'absence portent l'identifiant, et ne s'empilent pas
select count(*) as neue_glocken,
       count(*) filter (where quelle_id like 'abwesenheit-konflikt:%') as mit_kennung,
       count(*) - count(distinct coalesce(quelle_id, id::text)) as doppelt
from public.notifications
where typ = (select typ from public.notifications
             where quelle_id like 'abwesenheit-konflikt:%' order by created_at desc limit 1)
  and created_at >= :T_AN;
-- attendu : mit_kennung = neue_glocken ; doppelt = 0. Aucune cloche dans la fenêtre : « non mesuré », pas une réussite.
```

**Ne casse pas** : aucune ligne V2 dans la Glocke (canal « still ») — le compte des cloches par jour reste celui d'hier
(`select date_trunc('hour', created_at), count(*) from public.notifications where created_at >= :T_AN - interval '1 day'
group by 1 order by 1;`, pas de saut à l'heure de l'allumage).

**Retour** :

```sql
update public.app_config set value = value - 'concept:v2_signal_zustaende_1218' where key = 'read_from';
```

Plus rien n'est lu ni écrit, « Meine Signale » redevient celle d'hier. Les marques déjà posées restent dans la table (sans effet).
Retour complet du serveur seulement sur décision : `supabase/rollback/20261218170000_v2_signal_marken_inverse.sql` (les
marques sont alors perdues, les signaux redeviennent « neu »).

---

## Ce que ce document ne fait pas

- Il n'allume rien et ne lance rien : l'allumage et les requêtes sont faits par la coordination.
- Les requêtes de journaux supposent l'explorateur de journaux du projet ; si la source `edge_logs` n'y est pas, le noter tel
  quel (« journaux non lus »), ne pas conclure à 0.
- Les noms de colonnes viennent des migrations de la pose l (`20260717000002`, `20260724100000`, `20261213050000_zwilling_ein_zustand`,
  `20261218170000`, `20261218200000`) ; `state:material` et `plan:week:*` viennent du banc C27. Une erreur de colonne au
  staging se corrige ici avant la prod.
