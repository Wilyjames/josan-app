-- =============================================================================
-- LOHN 18.11.2026 — ticket M3 (a), train suivant : le MOIS CLOS FERMÉ AU SERVEUR pour les absences (state:antraege).
-- =============================================================================
-- CAUSE (harnais d'écran 7d8db9f44d, E4 --mit-grund) : la garde de mois clos des Anträge n'existe qu'à l'ÉCRAN
--  (abwesenheitMonatsWache, App.jsx:13408 ; zeitbefund/repository.js) ; elle demande « Korrektur mit Grund » et,
--  le motif donné, l'Administrator CONFIRME une Krankmeldung d'octobre clos : state:antraege s'écrit, aucune
--  garde serveur ne la juge (la même famille que state:conf2 / state:durchfuehrung, 20261118140000).
-- DÉCISION M3 (via M6 17:30Z) : une absence d'un mois clos passe par la RÉOUVERTURE du mois, comme conf2.
-- WAS : déclencheur BEFORE INSERT OR UPDATE trg_19z_lohn_monat_antraege (tire APRÈS toutes les gardes existantes de
--  la clé : un refus d'aujourd'hui — Listen-Wache, c15_e21… — garde son code) sur public.app_state (state:antraege et
--  demo:state:antraege), fonction lohn_monat_antraege_garde(). Sessions de COMPTE seulement (claims, rôle ≠
--  service_role). Seule la DIFFÉRENCE est jugée : les Anträge sont appariés par id (ancienne et nouvelle valeur).
--  Un Antrag COMPTE pour la paie s'il est d'un type d'absence (urlaub, krank), « genehmigt » ET sans deletedAt,
--  avant OU après l'écriture ; il est jugé quand son TUPLE DE PAIE change (M3.paie, bus 4fqi) : status, deletedAt,
--  typ, art, von, bis, name, fileId, auVorhanden (approbation, storno, retrait, corbeille posée ou retirée, art
--  payé ↔ unbezahlt, AU apportée en retard, nom, dates déplacées, suppression). Un Antrag SANS id est jugé par
--  son contenu (T5) : sans jumeau identique de l'autre côté, il est né ou a disparu. Tous les jours de l'ancienne ET de la nouvelle période (von..bis)
--  sont lus ; un mois clos (lohnmonat_geschlossen) parmi eux → 42501 « Monat <m> ist abgeschlossen — zuerst
--  den Monat wieder öffnen » (le texte de l'écran et de 140000).
--  PAS jugés : une demande déposée ou refusée sans avoir été genehmigt, un commentaire (champ hors tuple), une demande déjà à la corbeille, une réécriture
--  identique, un autre type (gespraech, sonstige, tausch…). Une date n'ERRE jamais (plus de 22008, CTRL ewma).
--  DATES (M3.paie shjg point 3, arbitrage M6 22:39Z — remplace ttai) : une date de FORME AAAA-MM-JJ impossible devient la
--  date valide qui se TRIE au même endroit, comme la paie (jour 00 → 01 ; jour > fin du mois → dernier jour ; mois 00 →
--  01-01 ; mois > 12 → 12-31), des deux côtés ; une valeur sans forme de date (« irgendwann », vide) → null (rien compté).
--  Puis von := coalesce(von, bis) (R-x5), bis := coalesce(bis, von) (R-x4) ; les mois de von..bis, ancienne ET nouvelle
--  valeur, sont jugés. Les deux bornes nulles : aucun mois, rien jugé (la paie ne compte rien).
--  EN PLUS (M3.paie 7gno, M3 nki6 — la règle exacte de la paie, nachweis.js jeTag, tri de TEXTE) : pour chaque mois clos M,
--  une absence en vigueur touche M si von est non vide ET greatest(von, M-01) <= least(coalesce(nullif(bis,''), von), M-31)
--  (collate "C"), ancienne ET nouvelle valeur. Une valeur non vide sans forme de date que la paie compte (« 2026-1-5 »,
--  « 2026-10 », bis « irgendwann ») est donc jugée ; von « irgendwann » ne touche aucun mois (sans impasse). Union des deux
--  règles = plus strict, jamais d'impasse (on rouvre le mois).
-- INTERRUPTEUR NEUF : app_config.read_from["lohn:monat_zu_antraege_1118"] = "an" ; absent / autre = AUS = aujourd'hui,
--  au caractère près (la fonction rend `new` avant toute lecture).
-- AUCUN DELETE, aucune donnée touchée, aucun droit retiré par la seule pose. REJOUABLE. Sonde réalignée (jumeau probe_*).
-- ROLLBACK : drop trigger if exists trg_19z_lohn_monat_antraege on public.app_state ;
--            drop function if exists public.lohn_monat_antraege_garde(), public.lohn_monat_zu_antraege_an(), public.lohn_monat_zu_antraege_tag(text) ;
--            puis dokumente_probe_wachen_angleichen().
-- Banc : src/__tests__/lohn-1118/monat-zu-antraege-pglite.test.js
-- =============================================================================

create or replace function public.lohn_monat_zu_antraege_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'lohn:monat_zu_antraege_1118' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.lohn_monat_zu_antraege_an() from public, anon;
grant execute on function public.lohn_monat_zu_antraege_an() to authenticated, service_role;
comment on function public.lohn_monat_zu_antraege_an() is
  'LOHN 20261118160000 : interrupteur read_from["lohn:monat_zu_antraege_1118"] = "an" (AUS par défaut) de la garde de mois clos sur state:antraege.';

-- Jour : forme AAAA-MM-JJ → la date valide qui se trie au même endroit (shjg) ; sans forme de date → null ; jamais d'erreur.
create or replace function public.lohn_monat_zu_antraege_tag(p text)
returns date
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  y int; m int; d int; letzter int;
begin
  if p is null or p !~ '^\d{4}-\d{2}-\d{2}$' then return null; end if;   -- pas la FORME d'une date : null (la paie ne compte rien)
  y := substr(p, 1, 4)::int; m := substr(p, 6, 2)::int; d := substr(p, 9, 2)::int;
  -- M3.paie shjg point 3 : la date valide qui se TRIE au même endroit, comme la paie (tri de chaînes)
  if m = 0 then return make_date(y, 1, 1); end if;                 -- mois 00 → 01-01
  if m > 12 then return make_date(y, 12, 31); end if;              -- mois > 12 → 12-31
  letzter := extract(day from (make_date(y, m, 1) + interval '1 month - 1 day'))::int;
  if d = 0 then return make_date(y, m, 1); end if;                 -- jour 00 → 01
  if d > letzter then return make_date(y, m, letzter); end if;     -- jour > fin du mois → dernier jour
  return make_date(y, m, d);
exception when others then return null;   -- année 0000 et autres : null, jamais 22008
end;
$$;
revoke all on function public.lohn_monat_zu_antraege_tag(text) from public, anon, authenticated;

create or replace function public.lohn_monat_antraege_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_vor    text := case when new.key like 'demo:%' then 'demo:' else '' end;
  v_alt    jsonb;
  v_neu    jsonb;
  v_monat  text;
  a        record;
begin
  if not public.lohn_monat_zu_antraege_an() then return new; end if;
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  begin
    v_neu := new.value::jsonb;
    v_alt := case when tg_op = 'UPDATE' then old.value::jsonb
                  else (select x.value::jsonb from public.app_state x where x.key = new.key) end;
  exception when others then return new;   -- illisible : les autres gardes en jugent
  end;
  if coalesce(jsonb_typeof(v_neu), '') <> 'array' then v_neu := '[]'::jsonb; end if;
  if coalesce(jsonb_typeof(v_alt), '') <> 'array' then v_alt := '[]'::jsonb; end if;
  for a in
    with alt as (select nullif(e ->> 'id', '') id, e, o from jsonb_array_elements(v_alt) with ordinality x(e, o) where jsonb_typeof(e) = 'object'),
         neu as (select nullif(e ->> 'id', '') id, e, o from jsonb_array_elements(v_neu) with ordinality x(e, o) where jsonb_typeof(e) = 'object'),
         -- avec id : appariés par id
         mit as (select a1.e ae, n1.e ne from (select * from alt where id is not null) a1
                   full join (select * from neu where id is not null) n1 on a1.id = n1.id),
         -- T5 (M3.paie) : sans id, jugé par CONTENU — une entrée sans jumelle identique de l'autre côté est née ou disparue
         oa as (select e, row_number() over (partition by e order by o) n from alt where id is null),
         onn as (select e, row_number() over (partition by e order by o) n from neu where id is null),
         ohne as (select oa.e ae, onn.e ne from oa full join onn on oa.e = onn.e and oa.n = onn.n where oa.e is null or onn.e is null),
         paare as (select * from mit union all select * from ohne)
    select p.ae, p.ne from paare p
     where (coalesce(p.ae ->> 'status', '') = 'genehmigt' and p.ae ->> 'typ' in ('urlaub', 'krank') and coalesce(p.ae ->> 'deletedAt', '') = '')
        or (coalesce(p.ne ->> 'status', '') = 'genehmigt' and p.ne ->> 'typ' in ('urlaub', 'krank') and coalesce(p.ne ->> 'deletedAt', '') = '')
  loop
    -- le tuple de paie (M3.paie, bus 4fqi) ; un null JSON vaut un champ absent
    continue when a.ae is not null and a.ne is not null
      and (select array_agg(nullif(a.ae -> f, 'null'::jsonb) order by i) from unnest(array['status', 'deletedAt', 'typ', 'art', 'von', 'bis', 'name', 'fileId', 'auVorhanden']) with ordinality u(f, i))
          is not distinct from
          (select array_agg(nullif(a.ne -> f, 'null'::jsonb) order by i) from unnest(array['status', 'deletedAt', 'typ', 'art', 'von', 'bis', 'name', 'fileId', 'auVorhanden']) with ordinality u(f, i));
    for v_monat in
      select distinct to_char(m, 'YYYY-MM')
        from (values (a.ae), (a.ne)) p(e)
        cross join lateral (select coalesce(public.lohn_monat_zu_antraege_tag(left(p.e ->> 'von', 10)),   -- R-x5 : von impossible → bis
                                            public.lohn_monat_zu_antraege_tag(left(p.e ->> 'bis', 10))) v,
                                   coalesce(public.lohn_monat_zu_antraege_tag(left(p.e ->> 'bis', 10)),   -- R-x4 : bis vide OU impossible → von
                                            public.lohn_monat_zu_antraege_tag(left(p.e ->> 'von', 10))) b) d0
        cross join lateral (select d0.v, greatest(d0.b, d0.v) b where d0.v is not null and d0.b is not null) d
        cross join lateral generate_series(date_trunc('month', d.v), date_trunc('month', d.b), interval '1 month') m
       where p.e is not null
         and d.v > date '2000-01-01' and d.b - d.v < 3700
      union
      -- M3.paie 7gno (M3 nki6) : la RÈGLE EXACTE DE LA PAIE (nachweis.js jeTag compare des TEXTES) — un mois clos M est
      -- touché si von est non vide ET greatest(von, M-01) <= least(bis || von, M-31), tri "C", ancienne ET nouvelle valeur.
      -- Une valeur non vide sans forme de date (« 2026-1-5 », « 2026-10 », « irgendwann » en bis) est comptée par la paie :
      -- elle est jugée ici. « irgendwann » en von se trie après tout mois : rien compté, rien jugé.
      select m.monat
        from (select k.key monat
                from public.app_state s
                     cross join lateral jsonb_object_keys(case when s.value ~ '^\s*\{' then s.value::jsonb else '{}'::jsonb end) k(key)
               where s.key = v_vor || 'state:monatsabschluss'
              union
              select ma.monat from public.monatsabschluesse ma where v_vor = '' and ma.kanal = 'baustelle') m
        cross join (values (a.ae), (a.ne)) p(e)
       where m.monat ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'
         and p.e is not null and jsonb_typeof(p.e) = 'object'
         and coalesce(p.e ->> 'von', '') <> ''
         and greatest((p.e ->> 'von') collate "C", (m.monat || '-01') collate "C")
             <= least(coalesce(nullif(p.e ->> 'bis', ''), p.e ->> 'von') collate "C", (m.monat || '-31') collate "C")
       order by 1
    loop
      if public.lohnmonat_geschlossen(v_monat, v_vor) then
        raise exception 'Monat % ist abgeschlossen — zuerst den Monat wieder öffnen', v_monat
          using errcode = '42501';
      end if;
    end loop;
  end loop;
  return new;
end;
$$;
revoke all on function public.lohn_monat_antraege_garde() from public, anon, authenticated;

drop trigger if exists trg_19z_lohn_monat_antraege on public.app_state;
create trigger trg_19z_lohn_monat_antraege
  before insert or update on public.app_state
  for each row when (new.key in ('state:antraege', 'demo:state:antraege'))
  execute function public.lohn_monat_antraege_garde();

do $angleichen$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$angleichen$;
