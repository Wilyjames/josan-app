-- =============================================================================
-- 20261214170000 · Z1 / AUTO-RES (14.12.2026) — LES RESSOURCES TOURNENT SEULES (Fuhrpark, Material, Unterkunft,
-- Fahrgemeinschaft, PSA), « von allein », SAUF LA PAIE. Mission travail/Z1/AUTO-SYSTEME-1214.md (domaine AUTO-RES).
-- =============================================================================
-- CLÉS (absentes = AUS ; jamais posées ici ; c'est Z1 qui allume, sous contrôle de paie) :
--   read_from["autopilot:ressourcen_1214"] = "an"   la clé du domaine
--   read_from["zwilling:autopilot_1214"]   = "an"   la clé maîtresse (posée par AUTO)
--   Le serveur n'agit que si LES DEUX sont « an ». Une seule AUS = l'app d'aujourd'hui, bit pour bit : aucune RPC neuve
--   ne répond (42501), aucune ligne n'est écrite, aucun corps existant n'est redéfini.
--
-- CE QUE CE FICHIER POSE (rejouable ; additif ; aucune donnée existante touchée ; aucun DELETE) :
--  ① public.ressourcen_autopilot_1214_an() — les deux clés, lues une fois (service_role et les RPC ci-dessous).
--  ② public.ressourcen_autopilot_1214_aktionen — LE JOURNAL ET LA FILE des gestes automatiques du domaine : une ligne par
--     geste (schluessel unique = idempotent : deux navigateurs, un seul geste), son module, l'élément du catalogue
--     (KATALOG-1213 id), l'état (wartet → ausgefuehrt | eingespruch | hinfaellig), l'échéance d'Einspruch (faellig_ab),
--     le PROFIL prévenu (jamais une des 17 Funktionen, jamais « alle »), la raison (texte allemand affiché au Verlauf).
--     JAMAIS effacée. RLS activée, aucune policy, tout révoqué : on n'y entre que par les RPC.
--  ③ ressourcen_autopilot_1214_beanspruchen(schluessel, modul, katalog_id, stunden, profil, grund, bezug)
--     Le geste est RÉSERVÉ une fois. stunden = 0 : réversible, exécutable tout de suite ; stunden > 0 : irréversible ou
--     part vers une personne extérieure au bureau → exécutable seulement après le délai (24 h par défaut), annulable
--     pendant ce délai. Rejeu = la même ligne (neu = false).
--  ④ ressourcen_autopilot_1214_ausgefuehrt(id)  le geste est fait (seulement si l'échéance est passée et rien n'a été
--     opposé) ; ⑤ ressourcen_autopilot_1214_widersprechen(id, grund)  Einspruch pendant le délai ;
--     ⑥ ressourcen_autopilot_1214_hinfaellig(id, grund)  le fait n'est plus là (le geste n'a plus d'objet).
--  ⑦ ressourcen_autopilot_1214_heute()  ce que la carte du domaine affiche : « Heute automatisch erledigt: n » par module,
--     et les Einsprüche en cours (wartet avec échéance future) — aucun nom, aucun montant.
-- DROITS : chaque RPC exige auth.uid(), les deux clés, et le droit d'écriture du module (schreiben.fuhrpark,
--   schreiben.material, schreiben.unterkunft, schreiben.fahrgemeinschaft ; PSA = schreiben.material). SECURITY DEFINER,
--   search_path ''. REVOKE public/anon ; EXECUTE à authenticated et service_role.
-- PAIE : aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue. Le module refuse
--   tout katalog_id rangé « paie » côté client (src/modules/autopilotRessourcen/inventar.js) : les gestes qui touchent un
--   Lohnabzug (Fuhrpark Bußgeld/Schaden, Kaution einbehalten, Material verschuldet) ne passent jamais par ce journal.
-- INVERSE : supabase/rollback/20261214170000_autopilot_ressourcen_1214_inverse.sql (retire les fonctions ; la table et
--   ses lignes sont GARDÉES, la classe aussi).
-- Banc : src/modules/autopilotRessourcen/__tests__/autopilot-ressourcen-1214-pglite.test.js
-- =============================================================================

-- ① les deux clés ------------------------------------------------------------------------------------------------------
create or replace function public.ressourcen_autopilot_1214_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'autopilot:ressourcen_1214' = 'an'
                      and c.value ->> 'zwilling:autopilot_1214' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.ressourcen_autopilot_1214_an() from public, anon, authenticated;
grant execute on function public.ressourcen_autopilot_1214_an() to service_role;

