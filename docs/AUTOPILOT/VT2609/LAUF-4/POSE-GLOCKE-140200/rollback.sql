-- =============================================================================
--  RETOUR ARRIÈRE de 20261106140200 (anrufen-glocke). À NE JOUER QU'APRÈS le
--  retrait du client anrufen-glocke (sinon un MA peut forger anrufen_ma et le
--  client le croit). Les trois définitions d'AVANT, recopiées mot pour mot :
--   · glocke_senden      ← 20261031123600, lignes 93-328
--   · glocke_uebernehmen ← 20261010120000, lignes 43-159
--   · glocke_meldungen   ← 20261026230400, lignes 28-58
--  ⚠ Si droits-fuites (20261106120500) est posé, glocke_meldungen se reprend
--    de 20261106120500 (⑩, masque médical), PAS de 20261026230400 : voir KIT.md §6.
--  Banc : src/__tests__/anrufen/glocke-pose-kit-pglite.test.js (empreintes d'avant rendues).
-- =============================================================================
begin;

create or replace function public.glocke_senden(p_liste jsonb)
returns jsonb
language plpgsql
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
  v_typ       text;    -- BLANC-O4-NOTIF-02 : hisses hors de l INSERT,
  v_text      text;    -- parce que l idempotence de sens les relit
  v_ziel      jsonb;
  v_daten     jsonb;
  v_deadline  timestamptz;
  v_emp       uuid;
  v_id        uuid;
  v_geschr    int := 0;
  v_zeilen    int := 0;
  -- ABW-PUSH-ZUSTELLUNG-01
  v_emp_n     int;            -- destinataires trouves pour CET avis
  v_vor       int;            -- lignes ecrites avant CET avis
  v_unver     int := 0;       -- avis reemis a l identique : ni ecrits, ni refuses
  v_ohne      text[] := '{}'; -- LES AVIS QUI N ONT TROUVE PERSONNE, nommes
  -- W2 27.10.2026 : « ma:<ref> » sans compte → dispo:verwaltung
  v_umleitung boolean;
  v_umgeleitet text[] := '{}';
  v_wer       text;
  v_an_orig   text;    -- l'adresse de l'émetteur, pour nommer un refus
  -- QCM 30.10.2026 · E1
  v_eigene    text[];         -- ① die eigenen Kanäle des Kontos
  v_ist_ma    boolean;        -- ① ein Salarié schickt, kein Büro-Profil
  v_besitzer  uuid;           -- ② wem die Zeile mit dieser quelle_id gehört
  v_fremd     boolean;        -- ② diese Glocke gehört einem anderen Absender
  v_fremde    text[] := '{}'; -- ② die Kennungen, die stehen geblieben sind
begin
  if v_uid is null then
    raise exception 'Nicht angemeldet' using errcode = '28000';
  end if;
  if p_liste is null or jsonb_typeof(p_liste) <> 'array' then
    raise exception 'Liste fehlt' using errcode = '22023';
  end if;
  select role into v_rolle from public.profiles where id = v_uid and aktiv;
  if v_rolle is null then
    raise exception 'Kein aktives Profil' using errcode = '42501';
  end if;
  v_ist_ma := v_rolle = 'mitarbeiter';
  if v_ist_ma then
    v_eigene := public.glocke_profile_des_kontos(v_uid);
  end if;
  perform set_config('josan.intern', 'on', true);

  for v_n in select value from jsonb_array_elements(p_liste) loop
    if jsonb_typeof(v_n) <> 'object' then continue; end if;
    v_an := btrim(coalesce(v_n ->> 'an', ''));
    if v_an = '' then continue; end if;
    v_an_orig := v_an;
    -- la diffusion à TOUS les salariés reste à la Disposition (même règle que notify)
    if v_an = 'ma:*' and v_rolle <> 'disposition' then
      raise exception 'Keine Berechtigung' using errcode = '42501';
    end if;
    v_typ   := left(coalesce(nullif(btrim(coalesce(v_n ->> 'typ', '')), ''), 'nachricht'), 60);
    -- QCM 30.10.2026 · E1 ① — gemessen umgesetzt (siehe Kopf). VERBOTEN ist,
    -- was der Entscheid als Gefahr nennt und was zählbar ist: die Kontoform,
    -- eine unbekannte Adressform, und eine SELBST VERFASSTE Glocke an einen
    -- fremden Mann. Der Rundruf `ma:*` ist einem Salarié schon oben verwehrt.
    -- ERLAUBT bleibt, was die APP aus einem Sachverhalt adressiert — der
    -- Schichttausch an den genannten Kollegen (antraege/repository.js:407)
    -- und die Fahrgemeinschaft an ihre Besatzung (fahrgemeinschaft/
    -- repository.js:636, 640, 1229). Beides hat der Inhaber selbst bestellt,
    -- beides liefe sonst in einen Refus, den `melde()` in die Konsole
    -- verschluckt: der Fahrer erführe nie, dass sein Mitfahrer abgesagt hat.
    -- Das Gewicht des Entscheids trägt « pas d'écrasement entre expéditeurs »
    -- — die Besitzprüfung ② weiter unten. Die Notfall-Glocke steht mit ihrem
    -- Namen da, wie die Auflage es verlangt.
    if v_ist_ma
       and v_an <> 'dispo'
       and v_an not like 'dispo:_%'
       and not (v_an = any (coalesce(v_eigene, '{}'::text[])))
       and not (v_typ = 'ma_notfall' and v_an like 'ma:_%')
       and (v_an like 'konto:%'
            or v_an not like 'ma:_%'
            or v_typ in ('mitteilung', 'anschlag'))
    then
      raise exception 'Keine Berechtigung: ein Mitarbeiter schickt eine Glocke an die Disposition, an sich selbst oder an den, den der Sachverhalt nennt (% / %)', v_an, v_typ
        using errcode = '42501';
    end if;
    v_quelle := nullif(left(btrim(coalesce(v_n ->> 'id', '')), 160), '');
    -- BLANC-O4-NOTIF-02 : plus de clef INVENTEE. `quelle_id` reste NULL, et le
    -- `on conflict ... where quelle_id is not null` plus bas l ignore alors
    -- correctement — c est ce pour quoi il a ete ecrit partiel.
    v_prio := case lower(btrim(coalesce(v_n ->> 'prioritaet', '')))
                when 'kritisch' then 'kritisch'
                when 'wichtig' then 'wichtig'
                when 'hoch' then 'wichtig'      -- n°344 : « hoch » est entendu comme « wichtig »
                else 'info' end;
    v_titel := left(coalesce(nullif(btrim(coalesce(v_n ->> 'titel', '')), ''), 'Benachrichtigung'), 200);
    v_text  := nullif(left(coalesce(v_n ->> 'text', ''), 2000), '');
    v_ziel  := case when jsonb_typeof(v_n -> 'ziel') = 'object' then v_n -> 'ziel' end;
    begin
      v_deadline := nullif(v_n ->> 'deadline', '')::timestamptz;
    exception when others then v_deadline := null;
    end;
    -- tout ce que la table ne nomme pas voyage dans `daten`
    v_daten := v_n - 'id' - 'an' - 'typ' - 'prioritaet' - 'titel' - 'text' - 'ziel' - 'deadline'
                   - 'created_at' - 'gelesen_am' - 'bestaetigt_am' - 'abgelehnt_am' - 'ablehnung_grund';
    if v_daten = '{}'::jsonb then v_daten := null; end if;

    v_emp_n := 0;
    v_vor := v_zeilen;
    v_umleitung := false;
    v_fremd := false;
    <<zustellung>>
    loop
    for v_emp in select public.glocke_empfaenger(v_an) loop
      v_emp_n := v_emp_n + 1;
      v_id := null;
      -- BLANC-O4-NOTIF-02 — SANS CLEF, L IDEMPOTENCE PORTE SUR LE SENS.
      -- La meme regle que `notification_upsert` (20261023000000) : un avis
      -- identique, NON LU et NON RETIRE, absorbe la reemission. Etroite a
      -- dessein : un avis deja lu ou retire DOIT pouvoir revenir, sinon
      -- l idempotence deviendrait un baillon.
      if v_quelle is null then
        perform 1 from public.notifications x
         where x.empfaenger_id = v_emp
           and x.quelle_id is null
           and x.typ = v_typ
           and x.titel = v_titel
           and x.text is not distinct from v_text
           and x.ziel is not distinct from v_ziel
           and x.gelesen_am is null
           and x.zurueckgezogen_am is null;
        if found then continue; end if;
      end if;
      -- QCM 30.10.2026 · E1 ② — « pas d'écrasement entre expéditeurs ».
      -- Vor dem Schreiben: wem gehört die Zeile mit dieser Kennung? Einem
      -- anderen Konto, und einer der beiden ist ein Mitarbeiter → sie bleibt
      -- stehen, und ihre Kennung wird im Ergebnis genannt.
      if v_quelle is not null then
        select x.absender_id into v_besitzer from public.notifications x
         where x.empfaenger_id = v_emp and x.quelle_id = v_quelle;
        if v_besitzer is not null and v_besitzer <> v_uid
           and (v_ist_ma or exists (select 1 from public.profiles p
                                     where p.id = v_besitzer and p.role = 'mitarbeiter'))
        then
          v_fremd := true;
          continue;
        end if;
      end if;
      insert into public.notifications as n
        (empfaenger_id, an, typ, prioritaet, titel, text, ziel, deadline, daten, quelle_id, absender_id)
      values (v_emp, v_an, v_typ,
              v_prio::public.notification_prioritaet, v_titel, v_text, v_ziel,
              v_deadline, v_daten, v_quelle, v_uid)
      on conflict (empfaenger_id, quelle_id) where quelle_id is not null
      do update set
        an = excluded.an, typ = excluded.typ, prioritaet = excluded.prioritaet,
        titel = excluded.titel, text = excluded.text, ziel = excluded.ziel,
        deadline = excluded.deadline, daten = excluded.daten, absender_id = excluded.absender_id,
        -- un avis CHANGÉ repart : non lu, non accusé, non refusé, né maintenant
        created_at = now(), gelesen_am = null, bestaetigt_am = null,
        abgelehnt_am = null, ablehnung_grund = null, zurueckgezogen_am = null,
        push_gesendet_am = null, push_ergebnis = null, push_versuche = 0,
        push_naechster_versuch = null, push_beansprucht_bis = null, push_rest = null
      where (n.typ, n.prioritaet, n.titel, n.text, n.ziel, n.daten, n.deadline)
            is distinct from (excluded.typ, excluded.prioritaet, excluded.titel, excluded.text,
                              excluded.ziel, excluded.daten, excluded.deadline)
         or n.zurueckgezogen_am is not null
      returning n.id into v_id;
      if v_id is not null then v_zeilen := v_zeilen + 1; end if;
    end loop;
    -- W2 27.10.2026 — UN AVIS À UN HOMME SANS COMPTE VA À LA DISPOSITION.
    -- (décision du propriétaire, proposition KV-PLAN.md) Avant : la ligne
    -- n'existait pas, personne ne lisait l'avis (Production : 20 avis du KV
    -- sans destinataire). Maintenant : une seule déviation, vers
    -- dispo:verwaltung, le nom de l'homme et « ohne App-Konto » devant le
    -- texte, un lien vers les documents, la provenance dans `daten`.
    -- `quelle_id` ne change pas : la parité et le retrait le retrouvent.
    -- SAUF dokument_ablauf : le bureau reçoit déjà SA cloche du même document
    -- (dok-ablauf:<id>, même lot) — la dévier ferait un jumeau.
    exit zustellung when v_emp_n > 0 or v_umleitung
      or v_an not like 'ma:%' or v_an = 'ma:*' or v_typ = 'dokument_ablauf';
    v_umleitung := true;
    select m.name into v_wer from public.mitarbeiter m
     where m.id = public.ma_von_source(substr(v_an, 4)) and m.deleted_at is null;
    v_daten := coalesce(v_daten, '{}'::jsonb) || jsonb_build_object('umgeleitet_von', v_an, 'ohne_konto', true);
    v_text := left(coalesce(nullif(v_wer, ''), substr(v_an, 4)) || ' · ohne App-Konto — ' || coalesce(v_text, v_titel), 2000);
    v_ziel := jsonb_build_object('view', 'dokumente');
    v_an := 'dispo:verwaltung';
    end loop zustellung;
    if v_umleitung and v_emp_n > 0 then
      v_umgeleitet := v_umgeleitet || coalesce(v_quelle, v_an_orig || ' · ' || v_titel);
    end if;
    -- QCM 30.10.2026 · E1 ② — was stehen geblieben ist, wird genannt.
    if v_fremd then
      v_fremde := v_fremde || coalesce(v_quelle, v_an_orig || ' · ' || v_titel);
    end if;
    -- ABW-PUSH-ZUSTELLUNG-01 — LES TROIS SORTS D UN AVIS, DISTINGUES.
    -- Avant : « v_geschr := v_geschr + 1 » etait ici, HORS de la boucle des
    -- destinataires, donc il comptait les avis VUS — ecrits ou non. Un lot de
    -- sept avis dont aucun ne trouvait personne rendait « geschrieben: 7 »
    -- pour zero ligne en table : une CONFIRMATION FAUSSE. Le commentaire du
    -- §③ promet pourtant « avis ECRITS OU CHANGES ».
    if v_emp_n = 0 then
      -- BLANC-O4-NOTIF-02 : sans clef, le refus se nomme par CE QU ON LIT —
      -- l adresse refusee et le titre. Un `nx-<uuid>` invente parlait, mais
      -- dans une langue que personne ne comprend, et un refus illisible est a
      -- peine mieux qu un refus muet.
      v_ohne := v_ohne || coalesce(v_quelle, v_an_orig || ' · ' || v_titel);
    elsif v_zeilen > v_vor then
      v_geschr := v_geschr + 1;          -- ecrit ou change : ce que le nom dit
    else
      v_unver := v_unver + 1;            -- reemis a l identique : voulu, et dit
    end if;
  end loop;

  perform set_config('josan.intern', '', true);
  -- `geschrieben` et `empfaenger` gardent leur nom ET leur sens ; deux champs
  -- s ajoutent, donc aucun lecteur existant ne change de comportement.
  return jsonb_build_object(
    'geschrieben',   v_geschr,
    'empfaenger',    v_zeilen,
    'unveraendert',  v_unver,
    'ohne_empfaenger', to_jsonb(v_ohne),
    'umgeleitet',    to_jsonb(v_umgeleitet),
    'fremder_absender', to_jsonb(v_fremde));
end $$;

revoke execute on function public.glocke_senden(jsonb) from public, anon;
grant execute on function public.glocke_senden(jsonb) to authenticated, service_role;

create or replace function public.glocke_uebernehmen(p_anwenden boolean default false,
                                                     p_rest_zurueckziehen boolean default false)
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_liste   jsonb;
  v_status  jsonb;
  v_avis    int;
  v_soll    int;
  v_neu     int;
  v_status_n int;
  v_weg     int;
  v_ohne    int;
begin
  select case when jsonb_typeof(value::jsonb) = 'array' then value::jsonb end
    into v_liste from public.app_state where key = 'state:notifv2';
  select case when jsonb_typeof(value::jsonb) = 'object' then value::jsonb end
    into v_status from public.app_state where key = 'state:notifstatus';
  v_liste := coalesce(v_liste, '[]'::jsonb);
  v_status := coalesce(v_status, '{}'::jsonb);

  drop table if exists pg_temp.glocke_soll;
  create temporary table glocke_soll as
  with m as (
    select e as n, btrim(coalesce(e ->> 'an', '')) as an,
           nullif(left(btrim(coalesce(e ->> 'id', '')), 160), '') as quelle
      from jsonb_array_elements(v_liste) e
     where jsonb_typeof(e) = 'object'
  ), z as (
    select m.n, m.an, m.quelle, p.id as emp,
           case when p.role = 'mitarbeiter' then 'ma:' || coalesce(p.mitarbeiter_id, '?')
                else 'dispo:' || coalesce(nullif(p.drole, ''), 'master') end as ns
      from m
      join public.profiles p on p.id in (select public.glocke_empfaenger(m.an))
     where m.an <> '' and m.quelle is not null and m.quelle not like 'hinweis:%'
  )
  -- un même avis deux fois au magasin, ou deux routes vers un compte : une ligne
  select distinct on (emp, quelle) n, an, quelle, emp, v_status -> ns -> quelle as s
    from z
   order by emp, quelle, public.glocke_zeit(n ->> 'created_at') desc nulls last;

  select count(*) into v_avis from jsonb_array_elements(v_liste) e
   where jsonb_typeof(e) = 'object' and coalesce(e ->> 'id', '') not like 'hinweis:%';
  select count(*) into v_soll from glocke_soll;
  select count(*) into v_neu from glocke_soll g
   where not exists (select 1 from public.notifications t where t.empfaenger_id = g.emp and t.quelle_id = g.quelle);
  select count(*) into v_status_n from glocke_soll g
   where nullif(g.s ->> 'g', '') is not null or nullif(g.s ->> 'b', '') is not null;
  select count(*) into v_ohne from jsonb_array_elements(v_liste) e
   where jsonb_typeof(e) = 'object' and coalesce(e ->> 'id', '') not like 'hinweis:%'
     and not exists (select 1 from glocke_soll g where g.quelle = e ->> 'id');
  select count(*) into v_weg from public.notifications t
   where t.zurueckgezogen_am is null and t.typ <> 'push_probe'
     and not exists (select 1 from glocke_soll g where g.emp = t.empfaenger_id and g.quelle = t.quelle_id);

  if p_anwenden then
    perform set_config('josan.intern', 'on', true);
    insert into public.notifications as t
      (empfaenger_id, an, typ, prioritaet, titel, text, ziel, deadline, daten, quelle_id,
       created_at, gelesen_am, bestaetigt_am, abgelehnt_am, ablehnung_grund, push_gesendet_am, push_ergebnis)
    select g.emp, g.an,
           left(coalesce(nullif(btrim(coalesce(g.n ->> 'typ', '')), ''), 'nachricht'), 60),
           (case lower(btrim(coalesce(g.n ->> 'prioritaet', '')))
              when 'kritisch' then 'kritisch' when 'wichtig' then 'wichtig' when 'hoch' then 'wichtig'
              else 'info' end)::public.notification_prioritaet,
           left(coalesce(nullif(btrim(coalesce(g.n ->> 'titel', '')), ''), 'Benachrichtigung'), 200),
           nullif(left(coalesce(g.n ->> 'text', ''), 2000), ''),
           case when jsonb_typeof(g.n -> 'ziel') = 'object' then g.n -> 'ziel' end,
           public.glocke_zeit(g.n ->> 'deadline'),
           nullif(g.n - 'id' - 'an' - 'typ' - 'prioritaet' - 'titel' - 'text' - 'ziel' - 'deadline'
                      - 'created_at' - 'gelesen_am' - 'bestaetigt_am' - 'abgelehnt_am' - 'ablehnung_grund', '{}'::jsonb),
           g.quelle,
           coalesce(public.glocke_zeit(g.n ->> 'created_at'), now()),
           coalesce(public.glocke_zeit(g.s ->> 'g'), public.glocke_zeit(g.n ->> 'gelesen_am')),
           coalesce(public.glocke_zeit(g.s ->> 'b'), public.glocke_zeit(g.n ->> 'bestaetigt_am')),
           case when nullif(g.s ->> 'ag', '') is not null
                then coalesce(public.glocke_zeit(g.s ->> 'b'), now()) end,
           nullif(g.s ->> 'ag', ''),
           now(), 'uebernommen'
      from glocke_soll g
    on conflict (empfaenger_id, quelle_id) where quelle_id is not null
    do update set
      an = excluded.an, typ = excluded.typ, prioritaet = excluded.prioritaet, titel = excluded.titel,
      text = excluded.text, ziel = excluded.ziel, deadline = excluded.deadline,
      daten = coalesce(excluded.daten, t.daten),
      gelesen_am = coalesce(t.gelesen_am, excluded.gelesen_am),
      bestaetigt_am = coalesce(t.bestaetigt_am, excluded.bestaetigt_am),
      abgelehnt_am = coalesce(t.abgelehnt_am, excluded.abgelehnt_am),
      ablehnung_grund = coalesce(t.ablehnung_grund, excluded.ablehnung_grund),
      zurueckgezogen_am = null,
      push_gesendet_am = coalesce(t.push_gesendet_am, excluded.push_gesendet_am),
      push_ergebnis = coalesce(t.push_ergebnis, excluded.push_ergebnis);

    if p_rest_zurueckziehen then
      update public.notifications t
         set zurueckgezogen_am = now()
       where t.zurueckgezogen_am is null and t.typ <> 'push_probe'
         and not exists (select 1 from glocke_soll g where g.emp = t.empfaenger_id and g.quelle = t.quelle_id);
    end if;
    perform set_config('josan.intern', '', true);
  end if;

  drop table if exists pg_temp.glocke_soll;
  return jsonb_build_object(
    'angewendet', p_anwenden,
    'avis_im_magasin', v_avis,
    'avis_ohne_empfaenger', v_ohne,
    'zeilen_soll', v_soll,
    'zeilen_neu', v_neu,
    'zeilen_mit_status', v_status_n,
    'zeilen_ohne_magasin', v_weg,
    'zurueckgezogen', case when p_anwenden and p_rest_zurueckziehen then v_weg else 0 end);
end $$;
revoke execute on function public.glocke_uebernehmen(boolean, boolean) from public, anon, authenticated;
grant execute on function public.glocke_uebernehmen(boolean, boolean) to service_role;

create or replace function public.glocke_meldungen(p_typen text[] default null)
returns table (
  id uuid, quelle_id text, an text, typ text, prioritaet text, titel text, text text,
  ziel jsonb, deadline timestamptz, daten jsonb, created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null then
    raise exception 'Nicht angemeldet' using errcode = '28000';
  end if;
  if not public.app_state_lesbar('state:notifv2') then
    return;
  end if;
  return query
    select distinct on (n.quelle_id)
           n.id, n.quelle_id, n.an, n.typ, n.prioritaet::text, n.titel, n.text,
           n.ziel, n.deadline, n.daten, n.created_at
      from public.notifications n
     where n.quelle_id is not null
       and n.zurueckgezogen_am is null
       and n.typ <> 'push_probe'
       and (p_typen is null or n.typ = any (p_typen))
     order by n.quelle_id, n.created_at desc, n.id;
end;
$$;
revoke all on function public.glocke_meldungen(text[]) from public, anon;
grant execute on function public.glocke_meldungen(text[]) to authenticated, service_role;

commit;
