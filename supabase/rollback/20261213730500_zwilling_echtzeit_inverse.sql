-- Inverse de 20261213730500_zwilling_echtzeit.sql (Z1 HF1 ligne 11) : retire le signal temps réel du Zwilling.
-- Rien d'autre ne dépend de lui : le client retombe sur ses minuteries (60 s / 120 s / 5 min).
do $$
begin
  if to_regclass('realtime.messages') is not null then
    execute 'drop policy if exists zwilling_echtzeit_lesen on realtime.messages';
  end if;
end $$;

do $$
declare
  t text;
begin
  foreach t in array array['zwilling_fakten', 'zwilling_katalog', 'zwilling_regler_soll', 'zwilling_soll', 'zwilling_frist',
                           'zwilling_profil_traeger', 'zwilling_vertretung'] loop
    if to_regclass('public.' || t) is null then continue; end if;
    execute format('drop trigger if exists trg_99_zwilling_echtzeit on public.%I', t);
  end loop;
end $$;

drop function if exists public.zwilling_echtzeit_melden();
