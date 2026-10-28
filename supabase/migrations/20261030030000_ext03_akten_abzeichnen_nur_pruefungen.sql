-- =============================================================================
-- EXT-03 · 28.10.2026 — R35 : ABZEICHNEN TOUCHE `pruefungen`, ET RIEN D'AUTRE.
-- =============================================================================
-- Règle R35 (lot EXT-03, QM / Audit) : le QM ne supprime ni ne modifie le
-- dossier d'un autre ; abzeichnen ne lui donne que les `pruefungen`.
--
-- MESURÉ (banc src/__tests__/ext03/r35-akten-abzeichnen-nur-pruefungen-pglite.test.js,
-- rouge sans cette migration) : 20261028030900 et 20261029170000 ouvrent la
-- CLÉ state:akten au domaine `checkliste_abzeichnen` (« le serveur ne voit que
-- la clé »). Un compte qm, einsatzleiter ou material pouvait donc, par l'API,
-- retirer un dossier du registre ou en réécrire la Baustelle — la porte du
-- client (aktenRepository.punktGeprueft) n'écrit que `pruefungen`, le serveur
-- acceptait tout.
--
-- LA CORRECTION, PAR LE MOTEUR DE R3.2 (20261028020000, « RLS-Felder ») :
--   · groupe `ganz`       : le domaine `projekte` (la porte `setzen`) et
--     config.write (restauration / sortie d'usine) — le registre entier ;
--   · groupe `abzeichnen` : le domaine `checkliste_abzeichnen` — dans chaque
--     dossier (identité `nummer`), le seul champ `pruefungen`.
-- Un dossier ajouté ou retiré par un porteur du seul `abzeichnen` reste tel
-- que la base le porte ; une écriture qui ne change rien de SA part est
-- refusée (42501). Aucun droit retiré, aucun ajouté. Rejouable ; sans le
-- moteur de 20261028020000 (tables absentes), la migration se tait.
-- ROLLBACK :
--   delete from public.app_state_feldprojektion where grundschluessel = 'state:akten';
--   delete from public.app_state_feldgruppe where grundschluessel = 'state:akten';
-- =============================================================================

do $do$
begin
  if to_regclass('public.app_state_feldgruppe') is null or to_regclass('public.app_state_feldprojektion') is null then
    raise notice 'ext03 state:akten : moteur des Feldprojektionen absent (20261028020000), rien n est pose';
    return;
  end if;

  insert into public.app_state_feldgruppe (grundschluessel, gruppe, bereiche, rechte, notiz) values
  ('state:akten', 'ganz', '{projekte}', '{config.write}',
   'EXT-03 R35 : le registre des Akten entier (aktenRepository.setzen, restauration).'),
  ('state:akten', 'abzeichnen', '{checkliste_abzeichnen}', '{}',
   'EXT-03 R35 : abzeichnen = eintraege[nummer].pruefungen, rien d autre (aktenRepository.punktGeprueft).')
  on conflict (grundschluessel, gruppe) do update
    set bereiche = excluded.bereiche, rechte = excluded.rechte, oeffnet = excluded.oeffnet, notiz = excluded.notiz;

  insert into public.app_state_feldprojektion (grundschluessel, form, leer, notiz) values
  ('state:akten',
   '{"p":"objekt","rest":{"g":"-"},"sonst":{"g":"-"},
     "teile":{"eintraege":{"p":"liste","id":"nummer","sonst":{"g":"-"},
       "element":{"p":"objekt","rest":{"g":"-"},"sonst":{"g":"-"},
         "teile":{"pruefungen":{"g":"abzeichnen"}}}}}}',
   '{"eintraege":[]}',
   'EXT-03 R35 : dossiers par nummer ; abzeichnen ne porte que pruefungen.')
  on conflict (grundschluessel) do update set form = excluded.form, leer = excluded.leer, notiz = excluded.notiz;
end
$do$;
