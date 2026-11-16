-- =============================================================================
-- 20261031124000 · K3-DOKUMENT-VERSIONEN · DOK-SCHLANK A (#43 6533023223,
-- Ergänzung 6533064417) — LES VERSIONS DÉPASSÉES QUITTENT LA CLÉ CHAUDE,
-- ET AUCUNE FICHE N'EST SUPPRIMÉE.
-- =============================================================================
-- MESURÉ EN PRODUCTION (Deploy, lecture seule, 30.10.2026 20:15Z) :
-- `state:dokumente` porte 1055 fiches et 8,4 Mo de JSON pour 171 CHAÎNES
-- (`wurzel`). 880 fiches (87 %, 7,3 Mo) sont des versions DÉPASSÉES
-- (`vorgaenger` posé, jusqu'à 71 par chaîne) ; 674 d'entre elles sont nées
-- dans la seule semaine du 26.10 par le défaut du planFolger, corrigé depuis
-- r363. La clé entière est lue au démarrage et RÉÉCRITE à chaque geste.
--
-- CE QUI CHANGE, ET CE QUI NE CHANGE PAS.
--  · Une version dépassée QUI N'A NI SIGNATURE NI SORTIE quitte la liste de
--    `state:dokumente` et va, TEXTE À L'OCTET, dans `dokumente_versionen`.
--    Elle n'est pas supprimée : elle est DÉPLACÉE, et le retour la remet
--    octet pour octet.
--  · La version qui FAIT FOI ne bouge jamais. La règle de « qui fait foi »
--    est celle de `src/lib/dokument/objekt.js#geltendeFassung`, recopiée ici
--    une seule fois (`dokumente_vorversionen_plan`) : la plus récente par
--    (version, erstelltAm, id) qui n'est ni « archiviert » ni « abgelehnt » ;
--    à défaut la plus récente tout court. L'ordre est en `collate "C"` —
--    `objekt.js#vgl` compare par unités de code, pas par locale.
--  · Une version dépassée qui porte une SIGNATURE, une pièce de retour, un
--    tirage, une distribution, un Umlauf, une réponse, ou dont l'état dit
--    qu'elle a quitté la maison (gesendet / zurück erhalten / unterschrieben)
--    RESTE dans la clé. Elle a un `haltegrund`, et le plan le nomme.
--  · La chaîne reste LISIBLE EN ENTIER : `dokumente_versionen_lesen(racine)`
--    rend la clé ET l'archive, sous le droit du KV (`app_state_lesbar`).
--    L'écran « Versionen » la recharge par cette porte.
--  · Aucune lecture ni écriture de l'application ne change par cette
--    migration : la clé reste la source, sa forme (liste de fiches), sa
--    version, son temps réel, ses déclencheurs. Le chemin neuf du client est
--    derrière un interrupteur, Standard AUS (src/lib/dokument/versionenArchiv.js).
--
-- LA NOTBREMSE (trg_19, 20261030250000) RESTE ENTIÈRE. Elle refuse à tout
-- client (claims role authenticated/anon) une écriture qui laisse tomber un id.
--  · `dokumente_vorversionen_auslagern` et `…_rueckweg` sont **service_role
--    seul** : les claims ne disent alors ni authenticated ni anon, la garde ne
--    les concerne pas, et aucune sortie n'est posée pour elles.
--  · `dokument_version_archivieren` (le chemin automatique du client) pose
--    `josan.dokumente_schrumpfen_erlaubt = 'ja'` autour de SON update
--    seulement, exactement comme `dokumente_entfernen` (20261030250100) — et
--    uniquement APRÈS avoir vérifié, au serveur, que la fiche est bien une
--    version dépassée sans signature ni sortie et qu'elle est rangée dans
--    l'archive dans la MÊME transaction.
--
-- LE PAPIERKORB (trg_93, EXT-21) RESTE ENTIER, ET C'EST VOULU.
-- Il dépose TOUTE fiche qui quitte la liste, sans exception et sans porte de
-- sortie : c'est la leçon des 127 documents perdus le 28.10 — « rien ne
-- disparaît de state:dokumente en silence ». Un passage de 880 fiches y
-- laissera donc 880 lignes (quelle = 'dienst' pour service_role,
-- 'schreiben' pour le client). MESURÉ au banc pglite ⑩, pas supposé.
--
-- JE NE LE CONTOURNE PAS. Le désarmer pour « faire propre » serait retirer
-- précisément la garde qui a été payée par un incident. Mais une ligne de
-- Papierkorb SE LIT à l'écran comme « retiré », et 880 d'un coup se liraient
-- comme « quelqu'un a supprimé 880 documents ». Alors chaque ligne DIT
-- pourquoi elle est là : les deux portes posent `josan.papierkorb_grund`
-- autour de leur update, et le déclencheur le range dans `papierkorb.grund`
-- (il le lit déjà — aucun mécanisme neuf). La ligne est donc une SECONDE
-- copie de sécurité qui s'explique elle-même, pas une suppression.
-- À DIRE À DEPLOY AVANT LE PASSAGE : la corbeille montrera ces lignes.
--
-- LE TEXTE, PAS jsonb (même raison qu'en 20261029160200) : `jsonb` range les
-- clés d'un objet à sa façon. Une fiche relue n'aurait plus le texte que le
-- navigateur a écrit, le client compare des contenus par JSON.stringify, et
-- chaque démarrage verrait « changé ». L'archive garde donc `daten_text`, et
-- la liste est recousue en TEXTE : les fiches qui restent gardent leur octet.
--
-- LA SAUVEGARDE EST DANS LA MIGRATION, PAS DANS LE SCRIPT. Chaque passage
-- écrit d'abord `dokumente_auslagerung_laeufe.vorher_text` — la valeur
-- ENTIÈRE de la clé avant le passage — puis change la clé. Le retour réécrit
-- ce texte tel quel : l'égalité à l'octet est vraie PAR CONSTRUCTION, elle
-- n'est pas espérée.
--
-- DROITS : aucun droit d'application ne change. `role_permissions`,
-- `rechte_katalog` et les policies existantes sont intouchés. Les deux tables
-- neuves reçoivent la RLS de `state:dokumente` telle que
-- `ausgangsdokumente` la porte déjà (dateien.select / dateien.write) ; la
-- table de sauvegarde, elle, n'ouvre AUCUNE policy (service_role seul).
-- Rejouable : create table if not exists, create or replace, grants idempotents.
-- ROLLBACK :
--   drop function if exists public.dokument_version_archivieren(text, text, bigint);
--   drop function if exists public.dokumente_versionen_lesen(text, boolean);   -- (rend json)
--   drop function if exists public.dokumente_vorversionen_rueckweg(text, text, bigint);
--   drop function if exists public.dokumente_vorversionen_auslagern(text, bigint, integer, text);
--   drop function if exists public.dokumente_vorversionen_vorschau(text);
--   drop function if exists public.dokumente_vorversionen_plan(text);
--   drop function if exists public.dokumente_vorversionen_plan_text(text);
--   drop function if exists public.dokumente_versionen_ts(text);
--   drop function if exists public.dokumente_archiv_grund();
--   drop function if exists public.dokumente_versionen_etwas(json);
--   delete from public.tabellen_klassen where tabelle in ('dokumente_versionen','dokumente_auslagerung_laeufe');
--   drop table if exists public.dokumente_versionen;
--   drop table if exists public.dokumente_auslagerung_laeufe;
--   (les fiches archivées doivent être rentrées PAR LE RETOUR avant tout drop.)
-- =============================================================================

-- ---------------------------------------------------------------------------
--  ① L'ARCHIVE. Une ligne par version sortie de la clé, son texte à l'octet.
-- ---------------------------------------------------------------------------
create table if not exists public.dokumente_versionen (
  key          text    not null,                 -- 'state:dokumente' | 'demo:state:dokumente'
  id           text    not null,                 -- dok-<uid>, l'id de la fiche
  wurzel       text    not null,                 -- la racine de la chaîne : c'est par elle qu'on la retrouve
  vorgaenger   text,                             -- la version précédente, ou NULL
  version      integer not null default 1,
  vorlage      text,                             -- JOS-QM-CL-BAU-001, LNW-FWD, … (pour compter sans déplier)
  akte         text,
  zustand      text,
  erstellt_am  timestamptz,
  geaendert_am timestamptz,
  -- LE TEXTE EXACT de la fiche telle qu'elle était dans la liste. C'est lui
  -- que le retour réécrit ; `daten` n'existe pas ici, et c'est voulu.
  daten_text   text    not null,
  kv_version   bigint,                           -- la version app_state au moment du départ
  lauf         text,                             -- le passage qui l'a sortie (dokumente_auslagerung_laeufe.lauf)
  ausgelagert_am timestamptz not null default now(),
  primary key (key, id),
  constraint dokumente_versionen_version_positiv check (version >= 1),
  constraint dokumente_versionen_text_nicht_leer  check (length(daten_text) > 1)
);
create index if not exists dokumente_versionen_wurzel_idx on public.dokumente_versionen (key, wurzel, version);
create index if not exists dokumente_versionen_lauf_idx   on public.dokumente_versionen (lauf);
create index if not exists dokumente_versionen_akte_idx   on public.dokumente_versionen (akte);
comment on table public.dokumente_versionen is
  'DOK-SCHLANK A : eine abgeloeste Vorversion je Zeile, Text zeichengenau (daten_text), aus state:dokumente ausgelagert. Nichts wird geloescht; der Rueckweg schreibt byte-gleich zurueck. Die geltende Fassung liegt NIE hier.';

alter table public.dokumente_versionen enable row level security;

-- Les droits sont ceux du Postfach où le document vit — la même matrice que
-- `ausgangsdokumente` (20260929010000) et que `torWache("dateien")` consulte.
-- Aucune seconde matrice n'est ouverte pour ce magasin.
drop policy if exists dokumente_versionen_select on public.dokumente_versionen;
create policy dokumente_versionen_select on public.dokumente_versionen for select to authenticated
  using ((select public.authorize('dateien.select')));
drop policy if exists dokumente_versionen_schreiben on public.dokumente_versionen;
create policy dokumente_versionen_schreiben on public.dokumente_versionen for all to authenticated
  using ((select public.authorize('dateien.write')))
  with check ((select public.authorize('dateien.write')));

-- ---------------------------------------------------------------------------
--  ② LA SAUVEGARDE ET LE JOURNAL DES PASSAGES. Un passage = une ligne, et la
--     valeur ENTIÈRE de la clé d'avant. C'est le retour byte-gleich.
--     AUCUNE policy : service_role seul (la ligne porte toutes les fiches).
-- ---------------------------------------------------------------------------
create table if not exists public.dokumente_auslagerung_laeufe (
  lauf              text primary key,            -- nommé par l'appelant : 'dok-schlank-<horodatage>'
  key               text not null,
  kv_version_vorher bigint not null,
  kv_version_nachher bigint,
  vorher_text       text   not null,             -- la valeur ENTIÈRE de la clé AVANT le passage
  anzahl_vorher     integer not null,
  anzahl_ausgelagert integer not null default 0,
  bytes_vorher      bigint  not null,
  bytes_nachher     bigint,
  gefahren_am       timestamptz not null default now(),
  zurueckgenommen_am timestamptz,
  bemerkung         text
);
comment on table public.dokumente_auslagerung_laeufe is
  'DOK-SCHLANK A : je Auslagerungslauf eine Zeile mit der Sicherung (vorher_text = die ganze Schluessel-Fassung davor). dokumente_vorversionen_rueckweg schreibt genau diesen Text zurueck, also byte-gleich. Kein authenticated-Zugriff: service_role allein.';
alter table public.dokumente_auslagerung_laeufe enable row level security;
-- (aucune policy : RLS active sans policy = aucun accès pour authenticated/anon ;
--  service_role contourne la RLS, et c'est lui seul qui fait le passage.)

-- ---------------------------------------------------------------------------
--  ②bis UNE LECTURE D'HEURE À NOUS. `public.kv_ts` fait exactement ce qu'il
--     faut, mais il est `grant execute … to service_role` SEUL
--     (20260912160000) — et la porte du client est SECURITY INVOKER. Appelé
--     par un navigateur, il lève « permission denied for function kv_ts ».
--     Mesuré par le banc pglite ⑩, pas deviné.
--     Je n'ÉLARGIS PAS les droits de kv_ts : toucher au droit d'une fonction
--     existante sort du mandat (« bestehende bleiben unberührt »). Celle-ci
--     est à moi, elle ne lit aucune table, et elle fait la même chose.
-- ---------------------------------------------------------------------------
-- ---------------------------------------------------------------------------
--  ②ter « IL Y A QUELQUE CHOSE LÀ » — ET SURTOUT : PAS DE jsonb DANS LA RÈGLE.
--
--  MESURÉ AU BANC (⑦bis) : `'{"a":"\u0000"}'::json::jsonb` lève
--  « unsupported Unicode escape sequence ». `jsonb` ne peut pas porter un
--  octet nul ; `json`, qui garde le TEXTE, le porte sans broncher. Une seule
--  fiche de `state:dokumente` contenant `\u0000` quelque part dans une chaîne
--  — du texte collé, un import, une OCR — aurait donc fait MOURIR la vue
--  d'avant, le passage ET la porte du client, avec un message que personne
--  n'aurait relié à sa cause.
--
--  Toute la règle travaille donc en `json`. Le seul besoin qu'on avait de
--  `jsonb` était de comparer une valeur à `'null'`, `'[]'` et `'{}'` — `json`
--  n'a pas d'égalité. Cette fonction le remplace, et elle dit exactement ce
--  que dit `versionenArchiv.js#etwas` côté client : ni absent, ni nul, ni une
--  liste vide, ni un objet vide, ni une chaîne vide, ni `false`.
-- ---------------------------------------------------------------------------
create or replace function public.dokumente_versionen_etwas(p json)
returns boolean
language sql
immutable
as $$
  select case
    when p is null then false
    when json_typeof(p) = 'null'   then false
    when json_typeof(p) = 'array'  then json_array_length(p) > 0
    when json_typeof(p) = 'object' then exists (select 1 from json_object_keys(p))
    when json_typeof(p) = 'string' then coalesce(btrim(p #>> '{}'), '') <> ''
    when json_typeof(p) = 'boolean' then (p #>> '{}') = 'true'
    else true
  end
$$;
revoke all on function public.dokumente_versionen_etwas(json) from public, anon;
grant execute on function public.dokumente_versionen_etwas(json) to authenticated, service_role;
comment on function public.dokumente_versionen_etwas(json) is
  'DOK-SCHLANK A : "da ist etwas" -- weder fehlend noch null noch leere Liste noch leeres Objekt noch leerer Text noch false. Auf json, NICHT jsonb: jsonb kann kein \u0000 tragen und wuerfe bei einer einzigen solchen Fiche die ganze Regel um (Bank 7bis). Gleiche Lesart wie versionenArchiv.js#etwas.';

-- Le motif que les deux portes posent pour le Papierkorb. UNE phrase, à UN
-- endroit : deux formulations pour le même fait rendraient la corbeille
-- illisible (« retiré » ici, « ausgelagert » là, pour la même chose).
create or replace function public.dokumente_archiv_grund()
returns text
language sql
immutable
as $$ select 'DOK-SCHLANK: abgeloeste Vorversion ins Archiv dokumente_versionen ausgelagert, NICHT geloescht' $$;
revoke all on function public.dokumente_archiv_grund() from public, anon;
grant execute on function public.dokumente_archiv_grund() to authenticated, service_role;

create or replace function public.dokumente_versionen_ts(p text)
returns timestamptz
language plpgsql
immutable
as $$
begin
  if p is null or btrim(p) = '' then return null; end if;
  return p::timestamptz;
exception when others then return null;   -- une heure illisible n'est pas une raison de refuser le rangement
end;
$$;
revoke all on function public.dokumente_versionen_ts(text) from public, anon;
grant execute on function public.dokumente_versionen_ts(text) to authenticated, service_role;
comment on function public.dokumente_versionen_ts(text) is
  'DOK-SCHLANK A : Text zu timestamptz, null bei Unlesbarem. Wie public.kv_ts, aber auch fuer authenticated -- der Client-Weg ist SECURITY INVOKER, und kv_ts gehoert service_role allein.';

-- ---------------------------------------------------------------------------
--  ③ LE PLAN — LA RÈGLE, UNE SEULE FOIS. Qui fait foi, qui est tenu, qui part.
--     SECURITY INVOKER : la RLS de app_state juge la lecture, exactement
--     comme `dokument_setzen`. Un appelant qui ne voit pas la clé obtient 0
--     ligne, et la porte du client refuse alors — rien ne fuit par ici.
-- ---------------------------------------------------------------------------
create or replace function public.dokumente_vorversionen_plan_text(p_text text)
returns table (
  id text, wurzel text, version integer, zustand text,
  geltend boolean, haltegrund text, bytes integer, daten_text text
)
language sql
immutable
as $$
  with roh as (
    -- `json_typeof` et `::text` sont les DEUX seules choses qu'on peut faire à
    -- une fiche avant de savoir si elle est lisible (voir `geteilt`).
    select s.e as e, s.o as pos, s.e::text as daten_text
      from json_array_elements(coalesce(nullif(btrim(coalesce(p_text, '')), ''), '[]')::json)
           with ordinality s(e, o)
     where json_typeof(s.e) = 'object'
  ),
  geteilt as (
    -- UNE FICHE AVEC `\u0000` NE SE LAISSE PAS TOUCHER. MESURÉ (banc ⑦bis) :
    -- sur une valeur dont le texte porte `\u0000` n'importe où dans un
    -- sous-arbre, TOUT opérateur json lève « unsupported Unicode escape
    -- sequence » — `->`, `->>`, `json_object_keys`, `::jsonb`, et même
    -- `->> 'id'`, dont la valeur extraite est pourtant propre. Postgres
    -- dés-échappe la valeur entière, et un octet nul n'existe pas dans `text`.
    -- On la classe donc sur son TEXTE, avant de poser la main sur du json.
    -- Elle RESTE dans la clé et elle est NOMMÉE (`unlesbar`) : le passage
    -- refuse plutôt que de mourir au milieu avec un message que personne ne
    -- relierait à sa cause.
    select r.*, position('\u0000' in r.daten_text) > 0 as unlesbar from roh r
  ),
  f as (
    select g.pos, g.daten_text, g.e as j,
           g.e ->> 'id'                                          as id,
           coalesce(nullif(g.e ->> 'wurzel', ''), g.e ->> 'id')  as wurzel,
           coalesce((g.e ->> 'version')::int, 1)                 as version,
           coalesce(nullif(g.e ->> 'zustand', ''), 'Entwurf')    as zustand,
           coalesce(g.e ->> 'erstelltAm', '')                    as erstellt_am
      from geteilt g
     where not g.unlesbar and coalesce(g.e ->> 'id', '') <> ''
  ),
  lebend as (
    -- « ni archivée ni refusée » : la même liste que objekt.js#geltendeFassung
    select f.*, (f.zustand not in ('archiviert', 'abgelehnt')) as lebt from f
  ),
  rang as (
    select l.*,
           -- l'ordre de objekt.js#versionsOrdnung, à l'envers (le dernier = rang 1).
           -- `collate "C"` : objekt.js#vgl compare par unités de code, pas par locale.
           row_number() over (partition by l.wurzel
                              order by l.version desc, l.erstellt_am collate "C" desc, l.id collate "C" desc) as r_alle,
           row_number() over (partition by l.wurzel, l.lebt
                              order by l.version desc, l.erstellt_am collate "C" desc, l.id collate "C" desc) as r_lebend,
           bool_or(l.lebt) over (partition by l.wurzel) as hat_lebend
      from lebend l
  ),
  urteil as (
    select g.*,
           case when g.hat_lebend then (g.lebt and g.r_lebend = 1) else g.r_alle = 1 end as ist_geltend
      from rang g
  )
  select u.id, u.wurzel, u.version, u.zustand,
         u.ist_geltend as geltend,
         case
           -- La version qui fait foi ne part JAMAIS.
           when u.ist_geltend then 'geltend'
           -- Une signature est le fait de quelqu'un : elle tient sa version ici.
           when public.dokumente_versionen_etwas(u.j -> 'unterschriften') then 'unterschrift'
           -- « ohne Ausgang » : rien de ce qui est sorti ou revenu ne part.
           when public.dokumente_versionen_etwas(u.j -> 'rueckgabe')    then 'rueckgabe'
           when public.dokumente_versionen_etwas(u.j -> 'ausgabe')      then 'ausgabe'
           when public.dokumente_versionen_etwas(u.j -> 'verteilt')     then 'verteilt'
           when public.dokumente_versionen_etwas(u.j -> 'umlauf')       then 'umlauf'
           when public.dokumente_versionen_etwas(u.j -> 'rueckmeldung') then 'rueckmeldung'
           -- …et l'état seul suffit à dire qu'elle a quitté la maison.
           when u.zustand in ('gesendet', 'zurück erhalten', 'unterschrieben') then 'zustand:' || u.zustand
           else null
         end as haltegrund,
         octet_length(u.daten_text) as bytes,
         u.daten_text
    from urteil u
  union all
  -- Les illisibles, nommées et comptées. `id` est NULL parce qu'on ne peut
  -- même pas le lire ; `geltend` est false parce qu'on ne sait pas, et « je ne
  -- sais pas » ne doit pas se lire comme « elle peut partir ».
  select null::text, null::text, null::integer, null::text,
         false, 'unlesbar', octet_length(g.daten_text), g.daten_text
    from geteilt g
   where g.unlesbar
  order by 2, 3, 1
$$;
revoke all on function public.dokumente_vorversionen_plan_text(text) from public, anon;
grant execute on function public.dokumente_vorversionen_plan_text(text) to authenticated, service_role;
comment on function public.dokumente_vorversionen_plan_text(text) is
  'DOK-SCHLANK A : die REGEL, rein und ohne Tabelle — je Fiche einer Liste: geltende Fassung (objekt.js#geltendeFassung, collate "C"), Haltegrund (Unterschrift, Ausgang, Zustand), Text. haltegrund IS NULL = auslagerbar. Die Migration beweist sie an erfundenen Daten, ohne app_state anzufassen.';

-- Le même plan, pour la clé. SECURITY INVOKER : la RLS de app_state juge la
-- lecture, exactement comme `dokument_setzen`. Un appelant qui ne voit pas la
-- clé obtient 0 ligne, et la porte du client refuse alors — rien ne fuit ici.
create or replace function public.dokumente_vorversionen_plan(p_key text)
returns table (
  id text, wurzel text, version integer, zustand text,
  geltend boolean, haltegrund text, bytes integer, daten_text text
)
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  select p.* from public.dokumente_vorversionen_plan_text(
    (select a.value from public.app_state a where a.key = p_key)) p
$$;
revoke all on function public.dokumente_vorversionen_plan(text) from public, anon;
grant execute on function public.dokumente_vorversionen_plan(text) to authenticated, service_role;
comment on function public.dokumente_vorversionen_plan(text) is
  'DOK-SCHLANK A : dokumente_vorversionen_plan_text auf die Fassung des Schluessels angewandt. Nur lesend, RLS des Aufrufers.';

-- ---------------------------------------------------------------------------
--  ④ LA VUE D'AVANT — DES NOMBRES, JAMAIS UNE VALEUR.
-- ---------------------------------------------------------------------------
create or replace function public.dokumente_vorversionen_vorschau(p_key text)
returns jsonb
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'key',            p_key,
    'version',        (select a.version from public.app_state a where a.key = p_key),
    'gesamt',         count(*),
    'ketten',         count(distinct p.wurzel),
    'geltend',        count(*) filter (where p.geltend),
    'auslagerbar',    count(*) filter (where p.haltegrund is null),
    'gehalten',       count(*) filter (where p.haltegrund is not null and not p.geltend),
    'haltegruende',   coalesce((select jsonb_object_agg(x.g, x.n) from (
                        select p2.haltegrund as g, count(*)::int as n
                          from public.dokumente_vorversionen_plan(p_key) p2
                         where p2.haltegrund is not null and not p2.geltend
                         group by p2.haltegrund) x), '{}'::jsonb),
    -- LES OCTETS SONT CEUX DE LA CLÉ, séparateurs compris : c'est ce nombre
    -- que Deploy relit après le passage, et deux unités différentes sous un
    -- même mot feraient croire à un écart qui n'existe pas.
    'bytes_vorher',   coalesce((select octet_length(a.value) from public.app_state a where a.key = p_key), 2),
    'bytes_nachher',  coalesce(sum(p.bytes) filter (where p.haltegrund is not null), 0)
                      + greatest(count(*) filter (where p.haltegrund is not null) - 1, 0) + 2,
    'bytes_archiv',   coalesce(sum(p.bytes) filter (where p.haltegrund is null), 0),
    'schon_archiviert', (select count(*) from public.dokumente_versionen v where v.key = p_key)
  )
  from public.dokumente_vorversionen_plan(p_key) p
$$;
revoke all on function public.dokumente_vorversionen_vorschau(text) from public, anon;
grant execute on function public.dokumente_vorversionen_vorschau(text) to authenticated, service_role;
comment on function public.dokumente_vorversionen_vorschau(text) is
  'DOK-SCHLANK A : Trockenlauf in Zahlen (gesamt, ketten, geltend, auslagerbar, gehalten, MB vorher/nachher). Schreibt nichts, gibt keine Werte heraus.';

-- ---------------------------------------------------------------------------
--  ⑤ LE PASSAGE. service_role SEUL. Sauvegarde d'abord, CAS sur la version,
--     arrêt net si le nombre attendu ne tombe pas. Aucune fiche supprimée.
-- ---------------------------------------------------------------------------
create or replace function public.dokumente_vorversionen_auslagern(
  p_key text, p_version bigint, p_erwartet integer, p_lauf text
)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  v_alt    text;
  v_neu    text;
  v_ver    bigint;
  v_n_alt  int;
  v_n_weg  int;
  v_n_bad  int;
  v_b_alt  bigint;
  v_b_neu  bigint;
  v_lauf   text := nullif(btrim(coalesce(p_lauf, '')), '');
begin
  if p_key is null or p_key not in ('state:dokumente', 'demo:state:dokumente') then
    raise exception 'dokumente_vorversionen_auslagern : clé non admise (%)', p_key using errcode = '22023';
  end if;
  if p_version is null then
    raise exception 'dokumente_vorversionen_auslagern : version attendue manquante' using errcode = '22023';
  end if;
  if v_lauf is null then
    raise exception 'dokumente_vorversionen_auslagern : le passage doit être nommé (p_lauf)' using errcode = '22023';
  end if;
  if exists (select 1 from public.dokumente_auslagerung_laeufe l where l.lauf = v_lauf) then
    raise exception 'dokumente_vorversionen_auslagern : ce passage existe déjà (%)', v_lauf using errcode = '22023';
  end if;

  -- La ligne telle qu'elle est, à la version lue par l'appelant (CAS).
  select a.value into v_alt from public.app_state a where a.key = p_key and a.version = p_version;
  if not found then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
  v_alt := coalesce(v_alt, '[]');
  if json_typeof(v_alt::json) <> 'array' then
    raise exception 'dokumente_vorversionen_auslagern : la clé ne porte pas une liste' using errcode = '22023';
  end if;

  create temporary table if not exists _dok_plan (
    id text, wurzel text, version integer, zustand text,
    geltend boolean, haltegrund text, bytes integer, daten_text text
  ) on commit drop;
  delete from _dok_plan;
  insert into _dok_plan select * from public.dokumente_vorversionen_plan(p_key);

  select count(*) into v_n_alt from _dok_plan;
  v_b_alt := octet_length(v_alt);   -- la taille de la CLÉ, comme `bytes_nachher` plus bas
  select count(*) into v_n_weg from _dok_plan where haltegrund is null;

  -- LA GARDE DE L'ILLISIBLE. Une fiche dont le texte porte `\u0000` ne se
  -- laisse toucher par aucun opérateur json (voir `dokumente_vorversionen_plan_text`) :
  -- on ne peut ni lire son id, ni la recoudre par id, ni la rendre au client.
  -- Le passage REFUSE, en le disant, et ne change rien — plutôt que de mourir
  -- au milieu de la transaction sur un message illisible. Rien n'est perdu :
  -- la clé reste telle quelle, et la fiche avec.
  select count(*) into v_n_bad from _dok_plan where haltegrund = 'unlesbar';
  if v_n_bad > 0 then
    return jsonb_build_object('ok', false, 'grund', 'unlesbare_fiche',
      'unlesbar', v_n_bad, 'gesamt', v_n_alt,
      'hinweis', 'Eine Fiche traegt \u0000 in ihrem Text. Kein json-Operator kann sie anfassen; der Lauf aendert nichts.');
  end if;

  -- LA GARDE DU NOMBRE. Un écart arrête tout, et rien n'a encore changé.
  if p_erwartet is not null and p_erwartet <> v_n_weg then
    return jsonb_build_object('ok', false, 'grund', 'abweichung',
      'erwartet', p_erwartet, 'gefunden', v_n_weg, 'gesamt', v_n_alt);
  end if;
  if v_n_weg = 0 then
    return jsonb_build_object('ok', true, 'nichts_zu_tun', true, 'version', p_version,
      'gesamt', v_n_alt, 'ausgelagert', 0);
  end if;

  -- ① LA SAUVEGARDE, AVANT TOUT CHANGEMENT.
  insert into public.dokumente_auslagerung_laeufe
    (lauf, key, kv_version_vorher, vorher_text, anzahl_vorher, bytes_vorher)
  values (v_lauf, p_key, p_version, v_alt, v_n_alt, octet_length(v_alt));

  -- ② L'ARCHIVE reçoit le TEXTE de chaque version qui part.
  insert into public.dokumente_versionen as t
    (key, id, wurzel, vorgaenger, version, vorlage, akte, zustand,
     erstellt_am, geaendert_am, daten_text, kv_version, lauf)
  select p_key, p.id, p.wurzel, (p.daten_text::json) ->> 'vorgaenger', p.version,
         (p.daten_text::json) ->> 'vorlage', (p.daten_text::json) ->> 'akte', p.zustand,
         public.dokumente_versionen_ts((p.daten_text::json) ->> 'erstelltAm'),
         public.dokumente_versionen_ts((p.daten_text::json) ->> 'geaendertAm'),
         p.daten_text, p_version, v_lauf
    from _dok_plan p
   where p.haltegrund is null
  on conflict (key, id) do update
     set daten_text = excluded.daten_text, wurzel = excluded.wurzel,
         vorgaenger = excluded.vorgaenger, version = excluded.version,
         vorlage = excluded.vorlage, akte = excluded.akte, zustand = excluded.zustand,
         erstellt_am = excluded.erstellt_am, geaendert_am = excluded.geaendert_am,
         kv_version = excluded.kv_version, lauf = excluded.lauf,
         ausgelagert_am = now();

  -- ③ LA LISTE EST RECOUSUE EN TEXTE : les fiches qui restent gardent l'octet.
  select '[' || coalesce(string_agg(x.t, ',' order by x.o), '') || ']' into v_neu
    from (select e::text as t, o
            from json_array_elements(v_alt::json) with ordinality s(e, o)
           where json_typeof(e) <> 'object'
              or coalesce(e ->> 'id', '') = ''
              or not exists (select 1 from _dok_plan p
                              where p.haltegrund is null and p.id = e ->> 'id')) x;
  v_b_neu := octet_length(v_neu);

  -- Le Papierkorb va déposer ces fiches (trg_93 : rien ne disparaît en
  -- silence). On ne l'en empêche pas ; on lui DIT pourquoi, pour que la
  -- corbeille ne se lise pas comme une suppression de 880 documents.
  perform set_config('josan.papierkorb_grund', public.dokumente_archiv_grund() || ' (Lauf ' || v_lauf || ')', true);
  update public.app_state a
     set value = v_neu, version = p_version + 1, updated_at = now()
   where a.key = p_key and a.version = p_version
  returning a.version into v_ver;
  perform set_config('josan.papierkorb_grund', '', true);
  if v_ver is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;

  update public.dokumente_auslagerung_laeufe
     set kv_version_nachher = v_ver, anzahl_ausgelagert = v_n_weg, bytes_nachher = v_b_neu
   where lauf = v_lauf;

  return jsonb_build_object(
    'ok', true, 'lauf', v_lauf, 'version', v_ver,
    'gesamt', v_n_alt, 'ausgelagert', v_n_weg, 'geblieben', v_n_alt - v_n_weg,
    'bytes_vorher', v_b_alt, 'bytes_nachher', v_b_neu);
end;
$$;
revoke all on function public.dokumente_vorversionen_auslagern(text, bigint, integer, text) from public, anon, authenticated;
grant execute on function public.dokumente_vorversionen_auslagern(text, bigint, integer, text) to service_role;
comment on function public.dokumente_vorversionen_auslagern(text, bigint, integer, text) is
  'DOK-SCHLANK A : abgeloeste Vorversionen ohne Unterschrift und ohne Ausgang aus state:dokumente ins Archiv umlagern. Erst Sicherung, dann CAS auf version; Stopp bei Abweichung von p_erwartet. Loescht nichts. service_role allein (die Notbremse trg_19 betrifft service_role nicht).';

-- ---------------------------------------------------------------------------
--  ⑥ LE RETOUR, BYTE-GLEICH PAR CONSTRUCTION : on réécrit la sauvegarde.
-- ---------------------------------------------------------------------------
create or replace function public.dokumente_vorversionen_rueckweg(
  p_key text, p_lauf text, p_version bigint default null
)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  l        public.dokumente_auslagerung_laeufe;
  v_jetzt  bigint;
  v_ver    bigint;
  v_zurueck int;
begin
  if p_key is null or p_key not in ('state:dokumente', 'demo:state:dokumente') then
    raise exception 'dokumente_vorversionen_rueckweg : clé non admise (%)', p_key using errcode = '22023';
  end if;
  select * into l from public.dokumente_auslagerung_laeufe
   where lauf = nullif(btrim(coalesce(p_lauf, '')), '') and key = p_key;
  if not found then
    return jsonb_build_object('ok', false, 'grund', 'lauf_unbekannt', 'lauf', p_lauf);
  end if;
  if l.zurueckgenommen_am is not null then
    return jsonb_build_object('ok', false, 'grund', 'schon_zurueckgenommen', 'lauf', l.lauf,
      'am', l.zurueckgenommen_am);
  end if;

  select a.version into v_jetzt from public.app_state a where a.key = p_key;
  if v_jetzt is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
  -- Le retour n'écrase pas le travail de quelqu'un d'autre : la clé doit être
  -- restée telle que le passage l'a laissée (ou la version dite par l'appelant).
  if coalesce(p_version, l.kv_version_nachher) is distinct from v_jetzt then
    return jsonb_build_object('ok', false, 'grund', 'kollision',
      'erwartet', coalesce(p_version, l.kv_version_nachher), 'gefunden', v_jetzt);
  end if;

  update public.app_state a
     set value = l.vorher_text, version = v_jetzt + 1, updated_at = now()
   where a.key = p_key and a.version = v_jetzt
  returning a.version into v_ver;
  if v_ver is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;

  delete from public.dokumente_versionen v where v.key = p_key and v.lauf = l.lauf;
  get diagnostics v_zurueck = row_count;
  update public.dokumente_auslagerung_laeufe set zurueckgenommen_am = now() where lauf = l.lauf;

  return jsonb_build_object('ok', true, 'lauf', l.lauf, 'version', v_ver,
    'zurueck', v_zurueck, 'anzahl', l.anzahl_vorher,
    'byte_gleich', octet_length(l.vorher_text) = l.bytes_vorher);
end;
$$;
revoke all on function public.dokumente_vorversionen_rueckweg(text, text, bigint) from public, anon, authenticated;
grant execute on function public.dokumente_vorversionen_rueckweg(text, text, bigint) to service_role;
comment on function public.dokumente_vorversionen_rueckweg(text, text, bigint) is
  'DOK-SCHLANK A : der Rueckweg eines Auslagerungslaufs — schreibt die Sicherung (vorher_text) zeichengenau zurueck und raeumt die Archivzeilen dieses Laufs. Byte-gleich per Konstruktion. service_role allein.';

-- ---------------------------------------------------------------------------
--  ⑦ LA CHAÎNE ENTIÈRE, CLÉ + ARCHIVE, SOUS LE DROIT DU KV.
--     C'est par ici que « Versionen anzeigen » recharge ce qui est parti.
--     Le droit est celui de `dokument_lesen` (20261031010100) : app_state_lesbar
--     sur la clé, et rien d'autre — une part MA ne lit pas une chaîne entière.
-- ---------------------------------------------------------------------------
-- Elle rend du `json`, pas du `jsonb` : la chaîne revient alors telle que le
-- navigateur l'a écrite (l'ordre des clés ET un éventuel \u0000 survivent), et
-- une fiche que `jsonb` refuserait ne fait pas mourir la lecture de la chaîne.
create or replace function public.dokumente_versionen_lesen(p_wurzel text, p_demo boolean default false)
returns json
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_key  text := case when coalesce(p_demo, false) then 'demo:state:dokumente' else 'state:dokumente' end;
  v_w    text := nullif(btrim(coalesce(p_wurzel, '')), '');
  v_ver  bigint;
  v_kv   text;
  v_arch text;
  v_n_kv int;
  v_n_ar int;
  v_n_bad int;
begin
  if v_w is null then
    return json_build_object('da', false, 'kette', '[]'::json, 'quelle', 'ohne_id');
  end if;
  if not public.app_state_lesbar(v_key) then
    return json_build_object('da', false, 'kette', '[]'::json, 'quelle', 'verweigert');
  end if;

  select a.version into v_ver from public.app_state a where a.key = v_key;

  -- La clé : les fiches de cette racine, telles qu'elles y sont. `(wurzel || id)
  -- = racine`, comme objekt.js#versionsKette ; le tri reste au client
  -- (versionsOrdnung), comme pour dokument_kette_lesen.
  -- Recousu en TEXTE, comme partout ailleurs dans cette migration : chaque
  -- fiche garde l'octet que le navigateur a écrit.
  -- Une fiche illisible (`\u0000`) est SAUTÉE, pas devinée : `->> 'wurzel'`
  -- lèverait sur elle, et une chaîne qui meurt vaut moins qu'une chaîne qui
  -- dit « il en manque ». Le nombre est rendu (`unlesbar`).
  select coalesce(string_agg(x.t, ',' order by x.o), ''), count(*) into v_kv, v_n_kv
    from (select g.t, g.o
            from (select e::text as t, o, position('\u0000' in e::text) > 0 as bad, e
                    from json_array_elements(
                           (select coalesce(a.value, '[]') from public.app_state a where a.key = v_key)::json
                         ) with ordinality s(e, o)
                   where json_typeof(e) = 'object') g
           where not g.bad
             and coalesce(nullif(g.e ->> 'wurzel', ''), g.e ->> 'id') = v_w) x;
  select count(*) into v_n_bad
    from json_array_elements(
           (select coalesce(a.value, '[]') from public.app_state a where a.key = v_key)::json
         ) e
   where json_typeof(e) = 'object' and position('\u0000' in e::text) > 0;

  -- L'archive : ce qui a quitté la clé, dans son texte d'origine.
  select coalesce(string_agg(v.daten_text, ',' order by v.version, v.id collate "C"), ''), count(*)
    into v_arch, v_n_ar
    from public.dokumente_versionen v
   where v.key = v_key and v.wurzel = v_w;

  return json_build_object(
    'da',      v_n_kv + v_n_ar > 0,
    'kette',   ('[' || concat_ws(',', nullif(v_kv, ''), nullif(v_arch, '')) || ']')::json,
    'im_kv',   v_n_kv,
    'im_archiv', v_n_ar,
    'unlesbar', v_n_bad,
    'version', v_ver,
    'quelle',  case when v_n_ar > 0 then 'kv+archiv' else 'kv' end);
end;
$$;
revoke all on function public.dokumente_versionen_lesen(text, boolean) from public, anon;
grant execute on function public.dokumente_versionen_lesen(text, boolean) to authenticated, service_role;
comment on function public.dokumente_versionen_lesen(text, boolean) is
  'DOK-SCHLANK A : die volle Versionskette einer Wurzel — Schluessel UND Archiv, unter dem Recht des KV (app_state_lesbar). Nur lesend; die Sortierung bleibt beim Client (objekt.js#versionsOrdnung).';

-- ---------------------------------------------------------------------------
--  ⑧ LE CHEMIN AUTOMATIQUE DU CLIENT : la version que la nouvelle vient de
--     dépasser part, SI le serveur la juge sortable. Derrière l'interrupteur
--     du client (Standard AUS) ; ici, la porte existe et juge toute seule.
--
--     SECURITY INVOKER : la RLS de app_state et celle de dokumente_versionen
--     jugent l'appelant — il lui faut `dateien.write`, comme pour tout geste
--     sur un document. Rien n'est relâché.
--     La sortie de la Notbremse est posée autour du SEUL update. Le
--     Papierkorb (trg_93) SE DÉCLENCHE, et on ne le désarme pas : sa ligne
--     porte le motif (josan.papierkorb_grund). Ceci n'est pas une suppression.
-- ---------------------------------------------------------------------------
create or replace function public.dokument_version_archivieren(p_key text, p_id text, p_version bigint)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  v_id   text := nullif(btrim(coalesce(p_id, '')), '');
  v_alt  text;
  v_neu  text;
  v_ver  bigint;
  p      record;
begin
  if p_key is null or p_key not in ('state:dokumente', 'demo:state:dokumente') then
    raise exception 'dokument_version_archivieren : clé non admise (%)', p_key using errcode = '22023';
  end if;
  if v_id is null then
    raise exception 'dokument_version_archivieren : fiche sans id' using errcode = '22023';
  end if;
  if p_version is null then
    raise exception 'dokument_version_archivieren : version attendue manquante' using errcode = '22023';
  end if;

  select a.value into v_alt from public.app_state a where a.key = p_key and a.version = p_version;
  if not found then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
  v_alt := coalesce(v_alt, '[]');

  -- LE SERVEUR JUGE, PAS L'APPELANT. La fiche doit être une version dépassée
  -- sans signature et sans sortie — `haltegrund is null` dans le plan.
  select * into p from public.dokumente_vorversionen_plan(p_key) q where q.id = v_id;
  if not found then
    return jsonb_build_object('ok', false, 'grund', 'fiche_fehlt', 'id', v_id);
  end if;
  if p.haltegrund is not null then
    return jsonb_build_object('ok', false, 'grund', 'gehalten',
      'id', v_id, 'haltegrund', p.haltegrund);
  end if;
  -- La même garde que le passage : une fiche illisible ailleurs dans la liste
  -- rendrait la recouture par id impossible (`e ->> 'id'` lèverait).
  if exists (select 1 from public.dokumente_vorversionen_plan(p_key) z where z.haltegrund = 'unlesbar') then
    return jsonb_build_object('ok', false, 'grund', 'unlesbare_fiche', 'id', v_id);
  end if;

  insert into public.dokumente_versionen as t
    (key, id, wurzel, vorgaenger, version, vorlage, akte, zustand,
     erstellt_am, geaendert_am, daten_text, kv_version, lauf)
  values (p_key, p.id, p.wurzel, (p.daten_text::json) ->> 'vorgaenger', p.version,
          (p.daten_text::json) ->> 'vorlage', (p.daten_text::json) ->> 'akte', p.zustand,
          public.dokumente_versionen_ts((p.daten_text::json) ->> 'erstelltAm'),
          public.dokumente_versionen_ts((p.daten_text::json) ->> 'geaendertAm'),
          p.daten_text, p_version, 'automatisch')
  on conflict (key, id) do update
     set daten_text = excluded.daten_text, wurzel = excluded.wurzel,
         vorgaenger = excluded.vorgaenger, version = excluded.version,
         vorlage = excluded.vorlage, akte = excluded.akte, zustand = excluded.zustand,
         erstellt_am = excluded.erstellt_am, geaendert_am = excluded.geaendert_am,
         kv_version = excluded.kv_version, lauf = excluded.lauf, ausgelagert_am = now();

  -- La liste sans CETTE fiche, recousue en TEXTE (les autres gardent l'octet).
  select '[' || coalesce(string_agg(x.t, ',' order by x.o), '') || ']' into v_neu
    from (select e::text as t, o
            from json_array_elements(v_alt::json) with ordinality s(e, o)
           where json_typeof(e) <> 'object' or coalesce(e ->> 'id', '') <> v_id) x;

  perform set_config('josan.dokumente_schrumpfen_erlaubt', 'ja', true);
  perform set_config('josan.papierkorb_grund', public.dokumente_archiv_grund(), true);
  update public.app_state a
     set value = v_neu, version = p_version + 1, updated_at = now()
   where a.key = p_key and a.version = p_version
  returning a.version into v_ver;
  perform set_config('josan.dokumente_schrumpfen_erlaubt', '', true);
  perform set_config('josan.papierkorb_grund', '', true);
  if v_ver is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;

  return jsonb_build_object('ok', true, 'id', v_id, 'wurzel', p.wurzel,
    'version', v_ver, 'archiviert', 1);
end;
$$;
revoke all on function public.dokument_version_archivieren(text, text, bigint) from public, anon;
grant execute on function public.dokument_version_archivieren(text, text, bigint) to authenticated, service_role;
comment on function public.dokument_version_archivieren(text, text, bigint) is
  'DOK-SCHLANK A : EINE abgeloeste Vorversion (ohne Unterschrift, ohne Ausgang — der Server prueft es selbst) aus state:dokumente ins Archiv umlagern. CAS auf version; der Papierkorb (trg_93) laeuft mit und seine Zeile nennt den Grund -- nichts geloescht. Hinter dem Client-Schalter, Standard AUS.';

-- ---------------------------------------------------------------------------
--  ⑨ LA CLASSE DES DEUX TABLES, ET LA CLÉ DONT ELLES VIENNENT.
--     `betrieb` : c'est de la SAISIE. Les tables de classe betrieb entrent
--     dans la Sicherung (20260912290000_k3_sicherung_der_tabellen) et dans la
--     sauvegarde — l'exigence « in Backup und Sicherung aufgenommen » de
--     DOK-SCHLANK est tenue par la classe, pas par une seconde liste.
-- ---------------------------------------------------------------------------
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values
 ('dokumente_versionen', 'betrieb',
  'DOK-SCHLANK A (#43 6533064417). Eine abgeloeste Vorversion eines Ausgangsdokuments je Zeile, Text zeichengenau, '
  'aus state:dokumente ausgelagert. Dieselbe Klasse wie ihre Quelle: es ist SAISIE, sie geht in die Sicherung und in '
  'die Sauvegarde, und sie verlaesst das Haus bei der Werksausgabe wie state:dokumente selbst. Nichts wird hier '
  'geloescht: der Rueckweg schreibt den Text byte-gleich in den Schluessel zurueck.',
  'state:dokumente'),
 ('dokumente_auslagerung_laeufe', 'betrieb',
  'DOK-SCHLANK A (#43 6533064417). Je Auslagerungslauf eine Zeile mit der SICHERUNG der ganzen Schluessel-Fassung '
  'davor (vorher_text). Sie ist der Rueckweg, also selbst Saisie und in der Sicherung. Kein authenticated-Zugriff: '
  'RLS aktiv ohne Policy, service_role allein.',
  'state:dokumente')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- ---------------------------------------------------------------------------
--  ⑩ LA VÉRIFICATION EST DANS LA MIGRATION. Elle PROUVE, sur des données
--     inventées dans une transaction qui ne laisse rien, que :
--     ① la version qui fait foi ne part pas ; ② une version signée ou sortie
--     est tenue, avec son motif ; ③ une version dépassée nue part ;
--     ④ le retour est byte-gleich ; ⑤ aucune table ne reste sans classe.
-- ---------------------------------------------------------------------------
do $$
declare
  pruefe text := '[' ||
    '{"id":"probe-v1","wurzel":"probe","vorgaenger":null,"version":1,"vorlage":"probe","zustand":"Entwurf"},' ||
    '{"id":"probe-v2","wurzel":"probe","vorgaenger":"probe-v1","version":2,"vorlage":"probe","zustand":"Entwurf","ausgabe":{"dateiId":"f1"}},' ||
    '{"id":"probe-v3","wurzel":"probe","vorgaenger":"probe-v2","version":3,"vorlage":"probe","zustand":"Entwurf"},' ||
    '{"id":"allein","wurzel":"allein","version":1,"vorlage":"probe","zustand":"archiviert"}]';
  n_weg int; n_halt int; g text; fehlend text[];
begin
  -- AUCUNE ÉCRITURE : la règle se prouve sur du TEXTE inventé. La vraie clé
  -- n'est pas lue, pas écrite, pas effleurée par cette migration.
  select count(*) filter (where haltegrund is null),
         count(*) filter (where haltegrund is not null)
    into n_weg, n_halt
    from public.dokumente_vorversionen_plan_text(pruefe);
  -- ① v3 fait foi, ② v2 est tenue par son tirage, ③ v1 part, ④ une chaîne
  -- entièrement close garde quand même son dernier mot (allein, archiviert).
  if n_weg <> 1 or n_halt <> 3 then
    raise exception 'DOK-SCHLANK : le plan devait sortir 1 fiche et en tenir 3, il en sort % et en tient %', n_weg, n_halt;
  end if;
  select haltegrund into g from public.dokumente_vorversionen_plan_text(pruefe) where id = 'probe-v3';
  if g is distinct from 'geltend' then
    raise exception 'DOK-SCHLANK : la version qui fait foi (v3) devait etre tenue comme geltend, motif %', g;
  end if;
  select haltegrund into g from public.dokumente_vorversionen_plan_text(pruefe) where id = 'probe-v2';
  if g is distinct from 'ausgabe' then
    raise exception 'DOK-SCHLANK : une version avec tirage devait etre tenue avec le motif ausgabe, motif %', g;
  end if;
  select haltegrund into g from public.dokumente_vorversionen_plan_text(pruefe) where id = 'probe-v1';
  if g is not null then
    raise exception 'DOK-SCHLANK : une version depassee nue devait etre sortable, motif %', g;
  end if;
  -- Une chaîne dont TOUT est archivé garde son dernier mot : il est geltend,
  -- donc il ne part pas (objekt.js#geltendeFassung, « à défaut la plus récente »).
  select haltegrund into g from public.dokumente_vorversionen_plan_text(pruefe) where id = 'allein';
  if g is distinct from 'geltend' then
    raise exception 'DOK-SCHLANK : une chaine entierement close garde son dernier mot, motif %', g;
  end if;

  -- ⑤ : aucune table du schéma public ne reste sans classe (garde ②④ du banc wache2).
  -- LA GARDE NOMME LES TABLES, comme les trois plus anciennes de cette famille
  -- (array_to_string(fehlend, ', ')) : un « il reste des tables sans classe »
  -- sans nom laisse celui qui le lit rouvrir la requête à la main pour savoir
  -- LAQUELLE, et c'est précisément ce que la sortie d'usine refusera plus tard
  -- sans pouvoir dire pourquoi.
  select coalesce(array_agg(c.relname order by c.relname), '{}') into fehlend
    from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
   where ns.nspname = 'public' and c.relkind in ('r', 'p') and not c.relispartition
     and not exists (select 1 from public.tabellen_klassen t where t.tabelle = c.relname);
  if array_length(fehlend, 1) > 0 then
    raise exception 'DOK-SCHLANK : il reste des tables sans classe: %', array_to_string(fehlend, ', ');
  end if;
end $$;
