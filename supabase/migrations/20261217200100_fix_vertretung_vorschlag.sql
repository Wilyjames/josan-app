-- =============================================================================
-- 20261217200100 · REPRISE 17.12.2026 (C7) — FIX-PROFILS LOT 2 · clé `fix:vertretung_vorschlag_1217` (AUS par défaut).
-- Audit 2 (version vérifiée 1fe6b4e340) : B1 (la suppléance n'existe pas : zwilling_vertretung vide, 0/15) et G5 / mission
-- point 9 (sept profils portés par un seul compte, aucun second relais).
-- =============================================================================
-- CE QUE POSE CETTE MIGRATION (additive ; AUCUNE ligne écrite à l'application de la migration ; aucun nom ; aucune paie lue) :
--  ① public.fix_vertretung_1217_an() → boolean : read_from["fix:vertretung_vorschlag_1217"] = "an".
--  ② public.zwilling_vertretung_vorschlag() → table (profil, vertretung) : la proposition prête, PAR PROFIL, identique à
--     src/modules/zwillingRegler/vertretungVorschlag.js (VERTRETUNG_VORSCHLAG ; banc d'égalité). Aucun compte, aucun nom.
--  ③ public.zwilling_vertretung_vorschlag_anwenden() → jsonb (service_role seul) : REMPLIT zwilling_vertretung avec ②
--     SEULEMENT pour un profil sans ligne ou dont la Vertretung est vide — une Vertretung réglée par la Leitung n'est
--     jamais remplacée. Chaque ligne écrite est tracée dans zwilling_katalog_verlauf (art 'vertretung',
--     von_profil 'vorschlag_1217', vorher/nachher). Clé AUS : rien n'est écrit, la réponse le dit. Rejouable : un 2e appel
--     n'écrit rien de plus.
--  ④ public.zwilling_einzeltraeger_lesen() → jsonb (service_role seul ; agrégats) : les profils portés par 0 ou 1 compte,
--     avec la proposition de second relais (le profil de ②) et le nombre de comptes qui portent ce relais. DONNÉES
--     SEULEMENT : aucune affectation.
-- MODE D'EMPLOI (REPRISE) : appliquer la migration (rien ne change), allumer la clé, appeler une fois
--   `select public.zwilling_vertretung_vorschlag_anwenden();` puis contrôler `zwilling_einzeltraeger_lesen()`.
-- INVERSE : supabase/rollback/20261217200100_fix_vertretung_vorschlag_inverse.sql — remet à son `vorher` (vide) chaque ligne
--   écrite par ③ et que personne n'a changée depuis (aucun DELETE), puis retire ②③④ et ①.
-- =============================================================================

create or replace function public.fix_vertretung_1217_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'fix:vertretung_vorschlag_1217' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.fix_vertretung_1217_an() from public, anon;
grant execute on function public.fix_vertretung_1217_an() to authenticated, service_role;

create or replace function public.zwilling_vertretung_vorschlag()
returns table (profil text, vertretung text) language sql immutable set search_path = '' as $$
  select v.profil, v.vertretung from (values
    ('master', 'chefin'), ('chefin', 'teamleiter'), ('teamleiter', 'einsatzleiter'), ('einsatzleiter', 'teamleiter'),
    ('statistiker', 'projektmanager'), ('kraftstoff', 'fuhrpark'), ('fuhrpark', 'kraftstoff'), ('verwaltung', 'qm'),
    ('lohn', 'chefin'), ('material', 'fuhrpark'), ('lnb', 'projektmanager'), ('projektmanager', 'lnb'),
    ('unterkunft', 'fahrgemeinschaft'), ('fahrgemeinschaft', 'unterkunft'), ('qm', 'verwaltung')
  ) as v(profil, vertretung);
$$;
revoke all on function public.zwilling_vertretung_vorschlag() from public, anon;
grant execute on function public.zwilling_vertretung_vorschlag() to authenticated, service_role;

create or replace function public.zwilling_vertretung_vorschlag_anwenden()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  r record;
  v_alt text;
  v_hatte boolean;
  n int := 0;
  geschrieben jsonb := '[]'::jsonb;
begin
  if not public.fix_vertretung_1217_an() then
    return jsonb_build_object('angewendet', false, 'grund', 'Schlüssel fix:vertretung_vorschlag_1217 aus', 'geschrieben', 0);
  end if;
  for r in select v.profil, v.vertretung from public.zwilling_vertretung_vorschlag() v
            where v.profil = any (public.zwilling_buero_profile()) and v.vertretung = any (public.zwilling_buero_profile())
            order by v.profil loop
    select true, z.vertretung into v_hatte, v_alt from public.zwilling_vertretung z where z.profil = r.profil;
    if coalesce(v_hatte, false) and v_alt is not null then continue; end if;   -- réglée par la Leitung : jamais remplacée
    insert into public.zwilling_vertretung (profil, vertretung, geaendert_am, geaendert_von)
    values (r.profil, r.vertretung, now(), null)
    on conflict (profil) do update set vertretung = excluded.vertretung, geaendert_am = excluded.geaendert_am, geaendert_von = null
      where public.zwilling_vertretung.vertretung is null;
    insert into public.zwilling_katalog_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
    values ('vertretung', r.profil, jsonb_build_object('vertretung', v_alt), jsonb_build_object('vertretung', r.vertretung),
            'Vorschlag übernommen (Audit 2, B1)', null, 'vorschlag_1217');
    n := n + 1;
    geschrieben := geschrieben || jsonb_build_object('profil', r.profil, 'vertretung', r.vertretung);
    v_hatte := null; v_alt := null;
  end loop;
  return jsonb_build_object('angewendet', true, 'geschrieben', n, 'zeilen', geschrieben);
end;
$$;
revoke all on function public.zwilling_vertretung_vorschlag_anwenden() from public, anon, authenticated;
grant execute on function public.zwilling_vertretung_vorschlag_anwenden() to service_role;

create or replace function public.zwilling_einzeltraeger_lesen()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'profil', b, 'konten', cardinality(public.zwilling_profil_konten(b)),
           'vertretung', (select z.vertretung from public.zwilling_vertretung z where z.profil = b),
           'zweiter_relais_vorschlag', v.vertretung,
           'zweiter_relais_konten', case when v.vertretung is null then null else cardinality(public.zwilling_profil_konten(v.vertretung)) end)
           order by o), '[]'::jsonb)
    from unnest(public.zwilling_buero_profile()) with ordinality u(b, o)
    left join public.zwilling_vertretung_vorschlag() v on v.profil = b
   where cardinality(public.zwilling_profil_konten(b)) <= 1;
$$;
revoke all on function public.zwilling_einzeltraeger_lesen() from public, anon, authenticated;
grant execute on function public.zwilling_einzeltraeger_lesen() to service_role;
