-- =============================================================================
-- 20261223440000_ln_mail_ja_und_ergebnis_1223.sql — P5-MAIL-LN (23.12.2026).
-- Constat (production) : 12 passages « gelaufen », 0 e-mail. « gelaufen » = le Termin a été regardé, rien de plus.
-- ① ln_mail_einstellungen : bestaetigt_am / bestaetigt_von — LE OUI D'UNE PERSONNE. Tant qu'il manque, le tic n'envoie
--    rien tout seul (jugé par la fonction de bord ; sans cette colonne elle n'envoie pas non plus). Aucun projet n'est
--    confirmé par ce fichier. Les droits d'écriture de cette table sont donnés PAR COLONNE (20261203001200) : ces deux
--    colonnes n'y sont pas, donc aucun compte ne peut les écrire directement.
-- ② ln_mail_bestaetigen(projet, personne)  service seul : la fonction de bord a déjà vérifié le droit
--    sonder.ln_mail_senden et que la liste vue est encore la liste qui attend.
-- ③ ln_mail_uhr : ergebnis / ergebnis_am — ce que le dernier passage a donné (nombres et codes) ;
--    ln_mail_lauf_ergebnis(jsonb) service seul.
-- NE TOUCHE PAS : aucune donnée existante, aucun droit, aucune policy, aucune clé. REJOUABLE.
-- INVERSE : supabase/rollback/20261223440000_ln_mail_ja_und_ergebnis_1223_inverse.sql
-- =============================================================================
alter table public.ln_mail_einstellungen
  add column if not exists bestaetigt_am  timestamptz,
  add column if not exists bestaetigt_von uuid;
alter table public.ln_mail_uhr
  add column if not exists ergebnis    jsonb check (ergebnis is null or jsonb_typeof(ergebnis) = 'object'),
  add column if not exists ergebnis_am timestamptz;

create or replace function public.ln_mail_bestaetigen(p_projekt_key text, p_von uuid)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if not public.ln_mail_an() then
    raise exception 'ln_mail_aus' using errcode = '55000';
  end if;
  if p_von is null or coalesce(p_projekt_key, '*') = '*' then
    raise exception 'form' using errcode = '22023';
  end if;
  update public.ln_mail_einstellungen set bestaetigt_am = pg_catalog.now(), bestaetigt_von = p_von
   where projekt_key = p_projekt_key and aktiv;
  return found;
end;
$$;
revoke all on function public.ln_mail_bestaetigen(text, uuid) from public, anon, authenticated;
grant execute on function public.ln_mail_bestaetigen(text, uuid) to service_role;

create or replace function public.ln_mail_lauf_ergebnis(p_ergebnis jsonb)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  update public.ln_mail_uhr set ergebnis = p_ergebnis, ergebnis_am = pg_catalog.now() where id = 1;
$$;
revoke all on function public.ln_mail_lauf_ergebnis(jsonb) from public, anon, authenticated;
grant execute on function public.ln_mail_lauf_ergebnis(jsonb) to service_role;
