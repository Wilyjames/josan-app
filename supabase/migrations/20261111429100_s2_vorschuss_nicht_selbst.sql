-- =============================================================================
-- M2 · zéro S2 (audit-komm 11.11.2026, MAJEURE) — personne ne décide SON
-- propre Vorschuss.
--
-- FAUTE : app_state_vorschuss_garde (20261107152800:44, greffée S-PAIE-10 par
-- 20261111420500) laisse passer toute écriture dès que
-- authorize('antraege.vorschuss_entscheiden') est vrai, sans comparer le
-- compte au bénéficiaire. Un profil Lohn (ou GF, Admin) lié à une fiche
-- Mitarbeiter (profiles.mitarbeiter_id) accorde son propre Vorschuss
-- (antrag.mitarbeiterId = sa fiche) : accepté.
-- Banc : src/__tests__/audit-komm-1111/s2-vorschuss-selbst-genehmigen-pglite.test.js
--
-- CORRECTION, derrière l'interrupteur NEUF read_from["antraege.vorschuss_nicht_selbst"]
-- = 'ein' (AUS par défaut : mot pour mot comme aujourd'hui) :
--   pour un compte AVEC le droit, chaque Vorschuss qui est le SIEN (ancien ou
--   nouvel état) est jugé exactement comme le jugent les comptes SANS le droit
--   (même boucle, mêmes règles L-D4/L-D5) : décider (→ genehmigt/abgelehnt)
--   refusé, montant d'un accordé figé, accordé ni à la corbeille ni hors liste,
--   sortie d'un état décidé refusée sauf genehmigt → abgezogen avec
--   schreiben.lohn_abzuege ; et un Vorschuss sien ne change pas de
--   bénéficiaire. Message : « Ein eigener Vorschuss wird von einer anderen
--   Person entschieden » (42501). Les Vorschüsse des AUTRES : rien ne change.
--   « Sien » : antrag.mitarbeiterId ∈ ids du compte (app_state_eigene_ids()
--   ∪ profiles.mitarbeiter_id ± « ma: » ∪ profiles.mitarbeiter_uuid) ; sans
--   mitarbeiterId, le nom (app_state_eigener_name(), espaces réduits).
--   Un compte sans fiche ni nom : sortie immédiate, comme aujourd'hui.
-- SEUL DÉCIDEUR : si aucun autre profil n'a le droit, son propre Vorschuss
-- reste « beantragt » — voulu (docs/schalter/antraege.vorschuss_nicht_selbst.md).
--
-- GREFFE par motif exact sur la définition en place (pg_get_functiondef) :
-- chaque motif une seule fois, sinon P0001 et rien n'est changé (le ⑤ a deux
-- formes, avec ou sans S-PAIE-10 : une seule doit être là) ; sautée si la
-- marque /* 20261111429100 */ est là ; notice si la fonction est absente.
-- Mêmes attributs (SECURITY DEFINER, search_path figé), mêmes droits.
-- ROLLBACK : interrupteur AUS (immédiat) ; complet : rejouer la définition
-- d'avant (pg_get_functiondef relevée avant la greffe : 20261107152800 +
-- greffe 20261111420500) puis drop des trois fonctions neuves.
-- =============================================================================

create or replace function public.vorschuss_nicht_selbst_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'antraege.vorschuss_nicht_selbst' = 'ein'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.vorschuss_nicht_selbst_an() from public, anon, authenticated;

-- ids du compte appelant : ceux de la porte MA (app_state_eigene_ids) et, sans
-- condition, la fiche que le profil nomme (plus strict : on ne décide pas d'un
-- Vorschuss au nom de la fiche qu'on revendique, même contestée).
create or replace function public.vorschuss_selbst_ids()
returns text[]
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce(array_agg(distinct t.i) filter (where t.i is not null and t.i <> ''), '{}')
    from (
      select unnest(public.app_state_eigene_ids()) as i
      union all
      select unnest(array[p.mitarbeiter_id,
                          regexp_replace(coalesce(p.mitarbeiter_id, ''), '^ma:', ''),
                          'ma:' || nullif(regexp_replace(coalesce(p.mitarbeiter_id, ''), '^ma:', ''), ''),
                          p.mitarbeiter_uuid::text])
        from public.profiles p
       where p.id = auth.uid()
    ) t;
$$;
revoke all on function public.vorschuss_selbst_ids() from public, anon, authenticated;

create or replace function public.vorschuss_ist_eigen(p_x jsonb, p_ids text[], p_name text)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(jsonb_typeof(p_x) = 'object' and (
           (nullif(btrim(coalesce(p_x ->> 'mitarbeiterId', '')), '') is not null
             and (p_x ->> 'mitarbeiterId' = any (coalesce(p_ids, '{}'))
                  or regexp_replace(p_x ->> 'mitarbeiterId', '^ma:', '') = any (coalesce(p_ids, '{}'))))
           or (nullif(btrim(coalesce(p_x ->> 'mitarbeiterId', '')), '') is null and p_name is not null
             and regexp_replace(lower(btrim(coalesce(p_x ->> 'name', ''))), '\s+', ' ', 'g')
                 = regexp_replace(p_name, '\s+', ' ', 'g'))), false);
$$;
revoke all on function public.vorschuss_ist_eigen(jsonb, text[], text) from public, anon, authenticated;

do $do$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_vorschuss_garde()');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_paare text[][] := array[
    -- ① le message devient variable ; l'état « compte décideur, Vorschuss sien »
    array[$a$  v_msg    constant text := 'Keine Berechtigung — einen Vorschuss entscheiden nur Geschäftsführung und Lohn (antraege.vorschuss_entscheiden)';
$a$, $n$  v_msg    text := 'Keine Berechtigung — einen Vorschuss entscheiden nur Geschäftsführung und Lohn (antraege.vorschuss_entscheiden)';
  v_selbst boolean := false;   -- 20261111429100 : décideur jugé sur SES Vorschüsse
  v_eig    text[];
  v_name   text;
$n$],
    -- ② le décideur ne sort plus d'office quand l'interrupteur est EIN
    array[$a$  if public.authorize('antraege.vorschuss_entscheiden') then return new; end if;
$a$, $n$  /* 20261111429100 S2-VORSCHUSS-NICHT-SELBST : sous read_from["antraege.vorschuss_nicht_selbst"]='ein',
     un compte décideur est jugé comme un compte sans le droit sur les Vorschüsse qui sont
     les SIENS (ancien ou nouvel état) ; ceux des autres restent libres. */
  if public.authorize('antraege.vorschuss_entscheiden') then
    if not public.vorschuss_nicht_selbst_an() then return new; end if;
    v_eig := public.vorschuss_selbst_ids();
    v_name := public.app_state_eigener_name();
    if coalesce(array_length(v_eig, 1), 0) = 0 and v_name is null then return new; end if;
    v_selbst := true;
    v_msg := 'Ein eigener Vorschuss wird von einer anderen Person entschieden';
  end if;
$n$],
    -- ③ la liste disparaît : seuls les accordés siens comptent pour le décideur
    array[$a$            and coalesce(y ->> 'geloescht', 'false') not in ('true')) then
$a$, $n$            and coalesce(y ->> 'geloescht', 'false') not in ('true')
            and (not v_selbst or public.vorschuss_ist_eigen(y, v_eig, v_name))) then
