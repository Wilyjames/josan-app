-- Inverse zu 20261226011400_radar_klingel_1226 : die drei Auslöser gehen ; keine Zeile ändert sich. Noch einmal ausführbar.
do $$
begin
  if to_regclass('public.audit_probe_ablage') is null then return; end if;
  drop trigger if exists trg_98_klingel_ein on public.audit_probe_ablage;
  drop trigger if exists trg_98_klingel_neu on public.audit_probe_ablage;
  drop trigger if exists trg_98_klingel_weg on public.audit_probe_ablage;
end $$;
