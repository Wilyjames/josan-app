-- =============================================================================
-- 20261213100000 · ZWILLING — LE DROIT DE FERMER SUIT LE CATALOGUE (Z1, 13.12.2026 ; clé zwilling:schliessen_katalog_1213).
-- Fiche : docs/schalter/zwilling-schliessen-katalog-1213.md. Réponse M3 (point 7) : « peut fermer = porteur actuel OU profil
-- désigné par la ligne du catalogue OU sa Vertretung, toujours sous les droits existants du module ».
--
-- ADDITIF SEULEMENT : une fonction neuve, aucune fonction existante réécrite, aucune table touchée, rien d'écrit.
-- `zwilling_darf_schliessen(kette, nr)` répond si la personne connectée peut fermer l'étape nr de cet Ablauf PAR LE
-- CATALOGUE : la ligne du modèle (zwilling_anker art 'modell') nomme un de ses profils, ou un profil qu'elle couvre ce jour
-- (zwilling_vertreten_von). Les étapes de classe paie ou geld (netz_schutz_klassen) restent à leur porteur : jamais par le
-- catalogue. Le porteur d'aujourd'hui garde son droit (règle d'hier, côté client) : cette fonction ne l'enlève à personne.
-- Clé AUS : 55000 ; le client ne l'appelle pas. Dépend de 20261213030000 (catalogue, Vertretung).
-- =============================================================================
create or replace function public.zwilling_darf_schliessen(p_kette_id text, p_nr int)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
  v_tag date;
  v_ketten jsonb;
  v_d jsonb;
  v_modell text;
  v_kl text;
  v_meine text[];
  v_vertr jsonb;
  v_kat text[];
  v_treffer text;
begin
  ich := public.zwilling_buero_garde();   -- bureau actif, et la clé du catalogue (étape 1) allumée
  if coalesce((select value ->> 'zwilling:schliessen_katalog_1213' from public.app_config where key = 'read_from'), '') <> 'an' then
    raise exception 'Schließen nach Katalog ist ausgeschaltet' using errcode = '55000';
  end if;
  if coalesce(p_kette_id, '') !~ '^funktion_folge:[a-z0-9_]{2,40}:' or p_nr is null or p_nr < 1 or p_nr > 8 then
    raise exception 'Unbekannter Schritt' using errcode = '22023';
  end if;
  v_tag := (now() at time zone 'Europe/Berlin')::date;
  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then v_ketten := null;
  end;
  if jsonb_typeof(v_ketten) is distinct from 'array' then return jsonb_build_object('darf', false, 'grund', 'nicht_gelesen'); end if;
  select e.value into v_d from jsonb_array_elements(v_ketten) e(value)
   where jsonb_typeof(e.value) = 'object' and e.value ->> 'id' = p_kette_id limit 1;
  if v_d is null then return jsonb_build_object('darf', false, 'grund', 'unbekannt'); end if;
  if (v_d -> 'abgebrochen') is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null' then
    return jsonb_build_object('darf', false, 'grund', 'abgebrochen');
  end if;
  v_modell := coalesce(nullif(v_d #>> '{kontext,folge,modell,id}', ''), split_part(p_kette_id, ':', 2));
  -- paie et geld : jamais par le catalogue (la classe la plus stricte connue du Netz)
  if to_regprocedure('public.netz_schutz_klasse_von(text,integer,text)') is not null then
    execute 'select public.netz_schutz_klasse_von($1, $2, null)' into v_kl using v_modell, p_nr;
    if v_kl in ('paie', 'geld') then return jsonb_build_object('darf', false, 'grund', 'geschuetzt', 'klasse', v_kl); end if;
  end if;
  select public.zwilling_zeile_profile(k.profile) into v_kat
    from public.zwilling_anker a join public.zwilling_katalog k on k.id = a.katalog_id
   where a.art = 'modell' and a.element = v_modell;
  if v_kat is null then return jsonb_build_object('darf', false, 'grund', 'ohne_zeile'); end if;
  v_vertr := public.zwilling_vertreten_von(ich, v_tag);
  v_meine := public.zwilling_konto_profile(ich);
  select x into v_treffer from unnest(v_kat) x where x = any (v_meine) limit 1;
  if v_treffer is not null then return jsonb_build_object('darf', true, 'via', 'katalog', 'profil', v_treffer); end if;
  select x into v_treffer from unnest(v_kat) x
   where exists (select 1 from jsonb_array_elements(v_vertr) e where e ->> 'profil' = x) limit 1;
  if v_treffer is not null then return jsonb_build_object('darf', true, 'via', 'vertretung', 'profil', v_treffer); end if;
  return jsonb_build_object('darf', false, 'grund', 'nicht_im_katalog');
end;
$$;
revoke all on function public.zwilling_darf_schliessen(text, int) from public, anon;
grant execute on function public.zwilling_darf_schliessen(text, int) to authenticated, service_role;
