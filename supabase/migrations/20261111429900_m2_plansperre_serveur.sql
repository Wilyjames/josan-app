-- ============================================================
--  M2 · ZÉRO PLANSPERRE SERVEUR (12.11.2026) — la Plansperre jugée AUSSI au
--  serveur. Derrière un interrupteur, AUS par défaut.
--
--  Constat (docs/AUDIT-1111/plan.md:52 et :84 ; banc
--  src/__tests__/zero-plansperre-1111/plansperre-serveur-pglite.test.js) :
--   (1) public.plan_woche_schreiben (20261030340000:261, noyau
--       plan_woche_schreiben_kern) écrit toute personne que le client envoie :
--       la porte d'affectation (darfEingeplantWerden → maPlanbar) n'est jugée
--       que dans le navigateur. Un client ancien, un rejeu hors ligne ou un
--       appel direct de la RPC planifie un homme gesperrt.
--   (2) le miroir serveur du verdict (ma_voraussetzung_offen →
--       mitarbeiter.planbar par trg_60_planbar, ma_gesperrte_funktionen) ne
--       connaît pas le niveau « sperrt auch wenn fehlt » (client :
--       src/modules/verwaltung/plansperreFunktion.js `strengFuer`, liste
--       `fehltSperrtFuerFunktionen` du type dans state:verwaltung, recopiée
--       telle quelle dans dokument_typen.daten par le miroir KV) : une pièce
--       MANQUANTE ne ferme pas la fonction au serveur sous « nur_abgelaufen ».
--
--  Interrupteur : app_config.read_from["plan.sperre_serveur"] = 'ein'
--  (public.plan_sperre_serveur_ein()). Toute autre valeur : AUS = mot pour
--  mot aujourd'hui (les greffes ne font rien, aucune donnée réécrite).
--
--  EIN :
--   ① ma_voraussetzung_offen / ma_gesperrte_funktionen (GREFFES) : un type
--      non Pflicht, hors « type jugé au serveur pour le profil sans droit
--      médical » (catégorie vide ou « medizinisch », `serverTyp` du client),
--      dont la liste fehltSperrtFuerFunktionen nomme une fonction de l'homme
--      (et qui la nomme aussi dans voraussetzung_fuer_funktionen, comme
--      `strengFuer`) ferme CETTE fonction même sans exemplaire déposé. Comme
--      au client, ce niveau n'est lu que si read_from["plansperre.je_funktion"]
--      = 'ein' aussi (le client ne lit pas la liste sinon : le serveur ne
--      doit jamais fermer ce que la porte du client laisse passer).
--   ② plan_woche_schreiben_kern (GREFFE, avant toute écriture des Kästen) :
--      chaque ligne d'un Kasten que ce client écrit, d'un jour ≥ aujourd'hui
--      (Berlin), dont la personne (abgerechnet si nommé, sinon gemeldet,
--      comme personDerZelle) n'était PAS déjà sur cette Schicht avec la même
--      fonction et la même Zweitfunktion, est jugée par
--      public.plan_sperre_ma_gesperrt (le même verdict que planbar :
--      ma_voraussetzung_offen + ma_gesperrte_funktionen, comparaisons par
--      funktions_code — donc n473 compris quand funktion.code_normalisieren
--      est EIN). Une seule ligne refusée → RIEN n'est écrit, réponse
--      {ok:false, code:'nicht_planbar', meldung, kaesten, zeilen, woche,
--      gelesen} — la forme des autres refus (kasten_geaendert, spalten_recht).
--      Une affectation déjà présente et inchangée passe (réécrire une semaine
--      existante ne casse pas) ; un jour passé passe (le client juge à la date
--      de la Schicht, le serveur à aujourd'hui : il ne refuse pas une
--      correction du passé).
--
--  Le serveur reste PLUS CLÉMENT que le client, jamais plus sévère : il juge
--  à aujourd'hui (pas à la date de la Schicht), sur les fonctions inscrites
--  de l'homme (pas une fonction qu'il n'a pas), et ne lit pas les absences,
--  Schulungen, Verfügbarkeit (hors Plansperre).
--
--  Greffes : pg_get_functiondef + replace du motif exact ; exception si le
--  motif n'y est pas exactement une fois ; saut si la marque
--  /* 20261111429900 */ est déjà posée ; notice si la fonction manque.
--  Fiche : docs/schalter/plan-sperre-serveur.md. Rejouable.
--  ROLLBACK : AUS (retirer la clé). Code : rejouer les définitions d'avant
--  (pg_get_functiondef d'avant la pose) et dropper les 4 fonctions neuves.
-- ============================================================

create or replace function public.plan_sperre_serveur_ein()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'plan.sperre_serveur'
                     from public.app_config c where c.key = 'read_from') = 'ein', false)
