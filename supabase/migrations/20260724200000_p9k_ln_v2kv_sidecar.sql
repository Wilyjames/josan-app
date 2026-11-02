-- =============================================================================
-- TEST 1 (13.08) — CETTE MIGRATION FAISAIT ÉCHOUER `npm run test:db`.
--
-- `supabase_realtime` est une publication PROVISIONNÉE PAR SUPABASE : elle
-- n existe pas dans un Postgres nu. Le harnais d invariants (scripts/db-test.mjs)
-- monte un PGlite en mémoire, applique les 43 migrations — et s arrêtait ici
-- avec « publication \"supabase_realtime\" does not exist ». Conséquence
-- mesurée : les douze groupes d assertions A→L (RLS, notifications, heures
-- agrégées, event_log) n étaient JAMAIS exécutés. Une suite entière dans le noir.
--
-- Les ajouts ci-dessous se gardaient déjà de `duplicate_object` ; l intention
-- d idempotence était là, elle n avait pas prévu une base sans Supabase autour.
-- Sur un vrai projet Supabase, ce bloc ne fait RIEN (la publication existe).
-- =============================================================================
do $$ begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;
end $$;

-- =============================================================================
-- 20260724200000_p9k_ln_v2kv_sidecar.sql — LN : fidélité v1 en table (24.07)
-- =============================================================================
-- Pour lire les Leistungsnachweise depuis les TABLES sans rien perdre, il faut
-- résoudre une asymétrie : l'enum ln_status v2 a 4 valeurs
-- (angefordert/eingereicht/abgelehnt/akzeptiert) alors que le KV en porte plus
-- et surtout distingue le CANAL d'arrivée : 'hochgeladen' (app), 'geprueft',
-- 'whatsapp', 'excel'. Ces trois derniers retomberaient tous sur 'akzeptiert' :
-- un aller-retour KV → tables → KV effacerait l'information « ce LN est arrivé
-- par WhatsApp / par l'Excel », que le LN-Management affiche et sur laquelle
-- reposent ses filtres.
--
-- Même parade que pour les Schichten (sidecar v2kv dans notiz) : une colonne
-- jsonb qui conserve le rec v1 EXACT. Le statut v2 reste la source des règles
-- serveur (RPC, triggers, escalade) ; v2kv garantit un round-trip sans perte
-- pour l'affichage v1.
--
-- `datei_id` (uuid → dateien) ne peut pas accueillir le fileId v1 (identifiant
-- texte du KV) : il vit dans v2kv jusqu'à la bascule des fichiers vers Storage.
-- =============================================================================

alter table public.leistungsnachweise
  add column if not exists v2kv jsonb;

comment on column public.leistungsnachweise.v2kv is
  'Rec v1 exact de state:ln ({st,quelle,fileId,fname,wer,ts,motiv…}) — round-trip sans perte : l''enum ln_status ne distingue pas le canal (hochgeladen/geprueft/whatsapp/excel).';

-- Temps réel : le LN-Management voit arriver un dépôt sans recharger.
do $$ begin
  alter publication supabase_realtime add table public.leistungsnachweise;
exception when duplicate_object then null; end $$;
