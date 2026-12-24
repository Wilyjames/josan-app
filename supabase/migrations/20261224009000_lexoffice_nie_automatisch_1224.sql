-- =============================================================================
-- 20261224009000 · NICHTS GEHT VON SELBST AN LEXOFFICE (Z4, 24.12.2026 ; ordre du Chef : « Lexoffice jamais automatique »).
-- =============================================================================
-- Depuis fix:autonomie_ohne_deckel_1221 (20261221950000, clé allumée), les quatre fonctions de 20261214160200 (« nie
-- automatisch ») n'étaient plus appelées : le seul verrou était la clé autopilot:geld_1214 éteinte.
--  ① Les quatre fonctions reprennent mot pour mot le corps de 20261214160200, sans lire aucune clé d'autonomie : à tout
--     niveau, l'autopilote propose (une cloche par jour), il n'annonce rien et ne libère rien.
--  ② Un déclencheur sur kraftstoff_lexoffice_belege, la seule file qui mène chez Lexoffice : une ligne ne devient
--     « wartet » (prête à partir) que par une personne connectée, sous son propre nom. Un passage du serveur, une tâche,
--     un ancien corps rejoué : refus (42501). Les nouveaux essais d'un envoi déjà libéré (wartet ↔ fehler) continuent.
--  ③ kraftstoff_lexoffice_holen (ce que la fonction de bord envoie) ne prend que les lignes qui portent ce nom.
-- Les autres Abläufe gardent leur autonomie sans plafond : autonomie_ohne_deckel_tx, zwilling_autonomie_grenze et
-- zwilling_selbststaendigkeit_setzen ne sont pas touchées. Aucune donnée changée, aucun DELETE, aucun droit élargi.
-- Inverse : supabase/rollback/20261224009000_lexoffice_nie_automatisch_1224_inverse.sql.
-- =============================================================================

-- ① proposer seulement, à tout niveau, quelle que soit la clé -------------------------------------------------------
create or replace function public.geld_lexoffice_gewarnt_am(b public.kraftstoff_lexoffice_belege)
returns timestamptz language sql stable security definer set search_path = '' as $$
  select null::timestamptz   -- 20261214160200 : l'envoi à Lexoffice n'est jamais automatique ; une annonce ne vaut plus rien
$$;

create or replace function public.geld_lexoffice_freigabe_um(b public.kraftstoff_lexoffice_belege, p_jetzt timestamptz default now())
returns timestamptz language sql stable security definer set search_path = '' as $$
  select null::timestamptz   -- 20261214160200 : aucune heure de Freigabe automatique
$$;

