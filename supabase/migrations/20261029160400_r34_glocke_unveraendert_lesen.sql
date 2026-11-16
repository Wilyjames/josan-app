-- =============================================================================
-- 20261029160400 · R3.4 PERF P2 — L'OUVERTURE NE SONNE PAS.
--
-- MESURÉ (Deploy-Agent, Production 3.3, Rundgang 16 rôles, lecture seule,
-- écritures bloquées) : 422 `glocke_senden` au seul OUVERTURE des vues. Les
-- sentinelles (Fuhrpark, Kraftstoff, Abwesenheit, Ablauf…) émettent à chaque
-- démarrage ce qu'elles ont à dire ; le client ne retient ce qu'il a déjà
-- envoyé QUE pour la session (notifications/repository.js, WP1b) ; le serveur
-- absorbe la réémission identique (« réémettre à l'identique n'est pas
-- émettre ») — mais c'est un appel d'ÉCRITURE à chaque ouverture, et, quand il
-- échoue, un rejeu.
--
-- CE QUI CHANGE. glocke_unveraendert_lesen(p_liste) : la MÊME liste que
-- glocke_senden, sans rien écrire. Pour chaque avis À CLEF (`id`), la même
-- normalisation que glocke_senden (20261027030300), les mêmes destinataires
-- (glocke_empfaenger), la même déviation « ma:<ref> sans compte →
-- dispo:verwaltung », et la même règle de changement que son
-- `on conflict … where … is distinct from … or zurueckgezogen_am is not null` :
--   · `unveraendert` : chaque destinataire porte déjà une ligne non retirée de
--     cette clef, identique sur (typ, prioritaet, titel, text, ziel, daten,
--     deadline) — glocke_senden n'écrirait RIEN ;
--   · `ohne_empfaenger` : personne, même après déviation — glocke_senden
--     n'écrirait rien non plus (le client décide s'il émet quand même, pour
--     sa copie au magasin).
-- Un avis sans clef, ou que glocke_senden refuserait (« ma:* » hors
-- Disposition), n'est dans aucune liste : il part comme avant.
--
-- DROITS. Aucun de plus : les mêmes conditions d'entrée que glocke_senden
-- (connecté, profil actif). SECURITY DEFINER comme glocke_senden : la ligne
-- d'un AUTRE destinataire ne se lit pas sous sa RLS. Le retour ne livre que
-- les clefs que l'appelant a lui-même envoyées, jamais une ligne ni un nom.
-- STABLE, nommée « _lesen » : une lecture.
-- Rejouable : create or replace ; revoke/grant idempotents.
-- ROLLBACK : drop function if exists public.glocke_unveraendert_lesen(jsonb);
-- =============================================================================

create or replace function public.glocke_unveraendert_lesen(p_liste jsonb)
returns jsonb
language plpgsql
stable
security definer set search_path = public, pg_temp
as $$
declare
  v_uid       uuid := auth.uid();
  v_rolle     text;
  v_n         jsonb;
  v_an        text;
  v_quelle    text;
  v_prio      text;
  v_titel     text;
  v_typ       text;
  v_text      text;
  v_ziel      jsonb;
  v_daten     jsonb;
  v_deadline  timestamptz;
  v_emp       uuid;
  v_emp_n     int;
  v_gleich    boolean;
  v_umleitung boolean;
  v_wer       text;
  v_unver     text[] := '{}';
  v_ohne      text[] := '{}';
