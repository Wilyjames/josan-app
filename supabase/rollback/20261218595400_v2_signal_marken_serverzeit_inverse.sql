-- Inverse de 20261218595400_v2_signal_marken_serverzeit.sql (compte 2, correctif F39 B2) : rend à
-- public.v2_signal_marken_vorwaerts() le corps de 20261218170000 à l'identique. Les marques posées entre-temps gardent leur date.

create or replace function public.v2_signal_marken_vorwaerts()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if tg_op = 'UPDATE' then
    new.gelesen_am           := coalesce(old.gelesen_am, new.gelesen_am);
    new.uebernommen_am       := coalesce(old.uebernommen_am, new.uebernommen_am);
    new.ausgefuehrt_am       := coalesce(old.ausgefuehrt_am, new.ausgefuehrt_am);
    new.ergebnis_geprueft_am := coalesce(old.ergebnis_geprueft_am, new.ergebnis_geprueft_am);
    new.version              := greatest(old.version, new.version);
  end if;
  new.geaendert_von := auth.uid();
  new.geaendert_am  := pg_catalog.now();
  return new;
end;
$$;
revoke all on function public.v2_signal_marken_vorwaerts() from public, anon, authenticated;
