-- C2-BLOCKADEN, 23.12.2026 : ligne 2 du NACHWEIS, 35 au lieu de 22 — QUELLES SORTES ONT AJOUTÉ 13 ? À jouer par COORD2.
-- Lecture seule : la sorte, l'urgence et des nombres. Aucun nom, aucun texte, aucun montant. Une seule requête.
-- Le compte est celui de la ligne 1 (le plus chargé) ; la règle est celle de l'app (critique non confirmé, ou important non lu).
-- « seit_13_uhr » : datés après la première lecture du 23.12. vers 13:00. Un ancien message dont le texte change reprend une date neuve : il compte ici
-- comme nouveau. Un message déjà lu ou retiré depuis ne se voit plus. Les 13 se lisent donc à peu près, pas au message près.
with n as (
  select x.* from public.notifications x join public.profiles p on p.id = x.empfaenger_id
   where p.role = 'disposition' and coalesce(p.aktiv, true) and x.zurueckgezogen_am is null and x.bestaetigt_am is null
), konto as (
  select empfaenger_id from n group by 1 order by count(*) desc limit 1
)
select n.typ, n.prioritaet::text, count(*)::int anzahl,
       count(*) filter (where n.created_at >= timestamptz '2026-12-23 13:00 Europe/Berlin')::int seit_13_uhr,
       count(*) filter (where n.created_at >= timestamptz '2026-12-23 00:00 Europe/Berlin')::int seit_heute,
       to_char(min(n.created_at) at time zone 'Europe/Berlin', 'DD.MM.YYYY HH24:MI') aeltestes,
       to_char(max(n.created_at) at time zone 'Europe/Berlin', 'DD.MM.YYYY HH24:MI') neuestes
  from n join konto k on k.empfaenger_id = n.empfaenger_id
 where n.prioritaet = 'kritisch' or (n.prioritaet = 'wichtig' and n.gelesen_am is null)
 group by 1, 2 order by seit_13_uhr desc, anzahl desc, 1;
