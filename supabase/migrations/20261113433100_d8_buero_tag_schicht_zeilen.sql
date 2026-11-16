-- =============================================================================
-- 20261113433100 · D8 (A.mig, 14.11.2026) — buero_tag_nicht_doppelt RELUE sur schicht_zeilen.gemeldet_mitarbeiter_id,
-- SOUS SON PROPRE interrupteur read_from["d8:buero_zeilen"] = "an" (AUS = aujourd'hui).
-- =============================================================================
-- DÉCISION (propriétaire, M4 …cxft 04:00Z, point 4) : colonne « affecté » = schicht_zeilen.gemeldet_mitarbeiter_id ;
--   relecture de buero_tag_nicht_doppelt sur cette colonne, sous son propre interrupteur AUS ;
--   « aucun refus neuf allumé sans phrase du propriétaire ».
-- CONSTAT (D8-ETAPE1.md, correction 03:08Z) : la garde ne lit que zuweisungen (0 ligne en prod) → elle ne refuse JAMAIS.
--   Sous AN elle verrait les Schichten réelles : c'est un REFUS NEUF (23514) sur buero_zeiten (trg_12) → allumage = phrase du propriétaire.
-- CE QUE CE FICHIER POSE (rejouable ; aucune ligne touchée ; aucun déclencheur ajouté ni retiré ; aucun droit changé) :
--   ① public.d8_buero_zeilen() : vrai si read_from["d8:buero_zeilen"] = "an". REVOKE public, anon, authenticated.
--   ② buero_tag_nicht_doppelt (buero_zeiten trg_12) — corps de départ = dernière définition prod 20261113432800
--      (md5(prosrc sans chr(13)) 3d81ce2c4b456f241ad51969a8229553) :
--      - lecture zuweisungen : INCHANGÉE, sauf sous d8:ohne_zuweisungen = an (cohérent avec 433070) ;
--      - sous d8:buero_zeilen = an : une Schicht non storniert où schicht_zeilen.gemeldet_mitarbeiter_id = le MA compte aussi.
--   AUS/AUS : comportement d'aujourd'hui, ligne pour ligne (même requête zuweisungen).
-- QUI PERD QUOI sous AN : un jour Büro hors « arbeit » ne s'enregistre plus si le MA est inscrit (gemeldet) sur une Schicht
--   non annulée ce jour-là. Les lignes déjà enregistrées ne sont pas touchées (le contrôle ne joue qu'à l'insert/update).
-- ROLLBACK : immédiat : update public.app_config set value = value - 'd8:buero_zeilen' where key = 'read_from';
--   complet : rejouer le corps de 20261113432800, puis drop function if exists public.d8_buero_zeilen();
-- Banc : src/__tests__/d8-1114/d8-buero-zeilen-pglite.test.js.
-- =============================================================================

-- ① l'interrupteur ---------------------------------------------------------------
create or replace function public.d8_buero_zeilen()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'd8:buero_zeilen' = 'an' from public.app_config c where c.key = 'read_from'), false)
$$;
revoke all on function public.d8_buero_zeilen() from public, anon, authenticated;
comment on function public.d8_buero_zeilen() is
  'D8 (14.11.2026) : vrai si read_from["d8:buero_zeilen"] = "an" — buero_tag_nicht_doppelt lit aussi schicht_zeilen.gemeldet_mitarbeiter_id. AUS = aujourd''hui.';

-- garde d'ordre : d8_ohne_zuweisungen() vient de 433070
do $do$
begin
  if to_regprocedure('public.d8_ohne_zuweisungen()') is null then
    raise exception '433100 : 20261113433070 (d8_ohne_zuweisungen) doit être posée avant' using errcode = 'P0001';
  end if;
end
$do$;

-- ② buero_tag_nicht_doppelt ----------------------------------------------------------
create or replace function public.buero_tag_nicht_doppelt()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare v_ma uuid;
begin
  if new.kategorie = 'arbeit' or new.geloescht then return new; end if;
  v_ma := coalesce(new.mitarbeiter_id, public.lohn_ma_uuid(new.mitarbeiter_ref));
  if v_ma is null then return new; end if;         -- un homme inconnu ne se juge pas
  if (not public.d8_ohne_zuweisungen() and exists (
    select 1
      from public.zuweisungen z
      join public.schichten s on s.id = z.schicht_id
     where z.mitarbeiter_id = v_ma
       and s.datum = new.datum
       and z.status <> 'abgelehnt'
       and s.status <> 'storniert'                  -- FAUTE-A2-sql-11 : une Schicht annulée ne compte pas
  ))
  -- D8 433100 : sous d8:buero_zeilen = an, la ligne de plan (gemeldet) compte aussi.
  or (public.d8_buero_zeilen() and exists (
    select 1
      from public.schicht_zeilen sz
      join public.schichten s on s.id = sz.schicht_id
     where sz.gemeldet_mitarbeiter_id = v_ma
       and s.datum = new.datum
       and s.status <> 'storniert'
  )) then
    raise exception
      'Büro: % ist am % bereits auf einer Baustelle geführt — ein Abwesenheitstag zählt nie zweimal.',
      coalesce(new.mitarbeiter_ref, v_ma::text), to_char(new.datum, 'DD.MM.YYYY')
      using errcode = '23514';
  end if;
  return new;
end $function$;
