-- =============================================================================
-- K1-UMZUG-D5 (vormals U5, 31.10.2026) — DIE SECHS DOMÄNEN VON D5 MELDEN SICH
-- BEIM KERN AN (K1-UMZUG-U1, KERN-Migration (u1_kern_schreib_zeile) : kv_zeilen_domaenen,
-- kv_zeilen_setzen, Schalter read_from["schreib_zeile.<d>"] = "ein").
-- =============================================================================
--   domaene       Schlüssel              Spiegel-Tabelle(n) (folgen über trg_95)
--   stammdaten    app:stammdaten         mitarbeiter
--   verwaltung    state:verwaltung       urlaub_konto, ma_dokumente, dokument_typen
--   personalakte  state:personalakte     personalakte_kv_dokumente, medizinisch_zugriffe
--   qualis        state:qualis           ma_kv_qualis
--   fuhrpark      state:fuhrpark         fahrzeuge, fuhrpark_kv_eintraege
--   dispoprofile  state:dispoprofiles    dispo_profile
-- Spezifikation = d5_schreib_zeile_spec (20261031500000), auf teil/pfad/form
-- gekürzt (die Form des KERN). Die Tür (INVOKER) schreibt die Zeile in
-- kv_zeilen und die KV-Kopie mit den Rechten des Aufrufers ; der Spiegel
-- schreibt im selben Statement die Entitätstabelle. ma_dokumente :
-- trg_60_planbar spielt wie geschrieben (Entscheid des Inhabers 27.10).
--
-- Rechte : keine Policy, kein GRANT, role_permissions unberührt.
-- Daten : nur die sechs Anmeldungen ; kein Schalter, kein Rückfüllen.
--
-- ROLLBACK :
--   update public.app_config set value = value - 'schreib_zeile.stammdaten' - 'schreib_zeile.verwaltung'
--     - 'schreib_zeile.personalakte' - 'schreib_zeile.qualis' - 'schreib_zeile.fuhrpark'
--     - 'schreib_zeile.dispoprofile' where key = 'read_from';
--   delete from public.kv_zeilen_domaenen where los = 'D5';
--   (kv_zeilen der Domänen bleiben als Spur ; die KV ist durchgehend gültig.)
-- =============================================================================
insert into public.kv_zeilen_domaenen (domaene, muster, spec, los)
select d.domaene, d.muster,
       (select jsonb_agg(jsonb_build_object('teil', t ->> 'teil', 'pfad', t -> 'pfad', 'form', t ->> 'form') order by o)
          from jsonb_array_elements(public.d5_schreib_zeile_spec(d.schluessel) -> 'teile') with ordinality x(t, o)),
       'D5'
  from (values ('stammdaten',   'app:stammdaten',      '^app:stammdaten$'),
               ('verwaltung',   'state:verwaltung',    '^state:verwaltung$'),
               ('personalakte', 'state:personalakte',  '^state:personalakte$'),
               ('qualis',       'state:qualis',        '^state:qualis$'),
               ('fuhrpark',     'state:fuhrpark',      '^state:fuhrpark$'),
               ('dispoprofile', 'state:dispoprofiles', '^state:dispoprofiles$')) d(domaene, schluessel, muster)
on conflict (domaene) do update set muster = excluded.muster, spec = excluded.spec, los = excluded.los;
