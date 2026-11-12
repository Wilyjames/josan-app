-- =============================================================================
-- M2.chef-serveur-2 12.11.2026 — LA SEMAINE S'ARCHIVE (décision du
-- propriétaire, option B du rendu 2vip) : une porte Admin
-- plan_woche_archivieren(p_tag), derrière read_from["plan.woche_archivieren"],
-- Standard AUS. Numéro provisoire (demandé à A.mig) : un renommage du fichier
-- suffit — le texte ne cite son numéro que dans la marque de greffe, qui reste
-- valable telle quelle.
-- Réécriture 12.11 (429970 non posée, proposition d'A.chef-uniques) : le juge
-- n'est plus le NOM de rôle 'administrator' (banc rollen-inventar-wache : aucun
-- droit attaché à un nom de rôle) mais le DROIT plan.archivieren
-- (role_permissions, public.authorize), semé pour administrator SEUL.
-- =============================================================================
-- CONSTAT (rendu 2vip, prod 33 en lecture seule) : plan_wochen.deleted_at
--  existe, AUCUNE fonction ne l'écrit ; plan_woche_schreiben retrouve la ligne
--  par son tag et l'ignore ; listWeeks fait l'UNION de plan:index avec
--  plan_wochen ; readWeek retombe sur la clé KV plan:week:<tag> ; persistAll
--  réécrit plan:index depuis l'écran. Un deleted_at posé à la main est annulé :
--  la semaine revient. Cas réel : '28.08-03.09.56' (créée en 2056 par erreur,
--  vide : 0 Kasten, 0 Schicht).
--
-- QUOI :
--  ① plan_woche_archivieren_an() : true seulement si read_from a la valeur
--    exacte « ein ». Absent, « aus », toute autre valeur : AUS.
--  ② plan_woche_archivieren(p_tag) — SECURITY DEFINER, search_path figé,
--    execute à authenticated et service_role seulement (ni public ni anon).
--    LE JUGE : le DROIT plan.archivieren — public.authorize('plan.archivieren')
--    (role_permissions du rôle de auth.uid(), comme les autres portes à droit,
--    ex. ln.bearbeiten 20261111421930), sinon 42501. Semé ④ pour administrator
--    SEUL (profil Dispo « master ») ; réglable dans l'écran « Rechte ».
--    Sous AUS : {ok:false, grund:'aus', meldung:'Archivierung ist ausgeschaltet'}
--    et RIEN n'est écrit. Sous EIN, dans une transaction :
--      · la ligne plan_wochen (par tag, verrouillée) doit exister et ne pas être
--        archivée — sinon {ok:false, grund:'woche_fehlt' | 'schon_archiviert'} ;
--      · elle doit être VIDE : 0 plan_bloecke, 0 schichten, la copie KV sans
--        Kasten — sinon {ok:false, grund:'woche_nicht_leer'} (une semaine pleine
--        laisserait ses Schichten aux lecteurs qui ne filtrent pas deleted_at :
--        ma_status_melden, ma_fg_antworten, push_nicht_stoeren_lage,
--        baustelle_lohnmonate_gesperrt, papierkorb_plan_monat_zu) ;
--      · plan_wochen.deleted_at = now() (trg_99_audit écrit l'audit du dépôt) ;
--      · le tag quitte app_state 'plan:index' par LA MÊME CAS que
--        plan_index_setzen (20261031510000 ⑦, branche p_weg) : ligne
--        verrouillée « for update », liste filtrée dans son ordre, update
--        « version = v_db + 1 where version = v_db », exception si rien
--        n'est écrit ; le miroir plan_kv_index suit par trg_95 (kv_spiegel
--        « plan_index » = an en prod), comme pour plan_index_setzen ;
--      · log_event('plan_woche.archiviert', 'plan_wochen', id, {tag,
--        deleted_at, index_entfernt, index_version, kv_schluessel}) — akteur =
--        auth.uid(), aucun nom de personne ;
--      · AUCUN DELETE : la clé KV plan:week:<tag> reste, la ligne plan_wochen
--        reste (deleted_at posé).
--    Rend {ok:true, tag, deleted_at, index_entfernt, index_version}.
--  ③ GREFFE sur plan_woche_schreiben(text,jsonb,jsonb) — la porte par où
--    passent toutes les écritures de la semaine (plan_woche_schreiben_zeile et
--    audit_b_plan_woche_eine_spalte la rappellent) : sous EIN, un compte qui a
--    plan.write reçoit {ok:false, code:'woche_archiviert', kaesten:[], tag}
--    pour une semaine archivée, RIEN n'est écrit. Motif exact (1 occurrence,
--    sinon exception) : « end if; /* aud_b */ » + saut de ligne (posé par
--    20261104120000). Marque « /* 20261111429970 » : greffe sautée au rejeu.
--    Fonction absente : notice. Sous AUS : le corps greffé se comporte mot
--    pour mot comme avant (la condition commence par le Schalter).
--  ④ LE DROIT plan.archivieren : une ligne rechte_katalog (art sonder, groupe
--    Planung, standard {master}, unentziehbar {master}) AVANT sa semence (sinon
--    trg_rechte_katalog_nachziehen en fabrique une générique), puis
--    role_permissions (administrator, plan.archivieren) — on conflict do nothing ;
--    la semence ne tombe que si AUCUN rôle ne porte encore le droit (forme de
--    20261111109000 : un rejeu ne rend pas un droit retiré dans l'écran).
--    Catalogue client (src/lib/rechteKatalog.js) : PATCH à A.chef-lib.
--    DISJOINT de 20261111429900 / 20261111429950 (m2/zero-plansperre-*), qui
--    greffent plan_woche_schreiben_kern, audit_g6_plan_tabellen_wache et
--    plan_week_kopie_pruefen : aucune fonction en commun, les deux ordres
--    donnent les mêmes corps (banc, fusion à blanc).
--
-- NON CHANGÉ : aucune policy, aucune table, aucun droit existant (un droit NEUF
--  est ajouté, ④), aucun trigger
--  (app_state garde ses déclencheurs), plan_woche_lesen / plan_wochen_lesen
--  (filtrent déjà deleted_at), aucune donnée sous AUS. La migration n'écrit
--  pas app_config : le Schalter reste AUS.
-- QUI GAGNE / PERD sous EIN (rollenrechte-produktion.json) : administrator
--  (porteur semé de plan.archivieren) gagne le geste ; un planeur (plan.write) perd l'écriture d'une semaine
--  archivée (refus nommé) ; personne d'autre.
-- SCHALTER : allumer APRÈS la pose ET le client (planung.js du même lot).
--  Fiche : docs/schalter/plan-woche-archivieren.md
-- REJOUABLE : create or replace ; greffe sautée si la marque est là.
-- ROLLBACK : immédiat : update public.app_config set value = value - 'plan.woche_archivieren' where key = 'read_from';
--   une semaine archivée à rendre (sans DELETE) : voir la fiche (deleted_at :=
--   null, puis le tag revient par plan_index_setzen('["<tag>"]', null)).
--   complet : plan_woche_schreiben selon pg_get_functiondef d'avant la pose
--   (retirer le bloc marqué), puis
--   drop function if exists public.plan_woche_archivieren(text);
--   drop function if exists public.plan_woche_archivieren_an();
--   delete from public.role_permissions where permission = 'plan.archivieren';
--   delete from public.rechte_katalog where recht = 'plan.archivieren';
-- Banc : src/__tests__/zero-plan-woche-archiv-1112/
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.plan_woche_archivieren_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'plan.woche_archivieren' from public.app_config c where c.key = 'read_from'), '') = 'ein'
$$;
revoke all on function public.plan_woche_archivieren_an() from public, anon;
grant execute on function public.plan_woche_archivieren_an() to authenticated, service_role;

-- ② ---------------------------------------------------------------------------
create or replace function public.plan_woche_archivieren(p_tag text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_tag  text := btrim(coalesce(p_tag, ''));
  v_w    public.plan_wochen%rowtype;
  v_kv   jsonb;
  v_alt  text;
  v_db   bigint;
  v_l    jsonb;
  v_neu  jsonb;
  v_ver  bigint;
  v_raus boolean := false;
  v_am   timestamptz;
begin
  -- le juge : le droit plan.archivieren (role_permissions) — AVANT tout
  if not coalesce(public.authorize('plan.archivieren'), false) then
    raise exception 'plan_woche_archivieren : Recht plan.archivieren fehlt' using errcode = '42501';
  end if;
  if not public.plan_woche_archivieren_an() then
    return jsonb_build_object('ok', false, 'grund', 'aus', 'tag', v_tag,
                              'meldung', 'Archivierung ist ausgeschaltet');
  end if;
  if v_tag = '' then
    raise exception 'plan_woche_archivieren : leerer Tag' using errcode = '22023';
  end if;

  select * into v_w from public.plan_wochen w where w.tag = v_tag for update;
  if not found then
    return jsonb_build_object('ok', false, 'grund', 'woche_fehlt', 'tag', v_tag);
  end if;
  if v_w.deleted_at is not null then
    return jsonb_build_object('ok', false, 'grund', 'schon_archiviert', 'tag', v_tag, 'deleted_at', v_w.deleted_at);
  end if;
  begin
    select a.value::jsonb into v_kv from public.app_state a where a.key = 'plan:week:' || v_tag;
  exception when others then
    v_kv := null;
  end;
  if exists (select 1 from public.plan_bloecke b where b.woche_id = v_w.id)
     or exists (select 1 from public.schichten s where s.woche_id = v_w.id)
     or (jsonb_typeof(v_kv) = 'object' and jsonb_typeof(v_kv -> 'blocks') = 'array'
         and jsonb_array_length(v_kv -> 'blocks') > 0) then
    return jsonb_build_object('ok', false, 'grund', 'woche_nicht_leer', 'tag', v_tag);
  end if;

  update public.plan_wochen w set deleted_at = now() where w.id = v_w.id returning w.deleted_at into v_am;

  -- plan:index : la CAS de plan_index_setzen (20261031510000 ⑦, branche p_weg)
  select a.value, a.version into v_alt, v_db from public.app_state a where a.key = 'plan:index' for update;
  if found then
    v_l := coalesce(v_alt, '[]')::jsonb;
    if jsonb_typeof(v_l) <> 'array' then
      raise exception 'plan_woche_archivieren : plan:index ist keine Liste' using errcode = '22023';
    end if;
    if v_l @> jsonb_build_array(v_tag) then
      select coalesce(jsonb_agg(e order by o), '[]'::jsonb) into v_neu
        from jsonb_array_elements(v_l) with ordinality x(e, o)
       where not (jsonb_typeof(e) = 'string' and (e #>> '{}') = v_tag);
      update public.app_state a set value = v_neu::text, version = v_db + 1, updated_at = now()
       where a.key = 'plan:index' and a.version = v_db
      returning a.version into v_ver;
      if v_ver is null then
        raise exception 'plan_woche_archivieren : plan:index nicht geschrieben — nichts archiviert' using errcode = '40001';
      end if;
      v_raus := true;
    else
      v_ver := v_db;
    end if;
  end if;

  perform public.log_event('plan_woche.archiviert', 'plan_wochen', v_w.id,
    jsonb_build_object('tag', v_tag, 'deleted_at', v_am, 'index_entfernt', v_raus, 'index_version', v_ver,
                       'kv_schluessel', 'plan:week:' || v_tag, 'kv_bleibt', true));

  return jsonb_build_object('ok', true, 'tag', v_tag, 'deleted_at', v_am,
                            'index_entfernt', v_raus, 'index_version', v_ver);
end;
$$;
revoke all on function public.plan_woche_archivieren(text) from public, anon;
grant execute on function public.plan_woche_archivieren(text) to authenticated, service_role;
comment on function public.plan_woche_archivieren(text) is
  'M2 12.11.2026 : archiviert eine LEERE Woche (deleted_at, Tag aus plan:index per CAS wie plan_index_setzen, log_event), nur mit dem Recht plan.archivieren (Standard: Administrator), nur bei read_from["plan.woche_archivieren"] = ein. Kein DELETE.';

-- ③ ---------------------------------------------------------------------------
do $greffe$
declare
  v_fn    constant text := 'public.plan_woche_schreiben(text,jsonb,jsonb)';
  v_marke constant text := '/* 20261111429970';
  v_motiv constant text := E'  end if; /* aud_b */\n';
  v_neu_t constant text := E'  end if; /* aud_b */\n'
    || E'  /* 20261111429970 plan.woche_archivieren : une semaine archivée ne s''écrit plus */\n'
    || E'  if public.plan_woche_archivieren_an() and public.authorize(''plan.write'')\n'
    || E'     and exists (select 1 from public.plan_wochen aw where aw.tag = btrim(coalesce(p_tag, '''')) and aw.deleted_at is not null) then\n'
    || E'    return jsonb_build_object(''ok'', false, ''code'', ''woche_archiviert'', ''kaesten'', ''[]''::jsonb, ''tag'', btrim(coalesce(p_tag, '''')));\n'
    || E'  end if;\n';
  v_def text;
  v_n   int;
