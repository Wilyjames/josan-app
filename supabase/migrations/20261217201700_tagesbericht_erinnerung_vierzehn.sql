-- =============================================================================
-- 20261217201700 · C8 K5 (REPRISE, 17.12.2026) — la Lohnbuchhaltung est un profil du bureau : elle est relancée pour SON
-- Tagesbericht comme les 13 autres (décision du 17.12). Delta de 20261217201600 : signale_v2_plan.profile de
-- tagesbericht_erinnerung passe de 13 à 14 profils (+ lohn), par égalité depuis la liste exacte posée par 201600 ; une valeur
-- réglée autrement n'est pas touchée. Rejouable. Aucun effet sur l'envoi : le serveur relançait déjà Lohn (compte disposition,
-- tagesbericht_auto_glocke_1128 → notification_upsert « konto:<id> ») ; la liste ne joue que pour les cloches « dispo:<profil> ».
-- Catalogue jumeau_katalog_1216 : inchangé — la porte du catalogue (katalog-sql, règle paie) n'y écrit jamais « lohn ».
-- Aucune donnée ni fonction de paie lue ou touchée. À jouer APRÈS 20261217201600.
-- Inverse : supabase/rollback/20261217201700_tagesbericht_erinnerung_vierzehn_inverse.sql.
-- =============================================================================
do $tblohn$
begin
  if to_regclass('public.signale_v2_plan') is null then return; end if;
  update public.signale_v2_plan as p set profile = array['teamleiter', 'master', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'material', 'lnb', 'projektmanager', 'qm', 'lohn']::text[]
   where p.typ = 'tagesbericht_erinnerung' and p.profile = array['teamleiter', 'master', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'material', 'lnb', 'projektmanager', 'qm']::text[];
end
$tblohn$;
