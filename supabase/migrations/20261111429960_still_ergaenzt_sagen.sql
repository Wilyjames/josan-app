-- =============================================================================
-- M2.chef-serveur-2 · 11.11.2026 — « still_ergaenzt » DIT CE QU'IL NE GARDE PAS.
-- Interrupteur read_from["kv.still_ergaenzt_sagen"], AUS par défaut.
-- =============================================================================
-- FAUTE (mesurée, banc src/__tests__/zero-still-ergaenzt-1111/still-ergaenzt-sagen-pglite.test.js ①) :
--  trg_17 app_state_feldprojektion_garde (20261028020000:489, corps 20261028020700,
--  greffé 20261111428900) : pour une clé still_ergaenzt (aujourd'hui SEULE
--  app:stammdaten), une écriture qui n'AJOUTE que des clés hors des groupes de la
--  session passe SANS RIEN ÉCRIRE : la version monte, le client reçoit « ok ».
--  Voulu pour la normalisation (normSd remet ses défauts : chefTel "", psa {},
--  zielStunden 40 …) ; MENTEUR pour une vraie donnée (azkModus, kundenStammdaten,
--  une adresse de chantier, verbrauch 9 posé par qui ne tient pas « kraftstoff »,
--  une clé neuve) : perdue en silence. Rôles touchés (droits de prod) : lohn,
--  kraftstoff, unterkunft ; et teamleiter, einsatzleiter, verwaltung pour les
--  champs du groupe kraftstoff.
--
-- LE GESTE (EIN) : dans la branche still_ergaenzt, avant de rendre l'ancienne
--  valeur, app_state_still_ergaenzt_sagen(gk, alt, neu) liste les AJOUTS (chemin,
--  valeur) — même appariement que app_state_feld_nur_ergaenzt (objets par clé,
--  listes par id) — et refuse ceux qui ne sont pas de la normalisation :
--    toléré (silence, comme aujourd'hui) : valeur VIDE (null, "", [], {}, ou objet /
--      liste dont tout est vide — 0 et false NE sont PAS vides : « zéro est une
--      valeur », S074-2), OU valeur égale au défaut de normSd pour ce chemin
--      (app_state_still_normwerte : le catalogue des défauts NON vides de
--      src/lib/lohn.js normSd, figé par le banc contre normSd lui-même) ;
--    refusé et DIT : tout autre ajout → 42501
--      message « Keine Berechtigung — nicht gespeichert, gehört nicht zum eigenen
--      Schreibbereich: <chemins> (<clé>) », hint 'feld_nicht_erlaubt',
--      detail = tableau JSON des chemins (jamais les valeurs).
--  Rien n'est écrit dans les deux cas (comme aujourd'hui). Le reste de la garde
--  (projection, 42501 des changements, « ganz ») : inchangé.
--  AUS (clé absente, « aus », toute autre valeur que 'ein') : la fonction rend
--  aussitôt — mot pour mot le comportement d'aujourd'hui.
--
-- GREFFE : sur le corps EN VIGUEUR (pg_get_functiondef), motif exact
--  « if v_def.still_ergaenzt and public.app_state_feld_nur_ergaenzt(v_alt, v_neu) then »,
--  exactement 1 occurrence (sinon exception), marque /* 20261111429960 … */
--  (déjà là : saut), fonction absente : notice. Pas de trigger neuf, pas de
--  table, pas de ligne de app_state_feldprojektion / feldgruppe / role_permissions.
--  Avec 428900 : cette greffe vient APRÈS la sienne, motif disjoint.
--  Avec 429600 (L21, branche m2/zero-l21-lohn-stammdaten-1111) : L21 rend les
--  sept réglages de paie au groupe lohn → le Lohn les ÉCRIT (pas de branche
--  still) ; sous EIN, les autres rôles qui les ajoutent sont refusés et dits.
-- RECHTES : sagen / zusaetze / leer / normwerte / an : SECURITY DEFINER ou
--  immutable, search_path figé, revoke public/anon/authenticated (seule la
--  garde, DEFINER, les appelle).
-- RUNBOOK : docs/schalter/kv-still-ergaenzt-sagen.md
-- ROLLBACK : sofort : update public.app_config set value = value - 'kv.still_ergaenzt_sagen' where key = 'read_from';
--   ganz : rejouer le corps de app_state_feldprojektion_garde() SANS la ligne
--   marquée /* 20261111429960 still_ergaenzt_sagen */ (pg_get_functiondef +
--   replace inverse), puis
--   drop function if exists public.app_state_still_ergaenzt_sagen(text, jsonb, jsonb);
--   drop function if exists public.app_state_still_zusaetze(jsonb, jsonb, text, text);
--   drop function if exists public.app_state_still_leer(jsonb);
--   drop function if exists public.app_state_still_normwerte(text);
--   drop function if exists public.app_state_still_ergaenzt_sagen_an();
-- =============================================================================

