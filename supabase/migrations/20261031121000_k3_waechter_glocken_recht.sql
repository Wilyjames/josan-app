-- =============================================================================
-- K3-FIX-WAECHTER-SERVER · 30.10.2026 — DIE WÄCHTER-REGEL AUCH AUF DEM SERVER
-- (Audit Business 08-B2, 08-B9, 10-M5; Nachfolger von W1-k `fix/w1k-waechter-gate`)
-- =============================================================================
-- Der Client startet den Unterkunft- und den Kraftstoff-Wächter seit W1-k nur
-- mit Schreibrecht. Der Server prüfte das bisher nicht:
--   · `glocke_senden` schreibt jede Glocke jedes angemeldeten Dispo-Kontos;
--   · `glocke_zurueckziehen` zieht JEDE Glocke per `quelle_id` zurück, egal wer
--     fragt. Ein Profil mit kürzerer Soll-Liste (Teil-Lesung) konnte so fremde
--     Tankbeleg-Mahnungen zurückziehen (10-M5).
-- Diese Migration bindet die Glocken der Wächter an das Recht ihres Bereichs:
--   uk-pruefung:, uk-bedarf:, uk-leerstand:, uk-freigabe:  → schreiben.unterkunft
--   ks-beleg-mahnung:                                       → kraftstoff.bearbeiten
-- Wer das Recht nicht hat, schreibt und zieht diese Glocken nicht zurück: die
-- Zeile bleibt unverändert (Trigger gibt NULL zurück, der Rest des Lots läuft).
-- Unberührt bleiben:
--   · der Lesestand des Empfängers (gelesen_am, bestaetigt_am, abgelehnt_am …)
--     und die Push-Spalten — nur Inhalt und Rückzug sind gebunden;
--   · Aufrufe ohne Konto (service_role, Cron, Edge Function);
--   · alle anderen Glocken.
-- Die Rechte selbst kommen aus role_permissions (`authorize`), kein Profil ist
-- hier fest eingetragen. Keine bestehende Funktion wird geändert.
-- Rejouable. ROLLBACK :
--   drop trigger if exists trg_10_waechter_recht on public.notifications;
--   drop function if exists public.notifications_waechter_schutz();
--   drop function if exists public.waechter_glocke_recht(text);
-- =============================================================================

create or replace function public.waechter_glocke_recht(p_quelle text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select case
    when p_quelle is null then null
    when p_quelle like 'uk-pruefung:%' or p_quelle like 'uk-bedarf:%'
      or p_quelle like 'uk-leerstand:%' or p_quelle like 'uk-freigabe:%' then 'schreiben.unterkunft'
    when p_quelle like 'ks-beleg-mahnung:%' then 'kraftstoff.bearbeiten'
  end
$$;
revoke execute on function public.waechter_glocke_recht(text) from public, anon;
grant execute on function public.waechter_glocke_recht(text) to authenticated, service_role;

create or replace function public.notifications_waechter_schutz()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_recht text;
begin
  if auth.uid() is null then
    return new;   -- service_role, Cron, Edge Function
  end if;
  if tg_op = 'INSERT' then
    v_recht := public.waechter_glocke_recht(new.quelle_id);
  else
    v_recht := coalesce(public.waechter_glocke_recht(old.quelle_id), public.waechter_glocke_recht(new.quelle_id));
    -- Lesestand und Push-Spalten: nicht gebunden
    if v_recht is not null
       and (new.quelle_id, new.an, new.typ, new.prioritaet, new.titel, new.text, new.ziel,
            new.daten, new.deadline, new.zurueckgezogen_am)
           is not distinct from
           (old.quelle_id, old.an, old.typ, old.prioritaet, old.titel, old.text, old.ziel,
            old.daten, old.deadline, old.zurueckgezogen_am) then
      return new;
    end if;
  end if;
  if v_recht is null or public.authorize(v_recht) then
    return new;
  end if;
  return null;   -- ohne Recht: diese Zeile bleibt, wie sie ist
end
$$;
revoke execute on function public.notifications_waechter_schutz() from public, anon, authenticated;

drop trigger if exists trg_10_waechter_recht on public.notifications;
create trigger trg_10_waechter_recht before insert or update on public.notifications
  for each row execute function public.notifications_waechter_schutz();

comment on function public.waechter_glocke_recht(text) is
  'K3-FIX-WAECHTER-SERVER 30.10.2026 : das Recht, das eine Wächter-Glocke (nach quelle_id-Präfix) zum Senden und Zurückziehen braucht; NULL = nicht gebunden.';
comment on function public.notifications_waechter_schutz() is
  'K3-FIX-WAECHTER-SERVER 30.10.2026 : Wächter-Glocken (uk-*, ks-beleg-mahnung) nur mit dem Recht des Bereichs schreiben oder zurückziehen; Lesestand frei.';
