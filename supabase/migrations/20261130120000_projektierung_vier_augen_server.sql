-- =============================================================================
-- 20261130120000 · NUIT 30.11 · LOT L3 (C19-PRJG) — LES QUATRE YEUX DE LA PROJEKTIERUNG AU SERVEUR.
-- =============================================================================
-- CONSTAT (base eab71a3d38) : la règle du Vordruck 132.0118V10 — « Die Person, die die Planung durchführt, darf nicht
--   die Planprüfung durchführen » — et le figement du calcul contrôlé ne vivent QUE dans le navigateur
--   (src/modules/projektierung/dossier.js : pruefungAbschliessen l.311-336, planende l.603-615, geoeffnet l.209).
--   Le dossier est une clé KV (projektierung:dossier:<id>) ; le serveur n'en juge que le droit d'écrire
--   (schreiben.plan, 20261116100000). Une écriture directe (console, autre client, onglet périmé) pouvait poser
--   « geprueft » par celui qui a planifié, ou réécrire le plan d'un dossier déjà contrôlé sans en ouvrir une version.
--   L'identité du client (`planer.id`, `pruefer.id`) est un NOM saisi côté client : le serveur ne peut pas la croire.
-- LE GESTE (sous read_from["projektierung:vier_augen_server_1130"] = "an" ; absente ou autre valeur : AUS, la
--   fonction rend la ligne telle quelle dès la lecture de la clé) — un déclencheur BEFORE sur app_state, clés
--   projektierung:dossier:* (et demo:) :
--   ① LES COMPTES QUI PLANIFIENT, tenus PAR LE SERVEUR dans l'enveloppe (`planKonten`, identifiants auth.uid(), jamais
--     un nom) : le client ne l'écrit pas (repository.js reconstruit l'enveloppe sans ce champ) ; le serveur reprend
--     l'ancienne liste et y ajoute le compte qui écrit quand l'écriture est de la planification — création, toute
--     écriture qui laisse le dossier en entwurf (sauf le simple renvoi zur_pruefung → entwurf à version égale, geste du
--     Prüfer), et la remise entwurf → zur_pruefung. Le contrôle (→ geprueft) vide la liste : un cycle neuf commence.
--   ② « geprueft » : seulement depuis zur_pruefung, et seulement par un compte qui n'est PAS dans `planKonten`.
--   ③ « exportiert » : seulement depuis geprueft / exportiert. Un dossier ne naît pas contrôlé.
--   ④ LE FIGEMENT : entre geprueft et exportiert, gepruefterPlan, pruefer, version, modell et korrekturen ne bougent
--     pas. Quitter geprueft / exportiert vers entwurf ou zur_pruefung exige une version plus grande (geoeffnet,
--     neueVersion : la version contrôlée est archivée par le client).
--   Refus : errcode 42501, message préfixé « projektierung_vier_augen: ».
-- HORS DU JUGEMENT : session sans jeton et service_role (semis, migrations) ; retrait (valeur non objet) ; une forme
--   illisible (la forme est jugée ailleurs).
-- AUCUN DROIT CHANGÉ, aucune table, aucune donnée touchée, aucun DELETE. Idempotent (create or replace, drop trigger
--   if exists). PAIE : aucun lien.
-- ROLLBACK : supabase/rollback/20261130120000_projektierung_vier_augen_server_inverse.sql
-- BANC : src/__tests__/nuit-1130-l3/c19-projektierung-vier-augen-pglite.test.js
-- FICHE : docs/schalter/projektierung-vier-augen-server-1130.md
-- =============================================================================

create or replace function public.projektierung_vier_augen_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims  text := coalesce(current_setting('request.jwt.claims', true), '');
  v_uid     text;
  v_alt     jsonb;
  v_neu     jsonb;
  v_ad      jsonb;
  v_nd      jsonb;
  v_az      text;
  v_nz      text;
  v_av      numeric;
  v_nv      numeric;
  v_konten  jsonb;
  v_plant   boolean := false;
