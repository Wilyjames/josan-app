-- ============================================================
--  M2.s-flotte / M2.chef-serveur · 11.11.2026 · S-FLOTTE-08 — l'ÉTAT DE LA
--  KAUTION suit les montants de la Miete. GREFFE sur le lot J (109100).
--
--  POURQUOI CETTE MIGRATION. s-flotte avait posé sa propre part Dispo de
--  state:material (422000, montants ; 422200, état de la Kaution) derrière la
--  ligne app_state_lesematrix.scharf. Le lot J 20261111109100 (geld_sicht) pose
--  la MÊME chose, plus large (montants, nebenkosten entières, Mietschein
--  anhangId/anhangName ; droit material.miete_geld|schreiben.material), derrière
--  read_from["geld_sicht.material"]. Les deux se marchaient dessus (même ligne
--  de matrice, même clé de spec). 422000 et 422200 n'ont JAMAIS été posées : elles
--  sortent du wagon. Il ne reste à poser que ce qui MANQUE au lot J : l'état de
--  la Kaution (S-FLOTTE-08) — miete[].kautionErstattet, et les lignes de
--  journal miete_kaution_erstattet / miete_kaution_offen, dont l'action même
--  dit l'état (retirées entières).
--
--  CE QUE FAIT CETTE MIGRATION. geld_sicht_abgleichen() (lot J) porte sa règle
--  dans une constante v_regel ; elle la pose EIN et la retire AUS. On greffe,
--  sur le corps EN PLACE (pg_get_functiondef), deux règles de plus à la fin de
--  v_regel.ohne, au même droit que le lot J. Rien d'autre ne change dans la
--  fonction. Motif absent : arrêt ; déjà greffé : sauté (rejouable).
--  Puis geld_sicht_abgleichen() est rappelée : AUS (défaut), elle ne touche rien ;
--  EIN, elle remplace la règle posée par la règle complète.
--
--  INTERRUPTEUR : celui du lot J, read_from["geld_sicht.material"] = "ein"
--  (fiche docs/schalter/geld-sicht.md). AUS = rien ne change, à l'octet.
--  Aucun droit créé ni retiré ; aucune donnée métier touchée ; à l'écriture par
--  la part, « entfernen » et « ohne » remettent depuis la valeur du serveur.
--  Banc : src/__tests__/m2-s-flotte/s-flotte-08-miete-kaution-stand-pglite.test.js.
--  RETOUR : la règle suit l'interrupteur ; pour retirer la greffe, redéfinir
--  geld_sicht_abgleichen depuis 20261111109100.
-- ============================================================

do $greffe$
declare
  v_def   text;
  v_motiv constant text := '["audit", "*", "nachher", "endkosten"]]}]}''::jsonb;';
  v_neu   constant text := '["audit", "*", "nachher", "endkosten"]]},
         {"recht": "material.miete_geld|schreiben.material",
          "pfade": [["miete", "*", "kautionErstattet"]]},
         {"recht": "material.miete_geld|schreiben.material",
          "entfernen": {"pfad": ["audit"], "wenn_eines": [{"aktion": "miete_kaution_erstattet"}, {"aktion": "miete_kaution_offen"}]}}]}''::jsonb;';
  v_n int;
begin
  -- sans le lot J (monde « avant » de ses bancs) : rien à greffer, rien à poser — la règle n'existe pas.
  -- En Production, 109100 est posée avant (train 32b) ; l'ordre est tenu par la version.
  if to_regprocedure('public.geld_sicht_abgleichen()') is null then
    raise notice '422400 : geld_sicht_abgleichen() absente (lot J non posé) — greffe sans objet';
    return;
  end if;
  v_def := pg_get_functiondef('public.geld_sicht_abgleichen()'::regprocedure);
  if strpos(v_def, 'kautionErstattet') > 0 then
    return;   -- déjà greffé
  end if;
  v_n := (length(v_def) - length(replace(v_def, v_motiv, ''))) / length(v_motiv);
  if v_n <> 1 then
    raise exception '422400 : motif de fin de v_regel trouvé % fois dans geld_sicht_abgleichen (attendu 1) — corps changé, relire la greffe', v_n;
  end if;
  execute replace(v_def, v_motiv, v_neu);
end
$greffe$;

do $abgleich$ begin if to_regprocedure('public.geld_sicht_abgleichen()') is not null then perform public.geld_sicht_abgleichen(); end if; end $abgleich$;