-- ② le journal ---------------------------------------------------------------------------------------------------------
create table if not exists public.ressourcen_autopilot_1214_aktionen (
  id            uuid primary key default gen_random_uuid(),
  schluessel    text not null unique check (length(schluessel) between 3 and 300 and schluessel ~ '^[A-Za-z0-9_:#./-]+$'),
  modul         text not null check (modul in ('fuhrpark', 'material', 'unterkunft', 'fahrgemeinschaft', 'psa')),
  katalog_id    text not null check (katalog_id ~ '^[a-z0-9_-]{3,40}$'),
  stunden       int  not null default 0 check (stunden between 0 and 168),
  profil        text not null check (profil ~ '^[a-z_]{2,30}$' and profil <> 'alle'),
  grund         text not null check (length(grund) between 3 and 400),
  bezug         text check (bezug is null or length(bezug) <= 200),
  zustand       text not null default 'wartet' check (zustand in ('wartet', 'ausgefuehrt', 'eingespruch', 'hinfaellig')),
  faellig_ab    timestamptz not null default now(),
  erstellt_am   timestamptz not null default now(),
  erstellt_von  uuid,
  erledigt_am   timestamptz,
  erledigt_von  uuid,
  einspruch_grund text check (einspruch_grund is null or length(einspruch_grund) between 3 and 400),
  check ((zustand = 'wartet') = (erledigt_am is null))
);
create index if not exists ressourcen_autopilot_1214_aktionen_tag on public.ressourcen_autopilot_1214_aktionen (erledigt_am) where zustand = 'ausgefuehrt';
create index if not exists ressourcen_autopilot_1214_aktionen_wartet on public.ressourcen_autopilot_1214_aktionen (faellig_ab) where zustand = 'wartet';
alter table public.ressourcen_autopilot_1214_aktionen enable row level security;
revoke all on public.ressourcen_autopilot_1214_aktionen from public, anon, authenticated;
grant select, insert, update on public.ressourcen_autopilot_1214_aktionen to service_role;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('ressourcen_autopilot_1214_aktionen', 'betrieb',
       'Autopilot Ressourcen (14.12) : Journal und Warteschlange der automatischen Gesten (Fuhrpark, Material, Unterkunft, Fahrgemeinschaft, PSA) ; nie gelöscht.',
       'autopilot:ressourcen_1214', 0)
    on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();
  end if;
end
$kl$;

-- la garde commune des RPC : appelant connu, deux clés, droit d'écriture du module ------------------------------------
create or replace function public.ressourcen_autopilot_1214_darf(p_modul text)
returns boolean language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null or not public.ressourcen_autopilot_1214_an() then return false; end if;
  return coalesce(public.hat_recht(case p_modul when 'psa' then 'schreiben.material' else 'schreiben.' || p_modul end), false);
end;
$$;
revoke all on function public.ressourcen_autopilot_1214_darf(text) from public, anon, authenticated;
grant execute on function public.ressourcen_autopilot_1214_darf(text) to service_role;

