-- =============================================================================
--  M2.s-droits · S-DROITS-02 (11.11.2026) — neuf tables MIROIR du KV (domaines verwaltung,
--  stammdaten, einsatzsteuerung) ne s'écrivent plus en REST : seul leur déclencheur les remplit.
--  DERRIÈRE UN INTERRUPTEUR, STANDARD AUS (porte « e42_42 » de app_state_c15_schalter).
-- =============================================================================
--  CE QUI A ÉTÉ MESURÉ (matrice docs/PREUVES-1111/MATRICE-RLS-1111.md ; INFO de M2.s-realtime) :
--  ces tables portent `kv_version` et sont remplies par des fonctions SECURITY DEFINER
--  (kvs_verwaltung, kvs_verwaltung_dokumente, kvs_personalakte_zugriffe, kvs_verf, kvs_elkontrolle,
--  kvs_wa, kvs_erinner, kvs_psaq, et leurs uebernahme_*) depuis app_state. Le client n'y écrit
--  jamais (grep de src, hors bancs). Mais leurs policies « ALL » laissent un profil qui a le droit
--  nommé INSÉRER, MODIFIER et SUPPRIMER une ligne par REST : le miroir diverge du blob sans
--  bruit, et une suppression directe ne laisse aucune trace (règle « on archive, jamais de DELETE »).
--    ma_dokumente, dokument_typen (dokumente.write) · urlaub_konto (urlaub.write) ·
--    medizinisch_zugriffe (insert) · ma_verfuegbarkeit (presence.write, et le MA sur ses lignes) ·
--    einsatz_kontrollen, psa_quittungen (durchfuehrung.write) · wochenplan_versand (plan.anlegen) ·
--    bestaetigung_erinnerungen (plan.write).
--  CE QUE FAIT CE FICHIER : trois policies RESTRICTIVES (insert, update, delete) par table, vraies
--  tant que la porte est AUS. Porte EIN : `authenticated` n'écrit plus ces tables en direct. Les
--  déclencheurs (SECURITY DEFINER, propriétaire de la table) ne passent pas par la RLS : le miroir
--  se remplit comme avant. La LECTURE ne change pas.
--  ROLLBACK : update public.app_state_c15_schalter set scharf = false where tuer = 'e42_42';
-- =============================================================================

insert into public.app_state_c15_schalter (tuer, scharf, notiz) values
  ('e42_42', false, 'M2.s-droits S-DROITS-02 (11.11.2026) : 9 tables miroir du KV (verwaltung, stammdaten, einsatzsteuerung) ne s ecrivent plus en REST, seul le declencheur les remplit. Standard AUS. Fiche docs/schalter/spiegel-nur-trigger.md.')
on conflict (tuer) do nothing;

do $$
declare
  t text;
  c text;
begin
  foreach t in array array['ma_dokumente', 'dokument_typen', 'urlaub_konto', 'medizinisch_zugriffe', 'ma_verfuegbarkeit',
                           'einsatz_kontrollen', 'psa_quittungen', 'wochenplan_versand', 'bestaetigung_erinnerungen'] loop
    if to_regclass('public.' || t) is null then
      raise notice 'S-DROITS-02 : % absente ici', t;
      continue;
    end if;
    foreach c in array array['insert', 'update', 'delete'] loop
      execute format('drop policy if exists spiegel_nur_trigger_%s on public.%I', c, t);
      if c = 'insert' then
        execute format('create policy spiegel_nur_trigger_insert on public.%I as restrictive for insert to authenticated '
                       'with check (not (select public.c15_tuer_zu(''e42_42'')))', t);
      else
        execute format('create policy spiegel_nur_trigger_%s on public.%I as restrictive for %s to authenticated '
                       'using (not (select public.c15_tuer_zu(''e42_42'')))', c, t, c);
      end if;
    end loop;
  end loop;
end $$;
