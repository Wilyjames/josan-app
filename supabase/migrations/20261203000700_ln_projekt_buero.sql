-- =============================================================================
-- 20261203000700_ln_projekt_buero.sql — M9 (03.12.2026), lot OF-1 « Offenbach », tranche DB.
-- Spec : bus travail/M3/OFFENBACH-LN-MAIL-1203.md (OF-1 + complément 5). Clé client ln:projekt_buero_1203 (AUS).
-- =============================================================================
-- DEUX RÉGLAGES PAR PROJET, ÉCRITS PAR LA LEITUNG SEULE :
--   ln_modus                  text    null  — null = Standard (aujourd'hui) ; 'infrago_buero' = variante bureau ;
--   unterschrift_vor_freigabe boolean null  — null = ja (défaut) ; false = Freigabe sans la signature bureau.
--  NULL partout = le comportement d'aujourd'hui (src/modules/ln/projektBuero.js : istBueroProjekt,
--  unterschriftVorFreigabe).
--
-- OÙ VIT UN PROJET (constat, à lire avant tout) : la vérité est state:projekte (app_state, KV), écrite par
--  projekteRepository (src/modules/projekte/repository.js, aendern). La table public.projekte est la copie
--  relationnelle MORTE (20261104060000 la nomme obsolète, 20261104100000 « Q7 » retire tout droit à anon et
--  authenticated) : aucune session de l'app ne la lit ni ne l'écrit. Donc :
--   ① public.projekte reçoit les deux colonnes (additives, nulles, sans défaut) et un CHECK sur ln_modus,
--     pour que le schéma relationnel porte le même réglage le jour où le domaine y passera. Ses droits ne
--     bougent pas : authenticated/anon n'y ont toujours RIEN (ni lecture ni écriture) ; service_role/postgres
--     comme avant. Aucun GRANT.
--   ② la GARDE qui compte est sur le chemin vivant : trg_18d_ln_projekt_buero_felder (BEFORE INSERT OR UPDATE
--     sur app_state, clés state:projekte / demo:state:projekte). Une session authenticated/anon SANS
--     hat_recht('sonder.vollzugriff') (= la Leitung : master, chefin — rechte_katalog, l'« istAdmin » du
--     client) qui CHANGE ln_modus ou unterschrift_vor_freigabe d'un projet (le pose, le modifie, le vide, ou
--     crée un projet qui le porte) → 42501. Ce qui passe, inchangé :
--      · toute écriture dont ni l'ancienne ni la nouvelle valeur ne contient ces deux noms de champ
--        (= TOUTES les écritures d'aujourd'hui : chemin rapide, rien n'est parsé) ;
--      · l'écriture d'un projet dont les deux champs restent tels quels (Projektmanager, Statistiker,
--        Einsatzleitung, Teamleiter gardent leur droit « projekte » sur tout le reste) ;
--      · le retrait d'un projet (jugé ailleurs : pd-05, P0001 de la liste) ;
--      · le service (pas de claims authenticated/anon) ; une valeur illisible ou qui n'est pas une liste.
--     Un INSERT (upsert de la clé) est jugé contre la ligne EXISTANTE de la clé : un upsert qui ne change
--     pas les deux champs passe comme un UPDATE.
--  Le droit de la Leitung est un droit EXISTANT (sonder.vollzugriff) : aucune ligne de role_permissions,
--  aucun droit neuf. La garde ne lit PAS la clé ln:projekt_buero_1203 : elle protège aussi sous AUS (une
--  valeur posée par un autre profil sous AUS ne s'allume pas au passage à AN) et ne refuse rien
--  d'aujourd'hui, puisque personne n'écrit encore ces champs.
--
-- PROBE : un BEFORE de plus sur app_state → dokumente_probe_wachen_angleichen() à la fin (règle de
--  20261103171100, comme 20261112418620).
-- SÉCURITÉ : la fonction est SECURITY DEFINER avec search_path = '' (tout est qualifié) ; revoke all à
--  public, anon, authenticated (seul le déclencheur l'appelle). Aucun GRANT.
-- DONNÉES : aucune ligne lue hors de la clé jugée, aucune écrite ; aucun DELETE/DROP/TRUNCATE.
-- VERROU : alter table add column (nullable, sans défaut : catalogue seul) + create function/trigger, bref.
-- REJOUABLE : oui (if not exists, create or replace, drop trigger if exists).
-- FICHE : docs/schalter/ln-projekt-buero-1203.md. BANC : src/modules/ln/__tests__/of1-projekt-buero-db-pglite.test.js
--
-- INVERSE (supabase/rollback/20261203000700_ln_projekt_buero_inverse.sql, JAMAIS JOUÉ D'OFFICE, acte de M3) :
--   refuse 55000 tant que read_from["ln:projekt_buero_1203"] = 'an' ; puis
--   drop trigger if exists trg_18d_ln_projekt_buero_felder on public.app_state;
--   select public.dokumente_probe_wachen_angleichen();   (la Probe d'abord : son probe_trg_18d dépend de la fonction)
--   drop function if exists public.app_state_ln_projekt_buero_felder();
--   Les deux colonnes de public.projekte et leur CHECK RESTENT (retirer une colonne = retirer des données :
--   décision humaine à part, hors de l'inverse).
-- =============================================================================

-- ① public.projekte : les deux colonnes (copie relationnelle, droits inchangés) ------------------------------
alter table public.projekte add column if not exists ln_modus text null;
alter table public.projekte add column if not exists unterschrift_vor_freigabe boolean null;
do $chk$
begin
  if not exists (select 1 from pg_constraint
                  where conrelid = 'public.projekte'::regclass and conname = 'projekte_ln_modus_check') then
    alter table public.projekte add constraint projekte_ln_modus_check
      check (ln_modus is null or ln_modus = 'infrago_buero');
  end if;
end
$chk$;
comment on column public.projekte.ln_modus is
  'OF-1 (03.12.2026) : null = Standard ; ''infrago_buero'' = LN préparé au plan, signé par le bureau (variante LNW_INFRAGO_BUERO). Leitung seule (garde trg_18d sur state:projekte).';
comment on column public.projekte.unterschrift_vor_freigabe is
  'OF-1 (03.12.2026), complément 5 : null = ja (défaut) ; false = Freigabe sans signature bureau. Leitung seule (garde trg_18d sur state:projekte).';

-- ② la garde sur le chemin vivant (state:projekte) ---------------------------------------------------------
create or replace function public.app_state_ln_projekt_buero_felder()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_alt_text text;
  v_rolle    text;
  v_alt      jsonb;
  v_neu      jsonb;
  v_id       text;
begin
  if tg_op = 'UPDATE' then
    if new.value is not distinct from old.value then return new; end if;
    v_alt_text := old.value::text;
  else
    select s.value::text into v_alt_text from public.app_state s where s.key = new.key;
  end if;
  -- chemin rapide : ni avant ni après ne nomme les deux champs → l'écriture d'aujourd'hui, rien n'est parsé
  if strpos(coalesce(new.value::text, ''), 'ln_modus') = 0
     and strpos(coalesce(new.value::text, ''), 'unterschrift_vor_freigabe') = 0
     and strpos(coalesce(v_alt_text, ''), 'ln_modus') = 0
     and strpos(coalesce(v_alt_text, ''), 'unterschrift_vor_freigabe') = 0 then
    return new;
  end if;
  v_rolle := coalesce(nullif(current_setting('request.jwt.claims', true), '')::json ->> 'role', '');
  if v_rolle not in ('authenticated', 'anon') then return new; end if;   -- le service n'est pas jugé
  if coalesce(public.hat_recht('sonder.vollzugriff'), false) then return new; end if;   -- la Leitung
  begin
    v_neu := new.value::jsonb;
  exception when others then
    return new;                                   -- illisible : jugé par les autres gardes
  end;
  if v_neu is null or jsonb_typeof(v_neu) <> 'array' then return new; end if;
  begin
    v_alt := v_alt_text::jsonb;
  exception when others then
    v_alt := null;
  end;
  if v_alt is null or jsonb_typeof(v_alt) <> 'array' then v_alt := '[]'::jsonb; end if;
  with alt as (
    select a.e ->> 'id' as id,
           coalesce(a.e -> 'ln_modus', 'null'::jsonb) as m,
           coalesce(a.e -> 'unterschrift_vor_freigabe', 'null'::jsonb) as u
      from jsonb_array_elements(v_alt) a(e)
     where jsonb_typeof(a.e) = 'object' and coalesce(a.e ->> 'id', '') <> '')
  select coalesce(nullif(n.e ->> 'id', ''), '(ohne id)') into v_id
    from jsonb_array_elements(v_neu) n(e)
    left join lateral (select x.m, x.u from alt x where x.id = n.e ->> 'id' limit 1) a on true
   where jsonb_typeof(n.e) = 'object'
     and (coalesce(n.e -> 'ln_modus', 'null'::jsonb) is distinct from coalesce(a.m, 'null'::jsonb)
       or coalesce(n.e -> 'unterschrift_vor_freigabe', 'null'::jsonb) is distinct from coalesce(a.u, 'null'::jsonb))
   limit 1;
  if v_id is not null then
    raise exception 'ln_projekt_buero_verweigert: Nur die Leitung stellt den LN-Modus eines Projekts ein (%)', v_id
      using errcode = '42501', hint = 'ln:projekt_buero_1203';
  end if;
  return new;
end
$function$;
revoke all on function public.app_state_ln_projekt_buero_felder() from public, anon, authenticated;
comment on function public.app_state_ln_projekt_buero_felder() is
  'OF-1 (03.12.2026) : sur state:projekte / demo:state:projekte, seule la Leitung (hat_recht sonder.vollzugriff) change ln_modus ou unterschrift_vor_freigabe d''un projet (42501 sinon). Tout le reste passe comme avant.';

drop trigger if exists trg_18d_ln_projekt_buero_felder on public.app_state;
create trigger trg_18d_ln_projekt_buero_felder
  before insert or update on public.app_state
  for each row
  when (new.key in ('state:projekte', 'demo:state:projekte'))
  execute function public.app_state_ln_projekt_buero_felder();

-- la Probe de la porte directe porte les mêmes BEFORE que app_state (règle de 20261103171100)
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then   -- monde sans 20261103171100 : pas de Probe
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
