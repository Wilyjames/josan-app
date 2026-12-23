-- =============================================================================
-- 20261223140000 · C2-BLOCKADEN lot 2 (ordre du Chef, 23.12.2026) — UN ORDRE DU ZWILLING NE RESTE PLUS POUR TOUJOURS. À poser par COORD2.
-- CONSTAT : lib/vernetzung/lauf.js ne fait que créer. Le fait disparaît, l'ordre reste ; « Dokument anfordern » a une clé par palier et
--   « Anforderung erinnern » une clé par jour, l'ancien ordre reste à côté du nouveau ; un « vorschlag » n'a que « Verwerfen » ; un ordre en
--   « fehler » n'a aucune suite ; zwilling_auftraege_lesen s'arrête aux 200 plus récents alors que 331 existent.
-- CE QUE POSE CE FICHIER
--   ① zwilling_auftrag_sicht : quand un ordre a été confirmé pour la dernière fois par un passage de l'app (table à part : rien ne sonne).
--   ② zwilling_auftraege_gesehen(clés) : l'app dit quels faits existent encore ; un ordre retiré seul dont le fait revient est rouvert.
--   ③ zwilling_auftrag_aufraeumen(heure) : serveur seulement, clé zwilling:selbst_aufraeumen_1223. Retire (« verworfen », avec la raison) :
--      un vorschlag / wartet_ja remplacé par un plus récent pour la même chose ; un ordre dont le fait n'est plus vu depuis 5 jours alors que le
--      même geste a été vu il y a moins de 48 h (14 jours si ce geste n'a plus aucun fait, et l'app tourne). Jamais la paie, jamais un ordre
--      de niveau 4, jamais un ordre décidé.
--   ④ zwilling_auftrag_vorschlag_ja(id) : une personne prend un Vorschlag → « faellig » (clé zwilling:vorschlag_ja_1223). Mêmes portes que le Ja.
--   ⑤ zwilling_auftrag_fehler_klaeren(id, 'noch_einmal' | 'verwerfen'). Un ordre « unklar » reste à zwilling_auftrag_unklar_klaeren (Z5).
--   ⑥ zwilling_auftraege_lesen : avec un filtre d'état, 1000 lignes au lieu de 200 ; sans filtre, 200 comme hier.
-- DROITS : ceux d'hier (vernetzung_ausfuehrer_an + zwilling_regler_garde). Aucun DELETE.
-- Inverse : supabase/rollback/20261223140000_zwilling_auftrag_pflege_1223_inverse.sql · Banc : src/__tests__/c2-blockaden-1223/
-- =============================================================================
create table if not exists public.zwilling_auftrag_sicht (
  auftrag_id uuid primary key references public.zwilling_auftraege (id) on delete cascade,
  erste_am   timestamptz not null default now(),
  zuletzt_am timestamptz not null default now()
);
comment on table public.zwilling_auftrag_sicht is 'C2-BLOCKADEN (23.12.2026) : wann der Grund eines Auftrags zuletzt noch da war. Nur über RPC. Nie löschen.';
alter table public.zwilling_auftrag_sicht enable row level security;
revoke all on table public.zwilling_auftrag_sicht from public, anon, authenticated;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then   -- sans classe, la remise à zéro d'usine refuserait la table
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('zwilling_auftrag_sicht', 'betrieb', 'C2-BLOCKADEN (23.12.2026) : wann der Grund eines Auftrags zuletzt gesehen wurde; bildet sich beim nächsten Durchlauf neu.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

create or replace function public.zwilling_blockaden_schalter(p_schluessel text)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> p_schluessel from public.app_config c where c.key = 'read_from'), '') = 'an';
$$;
revoke all on function public.zwilling_blockaden_schalter(text) from public, anon, authenticated;
grant execute on function public.zwilling_blockaden_schalter(text) to service_role;

-- la paie n'est ni rangée, ni comptée, ni prise par ces portes
create or replace function public.zwilling_blockaden_lohn(p_ablauf text)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(p_ablauf, '') ~* 'lohn|vorschuss|gehalt|pfaendung'
      or exists (select 1 from public.zwilling_ablauf_domaene d where d.ablauf_id = p_ablauf and d.domaene = 'lohn');
$$;
revoke all on function public.zwilling_blockaden_lohn(text) from public, anon, authenticated;
grant execute on function public.zwilling_blockaden_lohn(text) to service_role;

