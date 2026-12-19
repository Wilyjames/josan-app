-- ============================================================
--  INVERSE de 20261219681900_v2_signal_kreislauf_1219 (K-R4) : le déclencheur de 20261218170000 tel quel,
--  puis retrait des huit colonnes « qui » par état. Les dates des états et geaendert_von restent (table R4 intacte).
-- ============================================================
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

alter table public.v2_signal_marken
  drop column if exists gelesen_von, drop column if exists gelesen_ma,
  drop column if exists uebernommen_von, drop column if exists uebernommen_ma,
  drop column if exists ausgefuehrt_von, drop column if exists ausgefuehrt_ma,
  drop column if exists ergebnis_geprueft_von, drop column if exists ergebnis_geprueft_ma;
