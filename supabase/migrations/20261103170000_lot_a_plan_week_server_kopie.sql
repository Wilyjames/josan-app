-- =============================================================================
-- LOT A « Planung tout en lignes » (03.11.2026) — plan:week:* : DIE KOPIE DER
-- WOCHE SCHREIBT DER SERVER, NICHT MEHR DER BROWSER (schreib_zeile.plan_week).
-- =============================================================================
-- BEFUND (Prod, nur lesend, 03.11. abends) : read_from.planung = tables ; die
--  Tür plan_woche_schreiben_zeile (20261031540300) ist eingespielt, aber
--  read_from["schreib_zeile.plan_week"] FEHLT. Folge : jede
--  plan_woche_schreiben (100 am 03.11.) zieht einen PATCH der GANZEN Woche
--  plan:week:<tag> nach (99 am 03.11., 29 nach 18:48 UTC) — kvKopie in
--  src/data/repositories/planung.js. Doppelte Schreibung KV + Tabelle : der
--  erste verbleibende Kollisionspunkt zweier Planer an zwei Kästen.
--  Parität heute (kvs_plan_paritaet) : 19 KV-Wochen, 11 in den Tabellen,
--  78 Kästen, abweichend 0, fehlt 0, ueberzaehlig 0.
--
-- GELESEN, bevor gewählt wurde :
--  · plan_woche_schreiben_zeile (INVOKER) ruft plan_woche_schreiben und
--    schreibt danach IN DERSELBEN TRANSAKTION, unter der Sperre der Woche, die
--    Kopie plan:week:<tag> = die Woche, die der Server rendert. Ohne Schalter
--    antwortet sie kv:'client' (der Browser kopiert wie heute).
--  · Der Client (planung.js, _d9PlanRpc / kvVomServerNehmen) ruft die Tür nur
--    bei planung = tables UND schreib_zeile.plan_week = ein ; bei kv:'server'
--    entfällt kvKopie. Das ist schon im Code — es fehlte nur der Schalter.
--  · EIN ALTER CLIENT (Bundle ohne D9, oder Karte noch nicht neu gelesen —
--    die Karte wird alle 5 min gelesen) schreibt weiter plan_woche_schreiben
--    und danach kvKopie : nach einer Kollision des Schlüssels liest er neu und
--    schreibt SEINE gerenderte Woche — die kann ÄLTER sein als die Kopie, die
--    der Server inzwischen für einen neuen Client geschrieben hat.
--
-- WAS :
--  ① Wache trg_14_plan_week_kopie_wache (BEFORE INSERT/UPDATE app_state,
--    nur plan:week:*, nur Rolle authenticated = Browser über PostgREST oder
--    eine INVOKER-Tür ; Werkzeuge, service_role und DEFINER-Wege bleiben
--    unberührt). Bei planung = tables UND schreib_zeile.plan_week = ein und
--    wenn die Woche in den Tabellen steht : stimmen die Kästen der
--    geschriebenen Kopie (plan_kasten_hash je Kasten) und die Struktur
--    (plan_struktur_hash) mit den Tabellen überein, bleibt der Wert, Byte für
--    Byte. Sonst (veraltete Kopie eines alten Clients) setzt der Server die
--    Woche der Tabellen ein (plan_woche_lesen, die Woche selbst) — der KV
--    folgt immer den Tabellen. Der verdrängte Wert wird NICHT verworfen :
--    er steht in plan_week_kopie_ersetzt (tag, kv_version, Wert, wer, wann).
--    Die Geste des alten Clients an die TABELLEN ist davon nicht berührt
--    (sie lief vorher über plan_woche_schreiben, CAS je Kasten).
--    Eine Woche, die die Tabellen nicht kennen : der KV wie heute.
--  ② Schalter : read_from["schreib_zeile.plan_week"] = "ein" (Format des
--    Runbooks docs/schalter/umzug-u9.md, wie alle schreib_zeile.*).
--
-- NICHT GEÄNDERT : plan_woche_schreiben, plan_woche_schreiben_zeile,
--  plan_woche_lesen, Rechte, Policies, kv_spiegel. Keine Zeile gelöscht,
--  kein bestehender Wert umgeschrieben (die Wache greift erst bei der
--  nächsten Schreibung eines Browsers). planung = dual oder kv : ohne Wirkung.
--
-- ROLLBACK :
--   update public.app_config set value = value - 'schreib_zeile.plan_week' where key = 'read_from';
--   drop trigger if exists trg_14_plan_week_kopie_wache on public.app_state;
--   drop function if exists public.plan_week_kopie_wache();
--   drop function if exists public.plan_week_kopie_pruefen(text, text, bigint);
--   (plan_week_kopie_ersetzt bleibt : sie trägt die verdrängten Werte)
-- Rejouierbar : create or replace / if not exists / Schalter per `||`.
-- Bank : src/__tests__/lot-a-planung/zwei-planer-pglite.test.js
-- =============================================================================

