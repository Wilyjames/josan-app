-- Inverse de 20261223560000_ma_status_nachmelden_1223.sql (les lignes déjà arrivées restent ; seule la marque « après coup » part).
drop function if exists public.ma_status_nachmelden(text, text, timestamptz);
alter table public.ma_checkin_status drop column if exists nachgemeldet_am;
