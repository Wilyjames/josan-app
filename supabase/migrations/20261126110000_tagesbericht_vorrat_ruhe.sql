-- =============================================================================
-- TAGESBERICHT · C4 « moins de cloches » (concept v7 §4 « C », axe T2 §2.4), clé PROPRE read_from["tagesbericht:vorrat_ruhe"].
-- UNE lecture neuve, rien d'autre : public.tagesbericht_vorrat_ruhe() rend la liste des codes de règle (typ) dont la cloche
-- AU GESTIONNAIRE peut se taire aujourd'hui : la fonction que la correspondance signal → fonction (lignes de la GF, sinon la
-- table validée tagesbericht_vorrat_standard()) donne au typ a un TITULAIRE affecté (art « haupt », affectation en vigueur
-- aujourd'hui, profil actif), ET aujourd'hui est un jour ouvré de RP (lundi–vendredi hors fériés : le week-end et un férié,
-- personne ne lit la réserve → aucune cloche ne se tait).
-- k97p R1 (26.11) : la PRÉSENCE n'entre pas dans le verdict — ni statut du jour, ni fenêtre d'absence, ni remplaçant
-- (tagesbericht_traeger_am n'est plus appelée) : un compte bureau n'en déduit rien sur l'absence d'une personne ; il lit
-- seulement « cette fonction a un titulaire affecté », ce que le référentiel montre déjà.
-- Les sentinelles des cloches (MaterialWaechter, FuhrparkWaechter) taisent alors la cloche AU GESTIONNAIRE du même fait ;
-- les cloches aux Mitarbeiter et au Fuhrpark ne changent jamais (src/modules/tagesbericht/vorratRuhe.js).
-- Liste FERMÉE des familles (tagesbericht_vorrat_ruhe_familien) : material_rueckgabe_ueberfaellig, fahrzeug_tuev_laeuft_ab.
-- k97p R2 : beleg_fehlt n'y est PAS (fait d'ensemble, « réduction prudente » de T2 §2.4 : seulement les listes nommées).
-- Aucune règle de paie (tagesbericht_vorrat_ist_lohn, garde de C1-a).
-- Ne rend AUCUNE donnée de personne : ni profil, ni nom, ni statut, ni absence — des codes de règle seulement.
-- Porte : tagesbericht_konto() (module, compte actif, leitung ou compte bureau Dispo ; sinon 42501) ; clés
-- tagesbericht:vorrat ET tagesbericht:vorrat_ruhe = "an", sinon 42501 « Ruhe ist ausgeschaltet ».
-- AUCUN droit neuf (aucune ligne role_permissions), aucune table, aucune écriture, aucun DELETE.
-- Suppose C1-a (20261125210000), posée avant (ordre des numéros) ; sans elle : un avis, et la lecture lève.
-- PAIE : aucun lien. Aucune table ni fonction de Lohn, d'Urlaub, d'Abwesenheit, de Zeitbefund ou du Stundenzettel.
-- ROLLBACK : la clé = "aus" (UPDATE ||) éteint tout. Complet (jamais joué d'office) :
-- supabase/rollback/20261126110000_tagesbericht_vorrat_ruhe_inverse.sql (les 3 fonctions tombent, rien d'autre).
-- Fiche : docs/schalter/tagesbericht-vorrat_ruhe.md · Banc : src/modules/tagesbericht/__tests__/vorrat-ruhe-pglite.test.js
-- =============================================================================

-- Garde DOUCE (un avis, pas un abandon) : la migration se joue aussi dans un monde sans C1-a (bancs PGlite qui les
-- tiennent hors du monde) ; la lecture lèverait alors à l'appel (fonction inconnue), et le client n'en tait aucune cloche.
do $garde$
begin
  if to_regprocedure('public.tagesbericht_vorrat_standard()') is null then
    raise notice 'C4 : C1-a (20261125210000) manque — tagesbericht_vorrat_ruhe() lèvera tant qu''elle n''est pas posée';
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
security definer
set search_path = ''
as $$
  select array['material_rueckgabe_ueberfaellig', 'fahrzeug_tuev_laeuft_ab']::text[]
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
  -- N1 : le week-end et un férié de RP, aucune cloche ne se tait
  if extract(isodow from v_heute) >= 6
     or v_heute = any (coalesce(public.tagesbericht_feiertage_rp(extract(year from v_heute)::int), '{}'::date[])) then
    return '[]'::jsonb;
  end if;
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
     where s.typ = any (public.tagesbericht_vorrat_ruhe_familien())
       and not public.tagesbericht_vorrat_ist_lohn(s.typ)
       -- R1 : un titulaire AFFECTÉ (référentiel), jamais sa présence
       and exists (select 1
                     from public.tagesbericht_zuordnungen z
                     join public.profiles p on p.id = z.profil_id and coalesce(p.aktiv, true)
                    where z.funktion_id = s.funktion_id and z.art = 'haupt' and z.archiviert_am is null
                      and z.gueltig_ab <= v_heute and (z.gueltig_bis is null or z.gueltig_bis >= v_heute))
  ), '[]'::jsonb);
end;
$$;
comment on function public.tagesbericht_vorrat_ruhe() is
  'Tagesbericht C4 : Regel-Codes (geschlossene Liste), deren Funktion heute (Werktag RP) einen zugeordneten Inhaber hat. Keine Person, kein Status, keine Anwesenheit.';
revoke execute on function public.tagesbericht_vorrat_ruhe() from public, anon;
grant execute on function public.tagesbericht_vorrat_ruhe() to authenticated, service_role;
