-- =============================================================================
-- M9 (30.11.2026, clé du 01.12) · C41 suite — STORNO D'UNE REMISE DE PSA SAISIE PAR ERREUR (interrupteur AUS).
-- =============================================================================
-- CONSTAT : une remise enregistrée par erreur (mauvais Mitarbeiter, mauvais article, double saisie) ne se
--  retire pas : psa_ausgaben n'a aucune porte d'écriture hormis anlegen/unterschreiben, et le tick J+7 sonne
--  chez le Mitarbeiter pour une PSA qu'il n'a jamais reçue ; l'écran « Meine Unterschriften » lui demande de
--  signer ce qu'il n'a pas.
--
-- CE QUE POSE CETTE MIGRATION :
--  ① trois colonnes neuves sur public.psa_ausgaben (add column if not exists) : storniert_am, storniert_von,
--     storno_grund ; la LIGNE RESTE (aucun DELETE) ; une contrainte : un storno a toujours son motif (3–200).
--  ② public.psa_ausgabe_stornieren(p_id, p_grund) — le BUREAU (psa.write) annule une remise :
--     · interrupteur read_from["psa:ausgabe_storno_bestand_1201"] = "an", sinon 55000 « PSA-Storno ist ausgeschaltet » ;
--     · motif Pflicht, 3 à 200 caractères (22023) ;
--     · une remise déjà SIGNÉE ne se storniert pas (23514) : la PSA est chez le Mitarbeiter, c'est une
--       Rückgabe, pas un Storno ;
--     · idempotent : une remise déjà stornée rend sa ligne (neu = false), le premier motif reste ;
--     · rend {id, storniert_am, neu, artikel_ref, menge} : l'écran rend le stock UNE fois (KV state:verwaltung,
--       écrit par le client seul — cette migration n'écrit jamais state:verwaltung).
--  ③ un verrou (trigger BEFORE UPDATE) : une remise stornée ne se signe plus (55000), même par une fenêtre
--     restée ouverte chez le Mitarbeiter. psa_ausgabe_unterschreiben n'est pas redéfinie.
--  ④ create or replace public.psa_ausgabe_erinnern_ticken(timestamptz) — MÊME signature, MÊME corps à DEUX
--     lignes près (le banc fait le diff des corps) :
--       · la boucle ignore les remises stornées (and a.storniert_am is null) ;
--       · le retrait des cloches retire aussi celle d'une remise stornée (zurueckgezogen_am, jamais de DELETE).
--     Sans storno (interrupteur AUS : aucune ligne n'a storniert_am), le tick fait exactement ce qu'il faisait.
-- L'INTERRUPTEUR : app_config.read_from["psa:ausgabe_storno_bestand_1201"] = "an" (seule valeur qui allume).
--   AUS (défaut, clé absente) : ② refuse (55000) ; ③ et ④ sont inertes (aucune ligne stornée) ; l'écran rend
--   exactement l'écran d'aujourd'hui (le client lit la même clé ; la sortie de stock aussi).
-- CE QU'ELLE NE FAIT PAS : aucun droit sur un objet existant ; psa_ausgabe_anlegen / _unterschreiben,
--  notification_upsert, glocke_empfaenger inchangées ; aucun DELETE, DROP ou TRUNCATE de données ; rien de la
--  paie ni des Kosten (une PSA coûte à la LIVRAISON, pas à la remise).
-- DROITS : ② SECURITY DEFINER, search_path '' ; revoke public, anon ; grant authenticated (juge psa.write lui-même).
--  ③ fonction de trigger : SECURITY INVOKER, search_path '' ; revoke public, anon, authenticated.
--  ④ inchangés : create or replace garde les droits du C41, aucun grant ni revoke n'est rejoué sur lui.
-- Rejouable : add column if not exists, contrainte posée si absente, create or replace, drop trigger if exists.
-- ROLLBACK : supabase/rollback/20261130235200_psa_ausgabe_storno_inverse.sql (JAMAIS JOUÉ D'OFFICE).
-- Fiche : docs/schalter/psa-ausgabe-storno-bestand-1201.md
-- Banc : src/modules/verwaltung/__tests__/psa-ausgabe-storno-pglite.test.js
-- =============================================================================

-- ------------------------------------------------------------
-- ① LES COLONNES
-- ------------------------------------------------------------
alter table public.psa_ausgaben add column if not exists storniert_am timestamptz;
alter table public.psa_ausgaben add column if not exists storniert_von uuid references public.profiles (id) on delete set null;
alter table public.psa_ausgaben add column if not exists storno_grund text;

do $do$
begin
  if not exists (select 1 from pg_catalog.pg_constraint c
                  where c.conrelid = 'public.psa_ausgaben'::regclass and c.conname = 'psa_ausgabe_storno') then
    alter table public.psa_ausgaben add constraint psa_ausgabe_storno check (
      (storniert_am is null and storno_grund is null)
      or (storniert_am is not null and storno_grund is not null and char_length(btrim(storno_grund)) between 3 and 200));
  end if;
end
$do$;
comment on column public.psa_ausgaben.storniert_am is
  '20261130235200 : remise annulée (saisie par erreur) ; la ligne reste. Posée seulement par psa_ausgabe_stornieren.';

-- ------------------------------------------------------------
-- ② LE BUREAU ANNULE UNE REMISE NON SIGNÉE
-- ------------------------------------------------------------
create or replace function public.psa_ausgabe_stornieren(p_id uuid, p_grund text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_g   text := btrim(coalesce(p_grund, ''));
  r     public.psa_ausgaben%rowtype;
begin
  if not coalesce((select c.value ->> 'psa:ausgabe_storno_bestand_1201' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception using errcode = '55000', message = 'PSA-Storno ist ausgeschaltet';
  end if;
  if v_uid is null or not public.authorize('psa.write') then
    raise exception using errcode = '42501', message = 'PSA-Storno: keine Berechtigung';
  end if;
  if char_length(v_g) < 3 or char_length(v_g) > 200 then
    raise exception using errcode = '22023', message = 'PSA-Storno: Grund ist Pflicht (3 bis 200 Zeichen)';
  end if;
  select * into r from public.psa_ausgaben a where a.id = p_id for update;
  if not found then
    raise exception using errcode = 'P0002', message = 'PSA-Storno: Ausgabe nicht gefunden';
  end if;
  if r.storniert_am is not null then   -- idempotent : le premier storno reste, son motif aussi
    return jsonb_build_object('id', r.id, 'storniert_am', r.storniert_am, 'neu', false,
      'artikel_ref', r.artikel_ref, 'menge', r.menge);
  end if;
  if r.unterschrieben_am is not null then
    raise exception using errcode = '23514',
      message = 'PSA-Storno: schon unterschrieben — die PSA ist beim Mitarbeiter, das ist eine Rückgabe, kein Storno';
  end if;
  update public.psa_ausgaben a
     set storniert_am = now(), storniert_von = v_uid, storno_grund = v_g
   where a.id = p_id
  returning * into r;
  return jsonb_build_object('id', r.id, 'storniert_am', r.storniert_am, 'neu', true,
    'artikel_ref', r.artikel_ref, 'menge', r.menge);
end $$;
comment on function public.psa_ausgabe_stornieren(uuid, text) is
  '20261130235200 : le bureau (psa.write) annule une remise de PSA non signée, motif Pflicht ; la ligne reste. Sous read_from["psa:ausgabe_storno_bestand_1201"] = "an".';
revoke execute on function public.psa_ausgabe_stornieren(uuid, text) from public, anon;
grant execute on function public.psa_ausgabe_stornieren(uuid, text) to authenticated;   -- juge psa.write lui-même

-- ------------------------------------------------------------
-- ③ UNE REMISE STORNÉE NE SE SIGNE PLUS
-- ------------------------------------------------------------
create or replace function public.psa_ausgaben_storniert_sperre()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.storniert_am is not null and new.unterschrieben_am is not null and old.unterschrieben_am is null then
    raise exception using errcode = '55000', message = 'PSA-Ausgabe: storniert — nicht mehr zu unterschreiben';
  end if;
  return new;
end $$;
revoke execute on function public.psa_ausgaben_storniert_sperre() from public, anon, authenticated;
drop trigger if exists trg_10_storniert_sperre on public.psa_ausgaben;
create trigger trg_10_storniert_sperre before update on public.psa_ausgaben
  for each row execute function public.psa_ausgaben_storniert_sperre();

-- ------------------------------------------------------------
-- ④ LE TICK : MÊME CORPS, LES REMISES STORNÉES EN MOINS
-- ------------------------------------------------------------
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
       and a.storniert_am is null   -- 20261130235200 : une remise stornée ne sonne plus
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
                  where n.quelle_id = 'psa-ausgabe:' || a.id::text || ':7' and (a.unterschrieben_am is not null or a.storniert_am is not null));   -- 20261130235200 : stornée aussi
  get diagnostics v_weg = row_count;
  perform set_config('josan.intern', v_alt, true);
  return jsonb_build_object('lauf', 'gelaufen', 'faellig', v_faellig, 'gesetzt', v_gesetzt,
    'ohne_empfaenger', v_ohne, 'zurueckgezogen', v_weg);
end $$;
comment on function public.psa_ausgabe_erinnern_ticken(timestamptz) is
  'C41 (30.11.2026) : une remise de PSA non signée depuis 7 jours (Berlin) sonne UNE fois chez le Mitarbeiter (notification_upsert, id psa-ausgabe:<id>:7) ; signée, sa cloche se retire. Sous read_from["psa:ausgabe_signatur_1130"] = "an". Job pg_cron psa-ausgabe-erinnern (20261130170210). 20261130235200 : une remise stornée ne sonne plus, sa cloche ouverte se retire.';
-- droits : create or replace garde ceux du C41 (revoke public, anon, authenticated ; grant service_role) — rien n'est redit ici.
