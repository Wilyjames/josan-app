-- Inverse de 20261223440000_ln_mail_ja_und_ergebnis_1223.sql (jamais joué d'office).
-- ATTENTION, L'ORDRE COMPTE : avec la fonction de bord du 23.12., sans ces colonnes RIEN ne part tout seul. Avec celle
-- d'AVANT, le oui n'existe pas : elle envoie au prochain Termin. Avant de remettre l'ancienne : ln:mail_ms_1203 AUS.
-- Perdu : qui a dit oui et quand (l'historique ln_mail_einstellungen_verlauf le garde), et le dernier résultat.
drop function if exists public.ln_mail_bestaetigen(text, uuid);
drop function if exists public.ln_mail_lauf_ergebnis(jsonb);
alter table public.ln_mail_einstellungen drop column if exists bestaetigt_am, drop column if exists bestaetigt_von;
alter table public.ln_mail_uhr drop column if exists ergebnis, drop column if exists ergebnis_am;
