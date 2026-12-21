-- =============================================================================
-- HOTFIX 30.11.2026 · HF-GLOCKE-AN-ZENTRAL (audit A3) — les cloches serveur écrites par notification_upsert
--  naissent SANS ADRESSE (notifications.an = NULL) : le push part, le panneau ne la livre jamais.
--
-- CONSTAT (prod, lecture seule, agrégats, 30.11 00:00 UTC) :
--  · 178 lignes à an NULL, 0 lue, depuis le 05.10. Depuis le 01.11 seuls deux chemins en produisent encore :
--    les appelants de notification_upsert (dg:… dispo_gruppe_senden, tb:… tagesbericht_dialog_glocke) et
--    push_probe_anfordern (VOULU : la sonde d'un appareil n'est pas un avis ; le client l'écarte par son typ,
--    repository.js _zeilenLesen / glockeZeilen.js, et la fonction la supprime après 1 h).
--  · notification_upsert n'a pas de paramètre « an ». Ses appelants en prod (pg_proc, prosrc) :
--    tagesbericht_dialog_glocke (← tagesbericht_rueckmeldung_schreiben, _gf_punkt_setzen, _dialog_gf_nachfuehren,
--    _weitergabe_anbieten, _weitergabe_entscheiden, _zielgespraech_schreiben), tagesbericht_auto_glocke_1128,
--    tagesbericht_uebergabe_glocken, dispo_gruppe_senden (dispo_nachricht + dispo_erwaehnung),
--    dispo_nachricht_senden (dispo_erwaehnung), team_anforderung_stellen, team_anforderung_erinnern,
--    team_anforderung_auto_erinnern, team_checkin_korrigieren, team_gruppe_senden (Unterweisung),
--    team_gruppe_glocke_nach et team_alle_glocke_nach (déjà réparées par HF-GLOCKE-AN 20261118120000),
--    notification_upsert_geplant et notification_upsert_gruppe (← fonction edge `notify`, et `backfill`).
--  · Les écritures DIRECTES dans notifications posent toutes « an » (glocke_senden, benachrichtige_profil,
--    dokumente_ablauf_pruefen, kv_spiegel_fehler_alarm, ks_*, uk_*, e6_glocke_setzen, glocke_uebernehmen,
--    uebernahme_chat_notif_dateien), sauf push_probe_anfordern (voulu, voir plus haut).
--  · md5(prosrc) de notification_upsert en prod = 6f5664b9380d487c1a9dcd4ce21f779e = la dernière migration du
--    dépôt (20261124030000), à l'octet. Les appelants nommés ci-dessus : md5 prod = dépôt aussi (aucun écart).
--
-- CORRECTION, CENTRALE ET LA PLUS PETITE : notification_upsert écrit lui-même l'adresse personnelle du
--  destinataire, 'konto:<empfaenger_id>' (Q21, KONTO_PRAEFIX / kontoAdresse ; empfaenger_id est une clé
--  étrangère vers profiles.id, donc toujours un compte). C'est l'adresse que HF-GLOCKE-AN a déjà choisie pour
--  les cloches personnelles, Mitarbeiter compris : les deux panneaux la reçoivent (bureau : glockeWer.kontoId,
--  legacy/App.jsx l.4472 ; Mitarbeiter : who.kontoId, legacy/App.jsx l.19833 ; passtZuWho la lit AVANT ma:/dispo:).
--  ① à la naissance (les deux branches d'insert) : an = 'konto:<empfaenger_id>' ;
--  ② à une réémission qui RÉÉCRIT la ligne (contenu changé — ou retirée, interrupteur 1064 éteint) :
--    an = coalesce(an, 'konto:<empfaenger_id>') — une adresse déjà posée (dispo:…, ma:…, konto:…) ne bouge pas.
--  Rien d'autre : signature, droits (service_role seul), coupe 160, verrou N1, idempotence de sens, remise à
--  zéro N2, push, garde 1064 : identiques. Une réémission IDENTIQUE n'écrit toujours rien (la ligne garde son
--  âge et son adresse) : une vieille ligne sans adresse ne ressuscite pas par ce chemin.
--  Pourquoi pas un déclencheur BEFORE INSERT : il adresserait aussi push_probe (voulu sans adresse) et tout
--  INSERT futur qui oublierait « an » à dessein ; la faute est dans UNE fonction, on la répare là.
--  Pourquoi pas un correctif par appelant : 13 fonctions à recopier, et le prochain appelant naîtrait muet.
--  Les UPDATE de HF-GLOCKE-AN (team_gruppe_glocke_nach / team_alle_glocke_nach) restent : ils ne trouvent plus
--  rien à écrire (« an is distinct from » la même valeur).
--
-- REPRISE (③, même fichier) : SEULEMENT les lignes à an NULL des 7 derniers jours (created_at, qui est la date de
--  la dernière vraie émission), NON LUES (gelesen_am NULL et aucun Lesestand dans notification_gelesen), NON
--  RETIRÉES (glocke:keine_auferstehung_1064 : une cloche retirée ne revit pas — on n'y touche pas), hors
--  push_probe. Les plus anciennes restent telles quelles. Seul « an » change : ni lu, ni date, ni push, ni
--  retrait. Compte attendu en prod le 30.11 à 00:00 UTC : 0 (la seule ligne ouverte des 7 jours est un
--  push_probe ; les 3 tagesbericht_braucht_gf du 27.11 sont retirées), plus ce qui naîtra d'ici la pose.
--  Triggers touchés par l'UPDATE de « an » seul : trg_00_schutz (josan.intern = on / jwt_rolle() NULL → admis),
--  trg_05_dispo_dm_stumm (push inchangé → rien), trg_10_waechter_recht (auth.uid() NULL → admis),
--  trg_90_updated_at. trg_80_lesestand_folgt et trg_10_sichtbar_ab ne se déclenchent pas.
--
-- Défaut pur → pas d'interrupteur. Rejouable (create or replace ; la reprise ne trouve plus rien la 2e fois).
-- ROLLBACK : rejouer la fonction de 20261124030000 (les lignes déjà adressées gardent leur adresse : c'est la
--  bonne ; pour la reprise seule, aucune remise à NULL n'est souhaitable).
-- Bancs : src/__tests__/audit-a3/
-- =============================================================================
create or replace function public.notification_upsert(
  p_empfaenger  uuid,
  p_typ         text,
  p_prioritaet  public.notification_prioritaet,
  p_titel       text,
  p_text        text default null,
  p_ziel        jsonb default null,
  p_quelle_id   text default null,
  p_absender    uuid default null,
  p_vor_start   boolean default false
) returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_gesendet timestamptz := case when p_vor_start then now() else null end;
  v_ergebnis text        := case when p_vor_start then 'vor_start' else null end;
  -- 20261130010000 HF-GLOCKE-AN-ZENTRAL : l'adresse personnelle du destinataire (Q21, kontoAdresse) — sans elle
  -- le panneau (notifications/logic.js, passtZuWho) écarte la ligne, et seul le push part.
  v_an       text        := case when p_empfaenger is not null then 'konto:' || p_empfaenger::text end;
begin
  -- ABW-NOTIF-FZ-TUEV-DOPPELT-01 — DEUX TRONCATURES POUR UNE SEULE CLEF.
  -- `glocke_senden` coupe `quelle_id` a 160 (20261010110000, l.168) et la
  -- fonction edge `notify` a 120 (notify/index.ts, l.188). Un avis dont l id
  -- depasse 120 recoit donc DEUX clefs differentes selon le chemin, et le
  -- `on conflict (empfaenger_id, quelle_id)` ne peut plus apparier : la ligne
  -- SE DEDOUBLE. On coupe ici a la MEME longueur que glocke_senden, pour que
  -- le serveur ait une seule regle ; le cote `notify` est corrige dans son
  -- propre fichier (CODE ECRIT, JAMAIS DEPLOYE).
  p_quelle_id := nullif(left(btrim(coalesce(p_quelle_id, '')), 160), '');

  if p_quelle_id is null then
    -- ABW-NOTIF-FZ-TUEV-DOPPELT-01 — UN AVIS SANS IDENTIFIANT SE DEDOUBLAIT A
    -- CHAQUE EMISSION. Cette branche inserait SANS AUCUN `on conflict` : deux
    -- navigateurs ouverts, deux lignes ; dix passes, dix lignes. C est
    -- exactement « un navigateur ouvert = un rappel identique de plus ».
    --
    -- L IDEMPOTENCE PORTE SUR LE SENS, pas sur une chaine que le client
    -- compose : meme destinataire, meme type, meme titre, meme texte, meme
    -- cible. C est ce que la coordination a demande (« idempotence par (an,
    -- typ, vehicule, echeance) ») — le vehicule et l echeance VIVENT dans le
    -- titre et le texte de ces rappels, et cette clef les couvre donc.
    --
    -- ⚠ ET ELLE EST ETROITE A DESSEIN : seul un avis NON LU et NON RETIRE
    -- absorbe le doublon. Un rappel que la personne a deja lu, ou qui a ete
    -- retire, doit pouvoir REVENIR — sinon l idempotence deviendrait un
    -- baillon, et un fait nouveau se perdrait en croyant etre un doublon.
    -- FAUTE-A2-sql-16 (N1, 13.11) : deux appels simultanés (deux onglets qui appellent
    -- `notify` à 50 ms d'écart) lisaient tous deux « rien » puis inséraient tous deux.
    -- Un verrou consultatif sur le SENS de l'avis sérialise le « chercher puis écrire ».
    perform pg_advisory_xact_lock(hashtext('notification_upsert'),
      hashtext(concat_ws(chr(31), p_empfaenger::text, p_typ, p_titel, coalesce(p_text, ''), coalesce(p_ziel::text, ''))));
    select x.id into v_id from public.notifications x
     where x.empfaenger_id = p_empfaenger
       and x.typ = p_typ
       and x.titel = p_titel
       and x.text is not distinct from p_text
       and x.ziel is not distinct from p_ziel
       and x.quelle_id is null
       and x.gelesen_am is null
       and x.zurueckgezogen_am is null
     order by x.created_at desc
     limit 1;
    if v_id is not null then
      -- rien ne s ecrit : l avis garde son age, comme pour une reemission
      -- a l identique de la branche ci-dessous.
      return v_id;
    end if;
    insert into public.notifications
      (empfaenger_id, an, typ, prioritaet, titel, text, ziel, absender_id, push_gesendet_am, push_ergebnis)
    values (p_empfaenger, v_an, p_typ, p_prioritaet, p_titel, p_text, p_ziel, p_absender, v_gesendet, v_ergebnis)
    returning id into v_id;
    return v_id;
  end if;
  insert into public.notifications as n
    (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id, push_gesendet_am, push_ergebnis)
  values (p_empfaenger, v_an, p_typ, p_prioritaet, p_titel, p_text, p_ziel, p_quelle_id, p_absender, v_gesendet, v_ergebnis)
  on conflict (empfaenger_id, quelle_id) where quelle_id is not null
  do update set
    -- 20261130010000 : une adresse déjà posée (dispo:…, ma:…, konto:…) ne bouge jamais ; une ligne restée sans
    -- adresse la reçoit quand elle est RÉÉMISE pour de bon (contenu changé : c'est alors une cloche neuve, datée de now()).
    an = coalesce(n.an, excluded.an),
    typ = excluded.typ,
    prioritaet = excluded.prioritaet,
    titel = excluded.titel,
    text = excluded.text,
    ziel = excluded.ziel,
    absender_id = excluded.absender_id,
    created_at = now(),
    gelesen_am = null,
    bestaetigt_am = null,
    zurueckgezogen_am = null,
    -- FAUTE-A2-sql-17 (N2, 13.11) : un avis CHANGÉ repart aussi non refusé, comme
    -- glocke_senden (20261107170000 l.484), uk_fristen_glocken et uk_bedarf_fuehren.
    abgelehnt_am = null,
    ablehnung_grund = null,
    push_gesendet_am = v_gesendet,
    push_ergebnis = v_ergebnis,
    push_versuche = 0,
    push_naechster_versuch = null,
    push_beansprucht_bis = null,
    push_rest = null
  where (n.typ, n.prioritaet, n.titel, n.text, n.ziel)
        is distinct from (excluded.typ, excluded.prioritaet, excluded.titel, excluded.text, excluded.ziel)
     or (n.zurueckgezogen_am is not null   -- 20261124030000 n°1064b : sous la clé, plus de résurrection à l'identique
         and not coalesce((select c.value ->> 'glocke:keine_auferstehung_1064' = 'an'
                             from public.app_config c where c.key = 'read_from'), false))
  returning n.id into v_id;
  if v_id is null then
    -- reemission a l identique : rien n est ecrit, l avis garde son age
    select x.id into v_id from public.notifications x
     where x.empfaenger_id = p_empfaenger and x.quelle_id = p_quelle_id;
  end if;
  return v_id;
end $$;

-- droits : inchangés (20260925090000 l.232-233), redits pour un rejeu.
revoke execute on function public.notification_upsert(uuid, text, public.notification_prioritaet, text, text, jsonb, text, uuid, boolean) from public, anon, authenticated;
grant execute on function public.notification_upsert(uuid, text, public.notification_prioritaet, text, text, jsonb, text, uuid, boolean) to service_role;

-- ③ REPRISE : 7 jours, non lues, non retirées, hors push_probe. Rien d'autre que « an ».
do $$
declare
  v_alt text := coalesce(current_setting('josan.intern', true), '');
  v_n   int;
begin
  perform set_config('josan.intern', 'on', true);
  update public.notifications n
     set an = 'konto:' || n.empfaenger_id::text
   where n.an is null
     and n.empfaenger_id is not null
     and n.typ <> 'push_probe'
     and n.gelesen_am is null
     and n.zurueckgezogen_am is null
     and n.created_at > now() - interval '7 days'
     and not exists (select 1 from public.notification_gelesen g where g.notification_id = n.id);
  get diagnostics v_n = row_count;
  perform set_config('josan.intern', v_alt, true);
  raise notice 'HF-GLOCKE-AN-ZENTRAL : % ligne(s) reprise(s)', v_n;
end $$;
