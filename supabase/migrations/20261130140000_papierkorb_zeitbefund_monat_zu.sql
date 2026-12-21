-- =============================================================================
-- L8 · NUIT 30.11.2026 · C52-KORB — LE PAPIERKORB NE REND PAS UN ZEITBEFUND DANS UN MOIS DE PAIE CLOS.
-- =============================================================================
-- MESURÉ (prod, lecture seule, 30.11) : la corbeille tient des entrées de state:zeitbefunde (domaene
--  « zeitbefunde », Stufe 2, 20261030300000). Leur restauration (papierkorb_wiederherstellen →
--  _innen (t21) → _innen_vor_t21 (340000) → _listen (300000)) remet l'entrée À L'OCTET dans
--  state:zeitbefunde, sans regarder le mois : aucune garde de mois clos ne juge state:zeitbefunde
--  au serveur (les gardes existantes : plan (papierkorb_plan_monat_zu), state:antraege (trg_19z,
--  lohn:monat_zu_antraege_1118), state:nachweis / azk / buero (lohn.monat_geschlossen_serveur),
--  state:sonstige_antraege (Vorschuss)). Or le Zeitbefund nourrit la paie (lohn/nachweis.js) : un
--  Zeitbefund du 15.09 rendu après la clôture de septembre change la base d'un mois déjà payé,
--  sans « Korrektur nach Abschluss » ni motif (la porte de l'écran, zeitbefund/repository.js
--  #abschlussKontext, exige rôle + Grund) — la corbeille contournait la règle du mois clos.
--  La restauration d'une entrée « plan » refuse déjà un mois clos (grund monat_geschlossen).
--
-- WAS (interrupteur NEUF read_from["papierkorb:zeitbefund_monat_zu_1130"] = "an" ; absent / autre = AUS
--  = la fonction d'hier au caractère près — la garde rend false avant toute lecture) :
--  ① public.papierkorb_zeitbefund_monat_zu(p_id uuid) : vrai si l'entrée p_id est un Zeitbefund
--    (domaene 'zeitbefunde') NON restauré, dont le jour (daten->>'tag', sinon l'id « t:AAAA-MM-JJ|… »)
--    tombe dans un mois clos selon LA source du mois clos de la paie, public.lohnmonat_geschlossen
--    (state:monatsabschluss d'abord, puis monatsabschluesse kanal baustelle ; demo: jugé par demo:).
--    Jour illisible → false (l'absence de date n'est pas une preuve, comme abschlussKontext).
--    SECURITY DEFINER, search_path public, pg_temp, EXECUTE à PERSONNE (seule la porte l'appelle).
--  ② public.papierkorb_wiederherstellen(p_id) : le corps de PROD (20261030340000, md5 e32af206…) à
--    l'identique, plus UNE garde en tête : sous AN, mois clos → { ok:false, grund:
--    'monat_geschlossen_zeitbefund' } et RIEN n'est écrit. Chemin prévu : rouvrir le mois (Abschluss),
--    restaurer, refermer — comme pour le plan. Droits re-émis à l'identique.
-- CE QU'ELLE NE FAIT PAS : aucun calcul de paie, aucune donnée lue hors du jour de l'entrée, aucun
--  autre domaine de la corbeille ne change (ln, plan, antraege, dokumente… : même chemin qu'hier).
--  Aucun DELETE. Rejouable (create or replace).
-- ROLLBACK : supabase/rollback/20261130140000_papierkorb_zeitbefund_monat_zu_inverse.sql
-- BANC : src/__tests__/l8-1130/c52-papierkorb-zeitbefund-monat-zu-pglite.test.js
-- =============================================================================

create or replace function public.papierkorb_zeitbefund_monat_zu_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'papierkorb:zeitbefund_monat_zu_1130' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.papierkorb_zeitbefund_monat_zu_an() from public, anon, authenticated;
grant execute on function public.papierkorb_zeitbefund_monat_zu_an() to service_role;
comment on function public.papierkorb_zeitbefund_monat_zu_an() is
  'L8 20261130140000 : interrupteur read_from["papierkorb:zeitbefund_monat_zu_1130"] = "an" (AUS par défaut) de la garde de mois clos sur la restauration d''un Zeitbefund.';

create or replace function public.papierkorb_zeitbefund_monat_zu(p_id uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  p     public.papierkorb%rowtype;
  v_tag text;
begin
  if not public.papierkorb_zeitbefund_monat_zu_an() then return false; end if;
  select * into p from public.papierkorb where id = p_id;
  if not found or p.domaene <> 'zeitbefunde' or p.wiederhergestellt_am is not null then return false; end if;
  v_tag := coalesce(nullif(substring(coalesce(p.daten ->> 'tag', '') from '^(\d{4}-\d{2})-\d{2}'), ''),
                    substring(coalesce(p.eintrag_id, '') from '^t:(\d{4}-\d{2})-\d{2}\|'));
  if v_tag is null then return false; end if;
  return coalesce(public.lohnmonat_geschlossen(v_tag, case when p.schluessel like 'demo:%' then 'demo:' else '' end), false);
end $$;
revoke all on function public.papierkorb_zeitbefund_monat_zu(uuid) from public, anon, authenticated;
grant execute on function public.papierkorb_zeitbefund_monat_zu(uuid) to service_role;
comment on function public.papierkorb_zeitbefund_monat_zu(uuid) is
  'L8 20261130140000 : vrai si l''entrée de corbeille est un Zeitbefund non restauré d''un mois de paie clos (lohnmonat_geschlossen), sous l''interrupteur papierkorb:zeitbefund_monat_zu_1130.';

-- ② LA PORTE : corps de prod (20261030340000) + la garde ①.
create or replace function public.papierkorb_wiederherstellen(p_id uuid)
returns jsonb
language plpgsql volatile
security definer set search_path = public, pg_temp
as $$
declare
  v_r     jsonb;
  p       public.papierkorb%rowtype;
  v_name  text;
  v_rolle text;
  v_text  text;
begin
  -- L8 (30.11) · C52 : un Zeitbefund ne revient pas dans un mois de paie CLOS (sous l'interrupteur).
  if public.papierkorb_zeitbefund_monat_zu(p_id) then
    return jsonb_build_object('ok', false, 'grund', 'monat_geschlossen_zeitbefund');
  end if;
  v_r := public.papierkorb_wiederherstellen_innen(p_id);
  if not coalesce((v_r ->> 'ok')::boolean, false) then return v_r; end if;
  select * into p from public.papierkorb where id = p_id;
  select coalesce(nullif(btrim(m.name), ''), nullif(btrim(pr.name), ''), pr.email) into v_name
    from public.profiles pr left join public.mitarbeiter m on m.id = pr.mitarbeiter_uuid
   where pr.id = auth.uid();
  v_rolle := case when coalesce(current_setting('request.jwt.claims', true), '') = '' then 'service'
                  else array_to_string(public.aktuelle_rollen(), ',') end;
  v_text := 'wiederhergestellt von ' || coalesce(v_name, v_rolle, 'System') || ' am '
            || to_char(now() at time zone 'Europe/Berlin', 'DD.MM.YYYY HH24:MI')
            || coalesce(', Grund: ' || nullif(btrim(p.grund), ''), '');
  insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, tabelle, ref_id, ref_text,
                                nachher, grund, payload, demo)
  values (now(), 'papierkorb.wiederhergestellt',
          case p.domaene when 'plan' then 'plan' when 'ln' then 'ln'
                         when 'antraege' then 'antraege' when 'sonstige_antraege' then 'antraege'
                         else 'verwaltung' end,
          'papierkorb_wiederhergestellt', auth.uid(), v_name, v_rolle, 'papierkorb', p.id,
          p.schluessel || ' · ' || coalesce(v_r ->> 'id', p.eintrag_id, ''),
          v_text, p.grund,
          jsonb_strip_nulls(jsonb_build_object('papierkorb_id', p.id, 'domaene', p.domaene, 'teil', p.teil,
            'schluessel', p.schluessel, 'eintrag_id', p.eintrag_id, 'version', v_r -> 'version',
            'entfernt_am', p.entfernt_am, 'umgeschluesselt', v_r -> 'umgeschluesselt')),
          p.schluessel like 'demo:%');
  return v_r;
end $$;
revoke all on function public.papierkorb_wiederherstellen(uuid) from public, anon;
grant execute on function public.papierkorb_wiederherstellen(uuid) to authenticated, service_role;
