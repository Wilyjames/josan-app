-- =============================================================================
-- B-07 · K1E-03 · C15 · TÜR E21-SERVER (Befund 38-9) — DER SERVER PRÜFT DIE
-- SONDERRECHTE FÜR „ANTRAG ENTSCHEIDEN" UND „WOCHE ABRECHNEN".
-- Schalter `e21`, Standard AUS.
-- =============================================================================
-- Entscheid: docs/INHABER-ENTSCHEIDE/K1-ENTSCHEIDE-2026-10-31.md, K1E-03 (b)
-- („E21: Serverprüfung für Anträge und ‚Woche abrechnen'"). Die Kennzeichnung
-- „ohne Serverprüfung" im Rechte-Editor ist schon gebaut (feat/c15-direkt).
-- Befund 38-9: sonder.antrag_krank/_urlaub/_sonstige, sonder.antrag_tausch und
-- sonder.woche_abrechnen stehen in SQL nur als Saat ; ein Entzug im
-- Rechte-Editor versteckt nur den Knopf. Für Anträge prüft der Server nur
-- antraege.vorschuss_entscheiden (trg_17_app_state_vorschuss, nur
-- state:sonstige_antraege).
--
-- WO: ein eigener Trigger trg_17_c15_e21_entscheiden (BEFORE INSERT OR UPDATE
-- OR DELETE auf app_state). app_state_schreibbar und alle bestehenden Trigger
-- bleiben unberührt.
-- WER: nur Dispo-Sitzungen (app_state_drole() in app_state_dispo_profil, wie
-- E18). service_role, Mitarbeiter (trg_15) und Sitzungen ohne Profil: der
-- Trigger schweigt.
-- SCHALTER AUS (Standard): der Trigger kehrt als erstes zurück — jede
-- Schreibung wie heute.
-- SCHALTER EIN, NUR ENTZUG (die Tür wirft oder schweigt, sie gibt nichts):
--   · state:antraege (auch demo:) — ein Antrag, der SCHON in der Liste steht
--     (gleiche id), dessen status IN genehmigt|abgelehnt wechselt oder daraus
--     in etwas anderes als entfallen|abgezogen, braucht das Recht seines Typs,
--     genau die Zuordnung des Clients (src/modules/antraege/logic.js
--     ENTSCHEID_RECHT, kannBearbeiten):
--       urlaub → sonder.antrag_urlaub · krank → sonder.antrag_krank ·
--       tausch → sonder.antrag_tausch · vorschuss → antraege.vorschuss_entscheiden ·
--       gespraech, sonstige und jeder unbekannte Typ → sonder.antrag_sonstige.
--   · state:abschluss (auch demo:) — ändert sich bei einer Woche das Feld
--     abgerechnet (fehlt = false ; auch Löschen), braucht es
--     sonder.woche_abrechnen (App.jsx WOCHEN-ABSCHLUSS, „Woche als abgerechnet
--     markieren" / „zurücksetzen").
-- NICHT GETROFFEN (ENTSCHIEDEN, nichts entfernt): ein NEUER Eintrag, der schon
-- entschieden ankommt — das ist ein anderer Weg (Zeiterfassung
-- „Abwesenheit eintragen", zeitbefund/repository.js abwesenheitEintragen,
-- quelle buero ; telefonische Erfassung n°103) mit eigenen Rechten. Ebenso
-- nicht: die Tabellen des Backends `tables` (wochen_abschluesse,
-- sonstige_antraege ; Prod liest read_from = kv).
--
-- VOR DEM UMLEGEN: wer heute ohne das Typ-Recht einen Antrag entscheidet oder
-- ohne sonder.woche_abrechnen eine Woche abrechnet (per REST, der Knopf ist
-- schon weg), verliert diesen Weg — das ist der Entzug, den K1E-03 hinter den
-- Schalter legt. Kein Rollenname: alle Rechte bleiben im Rechte-Editor
-- einstellbar.
--
-- Rejouable : create if not exists, on conflict do nothing, create or
-- replace, drop trigger if exists (eigener Name).
-- Banc : src/__tests__/rechte/c15/c15-e21-server-entscheiden-pglite.test.js.
--
-- ROLLBACK :
--   update public.app_state_c15_schalter set scharf = false where tuer = 'e21';
--   drop trigger if exists trg_17_c15_e21_entscheiden on public.app_state;
--   drop function if exists public.c15_e21_garde();
-- =============================================================================

-- ─────────────────────────────────────────────────────────────────────────────
--  C15 · DIE SCHALTERTAFEL (gleich in jeder C15-Tür-Migration, rejouierbar).
--  Eine Zeile je Tür, Standard AUS. Keine Zeile heißt AUS. Umlegen nur der
--  Inhaber oder die Deploy-Sitzung mit seiner Bestätigung (K1E-03), per SQL :
--    update public.app_state_c15_schalter set scharf = true where tuer = '<tür>';
--  Wie app_state_c12_schalter : kein Client liest oder schreibt die Tafel.
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.app_state_c15_schalter (
  tuer   text primary key check (tuer ~ '^e[0-9]{2}(_[0-9]{2})?$'),
  scharf boolean not null default false,
  notiz  text
);
alter table public.app_state_c15_schalter enable row level security;
revoke all on public.app_state_c15_schalter from public, anon, authenticated;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('app_state_c15_schalter', 'system',
   'B-07 K1E-03 C15 (31.10.2026) : die Scharf-Schalter der neun Server-Tueren, eine Zeile je Tuer, Standard AUS. '
   'Ein Systemzustand wie app_state_c12_schalter, nie von einer Werksreset geloescht : entschaerfen ist eine Geste, keine Reinigung.',
   null)
on conflict (tabelle) do nothing;

create or replace function public.c15_tuer_zu(p_tuer text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select s.scharf from public.app_state_c15_schalter s where s.tuer = p_tuer), false);
$$;
revoke all on function public.c15_tuer_zu(text) from public, anon;
grant execute on function public.c15_tuer_zu(text) to authenticated, service_role;

