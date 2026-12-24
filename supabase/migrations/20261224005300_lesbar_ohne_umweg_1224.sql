-- =============================================================================
-- 20261224005300 · Z1 (24.12.2026, compte 4, audit du serveur V3) : « CE COMPTE LIT-IL CETTE CLÉ ? » SANS DÉTOUR.
-- ÉCRITE SEULEMENT : COORD la pose, après 20261224005200 (l'ordre inverse marche aussi). AUCUN DROIT NE CHANGE.
--
-- CONSTAT : app_state_lesbar(clé) juge chaque clé lue (RLS de app_state, kv_tabellen_lesen, kv_zeilen_lesen, temps réel). Pour chaque clé
--   elle relisait la grande ligne des réglages (90 Ko) deux fois, trois listes de règles en entier, et le profil du compte.
-- CORRECTIF, règle par règle, même ordre et même réponse :
--   · c15_tuer_zu, _dispo_dispomsgs_testkonto_zu, app_state_ma_lese_urteil, app_state_lohn_enger, app_state_lesbar : la même expression, évaluée directement ;
--   · app_state_lese_urteil, app_state_lese_rest_recht : la ligne exacte d'abord (elle gagnait toujours), les motifs « …* » si elle manque ;
--   · app_state_datei_waise_urteil : d'abord « est-ce un fichier ? », puis le réglage (les deux donnent null) ;
--   · app_state_ma_lesen_urteil : la session avant la règle (un compte Büro reçoit null dans tous les cas) ;
--   · app_state_lese_rest_urteil : « réglage ein et session Dispo » gardé pour CET instantané et CE jeton, tant que rien n'est écrit ;
--   · app_state_lese_recht : un seul droit → la réponse directe.
-- CE QUI NE CHANGE PAS : signature, volatilité, SECURITY DEFINER, search_path, propriétaire, droits d'exécution, aucune donnée.
-- SÛRETÉ : chaque corps n'est remplacé que si son md5 est celui attendu ; sinon la fonction reste telle quelle, avec un avertissement.
-- ROLLBACK : supabase/rollback/20261224005300_lesbar_ohne_umweg_1224_inverse.sql
-- BANC : src/__tests__/serveur-1224/rechte-gleich-pglite.test.js
-- =============================================================================
do $lot$
declare
  f     record;
  v_oid oid;
  v_src text;
  v_def text;
begin
  for f in select * from (values
    -- public._dispo_dispomsgs_testkonto_zu(text)
    ('public._dispo_dispomsgs_testkonto_zu(text)', '04e6159836fbd977821ab8a5bba65b7c', 'plpgsql', $koerper$
begin
  if public.app_state_grundschluessel(p_key) <> 'state:dispomsgs' then return false; end if;
  return public.app_state_grundschluessel(p_key) = 'state:dispomsgs'
     and exists (select 1 from public.profiles p where p.id = auth.uid() and public.ist_testkonto(p.email));
end;
$koerper$),
    -- public.app_state_datei_waise_urteil(text)
    ('public.app_state_datei_waise_urteil(text)', 'fdca88f7b5aa1374ddf047cbcb9e8d5e', 'plpgsql', $koerper$
declare
  v_drole text;
  v_autor uuid;
begin
  if public.app_state_grundschluessel(p_key) not like 'file:%' then return null; end if;   -- Z1 1224 : d'abord la clé, puis le réglage (deux fois null)
  if not public.app_state_datei_waise_an() then return null; end if;          -- AUS : comme aujourd'hui
  v_drole := public.app_state_drole();
  if v_drole is null or not exists (select 1 from public.app_state_dispo_profil d where d.drole = v_drole) then
    return null;                                                               -- hors session Dispo
  end if;
  select w.autor into v_autor from public.app_state_datei_waise w where w.key = p_key and w.waise;
  if not found then return null; end if;                                       -- pas marqué : inchangé
  return coalesce(v_autor = auth.uid(), false) or public.authorize('sonder.vollzugriff');
end;
$koerper$),
    -- public.app_state_lesbar(text)
    ('public.app_state_lesbar(text)', '760f76c932ef562314e77d7a5167ea65', 'plpgsql', $koerper$#variable_conflict use_column
begin if public.planspiel_liest_schluessel(p_key) /* 659100 */ then return true; end if; return ( /* SRV2 20261223621000, Z1 1224 sans « select » : évalué directement */
  case when public.c15_tuer_zu('e20') and public.app_state_grundschluessel(p_key) = 'state:finanzen'
                   then public.authorize('rentabilitaet.select')
                    and coalesce(public.app_state_ma_lese_urteil(p_key),
                                 public.app_state_lese_urteil(p_key), true)
              when public.app_state_grundschluessel(p_key) = 'state:lohnsaetze'
                   then public.authorize('lohnsatz.select') and public.app_state_lohn_enger(p_key)
              when public.app_state_grundschluessel(p_key) = 'state:lohnkosten'
                   then public.authorize('lohn.select') or public.authorize('personalkosten.select')
              when public.app_state_ist_lohn(p_key)
                   then public.authorize('lohn.select') and public.app_state_lohn_enger(p_key)
              when public.app_state_ist_personal(p_key) then public.authorize('personal.select')
              when /* 20261122110000 g10kv */ starts_with(p_key, 'state:eventlog') and public.verlauf_kv_fix_verdeckt_1122(p_key)
                   then false   -- read_from["verlauf:lohn_verdeckt_kv_1122"] = "an" : tranche du journal qui porte un Fixgehalt, lecteur sans lohn.betraege_lesen
              when /* 20261111429930 */ public.app_state_grundschluessel(p_key) = 'state:smart-bilanz'
                   and public.smart_bilanz_lesen_recht_an()
                   then public.authorize('sonder.josan_bilanz')
                    and coalesce(public.app_state_ma_lese_urteil(p_key),
                                 public.app_state_ma_lesen_urteil(p_key),
                                 public.app_state_lese_urteil(p_key), true)
              -- r35 : die MA-Sitzung liest ihre Projektion (app_state_eigen_lesen) ; sonst das
              -- Leseurteil ; sonst offen. PERF 03.11 : coalesce, jedes Teilurteil höchstens EINMAL.
              -- S1 03.11 : dahinter die Weißliste der MA-Sitzung (null ausser lesen_scharf).
              else coalesce(public.app_state_ma_lese_urteil(p_key),
                            public.app_state_ma_lesen_urteil(p_key),
                            public.app_state_lese_urteil(p_key), public.app_state_datei_waise_urteil(p_key) /* WAISE 13.11 */, public.app_state_fileindex_dispo_urteil(p_key) /* 20261113432350 */, public.app_state_lese_rest_urteil(p_key) /* 20261111429500 AUS-06 */, true) end
/* SRV2 ende */ );
end;
$koerper$),
    -- public.app_state_lese_recht(text)
    ('public.app_state_lese_recht(text)', 'c7ba3ac461b704ca0d2cbf90dfc4ff46', 'plpgsql', $koerper$#variable_conflict use_column
begin
  -- Z1 1224 : un seul droit, sans liste ni règle à part (le cas courant) : la réponse directe
  if p_permission is not null and strpos(p_permission, '|') = 0 and btrim(p_permission) = p_permission and p_permission <> ''
     and p_permission not in ('antraege.motiv_urlaub', 'antraege.motiv_sonstige') then
    return coalesce(public.authorize(p_permission), false);
  end if;
  return (
  select exists (
    select 1 from unnest(string_to_array(coalesce(p_permission, ''), '|')) as t(p)
     where btrim(t.p) <> ''
       and case when btrim(t.p) in ('antraege.motiv_urlaub', 'antraege.motiv_sonstige')
                then public.antraege_motiv_recht(substr(btrim(t.p), 16))   -- 17.11.2026 (20261118090000)
                else public.authorize(btrim(t.p)) end) );
end;
$koerper$),
    -- public.app_state_lese_rest_recht(text)
    ('public.app_state_lese_rest_recht(text)', 'e7adbd21c342785b527eb366c02c5792', 'plpgsql', $koerper$#variable_conflict use_column
declare
  v_k text := public.app_state_grundschluessel(p_key);
  v_r text;
begin
  -- Z1 1224 : d'abord la ligne exacte (elle gagnait toujours), les motifs « …* » seulement si elle manque
  select r.permission into v_r from public.app_state_lese_rest r where r.muster = v_k;
  if found then return v_r; end if;
  select r.permission into v_r from public.app_state_lese_rest r
   where right(r.muster, 1) = '*' and left(v_k, length(r.muster) - 1) = left(r.muster, length(r.muster) - 1)
   order by length(r.muster) desc
   limit 1;
  return v_r;
end;
$koerper$),
    -- public.app_state_lese_rest_urteil(text)
    ('public.app_state_lese_rest_urteil(text)', 'cddc14f4492cfae008c2e8c0bcec083d', 'plpgsql', $koerper$
declare
  v_sig   text;
  v_memo  text;
  v_gilt  boolean;
  v_drole text;
  v_recht text;
begin
  -- Z1 1224 : « le réglage est ein ET c'est une session Dispo » : une fois par instantané et jeton, tant que cette transaction
  -- n'a rien écrit (même garde que app_state_ma_sitzung, 20261223670000) ; avant, relu pour chaque clé
  if pg_current_xact_id_if_assigned() is null then
    v_sig := pg_current_snapshot()::text || '|' || coalesce(current_setting('request.jwt.claims', true), '') || '|'
             || coalesce(current_setting('request.jwt.claim.sub', true), '') || '|';
    v_memo := current_setting('josan.lese_rest', true);
    if v_memo = v_sig || 't' then v_gilt := true; elsif v_memo = v_sig || 'f' then v_gilt := false; end if;
  end if;
  if v_gilt is null then
    v_gilt := coalesce((select c.value ->> 'app_state.lesbar_ohne_else' from public.app_config c
                         where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), '') = 'ein';
    if v_gilt then   -- hors session Dispo (MA, service, anonyme) : inchangé
      v_drole := public.app_state_drole();
      v_gilt := v_drole is not null and exists (select 1 from public.app_state_dispo_profil d where d.drole = v_drole);
    end if;
    if v_sig is not null then perform set_config('josan.lese_rest', v_sig || case when v_gilt then 't' else 'f' end, true); end if;
  end if;
  if not v_gilt then return null; end if;   -- AUS ou hors Dispo : muet, le « true » d'aujourd'hui décide
  v_recht := public.app_state_lese_rest_recht(p_key);
  if v_recht is null then return false; end if;
  if v_recht = '*' then return true; end if;
  return public.app_state_lese_recht(v_recht);
end;
$koerper$),
    -- public.app_state_lese_urteil(text)
    ('public.app_state_lese_urteil(text)', 'bbc6a5cfe587b60176d159ce8da47fa7', 'plpgsql', $koerper$#variable_conflict use_column
declare
  v_g    text;
  v_u    boolean;
  v_perm text;
  v_an   boolean;
begin
  -- Z1 1224 : les mêmes règles dans le même ordre, une instruction par règle
  if public.c15_e19_01_urteil(p_key, false) is false then return false; end if;
  if public._dispo_dispomsgs_testkonto_zu(p_key) then return false; end if;
  if public.c15_e19_urteil(p_key) is false then return false; end if;
  v_g := public.app_state_grundschluessel(p_key);
  if v_g like 'backup:vor_wiederherstellung:t:%' then v_g := 'backup:vor_wiederherstellung:latest'; end if;
  if v_g like 'file:%' then
    v_u := coalesce(public.app_state_datei_urteil(p_key), public.app_state_datei_gesundheit(p_key));
    if v_u is not null then return v_u; end if;
  end if;
  -- la ligne exacte d'abord (elle gagnait toujours), les motifs « …* » seulement si elle manque
  select lm.permission, lm.scharf into v_perm, v_an from public.app_state_lesematrix lm where lm.grundschluessel = v_g;
  if not found then
    select lm.permission, lm.scharf into v_perm, v_an from public.app_state_lesematrix lm
     where right(lm.grundschluessel, 1) = '*'
       and left(v_g, length(lm.grundschluessel) - 1) = left(lm.grundschluessel, length(lm.grundschluessel) - 1)
     order by length(lm.grundschluessel) desc
     limit 1;
    if not found then return null; end if;
  end if;
  if not v_an then return null; end if;
  return public.app_state_lese_recht(v_perm);
end;
$koerper$),
    -- public.app_state_lohn_enger(text)
    ('public.app_state_lohn_enger(text)', '86d6cf8924629a33ee2ab252cb65831c', 'plpgsql', $koerper$
begin return coalesce(public.app_state_lese_urteil(p_key), true);
end;
$koerper$),
    -- public.app_state_ma_lese_urteil(text)
    ('public.app_state_ma_lese_urteil(text)', '3c06f54997b32002aff819a1cf6b767c', 'plpgsql', $koerper$#variable_conflict use_column
begin return (
         case when public.app_state_ma_verborgen(p_key) then false
              when public.c15_tuer_zu('e16') and public.c15_e16_schluessel(p_key)
                   and public.app_state_ma_sitzung()
                   and not public.c15_e16_dokp_beteiligt(p_key) then false end );
end;
$koerper$),
    -- public.app_state_ma_lesen_urteil(text)
    ('public.app_state_ma_lesen_urteil(text)', 'f3cae3f9093bf031e3a6fc0e96314e55', 'plpgsql', $koerper$
declare
  v_gk     text;
  v_regel  text;
  v_claims text;
  v_merk   text;
  v_ma     boolean;
begin
  -- AUS (défaut) : muet — lesbar juge comme avant.
  if not coalesce((select s.lesen_scharf from public.app_state_ma_schalter s limit 1), false) then return null; end if;
  -- PERF (mesure S1) : app_state_ma_sitzung() une fois par transaction (une requête PostgREST), pas une
  -- par ligne. Le souvenir est local à la transaction et lié aux claims mot pour mot : d'autres claims,
  -- un autre souvenir. Seul du SQL de la même session peut poser ce réglage (PostgREST ne pose que
  -- request.*) ; il est effacé en fin de transaction.
  v_claims := coalesce(current_setting('request.jwt.claims', true), '');
  v_merk := coalesce(current_setting('app_state.s1_ma_sitzung', true), '');
  if v_merk = v_claims || '#t' then v_ma := true;
  elsif v_merk = v_claims || '#f' then v_ma := false;
  else
    v_ma := public.app_state_ma_sitzung();
    perform set_config('app_state.s1_ma_sitzung', v_claims || case when v_ma then '#t' else '#f' end, true);
  end if;
  if not v_ma then return null; end if;
  -- Z1 1224 : la règle après la session. Un compte Büro reçoit null dans tous les cas : il ne cherche plus la règle.
  v_gk := public.app_state_grundschluessel(p_key);
  select l.regel into v_regel from public.app_state_ma_leseliste l
   where l.muster = v_gk
      or (right(l.muster, 1) = '*' and left(v_gk, length(l.muster) - 1) = left(l.muster, length(l.muster) - 1))
   order by (l.muster = v_gk) desc, length(l.muster) desc
   limit 1;
  if v_regel = 'teil' then return null; end if;
  if v_regel = 'zu' then return false; end if;
  if v_regel = 'offen' then return true; end if;
  -- participant / sa pièce : null — les urteile d'aujourd'hui (Lesematrix, fichiers de santé…) jugent
  -- encore ; sinon : non.
  if v_regel = 'beteiligt' then return case when public.app_state_ma_lese_beteiligt(p_key) then null else false end; end if;
  if v_regel = 'eigene_datei' then return case when public.app_state_ma_lese_datei(p_key) then null else false end; end if;
  -- sa part : les urteile d'aujourd'hui décident (ligne entière ou part par la RPC).
  if public.app_state_eigen_spec_von(v_gk) is not null then return null; end if;
  -- ce qu'il écrit, il le lit (le client relit la ligne avant son compare-and-swap).
  if exists (select 1 from public.app_state_ma_schreibregel r
              where r.muster = v_gk
                 or (right(r.muster, 1) = '*' and left(v_gk, length(r.muster) - 1) = left(r.muster, length(r.muster) - 1))) then
    return true;
  end if;
  return false;
end;
$koerper$),
    -- public.c15_tuer_zu(text)
    ('public.c15_tuer_zu(text)', 'ff6526cb69183fc7e9e321151a34997a', 'plpgsql', $koerper$
begin
  return coalesce((select s.scharf from public.app_state_c15_schalter s where s.tuer = p_tuer), false);
end;
$koerper$)
  ) w(sig, md5_vorher, sprache, koerper) loop
    v_oid := to_regprocedure(f.sig);
    if v_oid is null then raise warning 'Z1 20261224005300 : % fehlt', f.sig; continue; end if;
    select replace(p.prosrc, E'\r', '') into v_src from pg_catalog.pg_proc p where p.oid = v_oid;
    if v_src = f.koerper then continue; end if;   -- schon da
    if md5(v_src) <> f.md5_vorher then
      raise warning 'Z1 20261224005300 : % n''est pas le corps attendu (md5 %), laissée telle quelle', f.sig, md5(v_src);
      continue;
    end if;
    -- signature, volatilité, SECURITY DEFINER, search_path, propriétaire et droits d'exécution : repris de la base, inchangés
    v_def := pg_catalog.pg_get_functiondef(v_oid);
    v_def := left(v_def, position(E'\nAS $function$' in v_def) - 1);
    execute regexp_replace(v_def, E'\n LANGUAGE [a-z]+\n', E'\n LANGUAGE ' || f.sprache || E'\n') || E'\nAS ' || quote_literal(f.koerper);
  end loop;
end
$lot$;
