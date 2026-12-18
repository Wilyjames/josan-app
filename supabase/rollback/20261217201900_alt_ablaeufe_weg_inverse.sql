-- =============================================================================
-- INVERSE de 20261217201900_alt_ablaeufe_weg (GÉNÉRÉ par node scripts/alt-weg-1217/alt-weg.mjs).
-- Remet chaque ligne sauvée à l'identique (jsonb_populate_record ; une ligne déjà présente n'est pas touchée), retire la porte et
-- ses fonctions. La table de sauvegarde reste (la trace ; rien n'y est effacé).
-- =============================================================================
do $altwegzurueck$
begin
  if to_regclass('public.netz_motor_aktionen') is not null then drop trigger if exists trg_alt_ablauf_weg on public.netz_motor_aktionen; end if;
  if to_regclass('public.netz_motor_vorgaenge') is not null then drop trigger if exists trg_alt_ablauf_weg on public.netz_motor_vorgaenge; end if;
  if to_regclass('public.tagesbericht_netz_vorschlaege') is not null then drop trigger if exists trg_alt_ablauf_weg on public.tagesbericht_netz_vorschlaege; end if;
  if to_regclass('public.alt_ablaeufe_weg_sicherung') is null then return; end if;
  if to_regclass('public.netz_motor_aktionen') is not null then
    insert into public.netz_motor_aktionen select (jsonb_populate_record(null::public.netz_motor_aktionen, s.zeile)).*
      from public.alt_ablaeufe_weg_sicherung s where s.tabelle = 'netz_motor_aktionen' on conflict do nothing;
  end if;
  if to_regclass('public.netz_motor_vorgaenge') is not null then
    insert into public.netz_motor_vorgaenge select (jsonb_populate_record(null::public.netz_motor_vorgaenge, s.zeile)).*
      from public.alt_ablaeufe_weg_sicherung s where s.tabelle = 'netz_motor_vorgaenge' on conflict do nothing;
  end if;
  if to_regclass('public.tagesbericht_netz_vorschlaege') is not null then
    insert into public.tagesbericht_netz_vorschlaege select (jsonb_populate_record(null::public.tagesbericht_netz_vorschlaege, s.zeile)).*
      from public.alt_ablaeufe_weg_sicherung s where s.tabelle = 'tagesbericht_netz_vorschlaege' on conflict do nothing;
  end if;
end
$altwegzurueck$;
drop function if exists public.alt_ablauf_weg_tor();
drop function if exists public.alt_ablauf_weg(text);
drop function if exists public.alt_ablauf_weg_an();
