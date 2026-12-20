-- =============================================================================
-- 20261213200600 · Z1 LOT N3 (13.12.2026) — « LN DER KW FEHLT » AU SERVEUR POUR LES AUTRES MODES DE LN.
-- =============================================================================
-- CONSTAT (audit app-BUSINESS-1213, MOYEN « 4→5 LN manquant ») : le filet serveur « LN der KW <n> noch nicht erzeugt »
--  (ln_offenbach_ln_fehlt_pruefen, 20261208003400) ne vaut que pour les projets ln_modus = infrago_buero. Pour tous les
--  autres Kästen, le LN manquant ne se voyait que dans la file du profil (client) : aucune cloche serveur.
-- CE QUE POSE CETTE MIGRATION (additive : AUCUNE table, AUCUNE colonne, AUCUN DELETE ; rien de 20261208003400 redéfini) :
--  ① public.n3_ln_kw_fehlt_alle_kaesten(lundi, projets, documents, ln) — pour UNE semaine, les Kästen dont un jour DÛ n'a
--     AUCUN Leistungsnachweis. La RÈGLE DU JOUR est celle du filet Büro, à l'identique (planifié : heure, client ou A-Nr.,
--     ou marque « geplant » ; une personne posée : gemeldet ou abgerechnet non vide ; seul « Storniert » dispense ; un
--     Ausfall reste dû). LE PÉRIMÈTRE : tout Kasten qui n'appartient PAS à un projet infrago_buero (ceux-là ont leur filet).
--     LA COUVERTURE (modes classiques, celle de lnBaustellenboxen côté client, lue au plus large — « noch nicht erzeugt ») :
--       · la croix LN du jour au plan (roh index 3 = « X », isX) ;
--       · un LN du magasin state:ln pour la box (« <tag>|<bloc>|box ») ou pour le jour (« <tag>|<bloc>|<jour> »), quel que
--         soit son état SAUF « abgelehnt » (un LN refusé n'est pas un LN) ;
--       · un document LN né du plan (state:dokumente, sids contenant le sid du jour — sidFuer : stocké, sinon le pont
--         « s0-… » de netz_plan_sid), ni archivé ni effacé.
--  ② public.n3_ln_kw_fehlt_alle_pruefen(p_heute) — sous read_from["business:ln_kw_fehlt_alle_modi_1213"] = "an" seulement :
--     pour la semaine ÉCOULÉE, une cloche « LN der KW <n> noch nicht erzeugt » (typ ln_kw_fehlt, wichtig, KW sans zéro)
--     vers dispo:lnb ET dispo:chefin (même émetteur que le filet Büro : ln_offenbach_signal_glocke), qui nomme le chantier,
--     la KW et le nombre de jours ; quelle « ln-kw-fehlt-alle:<AAAA-Wnn>:b<bloc> ». À chaque passage, la KW écoulée et les
--     6 d'avant sont rejugées : une cloche ouverte dont le Kasten est désormais couvert est RETIRÉE (zurueckgezogen_am).
--     Le retrait du filet Büro (split_part(quelle, ':', 3) = KW) ne touche jamais ces cloches (3e segment « b<n> »).
--  ③ public.n3_ln_kw_fehlt_alle_ticken() + pg_cron « n3-ln-kw-fehlt-alle » '35 5 * * 1' (le lundi, avant l'envoi ln-mail).
-- AUS (clé absente) : « aus » rendu AVANT toute lecture ; rien écrit : la base à l'octet.
-- PAIE : aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel.
-- DROITS : SECURITY DEFINER, search_path '' ; _kaesten et _ticken exécutables par PERSONNE ; _pruefen par service_role seul.
-- MONDE PARTIEL : plpgsql (corps non résolu à la pose), aucune garde qui lève ; un objet absent → « ohne_basis ».
-- INVERSE : supabase/rollback/20261213200600_n3_ln_kw_fehlt_alle_inverse.sql (refuse sous la clé ; n'efface aucune cloche).
-- Fiche : docs/schalter/business-ln-kw-fehlt-alle-modi-1213.md · Banc : src/__tests__/n3-circuits-1213/a-ln-kw-fehlt-alle-pglite.test.js
-- =============================================================================

create or replace function public.n3_ln_kw_fehlt_alle_kaesten(p_montag date, p_proj jsonb, p_docs jsonb, p_ln jsonb)
returns table (bi int, baustelle text, tage int)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return query
  with buero as (   -- les projets Büro : leurs Kästen restent au filet de 20261208003400
    select lower(public.ln_offenbach_js_clean(p -> 'pnr')) pnr,
           coalesce((select array_agg(lower(public.ln_offenbach_js_clean(x))) from jsonb_array_elements(case when jsonb_typeof(p -> 'anrs') = 'array' then p -> 'anrs' else '[]'::jsonb end) x
                      where public.ln_offenbach_js_clean(x) <> ''), '{}') anrs,
           coalesce((select array_agg(lower(public.ln_offenbach_js_clean(x))) from jsonb_array_elements(case when jsonb_typeof(p -> 'baustellen') = 'array' then p -> 'baustellen' else '[]'::jsonb end) x
                      where public.ln_offenbach_js_clean(x) <> ''), '{}') namen
      from jsonb_array_elements(case when jsonb_typeof(p_proj) = 'array' then p_proj else '[]'::jsonb end) p
     where jsonb_typeof(p) = 'object' and btrim(coalesce(p ->> 'ln_modus', '')) = 'infrago_buero'
       and not public.netz_plan_js_wahr(p -> 'archiviert')
  ), tage as (
    select b.block_index bi, s.id sid_id, s.wochentag d, s.roh a, to_char(p_montag + s.wochentag, 'YYYY-MM-DD') tag,
           coalesce(w.kopf ->> 'tag', '') wtag,
           -- sidFuer (client) : le sid stocké, sinon le pont « s0-<fnv(tag|bi|d)> » (netz_plan_sid, 20261204202100)
           public.netz_plan_sid(case when s.sid is null then 'null'::jsonb else to_jsonb(s.sid) end, coalesce(w.kopf ->> 'tag', ''), b.block_index, s.wochentag) sid,
           coalesce(case when jsonb_typeof(b.kasten -> 't') = 'array' then
             case when public.netz_plan_js_wahr(b.kasten -> 't' -> s.wochentag) then public.netz_plan_js_text(b.kasten -> 't' -> s.wochentag)
                  else (select public.netz_plan_js_text(x) from jsonb_array_elements(b.kasten -> 't') with ordinality t(x, o)
                         where public.netz_plan_js_wahr(x) order by o limit 1) end end, '—') baustelle
      from public.plan_wochen w
      join public.plan_bloecke b on b.woche_id = w.id
      join public.schichten s on s.block_id = b.id
     where w.monday = p_montag and w.deleted_at is null and w.kopf is not null
       and s.wochentag between 0 and 6 and jsonb_typeof(s.roh) = 'array'
  ), due as (   -- la règle du jour du filet Büro, à l'identique
    select t.* from tage t
     where (public.netz_plan_js_wahr(t.a -> 0) or public.netz_plan_js_wahr(t.a -> 1) or public.netz_plan_js_wahr(t.a -> 2)
            or (jsonb_typeof(t.a -> 15) in ('object', 'array')
                and coalesce((t.a -> 15 -> 'geplant') in ('true'::jsonb, '1'::jsonb, '"1"'::jsonb, '"x"'::jsonb, '"X"'::jsonb)
                             or (jsonb_typeof(t.a -> 15 -> 'geplant') = 'number' and (t.a -> 15 ->> 'geplant')::numeric = 1), false)))
       and lower(public.netz_plan_js_clean(case when t.a -> 6 is null or jsonb_typeof(t.a -> 6) = 'null' then '' else public.netz_plan_js_text(t.a -> 6) end)) <> 'storniert'
       and exists (select 1 from public.schicht_zeilen z
                    where z.schicht_id = t.sid_id and jsonb_typeof(z.roh) = 'array'
                      and (public.netz_plan_js_trim(case when public.netz_plan_js_wahr(z.roh -> 1) then public.netz_plan_js_text(z.roh -> 1) else '' end) <> ''
                        or public.netz_plan_js_trim(case when public.netz_plan_js_wahr(z.roh -> 2) then public.netz_plan_js_text(z.roh -> 2) else '' end) <> ''))
  ), offen as (
    select g.* from due g
     where not exists (select 1 from buero p
                        where (p.pnr <> '' and lower(public.ln_offenbach_js_clean(g.a -> 10)) = p.pnr)
                           or lower(public.ln_offenbach_js_clean(g.a -> 2)) = any (p.anrs)
                           or lower(public.netz_plan_js_clean(g.baustelle)) = any (p.namen))
       -- la croix LN du jour (isX : « x » ou « X », espaces pliés)
       and upper(btrim(coalesce(case when jsonb_typeof(g.a -> 3) = 'string' then g.a ->> 3 end, ''))) <> 'X'
       -- un LN du magasin pour la box ou pour le jour, sauf refusé
       and not exists (select 1 from (values (g.wtag || '|' || g.bi || '|box'), (g.wtag || '|' || g.bi || '|' || g.d)) k(key)
                        where g.wtag <> '' and jsonb_typeof(p_ln) = 'object' and jsonb_typeof(p_ln -> k.key) = 'object'
                          and coalesce(p_ln -> k.key ->> 'st', '') <> 'abgelehnt')
       -- un document LN né du plan pour ce jour
       and not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(p_docs) = 'array' then p_docs else '[]'::jsonb end) e
                        where coalesce(g.sid, '') <> '' and jsonb_typeof(e) = 'object' and jsonb_typeof(e -> 'sids') = 'array'
                          and coalesce(e ->> 'zustand', '') <> 'archiviert' and not public.netz_plan_js_wahr(e -> 'deletedAt')
                          and exists (select 1 from jsonb_array_elements_text(e -> 'sids') x where x = g.sid))
  )
  select o.bi, min(o.baustelle), count(distinct o.d)::int from offen o group by o.bi;
end $$;
revoke all on function public.n3_ln_kw_fehlt_alle_kaesten(date, jsonb, jsonb, jsonb) from public, anon, authenticated, service_role;

create or replace function public.n3_ln_kw_fehlt_alle_pruefen(p_heute date default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_heute date := coalesce(p_heute, (pg_catalog.now() at time zone 'Europe/Berlin')::date);
  v_montag date; v_m date; v_kw text; v_nr int; k int;
  v_proj jsonb; v_docs jsonb; v_ln jsonb;
  v_intern text := pg_catalog.current_setting('josan.intern', true);
  r record; v_kws text[] := '{}'; v_offen text[] := '{}';
  v_neu int := 0; v_n int := 0; v_weg int := 0; v_titel text; v_text text; v_q text;
begin
  if not coalesce((select c.value ->> 'business:ln_kw_fehlt_alle_modi_1213' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return jsonb_build_object('aus', true);
  end if;
  if to_regprocedure('public.ln_offenbach_signal_glocke(text,text,text,text,text,text,jsonb)') is null
     or to_regprocedure('public.ln_offenbach_js_clean(jsonb)') is null or to_regclass('public.plan_wochen') is null then
    return jsonb_build_object('ohne_basis', true);
  end if;
  v_montag := v_heute - (extract(isodow from v_heute)::int - 1) - 7;
  begin v_proj := (select a.value::jsonb from public.app_state a where a.key = 'state:projekte'); exception when others then v_proj := null; end;
  begin v_docs := (select a.value::jsonb from public.app_state a where a.key = 'state:dokumente'); exception when others then v_docs := null; end;
  begin v_ln := (select a.value::jsonb from public.app_state a where a.key = 'state:ln'); exception when others then v_ln := null; end;
  for k in 0 .. 6 loop
    v_m := v_montag - 7 * k;
    v_nr := extract(week from v_m)::int;
    v_kw := extract(isoyear from v_m)::int || '-W' || lpad(v_nr::text, 2, '0');
    v_kws := v_kws || v_kw;
    for r in select f.* from public.n3_ln_kw_fehlt_alle_kaesten(v_m, v_proj, v_docs, v_ln) f order by f.bi loop
      v_q := 'ln-kw-fehlt-alle:' || v_kw || ':b' || r.bi;
      v_offen := v_offen || v_q;
      continue when k > 0;   -- les KW d'avant : rejugées pour le retrait seulement
      v_neu := v_neu + 1;
      v_titel := 'LN der KW ' || v_nr || ' noch nicht erzeugt';
      v_text := left(r.baustelle, 120) || ' · KW ' || v_nr || '/' || extract(isoyear from v_m)::int
        || ' · ' || r.tage || case when r.tage = 1 then ' Tag' else ' Tage' end || ' ohne LN';
      v_n := v_n + public.ln_offenbach_signal_glocke('dispo:lnb', 'ln_kw_fehlt', v_q, 'wichtig', v_titel, v_text,
        jsonb_build_object('kw', v_kw, 'block', r.bi, 'tage', r.tage));
      v_n := v_n + public.ln_offenbach_signal_glocke('dispo:chefin', 'ln_kw_fehlt', v_q, 'wichtig', v_titel, v_text,
        jsonb_build_object('kw', v_kw, 'block', r.bi, 'tage', r.tage));
    end loop;
  end loop;
  perform pg_catalog.set_config('josan.intern', 'on', true);
  update public.notifications n set zurueckgezogen_am = pg_catalog.now()
   where n.zurueckgezogen_am is null and n.typ = 'ln_kw_fehlt' and n.quelle_id like 'ln-kw-fehlt-alle:%'
     and split_part(n.quelle_id, ':', 2) = any (v_kws)
     and not (n.quelle_id = any (v_offen));
  get diagnostics v_weg = row_count;
  perform pg_catalog.set_config('josan.intern', coalesce(v_intern, ''), true);
  return jsonb_build_object('kw', v_kws[1], 'kaesten', v_neu, 'glocken', v_n, 'zurueckgezogen', v_weg);
end $$;
revoke all on function public.n3_ln_kw_fehlt_alle_pruefen(date) from public, anon, authenticated;
grant execute on function public.n3_ln_kw_fehlt_alle_pruefen(date) to service_role;

create or replace function public.n3_ln_kw_fehlt_alle_ticken()
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if not coalesce((select c.value ->> 'business:ln_kw_fehlt_alle_modi_1213' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return 'aus';
  end if;
  perform public.n3_ln_kw_fehlt_alle_pruefen(null);
  return 'geprueft';
exception when others then
  raise warning '[ln] LN der KW (alle Modi) : %', sqlerrm;
  return 'fehler';
end $$;
revoke all on function public.n3_ln_kw_fehlt_alle_ticken() from public, anon, authenticated, service_role;

do $cron$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('n3-ln-kw-fehlt-alle', '35 5 * * 1', 'select public.n3_ln_kw_fehlt_alle_ticken()');
  else
    raise notice 'pg_cron absent — job "n3-ln-kw-fehlt-alle" à planifier au staging/prod.';
  end if;
end
$cron$;
