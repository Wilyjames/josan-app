-- =============================================================================
--  LOT J · 11.11.2026 — GELD-SICHT ② : L'INTERRUPTEUR, ET LES DEUX MASQUES
--  SERVEUR (Mietmaterial, Vorschuss). TOUT ARRIVE DÉSARMÉ.
-- =============================================================================
--  RÈGLE DU LOT (propriétaire) : aucun droit n'est retiré sans sa décision.
--  Tout ce qui RÉDUIT ce qu'un profil reçoit est derrière un interrupteur AUS
--  par défaut. AUS = le comportement d'aujourd'hui, à l'octet : cette migration
--  ne redéfinit AUCUNE fonction existante du chemin de lecture ou d'écriture ;
--  elle pose une ligne de matrice DÉSARMÉE (scharf = false → app_state_lese_urteil
--  rend null, comme sans ligne) ; la règle « schreiben » / « ohne » de la base
--  Dispo n'est posée qu'EIN (geld_sicht_abgleichen) : à AUS la spec de
--  state:material est celle d'avant le lot, lecture ET écriture.
--
--  L'INTERRUPTEUR (motif de la maison) : app_config.read_from["geld_sicht.<partie>"]
--  = "ein". Absent ou toute autre valeur : AUS. Parties :
--    material   F3 — les montants de state:material.miete (et de leur trace dans
--               state:material.audit) ne partent plus que vers material.miete_geld ;
--    vorschuss  F4 — le montant d'un Vorschuss d'un autre suit
--               antraege.vorschuss_betrag_sehen au lieu de lohn.betraege_lesen ;
--    potenzial, doku — parties lues par le CLIENT seul (cloche Statistik, envoi
--               d'une Dokumentation) ; le serveur les ignore.
--  Runbook : docs/schalter/geld-sicht.md.
--
--  COMMENT LA BASCULE ARRIVE AU SERVEUR : un déclencheur sur app_config (ligne
--  read_from seulement) appelle geld_sicht_abgleichen(), qui aligne la matrice
--  et les spécifications sur l'interrupteur. UNE commande suffit donc, la même
--  que pour les autres interrupteurs ; l'alignement est idempotent et n'écrit
--  que ce qui diffère (aucune écriture quand un autre interrupteur bouge).
--
--  F3 — state:material. Constat : aucun profil Dispo ne passe par une part ;
--  tous lisent la ligne entière, donc le tiroir « miete » avec prix, frais,
--  Kaution, coût final et Mietschein — le masque n'existait qu'à l'écran
--  (mieteGeldSicht). EIN : la ligne entière ne se lit plus qu'avec
--  material.miete_geld (ou schreiben.material, voir plus bas) ; tout autre profil Dispo reçoit, par app_state_eigen_lesen
--  / kv_tabellen_lesen (la voie des Anträge et de state:dokumentationen), la
--  valeur ENTIÈRE moins : miete[].preis, nebenkosten, endkosten, anhangId,
--  anhangName, et ces mêmes champs dans vorher / nachher des lignes d'audit des
--  locations. Il garde la location elle-même (désignation, loueur, chantier,
--  dates, statut, retour) : le suivi des retours continue. Il ÉCRIT par
--  app_state_eigen_schreiben (« schreiben » : « ganz », jugé par la matrice
--  d'écriture comme avant) : les champs cachés sont REMIS depuis le serveur.
--  Le Mitarbeiter : inchangé (sa part « ma » = projecteur, sans « miete »
--  depuis 20261110110100 ; app_state_eigen_spec_fuer lui rend « ma » seule).
--
--  QUI ÉCRIT LES LOCATIONS LIT CE QU'IL ÉCRIT (consigne du 11.11, coordinateur).
--  La ligne entière se lit avec material.miete_geld OU schreiben.material — le
--  droit que la porte des locations exige (mieteRecht). Raison mesurée : un
--  profil qui saisit une location ou confirme une Rückgabe SANS lire les
--  montants enverrait une location neuve dont le moteur « ohne » retire prix,
--  Kaution et Mietschein (aucune valeur serveur à remettre), et un Endkosten
--  calculé sur des prix qu'il ne voit pas. Avec cette règle, l'écriture d'une
--  location passe toujours par la ligne entière : rien n'est perdu ni effacé.
--  Aujourd'hui cela ne concerne que le Fuhrpark (schreiben.material sans
--  material.miete_geld) : il reçoit EIN ce qu'il reçoit AUS. Aucun droit n'est
--  donné ni retiré. Un profil qui écrit le Lager par un autre droit et passe par
--  sa part ne touche pas « miete » : les champs cachés reviennent du serveur.
--
--  F4 — state:sonstige_antraege. Constat : le montant (betrag, abzug*) d'un
--  Vorschuss d'un AUTRE est déjà masqué au serveur pour qui n'a pas
--  lohn.betraege_lesen (20261027040770). EIN : la ligne entière et la règle
--  « ohne » suivent antraege.vorschuss_betrag_sehen (20261111109000) ; AUS : elles
--  reprennent lohn.betraege_lesen. Le demandeur lit toujours le sien (« *fremd »).
--
--  RISQUE : à la pose, nul (rien n'est armé ; preuve de parité : banc
--  src/__tests__/lot-j-geld-sicht/geld-sicht-pglite.test.js, AUS = avant, clé
--  pour clé, pour sept profils et le Mitarbeiter). À la bascule : voir le runbook.
--  VERROU : create function ×4, create trigger sur app_config (ACCESS EXCLUSIVE
--  bref sur app_config, une table de quelques lignes), 1 insert dans
--  app_state_lesematrix ; à la pose (AUS) aucune spec ne bouge.
--  Rejouable (create or replace, drop trigger if exists, on conflict, garde « ohne »).
--  ROLLBACK :
--    update public.app_config set value = value - 'geld_sicht.material' - 'geld_sicht.vorschuss'
--     where key = 'read_from';                       -- désarme (le déclencheur réaligne)
--    drop trigger if exists trg_95_geld_sicht_abgleich on public.app_config;
--    update public.app_state_lesematrix set scharf = false where grundschluessel = 'state:material';
--    (la règle « schreiben » / « ohne » de state:material part avec le désarmement :
--     geld_sicht_abgleichen la retire à AUS)
-- =============================================================================

-- 1) L'INTERRUPTEUR ------------------------------------------------------------
create or replace function public.geld_sicht_an(p_teil text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> ('geld_sicht.' || p_teil) = 'ein'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.geld_sicht_an(text) is
  'LOT J 11.11.2026 : interrupteur read_from["geld_sicht.<partie>"] = "ein" (material, vorschuss, potenzial, doku). Absent = AUS.';
revoke all on function public.geld_sicht_an(text) from public, anon;
grant execute on function public.geld_sicht_an(text) to authenticated, service_role;

-- 2) LE DROIT D'UNE RÈGLE « ohne » DU VORSCHUSS, dans une spécification --------
--  Remplace le droit des règles qui masquent antraege[].betrag d'un autre — au
--  sommet de la spec et dans ses parts « ma » / « dispo » si elles en portent.
--  Ne touche que les règles qui portent l'un des deux droits connus.
create or replace function public.geld_sicht_vorschuss_spec(p_spec jsonb, p_recht text)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  v jsonb := p_spec;
  t text;
