-- =============================================================================
-- 20261130122000 · NUIT 30.11 · LOT L3 v3 (C19-PRJG) — LES QUATRE YEUX : LA COPIE PASSE, LE TEXTE RESTE.
-- =============================================================================
-- RELECTURE M3 de 20261130120000 (déclencheur trg_18p_projektierung_vier_augen, interrupteur
-- read_from["projektierung:vier_augen_server_1130"], AUS en prod). Deux réserves avant d'allumer :
--   (1) LES ÉCRITURES D'ADMINISTRATION REFUSÉES. La copie démo (src/modules/demo/global.js:194, une écriture
--       vers demo:projektierung:dossier:*) et la restauration (src/lib/backup.js, qui réécrit la clé telle que la
--       photo la porte) étaient refusées sous AN pour tout dossier geprueft ou exportiert : sans ancienne ligne,
--       la fonction voyait un dossier « né contrôlé » ; sur une ligne changée depuis la photo, une transition
--       interdite. Même sort pour la phase INSERT d'un upsert (supabase.js, repli sans version) : Postgres joue
--       BEFORE INSERT avant de constater le conflit, sans ancienne ligne.
--   (2) UNE RÉVISION DE TROP. `new.value := (jsonb)::text` réordonnait les clés (ordre jsonb), donc
--       `JSON.stringify(alt.dossier) === JSON.stringify(dossier)` (repository.js `speichern`, gleicherInhalt)
--       devenait faux à chaque relecture : un second clic, un rejeu, ouvraient une révision.
-- LA RÈGLE SÛRE (1) — LE SCEAU DU SERVEUR. Chaque fois que le serveur ACCEPTE un état de dossier (AN, une
--   session), il pose dans l'enveloppe `pruefSiegel` = HMAC-SHA256(monde | clé de base | planKonten | dossier), avec un
--   secret que seul le serveur lit (table projektierung_siegel_geheim, aucun droit client). Une écriture dont
--   l'enveloppe porte un sceau JUSTE pour SA clé de base (demo: retiré), SES planKonten et SON dossier est la
--   copie d'un état que le serveur a lui-même déjà accepté pour ce dossier : elle n'est pas rejugée, elle passe
--   telle quelle (texte compris). Sinon : le jugement de 20261130120000, inchangé.
--   LE MONDE EST SIGNÉ (relecture M3, R1) : « real » pour projektierung:dossier:*, « demo » pour
--   demo:projektierung:dossier:*. Sur une clé demo:, un sceau réel OU démo est accepté (la copie réel → démo,
--   demo/global.js) ; sur une clé réelle, SEUL le sceau réel. Un « geprueft » obtenu dans le monde démo ne
--   passe donc jamais dans le monde réel.
--   Pourquoi aucun contournement pour le MA ou le Planer :
--     · le sceau ne se calcule pas sans le secret, et le serveur ne le pose qu'après avoir jugé l'état ;
--     · il lie la clé (copier le sceau d'un dossier sur un autre : faux), la liste des comptes qui planifient
--       (vider planKonten : faux) et tout le dossier (changer un octet du plan contrôlé : faux) ;
--     · une copie remet donc un état réel de CE dossier, avec SA liste de Planer : celui qui a planifié cet
--       état reste écarté du contrôle.
--   CE QUE LE SCEAU PERMET, ET QUI EST VOULU (relecture M3, R2) : ramener un état « geprueft » déjà contrôlé
--   par un autre compte, même d'une version antérieure à l'état courant — c'est la restauration (backup.js).
--   Sans sceau, la même écriture est refusée en 42501 (« né contrôlé », transition interdite).
--   Un état accepté pendant que l'interrupteur était AUS n'a pas de sceau : sa copie est jugée comme avant.
--   La phase INSERT d'un upsert sur une ligne qui existe n'est pas jugée : la phase UPDATE qui suit la juge,
--   avec l'ancienne ligne (un INSERT simple sur une clé existante échoue de toute façon : 23505).
-- LE TEXTE (2) : quand l'enveloppe arrive sans planKonten ni pruefSiegel (le client ne les écrit jamais), les deux
--   champs s'ajoutent en FIN de texte, l'ordre des clés envoyé est gardé à l'octet ; quand ils sont déjà justes,
--   le texte ne change pas ; sinon seulement (enveloppe forgée ou périmée), réécriture jsonb comme avant.
-- TROIS TROUS FERMÉS AU PASSAGE (relus en écrivant la règle, même fonction) — chacun laissait un compte contrôler
--   un plan qu'il avait lui-même modifié :
--   · rouvrir un contrôlé (version suivante) vers zur_pruefung, sans passer par entwurf : le rouvreur n'était pas
--     compté (le contrôle avait vidé la liste) → il comptait désormais comme Planer, comme vers entwurf ;
--   · modifier modell / korrekturen sans changer d'état (zur_pruefung → zur_pruefung), ou dans le « renvoi » du
--     Prüfer (zur_pruefung → entwurf à version égale) : n'était pas compté → c'est de la planification ;
--   · poser « geprueft » en modifiant le plan dans la même écriture → refusé (le client ne le fait jamais :
--     dossier.js pruefungAbschliessen garde modell et korrekturen).
-- AUCUN DROIT CLIENT CHANGÉ. Une table neuve (le secret, une ligne, RLS sans policy, aucun grant). Aucun DELETE,
--   aucune donnée réécrite. Idempotent (create … if not exists, on conflict do nothing, create or replace, drop
--   trigger if exists). PAIE : aucun lien. search_path et revoke ré-émis à l'identique.
-- ROLLBACK : supabase/rollback/20261130122000_projektierung_vier_augen_kopie_text_inverse.sql
-- BANC : src/__tests__/nuit-1130-l3/v3-c19-kopie-text-pglite.test.js
-- =============================================================================

-- l'ancienne forme sans monde (jamais posée hors des bancs) : retirée si elle existe
drop function if exists public._projektierung_siegel(text, jsonb, jsonb);

create table if not exists public.projektierung_siegel_geheim (
  id     smallint primary key check (id = 1),
  geheim text not null
);
alter table public.projektierung_siegel_geheim enable row level security;
revoke all on table public.projektierung_siegel_geheim from public, anon, authenticated;
insert into public.projektierung_siegel_geheim (id, geheim)
  values (1, encode(extensions.gen_random_bytes(32), 'hex'))
  on conflict (id) do nothing;

-- Klasse in DERSELBEN Migration wie die Tabelle (Wache feld-merge-klassen-104000, wache1-jede-tabelle-sagt-ihre-klasse) :
-- system = weder gesichert noch wiederhergestellt, wie audit_kette (20261112431110). Surtout pas betrieb : le secret
-- partirait dans les photos et le reset le viderait (tous les sceaux deviendraient faux).
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('projektierung_siegel_geheim', 'system', 'NUIT 30.11 · L3 v3 (C19-PRJG) : Geheimnis des Prüfsiegels der Projektierung (HMAC, eine Zeile, kein Clientrecht). Technisch ; weder gesichert noch wiederhergestellt, beim Werksreset nicht geleert.', null, 1)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

create or replace function public._projektierung_siegel(p_welt text, p_grund text, p_konten jsonb, p_dossier jsonb)
returns text
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select encode(extensions.hmac(
           coalesce(p_welt, '') || '|' || coalesce(p_grund, '') || '|' || coalesce(p_konten, '[]'::jsonb)::text || '|' || coalesce(p_dossier, 'null'::jsonb)::text,
           g.geheim, 'sha256'), 'hex')
    from public.projektierung_siegel_geheim g where g.id = 1;
$$;
revoke all on function public._projektierung_siegel(text, text, jsonb, jsonb) from public, anon, authenticated;

create or replace function public.projektierung_vier_augen_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims  text := coalesce(current_setting('request.jwt.claims', true), '');
  v_uid     text;
  v_grund   text;
  v_welt    text;
  v_alt     jsonb;
  v_neu     jsonb;
  v_ad      jsonb;
  v_nd      jsonb;
  v_az      text;
  v_nz      text;
  v_av      numeric;
  v_nv      numeric;
  v_konten  jsonb;
  v_siegel  text;
  v_text    text;
  v_plant   boolean := false;
  v_gleich  boolean;
begin
  v_grund := public.app_state_grundschluessel(new.key);
  if v_grund not like 'projektierung:dossier:%' then return new; end if;
  v_welt := case when new.key like 'demo:%' then 'demo' else 'real' end;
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

  -- la phase INSERT d'un upsert sur une ligne qui existe : la phase UPDATE la juge, avec l'ancienne ligne
  if tg_op = 'INSERT' and exists (select 1 from public.app_state s where s.key = new.key) then
    return new;
  end if;

  -- (1) la copie d'un état que le serveur a déjà accepté pour ce dossier : elle passe telle quelle.
  --     Clé réelle : seul le sceau réel ; clé demo: : réel (copie réel → démo) ou démo.
  if jsonb_typeof(v_neu -> 'planKonten') = 'array' and jsonb_typeof(v_neu -> 'pruefSiegel') = 'string'
     and ((v_neu ->> 'pruefSiegel') = public._projektierung_siegel('real', v_grund, v_neu -> 'planKonten', v_neu -> 'dossier')
          or (v_welt = 'demo'
              and (v_neu ->> 'pruefSiegel') = public._projektierung_siegel('demo', v_grund, v_neu -> 'planKonten', v_neu -> 'dossier'))) then
    return new;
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
  -- le plan lui-même (ce que le figement tient aussi) : inchangé par cette écriture ?
  v_gleich := v_alt is not null
    and (v_nd -> 'modell') is not distinct from (v_ad -> 'modell')
    and (v_nd -> 'korrekturen') is not distinct from (v_ad -> 'korrekturen');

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
    if not v_gleich then
      raise exception 'projektierung_vier_augen: geprüft wird der eingereichte Plan — eine Änderung ist Planung'
        using errcode = '42501';
    end if;
    v_konten := '[]'::jsonb;   -- le contrôle ferme le cycle
  end if;

  -- ① qui planifie
  v_plant := v_alt is null
    or (v_nz = 'entwurf' and not (v_az = 'zur_pruefung' and v_nv is not distinct from v_av and v_gleich))
    or (v_az = 'entwurf' and v_nz = 'zur_pruefung')
    or (v_az = 'zur_pruefung' and v_nz = 'zur_pruefung' and not v_gleich)
    or (v_az in ('geprueft', 'exportiert') and v_nz not in ('geprueft', 'exportiert'));
  if v_plant and not (v_konten ? v_uid) then v_konten := v_konten || jsonb_build_array(v_uid); end if;

  -- l'état accepté reçoit son sceau ; le texte envoyé garde son ordre (2)
  v_siegel := public._projektierung_siegel(v_welt, v_grund, v_konten, v_nd);
  if not (v_neu ? 'planKonten') and not (v_neu ? 'pruefSiegel') then
    v_text := rtrim(new.value, E' \t\r\n');
    if right(v_text, 1) = '}' then
      new.value := left(v_text, -1) || ',"planKonten":' || v_konten::text || ',"pruefSiegel":' || to_jsonb(v_siegel)::text || '}';
      return new;
    end if;
  elsif (v_neu -> 'planKonten') = v_konten and (v_neu ->> 'pruefSiegel') is not distinct from v_siegel then
    return new;
  end if;
  new.value := ((v_neu - 'planKonten' - 'pruefSiegel') || jsonb_build_object('planKonten', v_konten, 'pruefSiegel', v_siegel))::text;
  return new;
end $$;
revoke all on function public.projektierung_vier_augen_trg() from public, anon, authenticated;

drop trigger if exists trg_18p_projektierung_vier_augen on public.app_state;
create trigger trg_18p_projektierung_vier_augen
  before insert or update on public.app_state
  for each row
  when (new.key like 'projektierung:dossier:%' or new.key like 'demo:projektierung:dossier:%')
  execute function public.projektierung_vier_augen_trg();