-- ③ réserver un geste ----------------------------------------------------------------------------------------------------
create or replace function public.ressourcen_autopilot_1214_beanspruchen(
  p_schluessel text, p_modul text, p_katalog_id text, p_stunden int, p_profil text, p_grund text, p_bezug text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  r public.ressourcen_autopilot_1214_aktionen;
  v_neu boolean := false;
begin
  if not public.ressourcen_autopilot_1214_darf(p_modul) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_stunden is null or p_stunden < 0 or p_stunden > 168 then
    raise exception 'Ungültige Frist' using errcode = '22023';
  end if;
  select * into r from public.ressourcen_autopilot_1214_aktionen a where a.schluessel = p_schluessel;
  if not found then
    insert into public.ressourcen_autopilot_1214_aktionen (schluessel, modul, katalog_id, stunden, profil, grund, bezug, faellig_ab, erstellt_von)
    values (p_schluessel, p_modul, p_katalog_id, p_stunden, p_profil, p_grund, p_bezug,
            now() + make_interval(hours => p_stunden), auth.uid())
    on conflict (schluessel) do nothing
    returning * into r;
    v_neu := r.id is not null;
    if not v_neu then
      select * into r from public.ressourcen_autopilot_1214_aktionen a where a.schluessel = p_schluessel;
    end if;
  end if;
  if r.modul <> p_modul then
    raise exception 'Schlüssel gehört zu einem anderen Modul' using errcode = '22023';
  end if;
  return jsonb_build_object('id', r.id, 'zustand', r.zustand, 'faellig_ab', r.faellig_ab, 'neu', v_neu,
    'faellig', r.zustand = 'wartet' and r.faellig_ab <= now());
end;
$$;
revoke all on function public.ressourcen_autopilot_1214_beanspruchen(text, text, text, int, text, text, text) from public, anon;
grant execute on function public.ressourcen_autopilot_1214_beanspruchen(text, text, text, int, text, text, text) to authenticated, service_role;

-- ④ ⑤ ⑥ fermer un geste ---------------------------------------------------------------------------------------------------
create or replace function public.ressourcen_autopilot_1214_schliessen(p_id uuid, p_zustand text, p_grund text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  r public.ressourcen_autopilot_1214_aktionen;
begin
  select * into r from public.ressourcen_autopilot_1214_aktionen a where a.id = p_id for update;
  if not found then raise exception 'Unbekannt' using errcode = '22023'; end if;
  if not public.ressourcen_autopilot_1214_darf(r.modul) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if r.zustand <> 'wartet' then
    return jsonb_build_object('id', r.id, 'zustand', r.zustand, 'geaendert', false);
  end if;
  if p_zustand = 'ausgefuehrt' and r.faellig_ab > now() then
    raise exception 'Einspruchsfrist läuft noch' using errcode = '22023';
  end if;
  if p_zustand = 'eingespruch' and (p_grund is null or length(btrim(p_grund)) < 3) then
    raise exception 'Bitte einen Grund angeben' using errcode = '22023';
  end if;
  update public.ressourcen_autopilot_1214_aktionen a
     set zustand = p_zustand, erledigt_am = now(), erledigt_von = auth.uid(),
         einspruch_grund = case when p_zustand in ('eingespruch', 'hinfaellig') then nullif(btrim(p_grund), '') else null end
   where a.id = p_id;
  return jsonb_build_object('id', r.id, 'zustand', p_zustand, 'geaendert', true);
end;
$$;
revoke all on function public.ressourcen_autopilot_1214_schliessen(uuid, text, text) from public, anon, authenticated;
grant execute on function public.ressourcen_autopilot_1214_schliessen(uuid, text, text) to service_role;

create or replace function public.ressourcen_autopilot_1214_ausgefuehrt(p_id uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  return public.ressourcen_autopilot_1214_schliessen(p_id, 'ausgefuehrt', null);   -- garde complète (clés, droit du module) dans _schliessen
end;
$$;
create or replace function public.ressourcen_autopilot_1214_widersprechen(p_id uuid, p_grund text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  return public.ressourcen_autopilot_1214_schliessen(p_id, 'eingespruch', p_grund);   -- garde complète (clés, droit du module) dans _schliessen
end;
$$;
create or replace function public.ressourcen_autopilot_1214_hinfaellig(p_id uuid, p_grund text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  return public.ressourcen_autopilot_1214_schliessen(p_id, 'hinfaellig', coalesce(p_grund, 'nicht mehr nötig'));   -- garde complète (clés, droit du module) dans _schliessen
end;
$$;
revoke all on function public.ressourcen_autopilot_1214_ausgefuehrt(uuid) from public, anon;
revoke all on function public.ressourcen_autopilot_1214_widersprechen(uuid, text) from public, anon;
revoke all on function public.ressourcen_autopilot_1214_hinfaellig(uuid, text) from public, anon;
grant execute on function public.ressourcen_autopilot_1214_ausgefuehrt(uuid) to authenticated, service_role;
grant execute on function public.ressourcen_autopilot_1214_widersprechen(uuid, text) to authenticated, service_role;
grant execute on function public.ressourcen_autopilot_1214_hinfaellig(uuid, text) to authenticated, service_role;

-- ⑦ la carte du domaine ---------------------------------------------------------------------------------------------------
create or replace function public.ressourcen_autopilot_1214_heute()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_tag date := (now() at time zone 'Europe/Berlin')::date;
  v_module text[];
begin
  if auth.uid() is null or not public.ressourcen_autopilot_1214_an() then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  select coalesce(array_agg(m), '{}') into v_module
    from unnest(array['fuhrpark', 'material', 'unterkunft', 'fahrgemeinschaft', 'psa']) m
   where public.ressourcen_autopilot_1214_darf(m);
  if cardinality(v_module) = 0 then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'tag', v_tag,
    'erledigt', (select count(*) from public.ressourcen_autopilot_1214_aktionen a
                  where a.zustand = 'ausgefuehrt' and a.modul = any (v_module)
                    and (a.erledigt_am at time zone 'Europe/Berlin')::date = v_tag),
    'je_modul', coalesce((select jsonb_object_agg(x.modul, x.n) from (
                  select a.modul, count(*) n from public.ressourcen_autopilot_1214_aktionen a
                   where a.zustand = 'ausgefuehrt' and a.modul = any (v_module)
                     and (a.erledigt_am at time zone 'Europe/Berlin')::date = v_tag group by a.modul) x), '{}'::jsonb),
    'einspruch_laeuft', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'modul', a.modul, 'katalog_id', a.katalog_id,
                  'grund', a.grund, 'faellig_ab', a.faellig_ab, 'profil', a.profil) order by a.faellig_ab)
                  from public.ressourcen_autopilot_1214_aktionen a
                 where a.zustand = 'wartet' and a.faellig_ab > now() and a.modul = any (v_module)), '[]'::jsonb));
end;
$$;
revoke all on function public.ressourcen_autopilot_1214_heute() from public, anon;
grant execute on function public.ressourcen_autopilot_1214_heute() to authenticated, service_role;
