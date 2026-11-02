-- ============================================================
--  R35 · 28.10.2026 — #11 : UNE GRAPPE QUI GRANDIT AGRANDIT SON AKTE.
--
--  Freigabe : le Inhaber, directement dans la session Vorlagen (28.10.2026,
--  « ok u as mon approbation »), sur la proposition #11.
--
--  20261029170100 donnait au domaine `akte` (les quatorze profils) le droit de
--  CRÉER une Akte, jamais d'en modifier une (`nur_neu`). Or
--  `akteKonsolidieren` rattache une grappe qui a grandi (nouvelle A-Nummer,
--  nouveau nom) à l'Akte existante : il ÉLARGIT `schluessel` et date
--  `geaendertAm`. Sans `projekte`, ce geste était refusé par le serveur
--  (banc r35 « Grenze »).
--
--  La règle, et rien de plus : sur une Akte existante, le domaine `akte` peut
--  AJOUTER des clés à `schluessel` (aucune retirée) et poser `geaendertAm`.
--  Tout autre champ reste `gleich` : ni titre, ni Baustelle, ni Kunde, ni
--  pruefungen, ni Akte retirée. `nur_neu` et `kein_weg` restent.
--  Rejouable : une mise à jour à valeur fixe.
-- ============================================================
do $r35b$
begin
if to_regclass('public.app_state_teilrecht') is null then return; end if;
update public.app_state_teilrecht
   set regel = '{"form":"objekt","rest":{"form":"weg"},"teile":{
     "eintraege":{"form":"liste","id":"nummer","neu":"immer","nur_neu":true,"kein_weg":true,
       "fremd":{"form":"objekt","rest":{"form":"gleich"},"teile":{
         "schluessel":{"form":"liste","neu":"immer","kein_weg":true},
         "geaendertAm":{"form":"frei"}}}}}}'::jsonb,
       notiz = 'Akte anlegen (aktenRepository.konsolidieren) : ein neuer Eintrag ; eine bestehende Akte wächst nur um Schlüssel (+ geaendertAm) ; keiner entfernt.'
 where grundschluessel = 'state:akten' and bereich = 'akte' and recht is null;
end $r35b$;
