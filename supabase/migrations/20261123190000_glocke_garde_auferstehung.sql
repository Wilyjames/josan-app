-- =============================================================================
-- n°1064 · ORDRE DU PROPRIÉTAIRE (23.11.2026, relayé par M8 18:33Z) : GARDE SERVEUR ANTI-RÉSURRECTION DE LA CLOCHE.
-- ÉCRITE ET JOUÉE AU PGLITE SEULEMENT ; JAMAIS POSÉE ICI (la pose est à M8). Publication realtime : NON, inchangée.
-- =============================================================================
-- CONSTAT (fiche docs/schalter/glocke-erledigt-raeumt-1123.md, « Coming back from a resend ») :
--  glocke_senden fait un upsert par (empfaenger_id, quelle_id). Son `do update ... where` a deux branches :
--    ① le contenu a changé (typ, prioritaet, titel, text, ziel, daten, deadline) ;
--    ② `or n.zurueckgezogen_am is not null` : une ligne RETIRÉE revit même quand rien n'a changé.
--  Avec les ids stables (n°1061-a, clé glocke:erledigt_raeumt_1123, AN en prod), un veilleur qui recalcule sur un
--  état périmé et réémet le MÊME avis après le retrait rallume une cloche dont l'élément est erledigt.
--
-- CE QUE CE FICHIER POSE : create or replace de glocke_senden(jsonb). Corps = la DERNIÈRE définition des migrations
--  (20261107170000 l.285, plus la greffe n76 20261121130000), À L'OCTET, sauf la branche ② :
--    sous la clé « an », une ligne retirée ne revit plus par une réémission IDENTIQUE (comptée `unveraendert`) ;
--    elle revit encore quand le CONTENU change (branche ①, qui remet zurueckgezogen_am = null comme avant).
--  Rien d'autre : signature, security definer, search_path, droits, E1 ①②, n76, déviation W2, chemin sans id
--  (quelle_id null), compteurs : identiques.
--
-- CHOIX (cas légitime R2 : un NOUVEAU fait sous le même id gx: après un retrait) :
--  · « la ligne reste retirée, sauf si le contenu change ». Un nouveau fait dit quelque chose de nouveau (texte,
--    titre, cible, données, échéance) ; la réémission périmée répète l'ancien mot pour mot. C'est déjà la règle de
--    glocke_senden pour les lignes VIVANTES (branche ①) : on l'étend aux lignes retirées.
--  · « created_at postérieur au retrait » écarté : glocke_senden retire `created_at` du payload (l'émetteur ne le
--    donne pas), l'horloge du client n'est pas sûre, et le now() du serveur est toujours postérieur au retrait :
--    tout revivrait.
--  · pas de geste explicite neuf (drapeau « wieder ») : aucun émetteur ne l'enverrait aujourd'hui. Un émetteur qui
--    rouvre un élément et veut rallumer la MÊME cloche doit dire un texte différent (limite écrite dans la fiche).
--
-- INTERRUPTEUR : app_config.read_from["glocke:keine_auferstehung_1064"] = "an" (la seule valeur qui allume), lu dans
--  la requête comme n76 (même motif, même table). AUS (absente, "", "aus", "ein", "AN") = la branche ② d'aujourd'hui.
--  Clé NEUVE plutôt que glocke:erledigt_raeumt_1123 (déjà AN) : la pose ne change aucun comportement ; la bascule
--  et son retour sont un geste séparé de M8, sans migration.
--
-- CORPS D'AVANT, à comparer au corps réellement en base AVANT la pose :
--    select md5(prosrc) from pg_proc where oid = to_regprocedure('public.glocke_senden(jsonb)');
--  attendu 938b25f81bb4831bb3e544ec92827209 (20261107170000 + greffe n76).
--  833be32ca23400ca941cab7b63033802 = 20261107170000 SANS n76 : alors NE PAS poser (ce fichier apporterait la greffe n76).
--  Corps d'après : c53f12819869f52a0026266c3c9c0782.
-- Banc : src/__tests__/m8-1064/glocke-garde-auferstehung-pglite.test.js · Fiche : docs/schalter/glocke-keine-auferstehung-1064.md
-- ROLLBACK : la clé retirée suffit ; corps complet : supabase/rollback/20261123190000_glocke_garde_auferstehung_inverse.sql
-- =============================================================================
create or replace function public.glocke_senden(p_liste jsonb)
returns jsonb
language plpgsql
security definer set search_path = ''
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
  -- 06.11.2026 · anrufen (B)
  v_anruf_ma  text;           -- der Melder (sein Stammdaten-Schlüssel), vom Server bestimmt, nie aus dem Payload
  -- 07.11.2026 · glocke-droits (A1, Entscheid A)
  v_eigene_ids text[];        -- die eigenen Stammdaten-Schlüssel (aus v_eigene, 'ma:<id>')
  v_kollege   boolean;        -- ein Salarié schreibt an ma:<einen ANDEREN>
  v_sv        jsonb;          -- der vom Server gelesene Sachverhalt und seine Glocke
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
    select coalesce(array_agg(substr(e, 4)), '{}') into v_eigene_ids
      from unnest(coalesce(v_eigene, '{}'::text[])) e where e like 'ma:_%' and e <> 'ma:*';
    select nullif(btrim(m.source_key), '') into v_anruf_ma
      from public.mitarbeiter m
     where m.id = public.eigene_mitarbeiter_id() and m.deleted_at is null;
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
    -- 07.11.2026 · glocke-droits (A1, Entscheid A) — an ma:<einen ANDEREN>
    -- nur mit einem Sachverhalt, den der SERVER liest
    -- (glocke_kollegen_sachverhalt) ; sonst laut verweigert.
    v_kollege := v_ist_ma
       and v_an like 'ma:_%' and v_an <> 'ma:*'
       and not (v_an = any (coalesce(v_eigene, '{}'::text[])));
    v_sv := null;
    if v_kollege then
      v_sv := public.glocke_kollegen_sachverhalt(v_typ,
                nullif(left(btrim(coalesce(v_n ->> 'id', '')), 160), ''),
                v_n ->> 'text', v_eigene_ids, substr(v_an, 4));
    end if;
    if v_ist_ma
       and v_an <> 'dispo'
       and v_an not like 'dispo:_%'
       and not (v_an = any (coalesce(v_eigene, '{}'::text[])))
       and (v_an like 'konto:%'
            or v_an not like 'ma:_%'
            or v_sv is null)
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
    -- 07.11.2026 · glocke-droits (A1, Entscheid A) — an einen Kollegen
    -- verfasst der SERVER Titel, Text, Priorität und Ziel.
    if v_sv is not null then
      v_titel := v_sv ->> 'titel';
      v_text  := nullif(v_sv ->> 'text', '');
      v_prio  := v_sv ->> 'prioritaet';
      v_ziel  := v_sv -> 'ziel';
    end if;
    begin
      v_deadline := nullif(v_n ->> 'deadline', '')::timestamptz;
    exception when others then v_deadline := null;
    end;
    -- tout ce que la table ne nomme pas voyage dans `daten`
    v_daten := v_n - 'id' - 'an' - 'typ' - 'prioritaet' - 'titel' - 'text' - 'ziel' - 'deadline'
                   - 'created_at' - 'gelesen_am' - 'bestaetigt_am' - 'abgelehnt_am' - 'ablehnung_grund'
                   -- 06.11.2026 · anrufen (B) : wen die Dispo anruft, sagt NIE der Payload
                   - 'anrufen' - 'anrufen_ma';
    if v_anruf_ma is not null and v_typ in ('ma_notfall', 'ma_problem', 'ma_absage') then
      v_daten := v_daten || jsonb_build_object('anrufen_ma', v_anruf_ma);
    end if;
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
        if v_besitzer is not null and v_besitzer <> v_uid /* 20261121130000 n76 */ and not (v_besitzer = v_emp and coalesce((select c.value ->> 'glocke:eigene_zeile_ersetzbar_1121' = 'an' from public.app_config c where c.key = 'read_from'), false))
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
         or (n.zurueckgezogen_am is not null   -- 20261123190000 n°1064 : sous la clé, plus de résurrection à l'identique
             and not coalesce((select c.value ->> 'glocke:keine_auferstehung_1064' = 'an'
                                 from public.app_config c where c.key = 'read_from'), false))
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
