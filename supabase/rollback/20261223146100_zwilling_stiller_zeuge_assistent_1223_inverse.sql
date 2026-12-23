-- INVERSE de 20261223146100 : le témoin muet ne vaut de nouveau que pour le Kompass (état de 20261223146000).
drop trigger if exists zwilling_stiller_zeuge_trg on public.zwilling_fakten;
do $r$ begin
  if to_regprocedure('public.zwilling_stiller_zeuge()') is not null then
    create trigger zwilling_stiller_zeuge_trg before update of melder on public.zwilling_fakten
      for each row when (new.quelle = 'kompass' and new.offen and cardinality(new.melder) > 0 and cardinality(new.melder) < cardinality(old.melder))
      execute function public.zwilling_stiller_zeuge();
  end if;
end $r$;