begin
  if v_uid is null then
    raise exception 'Nicht angemeldet' using errcode = '28000';
  end if;
  if p_liste is null or jsonb_typeof(p_liste) <> 'array' then
    raise exception 'Liste fehlt' using errcode = '22023';
  end if;
  if jsonb_array_length(p_liste) > 500 then
    raise exception 'glocke_unveraendert_lesen : trop d''avis (%)', jsonb_array_length(p_liste) using errcode = '22023';
  end if;
  select role into v_rolle from public.profiles where id = v_uid and aktiv;
  if v_rolle is null then
    raise exception 'Kein aktives Profil' using errcode = '42501';
  end if;

  for v_n in select value from jsonb_array_elements(p_liste) loop
    if jsonb_typeof(v_n) <> 'object' then continue; end if;
    v_an := btrim(coalesce(v_n ->> 'an', ''));
    if v_an = '' then continue; end if;
    if v_an = 'ma:*' and v_rolle <> 'disposition' then continue; end if;   -- glocke_senden refuserait
    v_quelle := nullif(left(btrim(coalesce(v_n ->> 'id', '')), 160), '');
    if v_quelle is null then continue; end if;                               -- sans clef : part comme avant
    -- la normalisation de glocke_senden (20261027030300), mot pour mot
    v_prio := case lower(btrim(coalesce(v_n ->> 'prioritaet', '')))
                when 'kritisch' then 'kritisch'
                when 'wichtig' then 'wichtig'
                when 'hoch' then 'wichtig'
                else 'info' end;
    v_titel := left(coalesce(nullif(btrim(coalesce(v_n ->> 'titel', '')), ''), 'Benachrichtigung'), 200);
    v_typ   := left(coalesce(nullif(btrim(coalesce(v_n ->> 'typ', '')), ''), 'nachricht'), 60);
    v_text  := nullif(left(coalesce(v_n ->> 'text', ''), 2000), '');
    v_ziel  := case when jsonb_typeof(v_n -> 'ziel') = 'object' then v_n -> 'ziel' end;
    begin
      v_deadline := nullif(v_n ->> 'deadline', '')::timestamptz;
    exception when others then v_deadline := null;
    end;
    v_daten := v_n - 'id' - 'an' - 'typ' - 'prioritaet' - 'titel' - 'text' - 'ziel' - 'deadline'
                   - 'created_at' - 'gelesen_am' - 'bestaetigt_am' - 'abgelehnt_am' - 'ablehnung_grund';
    if v_daten = '{}'::jsonb then v_daten := null; end if;

    v_emp_n := 0;
    v_gleich := true;
    v_umleitung := false;
    <<zustellung>>
    loop
      for v_emp in select public.glocke_empfaenger(v_an) loop
        v_emp_n := v_emp_n + 1;
        if v_gleich then
          perform 1 from public.notifications n
           where n.empfaenger_id = v_emp
             and n.quelle_id = v_quelle
             and n.zurueckgezogen_am is null
             and (n.typ, n.prioritaet, n.titel, n.text, n.ziel, n.daten, n.deadline)
                 is not distinct from
                 (v_typ, v_prio::public.notification_prioritaet, v_titel, v_text, v_ziel, v_daten, v_deadline);
          if not found then v_gleich := false; end if;
        end if;
      end loop;
      exit zustellung when v_emp_n > 0 or v_umleitung
        or v_an not like 'ma:%' or v_an = 'ma:*' or v_typ = 'dokument_ablauf';
      -- la déviation de glocke_senden (W2, 20261027030300), mot pour mot
      v_umleitung := true;
      select m.name into v_wer from public.mitarbeiter m
       where m.id = public.ma_von_source(substr(v_an, 4)) and m.deleted_at is null;
      v_daten := coalesce(v_daten, '{}'::jsonb) || jsonb_build_object('umgeleitet_von', v_an, 'ohne_konto', true);
      v_text := left(coalesce(nullif(v_wer, ''), substr(v_an, 4)) || ' · ohne App-Konto — ' || coalesce(v_text, v_titel), 2000);
      v_ziel := jsonb_build_object('view', 'dokumente');
      v_an := 'dispo:verwaltung';
    end loop zustellung;

    if v_emp_n = 0 then
      v_ohne := v_ohne || v_quelle;
    elsif v_gleich then
      v_unver := v_unver || v_quelle;
    end if;
  end loop;

  return jsonb_build_object('unveraendert', to_jsonb(v_unver), 'ohne_empfaenger', to_jsonb(v_ohne));
end $$;

revoke all on function public.glocke_unveraendert_lesen(jsonb) from public, anon;
grant execute on function public.glocke_unveraendert_lesen(jsonb) to authenticated, service_role;
comment on function public.glocke_unveraendert_lesen(jsonb) is
  'R3.4 perf : Trockenlauf von glocke_senden ohne Schreiben — welche Schluessel bei allen Empfaengern schon identisch liegen (unveraendert) und welche niemanden erreichen (ohne_empfaenger).';