begin
  if jsonb_typeof(v) is distinct from 'object' then return p_spec; end if;
  if jsonb_typeof(v -> 'ohne') = 'array' then
    v := jsonb_set(v, '{ohne}', coalesce((
      select jsonb_agg(case when jsonb_typeof(r.x) = 'object'
                             and r.x -> 'pfade' @> '[["antraege", "*fremd", "betrag"]]'::jsonb
                             and r.x ->> 'recht' in ('lohn.betraege_lesen', 'antraege.vorschuss_betrag_sehen')
                            then r.x || jsonb_build_object('recht', p_recht) else r.x end order by r.n)
        from jsonb_array_elements(v -> 'ohne') with ordinality r(x, n)), '[]'::jsonb));
  end if;
  foreach t in array array['ma', 'dispo'] loop
    if jsonb_typeof(v -> t) = 'object' then
      v := jsonb_set(v, array[t], public.geld_sicht_vorschuss_spec(v -> t, p_recht));
    end if;
  end loop;
  return v;
end;
$$;
revoke all on function public.geld_sicht_vorschuss_spec(jsonb, text) from public, anon, authenticated;

-- 3) L'ALIGNEMENT : la matrice et les specs suivent l'interrupteur -------------
create or replace function public.geld_sicht_abgleichen()
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_mat   boolean := public.geld_sicht_an('material');
  v_vor   boolean := public.geld_sicht_an('vorschuss');
  v_recht text := case when v_vor then 'antraege.vorschuss_betrag_sehen' else 'lohn.betraege_lesen' end;
  n_mat   int := 0;
  n_zeile int := 0;
  n_spec  int := 0;
  n_mspec int := 0;
  v_regel jsonb := '{"schreiben": "ganz", "ohne": [
         {"recht": "material.miete_geld|schreiben.material",
          "pfade": [["miete", "*", "preis"], ["miete", "*", "nebenkosten"], ["miete", "*", "endkosten"],
                    ["miete", "*", "anhangId"], ["miete", "*", "anhangName"]]},
         {"recht": "material.miete_geld|schreiben.material", "wenn": {"aktion": "miete_angelegt"},
          "pfade": [["audit", "*", "nachher", "preis"], ["audit", "*", "nachher", "nebenkosten"], ["audit", "*", "nachher", "endkosten"],
                    ["audit", "*", "nachher", "anhangId"], ["audit", "*", "nachher", "anhangName"]]},
         {"recht": "material.miete_geld|schreiben.material", "wenn": {"aktion": "miete_geaendert"},
          "pfade": [["audit", "*", "vorher", "preis"], ["audit", "*", "vorher", "nebenkosten"], ["audit", "*", "vorher", "endkosten"],
                    ["audit", "*", "vorher", "anhangId"], ["audit", "*", "vorher", "anhangName"],
                    ["audit", "*", "nachher", "preis"], ["audit", "*", "nachher", "nebenkosten"], ["audit", "*", "nachher", "endkosten"],
                    ["audit", "*", "nachher", "anhangId"], ["audit", "*", "nachher", "anhangName"]]},
         {"recht": "material.miete_geld|schreiben.material", "wenn": {"aktion": "miete_rueckgabe_bestaetigt"},
          "pfade": [["audit", "*", "vorher", "endkosten"], ["audit", "*", "nachher", "endkosten"]]},
         {"recht": "material.miete_geld|schreiben.material", "wenn": {"aktion": "miete_rueckgabe_zurueckgenommen"},
          "pfade": [["audit", "*", "vorher", "endkosten"], ["audit", "*", "nachher", "endkosten"]]}]}'::jsonb;
