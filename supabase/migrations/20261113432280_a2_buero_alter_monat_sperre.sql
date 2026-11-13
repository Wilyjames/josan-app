-- =============================================================================
-- M2.a2-sql (13.11.2026) — FAUTE-A2-sql-03 et -04 : LE VERROU DU MOIS BÜRO
-- JUGE AUSSI L'ANCIEN MOIS (et l'ancien salarié).
--
-- Constat (audit docs/AUDIT-1113/sql.md, bancs rouges sur la prod) :
--  · buero_monat_offen (trg_10) ne lisait que NEW.datum : un UPDATE sortait une
--    ligne d'un mois Büro CLOS vers un mois ouvert ;
--  · buero_freigabe_frei (trg_11) ne lisait que (NEW.datum, NEW.mitarbeiter_ref) :
--    une ligne d'un salaire LIBÉRÉ changeait de mois ou de salarié.
-- Exigence : le client juge l'ancien ET le nouveau mois
--  (src/modules/lohn/buero.js:412-420, « MÊME VERROU, LES DEUX MOIS (S24/S40) »).
--
-- Ce fichier REMPLACE les deux fonctions (dernière définition 20260912170000,
-- jamais réécrite) : même corps, plus, sur UPDATE et sous interrupteur, le même
-- jugement sur OLD. Les déclencheurs restent ceux de 20260912170000.
--
-- INTERRUPTEUR (droit réduit → AUS) : app_config.read_from ->>
-- 'buero:alter_monat_sperre' = 'an'. Absent ou autre valeur = l'app
-- d'aujourd'hui, à l'identique. Rien n'est écrit dans app_config ici.
-- Fiche : docs/schalter/buero-alter-monat.md.
--
-- Rejouable : create or replace, revoke idempotents.
-- ROLLBACK : retirer la clé (AUS) suffit ; sinon rejouer le bloc 6) et 7) de
-- 20260912170000.
-- =============================================================================

create or replace function public.buero_alter_monat_sperre_an()
returns boolean
language sql stable security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'buero:alter_monat_sperre' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.buero_alter_monat_sperre_an() from public, anon, authenticated;

create or replace function public.buero_monat_offen()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_monat text; v_status public.monatsstand;
begin
  if coalesce(current_setting('josan.intern', true), '') = 'on' then return new; end if;
  v_monat := to_char(new.datum, 'YYYY-MM');
  select status into v_status from public.buero_monatsabschluss where monat = v_monat;
  if v_status = 'geschlossen' then
    raise exception 'Büro-Monat % ist geschlossen.', v_monat using errcode = '23514';
  end if;
  -- A2-sql-03 : une ligne ne SORT pas d'un mois clos.
  if tg_op = 'UPDATE' and to_char(old.datum, 'YYYY-MM') is distinct from v_monat
     and public.buero_alter_monat_sperre_an() then
    v_monat := to_char(old.datum, 'YYYY-MM');
    v_status := null;
    select status into v_status from public.buero_monatsabschluss where monat = v_monat;
    if v_status = 'geschlossen' then
      raise exception 'Büro-Monat % ist geschlossen.', v_monat using errcode = '23514';
    end if;
  end if;
  return new;
end $$;
revoke all on function public.buero_monat_offen() from public, anon, authenticated;

create or replace function public.buero_freigabe_frei()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_monat text;
begin
  if coalesce(current_setting('josan.intern', true), '') = 'on' then return new; end if;
  v_monat := to_char(new.datum, 'YYYY-MM');
  if exists (select 1 from public.lohn_freigaben f
              where f.monat = v_monat
                and f.mitarbeiter_ref = new.mitarbeiter_ref
                and f.status = 'freigegeben') then
    raise exception 'Der Lohn ist freigegeben (%) — erst Freigabe zurücknehmen (mit Grund).', v_monat
      using errcode = '23514';
  end if;
  -- A2-sql-04 : une ligne d'un salaire libéré ne change ni de mois ni de salarié.
  if tg_op = 'UPDATE'
     and (to_char(old.datum, 'YYYY-MM') is distinct from v_monat
          or old.mitarbeiter_ref is distinct from new.mitarbeiter_ref)
     and public.buero_alter_monat_sperre_an() then
    v_monat := to_char(old.datum, 'YYYY-MM');
    if exists (select 1 from public.lohn_freigaben f
                where f.monat = v_monat
                  and f.mitarbeiter_ref = old.mitarbeiter_ref
                  and f.status = 'freigegeben') then
      raise exception 'Der Lohn ist freigegeben (%) — erst Freigabe zurücknehmen (mit Grund).', v_monat
        using errcode = '23514';
    end if;
  end if;
  return new;
end $$;
revoke all on function public.buero_freigabe_frei() from public, anon, authenticated;
