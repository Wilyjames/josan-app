-- =============================================================================
-- 20261226010900_unbeantwortet_einsatzleitung_1226.sql — MA-TELEFON (26.12.2026, numéro et ordre de COORD).
-- ① « Unbeantwortet: Dokument läuft ab » partait au rôle « einsatzplaner », qu'aucun compte ne porte (0 dans les deux bases) : elle ne sonnait chez personne.
--   Elle va à l'Einsatzleitung, par la règle de la maison (zwilling_hauptprofil_konten : Träger choisi, sinon profil principal, sinon deuxième profil) ;
--   un compte éteint ou un Testkonto ne la reçoit pas (team_dispo_konto).
-- ② n3_ereignis_starts_lesen refusait Geschäftsführung, Administrator ou Einsatzleitung portés en DEUXIÈME profil : ils sont reçus (zwilling_konto_profile) ;
--   qui porte la Direction voit tout, l'Einsatzleitung voit les Abläufe de ses fonctions, comme avant. Personne ne perd rien.
-- GARDE : le corps vivant doit être celui attendu (md5), sinon tout s'arrête. Une fonction absente : un mot, rien d'autre. Aucune table, aucune clé, aucune ligne. Rejouable.
-- PAIE : aucun lien. INVERSE : supabase/rollback/20261226010900_unbeantwortet_einsatzleitung_1226_inverse.sql · BANC : src/__tests__/unbeantwortet-1226/unbeantwortet-pglite.test.js
-- =============================================================================
do $mig$
declare s record; r record; v text; v_def text;
begin
  for s in select * from (values
    ('public.dok_eskalation_sagen_1224(uuid[], jsonb)', 'e898d6a63ce64978b686d73aa3a309c5', '2cce629ac58d14ef24554693d99b6404'),
    ('public.n3_ereignis_starts_lesen()', '0e3a4d916ab9e5e31e589e1a3149da4f', 'fff00abc6938fa946e2a19159e5f1d9d')) x(sig, alt, neu) loop
    if to_regprocedure(s.sig) is null then raise notice '010900 : % absente — rien', s.sig; continue; end if;
    select md5(replace(p.prosrc, chr(13), '')) into v from pg_catalog.pg_proc p where p.oid = to_regprocedure(s.sig);
    if v = s.neu then continue; end if;   -- déjà fait
    if v <> s.alt then raise exception '010900 : le corps vivant de % n''est pas celui attendu (%) — rien n''est changé', s.sig, v using errcode = 'P0001'; end if;
    v_def := replace(pg_get_functiondef(to_regprocedure(s.sig)), chr(13), '');
    for r in select * from (values
      (0, 'public.dok_eskalation_sagen_1224(uuid[], jsonb)', $x$  -- « Unbeantwortet » : à l'Einsatzplaner
  if v_n = 1 then
    perform public.benachrichtige_rolle('einsatzplaner', 'erinnerung_offen', 'wichtig', 'Unbeantwortet: Dokument läuft ab', 'Erinnerung verschickt — Eskalation bei weiterer Nichtreaktion.', 'ma_dokumente', p_erst[1]);
  elsif v_n > 1 then
    perform public.benachrichtige_rolle('einsatzplaner', 'erinnerung_offen', 'wichtig', format('Unbeantwortet: %s Dokumente laufen ab', v_n), 'Erinnerung verschickt — Eskalation bei weiterer Nichtreaktion.');
  end if;
$x$, $y$  -- « Unbeantwortet » : 20261226010900, à l'Einsatzleitung (Träger choisi, sinon profil principal, sinon deuxième profil) ; « einsatzplaner » n'est le rôle de personne
  if v_n > 0 then
    perform public.benachrichtige_profil(k, 'erinnerung_offen', 'wichtig', case when v_n = 1 then 'Unbeantwortet: Dokument läuft ab' else format('Unbeantwortet: %s Dokumente laufen ab', v_n) end,
        'Erinnerung verschickt — Eskalation bei weiterer Nichtreaktion.', case when v_n = 1 then 'ma_dokumente' end, case when v_n = 1 then p_erst[1] end)
      from unnest(public.zwilling_hauptprofil_konten('einsatzleiter')) k where public.team_dispo_konto(k);
  end if;
$y$),
      (1, 'public.n3_ereignis_starts_lesen()', $x$  if ich is null or not exists (select 1 from public.profiles p where p.id = ich and p.role = 'disposition' and coalesce(p.aktiv, true)
                                   and (p.drole in ('chefin', 'master', 'einsatzleiter') or public.planspiel_alles_lesen()) /* 149100 */) then
$x$, $y$  if ich is null or not exists (select 1 from public.profiles p where p.id = ich and p.role = 'disposition' and coalesce(p.aktiv, true)
                                   and (v_profile && array['chefin', 'master', 'einsatzleiter'] or public.planspiel_alles_lesen()) /* 149100 · 20261226010900 : aussi en deuxième profil */) then
$y$),
      (2, 'public.n3_ereignis_starts_lesen()', $x$  v_drole text;
$x$, $y$  v_profile text[] := public.zwilling_konto_profile(ich);   -- 20261226010900 : le profil principal et les autres
$y$),
      (3, 'public.n3_ereignis_starts_lesen()', $x$  v_drole := (select pr.drole from public.profiles pr where pr.id = ich);   -- INV : la garde est passée, le profil principal de l'appelant
$x$, $y$$y$),
      (4, 'public.n3_ereignis_starts_lesen()', $x$  if v_drole not in ('chefin', 'master') and public$x$, $y$  if not (v_profile && array['chefin', 'master']) and public$y$)) z(nr, sig, von, nach) where z.sig = s.sig order by z.nr loop
      if (length(v_def) - length(replace(v_def, r.von, ''))) <> length(r.von) then raise exception '010900 : une ligne de % n''est pas exactement une fois là', s.sig using errcode = 'P0001'; end if;
      v_def := replace(v_def, r.von, r.nach);
    end loop;
    execute v_def;
    select md5(replace(p.prosrc, chr(13), '')) into v from pg_catalog.pg_proc p where p.oid = to_regprocedure(s.sig);
    if v <> s.neu then raise exception '010900 : le corps écrit de % n''est pas celui prévu (%)', s.sig, v using errcode = 'P0001'; end if;
  end loop;
end $mig$;
