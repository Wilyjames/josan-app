-- =============================================================================
-- W2 (27.10.2026) — une cloche « ma:<ref> » sans compte va à la Disposition
-- =============================================================================
-- DÉCISION du propriétaire (27.10, rapport du matin) : construire la
-- proposition de KV-PLAN.md. MESURÉ (Production, lecture seule, 27.10) :
-- glocke_kv_paritaet() → nur_kv_ohne_empfaenger 20. Ce sont des avis au
-- salarié lui-même (document supprimé, fonctions confirmées, poste attribué ou
-- changé, chantier supprimé, échéance de document) dont l'homme n'a pas de
-- compte : glocke_empfaenger('ma:<ref>') ne rend personne, la table n'a pas de
-- ligne, personne ne le lit. Pour un poste attribué, c'est la Dispo qui doit
-- alors prévenir l'homme autrement.
--
-- LE GESTE : glocke_senden, à l'identique (20261023002000), plus UNE déviation :
-- un avis « ma:<ref> » (pas « ma:* ») qui ne trouve personne repart une fois
-- vers « dispo:verwaltung ». Le texte est préfixé du nom de l'homme et
-- d'« ohne App-Konto » ; le lien mène aux documents (view dokumente) ; `daten`
-- porte umgeleitet_von et ohne_konto. `quelle_id` reste celui de l'émetteur :
-- glocke_zurueckziehen et glocke_kv_paritaet le retrouvent. Le retour nomme les
-- avis déviés dans `umgeleitet` ; les quatre champs d'avant gardent leur sens.
-- EXCLU : typ dokument_ablauf — le même lot porte déjà la cloche du bureau
-- (dok-ablauf:<id>) pour ce document ; dévier la copie du salarié ferait un
-- jumeau.
-- Si la Disposition n'a personne non plus, l'avis reste dans ohne_empfaenger,
-- nommé par son adresse d'origine.
-- Une cloche déjà émise n'est pas rejouée : seules les émissions à venir
-- (ou une réémission) sont déviées.
--
-- ROLLBACK : rejouer glocke_senden de 20261023002000_sim5_eine_erfundene_quelle_passt_zu_nichts.sql.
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
    v_typ   := left(coalesce(nullif(btrim(coalesce(v_n ->> 'typ', '')), ''), 'nachricht'), 60);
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
    'umgeleitet',    to_jsonb(v_umgeleitet));
end $$;

revoke execute on function public.glocke_senden(jsonb) from public, anon;
grant execute on function public.glocke_senden(jsonb) to authenticated, service_role;
