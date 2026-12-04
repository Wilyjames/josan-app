-- =============================================================================
-- 20261203001300_einladung_ms.sql — M12 (03.12.2026), lot OF-3 « Einladungen über Microsoft ». Clé auth:einladung_ms_1203 (AUS).
-- Spec : bus travail/M3/OFFENBACH-LN-MAIL-1203.md §OF-3 + ordre M3 03.12. Exige 20261203001200_ln_mail.sql (OF-2).
-- =============================================================================
-- UNE COLONNE : ln_mail_einstellungen.einladung_absender — l'« Absender für Einladungen », une adresse de la liste
--  ln_mail_absender, sur la ligne '*' (défaut global) SEULEMENT. Écrite par la Leitung (sonder.vollzugriff, clé
--  ln:mail_ms_1203 AN : RLS d'OF-2, inchangée), historisée par le déclencheur d'OF-2 (la ligne entière, avant/après).
--  Lue par admin-accounts (service) : clé auth:einladung_ms_1203 = "an" + secrets MS + cette adresse prête (Testmail OK,
--  active, pas abwesend) → invitation / renvoi / lien de mot de passe par Graph ; sinon le chemin Supabase d'aujourd'hui.
--  La migration NE LIT PAS la clé auth:einladung_ms_1203 (seule la fonction de bord la lit).
-- Aucune ligne écrite, aucune policy neuve. UN droit neuf : la mise à jour de la colonne einladung_absender pour authenticated (fin du
--  fichier) — la RLS d'OF-2 (Leitung, clé ln:mail_ms_1203 AN) reste le seul filtre des lignes. Rejouable.
-- INVERSE : supabase/rollback/20261203001300_einladung_ms_inverse.sql (la colonne RESTE : retirer = décision humaine).
-- BANC : src/__tests__/of3-einladung/of3-einladung-pglite.test.js
-- =============================================================================
alter table public.ln_mail_einstellungen add column if not exists einladung_absender text;
do $chk$
begin
  if not exists (select 1 from pg_constraint where conname = 'ln_mail_einstellungen_einladung_absender') then
    alter table public.ln_mail_einstellungen add constraint ln_mail_einstellungen_einladung_absender
      check (einladung_absender is null
             or (projekt_key = '*' and einladung_absender ~ '^[a-z0-9._%+''-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$'));
  end if;
end
$chk$;
grant update (einladung_absender) on public.ln_mail_einstellungen to authenticated;