create table if not exists public.plan_week_kopie_ersetzt (
  id          bigint generated always as identity primary key,
  tag         text not null,
  kv_version  bigint,
  abgefangen  text,
  wer         uuid,
  am          timestamptz not null default now()
);
comment on table public.plan_week_kopie_ersetzt is
  'LOT A (03.11.2026) : eine Kopie plan:week:<tag>, die ein Browser schrieb und die von den Tabellen abwich (veraltet) — der Server hat die Woche der Tabellen eingesetzt, der verdrängte Wert steht hier. Nur lesbar für den Betrieb (keine Policy).';
alter table public.plan_week_kopie_ersetzt enable row level security;
revoke all on table public.plan_week_kopie_ersetzt from public, anon, authenticated;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('plan_week_kopie_ersetzt', 'betrieb',
  'LOT A (03.11.2026) : von der Wache trg_14_plan_week_kopie_wache verdrängte Kopien plan:week:<tag> (Spur, nichts geht verloren).',
  null)
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung, geaendert_am = now();

-- Die Prüfung : null = der Wert bleibt ; sonst der Text der Woche der Tabellen.
create or replace function public.plan_week_kopie_pruefen(p_tag text, p_wert text, p_version bigint)
returns text
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_tag  text := btrim(coalesce(p_tag, ''));
  v_w    public.plan_wochen%rowtype;
  v_j    jsonb;
  v_kv   text[];
  v_tab  text[];
  v_lese jsonb;
begin
  if not public.schreib_zeile_an('plan_week') or not public.d9_plan_tabellen_fuehren() then return null; end if;
  if not public.authorize('plan.write') then return null; end if;   -- nur wer den Plan schreiben darf (sonst : wie heute)
  select * into v_w from public.plan_wochen where tag = v_tag and deleted_at is null;
  if not found or v_w.kopf is null then return null; end if;          -- Woche nicht in den Tabellen : der KV wie heute
  begin v_j := p_wert::jsonb; exception when others then v_j := null; end;
  if v_j is not null and jsonb_typeof(v_j) = 'object' then
    select array_agg(public.plan_kasten_hash(b) order by o) into v_kv
      from jsonb_array_elements(public.als_array(v_j -> 'blocks')) with ordinality x(b, o);
    select array_agg(b.inhalt_hash order by b.block_index) into v_tab
      from public.plan_bloecke b where b.woche_id = v_w.id;
    if coalesce(v_kv, '{}') = coalesce(v_tab, '{}')
       and public.plan_struktur_hash(v_j) is not distinct from v_w.struktur_hash then
      return null;                                                     -- Kopie = Tabellen : Byte für Byte, wie geschrieben
    end if;
  end if;
  v_lese := public.plan_woche_lesen(v_tag);
  if jsonb_typeof(v_lese -> 'woche') is distinct from 'object' then return null; end if;
  if v_j is not null and v_j = (v_lese -> 'woche') then return null; end if;
  insert into public.plan_week_kopie_ersetzt (tag, kv_version, abgefangen, wer)
  values (v_tag, p_version, p_wert, auth.uid());
  return (v_lese -> 'woche')::text;
end;
$$;
revoke all on function public.plan_week_kopie_pruefen(text, text, bigint) from public, anon;
grant execute on function public.plan_week_kopie_pruefen(text, text, bigint) to authenticated, service_role;
comment on function public.plan_week_kopie_pruefen(text, text, bigint) is
  'LOT A : Wache der Kopie plan:week:<tag> (schreib_zeile.plan_week = ein, planung = tables) — null = Wert bleibt (Kästen und Struktur = Tabellen), sonst die Woche der Tabellen. Recht plan.write, wie die Schreibung.';

-- INVOKER : current_user ist die Rolle der Schreibung (authenticated = Browser).
create or replace function public.plan_week_kopie_wache()
returns trigger
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_neu text;
begin
  if current_user <> 'authenticated' or left(new.key, 10) <> 'plan:week:' then return new; end if;
  if tg_op = 'UPDATE' and new.value is not distinct from old.value then return new; end if;
  v_neu := public.plan_week_kopie_pruefen(substring(new.key from 11), new.value, new.version);
  if v_neu is not null then new.value := v_neu; end if;
  return new;
end;
$$;
revoke all on function public.plan_week_kopie_wache() from public, anon;

drop trigger if exists trg_14_plan_week_kopie_wache on public.app_state;
create trigger trg_14_plan_week_kopie_wache
  before insert or update on public.app_state
  for each row when (left(new.key, 10) = 'plan:week:')
  execute function public.plan_week_kopie_wache();

-- ② der Schalter (Runbook umzug-u9.md, Schritt 5)
update public.app_config set value = value || '{"schreib_zeile.plan_week": "ein"}' where key = 'read_from';
