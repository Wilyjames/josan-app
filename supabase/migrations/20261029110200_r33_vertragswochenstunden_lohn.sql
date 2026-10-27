-- =============================================================================
-- R3.3 · Etappe 2 (27.10.2026) — LES HEURES HEBDOMADAIRES DU CONTRAT
-- APPARTIENNENT À LA LOHNBUCHHALTUNG, AUSSI AU SERVEUR
-- =============================================================================
-- DÉCISION DU PROPRIÉTAIRE (20261028040000) : « tout se fait selon le contrat
-- du mitarbeiter… ce réglage est à laisser au Lohnmanager » — droit nommé
-- `lohn.vertragsstunden_pflegen` (administrator, geschaeftsfuehrung, lohn).
--
-- BEFUND (code mesuré) : l'écran Lohn › Konditionen › Wochenstunden laut
-- Vertrag (lohn/components/VertragsWochenstunden.jsx, vertragsWochen.js
-- wochenstundenSetzen) écrit `vertragsWochenstunden` dans app:stammdaten. La
-- projection des champs de 20261028020400 ne connaissait pas ce champ : il
-- tombait dans `rest` = groupe `stamm` (master, chefin, einsatzleiter,
-- verwaltung). Le serveur refusait donc l'écriture de la Lohnbuchhaltung —
-- et l'aurait acceptée de l'Einsatzleitung ou de la Verwaltung, que le
-- client ne laisse pas faire.
--
-- LE GESTE : un groupe `vertragsstunden`, tenu par le droit nommé qui existe
-- déjà (aucune permission nouvelle, aucune saat), ouvert à la clé comme le
-- groupe `lohn` (la Lohnbuchhaltung n'a pas app:stammdaten dans la matrice) ;
-- `vertragsWochenstunden` y entre. Rien d'autre ne bouge.
--
-- REJOUABLE : on conflict / jsonb_set idempotent. Pas de fonction, pas de
-- table : le manifeste de schéma ne bouge pas.
-- ROLLBACK :
--   update public.app_state_feldprojektion set form = form #- '{teile,vertragsWochenstunden}'
--    where grundschluessel = 'app:stammdaten';
--   delete from public.app_state_feldgruppe where grundschluessel = 'app:stammdaten' and gruppe = 'vertragsstunden';
-- =============================================================================

-- Sans la projection des champs (20261028020000 / 020400 absentes — bancs qui
-- rejouent sans elles), il n'y a rien à classer : la migration se tait.
do $$
begin
  if to_regclass('public.app_state_feldgruppe') is null or to_regclass('public.app_state_feldprojektion') is null then
    return;
  end if;

  insert into public.app_state_feldgruppe (grundschluessel, gruppe, bereiche, rechte, oeffnet, notiz) values
  ('app:stammdaten', 'vertragsstunden', '{}', '{lohn.vertragsstunden_pflegen}', true,
   'R3.3 : vertragsWochenstunden (Stundenkonto nach Vertrag, Lohnbuchhaltung).')
  on conflict (grundschluessel, gruppe) do update
    set bereiche = excluded.bereiche, rechte = excluded.rechte, oeffnet = excluded.oeffnet, notiz = excluded.notiz;

  update public.app_state_feldprojektion
     set form = jsonb_set(form, '{teile,vertragsWochenstunden}', '{"g":"vertragsstunden"}'::jsonb, true)
   where grundschluessel = 'app:stammdaten'
     and jsonb_typeof(form -> 'teile') = 'object'
     and (form #> '{teile,vertragsWochenstunden}') is distinct from '{"g":"vertragsstunden"}'::jsonb;
end;
$$;