begin
  -- F3 : la ligne de state:material s'arme ou se désarme.
  update public.app_state_lesematrix
     set scharf = v_mat
   where grundschluessel = 'state:material' and permission = 'material.miete_geld|schreiben.material'
     and scharf is distinct from v_mat;
  get diagnostics n_mat = row_count;
  -- F3 : la règle « schreiben » / « ohne » de la base Dispo n'existe qu'EIN (AUS = la spec d'avant le lot).
  if v_mat then
    update public.app_state_eigen_spec
       set spec = spec || v_regel
     where grundschluessel = 'state:material'
       and (spec -> 'ohne' is distinct from v_regel -> 'ohne' or spec -> 'schreiben' is distinct from v_regel -> 'schreiben');
  else
    update public.app_state_eigen_spec
       set spec = spec - 'schreiben' - 'ohne'
     where grundschluessel = 'state:material'
       and spec -> 'ohne' = v_regel -> 'ohne' and spec -> 'schreiben' = v_regel -> 'schreiben';
  end if;
  get diagnostics n_mspec = row_count;
  -- F4 : la ligne et la règle du Vorschuss changent de droit.
  update public.app_state_lesematrix
     set permission = v_recht
   where grundschluessel = 'state:sonstige_antraege'
     and permission in ('lohn.betraege_lesen', 'antraege.vorschuss_betrag_sehen')
     and permission <> v_recht;
  get diagnostics n_zeile = row_count;
  update public.app_state_eigen_spec
     set spec = public.geld_sicht_vorschuss_spec(spec, v_recht)
   where grundschluessel = 'state:sonstige_antraege'
     and spec is distinct from public.geld_sicht_vorschuss_spec(spec, v_recht);
  get diagnostics n_spec = row_count;
  return jsonb_build_object('material', v_mat, 'vorschuss', v_vor, 'vorschuss_recht', v_recht,
                            'geaendert', jsonb_build_object('material_zeile', n_mat, 'material_spec', n_mspec, 'vorschuss_zeile', n_zeile, 'vorschuss_spec', n_spec));
end;
$$;
comment on function public.geld_sicht_abgleichen() is
  'LOT J 11.11.2026 : aligne app_state_lesematrix (state:material, state:sonstige_antraege) et la spec du Vorschuss sur read_from["geld_sicht.*"]. Idempotent ; appelé par trg_95_geld_sicht_abgleich. Rend l''état.';
revoke all on function public.geld_sicht_abgleichen() from public, anon, authenticated;
grant execute on function public.geld_sicht_abgleichen() to service_role;

create or replace function public.geld_sicht_abgleich_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  perform public.geld_sicht_abgleichen();
  return null;
end;
$$;
revoke all on function public.geld_sicht_abgleich_trg() from public, anon, authenticated;

drop trigger if exists trg_95_geld_sicht_abgleich on public.app_config;
create trigger trg_95_geld_sicht_abgleich
  after insert or update on public.app_config
  for each row when (new.key = 'read_from')
  execute function public.geld_sicht_abgleich_trg();

-- 4) F3 — state:material : la ligne DÉSARMÉE. La règle « schreiben » / « ohne »
--  (base Dispo) n'est PAS posée ici : geld_sicht_abgleichen() la pose quand
--  geld_sicht.material passe EIN et la retire à AUS (banc d'écriture AUS,
--  src/__tests__/lot-j-geld-sicht/geld-sicht-schreiben-aus-pglite.test.js : posée
--  à AUS, elle ouvrait app_state_eigen_schreiben* sur state:material à cinq
--  profils Dispo, qui avant le lot refusait « n'a pas de part »).
--  La part « ma » (projecteur du Mitarbeiter) reste telle quelle : « || » ne
--  pose que « schreiben » et « ohne » au sommet.
insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values
  ('state:material', 'material.miete_geld|schreiben.material', false,
   'LOT J 11.11.2026 (109100) : la ligne entiere (montants du Mietmaterial). DESARMEE ; s''arme par read_from["geld_sicht.material"] = "ein" (geld_sicht_abgleichen).')
on conflict (grundschluessel) do nothing;

-- 5) Si l'interrupteur était déjà posé (rejeu) : aligner. À la première pose : rien.
select public.geld_sicht_abgleichen();
