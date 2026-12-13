-- INVERSE de 20261213210000_q7_sicherheit (Z1, 13.12.2026). N'efface aucune donnée : la table q7_sperre_nachzug et ses
-- lignes restent (trace de ce qui avait été couvert).
-- ① retire la policy konto_gueltig_sperre des SEULES tables que konto_gueltig_sperre_nachziehen() avait couvertes (notées
--    dans q7_sperre_nachzug) ; celles de 20261111424000 restent. La fonction n'est plus exécutable (service_role compris).
-- (② retiré de la migration : zwilling_ereignis_melden n'y est plus redéfinie ; son corps reste celui de 20261213110500.)
do $$
declare r record;
begin
  for r in select split_part(tabelle, '.', 1) s, split_part(tabelle, '.', 2) t from public.q7_sperre_nachzug loop
    if to_regclass(format('%I.%I', r.s, r.t)) is not null then
      execute format('drop policy if exists konto_gueltig_sperre on %I.%I', r.s, r.t);
    end if;
  end loop;
end $$;
revoke execute on function public.konto_gueltig_sperre_nachziehen() from service_role;
