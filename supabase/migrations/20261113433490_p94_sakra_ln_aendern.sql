-- =============================================================================
-- 20261113433490 · P3 P94 (train 42, C-LN, M3.lnp3) — part SERVEUR : le Sakra change le LN de sa Baustelle
-- en NOUVELLE Fassung. A.mig, 14.11.2026 ; numéro inscrit dans NUMEROS avant le commit (feu CTRL 16:56Z) ;
-- EN PRÉPARATION : entre au SQL 42 sur décision de M4.
-- SOURCE : feat/sakra-ln-aendern@f69c47201d, supabase/migrations/20261031120300_k3_sakra_ln_aendern.sql
--   (251 l., md5 285d42e0, jamais posée). Spécification : bus travail/M4/lignes/T42/P94.txt.
-- CE QUI EST REPRIS, CE QUI NE L'EST PAS (relu contre 433010 et 433050) :
--   ⓪ app_state_ma_sitzung (Kontoart) : NON REPRIS. 20261113433010 (posée au 39) porte déjà cette part de la
--      source, SOUS read_from["ma:schutz_kontoart"]. Reprendre ⓪ écraserait 433010 par un corps plus ancien.
--   ① droit ln.sakra_aendern au catalogue (standard mitarbeiter, inamovible master) : repris, TEL QUEL.
--      SEMIS de role_permissions : NON fait à la pose. Tant que ma:schutz_kontoart est AUS, la règle de prod
--      d'app_state_ma_sitzung (« aucune ligne de role_permissions pour la rôle ») est la seule : UNE ligne
--      ('mitarbeiter', …) éteindrait la garde trg_15 pour CHAQUE compte MA (défaut mesuré par la source, ⑧).
--      Le droit se donne à l'allumage, par l'écran des droits (rechte_setzen, journal), APRÈS ma:schutz_kontoart.
--   ② ln_sakra_fassung_grund(alt, dok, id, name) : repris TEL QUEL. Fonction NEUVE : revoke public, anon,
--      authenticated (banc anon → 42501).
--   ③ app_state_ma_dokumente devient une ENVELOPPE : le corps en place (20261031099500, dernier) est renommé
--      app_state_ma_dokumente_basis (une fois, rejouable) ; l'enveloppe ne regarde que les documents NEUFS et
--      passe tout le reste à la basis, octet pour octet. Deux changements contre la source :
--        · INTERRUPTEUR serveur : read_from["ln:sakra_aendern"] = "an" (la clé du client) ; AUS → la basis seule ;
--        · le droit est lu par public.hat_recht (et non authorize) : aucun nom de rôle dans le code.
--      trg_15 (app_state_ma_eigene_garde) et l'enregistrement d'akte appellent app_state_ma_dokumente par son
--      nom : ils passent par l'enveloppe, sans autre changement.
-- INTERRUPTEUR : app_config.read_from["ln:sakra_aendern"] = "an". Clé absente (aujourd'hui) : rien ne change.
-- ALLUMAGE (ordre) : 1. read_from["ma:schutz_kontoart"] = "an" (433010) ; 2. écran des droits : ln.sakra_aendern
--   à la rôle mitarbeiter ; 3. read_from["ln:sakra_aendern"] = "an" (serveur et client ensemble). Staging d'abord.
-- RÜCKWEG (0 suppression, 0 drop) : immédiat : update public.app_config set value = value - 'ln:sakra_aendern'
--   where key = 'read_from'; → l'enveloppe rend exactement la basis. Le droit se retire par l'écran des droits
--   (rechte_setzen, trace au journal) ; la ligne du catalogue reste (inerte). Les Fassungen déjà écrites restent
--   (aucun retour automatique des données).
-- ATTENTION : une migration future qui réécrit app_state_ma_dokumente doit réécrire app_state_ma_dokumente_basis.
-- BANC : src/__tests__/t42-sql/p94-sakra-ln-aendern-pglite.test.js (rouge sans ce fichier).
-- =============================================================================

-- ① ---------------------------------------------------------------------------
insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
  ('ln.sakra_aendern', 'sonder', 'Leistungsnachweise', 'Sakra: Leistungsnachweis der eigenen Baustelle ändern',
   'Der Sakra ändert den digitalen Leistungsnachweis seiner Baustelle (Zeiten, Personen, Material, Bemerkungen), solange der Kunde nicht unterschrieben und der LN-Manager ihn nicht angenommen hat. Jede Änderung wird eine neue Fassung; die alte bleibt erhalten.',
   array['mitarbeiter']::text[], array['master']::text[])
on conflict (recht) do nothing;
-- (433490 : aucun semis de role_permissions à la pose — voir l'en-tête.)

-- ② ---------------------------------------------------------------------------
create or replace function public.ln_sakra_fassung_grund(p_alt jsonb, p_dok jsonb, p_id text, p_name text)
returns text
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_vor  jsonb;
  v_bs   text[];
  v_bi   int;
  v_e    jsonb;
  v_feld text;
begin
  if jsonb_typeof(p_dok) is distinct from 'object' or coalesce(p_dok ->> 'id', '') = '' then
    return 'Dokumente werden vom Mitarbeiterkonto nicht angelegt oder entfernt';
  end if;
  select a into v_vor from jsonb_array_elements(p_alt) a
   where jsonb_typeof(a) = 'object' and a ->> 'id' = p_dok ->> 'vorgaenger' limit 1;
  if v_vor is null or coalesce(v_vor ->> 'vorlage', '') not in ('LNW-FWD', 'LNW-FSG', 'LNW-INFRAGO') then
    return 'Dokumente werden vom Mitarbeiterkonto nicht angelegt oder entfernt';
  end if;
  -- Sakra dieses LN : Kasten « <Woche>|<Block> » des Vorgängers, irgendein Tag.
  v_bs := string_to_array(coalesce(v_vor ->> 'baustelle', ''), '|');
  if coalesce(array_length(v_bs, 1), 0) <> 2 or v_bs[2] !~ '^[0-9]+$' then
    return 'der Leistungsnachweis nennt keine Baustelle';
  end if;
  v_bi := v_bs[2]::int;
  if not exists (select 1 from generate_series(0, 6) d
                  where public.app_state_ma_sakra_der_schicht(v_bs[1], v_bi, d, p_id, p_name)) then
    return 'nur der Sakra dieser Baustelle ändert den Leistungsnachweis';
  end if;
  if coalesce(v_vor ->> 'zustand', '') in ('unterschrieben', 'archiviert', 'zurück erhalten') then
    return 'der Leistungsnachweis ist abgeschlossen';
  end if;
  if exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_vor -> 'unterschriften') = 'array'
                                                     then v_vor -> 'unterschriften' else '[]'::jsonb end) u
              where u ->> 'modus' = 'kundenmodus' or u ->> 'zone' = 'auftraggeber') then
    return 'der Kunde hat den Leistungsnachweis unterschrieben';
  end if;
  if exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_vor -> 'entscheidungen') = 'array'
                                                     then v_vor -> 'entscheidungen' else '[]'::jsonb end) e
              where e ->> 'art' = 'angenommen') then
    return 'der LN-Manager hat den Leistungsnachweis angenommen';
  end if;
  if exists (select 1 from jsonb_array_elements(p_alt) a
              where jsonb_typeof(a) = 'object' and a ->> 'vorgaenger' = v_vor ->> 'id') then
    return 'diese Fassung hat schon eine Folgefassung';
  end if;
  -- Die Fassung selbst : nächste der Kette, derselbe LN, frisch.
  if (p_dok ->> 'version') is distinct from (((v_vor ->> 'version')::numeric + 1)::bigint)::text
     or (p_dok ->> 'wurzel') is distinct from coalesce(v_vor ->> 'wurzel', v_vor ->> 'id')
     or coalesce(p_dok ->> 'zustand', '') not in ('Entwurf', 'zu ergänzen') then
    return 'die neue Fassung folgt nicht auf ihren Vorgänger';
  end if;
  foreach v_feld in array array['vorlage', 'baustelle', 'akte', 'anr', 'sids', 'zeitraum'] loop
    if coalesce(p_dok -> v_feld, 'null'::jsonb) is distinct from coalesce(v_vor -> v_feld, 'null'::jsonb) then
      return 'die neue Fassung gehört nicht zu diesem Leistungsnachweis (' || v_feld || ')';
    end if;
  end loop;
  foreach v_feld in array array['unterschriften', 'umlauf'] loop
    if jsonb_typeof(p_dok -> v_feld) = 'array' and jsonb_array_length(p_dok -> v_feld) > 0 then
      return 'die neue Fassung trägt schon ' || v_feld;
    end if;
  end loop;
  foreach v_feld in array array['verteilt', 'ausgabe', 'rueckgabe', 'rueckmeldung', 'sammelverantwortlicher'] loop
    if coalesce(p_dok -> v_feld, 'null'::jsonb) <> 'null'::jsonb then
      return 'die neue Fassung trägt schon ' || v_feld;
    end if;
  end loop;
  -- objekt.js#neueVersion (R35) : nur eine Freigabe des Vorgängers wird übernommen.
  for v_e in select e from jsonb_array_elements(case when jsonb_typeof(p_dok -> 'entscheidungen') = 'array'
                                                      then p_dok -> 'entscheidungen' else '[]'::jsonb end) e loop
    if v_e ->> 'art' is distinct from 'freigabe' or not exists (
         select 1 from jsonb_array_elements(case when jsonb_typeof(v_vor -> 'entscheidungen') = 'array'
                                                 then v_vor -> 'entscheidungen' else '[]'::jsonb end) f
          where f ->> 'art' = 'freigabe' and f ->> 'von' is not distinct from v_e ->> 'von'
            and f ->> 'am' is not distinct from v_e ->> 'am') then
      return 'die neue Fassung trägt eine Entscheidung, die der Vorgänger nicht trägt';
    end if;
  end loop;
  return null;
