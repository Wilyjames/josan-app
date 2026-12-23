-- Inverse de 20261223440000_ln_mail_ja_und_ergebnis_1223.sql (jamais joué d'office).
-- ATTENTION, L'ORDRE COMPTE : avec la fonction de bord du 23.12., sans ces colonnes RIEN ne part tout seul. Avec celle
-- d'AVANT, le oui n'existe pas : elle envoie au prochain Termin. Avant de remettre l'ancienne : ln:mail_ms_1203 AUS.
-- Perdu : qui a dit oui et quand (l'historique ln_mail_einstellungen_verlauf le garde), et le dernier résultat.
drop trigger if exists trg_ln_mail_a_ja_projekt on public.ln_mail_einstellungen;
drop trigger if exists trg_ln_mail_a_ja_standard on public.ln_mail_einstellungen;
drop function if exists public.ln_mail_ja_entfaellt_projekt();
drop function if exists public.ln_mail_ja_entfaellt_standard();
drop function if exists public.ln_mail_ja_staende();
drop function if exists public.ln_mail_bestaetigen(text, uuid, text, text[]);
drop function if exists public.ln_mail_ja_weg(jsonb, jsonb);
drop function if exists public.ln_mail_ja_stand(jsonb, jsonb);
drop function if exists public.ln_mail_lauf_ergebnis(jsonb);
alter table public.ln_mail_einstellungen drop column if exists bestaetigt_am, drop column if exists bestaetigt_von,
  drop column if exists bestaetigt_lns, drop column if exists bestaetigt_weg;
alter table public.ln_mail_uhr drop column if exists ergebnis, drop column if exists ergebnis_am;