create or replace function public.zwilling_auftraege_gesehen(p_schluessel text[])
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  n_g int;
  n_z int;
begin
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  perform public.zwilling_regler_garde();
  if coalesce(cardinality(p_schluessel), 0) > 1000 then raise exception 'Zu viele Schlüssel' using errcode = '22023'; end if;
  insert into public.zwilling_auftrag_sicht as s (auftrag_id)
    select a.id from public.zwilling_auftraege a
     where a.schluessel = any (p_schluessel)
       and (a.status in ('vorschlag', 'wartet_ja') or (a.status = 'verworfen' and a.entschieden_von is null and a.ergebnis ? 'selbst_zu'))
     order by a.id
  on conflict (auftrag_id) do update set zuletzt_am = now() where s.zuletzt_am < now() - interval '1 hour';
  get diagnostics n_g = row_count;
  -- le fait est revenu : l'ordre retiré par le serveur (jamais par une personne) attend de nouveau
  update public.zwilling_auftraege a set status = case a.stufe when 2 then 'vorschlag' else 'wartet_ja' end, entschieden_am = null, grund = null, ergebnis = null
   where a.schluessel = any (p_schluessel) and a.status = 'verworfen' and a.entschieden_von is null and a.ergebnis ? 'selbst_zu' and a.stufe in (2, 3);
  get diagnostics n_z = row_count;
  return jsonb_build_object('gesehen', n_g, 'zurueck', n_z);
end;
$$;
revoke all on function public.zwilling_auftraege_gesehen(text[]) from public, anon;
grant execute on function public.zwilling_auftraege_gesehen(text[]) to authenticated;

create or replace function public.zwilling_auftrag_doppelt()
returns table (id uuid) language sql stable security definer set search_path = '' as $$
  -- même geste, même objet, autre palier / autre jour / autres champs : seul le plus récemment vu reste
  select x.id from (
    select a.id, row_number() over (partition by a.geste, regexp_replace(a.schluessel, ':[^:]*$', '')
                                    order by coalesce(s.zuletzt_am, a.erstellt_am) desc, a.erstellt_am desc, a.id) nr
      from public.zwilling_auftraege a left join public.zwilling_auftrag_sicht s on s.auftrag_id = a.id
     where a.status in ('vorschlag', 'wartet_ja') and not public.zwilling_blockaden_lohn(a.ablauf)
       and a.geste in ('vw.nachweisAblauf.dokumentAnfordern', 'pl.anforderungen.anforderungStellen.anforderungErinnern', 'st.feldAendern')) x
   where x.nr > 1;
$$;
revoke all on function public.zwilling_auftrag_doppelt() from public, anon, authenticated;
grant execute on function public.zwilling_auftrag_doppelt() to service_role;

