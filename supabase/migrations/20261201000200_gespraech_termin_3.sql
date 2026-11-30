-- =============================================================================
-- M9 (01.12.2026) · C24-3 — GESPRÄCHSTERMIN : LE DÉCIDEUR APPREND LA CONFIRMATION ; AU PLUS 5 DÉPLACEMENTS (interrupteur AUS).
-- =============================================================================
-- CONSTAT (après 20261130235100, C24-2) :
--  · quand le MA confirme son Termin (gespraech_termin_bestaetigen), personne n'en est averti : le décideur qui l'a
--    posé doit rouvrir la liste pour le voir ;
--  · un Termin peut être déplacé sans limite, et chaque déplacement fait sonner le MA (« verschoben auf … »).
--
-- CE QUE POSE CETTE MIGRATION :
--  ① trois fonctions NEUVES, internes (aucun rôle client ne les exécute), chacune inerte sous AUS :
--    · gespraech_termin_3_grenze(p_version) : sous AN, refuse (54000 « Termin zu oft verschoben — bitte absagen »)
--      un 6e déplacement (version courante ≥ 6 = déjà 5 déplacements). LA VALEUR 5 EST UNE PROPOSITION de M9 :
--      décision de la propriétaire dans la fiche ; elle se change ici seulement (constante v_max) ;
--    · gespraech_termin_3_bestaetigt_glocke(p_id, p_von, p_ma, p_version, p_beginn) : sous AN, UNE cloche « info » au
--      décideur qui a posé le Termin (colonne von), s'il est encore actif et n'est pas le MA :
--      « Gesprächstermin bestätigt (JJ.MM.AAAA HH:MM) » (Berlin), quelle_id gespraech-termin:<id>:v<version>:bestaetigt,
--      ziel antr, absender le MA ; ses cloches ouvertes plus anciennes de ce Termin sont retirées ; AUCUN texte —
--      jamais le Thema ;
--    · gespraech_termin_3_entscheider_zurueck(p_von, p_id) : sous AN, retire (zurueckgezogen_am, jamais DELETE) les
--      cloches ouvertes de ce Termin chez le décideur (l'accusé d'une version déplacée ou annulée ne vaut plus).
--  ② create or replace de trois portes de 20261130235100 — MÊME signature, MÊME corps à UNE ligne ajoutée près
--     (le banc fait le diff des corps), mêmes droits (create or replace les garde ; aucun grant ni revoke rejoué) :
--    · gespraech_termin_verschieben : + la grenze juste avant l'écriture ; + entscheider_zurueck après le retrait des
--      cloches du MA (2 lignes) ;
--    · gespraech_termin_absagen : + entscheider_zurueck (1 ligne) ;
--    · gespraech_termin_bestaetigen : + bestaetigt_glocke après l'écriture de l'accusé (1 ligne) ; le rejeu (accusé
--      déjà posé) ne sonne pas une seconde fois.
-- L'INTERRUPTEUR : app_config.read_from["antraege:gespraech_termin_3_1201"] = "an" (seule valeur qui allume).
--   AUS (défaut, clé absente) : les trois fonctions neuves ne lisent ni n'écrivent rien d'autre que la clé ;
--   les portes font exactement ce qu'elles faisaient (mêmes valeurs rendues, mêmes refus, mêmes cloches).
--   Elle n'a d'effet que si antraege:gespraech_termin_2_1201 et antraege:gespraech_termin_ma_1130 sont AN (la garde
--   des portes, inchangée, refuse sinon).
-- CE QU'ELLE NE FAIT PAS : gespraech_termin_2_garde, _antrag, _glocken_zurueck, _ma_anlegen(_gewaehlt), les lectures,
--  notification_upsert : inchangés ; aucune colonne, aucune table ; aucun DELETE, DROP ou TRUNCATE ; aucun droit sur
--  un objet existant. PAIE / ISTZEIT : aucun lien.
-- DROITS : ① SECURITY DEFINER, search_path '' ; revoke public, anon, authenticated, service_role.
-- Rejouable : create or replace.
-- ROLLBACK : supabase/rollback/20261201000200_gespraech_termin_3_inverse.sql (JAMAIS JOUÉ D'OFFICE).
-- Fiche : docs/schalter/antraege-gespraech-termin-3-1201.md
-- Banc : src/__tests__/l5/gespraech-termin-3-pglite.test.js
-- =============================================================================

-- ------------------------------------------------------------
-- ① LES TROIS FONCTIONS NEUVES
-- ------------------------------------------------------------
create or replace function public.gespraech_termin_3_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'antraege:gespraech_termin_3_1201' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke execute on function public.gespraech_termin_3_an() from public, anon, authenticated, service_role;

create or replace function public.gespraech_termin_3_grenze(p_version int)
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_max int := 5;   -- PROPOSITION M9 : au plus 5 déplacements par Termin (décision de la propriétaire, fiche)
begin
  if public.gespraech_termin_3_an() and coalesce(p_version, 1) - 1 >= v_max then
    raise exception 'Termin zu oft verschoben — bitte absagen' using errcode = '54000';
  end if;
end;
$$;
revoke execute on function public.gespraech_termin_3_grenze(int) from public, anon, authenticated, service_role;

create or replace function public.gespraech_termin_3_entscheider_zurueck(p_von uuid, p_id text)
returns int
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if not public.gespraech_termin_3_an() or p_von is null then
    return 0;
  end if;
  return public.gespraech_termin_2_glocken_zurueck(p_von, p_id, null);
end;
$$;
revoke execute on function public.gespraech_termin_3_entscheider_zurueck(uuid, text) from public, anon, authenticated, service_role;

create or replace function public.gespraech_termin_3_bestaetigt_glocke(p_id text, p_von uuid, p_ma uuid, p_version int, p_beginn timestamptz)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_q      text := 'gespraech-termin:' || p_id || ':v' || p_version || ':bestaetigt';
  v_intern text := coalesce(current_setting('josan.intern', true), '');
begin
  if not public.gespraech_termin_3_an() or p_von is null or p_von = p_ma
     or not exists (select 1 from public.profiles p where p.id = p_von and coalesce(p.aktiv, false)) then
    return false;
  end if;
  perform public.gespraech_termin_2_glocken_zurueck(p_von, p_id, v_q);
  perform set_config('josan.intern', 'on', true);
  perform public.notification_upsert(p_von, 'gespraech_termin', 'info'::public.notification_prioritaet,
    'Gesprächstermin bestätigt (' || to_char(p_beginn at time zone 'Europe/Berlin', 'DD.MM.YYYY HH24:MI') || ')',
    null, '{"tab": "antr"}'::jsonb, v_q, p_ma, false);
  perform set_config('josan.intern', v_intern, true);
  return true;
end;
$$;
revoke execute on function public.gespraech_termin_3_bestaetigt_glocke(text, uuid, uuid, int, timestamptz) from public, anon, authenticated, service_role;

-- ------------------------------------------------------------
-- ② LES TROIS PORTES : MÊME CORPS, UNE LIGNE (DEUX POUR VERSCHIEBEN) EN PLUS
-- ------------------------------------------------------------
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
  perform public.gespraech_termin_3_grenze(t.version);   -- 20261201000200 : au plus 5 déplacements (inerte sous AUS)
  update public.gespraech_termine x set beginn = p_beginn, ende = p_ende, ort = o, version = x.version + 1, bestaetigt_am = null
   where x.id = t.id returning x.version into v_neu;
  v_q := 'gespraech-termin:' || t.id || ':v' || v_neu;
  perform public.gespraech_termin_2_glocken_zurueck(t.ma_profil, t.id, v_q);
  perform public.gespraech_termin_3_entscheider_zurueck(t.von, t.id);   -- 20261201000200 : l'accusé d'avant ne vaut plus (inerte sous AUS)
  perform set_config('josan.intern', 'on', true);
  perform public.notification_upsert(t.ma_profil, 'gespraech_termin', 'wichtig'::public.notification_prioritaet,
    'Gesprächstermin verschoben auf ' || to_char(p_beginn at time zone 'Europe/Berlin', 'DD.MM.YYYY HH24:MI'),
    null, '{"tab": "antr"}'::jsonb, v_q, ich, false);
  perform set_config('josan.intern', v_intern, true);
  return v_neu;
end;
$$;
comment on function public.gespraech_termin_verschieben(text, int, timestamptz, timestamptz, text) is
  'M9 C24-2 (30.11.2026) : un décideur (règle c15_e21) déplace un Gesprächstermin ; version lue sinon PT409 ; une cloche « verschoben auf » (Berlin) par version, les précédentes retirées ; accusé du MA remis à zéro. Sous read_from["antraege:gespraech_termin_2_1201"] = "an". 20261201000200 : au plus 5 déplacements, l''accusé du décideur retiré, sous read_from["antraege:gespraech_termin_3_1201"] = "an".';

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
  perform public.gespraech_termin_3_entscheider_zurueck(t.von, t.id);   -- 20261201000200 : l'accusé ne vaut plus (inerte sous AUS)
  perform set_config('josan.intern', 'on', true);
  perform public.notification_upsert(t.ma_profil, 'gespraech_termin', 'wichtig'::public.notification_prioritaet,
    'Gesprächstermin abgesagt', null, '{"tab": "antr"}'::jsonb, v_q, ich, false);
  perform set_config('josan.intern', v_intern, true);
  return v_am;
end;
$$;
comment on function public.gespraech_termin_absagen(text) is
  'M9 C24-2 (30.11.2026) : un décideur (règle c15_e21) annule un Gesprächstermin : abgesagt_am posé, la ligne reste ; cloches ouvertes retirées, une cloche « Gesprächstermin abgesagt ». Idempotent. Sous read_from["antraege:gespraech_termin_2_1201"] = "an". 20261201000200 : l''accusé du décideur retiré, sous read_from["antraege:gespraech_termin_3_1201"] = "an".';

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
  perform public.gespraech_termin_3_bestaetigt_glocke(t.id, t.von, t.ma_profil, t.version, t.beginn);   -- 20261201000200 : une cloche au décideur (inerte sous AUS)
  return v_am;
end;
$$;
comment on function public.gespraech_termin_bestaetigen(text, int) is
  'M9 C24-2 (30.11.2026) : le MA de la ligne (auth.uid() = ma_profil) confirme la version courante de son Gesprächstermin, une fois par version ; version périmée PT409. Sous read_from["antraege:gespraech_termin_2_1201"] = "an". 20261201000200 : une cloche info au décideur qui a posé le Termin, sous read_from["antraege:gespraech_termin_3_1201"] = "an".';
-- droits des trois portes : create or replace garde ceux de 20261130235100 (revoke public, anon ; grant authenticated, service_role).
