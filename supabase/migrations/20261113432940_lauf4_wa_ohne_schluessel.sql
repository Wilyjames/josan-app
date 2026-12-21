-- =============================================================================
-- LAUF 4 · ma-erreichbarkeit · TOUR 9 (06.11.2026) — state:wa_ohne : LA LISTE DES
-- CELLULES ORPHELINES À L'ENVOI A SA PROPRE CLÉ.
-- =============================================================================
-- POURQUOI. Le tour 8 (m1) écrivait, à côté de chaque clé d'envoi « <tag>_<nom> »
--  de state:wa, la liste des cellules sans destinataire au moment de l'envoi :
--  « ohne:<tag>_<nom> » = « b0:t2:p1,… ». Mesure prod du coordinateur (06.11,
--  lecture seule) : app_config.kv_spiegel.wa = « an ». Le miroir kvs_wa
--  (20261027010700) découpe chaque clé de state:wa au premier « _ » : la liste
--  devenait une ligne wochenplan_versand de semaine « ohne:<tag> ». Décision du
--  coordinateur (option a) : la liste vit dans state:wa_ohne { <tag>_<nom>: liste }.
--  Aucun miroir ne la copie (pas de domaine kv_spiegel pour elle) ; la relecture
--  par tables de state:wa et sa parité restent exactes.
--
-- CE QUE CE FICHIER POSE : une seule ligne de réglage.
--  app_state_schreibmatrix_ergaenzung('state:wa_ohne') = le MÊME droit que
--  state:wa (qui écrit l'envoi écrit sa liste ; S1 20261103180000 : « clé sans
--  ligne → false » quand schreiben_scharf est EIN).
--  Lecture : la Dispo lit comme toute clé Dispo (app_state_lesbar) ; le
--  Mitarbeiter NE la lit PAS — elle n'est ni dans app_state_ma_leseliste, ni
--  dans eigen_spec, ni dans ma_schreibregel (app_state_ma_lesen_urteil → false).
--  Aucune projection MA : il n'en a pas besoin (l'écran MA ne lit pas l'envoi).
--  Le lecteur serveur est bestaetigung_erinnern (20261106150200, SECURITY DEFINER).
--
-- NON TOUCHÉ : kvs_wa, kvs_wa_paritaet, kv_lese_quellen, app_state_lesbar, les
--  policies, les tables. IDEMPOTENT (on conflict do update).
-- ORDRE : après 20261103180000 (la table) ; indépendant de 120600 / 150200, mais
--  à poser AVANT le client du tour 9 (sans elle, l'écriture de state:wa_ohne est
--  refusée : le client ne pose alors PAS les clés d'envoi, les cellules restent
--  « à envoyer », rien de faux ne s'écrit).
-- ROLLBACK :
--   delete from public.app_state_schreibmatrix_ergaenzung where muster = 'state:wa_ohne';
-- Banc : src/__tests__/ma-erreichbarkeit/tour9-wa-ohne-kv-spiegel-pglite.test.js
-- =============================================================================

-- Garde : une base sans la table de S1 (bancs qui l'écartent) ne lève pas ; la prod l'a.
do $do$
begin
  if to_regclass('public.app_state_schreibmatrix_ergaenzung') is null then
    raise notice '20261106150500 : app_state_schreibmatrix_ergaenzung absente (S1 non posée) — rien à faire';
    return;
  end if;
  insert into public.app_state_schreibmatrix_ergaenzung (muster, recht, notiz) values
    ('state:wa_ohne',
     coalesce((select e.recht from public.app_state_schreibmatrix_ergaenzung e where e.muster = 'state:wa'),
              'schreiben.bestaetigung|schreiben.plan|plan.write|schreiben.verwaltung|sonder.wa_bestaetigen'),
     'LAUF 4 · ma-erreichbarkeit tour 9 (20261106150500) : liste des cellules orphelines à l''envoi (m1), même droit que state:wa ; MA fermé.')
  on conflict (muster) do update set recht = excluded.recht, notiz = excluded.notiz;
end
$do$;