begin
  if to_regprocedure(v_fn) is null then
    raise notice '20261111429970 : % fehlt — nicht gepfropft', v_fn;
    return;
  end if;
  v_def := pg_get_functiondef(v_fn::regprocedure);
  if strpos(v_def, v_marke) > 0 then
    return;   -- schon gepfropft
  end if;
  v_n := (length(v_def) - length(replace(v_def, v_motiv, ''))) / length(v_motiv);
  if v_n <> 1 then
    raise exception '20261111429970 : Motiv « end if; /* aud_b */ » in % gefunden : % Mal (erwartet 1) — Körper geändert, Pfropfen neu prüfen', v_fn, v_n;
  end if;
  execute replace(v_def, v_motiv, v_neu_t);
end
$greffe$;

-- ④ ---------------------------------------------------------------------------
insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
  ('plan.archivieren', 'sonder', 'Planung', 'Woche archivieren',
   'Archiviert eine leere Woche des Wochenplans: sie verschwindet aus der Wochenliste, nichts wird gelöscht. Wirkt erst, wenn der Schalter plan.woche_archivieren eingeschaltet ist.',
   array['master']::text[], array['master']::text[])
on conflict (recht) do nothing;

insert into public.role_permissions (rolle, permission)
select 'administrator'::public.rolle, 'plan.archivieren'
 where not exists (select 1 from public.role_permissions x where x.permission = 'plan.archivieren')
on conflict do nothing;
