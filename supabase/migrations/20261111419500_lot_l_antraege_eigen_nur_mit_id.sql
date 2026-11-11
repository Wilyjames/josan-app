-- =============================================================================
-- LOT L (sécurité, 11.11.2026) · F-L2-2 — state:antraege : un Mitarbeiter
-- HOMONYME ne reçoit plus ENTIÈRE la demande de l'autre. DERRIÈRE
-- INTERRUPTEUR (AUS par défaut).
--
-- Constat (relecture M1.lot-l2 ; banc ci-dessous) : le projecteur MA de state:antraege
-- (app_state_ma_antraege_sicht, corps LOT-C 20261103172100 = corps de
-- production, empreinte du manifeste fa943865a72847f23141e1eed0167c0e) rend
-- ENTIÈRE à un Mitarbeiter toute demande SANS maId qui porte son nom :
-- « detail », « grund », fichier d'AU compris. Deux fiches du même nom : chacun
-- reçoit les motifs (et l'AU) de l'autre. read_from.datei_name_eindeutig
-- (…1940) ferme le FICHIER, pas la ligne : AUS comme EIN, la fuite reste.
--
-- Correction : le corps est repris MOT POUR MOT ; une seule condition
-- s'ajoute à la branche « la mienne par le nom » (maId vide et même nom) :
-- interrupteur EIN → cette branche ne joue plus. « La mienne » = maId égal à
-- l'identifiant de MA fiche (app_state_ma_akte), plus le nom. La branche
-- « équipe » (absence réduite à id, name, maId, von, bis, status, typ
-- abwesend) ne change pas : elle ne porte ni motif ni AU.
-- INTERRUPTEUR read_from.antraege_eigen_strikt = 'ein' (absent = AUS =
-- avant, mot pour mot). Nom : le chef de lot a tranché
-- « lot_l.antraege_eigen_strikt » ; il est rangé, comme les sept
-- interrupteurs du lot, sous app_config 'read_from' (même lecture).
-- Fiche : docs/schalter/lot-l-antraege-eigen-strikt.md.
-- Réduire ce qu'un profil voit : décision du propriétaire (PROTOCOLE §5).
-- CE QUE EIN RETIRE AUSSI (écrit au runbook, requête « avant EIN ») : une
-- demande ANCIENNE sans maId n'est plus « la mienne » pour son propre auteur
-- non plus — il n'en voit plus que l'absence (s'il est dans l'équipe du jour)
-- ou rien. À réparer d'abord par l'attribution du maId (antragZuordnung).
--
-- GARDE (convention de 20261103172100) : ne remplace le corps QUE s'il est
-- celui de production (empreinte ci-dessus) ou déjà celui-ci ; sinon AVIS
-- (raise notice) et rien n'est remplacé — les mondes de banc qui ne portent pas
-- la Prod-Fassung (lot-c/eigen-lesen-schnell, w4/r35) se bâtissent toujours.
-- Preuve en staging AVANT EIN : la requête « posée ? » de la fiche doit rendre true.
-- Idempotente. Aucune donnée touchée. Rejouable.
-- Banc : src/__tests__/lot-l-f-l2-2/antraege-homonym-eigen-strikt-pglite.test.js
-- Retour : 20261103172100 (bloc app_state_ma_antraege_sicht) rejoué tel quel,
-- ou interrupteur retiré (AUS = corps d'avant pour toute lecture).
-- =============================================================================
do $do$
declare
  v_src text := coalesce((select prosrc from pg_proc
                           where oid = to_regprocedure('public.app_state_ma_antraege_sicht(text, jsonb, text, text)')), '');
begin
  if not (md5(regexp_replace(v_src, '\s+', ' ', 'g')) = 'fa943865a72847f23141e1eed0167c0e'
          or position('LOT L F-L2-2' in v_src) > 0) then
    raise notice 'LOT L F-L2-2 : app_state_ma_antraege_sicht inchangée (cette base ne porte pas le corps de production attendu)';
    return;
  end if;
  execute $fn$
create or replace function public.app_state_ma_antraege_sicht(p_praefix text, p_wert jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  -- LOT L F-L2-2 (11.11.2026) : EIN = « la mienne » par le maId seul, plus par le nom
  v_strikt boolean := coalesce((select c.value ->> 'antraege_eigen_strikt' from public.app_config c
                                 where c.key = 'read_from'), '') = 'ein';
begin
  -- LOT-C 03.11 : dieselbe Sicht (20261029180600) ; das Team mit dem Namensschlüssel je Name einmal
  if jsonb_typeof(p_wert) is distinct from 'array' then return p_wert; end if;
  return coalesce((
    with z as materialized (select * from public.app_state_ma_schichten_sicht(p_praefix, public.app_state_ma_nahe_sicht(p_praefix), p_id, p_name)),
         sakra as materialized (select distinct tag, montag, bi, d from z
                    where eigen and montag is not null
                      and (public.app_state_ma_ist_sakra(funktion) or public.app_state_ma_ist_sakra(zweit))),
         team as materialized (select z.maid, z.nk, s.montag + s.d as datum
                    from z join sakra s on s.tag = z.tag and s.bi = z.bi and s.d = z.d where not z.eigen)
    select jsonb_agg(x.v order by x.n)
      from (select a.n,
                   case when (p_id is not null and btrim(coalesce(a.e ->> 'maId', '')) = p_id)
                          or (btrim(coalesce(a.e ->> 'maId', '')) = '' and p_name is not null
                              and a.nk = p_name and not v_strikt)
                        then a.e
                        when exists (select 1 from team t
                                      where ((t.maid is not null and t.maid = btrim(coalesce(a.e ->> 'maId', '')))
                                             or t.nk = a.nk)
                                        and (a.e ->> 'von') ~ '^\d{4}-\d{2}-\d{2}'
                                        and t.datum between left(a.e ->> 'von', 10)::date
                                                        and (case when (a.e ->> 'bis') ~ '^\d{4}-\d{2}-\d{2}'
                                                                  then left(a.e ->> 'bis', 10) else left(a.e ->> 'von', 10) end)::date)
                        then public.app_state_ma_nur(a.e, array['id', 'name', 'maId', 'von', 'bis', 'status'])
                             || jsonb_build_object('typ', 'abwesend')
                   end as v
              from (select y.e, y.n, public.app_state_ma_namensschluessel(y.e ->> 'name') as nk
                      from jsonb_array_elements(p_wert) with ordinality y(e, n) offset 0) a
             where jsonb_typeof(a.e) = 'object') x
     where x.v is not null), '[]'::jsonb);
end;
$$
$fn$;
  revoke all on function public.app_state_ma_antraege_sicht(text, jsonb, text, text) from public, anon, authenticated;
end
$do$;
