-- =============================================================================
-- gf38 L5 (13.11.2026, M3.gf38) — LA CLÉ state:gfleitlinien A SA LIGNE DE LECTURE
-- DANS app_state_lese_rest. RIEN N'EST RETIRÉ. Numéro : A.mig (bus …da2a),
-- décision M1.ba-24 (…v29v, point 2) : une migration NEUVE, la 20261113432570
-- n'est pas touchée.
-- =============================================================================
-- Le défaut mesuré (banc m2-audit-serveur/aus-06, « EIN : personne ne perd une
-- clé connue ») : la 432570 inscrit state:gfleitlinien dans
-- app_state_schreibmatrix, donc dans l'univers des clés connues. Mais la clé
-- n'avait pas de ligne dans app_state_lese_rest (AUS-06, 20261111429500). Avec
-- read_from["app_state.lesbar_ohne_else"]="ein", une clé sans ligne est FERMÉE
-- en lecture : même le master l'aurait perdue.
--
-- LA LIGNE : ('state:gfleitlinien', '*') — '*' = tout profil Dispo (commentaire
-- de la table), c'est-à-dire ce que la clé donne aujourd'hui sous AUS. Sous AUS
-- rien ne change ; sous EIN la clé reste lisible comme aujourd'hui (AUS = EIN).
-- Aucune table, aucune fonction, aucune policy, aucun DELETE. Rejouable.
--
-- ROLLBACK : aucun DELETE (règle de la maison). La ligne reste inerte tant que
-- l'interrupteur app_state.lesbar_ohne_else est AUS (défaut).
-- =============================================================================
do $do$
begin
  if to_regclass('public.app_state_lese_rest') is not null then
    insert into public.app_state_lese_rest (muster, permission, notiz)
    values ('state:gfleitlinien', '*',
            'gf38 L5 13.11.2026 : la vision de la GF, lisible par tout profil Dispo comme toute clé state: (AUS = EIN) ; inchangée.')
    on conflict (muster) do nothing;
  end if;
end
$do$;
