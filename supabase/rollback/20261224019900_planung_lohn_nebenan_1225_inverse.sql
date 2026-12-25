-- INVERSE de 20261224019900 (COORD, 25.12.2026), avant celle de 019800 : la règle de 019800 seule, et les niveaux d'avant relus dans zwilling_regler_verlauf. Rejouable.
-- Si 019800 est déjà défaite, ne pas jouer celle-ci.
create or replace function public.zwilling_nur_vorschlag(p_ablauf text, p_katalog_id text, p_domaene text)
returns boolean language sql stable security definer set search_path = '' as $f$
  select public.zwilling_planung_ablauf(p_ablauf) or public.zwilling_lohn_ablauf(p_ablauf)
      or public.zwilling_planung_katalog(p_katalog_id) or public.zwilling_lohn_katalog(p_katalog_id)
      or coalesce(p_domaene = 'lohn', false) or (p_ablauf is null and p_katalog_id is null and coalesce(p_domaene in ('plan', 'res'), false));
$f$;
drop function if exists public.zwilling_nebenan_ablauf(text);
drop function if exists public.zwilling_nebenan_katalog(text);
-- seulement ce qui est encore à 3 : un réglage posé depuis par une personne reste
update public.zwilling_autonomie a set stufe = (v.vorher ->> 'stufe')::int, geaendert_am = now()
  from (select distinct on (ziel) ziel, vorher from public.zwilling_regler_verlauf where grund = 'Planung und Lohn nur als Vorschlag (25.12.2026, 2)' and not vorher ? 'ablauf' order by ziel, id) v
 where v.ziel = a.katalog_id and a.stufe = 3;
update public.zwilling_ablauf_stufe s set stufe = (v.vorher ->> 'stufe')::int
  from (select distinct on (ziel) ziel, vorher from public.zwilling_regler_verlauf where grund = 'Planung und Lohn nur als Vorschlag (25.12.2026, 2)' and vorher ? 'ablauf' order by ziel, id) v
 where v.ziel = s.ablauf_id and s.stufe = 3;