-- ① l'interrupteur ------------------------------------------------------------
create or replace function public.app_state_still_ergaenzt_sagen_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'kv.still_ergaenzt_sagen' from public.app_config c where c.key = 'read_from'), '') = 'ein'
$$;
revoke all on function public.app_state_still_ergaenzt_sagen_an() from public, anon, authenticated;

-- ② « vide » : null, "", [], {}, ou objet / liste dont tout est vide ----------
create or replace function public.app_state_still_leer(p jsonb)
returns boolean
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  v jsonb;
begin
  if p is null or p = 'null'::jsonb or p = '""'::jsonb then return true; end if;
  if jsonb_typeof(p) = 'object' then
    for v in select e.value from jsonb_each(p) e loop
      if not public.app_state_still_leer(v) then return false; end if;
    end loop;
    return true;
  end if;
  if jsonb_typeof(p) = 'array' then
    for v in select e from jsonb_array_elements(p) e loop
      if not public.app_state_still_leer(v) then return false; end if;
    end loop;
    return true;
  end if;
  return false;   -- nombre (0 compris), booléen (false compris), chaîne non vide
end $$;
revoke all on function public.app_state_still_leer(jsonb) from public, anon, authenticated;

-- ③ les défauts NON vides de normSd (src/lib/lohn.js), par chemin ---------------
--    « a[] » = tout élément de la liste a. Le banc compare ce catalogue à
--    ohneLohnTeil(normSd({})) et à normSd({kombinationen:[…]}) : un défaut changé
--    côté client rougit le banc avant d'être refusé en production.
create or replace function public.app_state_still_normwerte(p_gk text)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case p_gk
    when 'app:stammdaten' then
      '{"kunden": ["InfraGo", "Fwd", "DB Bahnbau", "Spitzke", "Leonhard Weiss", "Sonstige"],
        "verbrauch": 8, "preis": 2, "fuelBudget": 0, "zielStunden": 40, "istToleranz": 15, "urlaubTage": 25,
        "pausenregel": [{"h": 5, "min": 30}, {"h": 9, "min": 45}, {"h": 10, "min": 60}],
        "kombinationen[].aktiv": true}'::jsonb
    else '{}'::jsonb end
$$;
revoke all on function public.app_state_still_normwerte(text) from public, anon, authenticated;

-- ④ les ajouts (chemin lisible, motif, valeur) — appariement de app_state_feld_nur_ergaenzt
create or replace function public.app_state_still_zusaetze(p_alt jsonb, p_neu jsonb, p_pfad text, p_muster text)
returns table (pfad text, muster text, wert jsonb)
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  v_k  text;
  v_a  jsonb;
  v_n  jsonb;
  v_p  text;
  v_m  text;
  v_i  int;