end $function$;
revoke all on function public.ln_sakra_fassung_grund(jsonb, jsonb, text, text) from public, anon, authenticated;

-- ③ ---------------------------------------------------------------------------
do $k3$
begin
  if not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                  where n.nspname = 'public' and p.proname = 'app_state_ma_dokumente_basis') then
    alter function public.app_state_ma_dokumente(jsonb, jsonb, text, text) rename to app_state_ma_dokumente_basis;
  end if;
end
$k3$;
revoke all on function public.app_state_ma_dokumente_basis(jsonb, jsonb, text, text) from public, anon, authenticated;

create or replace function public.app_state_ma_dokumente(p_alt jsonb, p_neu jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_neue  jsonb;
  v_rest  jsonb;
  v_dok   jsonb;
  v_grund text;
  v_r     jsonb;
begin
  if jsonb_typeof(p_alt) is distinct from 'array' or jsonb_typeof(p_neu) is distinct from 'array' then
    return public.app_state_ma_dokumente_basis(p_alt, p_neu, p_id, p_name);
  end if;
  -- Die Dokumente, die in der alten Liste nicht stehen (in ihrer Reihenfolge).
  -- (eine Jointure wie in R3.4 : linear, nicht eine Suche je Dokument)
  select coalesce(jsonb_agg(y.b order by y.nr), '[]'::jsonb) into v_neue
    from jsonb_array_elements(p_neu) with ordinality y(b, nr)
    left join (select distinct a ->> 'id' as id from jsonb_array_elements(p_alt) a) x on x.id = y.b ->> 'id'
   where x.id is null;
  -- 433490 : interrupteur serveur (même clé que le client) ; droit lu par hat_recht (pas de nom de rôle)
  if jsonb_array_length(v_neue) = 0
     or coalesce((select c.value ->> 'ln:sakra_aendern' from public.app_config c
                   where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), '') <> 'an'
     or not public.hat_recht('ln.sakra_aendern') then
    return public.app_state_ma_dokumente_basis(p_alt, p_neu, p_id, p_name);
  end if;
  for v_dok in select e from jsonb_array_elements(v_neue) e loop
    -- eine Fassung je Vorgänger, ein Dokument je Kennung
    if (select count(*) from jsonb_array_elements(v_neue) x
         where x ->> 'id' = v_dok ->> 'id' or x ->> 'vorgaenger' = v_dok ->> 'vorgaenger') > 1 then
      return jsonb_build_object('grund', 'Dokumente werden vom Mitarbeiterkonto nicht angelegt oder entfernt');
    end if;
    v_grund := public.ln_sakra_fassung_grund(p_alt, v_dok, p_id, p_name);
    if v_grund is not null then return jsonb_build_object('grund', v_grund); end if;
  end loop;
  select coalesce(jsonb_agg(y.b order by y.nr), '[]'::jsonb) into v_rest
    from jsonb_array_elements(p_neu) with ordinality y(b, nr)
   where not (y.b in (select e from jsonb_array_elements(v_neue) e));   -- v_neue ist klein (eine Fassung)
  v_r := public.app_state_ma_dokumente_basis(p_alt, v_rest, p_id, p_name);
  if v_r ? 'grund' then return v_r; end if;
  return jsonb_build_object('wert', coalesce(v_r -> 'wert', '[]'::jsonb) || v_neue);
end $function$;
revoke all on function public.app_state_ma_dokumente(jsonb, jsonb, text, text) from public, anon, authenticated;