create or replace function public.geld_lexoffice_auto_freigeben(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_tag date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_n int := 0;
  v_hinweis int := 0;
begin
  if not public.geld_autopilot_an() then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if not public.kraftstoff_lexoffice_an() then
    return jsonb_build_object('lauf', 'lexoffice_aus');
  end if;
  -- à TOUT niveau (20261214160200) : proposer seulement — une cloche par jour, rien ne part, aucune annonce posée
  v_n := (select count(*)::int from public.kraftstoff_lexoffice_belege b
           where b.status = 'wartet_freigabe' and public.geld_lexoffice_auto_reif(b));
  if v_n > 0 then
    v_hinweis := public.geld_autopilot_glocke('geld_autopilot_lexoffice_bereit', 'geld-auto-lexoffice-bereit:' || v_tag::text,
                   'Tankbelege warten auf deine Freigabe an Lexoffice',
                   v_n || ' Tankbeleg(e) geprüft und bereit. Freigabe an Lexoffice im Kraftstoff-Leitstand.', p_jetzt);
  end if;
  return jsonb_build_object('lauf', 'gelaufen', 'modus', 'vorschlag', 'bereit', v_n, 'hinweis_glocken', v_hinweis, 'freigegeben', 0);
end;
$$;

create or replace function public.geld_autopilot_heute()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_ab timestamptz := ((now() at time zone 'Europe/Berlin')::date)::timestamp at time zone 'Europe/Berlin';
begin
  if not public.geld_autopilot_an() then
    return jsonb_build_object('an', false);
  end if;
  if auth.uid() is null or not (public.authorize('kraftstoff.bearbeiten') or public.authorize('sonder.vollzugriff')) then
    raise exception using errcode = '42501', message = 'Keine Berechtigung';
  end if;
  return jsonb_build_object(
    'an', true,
    'allein', false,
    'lexoffice_nie_automatisch', true,
    'frist_stunden', public.geld_lexoffice_frist_stunden(),
    'heute_automatisch', (select count(*)::int from public.geld_autopilot_verlauf v where v.automatisch and v.am >= v_ab),
    'wartet_auf_dich', (select count(*)::int from public.kraftstoff_lexoffice_belege b
                         where b.status = 'wartet_freigabe' and b.zurueckgezogen_am is null
                           and (b.pruefen_grund is not null or coalesce(b.name_abweichend, false) or coalesce(b.abgleich_treffer, false)
                                or exists (select 1 from public.geld_lexoffice_einspruch e where e.lexoffice_id = b.id and e.aufgehoben_am is null))),
    'demnaechst', (select count(*)::int from public.kraftstoff_lexoffice_belege b
                    where b.status = 'wartet_freigabe' and public.geld_lexoffice_auto_reif(b)),
    'liste', coalesce((select jsonb_agg(x.j order by x.id) from (
        select b.id,
               jsonb_build_object('beleg_id', b.beleg_id, 'teil_id', b.teil_id, 'voucher_nummer', b.voucher_nummer, 'beleg_datum', b.beleg_datum,
                 'freigabe_um', null, 'einspruch', false) j
          from public.kraftstoff_lexoffice_belege b
         where b.status = 'wartet_freigabe' and public.geld_lexoffice_auto_reif(b)
         order by b.id
         limit 50) x), '[]'::jsonb));
end;
$$;
revoke all on function public.geld_lexoffice_gewarnt_am(public.kraftstoff_lexoffice_belege) from public, anon, authenticated, service_role;
revoke all on function public.geld_lexoffice_freigabe_um(public.kraftstoff_lexoffice_belege, timestamptz) from public, anon, authenticated, service_role;
revoke all on function public.geld_lexoffice_auto_freigeben(timestamptz) from public, anon, authenticated, service_role;
revoke all on function public.geld_autopilot_heute() from public, anon, service_role;
grant execute on function public.geld_autopilot_heute() to authenticated;

-- ② la file : seul un Mensch libère -------------------------------------------------------------------------------
create or replace function public.kraftstoff_lexoffice_nur_mensch()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_ich uuid := auth.uid();
begin
  if new.status in ('wartet', 'fehler') and (tg_op = 'INSERT' or old.status not in ('wartet', 'fehler'))
     and (v_ich is null or new.freigegeben_von is distinct from v_ich) then
    raise exception using errcode = '42501', message = 'An Lexoffice geht nichts von selbst: ein Mensch muss freigeben';
  end if;
  -- der Name eines anderen Menschen wird nicht nachgetragen
  if new.freigegeben_von is not null and new.freigegeben_von is distinct from v_ich
     and (tg_op = 'INSERT' or new.freigegeben_von is distinct from old.freigegeben_von) then
    raise exception using errcode = '42501', message = 'An Lexoffice geht nichts von selbst: ein Mensch muss freigeben';
  end if;
  return new;
end;
$$;
revoke all on function public.kraftstoff_lexoffice_nur_mensch() from public, anon, authenticated, service_role;
drop trigger if exists trg_01_lexoffice_nur_mensch on public.kraftstoff_lexoffice_belege;
create trigger trg_01_lexoffice_nur_mensch before insert or update on public.kraftstoff_lexoffice_belege
  for each row execute function public.kraftstoff_lexoffice_nur_mensch();

-- ③ l'envoi ne prend que ce qu'une personne a libéré --------------------------------------------------------------
create or replace function public.kraftstoff_lexoffice_holen(p_menge int default 10, p_modus text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_n int := least(greatest(coalesce(p_menge, 10), 1), 50);
  v_echt boolean := coalesce(p_modus, 'echt') <> 'trocken';
  v jsonb;
begin
  if p_modus is not null and p_modus not in ('trocken', 'echt') then
    raise exception using errcode = '22023', message = 'p_modus: trocken oder echt';
  end if;
  if not public.kraftstoff_lexoffice_an() then
    return '[]'::jsonb;
  end if;
  update public.kraftstoff_lexoffice_belege b
     set status = 'verworfen', lease_bis = null, aktualisiert_am = now()
   where b.status in ('wartet', 'fehler') and b.zurueckgezogen_am is not null and b.lexoffice_voucher_id is null
     and (b.lease_bis is null or b.lease_bis <= now());
  -- un bail expiré après le 8e essai (fonction de bord tombée) : la ligne s'arrête, elle ne tourne pas sans fin
  update public.kraftstoff_lexoffice_belege b
     set status = 'aufgegeben', lease_bis = null, aktualisiert_am = now(),
         letzter_fehler = coalesce(b.letzter_fehler, 'lauf:abgebrochen')
   where b.status in ('wartet', 'fehler') and b.versuche >= 8 and (b.lease_bis is null or b.lease_bis <= now());
  with faellig as (
    select b.id, b.post_versucht as post_vorher from public.kraftstoff_lexoffice_belege b
     where b.status in ('wartet', 'fehler') and b.naechster_versuch <= now()
       and b.freigegeben_von is not null   -- 20261224009000 : nur was ein Mensch freigegeben hat
       and (b.lease_bis is null or b.lease_bis <= now())
       and (b.zurueckgezogen_am is null or b.lexoffice_voucher_id is not null)
       and (v_echt or b.trocken_am is null)   -- D4 : passée en trocken puis re-freigegeben, elle attend la clé
     order by b.naechster_versuch, b.id
     limit v_n
     for update skip locked),
  u as (
    update public.kraftstoff_lexoffice_belege b
       set versuche = b.versuche + 1, lease_bis = now() + interval '10 minutes', aktualisiert_am = now(),
           -- D1 : posé AVANT le POST (la réclamation précède tout appel) — persistant, jamais remis à false
           post_versucht = b.post_versucht or (v_echt and b.lexoffice_voucher_id is null),
           -- N5 : réclamée en mode RÉEL, la ligne n'attend plus la clé — « sobald scharf geschaltet » ne s'affiche plus
           trocken_am = case when v_echt then null else b.trocken_am end
      from faellig f where b.id = f.id
    returning b.*, f.post_vorher)
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', u.id, 'beleg_id', u.beleg_id, 'teil_id', u.teil_id, 'voucher_nummer', u.voucher_nummer, 'betrag', coalesce(u.betrag_manuell, u.betrag_gesendet),
           'beleg_datum', to_char(u.beleg_datum, 'YYYY-MM-DD'), 'kontakt_name', coalesce(u.bezeichnung, public.kraftstoff_lexoffice_name(u.beleg_id)),
           'lexoffice_voucher_id', u.lexoffice_voucher_id, 'datei_ids', to_jsonb(u.datei_ids),
           'hochgeladen', u.hochgeladen, 'versuche', u.versuche, 'suchen', u.post_vorher) order by u.naechster_versuch, u.id), '[]'::jsonb)
    into v from u;
  return v;
end;
$$;
revoke all on function public.kraftstoff_lexoffice_holen(int, text) from public, anon, authenticated;
grant execute on function public.kraftstoff_lexoffice_holen(int, text) to service_role;
