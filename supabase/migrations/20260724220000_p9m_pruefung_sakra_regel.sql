-- =============================================================================
-- 20260724220000_p9m_pruefung_sakra_regel.sql — VÉRIFICATION de la règle Sakra
-- =============================================================================
-- ist_sakra_funktion() est une réplique SQL d'isSakraFn (JS). La traduction du
-- motif `/\sSA[\s-]/` en expression régulière Postgres (ARE) est le point
-- fragile : une divergence désignerait les mauvais responsables du LN — donc
-- les mauvaises personnes notifiées, et un blocage au dépôt.
-- Cette migration ASSERTE le comportement attendu sur les fonctions réelles du
-- catalogue (src/lib/woche.js FUNKTIONEN). Elle ÉCHOUE si la règle dérive :
-- une régression ne peut pas passer inaperçue.
-- Aucune écriture de données — purement un garde-fou.
-- =============================================================================

do $$
declare
  v_fall record;
begin
  for v_fall in
    select * from (values
      -- Sakra attendus
      ('150 SA',      true),
      ('175 SA W',    true),
      ('SA-UV',       true),
      -- NON-Sakra attendus ('SAS' = Sicherungsaufsicht, ne doit JAMAIS matcher)
      ('300 SAS',     false),
      ('100 SiPO',    false),
      ('200 ARB',     false),
      ('250 BE',      false),
      ('325 BÜP',     false),
      ('Koordinator', false)
    ) t(funktion, erwartet)
  loop
    if public.ist_sakra_funktion(v_fall.funktion) is distinct from v_fall.erwartet then
      raise exception 'ist_sakra_funktion(%) = % — erwartet %',
        v_fall.funktion, public.ist_sakra_funktion(v_fall.funktion), v_fall.erwartet;
    end if;
  end loop;

  if public.ist_sakra_funktion(null) is not false then
    raise exception 'ist_sakra_funktion(null) muss false sein';
  end if;

  raise notice 'Sakra-Regel geprüft: 9 Fälle + null → OK';
end $$;