$$;
revoke all on function public.plan_sperre_serveur_ein() from public, anon;
grant execute on function public.plan_sperre_serveur_ein() to authenticated, service_role;

-- Les codes (funktions_code) pour lesquels l'ABSENCE du type p_typ ferme la
-- fonction : miroir de plansperreFunktion.js `strengFuer`. Vide si l'un des
-- deux interrupteurs est AUS, si le type est Pflicht, inactif, ou jugé au
-- serveur pour le profil sans droit médical (catégorie vide / medizinisch).
create or replace function public.plansperre_streng_codes(p_typ uuid)
returns text[]
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((
    select array(
             select distinct public.funktions_code(x)
               from jsonb_array_elements_text(public.als_array(t.daten -> 'fehltSperrtFuerFunktionen')) x
              where coalesce(public.funktions_code(x), '') <> ''
                and public.funktions_code(x) in (select public.funktions_code(c)
                                                   from unnest(coalesce(t.voraussetzung_fuer_funktionen, '{}')) c))
      from public.dokument_typen t
     where t.id = p_typ and t.aktiv and not coalesce(t.pflicht, false)
       and jsonb_typeof(t.daten) = 'object'
       and btrim(coalesce(t.daten ->> 'kategorie', '')) <> ''
       and t.daten ->> 'kategorie' <> 'medizinisch'
       and public.plan_sperre_serveur_ein()
       and coalesce((select c.value ->> 'plansperre.je_funktion'
                       from public.app_config c where c.key = 'read_from') = 'ein', false)), '{}')
$$;
revoke all on function public.plansperre_streng_codes(uuid) from public, anon;
grant execute on function public.plansperre_streng_codes(uuid) to authenticated, service_role;

-- ① GREFFES du verdict planbar
do $greffe$
declare
  v_oid oid;
  v_def text;
  v_n   int;
  v_alt text;
  v_neu text;
