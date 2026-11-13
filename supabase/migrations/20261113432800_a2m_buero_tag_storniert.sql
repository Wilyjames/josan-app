-- =============================================================================
-- M2.a2-sql (13.11.2026) — MINEURE FAUTE-A2-sql-11 (B3, audit docs/AUDIT-1113/sql.md) :
-- buero_tag_nicht_doppelt ne compte plus une Schicht STORNIERT.
--
-- Constat : un jour d'absence bureau (urlaub, krank…) était refusé (23514 « bereits auf
-- einer Baustelle geführt ») dès qu'une Zuweisung non refusée existait ce jour-là, même si
-- la Schicht elle-même était annulée (schichten.status = 'storniert'). Faux refus : une
-- Schicht annulée n'est pas un jour sur le chantier ; ailleurs, « les Schichten
-- storniert/Ausfall sont ignorés » (20260717100001_p2_bestaetigung_rpcs.sql:266).
-- Seul 'storniert' est ignoré ici : pour ausfall_bezahlt / ausfall_unbezahlt, le double
-- compte payé est peut-être voulu ; l'audit le laisse à trancher, ce fichier n'y touche pas.
--
-- SOURCE, NOMMÉE : 20260912170000_lohn_buero_prozesstabellen.sql l.844 (seule définition).
-- Corps identique sauf la condition sur s.status. Le déclencheur trg_12_kein_doppelter_tag
-- n'est pas touché. Assouplit seulement : aucun droit retiré, pas d'interrupteur.
--
-- Rejouable : create or replace.
-- ROLLBACK : rejouer buero_tag_nicht_doppelt de 20260912170000.
-- =============================================================================

create or replace function public.buero_tag_nicht_doppelt()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_ma uuid;
begin
  if new.kategorie = 'arbeit' or new.geloescht then return new; end if;
  v_ma := coalesce(new.mitarbeiter_id, public.lohn_ma_uuid(new.mitarbeiter_ref));
  if v_ma is null then return new; end if;         -- un homme inconnu ne se juge pas
  if exists (
    select 1
      from public.zuweisungen z
      join public.schichten s on s.id = z.schicht_id
     where z.mitarbeiter_id = v_ma
       and s.datum = new.datum
       and z.status <> 'abgelehnt'
       and s.status <> 'storniert'                  -- FAUTE-A2-sql-11 : une Schicht annulée ne compte pas
  ) then
    raise exception
      'Büro: % ist am % bereits auf einer Baustelle geführt — ein Abwesenheitstag zählt nie zweimal.',
      coalesce(new.mitarbeiter_ref, v_ma::text), to_char(new.datum, 'DD.MM.YYYY')
      using errcode = '23514';
  end if;
  return new;
end $$;