$n$],
    -- ④ dans la boucle : le décideur ne juge que ses Vorschüsse ; un sien ne change pas de bénéficiaire
    array[$a$    if coalesce(e ->> 'typ', '') <> 'vorschuss' and coalesce(a ->> 'typ', '') <> 'vorschuss' then continue; end if;
$a$, $n$    if coalesce(e ->> 'typ', '') <> 'vorschuss' and coalesce(a ->> 'typ', '') <> 'vorschuss' then continue; end if;
    if v_selbst then
      if not public.vorschuss_ist_eigen(a, v_eig, v_name) and not public.vorschuss_ist_eigen(e, v_eig, v_name) then continue; end if;
      if public.vorschuss_ist_eigen(a, v_eig, v_name) and not public.vorschuss_ist_eigen(e, v_eig, v_name) then
        raise exception '%', v_msg using errcode = '42501';
      end if;
    end if;
$n$],
    -- ⑤ un accordé ne sort pas de la liste : pour le décideur, les siens seulement
    --   (forme S-PAIE-10, 20261111420500 ; la forme d'avant est le ⑤ bis ci-dessous)
    array[$a$          and not coalesce(v_nids ? (y ->> 'id'), false)) then
$a$, $n$          and not coalesce(v_nids ? (y ->> 'id'), false)
          and (not v_selbst or public.vorschuss_ist_eigen(y, v_eig, v_name))) then
$n$]
  ];
  -- ⑤ bis : même greffe sur la forme de 20261107152800 (base sans S-PAIE-10) ;
  -- exactement UNE des deux formes doit être là, une seule fois.
  v_p5bis text[] := array[$a$                           where jsonb_typeof(z) = 'object' and z ->> 'id' = y ->> 'id')) then
$a$, $n$                           where jsonb_typeof(z) = 'object' and z ->> 'id' = y ->> 'id')
          and (not v_selbst or public.vorschuss_ist_eigen(y, v_eig, v_name))) then
$n$];
  v_i int;
  v_alt text;
  v_n5 int;
  v_n5bis int;
begin
  if v_def is null then
    raise notice '20261111429100 : greffe sautée — app_state_vorschuss_garde absente de cette base';
    return;
  end if;
  if position('/* 20261111429100' in v_def) > 0 then return; end if;   -- déjà greffée
  v_n5 := (length(v_def) - length(replace(v_def, v_paare[5][1], ''))) / length(v_paare[5][1]);
  v_n5bis := (length(v_def) - length(replace(v_def, v_p5bis[1], ''))) / length(v_p5bis[1]);
  if v_n5 = 0 and v_n5bis = 1 then
    v_paare[5][1] := v_p5bis[1];
    v_paare[5][2] := v_p5bis[2];
  elsif not (v_n5 = 1 and v_n5bis = 0) then
    raise exception '20261111429100 : app_state_vorschuss_garde — le motif 5 (% / bis %) manque ou n''est pas unique ; rien n''est changé', v_n5, v_n5bis
      using errcode = 'P0001';
  end if;
  for v_i in 1 .. array_length(v_paare, 1) loop
    v_alt := v_paare[v_i][1];
    if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
      raise exception '20261111429100 : app_state_vorschuss_garde — le motif % manque ou n''est pas unique ; rien n''est changé', v_i
        using errcode = 'P0001';
    end if;
  end loop;
  for v_i in 1 .. array_length(v_paare, 1) loop
    v_def := replace(v_def, v_paare[v_i][1], v_paare[v_i][2]);
  end loop;
  execute v_def;
end
$do$;
