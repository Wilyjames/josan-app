-- ============================================================
--  BLANC-O4-NOTIF-02 — UNE CLEF INVENTEE N APPARIE RIEN, ET NE NOMME PERSONNE.
--
--  Pour le TRAIN 4. ECRITE, JAMAIS APPLIQUEE. Aucun GRANT, aucune policy,
--  aucun droit de profil : voir le paragraphe de manifeste au fix.
--  Perimetre : supabase/migrations/, etendu par ecrit au §0 bis le 22.10 a
--  22 h 02 (d21ac68f5) pour les ordres A19 — et ce lot est le bloc
--  notifications d A19, ma propre reserve laissee ouverte au maillon 3.
--
--  LE FAIT. `glocke_senden` portait, depuis 20261010110000 (l.169) et reprise
--  telle quelle par ma 20261022223000 :
--
--    if v_quelle is null then v_quelle := 'nx-' || gen_random_uuid()::text; end if;
--
--  Quand l avis n a pas d identifiant, la fonction en INVENTE un. Deux
--  consequences, et la seconde est de MON fait.
--
--  ① L APPARIEMENT NE PEUT PLUS AVOIR LIEU. Le `on conflict (empfaenger_id,
--     quelle_id) where quelle_id is not null` juste en dessous ne trouve
--     jamais rien, puisque la clef est FRAICHE a chaque emission. Mesure
--     (banc) : DIX emissions du meme avis = DIX lignes. C est le defaut de
--     FZ-TUEV-DOPPELT sur l AUTRE chemin d ecriture — notification_upsert a
--     ete corrigee (20261023000000), celle-ci non.
--
--  ② LE REFUS NOMMAIT UNE CHAINE QUE PERSONNE NE RECONNAIT, et c est MA
--     ligne. Mon maillon 3 a ajoute `v_ohne := v_ohne || v_quelle` pour qu un
--     avis sans destinataire se NOMME (X05 : « un refus ne se tait jamais »).
--     Mais quand l id manque, ce qui partait dans `ohne_empfaenger` etait le
--     `nx-<uuid>` invente a la ligne d avant : un refus qui parle, oui, mais
--     dans une langue que personne ne comprend. Un refus illisible est a
--     peine mieux qu un refus muet.
--
--  LE CORRECTIF, A LA CAUSE, ET SANS COLONNE NEUVE. On cesse d inventer :
--  `quelle_id` reste NULL, le `on conflict` partiel l ignore alors comme il
--  est ecrit pour le faire, et l idempotence porte sur LE SENS — exactement
--  la regle de notification_upsert : destinataire, typ, titel, text, ziel, et
--  seulement si l avis est NON LU et NON RETIRE. Le refus, lui, se nomme par
--  l adresse et le titre.
--
--  ⚠ JE ME SUIS TROMPE SUR LA PORTE A PRENDRE, et je le dis. Au maillon 3
--  j ai ecrit que fermer cet ecart demanderait « une colonne de clef de sens
--  (sinn_schluessel), donc une migration de SCHEMA sur une table vivante,
--  pas un geste que je prends seul ». C etait faux : la regle que j avais
--  DEJA ecrite pour notification_upsert suffit, sans colonne, sans index, et
--  sans toucher un seul droit. La prudence etait bonne, le diagnostic non.
--
--  CE QUE CETTE MIGRATION NE REECRIT PAS : 20261010110000 garde sa ligne.
--  L histoire reste telle qu elle fut ; c est une migration NEUVE qui
--  remplace le corps, et le banc verifie les deux.
--
--  Trois variables (v_typ, v_text, v_ziel) sont HISSEES hors de l INSERT,
--  parce que l idempotence de sens doit les relire : le meme calcul, nomme
--  une fois au lieu de deux.
--
--  Rejouable : `create or replace function` l est par construction, et le
--  banc des migrations (sim5-o4-migrationen-zweimal-pglite) la rejoue.
--
--  Banc : src/__tests__/sim5-blanc-o4-notif-02-erfundene-quelle-pglite.test.js
--  Fix  : docs/.../fix/BLANC-O4-NOTIF-02-O4.md
-- ============================================================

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
      v_ohne := v_ohne || coalesce(v_quelle, v_an || ' · ' || v_titel);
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
    'ohne_empfaenger', to_jsonb(v_ohne));
end $$;