begin
  -- ma_voraussetzung_offen : la clause ② (« déjà déposé, ou régime auch_fehlend »)
  v_oid := to_regprocedure('public.ma_voraussetzung_offen(uuid)');
  if v_oid is null then
    raise notice '20261111429900 : public.ma_voraussetzung_offen(uuid) absente, rien à greffer';
  else
    v_def := pg_get_functiondef(v_oid);
    if position('/* 20261111429900' in v_def) > 0 then
      raise notice '20261111429900 : greffe de ma_voraussetzung_offen déjà posée';
    else
      v_alt := $m$or public.dokument_sperrregel() = 'auch_fehlend')$m$;
      v_neu := $m$or public.dokument_sperrregel() = 'auch_fehlend'
        /* 20261111429900 « sperrt auch wenn fehlt », si plan.sperre_serveur et plansperre.je_funktion = 'ein' */
        or exists (select 1 from unnest(public.plansperre_streng_codes(t.id)) sc
                     join unnest(coalesce((select m.funktionen from public.mitarbeiter m where m.id = p_ma), '{}')) sf
                       on public.funktions_code(sf) = sc))$m$;
      v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
      if v_n <> 1 then
        raise exception '20261111429900 : motif de ma_voraussetzung_offen trouvé % fois (attendu 1)', v_n;
      end if;
      execute replace(v_def, v_alt, v_neu);
    end if;
  end if;

  -- ma_gesperrte_funktionen : sans exemplaire et hors auch_fehlend, le type
  -- ferme les fonctions « streng » de l'homme, et elles seules.
  v_oid := to_regprocedure('public.ma_gesperrte_funktionen(uuid)');
  if v_oid is null then
    raise notice '20261111429900 : public.ma_gesperrte_funktionen(uuid) absente, rien à greffer';
  else
    v_def := pg_get_functiondef(v_oid);
    if position('/* 20261111429900' in v_def) > 0 then
      raise notice '20261111429900 : greffe de ma_gesperrte_funktionen déjà posée';
    else
      v_alt := $m$    continue when v_regel <> 'auch_fehlend' and not exists ($m$;
      v_neu := $m$    /* 20261111429900 « sperrt auch wenn fehlt » : ferme les seules fonctions streng */
    if v_regel <> 'auch_fehlend' and cardinality(public.plansperre_streng_codes(v_typ.id)) > 0
       and not exists (select 1 from public.ma_dokumente d
                        where d.mitarbeiter_id = p_ma and d.typ_id = v_typ.id and d.deleted_at is null) then
      v_gesperrt := array(
        select distinct x from unnest(v_gesperrt || array(
          select f from unnest(v_funktionen) f
          where public.funktions_code(f) = any (public.plansperre_streng_codes(v_typ.id))
        )) x);
      continue;
    end if;
    continue when v_regel <> 'auch_fehlend' and not exists ($m$;
      v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
      if v_n <> 1 then
        raise exception '20261111429900 : motif de ma_gesperrte_funktionen trouvé % fois (attendu 1)', v_n;
      end if;
      execute replace(v_def, v_alt, v_neu);
    end if;
  end if;
end
$greffe$;

-- Le verdict d'UNE ligne : la personne p_ma est-elle fermée pour cette
-- fonction (et cette Zweitfunktion) aujourd'hui ? Même verdict que planbar.
--  · rien d'ouvert (ma_voraussetzung_offen faux) → non ;
--  · ouvert sans fonction nommable (un Pflicht chez un homme sans fonction
--    inscrite) → oui ;
--  · ligne sans fonction : la porte juge toutes ses fonctions → oui ;
--  · sinon : oui si la fonction ou la Zweitfunktion de la ligne est fermée.
create or replace function public.plan_sperre_ma_gesperrt(p_ma uuid, p_funktion text, p_zweit text default null)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_g     text[];
  v_codes text[];
begin
  if p_ma is null or not public.ma_voraussetzung_offen(p_ma) then
    return false;
  end if;
  v_g := coalesce(public.ma_gesperrte_funktionen(p_ma), '{}');
  if cardinality(v_g) = 0 then
    return true;
  end if;
  v_codes := array(select public.funktions_code(x) from unnest(array[p_funktion, p_zweit]) x
                    where coalesce(public.funktions_code(x), '') <> '');
  if cardinality(v_codes) = 0 then
    return true;
  end if;
  return exists (select 1 from unnest(v_g) g where public.funktions_code(g) = any (v_codes));
end
$$;
revoke all on function public.plan_sperre_ma_gesperrt(uuid, text, text) from public, anon, authenticated;
grant execute on function public.plan_sperre_ma_gesperrt(uuid, text, text) to service_role;

-- Les lignes AJOUTÉES refusées d'une écriture de semaine (null : aucune).
-- Ne nomme personne : Kasten, jour, rang de ligne, fonction de la ligne.
create or replace function public.plan_sperre_pruefen(p_tag text, p_monday date, p_woche uuid,
                                                      p_blocks jsonb, p_schreiben int[])
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
  v_i     int;
  v_d     int;
  v_pi    int;
  v_blk   jsonb;
  v_pz    jsonb;
  v_sid   text;
  v_sch   uuid;
  v_ma    uuid;
  v_aus   jsonb := '[]'::jsonb;
begin
  foreach v_i in array coalesce(p_schreiben, '{}') loop
    v_blk := p_blocks -> v_i;
    continue when v_blk is null or jsonb_typeof(v_blk) <> 'object';
    for v_d in 0..(jsonb_array_length(public.als_array(v_blk -> 'd')) - 1) loop
      continue when p_monday + v_d < v_heute;
      v_sid := nullif(btrim(coalesce((v_blk -> 'd') -> v_d ->> 13, '')), '');
      v_sch := null;
      if v_sid is not null then
        select s.id into v_sch from public.schichten s where s.woche_id = p_woche and s.sid = v_sid limit 1;
      end if;
      if v_sch is null then
        select s.id into v_sch from public.schichten s
         where s.source_key = 'plan:' || p_tag || ':b' || v_i || ':t' || v_d;
      end if;
      for v_pi in 0..(jsonb_array_length(public.als_array(v_blk -> 'p')) - 1) loop
        v_pz := ((v_blk -> 'p') -> v_pi) -> v_d;
        continue when v_pz is null or jsonb_typeof(v_pz) <> 'array';
        v_ma := case when nullif(btrim(coalesce(v_pz ->> 2, '')), '') is not null
                     then public.plan_zeile_ma_aufloesen(v_pz ->> 5, v_pz ->> 2)
                     else public.plan_zeile_ma_aufloesen(v_pz ->> 4, v_pz ->> 1) end;
        continue when v_ma is null;
        -- déjà sur cette Schicht, même fonction, même Zweitfunktion : inchangée
        continue when v_sch is not null and exists (
          select 1 from public.schicht_zeilen z
           where z.schicht_id = v_sch
             and v_ma in (z.gemeldet_mitarbeiter_id, z.abgerechnet_mitarbeiter_id)
             and coalesce(public.funktions_code(z.funktion), '') = coalesce(public.funktions_code(v_pz ->> 0), '')
             and coalesce(public.funktions_code(z.zweitfunktion), '') = coalesce(public.funktions_code(v_pz ->> 6), ''));
        if public.plan_sperre_ma_gesperrt(v_ma, v_pz ->> 0, v_pz ->> 6) then
          v_aus := v_aus || jsonb_build_object('kasten', v_i, 'tag', v_d, 'zeile', v_pi,
                     'funktion', nullif(btrim(coalesce(v_pz ->> 0, '')), ''));
        end if;
      end loop;
    end loop;
  end loop;
  if jsonb_array_length(v_aus) = 0 then
    return null;
  end if;
  return jsonb_build_object(
    'zeilen', v_aus,
    'kaesten', (select jsonb_agg(distinct (x ->> 'kasten')::int) from jsonb_array_elements(v_aus) x),
    'meldung', 'Mitarbeiter nicht planbar (Plansperre: Nachweis fehlt oder abgelaufen)'
               || coalesce(' — nicht planbar als ' || (v_aus -> 0 ->> 'funktion'), '')
               || '. Die Woche wurde nicht übernommen.');
end
$$;
revoke all on function public.plan_sperre_pruefen(text, date, uuid, jsonb, int[]) from public, anon, authenticated;
grant execute on function public.plan_sperre_pruefen(text, date, uuid, jsonb, int[]) to service_role;

-- ② GREFFE du noyau : avant la première écriture d'un Kasten
do $greffe$
declare
  v_oid oid := to_regprocedure('public.plan_woche_schreiben_kern(text,jsonb,jsonb)');
  v_def text;
  v_n   int;
  v_alt constant text := E'  -- Les Kästen à écrire.\n';
  v_neu constant text := $m$  /* 20261111429900 plan.sperre_serveur : une personne gesperrt AJOUTÉE refuse toute l'écriture */
  if public.plan_sperre_serveur_ein() then
    v_lese := public.plan_sperre_pruefen(v_tag, v_monday, v_woche, v_blocks, v_schreiben);
    if v_lese is not null then
      perform set_config('josan.intern', '', true);
      v_lese := v_lese || jsonb_build_object('lese', public.plan_woche_lesen(v_tag));
      return jsonb_build_object('ok', false, 'code', 'nicht_planbar', 'meldung', v_lese ->> 'meldung',
        'kaesten', v_lese -> 'kaesten', 'zeilen', v_lese -> 'zeilen',
        'woche', v_lese -> 'lese' -> 'woche', 'gelesen', v_lese -> 'lese' -> 'gelesen');
    end if;
  end if;
  -- Les Kästen à écrire.
$m$;
begin
  if v_oid is null then
    raise notice '20261111429900 : public.plan_woche_schreiben_kern absente, rien à greffer';
    return;
  end if;
  v_def := pg_get_functiondef(v_oid);
  if position('/* 20261111429900' in v_def) > 0 then
    raise notice '20261111429900 : greffe de plan_woche_schreiben_kern déjà posée';
    return;
  end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n <> 1 then
    raise exception '20261111429900 : motif de plan_woche_schreiben_kern trouvé % fois (attendu 1)', v_n;
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$greffe$;

comment on function public.plan_sperre_serveur_ein() is
  '20261111429900 : read_from["plan.sperre_serveur"] = ''ein'' — plan_woche_schreiben refuse l''ajout d''une personne gesperrt (code nicht_planbar) et le verdict planbar lit « sperrt auch wenn fehlt ». Fiche docs/schalter/plan-sperre-serveur.md.';
