-- =============================================================================
-- AUDIT L6 (30.11.2026) · C26 — LE VERBANDBUCH A UNE SUITE : « BEARBEITET » ET LA
-- BG-UNFALLANZEIGE, DERRIÈRE read_from["arbeitsunfall:bearbeitung_1130"] = "an" (AUS).
-- =============================================================================
-- CONSTAT (code ; prod en agrégats, 30.11 : ma:arbeitsunfall = an) :
--  · public.arbeitsunfaelle (20261113432240) n'a AUCUN état : gemeldet_am, archiviert_am. La
--    déclaration part vers dispo:verwaltung et dispo:einsatzleiter (arbeitsunfall/logic.js
--    #unfallGlocken), le Verbandbuch la montre, et le circuit s'arrête là : rien ne dit qu'elle a été
--    traitée, ni si l'Unfallanzeige à la BG (§ 193 SGB VII : obligatoire quand l'AU dépasse trois
--    jours, dans les trois jours) a été faite.
--
-- CE QUE POSE CETTE MIGRATION (rejouable ; aucune donnée existante changée ; aucun DELETE) :
--  ① quatre colonnes NULLABLES : bearbeitet_am, bearbeitet_von, bg_anzeige ('erstattet' |
--    'nicht_noetig'), bg_anzeige_am. Une ligne d'hier reste « offen » : rien n'est inventé.
--  ② arbeitsunfall_bearbeitung_an() : read_from["arbeitsunfall:bearbeitung_1130"] = "an".
--  ③ verbandbuch_bearbeiten(p_id, p_bg, p_bg_am) : ma:arbeitsunfall AN, ② AN, et le droit
--    lesen.verbandbuch (ceux qui tiennent le registre : Verwaltung, Lohn, GF, Administrator).
--    · marque la déclaration « bearbeitet » (la première fois : l'heure et le compte) ;
--    · p_bg = 'erstattet' : la date de l'Unfallanzeige (défaut : aujourd'hui, Berlin ; ni future,
--      ni avant le jour de l'accident) ; p_bg = 'nicht_noetig' : AU de trois jours ou moins ;
--      p_bg NULL : « bearbeitet » seul, la BG reste ce qu'elle était ;
--    · une déclaration archivée ou inconnue : 42501.
--    Le registre lui-même (Hergang, Körperteil…) n'est JAMAIS réécrit.
--  L'écran (Verbandbuch.jsx) montre l'état et les gestes seulement sous la même clé ; AUS : l'écran
--  d'aujourd'hui, octet pour octet. verbandbuch_lesen / arbeitsunfaelle_eigene rendent to_jsonb(a) :
--  les colonnes neuves y paraissent, nulles tant que personne n'a rien fait.
-- CE QU'ELLE NE FAIT PAS : pas de NK/QM automatique (décision à prendre, rapport L6) ; aucune cloche
--  neuve ; aucun droit nouveau ni retiré.
-- ROLLBACK : supabase/rollback/20261130160200_arbeitsunfall_bearbeitung_inverse.sql
-- Banc : src/__tests__/audit-l6/l6-arbeitsunfall-bearbeitung-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
-- Un monde sans le Verbandbuch (banc qui le pose lui-même après) : rien ici, et on le dit.
do $c$
begin
  if to_regclass('public.arbeitsunfaelle') is null then
    raise notice '20261130160200 : public.arbeitsunfaelle absente — colonnes non posées';
    return;
  end if;
  alter table public.arbeitsunfaelle add column if not exists bearbeitet_am timestamptz;
  alter table public.arbeitsunfaelle add column if not exists bearbeitet_von uuid;
  alter table public.arbeitsunfaelle add column if not exists bg_anzeige text;
  alter table public.arbeitsunfaelle add column if not exists bg_anzeige_am date;
  if not exists (select 1 from pg_constraint where conname = 'arbeitsunfaelle_bg_anzeige_wert'
                    and conrelid = 'public.arbeitsunfaelle'::regclass) then
    alter table public.arbeitsunfaelle add constraint arbeitsunfaelle_bg_anzeige_wert
      check (bg_anzeige is null or bg_anzeige in ('erstattet', 'nicht_noetig'));
  end if;
  comment on column public.arbeitsunfaelle.bg_anzeige is
    'Audit L6 (30.11.2026) : erstattet (Unfallanzeige an die BG, Datum in bg_anzeige_am) | nicht_noetig (AU höchstens drei Tage) | NULL (offen).';
end
$c$;

-- Les corps lisent le type ligne public.arbeitsunfaelle : jugés à l'appel, pas à la pose (comme pg_dump).
set check_function_bodies = off;

-- ② ---------------------------------------------------------------------------
create or replace function public.arbeitsunfall_bearbeitung_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'arbeitsunfall:bearbeitung_1130' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.arbeitsunfall_bearbeitung_an() is
  'Audit L6 : read_from["arbeitsunfall:bearbeitung_1130"] = "an". Absent = AUS : verbandbuch_bearbeiten lehnt ab.';
revoke all on function public.arbeitsunfall_bearbeitung_an() from public, anon;
grant execute on function public.arbeitsunfall_bearbeitung_an() to authenticated, service_role;

-- ③ ---------------------------------------------------------------------------
create or replace function public.verbandbuch_bearbeiten(p_id uuid, p_bg text default null, p_bg_am date default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich     uuid := auth.uid();
  alt     public.arbeitsunfaelle;
  neu     public.arbeitsunfaelle;
  v_bg    text := nullif(btrim(coalesce(p_bg, '')), '');
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
  v_am    date;
begin
  if not public.arbeitsunfall_an() or not public.arbeitsunfall_bearbeitung_an() then
    raise exception 'Bearbeitung des Verbandbuchs ist ausgeschaltet' using errcode = '42501';
  end if;
  if ich is null or not public.hat_recht_fuer(ich, 'lesen.verbandbuch') then
    raise exception 'Keine Berechtigung — das Verbandbuch führen nur Verwaltung und Lohn' using errcode = '42501';
  end if;
  if v_bg is not null and v_bg not in ('erstattet', 'nicht_noetig') then
    raise exception 'Eingabe ungültig — BG-Unfallanzeige: erstattet oder nicht nötig' using errcode = '22023';
  end if;
  select * into alt from public.arbeitsunfaelle a where a.id = p_id and a.archiviert_am is null for update;
  if not found then raise exception 'Diese Unfallmeldung gibt es nicht' using errcode = '42501'; end if;
  if v_bg = 'erstattet' then
    v_am := coalesce(p_bg_am, v_heute);
    if v_am > v_heute then raise exception 'Die Unfallanzeige kann nicht in der Zukunft liegen' using errcode = '22023'; end if;
    if v_am < (alt.unfall_am at time zone 'Europe/Berlin')::date then
      raise exception 'Die Unfallanzeige kann nicht vor dem Unfall liegen' using errcode = '22023';
    end if;
  end if;
  update public.arbeitsunfaelle a
     set bearbeitet_am  = coalesce(a.bearbeitet_am, now()),
         bearbeitet_von = coalesce(a.bearbeitet_von, ich),
         bg_anzeige     = coalesce(v_bg, a.bg_anzeige),
         bg_anzeige_am  = case when v_bg = 'erstattet' then v_am
                               when v_bg = 'nicht_noetig' then null
                               else a.bg_anzeige_am end
   where a.id = alt.id
  returning * into neu;
  return to_jsonb(neu);
end;
$$;
comment on function public.verbandbuch_bearbeiten(uuid, text, date) is
  'Audit L6 (30.11.2026) : eine Unfallmeldung als bearbeitet markieren, BG-Unfallanzeige erstattet (Datum) oder nicht nötig. lesen.verbandbuch ; unter arbeitsunfall:bearbeitung_1130.';
revoke execute on function public.verbandbuch_bearbeiten(uuid, text, date) from public, anon;
grant execute on function public.verbandbuch_bearbeiten(uuid, text, date) to authenticated, service_role;

reset check_function_bodies;