create or replace function public.zwilling_auftrag_aufraeumen(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  n_e int := 0;
  n_w int := 0;
  v_start timestamptz;
begin
  if not public.zwilling_blockaden_schalter('zwilling:selbst_aufraeumen_1223') then return jsonb_build_object('aus', true); end if;
  update public.zwilling_auftraege a set status = 'verworfen', entschieden_am = p_jetzt, ergebnis = jsonb_build_object('selbst_zu', 'ersetzt'),
         grund = 'Automatisch zurückgezogen: Ein neuerer Auftrag für dieselbe Sache ist offen.'
   where a.id in (select d.id from public.zwilling_auftrag_doppelt() d);
  get diagnostics n_e = row_count;
  select min(s.erste_am) into v_start from public.zwilling_auftrag_sicht s;   -- avant la première observation : rien n'est jugé
  if v_start is not null then
    with leben as (
      select a.geste, max(s.zuletzt_am) am from public.zwilling_auftrag_sicht s join public.zwilling_auftraege a on a.id = s.auftrag_id group by a.geste
    ), alt as (
      select a.id, coalesce(s.zuletzt_am, greatest(a.erstellt_am, v_start)) seit, a.geste
        from public.zwilling_auftraege a left join public.zwilling_auftrag_sicht s on s.auftrag_id = a.id
       where a.status in ('vorschlag', 'wartet_ja') and a.stufe in (2, 3) and not public.zwilling_blockaden_lohn(a.ablauf)
         and a.schluessel !~ '^(ereignis|v2dossier):'   -- la suite d'un Ablauf ou un dossier V2 : décidés par une personne, aucun passage ne les redit
         and exists (select 1 from leben l where l.geste = a.geste)
    )
    update public.zwilling_auftraege a set status = 'verworfen', entschieden_am = p_jetzt, ergebnis = jsonb_build_object('selbst_zu', 'fakt_weg'),
           grund = 'Automatisch zurückgezogen: Der Anlass besteht nicht mehr.'
      from alt
     where alt.id = a.id
       and ((alt.seit < p_jetzt - interval '5 days' and exists (select 1 from leben l where l.geste = alt.geste and l.am > p_jetzt - interval '48 hours'))
         or (alt.seit < p_jetzt - interval '14 days' and exists (select 1 from leben l where l.am > p_jetzt - interval '48 hours')));
    get diagnostics n_w = row_count;
  end if;
  return jsonb_build_object('ersetzt', n_e, 'fakt_weg', n_w);
end;
$$;
revoke all on function public.zwilling_auftrag_aufraeumen(timestamptz) from public, anon, authenticated;
grant execute on function public.zwilling_auftrag_aufraeumen(timestamptz) to service_role;

create or replace function public.zwilling_auftrag_vorschlag_ja(p_id uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  a public.zwilling_auftraege;
  v_dom text;
begin
  if not public.zwilling_blockaden_schalter('zwilling:vorschlag_ja_1223') then raise exception 'Vorschläge übernehmen ist aus' using errcode = '55000'; end if;
  perform public.zwilling_regler_garde();
  select * into a from public.zwilling_auftraege where id = p_id;
  if found then
    if public.zwilling_blockaden_lohn(a.ablauf) then raise exception 'Lohn läuft nicht über diese Tür' using errcode = '42501'; end if;
    select d.domaene into v_dom from public.zwilling_ablauf_domaene d where d.ablauf_id = a.ablauf;
    if coalesce((public.vernetzung_stufe(a.ablauf, a.schritt, null, v_dom, null, 0) ->> 'wirksam')::int, 0) < 2 then
      raise exception 'Bereich ist angehalten' using errcode = '55000';
    end if;
  end if;
  return public.vernetzung_auftrag_schritt(p_id, array['vorschlag'], 'faellig', null, null);
end;
$$;
revoke all on function public.zwilling_auftrag_vorschlag_ja(uuid) from public, anon;
grant execute on function public.zwilling_auftrag_vorschlag_ja(uuid) to authenticated;

create or replace function public.zwilling_auftrag_fehler_klaeren(p_id uuid, p_wie text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  a public.zwilling_auftraege;
begin
  if not public.zwilling_blockaden_schalter('zwilling:vorschlag_ja_1223') then raise exception 'Fehler klären ist aus' using errcode = '55000'; end if;
  perform public.zwilling_regler_garde();
  if coalesce(p_wie, '') not in ('noch_einmal', 'verwerfen') then raise exception 'Unbekannte Wahl' using errcode = '22023'; end if;
  select * into a from public.zwilling_auftraege where id = p_id;
  if found and public.zwilling_blockaden_lohn(a.ablauf) then raise exception 'Lohn läuft nicht über diese Tür' using errcode = '42501'; end if;
  if found and a.ergebnis ->> 'fehler' = 'unklar' then raise exception 'Erst klären, ob es schon erledigt ist' using errcode = '22023'; end if;
  return public.vernetzung_auftrag_schritt(p_id, array['fehler'], case p_wie when 'noch_einmal' then 'faellig' else 'verworfen' end, null, null);
end;
$$;
revoke all on function public.zwilling_auftrag_fehler_klaeren(uuid, text) from public, anon;
grant execute on function public.zwilling_auftrag_fehler_klaeren(uuid, text) to authenticated;

create or replace function public.zwilling_auftraege_lesen(p_status text[] default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
begin
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  return coalesce((select jsonb_agg(public.vernetzung_auftrag_zeile(a) order by a.erstellt_am desc)
                     from (select * from public.zwilling_auftraege x where p_status is null or x.status = any(p_status)
                            order by x.erstellt_am desc limit case when p_status is null then 200 else 1000 end) a), '[]'::jsonb);   -- 20261223140000 : hier 200 dans les deux cas
end;
$$;