begin
  if p_alt is not distinct from p_neu then return; end if;
  if p_alt is null or p_alt = 'null'::jsonb then
    pfad := p_pfad; muster := p_muster; wert := p_neu; return next; return;
  end if;
  if jsonb_typeof(p_alt) = 'object' and jsonb_typeof(p_neu) = 'object' then
    for v_k in select jsonb_object_keys(p_neu) loop
      v_p := case when p_pfad = '' then v_k else p_pfad || '.' || v_k end;
      v_m := case when p_muster = '' then v_k else p_muster || '.' || v_k end;
      if not (p_alt ? v_k) then
        pfad := v_p; muster := v_m; wert := p_neu -> v_k; return next;
      else
        return query select * from public.app_state_still_zusaetze(p_alt -> v_k, p_neu -> v_k, v_p, v_m);
      end if;
    end loop;
    return;
  end if;
  if jsonb_typeof(p_alt) = 'array' and jsonb_typeof(p_neu) = 'array' then
    v_i := 0;
    for v_a in select jsonb_array_elements(p_alt) loop
      for v_n in select jsonb_array_elements(p_neu) loop
        if (public.app_state_feld_ident(v_a, 'id') = public.app_state_feld_ident(v_n, 'id')
            or (v_a ->> 'id' is null and public.app_state_feld_nur_ergaenzt(v_a, v_n)))
           and public.app_state_feld_nur_ergaenzt(v_a, v_n) then
          return query select * from public.app_state_still_zusaetze(v_a, v_n,
            p_pfad || '[' || coalesce(case when jsonb_typeof(v_a) = 'object' then v_a ->> 'id' end, v_i::text) || ']',
            p_muster || '[]');
          exit;
        end if;
      end loop;
      v_i := v_i + 1;
    end loop;
  end if;
end $$;
revoke all on function public.app_state_still_zusaetze(jsonb, jsonb, text, text) from public, anon, authenticated;

-- ⑤ le juge : rend sans rien (AUS, ou que de la normalisation) ; sinon 42501 dit
create or replace function public.app_state_still_ergaenzt_sagen(p_gk text, p_alt jsonb, p_neu jsonb)
returns void
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_norm  jsonb;
  v_weg   text[];
begin
  if not public.app_state_still_ergaenzt_sagen_an() then return; end if;
  v_norm := public.app_state_still_normwerte(p_gk);
  select array_agg(z.pfad order by z.pfad) into v_weg
    from public.app_state_still_zusaetze(p_alt, p_neu, '', '') z
   where not public.app_state_still_leer(z.wert)
     and (v_norm -> z.muster) is distinct from z.wert;
  if coalesce(cardinality(v_weg), 0) = 0 then return; end if;
  raise exception 'Keine Berechtigung — nicht gespeichert, gehört nicht zum eigenen Schreibbereich: % (%)',
      array_to_string(v_weg[1:20], ', ') || case when cardinality(v_weg) > 20 then ' …' else '' end, p_gk
    using errcode = '42501', hint = 'feld_nicht_erlaubt', detail = to_jsonb(v_weg)::text;
end $$;
revoke all on function public.app_state_still_ergaenzt_sagen(text, jsonb, jsonb) from public, anon, authenticated;

-- ⑥ la greffe sur trg_17 ------------------------------------------------------
do $greffe$
declare
  v_fn    constant text := 'public.app_state_feldprojektion_garde()';
  v_marke constant text := '/* 20261111429960 still_ergaenzt_sagen */';
  v_motiv constant text := 'if v_def.still_ergaenzt and public.app_state_feld_nur_ergaenzt(v_alt, v_neu) then';
  v_neu   constant text := 'if v_def.still_ergaenzt and public.app_state_feld_nur_ergaenzt(v_alt, v_neu) then'
    || E'\n      perform public.app_state_still_ergaenzt_sagen(v_gk, v_alt, v_neu); /* 20261111429960 still_ergaenzt_sagen */';
  v_def   text;
  v_n     int;
begin
  if to_regprocedure(v_fn) is null then
    raise notice '429960 : % fehlt — nicht gepfropft', v_fn;
    return;
  end if;
  v_def := pg_get_functiondef(v_fn::regprocedure);
  if strpos(v_def, v_marke) > 0 then
    return;   -- déjà greffée
  end if;
  v_n := (length(v_def) - length(replace(v_def, v_motiv, ''))) / length(v_motiv);
  if v_n <> 1 then
    raise exception '429960 : motif « % » trouvé % fois dans % (attendu 1) — corps changé, greffe à revoir', v_motiv, v_n, v_fn;
  end if;
  execute replace(v_def, v_motiv, v_neu);
end
$greffe$;
