-- =============================================================================
-- HOTFIX SAUVEGARDE · RÉTENTION 7 + 12 DANS LA BASE (A.mig, 15.11.2026 ;
-- décision M4 255g 01:53Z, option (a) ; quota prod lu par M6 : 8 Go, 7,2 libres)
-- =============================================================================
-- Avec 433820, une photo quotidienne copie event_log en entier (≈ 284 Mo en jsonb
--  au 15.11). La règle de 432690 ③ (30 quotidiennes + la 1re de chacun des 12
--  derniers mois) ne tient pas sur le disque.
-- CE QUE FAIT CE FICHIER : sicherung_aufbewahrung_markieren(p_tag) garde les 7
--  derniers jours (au lieu de 30) et la 1re photo de chacun des 12 derniers mois
--  (inchangé). Corps de 20261113432690 à l'identique, UNE ligne change (« 433830 »).
--  On MARQUE (archiviert_am), on n'efface rien : AUCUN DELETE, aucune ligne ne
--  disparaît. Les photos manuelles et les filets ne sont jamais touchés (inchangé).
--  Règle miroir en JS : scripts/sicherung/aufbewahrung.mjs, aufbewahrung(tage,
--  heute, DB_REGEL) avec DB_REGEL = { taeglich: 7, monate: 12 }. La règle du
--  COMPARTIMENT R2 (aufbewahrung(tage, heute) par défaut, 30 + 12, hochladen.mjs)
--  NE CHANGE PAS : ordre M4, l'export R2 n'est pas touché.
-- LIMITE DITE (A.mig, URGENT …015804Z) : une photo archivée garde ses données
--  tant qu'elle n'est pas VIDÉE, et le vidage (sicherung_archiv_leeren) exige la
--  preuve R2. Tant que l'export R2 est cassé, cette règle ne libère AUCUNE place.
-- DROITS : inchangés (create or replace garde service_role seul).
-- REJOUABLE : create or replace ; une seconde passe ne marque rien de plus.
-- RÜCKWEG (0 DELETE) : rejouer le corps de 20261113432690 (30 jours). Les
--  archiviert_am déjà posés restent (on ne « désarchive » pas d'office) ; pour en
--  rendre une : update public.sicherungen set archiviert_am = null where id = …
--  (seulement si geleert_am est null).
-- ORDRE : APRÈS 20261113432690 et 20261113433820.
-- Banc : src/__tests__/a-mig-1115/aufbewahrung-7-12-pglite.test.js
-- =============================================================================

create or replace function public.sicherung_aufbewahrung_markieren(
  p_tag date default (now() at time zone 'Europe/Berlin')::date)
returns int
language plpgsql security definer set search_path = public, pg_temp
as $$
declare n int;
begin
  with auto as (
    select id, split_part(source_key, '|', 2)::date as tag
      from public.sicherungen
     where art::text = 'taeglich' and archiviert_am is null and source_key like 'taeglich|%'
  ), behalten as (
    select id from auto where tag > p_tag - 7 and tag <= p_tag   -- 433830 : 7 quotidiennes (était 30)
    union
    select id from (
      select distinct on (date_trunc('month', tag)) id, tag from auto
       where tag >= (date_trunc('month', p_tag) - interval '11 months')::date and tag <= p_tag
       order by date_trunc('month', tag), tag
    ) m
  )
  update public.sicherungen s set archiviert_am = now()
    from auto
   where s.id = auto.id and auto.tag <= p_tag
     and not exists (select 1 from behalten b where b.id = auto.id);
  get diagnostics n = row_count;
  return n;
end $$;
