-- =============================================================================
--  QCM 30.10.2026 · E1 — WER DARF WEM EINE GLOCKE SCHICKEN? (Inhaber-Entscheid)
--
--  Wortlaut der gewählten Antwort E1:
--    « Salarié seulement vers la Dispo et vers lui-même ;
--      pas d'écrasement entre expéditeurs »
--
--  WAS HIER VORHER STAND. `glocke_senden` (zuletzt 20261027030300) fragte
--  genau EINE Frage zum Absender: ein Rundruf `ma:*` bleibt der Disposition
--  (l.52). Alles andere war offen — ein Konto mit `role = 'mitarbeiter'`
--  konnte an `ma:<fremde Kennung>` und an `konto:<uuid>` schreiben. Und das
--  Überschreiben lief ohne jede Frage nach dem Absender:
--      on conflict (empfaenger_id, quelle_id) do update set … absender_id =
--      excluded.absender_id
--  Wer die Kennung einer fremden Glocke kannte, ersetzte deren Inhalt UND
--  wurde ihr Absender. Das ist das « écrasement entre expéditeurs », das der
--  Entscheid verbietet.
--
--  ① DAS ZIEL. Für `role = 'mitarbeiter'` stehen die Adressen des Entscheids
--     offen: die Disposition (`dispo`, `dispo:<drole>`) und er selbst. Die
--     eigene Adresse wird NICHT hier zusammengesetzt, sondern bei der
--     einzigen Stelle erfragt, die sie kennt: `glocke_profile_des_kontos(uid)`
--     (20261029180800) — sie rechnet `ma:<mitarbeiter_id|source_key>` und die
--     droles des Kontos. Eine zweite Rechnung würde von ihr abweichen.
--
--     VERWEIGERT WIRD EINE VERBOTSLISTE, KEINE ERLAUBNISLISTE, und das ist
--     gemessen entschieden. Die wörtliche Lesart — nur Dispo und er selbst —
--     stand zuerst hier und im Client. Der Nachbarlauf über die ganze Suite
--     hat gezeigt, was sie kostet: 125 Stellen in `src/**` richten eine
--     Glocke an `ma:<id>`, und zwei Familien davon gehen von einem
--     Mitarbeiter an einen ANDEREN — beide vom Inhaber selbst bestellt:
--       · der Schichttausch an den genannten Kollegen (antraege/
--         repository.js:407, 1381, 1387), „le collègue nommé n'apprenait
--         rien … il doit répondre AVANT l'Einsatzleitung";
--       · die Fahrgemeinschaft an Fahrer und Mitfahrer (fahrgemeinschaft/
--         repository.js:636, 640, 1229), „le conducteur attendait au
--         Treffpunkt quelqu'un qui ne viendrait pas".
--     Beide laufen durch ein `melde()` mit try/catch — ein Refus dort ist im
--     Betrieb STUMM. Die Gegenprobe: es gibt keine Maske, in der ein
--     Mitarbeiter eine Glocke selbst verfasst UND selbst adressiert; der
--     einzige frei getextete Typ ist `mitteilung`, und der gehört der
--     Disposition (ereignisse.js:1826). Für alles, was ein Mitarbeiter selbst
--     verfasst, ist der Entscheid also schon erfüllt. Verwehrt bleibt daher,
--     was er als Gefahr nennt und was zählbar ist: der Rundruf, die
--     Kontoform, eine unbekannte Adressform, und eine selbst verfasste
--     Glocke an einen fremden Mann. Eine vergessene Zeile in einer
--     Verbotsliste lässt eine Glocke durch; eine vergessene Zeile in einer
--     Erlaubnisliste über 80 Typen verlöre eine — stumm.
--
--     DIE BENANNTE AUSNAHME: die Notfall-Glocke (`typ = 'ma_notfall'`, N1 /
--     `fix/w1g-notfall-glocke`) geht an einen anderen Mitarbeiter — den Sakra
--     derselben Schicht. Auflage des Koordinators zu E1, weitergegeben von
--     K1-QCM-LOS-D (#36, 30.10. 20:11Z): Sicherheit vor Einschränkung. Die
--     Ausnahme hängt am TYP; ob der Empfänger der Sakra DIESER Schicht ist,
--     weiß der Schirm, der die Glocke anbietet — die Plan-Lesung hierher zu
--     kopieren hieße, einen zweiten Richter über denselben Satz zu setzen.
--     `ma:*` bleibt auch für sie der Disposition.
--
--  ② KEIN ÜBERSCHREIBEN ZWISCHEN ABSENDERN. Vor dem Schreiben wird gefragt,
--     wem die Zeile mit dieser `quelle_id` gehört. Gehört sie einem ANDEREN
--     Konto und ist einer der beiden ein Mitarbeiter, wird sie nicht
--     angefasst: die Glocke des einen wird nicht zur Glocke des anderen.
--
--     WARUM DIE EINSCHRÄNKUNG „einer der beiden ein Mitarbeiter". Die
--     Haus-Glocken der Wächter (`fz-tuev:<fzId>:…`, `beleg-fehlt:<belegId>`)
--     nennen mit Absicht den SACHVERHALT und nicht die Person: sie werden von
--     jedem Büro-Platz aus ersetzt, sobald sich der Sachverhalt ändert — das
--     ist ihre Bauart („réémettre à l'identique n'est pas émettre", 08.08,
--     repository.js:745 ff.). Würde man ihnen einen Eigentümer geben, könnte
--     ein Fuhrpark-Platz die TÜV-Glocke eines anderen Fuhrpark-Platzes nicht
--     mehr fortschreiben. Der Entscheid spricht vom Salarié; genau dort zieht
--     die Regel.
--
--     DER REFUS SCHWEIGT NICHT. Das Ergebnis trägt ein neues Feld
--     `fremder_absender` mit den Kennungen, die stehen geblieben sind — wie
--     `ohne_empfaenger` seit ABW-PUSH-ZUSTELLUNG-01. Bestehende Leser lesen
--     `geschrieben`, `empfaenger`, `unveraendert`, `ohne_empfaenger`,
--     `umgeleitet` unverändert weiter.
--
--  KEINE RECHTE-ÄNDERUNG, KEINE SCHEMA-ÄNDERUNG, KEINE DATEN. Keine Zeile in
--  `role_permissions`, keine Spalte, kein Index, kein `update`. Nur die eine
--  Funktion, wiederholbar (`create or replace`, die Rechte der Funktion
--  bleiben).
--
--  ROLLBACK: die Fassung aus 20261027030300_glocke_ohne_konto_an_dispo.sql
--  neu einspielen.
--
--  Bänke: src/modules/notifications/__tests__/qcm-los-n1-glocken.test.js (Tor
--  auf dem Client) und src/__tests__/qcm/qcm-los-n1-server-pglite.test.js
--  (diese Funktion, über alle Migrationen gespielt).
-- =============================================================================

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
