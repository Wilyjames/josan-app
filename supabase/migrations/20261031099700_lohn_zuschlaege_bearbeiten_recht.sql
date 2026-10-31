-- =============================================================================
-- K3-ZUSCHLAG-SAETZE · 30.10.2026 — DER LOHNMANAGER TRÄGT DIE ZUSCHLAGSSÄTZE
-- SELBST EIN : EIN EIGENES RECHT, UND DER SERVER PRÜFT ES.
-- =============================================================================
-- Inhaber Nr. 9 über den Koordinator (#20 6521778616, Nachtrag 6521783276).
-- Die Sätze (Nacht, Sonntag, Feiertag, ÜZ mit Tagesreferenz, Verpflegung)
-- leben in state:lohnsaetze, Teile `zuschlaege` und `vma` (Client :
-- src/modules/lohn/zuschlagSaetze.js). Bisher genügte lohn.write für den
-- ganzen Blob. Neu :
--   · Recht 'lohn.zuschlaege_bearbeiten' (Katalog, Gruppe Lohn, einstellbar
--     im Rechte-Schirm ; unentziehbar nur für master wie jedes Recht).
--   · Standard-Zeilen : jede Rolle mit lohn.write (heute administrator,
--     geschaeftsfuehrung, lohn) + administrator — wer heute die Zuschläge
--     schreibt, schreibt sie weiter. Nur im ERSTEN Lauf (Wächter : die
--     Prüffunktion existiert noch nicht) — ein zweiter Lauf legt nichts
--     wieder an, was der Inhaber inzwischen entzogen hat.
--     QCM R1 (Inhaber 30.10.2026, « sauf QM ⚠ retrait ») : qualitaetsmanagement
--     ist AUSGENOMMEN, auch wenn der Inhaber ihm lohn.write gegeben hat.
--     Entscheid R3 vom 31.10.2026 (Leitstand-3, #43 6537628637) auf den Befund
--     #43 6537616907 : B1.7 und R1 widersprechen sich an QM, vorläufig gilt R1.
--     Derselbe Griff wie in 20261031137000 (R1, lohn.saetze_pflegen), damit die
--     Saat nicht schwächer ist als die Tür im Code (lib/lohnsaetze.js).
--     OFFEN beim Inhaber : sagt er „B1.7 geht vor", fällt diese Ausnahme wieder.
--   · Auslöser trg_12_lohn_zuschlaege_recht : eine Schreibung von
--     state:lohnsaetze (auch demo:), deren `zuschlaege` oder `vma` sich
--     gegenüber dem gespeicherten Wert ändert, verlangt das Recht. Die
--     übrigen Teile (loehne, funktionsZusaetze) bleiben bei lohn.write.
--     service_role und Läufe ohne JWT (Migration, Sicherung) prüfen nicht.
--     Ein gespeicherter Wert ohne den Teil (erste Ablage) wird nicht geprüft.
--   · Kein bestehendes Recht wird vergeben, entzogen oder zurückgesetzt.
--
-- Rejouable : Katalog on conflict do nothing, Zeilen nur im ersten Lauf,
-- create or replace function, drop/create trigger.
-- ROLLBACK :
--   drop trigger if exists trg_12_lohn_zuschlaege_recht on public.app_state;
--   drop function if exists public.lohn_zuschlaege_recht_pruefen();
--   delete from public.role_permissions where permission = 'lohn.zuschlaege_bearbeiten';
--   delete from public.rechte_katalog where recht = 'lohn.zuschlaege_bearbeiten';
-- =============================================================================

insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
  ('lohn.zuschlaege_bearbeiten', 'sonder', 'Lohn', 'Zuschlagssätze bearbeiten',
   'Trägt die Zuschlagssätze (Nacht, Sonntag, Feiertag, ÜZ mit Tagesreferenz, Verpflegung) mit „gültig ab“ ein. Abrechnungen vor dem Datum bleiben unverändert.',
   array['master', 'chefin', 'lohn']::text[], array['master']::text[])
on conflict (recht) do nothing;

-- Saat 1:1 von wem heute schreibt (K3-PRÜFER-G 6522716428 Hinweis 2) : jede Rolle, die lohn.write trägt
-- (Code-Standard : administrator, geschaeftsfuehrung, lohn) — hat der Inhaber lohn.write weiteren Profilen
-- gegeben, behalten sie das Ändern der Zuschläge. Dazu administrator (hat jedes Recht).
-- AUSGENOMMEN qualitaetsmanagement : QCM R1 ist ein markierter Entzug (⚠ retrait), und er gilt auch
-- dann, wenn QM lohn.write trägt (Entscheid R3, Leitstand-3 #43 6537628637 — vorläufig bis zur Antwort
-- des Inhabers). Hinweis 2 bleibt für jede ANDERE Rolle unverändert.
insert into public.role_permissions (rolle, permission)
select distinct r.rolle, 'lohn.zuschlaege_bearbeiten'
from (select rp.rolle from public.role_permissions rp
       where rp.permission = 'lohn.write'
         and rp.rolle::text <> 'qualitaetsmanagement'   -- QCM R1 ⚠ retrait
      union select 'administrator'::public.rolle) as r(rolle)
where to_regprocedure('public.lohn_zuschlaege_recht_pruefen()') is null
on conflict do nothing;   -- im zweiten Lauf fällt hier nichts (Wächter : die Funktion steht schon)

create or replace function public.lohn_zuschlaege_recht_pruefen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  neu jsonb; alt jsonb := null; teil text;
begin
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  begin neu := new.value::jsonb; exception when others then return new; end;
  if neu is null or jsonb_typeof(neu) <> 'object' then return new; end if;
  -- Der gespeicherte Wert, aus der Tabelle (das Upsert des Clients kommt zuerst als INSERT, ohne OLD).
  begin
    select value::jsonb into alt from public.app_state where key = new.key;
  exception when others then alt := null;
  end;
  if alt is null or jsonb_typeof(alt) <> 'object' then return new; end if;
  foreach teil in array array['zuschlaege', 'vma'] loop
    if alt ? teil and (alt -> teil) is distinct from (neu -> teil)
       and not public.authorize('lohn.zuschlaege_bearbeiten') then
      raise exception using errcode = 'insufficient_privilege',
        message = 'Keine Berechtigung — Zuschlagssätze ändert nur, wer das Recht „Zuschlagssätze bearbeiten“ hat (lohn.zuschlaege_bearbeiten)',
        detail = teil;
    end if;
  end loop;
  return new;
end
$$;
revoke all on function public.lohn_zuschlaege_recht_pruefen() from public, anon;

comment on function public.lohn_zuschlaege_recht_pruefen() is
  'K3-ZUSCHLAG-SAETZE 30.10.2026 (Inhaber Nr. 9) : eine Änderung von zuschlaege/vma in state:lohnsaetze verlangt lohn.zuschlaege_bearbeiten. Client : src/modules/lohn/zuschlagSaetze.js.';

drop trigger if exists trg_12_lohn_zuschlaege_recht on public.app_state;
create trigger trg_12_lohn_zuschlaege_recht
  before insert or update on public.app_state
  for each row when (new.key in ('state:lohnsaetze', 'demo:state:lohnsaetze'))
  execute function public.lohn_zuschlaege_recht_pruefen();
