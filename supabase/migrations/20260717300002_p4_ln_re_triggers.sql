-- =============================================================================
-- 20260717300002_p4_ln_re_triggers.sql — P4 : déclencheurs automatiques LN/RE
-- =============================================================================
-- PLAN-V2.md §2.4 / §5 et Wortlaut §13/§14 :
--   1. Zuweisung de fonction Sakra créée → ln_anfordern automatique (ligne LN
--      'angefordert' + notification au Sakra + relance ln_korrektur J+1).
--      « a chaque schicht le Leistungsnachweis sera demander au Sakra ».
--   2. Rechnung importée (quelle=import) → Vorschlag de Zuordnung 1:1 auto en
--      attente de confirmation du LN-Manager (« detecter automatiquement dans
--      le tableau de Ausgangsrechnung .. soumis a une approuvance de LN manager »).
--
-- Nommage : trg_72 sur zuweisungen (après trg_70_benachrichtigung P2, avant
-- trg_99_audit) ; trg_50 sur rechnungen (avant l'audit).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) AFTER INSERT zuweisungen : le MA planifié a-t-il la fonction SAKRA ?
--    (variante Sakra = mitarbeiter.funktionen @> '{SAKRA}', §3.1.) Si oui, on
--    demande le LN du Schicht (idempotent : 1 LN par Schicht — un 2ᵉ Sakra ne
--    recrée rien). Ne fire QU'à l'INSERT : les changements de statut du MA
--    (bestätigen/ablehnen) ne relancent pas de demande.
-- ---------------------------------------------------------------------------
create or replace function public.zuweisung_ln_anfordern()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if exists (
    select 1 from public.mitarbeiter m
    where m.id = new.mitarbeiter_id and m.funktionen @> array['SAKRA']
  ) then
    perform public.ln_anfordern(new.schicht_id);
  end if;
  return new;
end $$;

drop trigger if exists trg_72_ln_anfordern on public.zuweisungen;
create trigger trg_72_ln_anfordern after insert on public.zuweisungen
  for each row execute function public.zuweisung_ln_anfordern();

-- ---------------------------------------------------------------------------
-- 2) AFTER INSERT rechnungen : une Rechnung importée déclenche le
--    rapprochement 1:1 (Vorschlag en attente de confirmation LN-Manager). Les
--    Rechnungen manuelles ne sont pas rapprochées automatiquement (le
--    LN-Manager les zuordne lui-même via rechnung_zuordnen).
-- ---------------------------------------------------------------------------
create or replace function public.rechnung_import_vorschlag()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if new.quelle = 'import' and not new.storno then
    perform public.rechnung_vorschlag_generieren(new.id);
  end if;
  return new;
end $$;

drop trigger if exists trg_50_vorschlag on public.rechnungen;
create trigger trg_50_vorschlag after insert on public.rechnungen
  for each row execute function public.rechnung_import_vorschlag();
