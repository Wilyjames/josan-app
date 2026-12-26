-- =============================================================================
-- 20261226011100_unbeantwortet_drei_einsatzleitung_1226.sql — MA-TELEFON (26.12.2026, numéro et ordre de COORD).
-- « Unbeantwortet: Schicht-Bestätigung steht aus », « … Tankbeleg fehlt » et « … Leistungsnachweis korrigieren » partaient au rôle « einsatzplaner »,
--   qu'aucun compte ne porte (0 dans les deux bases, compté par COORD) : elles ne sonnaient chez personne.
-- Elles vont à l'Einsatzleitung, par la même règle que les documents (20261226010900) : Träger choisi, sinon profil principal, sinon deuxième profil ;
--   un compte éteint ou un Testkonto ne les reçoit pas (team_dispo_konto). Une cloche par rappel et par personne.
-- CE QUI NE CHANGE PAS : le rappel à la personne elle-même, les documents, l'escalade, les étapes, les délais, le journal, les droits.
-- Rien n'est rattrapé : seul un rappel qui arrive à échéance après la pose sonne.
-- GARDE : après 20261224015200 ; le corps vivant doit être celui attendu (md5, sans \r), sinon tout s'arrête. Fonction absente : un mot, rien d'autre. Aucune table, aucune clé, aucune ligne. Rejouable.
-- RETOUR : pour défaire 20261224015100 ou 015200, défaire d'abord celle-ci.
-- PAIE : aucun lien. INVERSE : supabase/rollback/20261226011100_unbeantwortet_drei_einsatzleitung_1226_inverse.sql · BANC : src/__tests__/unbeantwortet-1226/unbeantwortet-drei-pglite.test.js
-- =============================================================================
do $mig$
declare r record; v text; v_def text; f regprocedure := to_regprocedure('public.erinnerungen_verarbeiten()');
begin
  if f is null then raise notice '011100 : public.erinnerungen_verarbeiten() absente — rien'; return; end if;
  select md5(replace(p.prosrc, chr(13), '')) into v from pg_catalog.pg_proc p where p.oid = f;
  if v = 'af836cf9c652b756740b4bb8bd29c729' then return; end if;   -- déjà fait
  if v <> 'ba3459b98ca1348818e2f950cdd8e9a4' then raise exception '011100 : le corps vivant de public.erinnerungen_verarbeiten() n''est pas celui attendu (%) — rien n''est changé', v using errcode = 'P0001'; end if;
  v_def := replace(pg_get_functiondef(f), chr(13), '');
  for r in select * from (values
    (0, $x$      -- Rappel à l'empfänger + visibilité Einsatzplaner.
$x$, $y$      -- Rappel à l'empfänger + visibilité Einsatzleitung (20261226011100).
$y$),
    (1, $x$      perform public.benachrichtige_rolle(
        'einsatzplaner', 'erinnerung_offen', 'wichtig',
        format('Unbeantwortet: %s', v_titel),
        'Erinnerung verschickt — Eskalation bei weiterer Nichtreaktion.',
        r.ref_tabelle, r.ref_id
      );
$x$, $y$      perform public.benachrichtige_profil(   -- 20261226011100 : à l'Einsatzleitung (Träger choisi, sinon profil principal, sinon deuxième profil) ; « einsatzplaner » n'est le rôle de personne
        k, 'erinnerung_offen', 'wichtig',
        format('Unbeantwortet: %s', v_titel),
        'Erinnerung verschickt — Eskalation bei weiterer Nichtreaktion.',
        r.ref_tabelle, r.ref_id
      ) from unnest(public.zwilling_hauptprofil_konten('einsatzleiter')) k where public.team_dispo_konto(k);
$y$)) z(nr, von, nach) order by z.nr loop
    if length(v_def) - length(replace(v_def, r.von, '')) <> length(r.von) then raise exception '011100 : une ligne n''est pas exactement une fois là' using errcode = 'P0001'; end if;
    v_def := replace(v_def, r.von, r.nach);
  end loop;
  execute v_def;
  select md5(replace(p.prosrc, chr(13), '')) into v from pg_catalog.pg_proc p where p.oid = f;
  if v <> 'af836cf9c652b756740b4bb8bd29c729' then raise exception '011100 : le corps écrit n''est pas celui prévu (%)', v using errcode = 'P0001'; end if;
end $mig$;
