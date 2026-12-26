-- Inverse de 20261226011100_unbeantwortet_drei_einsatzleitung_1226.sql : le corps d'avant, à l'octet. Les cloches déjà envoyées restent. Rejouable.
do $mig$
declare r record; v text; v_def text; f regprocedure := to_regprocedure('public.erinnerungen_verarbeiten()');
begin
  if f is null then raise notice '011100 inverse : public.erinnerungen_verarbeiten() absente — rien'; return; end if;
  select md5(replace(p.prosrc, chr(13), '')) into v from pg_catalog.pg_proc p where p.oid = f;
  if v = 'ba3459b98ca1348818e2f950cdd8e9a4' then return; end if;   -- déjà fait
  if v <> 'af836cf9c652b756740b4bb8bd29c729' then raise exception '011100 inverse : le corps vivant de public.erinnerungen_verarbeiten() n''est pas celui attendu (%) — rien n''est changé', v using errcode = 'P0001'; end if;
  v_def := replace(pg_get_functiondef(f), chr(13), '');
  for r in select * from (values
    (0, $x$      -- Rappel à l'empfänger + visibilité Einsatzleitung (20261226011100).
$x$, $y$      -- Rappel à l'empfänger + visibilité Einsatzplaner.
$y$),
    (1, $x$      perform public.benachrichtige_profil(   -- 20261226011100 : à l'Einsatzleitung (Träger choisi, sinon profil principal, sinon deuxième profil) ; « einsatzplaner » n'est le rôle de personne
        k, 'erinnerung_offen', 'wichtig',
        format('Unbeantwortet: %s', v_titel),
        'Erinnerung verschickt — Eskalation bei weiterer Nichtreaktion.',
        r.ref_tabelle, r.ref_id
      ) from unnest(public.zwilling_hauptprofil_konten('einsatzleiter')) k where public.team_dispo_konto(k);
$x$, $y$      perform public.benachrichtige_rolle(
        'einsatzplaner', 'erinnerung_offen', 'wichtig',
        format('Unbeantwortet: %s', v_titel),
        'Erinnerung verschickt — Eskalation bei weiterer Nichtreaktion.',
        r.ref_tabelle, r.ref_id
      );
$y$)) z(nr, von, nach) order by z.nr loop
    if length(v_def) - length(replace(v_def, r.von, '')) <> length(r.von) then raise exception '011100 inverse : une ligne n''est pas exactement une fois là' using errcode = 'P0001'; end if;
    v_def := replace(v_def, r.von, r.nach);
  end loop;
  execute v_def;
  select md5(replace(p.prosrc, chr(13), '')) into v from pg_catalog.pg_proc p where p.oid = f;
  if v <> 'ba3459b98ca1348818e2f950cdd8e9a4' then raise exception '011100 inverse : le corps écrit n''est pas celui prévu (%)', v using errcode = 'P0001'; end if;
end $mig$;
