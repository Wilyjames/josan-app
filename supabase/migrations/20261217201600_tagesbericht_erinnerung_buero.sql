-- =============================================================================
-- 20261217201600 · C8 K4 (REPRISE, 17.12.2026) — Chefin : « seuls les profils du bureau donnent les Tagesberichte ».
-- Le signal tagesbericht_erinnerung porte les profils du bureau qui ont la page « Mein Tagesbericht » (src/modules/tagesbericht/
-- schalter.js tagesberichtMenue : profil principal d'un compte disposition ; serveur tagesbericht_konto, 20261124210000:284),
-- sans la Geschäftsführung (20261127110000 tagesbericht_schreibt), avec Lohn (décision du 17.12 ; le catalogue l'écarte : paie) ; pas du catalogue
-- d2_tagesbericht_tagesbericht_schreiben#1 (profil teamleiter + 12 en « auch », régénéré par script depuis d2-korrekturen.json).
-- Effet sur l'envoi : AUCUN — la cloche du serveur (tagesbericht_auto_glocke_1128 → notification_upsert) est adressée
-- « konto:<id> » à la personne qui doit écrire, jamais « dispo:<profil> » ; la liste des profils ne sert qu'aux cloches de
-- profil (signale_v2_vor_einfuegen). Chacun reste relancé pour SON rapport.
-- Pour les bases POSÉES (20261216300000 régénérée pour les bases neuves) : la colonne profile, par égalité sur typ, seulement
-- depuis la liste vide de K2 (une valeur réglée autrement n'est pas touchée). À jouer APRÈS 20261217201500. Rejouable.
-- Le catalogue jumeau_katalog_1216 des bases posées : les 6 lignes du même Ablauf, par la clé, seulement si elles portent encore
-- le profil mitarbeiter sans « auch ».
-- Inverse : supabase/rollback/20261217201600_tagesbericht_erinnerung_buero_inverse.sql.
-- =============================================================================
do $tbbuero$
begin
  if to_regclass('public.signale_v2_plan') is not null then
    update public.signale_v2_plan as p set profile = array['teamleiter', 'master', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'material', 'lnb', 'projektmanager', 'qm', 'lohn']::text[]
     where p.typ = 'tagesbericht_erinnerung' and p.profile = '{}'::text[];
  end if;
  if to_regclass('public.jumeau_katalog_1216') is not null then
    update public.jumeau_katalog_1216 as k set profil = 'teamleiter', auch = array['master', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung', 'material', 'lnb', 'projektmanager', 'qm']::text[]
     where k.ablauf_id = 'd2_tagesbericht_tagesbericht_schreiben' and k.nr between 1 and 6
       and k.profil = 'mitarbeiter' and k.auch = '{}'::text[];
  end if;
end
$tbbuero$;
