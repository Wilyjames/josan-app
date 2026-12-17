-- INVERSE de 20261217200300 (FIX-PROFILS lot 4) : les policies restrictives fix_g7_lesen et les deux fonctions retirées.
-- Aucun droit n'avait été retiré : la lecture redevient celle d'hier. Aucune ligne touchée.
do $inv$
declare
  t text;
begin
  foreach t in array array['unterkuenfte', 'unterkunft_betten', 'unterkunft_belegungen', 'unterkunft_zuordnungen',
                           'unterkunft_vertraege', 'unterkunft_zahlungen', 'unterkunft_zahlungseingaenge'] loop
    if to_regclass('public.' || t) is not null then
      execute format('drop policy if exists fix_g7_lesen on public.%I', t);
    end if;
  end loop;
end
$inv$;
drop function if exists public.fix_unterkunft_1217_gesperrt();
drop function if exists public.fix_unterkunft_1217_an();
