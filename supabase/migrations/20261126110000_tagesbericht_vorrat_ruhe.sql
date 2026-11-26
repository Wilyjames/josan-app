-- =============================================================================
-- TAGESBERICHT · C4 « moins de cloches » (concept v7 §4 « C », axe T2 §2.4), clé PROPRE read_from["tagesbericht:vorrat_ruhe"].
-- UNE lecture neuve, rien d'autre : public.tagesbericht_vorrat_ruhe() rend la liste des codes de règle (typ) dont le fait
-- est, AUJOURD'HUI, dans la réserve d'un titulaire actif — la fonction que la correspondance signal → fonction (lignes de
-- la GF, sinon la table validée tagesbericht_vorrat_standard()) donne au typ est portée aujourd'hui par son titulaire
-- (tagesbericht_traeger_am : art « haupt » ; « vertretung » seulement avec la clé tagesbericht:vertretung, règle R6 de C1-a).
-- Les sentinelles des cloches (KraftstoffWaechter, MaterialWaechter, FuhrparkWaechter) taisent alors la cloche AU
-- GESTIONNAIRE du même fait ; les cloches aux Mitarbeiter ne changent jamais (src/modules/tagesbericht/vorratRuhe.js).
-- Liste FERMÉE des familles (tagesbericht_vorrat_ruhe_familien) : beleg_fehlt, material_rueckgabe_ueberfaellig,
-- fahrzeug_tuev_laeuft_ab. Aucune règle de paie (tagesbericht_vorrat_ist_lohn, garde de C1-a).
-- Ne rend AUCUNE donnée de personne : ni profil, ni nom, ni statut, ni absence — des codes de règle seulement.
-- Porte : tagesbericht_konto() (module, compte actif, leitung ou compte bureau Dispo ; sinon 42501) ; clés
-- tagesbericht:vorrat ET tagesbericht:vorrat_ruhe = "an", sinon 42501 « Ruhe ist ausgeschaltet ».
-- AUCUN droit neuf (aucune ligne role_permissions), aucune table, aucune écriture, aucun DELETE.
-- Suppose C1-a (20261125210000) et D1 (20261125200000), posées avant (ordre des numéros) ; sans elles : un avis, et la lecture lève.
-- PAIE : aucun lien. Aucune table ni fonction de Lohn, d'Urlaub, d'Abwesenheit, de Zeitbefund ou du Stundenzettel.
-- ROLLBACK : la clé = "aus" (UPDATE ||) éteint tout. Complet (jamais joué d'office) :
-- supabase/rollback/20261126110000_tagesbericht_vorrat_ruhe_inverse.sql (les 3 fonctions tombent, rien d'autre).
-- Fiche : docs/schalter/tagesbericht-vorrat_ruhe.md · Banc : src/modules/tagesbericht/__tests__/vorrat-ruhe-pglite.test.js
-- =============================================================================

-- Garde DOUCE (un avis, pas un abandon) : la migration se joue aussi dans un monde sans C1-a/D1 (bancs PGlite qui les
-- tiennent hors du monde) ; la lecture lèverait alors à l'appel (fonction inconnue), et le client n'en tait aucune cloche.
do $garde$
begin
  if to_regprocedure('public.tagesbericht_vorrat_standard()') is null
     or to_regprocedure('public.tagesbericht_traeger_am(text,date)') is null then
    raise notice 'C4 : C1-a (20261125210000) et D1 (20261125200000) manquent — tagesbericht_vorrat_ruhe() lèvera tant qu''elles ne sont pas posées';
  end if;
end
$garde$;

create or replace function public.tagesbericht_vorrat_ruhe_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'tagesbericht:vorrat_ruhe' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.tagesbericht_vorrat_ruhe_an() is
  'Tagesbericht C4 : read_from["tagesbericht:vorrat_ruhe"] = "an" (zusätzlich zu tagesbericht:modul und tagesbericht:vorrat). Absent = AUS.';
revoke all on function public.tagesbericht_vorrat_ruhe_an() from public, anon, authenticated;
grant execute on function public.tagesbericht_vorrat_ruhe_an() to service_role;

-- La liste FERMÉE des familles dont la cloche au gestionnaire peut se taire. Jumelle : RUHE_FAMILIEN de
-- src/modules/tagesbericht/vorratRuhe.js (banc : égalité).
create or replace function public.tagesbericht_vorrat_ruhe_familien()
returns text[]
language sql
immutable
set search_path = ''
as $$
  select array['beleg_fehlt', 'material_rueckgabe_ueberfaellig', 'fahrzeug_tuev_laeuft_ab']::text[]
$$;
revoke all on function public.tagesbericht_vorrat_ruhe_familien() from public, anon, authenticated;
grant execute on function public.tagesbericht_vorrat_ruhe_familien() to service_role;

create or replace function public.tagesbericht_vorrat_ruhe()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_heute date;
begin
  perform public.tagesbericht_konto();   -- module, anon, profil inactif, ni leitung ni compte bureau → 42501
  if not (public.tagesbericht_vorrat_an() and public.tagesbericht_vorrat_ruhe_an()) then
    raise exception 'Ruhe ist ausgeschaltet' using errcode = '42501';
  end if;
  v_heute := public.tagesbericht_heute();
  return coalesce((
    select jsonb_agg(distinct s.typ order by s.typ)
      from (select g.typ, g.funktion_id
              from public.tagesbericht_signale g
             where g.aktiv
            union all
            select d ->> 'typ', d ->> 'funktion_id'
              from jsonb_array_elements(public.tagesbericht_vorrat_standard()) d
             where not exists (select 1 from public.tagesbericht_signale g where g.typ = d ->> 'typ')) s
      join public.tagesbericht_funktionen f on f.id = s.funktion_id and f.archiviert_am is null
      cross join lateral (select public.tagesbericht_traeger_am(s.funktion_id, v_heute) as t) x
     where s.typ = any (public.tagesbericht_vorrat_ruhe_familien())
       and not public.tagesbericht_vorrat_ist_lohn(s.typ)
       and x.t ->> 'traeger' is not null
       and coalesce((x.t ->> 'in_kraft')::boolean, false)
       and (x.t ->> 'art' = 'haupt' or (x.t ->> 'art' = 'vertretung' and public.tagesbericht_vertretung_an()))
  ), '[]'::jsonb);
end;
$$;
comment on function public.tagesbericht_vorrat_ruhe() is
  'Tagesbericht C4 : Regel-Codes (geschlossene Liste), deren Fall heute im Wochenvorrat eines aktiven Inhabers liegt. Keine Person, kein Status.';
revoke execute on function public.tagesbericht_vorrat_ruhe() from public, anon;
grant execute on function public.tagesbericht_vorrat_ruhe() to authenticated, service_role;
