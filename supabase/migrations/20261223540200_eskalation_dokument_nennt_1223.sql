-- =============================================================================
-- 20261223540200 · A5 (23.12.2026) — « Eskalation: Dokument läuft ab » DIT QUI ET QUEL DOCUMENT.
-- CONSTAT : la cloche d'escalade (erinnerungen_verarbeiten) ne nommait ni la personne ni la pièce ; Verwaltung devait chercher.
-- ICI : deux déclencheurs sur notifications, pour ce seul type (eskalation_dokument_ablauf). Le texte commence par
--   « {Person} · {Nachweis} — bis TT.MM.JJJJ. », la forme de la cloche « Dokument läuft ab » (verwaltung/repository.js), puis le texte d'hier.
-- QUI : seulement un destinataire qui voit déjà cette pièce dans l'écran Nachweise : ansicht.dokumente ET le droit de la table
--   (policy ma_dokumente_select : dokumente.select ; pièce médicale : dokumente.medizinisch.select). Un type que le bureau ne
--   connaît pas comme non médical compte comme médical. Les autres gardent la cloche d'hier, au caractère près.
-- LECTURE PAR UN AUTRE COMPTE DU BUREAU (glocke_meldungen) : la cloche nommée porte la clé « dok-ablauf:<pièce>:… » ; le masque
--   médical en place (glocke_ist_stueck, glocke_med_verdeckt) s'y applique donc comme à la cloche « Dokument läuft ab ».
-- LES DEUX CLOCHES « dok-ablauf: » (celle d'hier « Dokument läuft ab » et celle-ci), relecture d'A6 : glocke_meldungen les rendait
--   avec la personne et la pièce à tout profil du bureau. Un compte sans ansicht.dokumente ET dokumente.select les lit désormais
--   sans nom ni pièce (« Ein Nachweis läuft ab. »), sauf la personne elle-même. « dok-ablauf-ma: » (sa propre cloche), lue par un
--   autre sans ces droits : pareil, et l'adresse ma:<id> vide. Même corps que 20261112431240, ces lignes en plus.
-- DEUX DÉCLENCHEURS : trg_00 note la pièce avant que signale_v2 (trg_01) ne recopie la cloche pour un autre profil, sans sa
--   référence ; trg_02 juge CHAQUE destinataire à part et retire la note.
-- Destinataires, moments, priorités : inchangés. Les cloches déjà parties ne sont pas réécrites. Aucune donnée du métier. Sans clé. REJOUABLE.
-- INVERSE (glocke_meldungen de 20261112431240 comprise) : supabase/rollback/20261223540200_eskalation_dokument_nennt_1223_inverse.sql
-- CONTRÔLE (attendu : 2) : select count(*) from pg_trigger where tgname in ('trg_00_eskalation_dok_merken', 'trg_02_eskalation_dok_nennen');
-- BANC : src/__tests__/a5-mitteilungen/eskalation-dokument-nennt-pglite.test.js
-- =============================================================================

/* Le début de la phrase pour CE destinataire, et la clé de la pièce ; aucune ligne : il ne la voit pas aujourd'hui. */
create or replace function public.eskalation_dokument_sache_1223(p_dok uuid, p_profil uuid)
returns table (satz text, schluessel text)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select concat_ws(' · ', nullif(btrim(m.name), ''), nullif(btrim(t.name), '')) || coalesce(' — bis ' || to_char(d.ablauf_am, 'DD.MM.YYYY'), '') || '.',
         'dok-ablauf:' || replace(coalesce(nullif(d.source_key, ''), d.id::text), ':', '_') || ':' || coalesce(d.ablauf_am::text, '')
    from public.ma_dokumente d
    join public.dokument_typen t on t.id = d.typ_id
    join public.mitarbeiter m on m.id = d.mitarbeiter_id
   where d.id = p_dok and d.deleted_at is null
     and public.hat_recht_fuer(p_profil, 'ansicht.dokumente')
     and public.hat_recht_fuer(p_profil, case
           when not public.dokument_ist_medizinisch(d.typ_id)
            and coalesce(nullif(t.source_key, ''), t.id::text) = any (coalesce(public.app_state_verwaltung_frei_typen(
                  (select a.value::jsonb from public.app_state a where a.key = 'state:verwaltung')), '{}'))
           then 'dokumente.select' else 'dokumente.medizinisch.select' end);
$$;
revoke all on function public.eskalation_dokument_sache_1223(uuid, uuid) from public, anon, authenticated;
grant execute on function public.eskalation_dokument_sache_1223(uuid, uuid) to service_role;
comment on function public.eskalation_dokument_sache_1223(uuid, uuid) is
  'A5 23.12.2026 : Person und Nachweis für die Glocke eskalation_dokument_ablauf, nur für ein Konto, das diesen Nachweis schon sieht.';

create or replace function public.eskalation_dok_merken_1223()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
begin
  new.daten := coalesce(new.daten, '{}'::jsonb) || jsonb_build_object('esk_dok', new.ref_id);
  return new;
end $$;
revoke all on function public.eskalation_dok_merken_1223() from public, anon, authenticated;

create or replace function public.eskalation_dok_nennen_1223()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_dok uuid := (new.daten ->> 'esk_dok')::uuid;
  v_satz text;
  v_schl text;
begin
  new.daten := nullif(new.daten - 'esk_dok', '{}'::jsonb);
  begin   -- une cloche ne tombe jamais à cause de son texte : au pire, celui d'hier
    select s.satz, s.schluessel into v_satz, v_schl from public.eskalation_dokument_sache_1223(v_dok, new.empfaenger_id) s;
  exception when others then v_satz := null;
  end;
  if v_satz is null then return new; end if;
  new.text := concat_ws(' ', v_satz, new.text);
  new.quelle_id := left(v_schl || ':esk-' || coalesce(new.quelle_id, new.id::text), 200);
  -- benachrichtige_profil compare le texte d'hier : la même cloche, encore non lue, ne sonne pas deux fois
  if new.ref_id is not null and exists (select 1 from public.notifications x
       where x.empfaenger_id = new.empfaenger_id and x.typ = new.typ and x.ref_id = new.ref_id and x.titel is not distinct from new.titel
         and x.text = new.text and x.gelesen_am is null and x.zurueckgezogen_am is null) then
    return null;
  end if;
  return new;
end $$;
revoke all on function public.eskalation_dok_nennen_1223() from public, anon, authenticated;

drop trigger if exists trg_00_eskalation_dok_merken on public.notifications;
create trigger trg_00_eskalation_dok_merken before insert on public.notifications
  for each row when (new.typ = 'eskalation_dokument_ablauf' and new.ref_tabelle = 'ma_dokumente' and new.ref_id is not null)
  execute function public.eskalation_dok_merken_1223();
drop trigger if exists trg_02_eskalation_dok_nennen on public.notifications;
create trigger trg_02_eskalation_dok_nennen before insert on public.notifications
  for each row when (new.typ = 'eskalation_dokument_ablauf' and new.daten ? 'esk_dok')
  execute function public.eskalation_dok_nennen_1223();

/* Le corps de 20261112431240, avec v_dok_ohne, v_ma et « o.ohne ». */
CREATE OR REPLACE FUNCTION public.glocke_meldungen(p_typen text[] DEFAULT NULL::text[])
 RETURNS TABLE(id uuid, quelle_id text, an text, typ text, prioritaet text, titel text, text text, ziel jsonb, deadline timestamp with time zone, daten jsonb, created_at timestamp with time zone)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  -- SERVEUR-RAPIDE 110700 : les mêmes portes et les mêmes filtres ; les droits une fois par lecture.
  v_buero boolean;   -- m6 (140200) : seul un profil de bureau (Dispo) lit le Melder
  v_uid   uuid := auth.uid();
  v_alle  boolean;   -- G39 : le bureau lit toutes les cloches
  v_ids   text[];    -- G39 : les ids de la session hors bureau
  v_adr   text[];    -- S-KOMM-07 : les adresses entières de la session hors bureau
  v_ks_ohne boolean := false;   -- lot cloche (M2, 12.11.2026) : bureau SANS la vue des montants, interrupteur EIN
  v_dok_ohne boolean;   -- A5 (540200) : cette session n'a pas l'écran Nachweise (ansicht.dokumente ET dokumente.select)
  v_ma       uuid;      -- A5 (540200) : la personne de cette session, ses propres pièces restent nommées
begin
  if v_uid is null then
    raise exception 'Nicht angemeldet' using errcode = '28000';
  end if;
  if cardinality(p_typen) > 500 then
    raise exception 'glocke_meldungen : höchstens 500 Typen je Aufruf (%)', cardinality(p_typen) using errcode = '22023';
  end if;
  -- G39 : hors bureau, la cloche ne dépend plus de la copie KV (porte E16) : la session lit SES cloches.
  if not (public.app_state_lesbar('state:notifv2') or not (select public.glocke_buero())) then
    return;
  end if;
  select coalesce(p.role <> 'mitarbeiter', false) into v_buero
    from public.profiles p where p.id = v_uid and p.aktiv;
  v_buero := coalesce(v_buero, false);
  v_alle := coalesce(public.glocke_buero(), false);
  if not v_alle then v_ids := coalesce(public.glocke_meine_ids(), '{}'::text[]); end if;
  -- lot cloche (M2, 12.11.2026) : sous read_from["glocke:kraftstoff_geld_buero"] = "ein", un profil de bureau
  -- qui n'a NI kraftstoff.select NI la vue des montants du client (postfachBetraegeSichtbar : master, chefin,
  -- statistiker, lohn, kraftstoff, fuhrpark) ne reçoit plus les cloches Kraftstoff des autres. AUS : false.
  if v_alle then
    v_ks_ohne := coalesce((select c.value ->> 'glocke:kraftstoff_geld_buero' = 'ein'
                             from public.app_config c where c.key = 'read_from'), false)
                 and not coalesce(public.authorize('kraftstoff.select'), false)
                 and coalesce(public.app_state_drole(), '') not in ('master', 'chefin', 'statistiker', 'lohn', 'kraftstoff', 'fuhrpark');
  end if;
  if not v_alle then
    v_adr := array['ma:*', 'konto:' || v_uid::text]
             || coalesce(array(select 'ma:' || x from unnest(v_ids) x where x is not null), '{}'::text[]);
  end if;
  v_dok_ohne := not (coalesce(public.authorize('ansicht.dokumente'), false) and coalesce(public.authorize('dokumente.select'), false));
  if v_dok_ohne then v_ma := public.eigene_mitarbeiter_id(); if v_alle then v_ids := coalesce(public.glocke_meine_ids(), '{}'::text[]); end if; end if;
  return query
    with k as materialized (
      select n.id, n.quelle_id, n.an, n.typ, n.prioritaet, n.titel, n.text, n.ziel, n.deadline, n.daten, n.created_at, n.empfaenger_id,
             public.glocke_ist_stueck(n.typ, n.quelle_id) as stueck
        from public.notifications n
       where n.quelle_id is not null
         and n.zurueckgezogen_am is null
         and n.typ <> 'push_probe'
         and (p_typen is null or n.typ = any (p_typen))
         -- G39 (Wilfrid 09.11.2026) : hors bureau, seulement les cloches à elle — la condition de
         -- glocke_ist_meine(n.an, n.empfaenger_id, ids), mot pour mot, sans un appel par ligne
         -- S-KOMM-07 : la même condition, écrite en adresses ENTIÈRES (v_adr) pour que
         -- notifications_an_idx la serve (substr(n.an, 4) l'en empêchait)
         and (v_alle or (
                (n.empfaenger_id is not null and n.empfaenger_id = v_uid)
             or n.an = any (v_adr)))
         -- lot cloche : la cloche Kraftstoff d'un autre (ses euros) ne part plus vers ce bureau ; la sienne reste
         and not (v_ks_ohne
                  and (n.typ ~ '^(kraftstoff|tankbeleg)_' or n.quelle_id like 'ks-%')
                  and n.empfaenger_id is distinct from v_uid)
    ), v as materialized (
      -- ⑩ (120500, droits-fuites B2) : glocke_med_verdeckt ne dépend que de (quelle_id, an) —
      -- une fois par couple distinct des avis de pièce, plus une fois par ligne
      select s.quelle_id, s.an, public.glocke_med_verdeckt(s.quelle_id, s.an) as verdeckt
        from (select distinct k.quelle_id, k.an from k where k.stueck) s
    )
    select distinct on (k.quelle_id)
           k.id, k.quelle_id, case when o.ohne and k.quelle_id like 'dok-ablauf-ma:%' then null else k.an end, k.typ, k.prioritaet::text, k.titel,
           -- A5 (540200) : sans l'écran Nachweise, la cloche « dok-ablauf: » reste, sans la personne ni la pièce ; « dok-ablauf-ma: »
           -- (la cloche de la personne elle-même, lue par un autre) reste aussi, sans la pièce ni l'adresse ma:<id>
           case when not o.ohne then k.text
                when k.titel ~* 'abgelaufen' then 'Ein Nachweis ist abgelaufen.' else 'Ein Nachweis läuft ab.' end,
           k.ziel, k.deadline,
           case when o.ohne then nullif((case when v_buero then k.daten else k.daten - 'anrufen' - 'anrufen_ma' end) - 'textTeile', '{}'::jsonb)
                when v_buero then k.daten
                else nullif(k.daten - 'anrufen' - 'anrufen_ma', '{}'::jsonb) end,
           k.created_at
      from k
      cross join lateral (select v_dok_ohne
             and (k.quelle_id like 'dok-ablauf:%' or k.quelle_id like 'dok-ablauf-ma:%')
             and not (k.quelle_id like 'dok-ablauf-ma:%' and coalesce(public.glocke_ist_meine(k.an, k.empfaenger_id, v_ids), false))
             and not exists (select 1 from public.ma_dokumente d
                              where v_ma is not null and d.mitarbeiter_id = v_ma
                                and replace(coalesce(nullif(d.source_key, ''), d.id::text), ':', '_') = split_part(k.quelle_id, ':', 2)) as ohne) o
      left join v on k.stueck and v.quelle_id = k.quelle_id and v.an is not distinct from k.an
     -- ⑩ : la cloche d'une pièce aux profils médicaux, à la porteuse, et pour une pièce connue non médicale — sinon masquée
     where not (k.stueck and v.verdeckt)
     order by k.quelle_id, k.created_at desc, k.id;
end;
$function$;
