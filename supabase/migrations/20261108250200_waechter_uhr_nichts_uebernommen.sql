-- =============================================================================
-- LAUF 4 · B.k5 · lot ma-heute-srv — LA LISTE « uebernommen » DE LA WÄCHTER-UHR
-- RESTE VIDE (08.11.2026 ; décision de Wilfrid via B, 03:40Z ; trou latent signalé
-- par C.rel-trig, yni5 ; plage de B 20261108250000-250999, renumérotable par A).
-- =============================================================================
-- LE TROU : public.waechter_uhr.uebernommen (20261031122000, W1K.2) dit au
--  navigateur quelles familles de cloches le SERVEUR mène ; une famille qui y
--  figure SE TAIT dans le navigateur (waechter_uhr_stand() →
--  modules/notifications/waechterUhr.js). Or waechter_uhr_ticken() ne mène
--  AUCUNE des quatre familles (il lance dokumente_ablauf_pruefen,
--  erinnerungen_verarbeiten, event_log_partitionen_vorbereiten — vérifié dans
--  20261031122000, 20261103180360, 20261105040300). Une seule ligne
--  `update … set uebernommen = array['ks-beleg-mahnung']` ferait donc taire
--  les relances Tank dans le navigateur, sans que personne ne les envoie.
--  Le CHECK existant (waechter_uhr_familien) n'interdit qu'un NOM inconnu.
--
-- CE QUE FAIT CETTE MIGRATION : un CHECK de plus, waechter_uhr_nichts_uebernommen :
--  uebernommen = '{}'. Le schalter `aktiv` et le pouls ne changent pas.
--  Le jour où le serveur mènera vraiment une famille, la migration qui l'écrit
--  retirera ce CHECK (ou l'élargira à CETTE famille), dans le même passage.
-- AVANT : si la ligne de la base porte déjà une famille, la migration S'ARRÊTE
--  avec un message clair (pas de NOT VALID silencieux) : un humain décide.
-- Rejouable : drop constraint if exists, puis add.
-- ROLLBACK :
--   alter table public.waechter_uhr drop constraint if exists waechter_uhr_nichts_uebernommen;
-- Banc : src/__tests__/ma-heute-srv/waechter-uhr-nichts-uebernommen-pglite.test.js
-- =============================================================================

do $do$
begin
  if to_regclass('public.waechter_uhr') is null then
    return;
  end if;
  if exists (select 1 from public.waechter_uhr where uebernommen <> '{}'::text[]) then
    raise exception 'waechter_uhr.uebernommen ist nicht leer (%): der Server führt keine dieser Familien — erst leeren, dann diese Migration',
      (select array_to_string(uebernommen, ', ') from public.waechter_uhr where id = 1)
      using errcode = '23514';
  end if;
  alter table public.waechter_uhr drop constraint if exists waechter_uhr_nichts_uebernommen;
  alter table public.waechter_uhr add constraint waechter_uhr_nichts_uebernommen
    check (uebernommen = '{}'::text[]);
end
$do$;

comment on constraint waechter_uhr_nichts_uebernommen on public.waechter_uhr is
  'B.k5 (08.11.2026, Wilfrid / C.rel-trig yni5) : waechter_uhr_ticken() ne mène aucune famille de cloches ; '
  'en inscrire une la ferait taire dans le navigateur sans relève. À retirer par la migration qui fera mener une famille au serveur.';