begin
  if public.app_state_grundschluessel(new.key) not like 'projektierung:dossier:%' then return new; end if;
  if coalesce((select c.value ->> 'projektierung:vier_augen_server_1130' from public.app_config c where c.key = 'read_from'), '') <> 'an' then
    return new;
  end if;
  if v_claims = '' then return new; end if;
  begin
    if coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
    v_uid := nullif(btrim(coalesce(v_claims::jsonb ->> 'sub', '')), '');
  exception when others then return new;
  end;
  if v_uid is null then return new; end if;

  v_neu := public.app_state_ma_json(new.value);
  if jsonb_typeof(v_neu) is distinct from 'object' or jsonb_typeof(v_neu -> 'dossier') is distinct from 'object' then
    return new;   -- retrait (null) ou forme jugée ailleurs
  end if;
  v_alt := case when tg_op = 'UPDATE' then public.app_state_ma_json(old.value) end;
  if jsonb_typeof(v_alt) is distinct from 'object' or jsonb_typeof(v_alt -> 'dossier') is distinct from 'object' then
    v_alt := null;
  end if;
  v_ad := v_alt -> 'dossier';
  v_nd := v_neu -> 'dossier';
  v_az := coalesce(v_ad ->> 'zustand', '');
  v_nz := coalesce(v_nd ->> 'zustand', '');
  v_av := case when (v_ad ->> 'version') ~ '^\d+(\.\d+)?$' then (v_ad ->> 'version')::numeric end;
  v_nv := case when (v_nd ->> 'version') ~ '^\d+(\.\d+)?$' then (v_nd ->> 'version')::numeric end;
  v_konten := case when jsonb_typeof(v_alt -> 'planKonten') = 'array' then v_alt -> 'planKonten' else '[]'::jsonb end;

  -- ③ un dossier ne naît pas contrôlé ; « exportiert » suit « geprueft »
  if v_nz = 'exportiert' and v_az not in ('geprueft', 'exportiert') then
    raise exception 'projektierung_vier_augen: exportiert nur aus geprueft (% → %)', nullif(v_az, ''), v_nz
      using errcode = '42501';
  end if;

  -- ④ le figement du contrôlé
  if v_az in ('geprueft', 'exportiert') and v_nz in ('geprueft', 'exportiert') then
    if (v_nd -> 'gepruefterPlan') is distinct from (v_ad -> 'gepruefterPlan')
       or (v_nd -> 'pruefer') is distinct from (v_ad -> 'pruefer')
       or (v_nd -> 'version') is distinct from (v_ad -> 'version')
       or (v_nd -> 'modell') is distinct from (v_ad -> 'modell')
       or (v_nd -> 'korrekturen') is distinct from (v_ad -> 'korrekturen') then
      raise exception 'projektierung_vier_augen: der geprüfte Plan ist fest — eine Änderung braucht eine neue Fassung'
        using errcode = '42501';
    end if;
  elsif v_az in ('geprueft', 'exportiert') then
    if v_av is null or v_nv is null or v_nv <= v_av then
      raise exception 'projektierung_vier_augen: ein geprüfter Plan wird nur in einer neuen Fassung wieder geöffnet'
        using errcode = '42501';
    end if;
  end if;

  -- ② le contrôle par une deuxième personne
  if v_nz = 'geprueft' and v_az not in ('geprueft', 'exportiert') then
    if v_az <> 'zur_pruefung' then
      raise exception 'projektierung_vier_augen: geprueft nur aus zur_pruefung (% → geprueft)', nullif(v_az, '')
        using errcode = '42501';
    end if;
    if v_konten ? v_uid then
      raise exception 'projektierung_vier_augen: wer plant, prüft nicht (Vordruck 132.0118V10)'
        using errcode = '42501';
    end if;
    v_konten := '[]'::jsonb;   -- le contrôle ferme le cycle
  end if;

  -- ① qui planifie
  v_plant := v_alt is null
    or (v_nz = 'entwurf' and not (v_az = 'zur_pruefung' and v_nv is not distinct from v_av))
    or (v_az = 'entwurf' and v_nz = 'zur_pruefung');
  if v_plant and not (v_konten ? v_uid) then v_konten := v_konten || jsonb_build_array(v_uid); end if;

  new.value := (v_neu || jsonb_build_object('planKonten', v_konten))::text;
  return new;
end $$;
revoke all on function public.projektierung_vier_augen_trg() from public, anon, authenticated;

drop trigger if exists trg_18p_projektierung_vier_augen on public.app_state;
create trigger trg_18p_projektierung_vier_augen
  before insert or update on public.app_state
  for each row
  when (new.key like 'projektierung:dossier:%' or new.key like 'demo:projektierung:dossier:%')
  execute function public.projektierung_vier_augen_trg();
