-- =============================================================================
-- INVERSE de 20261201000200_gespraech_termin_3.sql — M9, 01.12.2026 (interrupteur antraege:gespraech_termin_3_1201)
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision, après la pose.
-- Ce qu'il fait, et RIEN D'AUTRE :
--  ① REFUSE (55000) tant que l'interrupteur est à "an" : on coupe d'abord la clé (sg-m8), puis on rejoue l'inverse.
--    La migration n'a posé AUCUNE donnée propre (les cloches posées ou retirées restent telles quelles : une cloche
--    n'est jamais effacée ni ressuscitée d'office). Ce refus vient AVANT tout le reste.
--  ② rend à gespraech_termin_verschieben, _absagen et _bestaetigen leurs corps et commentaires de 20261130235100, à
--    l'octet près (seulement si elles existent encore : l'inverse de 20261130235100 a pu passer) ; droits inchangés ;
--  ③ retire les quatre fonctions NEUVES (après ②, plus personne ne les appelle).
-- Jouer celui-ci AVANT l'inverse de 20261130235100. Rejouable.
-- =============================================================================
do $$
begin
  if coalesce((select c.value ->> 'antraege:gespraech_termin_3_1201' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'antraege:gespraech_termin_3_1201 est encore à an : couper la clé d''abord, inverse refusé' using errcode = '55000';
  end if;
end;
$$;

do $inv$
begin
  if to_regprocedure('public.gespraech_termin_verschieben(text, int, timestamptz, timestamptz, text)') is not null then
    execute $gt$
create or replace function public.gespraech_termin_verschieben(p_id text, p_version int, p_beginn timestamptz,
                                                               p_ende timestamptz default null, p_ort text default null)
returns int
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich      uuid := public.gespraech_termin_2_garde(true);
  o        text := nullif(btrim(regexp_replace(coalesce(p_ort, ''), '[[:space:]]+', ' ', 'g')), '');
  t        record;
  a        jsonb;
  v_neu    int;
  v_q      text;
  v_intern text := coalesce(current_setting('josan.intern', true), '');
begin
  select * into t from public.gespraech_termine x where x.id = p_id for update;
  if not found then raise exception 'Termin nicht gefunden' using errcode = 'P0002'; end if;
  if t.abgesagt_am is not null then raise exception 'Termin abgesagt' using errcode = '22023'; end if;
  if p_version is null then raise exception 'Version fehlt' using errcode = '22023'; end if;
  -- REJEU : le même déplacement, renvoyé après sa réussite → la version courante, rien n'est écrit
  if p_version = t.version - 1 and p_beginn = t.beginn and p_ende is not distinct from t.ende and o is not distinct from t.ort then
    return t.version;
  end if;
  if p_version <> t.version then
    raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
  end if;
  a := public.gespraech_termin_2_antrag(t.antrag_id);
  if a is null then raise exception 'Gespräch nicht gefunden' using errcode = 'P0002'; end if;
  if a -> 'status' is distinct from '"genehmigt"'::jsonb then raise exception 'Gespräch nicht genehmigt' using errcode = '22023'; end if;
  -- les bornes de la pose (gespraech_termin_ma_anlegen)
  if p_beginn is null or p_beginn < now() - interval '1 day' or p_beginn > now() + interval '365 days' then
    raise exception 'Termin-Zeit ungültig' using errcode = '22023';
  end if;
  if p_ende is not null and (p_ende <= p_beginn or p_ende > p_beginn + interval '12 hours') then
    raise exception 'Termin-Ende ungültig' using errcode = '22023';
  end if;
  if o is not null and (char_length(o) > 60 or o ~ '[[:cntrl:]]') then raise exception 'Ort zu lang' using errcode = '22023'; end if;
  -- rien ne change : rien n'est écrit (ni version, ni cloche)
  if p_beginn = t.beginn and p_ende is not distinct from t.ende and o is not distinct from t.ort then
    return t.version;
  end if;
  update public.gespraech_termine x set beginn = p_beginn, ende = p_ende, ort = o, version = x.version + 1, bestaetigt_am = null
   where x.id = t.id returning x.version into v_neu;
  v_q := 'gespraech-termin:' || t.id || ':v' || v_neu;
  perform public.gespraech_termin_2_glocken_zurueck(t.ma_profil, t.id, v_q);
  perform set_config('josan.intern', 'on', true);
  perform public.notification_upsert(t.ma_profil, 'gespraech_termin', 'wichtig'::public.notification_prioritaet,
    'Gesprächstermin verschoben auf ' || to_char(p_beginn at time zone 'Europe/Berlin', 'DD.MM.YYYY HH24:MI'),
    null, '{"tab": "antr"}'::jsonb, v_q, ich, false);
  perform set_config('josan.intern', v_intern, true);
  return v_neu;
end;
$$;
$gt$;
    execute $gt$
comment on function public.gespraech_termin_verschieben(text, int, timestamptz, timestamptz, text) is
  'M9 C24-2 (30.11.2026) : un décideur (règle c15_e21) déplace un Gesprächstermin ; version lue sinon PT409 ; une cloche « verschoben auf » (Berlin) par version, les précédentes retirées ; accusé du MA remis à zéro. Sous read_from["antraege:gespraech_termin_2_1201"] = "an".';
$gt$;
  end if;
  if to_regprocedure('public.gespraech_termin_absagen(text)') is not null then
    execute $gt$
create or replace function public.gespraech_termin_absagen(p_id text)
returns timestamptz
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich      uuid := public.gespraech_termin_2_garde(true);
  t        record;
  v_am     timestamptz;
  v_q      text;
  v_intern text := coalesce(current_setting('josan.intern', true), '');
begin
  select * into t from public.gespraech_termine x where x.id = p_id for update;
  if not found then raise exception 'Termin nicht gefunden' using errcode = 'P0002'; end if;
  if t.abgesagt_am is not null then return t.abgesagt_am; end if;   -- REJEU : rien n'est écrit
  update public.gespraech_termine x set abgesagt_am = now() where x.id = t.id returning x.abgesagt_am into v_am;
  v_q := 'gespraech-termin:' || t.id || ':abgesagt';
  perform public.gespraech_termin_2_glocken_zurueck(t.ma_profil, t.id, v_q);
  perform set_config('josan.intern', 'on', true);
  perform public.notification_upsert(t.ma_profil, 'gespraech_termin', 'wichtig'::public.notification_prioritaet,
    'Gesprächstermin abgesagt', null, '{"tab": "antr"}'::jsonb, v_q, ich, false);
  perform set_config('josan.intern', v_intern, true);
  return v_am;
end;
$$;
$gt$;
    execute $gt$
comment on function public.gespraech_termin_absagen(text) is
  'M9 C24-2 (30.11.2026) : un décideur (règle c15_e21) annule un Gesprächstermin : abgesagt_am posé, la ligne reste ; cloches ouvertes retirées, une cloche « Gesprächstermin abgesagt ». Idempotent. Sous read_from["antraege:gespraech_termin_2_1201"] = "an".';
$gt$;
  end if;
  if to_regprocedure('public.gespraech_termin_bestaetigen(text, int)') is not null then
    execute $gt$
create or replace function public.gespraech_termin_bestaetigen(p_id text, p_version int)
returns timestamptz
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich  uuid := public.gespraech_termin_2_garde(false);
  t    record;
  v_am timestamptz;
begin
  select * into t from public.gespraech_termine x where x.id = p_id for update;
  if not found or t.ma_profil <> ich then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if t.abgesagt_am is not null then raise exception 'Termin abgesagt' using errcode = '22023'; end if;
  if p_version is null or p_version <> t.version then
    raise exception 'Der Termin wurde geändert — bitte neu laden' using errcode = 'PT409';
  end if;
  if t.bestaetigt_am is not null then return t.bestaetigt_am; end if;   -- une fois par version
  update public.gespraech_termine x set bestaetigt_am = now() where x.id = t.id returning x.bestaetigt_am into v_am;
  return v_am;
end;
$$;
$gt$;
    execute $gt$
comment on function public.gespraech_termin_bestaetigen(text, int) is
  'M9 C24-2 (30.11.2026) : le MA de la ligne (auth.uid() = ma_profil) confirme la version courante de son Gesprächstermin, une fois par version ; version périmée PT409. Sous read_from["antraege:gespraech_termin_2_1201"] = "an".';
$gt$;
  end if;
end;
$inv$;

drop function if exists public.gespraech_termin_3_bestaetigt_glocke(text, uuid, uuid, int, timestamptz);
drop function if exists public.gespraech_termin_3_entscheider_zurueck(uuid, text);
drop function if exists public.gespraech_termin_3_grenze(int);
drop function if exists public.gespraech_termin_3_an();