insert into public.app_state_c15_schalter (tuer, scharf, notiz) values
  ('e21', false, 'C15 E21-Server (38-9) : state:antraege - einen bestehenden Antrag entscheiden (genehmigt/abgelehnt, auch zuruecknehmen) nur mit dem Recht seines Typs (sonder.antrag_urlaub/_krank/_tausch/_sonstige, antraege.vorschuss_entscheiden) ; '
          'state:abschluss - abgerechnet setzen oder zuruecksetzen nur mit sonder.woche_abrechnen. EIN entzieht diesen Weg jedem Dispo-Profil ohne das Recht ; MA und service unveraendert ; neue, schon entschiedene Eintraege unveraendert ; nur Entzug, kein Zugewinn. Standard AUS.')
on conflict (tuer) do nothing;

-- Das Recht, das einen Antrag dieses Typs entscheidet (wörtlich ENTSCHEID_RECHT).
create or replace function public.c15_e21_typ_recht(p_typ text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select case coalesce(p_typ, '')
           when 'urlaub'    then 'sonder.antrag_urlaub'
           when 'krank'     then 'sonder.antrag_krank'
           when 'tausch'    then 'sonder.antrag_tausch'
           when 'vorschuss' then 'antraege.vorschuss_entscheiden'
           else 'sonder.antrag_sonstige' end;
$$;
revoke all on function public.c15_e21_typ_recht(text) from public, anon, authenticated;

create or replace function public.c15_e21_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_key    text := coalesce(new.key, old.key);
  v_gk     text := public.app_state_grundschluessel(coalesce(new.key, old.key));
  v_drole  text;
  v_vorher text;
  v_alt    jsonb;
  v_neu    jsonb;
  e        jsonb;
  a        jsonb;
  v_vor    text;
  v_nach   text;
  v_tag    text;
  v_entsch constant text[] := array['genehmigt', 'abgelehnt'];
begin
  if not public.c15_tuer_zu('e21') then
    return coalesce(new, old);             -- Schalter AUS : der Trigger schweigt
  end if;
  if v_gk is null or v_gk not in ('state:antraege', 'state:abschluss') then
    return coalesce(new, old);
  end if;
  v_drole := public.app_state_drole();
  if v_drole is null or not exists (select 1 from public.app_state_dispo_profil d where d.drole = v_drole) then
    return coalesce(new, old);             -- keine Dispo-Sitzung : hier nicht zu urteilen
  end if;
  -- Der Stand VOR der Schreibung (ein Upsert feuert zuerst BEFORE INSERT).
  v_vorher := case when tg_op = 'INSERT' then (select s.value from public.app_state s where s.key = new.key)
                   else old.value end;
  begin v_alt := v_vorher::jsonb; exception when others then v_alt := null; end;
  begin v_neu := case when tg_op <> 'DELETE' then new.value::jsonb end; exception when others then v_neu := null; end;

  if v_gk = 'state:abschluss' then
    for v_tag in
      select k from jsonb_object_keys(case when jsonb_typeof(v_alt) = 'object' then v_alt else '{}'::jsonb end) k
      union
      select k from jsonb_object_keys(case when jsonb_typeof(v_neu) = 'object' then v_neu else '{}'::jsonb end) k
    loop
      if coalesce((v_alt -> v_tag ->> 'abgerechnet') = 'true', false)
         is distinct from coalesce((v_neu -> v_tag ->> 'abgerechnet') = 'true', false)
         and not public.authorize('sonder.woche_abrechnen') then
        raise exception 'C15 E21 : eine Woche abrechnen oder zuruecksetzen nur mit sonder.woche_abrechnen (%, %).', v_key, v_tag
          using errcode = '42501';
      end if;
    end loop;
    return coalesce(new, old);
  end if;

  -- state:antraege : nur ein Antrag, der schon in der Liste steht.
  if jsonb_typeof(v_alt) <> 'array' or jsonb_typeof(v_neu) <> 'array' then
    return coalesce(new, old);
  end if;
  for e in select x from jsonb_array_elements(v_neu) x loop
    if jsonb_typeof(e) <> 'object' or (e ->> 'id') is null then continue; end if;
    select y into a from jsonb_array_elements(v_alt) y
     where jsonb_typeof(y) = 'object' and y ->> 'id' = e ->> 'id' limit 1;
    if a is null then continue; end if;    -- neu : nicht hier zu urteilen
    v_vor := a ->> 'status';
    v_nach := e ->> 'status';
    if v_vor is not distinct from v_nach then continue; end if;
    if (v_nach = any (v_entsch)
        or (v_vor = any (v_entsch) and coalesce(v_nach, '') not in ('entfallen', 'abgezogen')))
       and not public.authorize(public.c15_e21_typ_recht(coalesce(e ->> 'typ', a ->> 'typ'))) then
      raise exception 'C15 E21 : diesen Antrag (%) entscheidet nur, wer % hat.', coalesce(e ->> 'typ', a ->> 'typ', '?'),
        public.c15_e21_typ_recht(coalesce(e ->> 'typ', a ->> 'typ'))
        using errcode = '42501';
    end if;
  end loop;
  return coalesce(new, old);
end;
$$;
revoke all on function public.c15_e21_garde() from public, anon, authenticated;

drop trigger if exists trg_17_c15_e21_entscheiden on public.app_state;
create trigger trg_17_c15_e21_entscheiden
  before insert or update or delete on public.app_state
  for each row execute function public.c15_e21_garde();
