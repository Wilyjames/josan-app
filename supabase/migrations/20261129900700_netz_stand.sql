-- =============================================================================
-- 20261129900700 · NETZ — « Netz-Stand » : le moteur tourne-t-il ? (PROCHAIN STEP de M3, bus axma / t28p, 29.11 :
-- « le dernier passage, le motif (letzter_grund) et les compteurs de tagesbericht_netz_uhr, en nombres seulement ;
-- RPC Leitung seule ; un petit bloc dans l'écran des propositions, sous la clé tagesbericht:netz »).
-- BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO.
--
-- CE QUE CE FICHIER POSE : UNE fonction de LECTURE, tagesbericht_netz_stand(). Elle rend :
--   letzter_lauf, letzter_aufruf   deux horodatages (le dernier passage écrit, le dernier appel de la fonction edge) ;
--   letzter_grund                  le motif court du dernier tic (^[a-z_]{1,40}$, contrôlé par la table) ;
--   zaehler                        les compteurs du dernier passage, NOMBRES SEULEMENT (clé ^[a-z_]{1,30}$, valeur number) ;
--   offen                          le nombre de propositions ouvertes.
-- JAMAIS RENDU : edge_url, glocken_bis, une proposition, un Anlass, un nom, une ligne de quoi que ce soit d'autre.
-- DROITS : la Leitung seule (tagesbericht_ablauf_konto() = 'leitung', donc sonder.vollzugriff, compte actif, clés
-- tagesbericht:modul et :ablauf) ET la clé tagesbericht:netz ; sinon 42501. Le Büro, un Mitarbeiter : 42501.
-- execute pour authenticated (le contrôle est dans la fonction, comme pour _vorschlaege_lesen) et service_role ;
-- aucune table n'est ouverte ; aucun droit sur tagesbericht_netz_uhr.
-- Aucune donnée touchée ; aucun DELETE ; aucune table neuve. Aucun redéploiement de la fonction edge.
-- Inverse : supabase/rollback/20261129900700_netz_stand_inverse.sql. Banc : src/modules/tagesbericht/__tests__/netz-stand-pglite.test.js.
-- =============================================================================

do $st$
begin
  if to_regprocedure('public.tagesbericht_netz_an()') is null or to_regclass('public.tagesbericht_netz_uhr') is null then
    raise exception '20261129900700 : 20261128900300 (Netz 1c) doit être posée avant' using errcode = 'P0001';
  end if;
end
$st$;

create or replace function public.tagesbericht_netz_stand()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_ablauf_konto();
  u public.tagesbericht_netz_uhr;
begin
  if v_konto is distinct from 'leitung' then
    raise exception 'Keine Berechtigung — den Stand des Netzes sieht die Geschäftsführung' using errcode = '42501';
  end if;
  if not public.tagesbericht_netz_an() then
    raise exception 'Das Netz ist ausgeschaltet' using errcode = '42501';
  end if;
  select * into u from public.tagesbericht_netz_uhr where id = 1;
  return jsonb_build_object(
    'letzter_lauf', u.letzter_lauf,
    'letzter_aufruf', u.letzter_aufruf,
    'letzter_grund', case when coalesce(u.letzter_grund, '') ~ '^[a-z_]{1,40}$' then u.letzter_grund end,
    'zaehler', case when jsonb_typeof(u.letzte_zaehler) = 'object' then
                 (select coalesce(jsonb_object_agg(k.key, k.value order by k.key), '{}'::jsonb) from jsonb_each(u.letzte_zaehler) k
                   where jsonb_typeof(k.value) = 'number' and k.key ~ '^[a-z_]{1,30}$')
               else '{}'::jsonb end,
    'offen', (select count(*) from public.tagesbericht_netz_vorschlaege v where v.stand = 'offen'));
end;
$$;
revoke all on function public.tagesbericht_netz_stand() from public, anon;
grant execute on function public.tagesbericht_netz_stand() to authenticated, service_role;
comment on function public.tagesbericht_netz_stand() is
  'Netz: Stand des Motors für die Leitung (letzter Lauf, letzter Grund, Zähler nur als Zahlen, Anzahl offener Vorschläge). Schalter tagesbericht:netz fehlt = 42501.';
