-- =============================================================================
-- 20261223158200 · C2-PLAFONDS lot 2 (23.12.2026, point 9.6 du verdict) — TITULAIRE ABSENT : SES LIGNES PASSENT AU REMPLAÇANT, PUIS REVIENNENT.
-- CONSTAT : les faits du Zwilling passent déjà (zwilling_fakten_lesen, zwilling_vertreten_von) et reviennent seuls. Les cloches « dispo:<profil> »
--   non : elles attendent chez la personne absente. Et rien ne dit ni le passage, ni le retour.
-- CE QUE POSE CE FICHIER, clé zwilling:vertretung_lauf_1223 (AUS : rien)
--   ① table zwilling_vertretung_lauf : une ligne par absence d'un profil (profils et dates, aucun motif, aucun nom).
--   ② zwilling_vertretung_ticken(heure), toutes les 15 minutes (pg_cron zwilling-vertretung) :
--      · tout le profil est absent : ses cloches de travail non lues (wichtig, kritisch, 14 jours, 200 au plus) sont copiées chez qui répond pour
--        lui, avec « In Vertretung für … » ; l'original reste chez le titulaire. Une seule cloche annonce le passage, avec le jour du retour ;
--      · une cloche réglée chez le titulaire retire sa copie ; le remplaçant s'absente à son tour : le suivant reçoit, les copies d'avant partent ;
--      · le titulaire revient : les copies non lues sont retirées, et une cloche lui dit combien reste ouvert et combien le remplaçant a vu.
--      · clé éteinte : les copies non lues sont retirées, le passage est fermé.
-- Jamais copié : paie, santé, absence, accident, candidature (par sorte et par texte) ; l'annonce dit combien restent chez le titulaire.
-- DROITS : aucun ajouté. Le remplaçant voit la cloche, il garde ses propres écrans (fix:vertretung_recht_1217 reste à part, pas touché).
-- Dépend de 20261223158100. Inverse : supabase/rollback/…_inverse.sql · Banc : src/__tests__/c2-plafonds-1223/
-- =============================================================================
create table if not exists public.zwilling_vertretung_lauf (
  id        uuid primary key default gen_random_uuid(),
  profil    text not null,
  konten    uuid[] not null,
  seit      timestamptz not null default now(),
  zurueck   timestamptz
);
create unique index if not exists zwilling_vertretung_lauf_offen on public.zwilling_vertretung_lauf (profil) where zurueck is null;
comment on table public.zwilling_vertretung_lauf is 'C2-PLAFONDS (23.12.2026) : welches Profil gerade vertreten wird, seit wann, bis wann. Nur Server. Nie löschen.';
alter table public.zwilling_vertretung_lauf enable row level security;
revoke all on table public.zwilling_vertretung_lauf from public, anon, authenticated;
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('zwilling_vertretung_lauf', 'betrieb', 'C2-PLAFONDS (23.12.2026) : laufende und beendete Vertretungen der Büro-Profile; bildet sich neu.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

create or replace function public.zwilling_profil_text(p_profil text)
returns text language sql immutable set search_path = '' as $$
  select coalesce('{"master":"Administrator","chefin":"Geschäftsführung","teamleiter":"Teamleiter","einsatzleiter":"Einsatzleitung","unterkunft":"Unterkunft","fahrgemeinschaft":"Fahrgemeinschaft","statistiker":"Statistiker","projektmanager":"Projektmanager","kraftstoff":"Kraftstoff","fuhrpark":"Fuhrpark","verwaltung":"Verwaltung","material":"Materialwirtschaft","lnb":"LN-Management","qm":"Qualitätsmanagement"}'::jsonb ->> p_profil, 'ein Büro-Profil');
$$;
create or replace function public.zwilling_glocke_geschuetzt(p_typ text, p_text text)
returns boolean language sql immutable set search_path = '' as $$
  select coalesce(p_typ, '') ~* 'lohn|vorschuss|abzug|gehalt|pf[aä]nd|krank|abwes|medizin|unfall|bewerb|k[uü]ndig|^au_|_au$'
      or coalesce(p_text, '') ~* 'krank|attest|arbeitsunf|medizin|lohn|vorschuss|gehalt|pfändung|kündigung|€';
$$;
-- les cloches de travail ouvertes d'un profil : non lues, chez ses propres comptes
create or replace function public.zwilling_vertretung_offen(p_profil text, p_jetzt timestamptz)
returns table (id uuid, geschuetzt boolean, am timestamptz) language sql stable security definer set search_path = '' as $$
  select distinct on (coalesce(n.quelle_id, n.id::text)) n.id, public.zwilling_glocke_geschuetzt(n.typ, concat_ws(' ', n.titel, n.text)), n.created_at
    from public.notifications n
   where n.empfaenger_id = any (public.zwilling_verteil_konten(p_profil)) and n.an = 'dispo:' || p_profil
     and n.gelesen_am is null and n.zurueckgezogen_am is null and n.prioritaet <> 'info' and n.created_at > p_jetzt - interval '14 days'
   order by coalesce(n.quelle_id, n.id::text), n.created_at desc, n.id;
$$;
revoke all on function public.zwilling_profil_text(text) from public, anon, authenticated;
revoke all on function public.zwilling_glocke_geschuetzt(text, text) from public, anon, authenticated;
revoke all on function public.zwilling_vertretung_offen(text, timestamptz) from public, anon, authenticated;
grant execute on function public.zwilling_profil_text(text) to service_role;
grant execute on function public.zwilling_glocke_geschuetzt(text, text) to service_role;
grant execute on function public.zwilling_vertretung_offen(text, timestamptz) to service_role;

create or replace function public.zwilling_vertretung_ticken(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_an boolean := public.zwilling_blockaden_schalter('zwilling:vertretung_lauf_1223');
  v_tag date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_intern text := coalesce(current_setting('josan.intern', true), '');
  l public.zwilling_vertretung_lauf;
  r record;
  g record;
  v_k uuid[];
  k uuid;
  v_neu boolean;
  v_offen int;
  v_schutz int;
  v_gelesen int;
  v_bis date;
  n_hin int := 0;
  n_her int := 0;
  n_kopie int := 0;
begin
  perform pg_advisory_xact_lock(hashtext('zwilling_vertretung_ticken'));
  -- ① le retour (ou la clé éteinte, ou plus personne pour répondre)
  for l in select * from public.zwilling_vertretung_lauf where zurueck is null order by profil loop
    if v_an and public.zwilling_profil_abwesend(l.profil, v_tag) then continue; end if;
    select count(*)::int into v_gelesen from public.notifications n
     where n.quelle_id like 'vertretung:' || l.id || ':%' and n.gelesen_am is not null and n.empfaenger_id = any (l.konten);
    perform set_config('josan.intern', 'on', true);
    update public.notifications n set zurueckgezogen_am = p_jetzt, daten = coalesce(n.daten, '{}'::jsonb) || jsonb_build_object('zurueck_grund', 'vertretung_beendet')
     where (n.quelle_id like 'vertretung:' || l.id || ':%' or n.quelle_id = 'vertretung-hin:' || l.id) and n.gelesen_am is null and n.zurueckgezogen_am is null;
    perform set_config('josan.intern', v_intern, true);
    update public.zwilling_vertretung_lauf set zurueck = p_jetzt where id = l.id;
    n_her := n_her + 1;
    if v_an then
      select count(*)::int into v_offen from public.zwilling_vertretung_offen(l.profil, p_jetzt);
      foreach k in array public.zwilling_verteil_konten(l.profil) loop
        if not public.zwilling_konto_abwesend(k, v_tag) then
          perform public.notification_upsert(k, 'vertretung_zurueck', 'wichtig', 'Du bist wieder da: deine Aufgaben liegen wieder bei dir',
            v_offen || case when v_offen = 1 then ' Hinweis ist' else ' Hinweise sind' end || ' noch offen. Deine Vertretung hat seit ' || to_char(l.seit at time zone 'Europe/Berlin', 'DD.MM.YYYY') || ' ' || v_gelesen || ' gesehen.',
            jsonb_build_object('view', 'mein_zwilling'), 'vertretung-her:' || l.id);
        end if;
      end loop;
    end if;
  end loop;
  if not v_an then return jsonb_build_object('aus', true, 'zurueck', n_her); end if;
  -- ② le passage
  for r in select b as profil from unnest(public.zwilling_buero_profile()) b where b not in ('lohn', 'master') and public.zwilling_profil_abwesend(b, v_tag) order by b loop
    v_k := public.zwilling_vertreter_konten(r.profil, v_tag);
    if cardinality(v_k) = 0 then continue; end if;   -- personne : la carte « Warum geht es nicht weiter? » le montre
    select * into l from public.zwilling_vertretung_lauf where profil = r.profil and zurueck is null;
    v_neu := not found;
    select count(*) filter (where not o.geschuetzt)::int, count(*) filter (where o.geschuetzt)::int into v_offen, v_schutz from public.zwilling_vertretung_offen(r.profil, p_jetzt) o;
    if v_neu then
      if v_offen = 0 then continue; end if;   -- rien à passer : pas de cloche pour rien
      insert into public.zwilling_vertretung_lauf (profil, konten, seit) values (r.profil, v_k, p_jetzt) returning * into l;
      n_hin := n_hin + 1;
    elsif not (l.konten @> v_k and v_k @> l.konten) then
      update public.zwilling_vertretung_lauf set konten = v_k where id = l.id;
      l.konten := v_k;
    end if;
    -- une copie dont l'original est réglé, ou qui est chez quelqu'un qui ne répond plus : retirée
    perform set_config('josan.intern', 'on', true);
    update public.notifications n set zurueckgezogen_am = p_jetzt, daten = coalesce(n.daten, '{}'::jsonb) || jsonb_build_object('zurueck_grund', 'erledigt')
     where n.gelesen_am is null and n.zurueckgezogen_am is null
       and ((n.quelle_id like 'vertretung:' || l.id || ':%' and (not (n.empfaenger_id = any (v_k))
              or exists (select 1 from public.notifications o where o.id::text = split_part(n.quelle_id, ':', 3) and (o.gelesen_am is not null or o.zurueckgezogen_am is not null))))
            or (n.quelle_id = 'vertretung-hin:' || l.id and not (n.empfaenger_id = any (v_k))));
    perform set_config('josan.intern', v_intern, true);
    select min(d)::date into v_bis from generate_series(v_tag + 1, v_tag + 62, interval '1 day') d where not public.zwilling_profil_abwesend(r.profil, d::date);
    foreach k in array v_k loop
      if not exists (select 1 from public.notifications n where n.empfaenger_id = k and n.quelle_id = 'vertretung-hin:' || l.id and n.zurueckgezogen_am is null) then
        perform public.notification_upsert(k, 'vertretung_hin', 'wichtig', 'Du vertrittst jetzt: ' || public.zwilling_profil_text(r.profil),
          v_offen || case when v_offen = 1 then ' offener Hinweis liegt' else ' offene Hinweise liegen' end || ' jetzt auch bei dir. '
            || case when v_bis is null then 'Rückkehr offen.' else 'Zurück am ' || to_char(v_bis, 'DD.MM.YYYY') || ', dann gehen sie wieder zurück.' end
            || case when v_schutz > 0 then ' ' || v_schutz || ' geschützte bleiben beim Profil.' else '' end,
          jsonb_build_object('view', 'mein_zwilling'), 'vertretung-hin:' || l.id);
      end if;
      -- ce qui attendait déjà : sans sonnerie (l'annonce suffit) ; ce qui arrive ensuite sonne
      for g in select n.* from public.zwilling_vertretung_offen(r.profil, p_jetzt) o join public.notifications n on n.id = o.id
                where not o.geschuetzt and not exists (select 1 from public.notifications c where c.empfaenger_id = k and c.quelle_id = 'vertretung:' || l.id || ':' || n.id)
                order by n.created_at desc limit 200 loop
        perform public.notification_upsert(k, g.typ, g.prioritaet, g.titel, 'In Vertretung für ' || public.zwilling_profil_text(r.profil) || coalesce(' · ' || g.text, ''),
          g.ziel, 'vertretung:' || l.id || ':' || g.id, g.absender_id, g.created_at <= l.seit);
        n_kopie := n_kopie + 1;
      end loop;
    end loop;
  end loop;
  return jsonb_build_object('hin', n_hin, 'zurueck', n_her, 'kopien', n_kopie);
end;
$$;
revoke all on function public.zwilling_vertretung_ticken(timestamptz) from public, anon, authenticated;
grant execute on function public.zwilling_vertretung_ticken(timestamptz) to service_role;

do $job$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    if to_regclass('cron.job') is not null and to_regprocedure('cron.unschedule(text)') is not null
       and exists (select 1 from cron.job where jobname = 'zwilling-vertretung') then
      perform cron.unschedule('zwilling-vertretung');
    end if;
    perform cron.schedule('zwilling-vertretung', '7,22,37,52 * * * *', $c$ select public.zwilling_vertretung_ticken(now()) $c$);
  else
    raise notice 'pg_cron absent — job "zwilling-vertretung" à planifier au staging/prod.';
  end if;
end
$job$;
