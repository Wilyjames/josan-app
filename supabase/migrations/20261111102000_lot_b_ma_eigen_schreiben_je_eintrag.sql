-- =============================================================================
--  11.11.2026 · LOT B — TANKANFRAGEN ET ANTRÄGE SANS COLLISION : UNE DEMANDE = UNE LIGNE.
-- =============================================================================
--  BEFUND (Inventaire du 10.11, §2.1, §2.2 « state:antraege », §2.3 « state:fuelreq », B9, B10).
--  Le Mitarbeiter écrit state:fuelreq, state:antraege et state:sonstige_antraege par
--  app_state_eigen_schreiben (20261029180600) : la porte fond SA part dans la valeur entière mais
--  REFUSE dès que la version de la CLÉ a bougé. Le lot 1 (20261110120000) lève ce refus quand SA
--  part entière est restée la même. Il reste deux cas, ceux de ce lot :
--   (1) la Disposition traite UNE AUTRE demande DU MÊME Mitarbeiter (elle accepte sa demande de
--       carburant d'hier pendant qu'il envoie celle d'aujourd'hui) : sa part a changé → refus,
--       « Ein anderes Gerät war schneller », saisie à refaire ;
--   (2) sens inverse, state:antraege sous schreib_zeile.antraege : chaque écriture d'un Mitarbeiter
--       passe « à côté de la porte » et pose la marque kv_zeilen_fremd ; le geste suivant de la
--       Verwaltung (qui porte une ligne-gardienne par personne, KERN v2i) est refusé, QUELLE QUE
--       SOIT la personne — et ce geste part d'un setter sans rejeu : le toast.
--
--  DER GRIFF — UNE PORTE NEUVE À CÔTÉ DES DEUX ANCIENNES, DERRIÈRE UN INTERRUPTEUR (défaut AUS).
--  app_state_eigen_schreiben_eintrag(p_key, p_wert, p_version, p_basis) — mêmes arguments que la
--  porte du lot 1 : p_basis = le TEXTE de la part d'où l'écran a construit p_wert.
--    · interrupteur AUS, clé hors des trois, p_basis ou p_version absents, ligne absente :
--      l'ancienne porte, appelée telle quelle (même réponse, mêmes refus) ;
--    · sinon : la ligne est verrouillée (for update), le serveur relit la part du compte
--      MAINTENANT (app_state_eigen_lesen) et ne retient de p_wert que CE QUE LE COMPTE A CHANGÉ
--      par rapport à p_basis, demande par demande (une entrée de liste = une ligne, par « id ») :
--        – une demande qu'il a créée, modifiée ou retirée doit être, MAINTENANT, telle qu'il
--          l'avait lue (CAS par ligne, l'entrée entière : statut, montant, validation compris) ;
--          sinon REFUS NOMMÉ — PT409, hint « eigen_eintrag », detail « <partie>/<id> » ;
--        – une naissance de sa part est refusée si, dans la même liste, une ligne À LUI est née
--          entre-temps (deuxième téléphone, saisie de la Dispo en son nom) : une règle qui compte
--          SES lignes (doublon, chevauchement) a pu changer de réponse — il relit ;
--        – tout le reste de sa part est pris TEL QU'IL EST MAINTENANT : ce que la Disposition a
--          écrit sur ses autres demandes reste, jamais renvoyé, jamais écrasé ;
--        – un champ hors liste (objet, valeur) : celui qu'il n'a pas touché vient du serveur,
--          celui qu'il a touché doit être resté tel que lu, sinon refus nommé.
--      Puis elle appelle l'ANCIENNE porte avec la part ainsi recomposée et la version COURANTE.
--
--  CE QUI NE CHANGE PAS — PAR CONSTRUCTION. La porte neuve ne contient AUCUNE règle de droit, de
--  forme, de mois clos : elle ne décide que de la VALEUR et de la VERSION passées à l'ancienne
--  porte, qui fait tout le reste comme avant (gardes 42501, fusion app_state_ma_einblenden /
--  app_state_eigen_mischen, projection r32, UPDATE de app_state → trg_15/16/17, garde de contenu
--  app_state_antraege_ma_garde, champs protégés des Anfragen — betragFreigegeben, bearbeiter,
--  freigegebenFuer —, numéro de demande, miroirs, trg_97_u1_kv_zeilen_blob). Un Mitarbeiter n'écrit
--  par elle que ce que l'ancienne porte lui laisse écrire, et n'apprend rien qu'il ne lise déjà (la
--  comparaison porte sur SA part). AUCUN DROIT RETIRÉ NI AJOUTÉ. Les deux anciennes portes ne sont
--  pas touchées (les PWA en cache les appellent).
--
--  LA MARQUE « À CÔTÉ DE LA PORTE » DEVIENT LA GARDIENNE DE LA PERSONNE (state:antraege seulement).
--  Quand l'écriture de la porte neuve vient de poser kv_zeilen_fremd (schreib_zeile.antraege =
--  « ein »), le serveur compare la valeur ENTIÈRE avant/après, calcule les zones de garde des
--  lignes réellement changées — les MÊMES que le client de la Disposition (src/lib/umzug/zeileA.js :
--  « p:<nom> » et « ruf:<clientRequestId> ») —, les inscrit dans kv_zeilen_waechter à la version
--  écrite, et remet la marque à sa valeur d'avant. La Verwaltung qui traite la demande d'un AUTRE
--  n'est plus refusée ; celle qui traite la MÊME personne l'est toujours (sa règle de
--  chevauchement doit relire). Les lignes kv_zeilen restent tenues par trg_97 (inchangé).
--  Zone non calculable à l'identique (nom hors Latin-1, champ qui n'est pas un texte) : la marque
--  reste — le comportement d'aujourd'hui. Pour fuelreq et sonstige_antraege la marque n'est pas
--  touchée (aucun geste de la Disposition n'y est refusé à cause d'elle sans rejeu).
--
--  VERROU. « select … for update » sur la ligne app_state de la clé, pris AVANT la lecture de la
--  part, gardé jusqu'à la fin ; l'ancienne porte reprend le même verrou dans la même transaction.
--
--  INTERRUPTEUR (lu à chaque appel) :
--      app_config.read_from["eigen_eintrag"] = "ein"                 les trois clés
--      app_config.read_from["eigen_eintrag.state:fuelreq"] = "ein"   une clé (… = "aus" l'exclut)
--  Absent = AUS. Cette migration ne pose RIEN dans app_config.
--
--  CLIENT (src/lib/kvEigenEintrag.js, appelé par kvEigen.js#eigenSchreiben) : pour les trois clés,
--  avec une base connue, il appelle cette porte D'ABORD ; porte absente (PGRST202/42883) :
--  l'ancienne, nouvel essai 10 minutes plus tard.
--  Réponse « eintrag »: true = le serveur a écrit la part de maintenant + ses changements (autre chose
--  que l'envoi) : le client garde la version LUE et l'envoi comme base — le geste suivant repasse par
--  cette fusion ; une ancienne porte (interrupteur retiré) le refuserait par PT409.
--
--  Rejouable (CREATE OR REPLACE). Aucune table, aucune donnée, aucun déclencheur.
--  Banc : src/__tests__/lot-b-1111/. Manifeste : « ausstehend » 20261111102000.
--  ROLLBACK (immédiat, sans déploiement) : retirer l'interrupteur —
--      update public.app_config set value = (select coalesce(jsonb_object_agg(k, v), '{}'::jsonb)
--        from jsonb_each(value) e(k, v) where k <> 'eigen_eintrag' and k not like 'eigen_eintrag.%')
--       where key = 'read_from';
--    au besoin : drop function if exists public.app_state_eigen_schreiben_eintrag(text, text, bigint, text),
--      public.app_state_eigen_eintrag_fuegen(jsonb, jsonb, jsonb, text[], text),
--      public.app_state_eigen_eintrag_bereiche(text, jsonb, jsonb), public.app_state_eigen_eintrag_nz(text),
--      public.app_state_eigen_eintrag_an(text);   (le client retombe seul sur les anciennes portes)
-- =============================================================================

-- ① L'INTERRUPTEUR -------------------------------------------------------------
create or replace function public.app_state_eigen_eintrag_an(p_key text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((
    select g.gk in ('state:fuelreq', 'state:antraege', 'state:sonstige_antraege')
           and coalesce(c.value ->> ('eigen_eintrag.' || g.gk), c.value ->> 'eigen_eintrag') = 'ein'
      from public.app_config c, (select public.app_state_grundschluessel(p_key) as gk) g
     where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), false);
$$;
comment on function public.app_state_eigen_eintrag_an(text) is
  'LOT B (11.11.2026) : Schalter der Teil-Schreibung « eine Anfrage = eine Zeile » (state:fuelreq, state:antraege, state:sonstige_antraege). app_config.read_from["eigen_eintrag.<schluessel>"] geht vor read_from["eigen_eintrag"] ; « ein » = an. Absent = AUS.';
revoke all on function public.app_state_eigen_eintrag_an(text) from public, anon, authenticated;
grant execute on function public.app_state_eigen_eintrag_an(text) to service_role;

-- ② LA FUSION PAR LIGNE (pure : aucune lecture de table) --------------------------
-- p_basis = la part lue, p_wert = la part voulue, p_jetzt = la part de maintenant.
-- Rend { ok: true, wert } ou { ok: false, teil, id, grund } (grund : eintrag | geburt | feld | form).
create or replace function public.app_state_eigen_eintrag_fuegen(p_basis jsonb, p_wert jsonb, p_jetzt jsonb, p_ids text[], p_name text)
returns jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  k      text;
  v_b    jsonb;
  v_w    jsonb;
  v_j    jsonb;
  v_aus  jsonb;
  v_r    jsonb;
  -- une liste de lignes : tableau d'objets, chacun avec un « id » non vide, tous distincts
  v_liste constant text := $q$ select jsonb_typeof($1) = 'array'
      and not exists (select 1 from jsonb_array_elements($1) x where jsonb_typeof(x) <> 'object' or coalesce(x ->> 'id', '') = '')
      and (select count(*) = count(distinct x ->> 'id') from jsonb_array_elements($1) x) $q$;
  v_ok   boolean;
  e      jsonb;
  v_id   text;
  v_be   jsonb;
  v_je   jsonb;
  v_vor  text;
  v_pos  int;
  v_geb  boolean;
  v_teil text;
  -- les listes à fusionner : (teil, basis, wert, jetzt) ; teil '' = la racine
  v_teile text[] := '{}'::text[];
  v_wurzel boolean := false;
begin
  if p_basis is null or p_wert is null or p_jetzt is null then
    return jsonb_build_object('ok', false, 'teil', '', 'id', '', 'grund', 'form');
  end if;
  if p_jetzt = p_basis then return jsonb_build_object('ok', true, 'wert', p_wert); end if;   -- rien n'a bougé dans sa part : son envoi, tel quel
  if p_wert = p_basis then return jsonb_build_object('ok', true, 'wert', p_jetzt); end if;   -- il n'a rien changé : la part de maintenant

  if jsonb_typeof(p_basis) = 'array' and jsonb_typeof(p_wert) = 'array' and jsonb_typeof(p_jetzt) = 'array' then
    v_wurzel := true;
    v_teile := array[''];
  elsif jsonb_typeof(p_basis) = 'object' and jsonb_typeof(p_wert) = 'object' and jsonb_typeof(p_jetzt) = 'object' then
    v_aus := p_jetzt;
    for k in select distinct x from (select jsonb_object_keys(p_basis) union all select jsonb_object_keys(p_wert)
                                     union all select jsonb_object_keys(p_jetzt)) t(x) order by 1 loop
      v_b := p_basis -> k; v_w := p_wert -> k; v_j := p_jetzt -> k;
      if v_b is not distinct from v_w then continue; end if;          -- pas touché par lui : la valeur de maintenant (déjà dans v_aus)
      if coalesce(jsonb_typeof(v_b), 'array') = 'array' and coalesce(jsonb_typeof(v_w), 'array') = 'array'
         and coalesce(jsonb_typeof(v_j), 'array') = 'array' then
        v_teile := v_teile || k;                                      -- une liste : ligne par ligne, plus bas
        continue;
      end if;
      if v_j is distinct from v_b then                                -- un champ qu'il a touché ET qui a bougé
        return jsonb_build_object('ok', false, 'teil', k, 'id', '', 'grund', 'feld');
      end if;
      if v_w is null then v_aus := v_aus - k; else v_aus := v_aus || jsonb_build_object(k, v_w); end if;
    end loop;
  else
    return jsonb_build_object('ok', false, 'teil', '', 'id', '', 'grund', 'form');
  end if;

  foreach v_teil in array v_teile loop
    if v_wurzel then v_b := p_basis; v_w := p_wert; v_j := p_jetzt;
    else v_b := coalesce(p_basis -> v_teil, '[]'::jsonb); v_w := coalesce(p_wert -> v_teil, '[]'::jsonb); v_j := coalesce(p_jetzt -> v_teil, '[]'::jsonb);
    end if;
    execute v_liste into v_ok using v_b; if v_ok then execute v_liste into v_ok using v_w; end if;
    if v_ok then execute v_liste into v_ok using v_j; end if;
    if not coalesce(v_ok, false) then                                 -- pas des lignes à id : la liste entière est UN champ
      if v_j is distinct from v_b then return jsonb_build_object('ok', false, 'teil', v_teil, 'id', '', 'grund', 'feld'); end if;
      if v_wurzel then return jsonb_build_object('ok', true, 'wert', p_wert); end if;
      if p_wert ? v_teil then v_aus := v_aus || jsonb_build_object(v_teil, p_wert -> v_teil); else v_aus := v_aus - v_teil; end if;
      continue;
    end if;
    -- CAS PAR LIGNE : ce qu'il a créé, modifié ou retiré doit être, maintenant, tel qu'il l'avait lu
    v_geb := false;
    for v_id, v_be, e in
      select coalesce(b.x ->> 'id', w.x ->> 'id'), b.x, w.x
        from jsonb_array_elements(v_b) b(x) full join jsonb_array_elements(v_w) w(x) on b.x ->> 'id' = w.x ->> 'id'
       where b.x is distinct from w.x
    loop
      select x into v_je from jsonb_array_elements(v_j) x where x ->> 'id' = v_id limit 1;
      if not found then v_je := null; end if;
      if v_je is distinct from v_be then
        return jsonb_build_object('ok', false, 'teil', v_teil, 'id', v_id, 'grund', 'eintrag');
      end if;
      if v_be is null then v_geb := true; end if;
    end loop;
    -- NAISSANCE : aucune ligne À LUI n'est née entre-temps dans la même liste
    if v_geb then
      select x ->> 'id' into v_id from jsonb_array_elements(v_j) x
       where not exists (select 1 from jsonb_array_elements(v_b) b where b ->> 'id' = x ->> 'id')
         and (   btrim(coalesce(x ->> 'maId', '')) = any (coalesce(p_ids, '{}'::text[]))
              or btrim(coalesce(x ->> 'mitarbeiterId', '')) = any (coalesce(p_ids, '{}'::text[]))
              or btrim(coalesce(x ->> 'zielMitarbeiterId', '')) = any (coalesce(p_ids, '{}'::text[]))
              or (p_name is not null and (public.app_state_ma_namensschluessel(x ->> 'name') = p_name
                                          or public.app_state_ma_namensschluessel(x ->> 'maName') = p_name))
              or (btrim(coalesce(x ->> 'maId', '')) = '' and btrim(coalesce(x ->> 'mitarbeiterId', '')) = ''
                  and btrim(coalesce(x ->> 'name', '')) = '' and btrim(coalesce(x ->> 'maName', '')) = ''))   -- sans propriétaire lisible : dans le doute, à lui
       limit 1;
      if found then
        return jsonb_build_object('ok', false, 'teil', v_teil, 'id', v_id, 'grund', 'geburt');
      end if;
    end if;
    -- LA LISTE RECOMPOSÉE : celle de maintenant, où ses lignes prennent sa valeur
    select coalesce(jsonb_agg(coalesce(w.x, j.x) order by j.n), '[]'::jsonb) into v_r
      from jsonb_array_elements(v_j) with ordinality j(x, n)
      left join jsonb_array_elements(v_w) w(x) on w.x ->> 'id' = j.x ->> 'id'
                and exists (select 1 from jsonb_array_elements(v_b) b where b ->> 'id' = j.x ->> 'id' and b is distinct from w.x)
     where not (exists (select 1 from jsonb_array_elements(v_b) b where b ->> 'id' = j.x ->> 'id')
                and not exists (select 1 from jsonb_array_elements(v_w) w2 where w2 ->> 'id' = j.x ->> 'id'));   -- lue et plus envoyée : retirée par lui
    -- ses naissances, à la place qu'il leur a donnée (après la ligne qui les précède dans son envoi)
    v_vor := null;
    for e in select x from jsonb_array_elements(v_w) with ordinality t(x, n) order by n loop
      v_id := e ->> 'id';
      if not exists (select 1 from jsonb_array_elements(v_b) b where b ->> 'id' = v_id) then
        if v_vor is null then
          v_r := jsonb_build_array(e) || v_r;
        else
          select (n - 1)::int into v_pos from jsonb_array_elements(v_r) with ordinality t(x, n) where x ->> 'id' = v_vor limit 1;
          v_r := jsonb_insert(v_r, array[v_pos::text], e, true);
        end if;
        v_vor := v_id;
      elsif exists (select 1 from jsonb_array_elements(v_r) x where x ->> 'id' = v_id) then
        v_vor := v_id;
      end if;
    end loop;
    if v_wurzel then return jsonb_build_object('ok', true, 'wert', v_r); end if;
    v_aus := v_aus || jsonb_build_object(v_teil, v_r);
  end loop;
  return jsonb_build_object('ok', true, 'wert', v_aus);
end;
$$;
comment on function public.app_state_eigen_eintrag_fuegen(jsonb, jsonb, jsonb, text[], text) is
  'LOT B (11.11.2026) : aus dem gelesenen Teil (basis), dem gewollten (wert) und dem jetzigen (jetzt) den Teil, den ein Konto nach einem Neulesen schicken würde — NUR seine Änderungen, je Eintrag (id). Ein von ihm berührter Eintrag, der sich inzwischen geändert hat, oder eine eigene Geburt neben seiner : { ok: false, teil, id, grund }. Rein, ohne Tabellen.';
revoke all on function public.app_state_eigen_eintrag_fuegen(jsonb, jsonb, jsonb, text[], text) from public, anon, authenticated;
grant execute on function public.app_state_eigen_eintrag_fuegen(jsonb, jsonb, jsonb, text[], text) to service_role;

-- ③ LES ZONES DE GARDE, COMME LE CLIENT (src/lib/umzug/zeileA.js « nz », « bereich », « wenn ») ----
-- trim + minuscules + espaces repliés, pour un texte Latin-1 (U+0009–000D, U+0020–007E,
-- U+00A0–00FF) ; tout autre caractère : NULL (« pas calculable à l'identique »).
create or replace function public.app_state_eigen_eintrag_nz(p text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when p is null then ''
              when p !~ '^[\t\n\v\f\r -~ -ÿ]*$' then null
              else btrim(regexp_replace(
                     translate(p, 'ABCDEFGHIJKLMNOPQRSTUVWXYZÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞ',
                                  'abcdefghijklmnopqrstuvwxyzàáâãäåæçèéêëìíîïðñòóôõöøùúûüýþ'),
                     '[\t\n\v\f\r  ]+', ' ', 'g'), ' ') end;
$$;
revoke all on function public.app_state_eigen_eintrag_nz(text) from public, anon, authenticated;
grant execute on function public.app_state_eigen_eintrag_nz(text) to service_role;

-- Les zones des lignes qui diffèrent entre deux valeurs ENTIÈRES de la clé. NULL = pas calculable
-- (clé sans gardienne portée ici, forme inattendue, nom hors Latin-1) → la marque reste.
create or replace function public.app_state_eigen_eintrag_bereiche(p_gk text, p_vor jsonb, p_nach jsonb)
returns text[]
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  e     jsonb;
  v_n   text;
  v_aus text[] := '{}'::text[];
begin
  if p_gk is distinct from 'state:antraege' or jsonb_typeof(p_vor) is distinct from 'array'
     or jsonb_typeof(p_nach) is distinct from 'array' then
    return null;
  end if;
  if exists (select 1 from jsonb_array_elements(p_vor || p_nach) x where jsonb_typeof(x) <> 'object' or jsonb_typeof(x -> 'id') is distinct from 'string' or x ->> 'id' = '')
     or (select count(*) <> count(distinct x ->> 'id') from jsonb_array_elements(p_vor) x)
     or (select count(*) <> count(distinct x ->> 'id') from jsonb_array_elements(p_nach) x) then
    return null;
  end if;
  for e in
    select y from (
      select v.x as a, n.x as b
        from jsonb_array_elements(p_vor) v(x) full join jsonb_array_elements(p_nach) n(x) on v.x ->> 'id' = n.x ->> 'id'
       where v.x is distinct from n.x) d, lateral (values (d.a), (d.b)) t(y)
     where y is not null
  loop
    -- « p:<nom> » (bereich : nom vide → la partie entière « p:* »)
    if coalesce(jsonb_typeof(e -> 'name'), 'null') = 'null' then v_n := '';
    elsif jsonb_typeof(e -> 'name') = 'string' then v_n := public.app_state_eigen_eintrag_nz(e ->> 'name');
    else return null; end if;
    if v_n is null then return null; end if;
    v_n := 'p:' || case when v_n = '' then '*' else v_n end;
    if length(v_n) > 400 then return null; end if;
    if not (v_n = any (v_aus)) then v_aus := v_aus || v_n; end if;
    -- « ruf:<clientRequestId> » (wenn : seulement s'il est là)
    if coalesce(jsonb_typeof(e -> 'clientRequestId'), 'null') = 'null' then v_n := '';
    elsif jsonb_typeof(e -> 'clientRequestId') = 'string' then v_n := public.app_state_eigen_eintrag_nz(e ->> 'clientRequestId');
    else return null; end if;
    if v_n is null then return null; end if;
    if v_n <> '' then
      v_n := 'ruf:' || v_n;
      if length(v_n) > 400 then return null; end if;
      if not (v_n = any (v_aus)) then v_aus := v_aus || v_n; end if;
    end if;
  end loop;
  return v_aus;
end;
$$;
comment on function public.app_state_eigen_eintrag_bereiche(text, jsonb, jsonb) is
  'LOT B (11.11.2026) : die Wächter-Bereiche der Einträge, die sich zwischen zwei ganzen Werten von state:antraege unterscheiden — dieselben wie src/lib/umzug/zeileA.js (p:<name>, ruf:<clientRequestId>). NULL = nicht genau so berechenbar (die Marke kv_zeilen_fremd bleibt).';
revoke all on function public.app_state_eigen_eintrag_bereiche(text, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.app_state_eigen_eintrag_bereiche(text, jsonb, jsonb) to service_role;

-- ④ LA PORTE NEUVE -------------------------------------------------------------
create or replace function public.app_state_eigen_schreiben_eintrag(p_key text, p_wert text, p_version bigint, p_basis text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_ver   bigint;
  v_vor   text;
  v_b     jsonb;
  v_w     jsonb;
  v_teil  jsonb;
  v_j     jsonb;
  v_m     jsonb;
  v_aus   jsonb;
  v_neu   bigint;
  v_gk    text;
  v_marke bigint;
  v_nach  text;
  v_zonen text[];
begin
  -- AUS, rien à comparer, pas de session, clé sans part : l'ancienne porte, telle quelle.
  if p_version is null or p_basis is null or auth.uid() is null
     or not public.app_state_hat_eigen(p_key) or not public.app_state_eigen_eintrag_an(p_key) then
    return public.app_state_eigen_schreiben(p_key, p_wert, p_version);
  end if;
  -- Le verrou de la clé, AVANT de lire la part : un écrivain simultané attend ici.
  select a.version, a.value into v_ver, v_vor from public.app_state a where a.key = p_key for update;
  if not found then
    return public.app_state_eigen_schreiben(p_key, p_wert, p_version);
  end if;
  begin v_b := p_basis::jsonb; v_w := p_wert::jsonb; exception when others then v_b := null; end;
  if v_b is not null and v_w is not null then
    v_teil := public.app_state_eigen_lesen(p_key);
    if v_teil is not null and (v_teil ->> 'version')::bigint is not distinct from v_ver then
      begin v_j := (v_teil ->> 'value')::jsonb; exception when others then v_j := null; end;
      if v_j is not null then
        v_m := public.app_state_eigen_eintrag_fuegen(v_b, v_w, v_j, public.app_state_eigene_ids(), public.app_state_eigener_name());
      end if;
    end if;
  end if;
  if v_m is null or not coalesce((v_m ->> 'ok')::boolean, false) then
    -- Pas comparable, ou UNE DE SES LIGNES a bougé. Version inchangée et rien à comparer : l'ancienne
    -- porte (son envoi, sa version). Sinon le refus d'aujourd'hui — l'ancienne porte lève d'abord ses
    -- refus de droit (42501), puis PT409 ; ici il est NOMMÉ (hint, et la ligne en detail).
    if v_m is null and v_ver is not distinct from p_version then
      return public.app_state_eigen_schreiben(p_key, p_wert, p_version);
    end if;
    if v_ver is distinct from p_version then
      begin
        return public.app_state_eigen_schreiben(p_key, p_wert, p_version);
      exception when sqlstate 'PT409' then null;
      end;
    end if;
    raise exception 'Kollision: %', p_key using errcode = 'PT409', hint = 'eigen_eintrag',
      detail = coalesce(v_m ->> 'teil', '') || '/' || coalesce(v_m ->> 'id', '') || ' (' || coalesce(v_m ->> 'grund', 'form') || ')';
  end if;

  -- La marque « à côté de la porte » d'avant (state:antraege, tables du KERN présentes).
  v_gk := public.app_state_grundschluessel(p_key);
  if v_gk = 'state:antraege' and p_key not like 'demo:%'
     and to_regclass('public.kv_zeilen_fremd') is not null and to_regclass('public.kv_zeilen_waechter') is not null then
    select f.version into v_marke from public.kv_zeilen_fremd f where f.schluessel = p_key;
    if not found then v_marke := 0; end if;
  end if;

  -- L'écriture qu'il ferait après une relecture : SES changements dans la part de MAINTENANT, à la
  -- version COURANTE. Droits, forme, fusion, déclencheurs : l'ancienne porte, inchangée.
  v_aus := public.app_state_eigen_schreiben(p_key, (v_m -> 'wert')::text, v_ver);
  v_neu := (v_aus ->> 'version')::bigint;

  -- La marque vient d'être posée par CETTE écriture : elle devient la gardienne des personnes touchées.
  if v_marke is not null and v_neu is distinct from v_ver
     and exists (select 1 from public.kv_zeilen_fremd f where f.schluessel = p_key and f.version = v_neu and f.version > v_marke) then
    select a.value into v_nach from public.app_state a where a.key = p_key;
    begin
      v_zonen := public.app_state_eigen_eintrag_bereiche(v_gk, v_vor::jsonb, v_nach::jsonb);
    exception when others then v_zonen := null;
    end;
    if v_zonen is not null then
      insert into public.kv_zeilen_waechter as w (schluessel, bereich, version, am)
      select p_key, b, v_neu, now() from unnest(v_zonen) b
      on conflict (schluessel, bereich) do update set version = greatest(w.version, excluded.version), am = now();
      update public.kv_zeilen_fremd f set version = v_marke where f.schluessel = p_key and f.version = v_neu;
    end if;
  end if;
  return v_aus || case when (v_m -> 'wert') is distinct from v_w then jsonb_build_object('eintrag', true) else '{}'::jsonb end;
end;
$$;
comment on function public.app_state_eigen_schreiben_eintrag(text, text, bigint, text) is
  'LOT B (11.11.2026) : app_state_eigen_schreiben je EINTRAG für state:fuelreq, state:antraege, state:sonstige_antraege. Sie schreibt NUR, was das Konto gegenüber p_basis geändert hat, in seinen JETZIGEN Teil (CAS je Eintrag : ein berührter Eintrag, der sich geändert hat → PT409, hint eigen_eintrag) und ruft dann die alte Tür mit der AKTUELLEN Version — Rechte, Form, Mischen und Auslöser bleiben die der alten Tür. state:antraege : die Marke kv_zeilen_fremd dieser Schreibung wird zur Wächter-Zeile der berührten Personen. Schalter app_state_eigen_eintrag_an ; AUS = die alte Tür.';
revoke all on function public.app_state_eigen_schreiben_eintrag(text, text, bigint, text) from public, anon;
grant execute on function public.app_state_eigen_schreiben_eintrag(text, text, bigint, text) to authenticated, service_role;
