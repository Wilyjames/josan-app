-- =============================================================================
-- INVERSE de 20261130235200_psa_ausgabe_storno.sql — M9, 30.11.2026 (interrupteur psa:ausgabe_storno_bestand_1201)
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision, après la pose.
-- Ce qu'il fait, et RIEN D'AUTRE :
--  ① REFUSE (55000) tant qu'une remise porte storniert_am : un storno est une décision du bureau, avec son motif ;
--    il n'est jamais jeté d'office. La coordination décide d'abord quoi en faire (export :
--      copy (select id, mitarbeiter_id, artikel_ref, artikel_name, menge, storniert_am, storniert_von, storno_grund
--              from public.psa_ausgaben where storniert_am is not null order by storniert_am) to stdout with csv header;)
--    puis rejoue l'inverse. Ce refus vient AVANT tout le reste : refusé, l'inverse ne touche à rien.
--  ② rend au tick psa_ausgabe_erinnern_ticken son corps et son commentaire du C41 (20261130170200), à l'octet près
--    (seulement s'il existe encore : l'inverse du C41 a pu passer) ; ses droits ne bougent pas ;
--  ③ retire ce que la migration a posé de NEUF : psa_ausgabe_stornieren, le verrou trg_10_storniert_sperre et sa
--    fonction, la contrainte psa_ausgabe_storno et les trois colonnes (vides, garanti par ①).
-- Le stock (state:verwaltung, psaArtikel[].ausgabeBuchungen) est du KV écrit par le client : cet inverse n'y
--  touche pas ; couper l'interrupteur suffit pour que l'écran cesse d'y écrire.
-- Jouer celui-ci AVANT les inverses du C41 (20261130170210, puis 20261130170200). Rejouable.
-- =============================================================================
do $$
declare
  v_voll boolean := false;
begin
  if exists (select 1 from information_schema.columns
              where table_schema = 'public' and table_name = 'psa_ausgaben' and column_name = 'storniert_am') then
    execute 'select exists (select 1 from public.psa_ausgaben where storniert_am is not null)' into v_voll;   -- dynamique : la colonne peut déjà être partie (rejeu)
  end if;
  if v_voll then
    raise exception 'psa_ausgaben porte des remises stornées : inverse refusé, aucun storno jeté d''office' using errcode = '55000';
  end if;
end;
$$;

-- ② le tick du C41, corps et commentaire à l'identique (copie de 20261130170200, l. 213-282)
do $inv$
begin
  if to_regprocedure('public.psa_ausgabe_erinnern_ticken(timestamptz)') is null then
    return;   -- l'inverse du C41 est déjà passé : rien à rendre
  end if;
  execute $tick$
create or replace function public.psa_ausgabe_erinnern_ticken(p_jetzt timestamptz default now())
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_heute   date := (p_jetzt at time zone 'Europe/Berlin')::date;
  r         record;
  e         uuid;
  v_q       text;
  v_text    text;
  v_n       int;
  v_faellig int := 0;
  v_gesetzt int := 0;
  v_ohne    int := 0;
  v_weg     int := 0;
  v_alt     text := coalesce(current_setting('josan.intern', true), '');
begin
  -- l'interrupteur (AUS = rien, ni lu ni écrit)
  if not coalesce((select c.value ->> 'psa:ausgabe_signatur_1130' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if to_regclass('public.waechter_uhr') is not null
     and not coalesce((select u.aktiv from public.waechter_uhr u where u.id = 1), false) then
    return jsonb_build_object('lauf', 'uhr_aus');
  end if;

  perform set_config('josan.intern', 'on', true);
  for r in
    select a.id, a.mitarbeiter_id, a.artikel_name, a.menge, a.ausgegeben_am
      from public.psa_ausgaben a
     where a.unterschrieben_am is null
       and v_heute - (a.ausgegeben_am at time zone 'Europe/Berlin')::date >= 7
     order by a.ausgegeben_am, a.id
  loop
    v_faellig := v_faellig + 1;
    v_q := 'psa-ausgabe:' || r.id::text || ':7';
    v_text := trim_scale(r.menge)::text || ' × ' || r.artikel_name || ' am '
           || to_char((r.ausgegeben_am at time zone 'Europe/Berlin')::date, 'DD.MM.YYYY')
           || ' erhalten. Bitte im Profil unter „Meine Unterschriften“ unterschreiben.';
    v_n := 0;
    for e in select * from public.glocke_empfaenger('ma:' || r.mitarbeiter_id) loop
      v_n := v_n + 1;
      -- UNE fois par remise et par compte : une cloche déjà posée (lue, retirée ou non) n'est jamais reposée
      if exists (select 1 from public.notifications x where x.empfaenger_id = e and x.quelle_id = v_q) then
        continue;
      end if;
      perform public.notification_upsert(e, 'psa_ausgabe', 'wichtig'::public.notification_prioritaet,
        'PSA erhalten — bitte unterschreiben', v_text, '{"tab": "profil"}'::jsonb, v_q, null, false);
      v_gesetzt := v_gesetzt + 1;
    end loop;
    if v_n = 0 then v_ohne := v_ohne + 1; end if;
  end loop;
  -- signée depuis : sa cloche encore ouverte se retire (jamais un DELETE)
  update public.notifications n
     set zurueckgezogen_am = now()
   where n.typ = 'psa_ausgabe'
     and n.quelle_id like 'psa-ausgabe:%'
     and n.zurueckgezogen_am is null
     and exists (select 1 from public.psa_ausgaben a
                  where n.quelle_id = 'psa-ausgabe:' || a.id::text || ':7' and a.unterschrieben_am is not null);
  get diagnostics v_weg = row_count;
  perform set_config('josan.intern', v_alt, true);
  return jsonb_build_object('lauf', 'gelaufen', 'faellig', v_faellig, 'gesetzt', v_gesetzt,
    'ohne_empfaenger', v_ohne, 'zurueckgezogen', v_weg);
end $$
$tick$;
  execute $kom$
comment on function public.psa_ausgabe_erinnern_ticken(timestamptz) is
  'C41 (30.11.2026) : une remise de PSA non signée depuis 7 jours (Berlin) sonne UNE fois chez le Mitarbeiter (notification_upsert, id psa-ausgabe:<id>:7) ; signée, sa cloche se retire. Sous read_from["psa:ausgabe_signatur_1130"] = "an". Job pg_cron psa-ausgabe-erinnern (20261130170210).'
$kom$;
end
$inv$;

-- ③ les objets neufs
drop function if exists public.psa_ausgabe_stornieren(uuid, text);
do $$
begin
  if to_regclass('public.psa_ausgaben') is not null then
    execute 'drop trigger if exists trg_10_storniert_sperre on public.psa_ausgaben';
    execute 'alter table public.psa_ausgaben drop constraint if exists psa_ausgabe_storno';
    execute 'alter table public.psa_ausgaben drop column if exists storno_grund';
    execute 'alter table public.psa_ausgaben drop column if exists storniert_von';
    execute 'alter table public.psa_ausgaben drop column if exists storniert_am';
  end if;
end;
$$;
drop function if exists public.psa_ausgaben_storniert_sperre();
