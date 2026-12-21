-- =============================================================================
-- L3 · 20.11.2026 — LA WÄCHTER-UHR S'ALLUME (waechter_uhr.aktiv = true).
-- Ordre du propriétaire, 20.11 ~23:27Z : « Oui allume L3 » (DECISIONS-PROPRIETAIRE).
-- =============================================================================
-- CE QUI EXISTAIT : la table public.waechter_uhr (20261031122000, W1K.2), son
--  tick waechter_uhr_ticken() et le job pg_cron « waechter-uhr » (*/5) sont en
--  place depuis le 31.10. Tant que aktiv = false, le tick rend « aus » et
--  n'écrit rien. Cette migration ne fait QUE lever ce schalter.
--
-- CE QUE LE TICK FAIT ENSUITE, toutes les 5 minutes, même sans navigateur ouvert :
--   ① dokumente_ablauf_pruefen() : aux paliers J-60 / J-30 / J-7 d'un document,
--      une cloche à la Verwaltung (même quelle_id que la cloche du navigateur :
--      jamais de jumeau) et à l'Einsatzleiter, plus une Erinnerung ;
--   ② erinnerungen_verarbeiten() : un rappel échu va au destinataire et aux
--      Einsatzplaner, puis, sans réaction, il remonte au rôle d'escalade ;
--   ③ event_log_partitionen_vorbereiten(3) : rien de visible.
--  Mesuré en prod le 20.11 avant l'ordre : 0 Erinnerung en attente, 0 document
--  pile à un palier ce jour-là ; 81 documents expirent dans les 60 jours.
--
-- CE QU'ELLE NE FAIT PAS : `uebernommen` reste VIDE. Le navigateur garde ses
--  quatre familles de cloches (le CHECK waechter_uhr_nichts_uebernommen,
--  20261108250200, l'impose) : jamais deux cloches pour la même chose. Aucun
--  droit, aucune clé read_from, aucune ligne effacée.
--
-- GARDE : si la ligne porte déjà une famille dans `uebernommen`, la migration
--  S'ARRÊTE (23514) : un humain décide d'abord.
-- Rejouable : la ligne déjà allumée n'est pas réécrite.
-- RETOUR (jamais de DELETE) :
--   update public.waechter_uhr set aktiv = false, geaendert_am = now() where id = 1;
-- Banc : src/__tests__/t44-l3/l3-waechter-uhr-aktiv-pglite.test.js
-- =============================================================================
do $do$
begin
  if to_regclass('public.waechter_uhr') is null then
    return;
  end if;
  if exists (select 1 from public.waechter_uhr where uebernommen <> '{}'::text[]) then
    raise exception 'waechter_uhr.uebernommen ist nicht leer: erst entscheiden, dann die Uhr einschalten'
      using errcode = '23514';
  end if;
  update public.waechter_uhr
     set aktiv = true,
         geaendert_am = now()
   where id = 1
     and not aktiv;
end
$do$;
