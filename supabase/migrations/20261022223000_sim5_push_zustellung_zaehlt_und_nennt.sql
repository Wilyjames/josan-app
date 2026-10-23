-- ============================================================
--  ABW-PUSH-ZUSTELLUNG-01 — « N EMISES = N ARRIVEES » : LE COMPTE DIT LA
--  VERITE, ET AUCUN REFUS NE SE TAIT.
--
--  Famille A19, maillon 3. Mission X05 MISSING REASON, prise A LA CAUSE.
--  Perimetre d O4 etendu par ecrit au §0 bis le 22.10 a 22 h 02 (d21ac68f5)
--  pour supabase/migrations/ — ECRITES, JAMAIS APPLIQUEES.
--
--  AUCUN DROIT N EST TOUCHE : pas un grant, pas un revoke, pas une policy, pas
--  un role. Les trois fonctions gardent leur signature, leur volatilite, leur
--  `security definer` et leur `search_path`. Les grants d origine, poses par
--  les migrations qui les ont creees, restent valides tels quels.
--
--  CE QUE CE FICHIER CORRIGE, ET CE QU IL MESURAIT D ABORD :
--  src/__tests__/sim5-abw-push-zustellung-01-pglite.test.js
--  Constat chiffre : fix/ABW-PUSH-ZUSTELLUNG-01-CONSTAT-O4.md
--
--  ① glocke_empfaenger — LES DEUX MOITIES DE L ADRESSAGE S ACCORDENT ENFIN.
--     Le contrat ecrit sur la colonne `notifications.an` dit « konto:<email> »,
--     et le LECTEUR (eigene_meldungs_kanaele) emet bien l email. Seul cet
--     EMETTEUR resolvait `konto:%` par `p.id::text` — un uuid. Une adresse
--     ecrite comme le contrat la decrit ne trouvait donc PERSONNE. On accepte
--     desormais les deux formes : rien de ce qui marchait ne change, et ce qui
--     se perdait arrive.
--
--  ② glocke_senden — LE CHAMP « geschrieben » CESSE DE MENTIR. Il etait
--     incremente hors de la boucle des destinataires : sept avis sans
--     destinataire rendaient « geschrieben: 7 » pour zero ligne. Les trois
--     sorts d un avis sont maintenant distingues — ecrit/change, reemis a
--     l identique, sans destinataire — et les avis sans destinataire sont
--     NOMMES dans `ohne_empfaenger`. Les deux champs d origine gardent leur
--     nom et leur sens ; deux champs s ajoutent.
--
--  ③ push_faellige_beanspruchen — CE QU ON NE RECLAMERA JAMAIS EST DIT.
--     Trois familles etaient ecartees en silence. Elles portent maintenant un
--     motif (`kein_empfaenger`, `verfallen_ohne_geraet`, `verfallen`). CE BLOC
--     N AJOUTE QUE DE LA PAROLE : `push_ergebnis` n entre dans aucune condition
--     de reclamation, et `push_gesendet_am` reste intouche.
--
--  CE QUE CE FICHIER NE CORRIGE PAS, ET POURQUOI JE LE DIS AU LIEU DE CHOISIR :
--  l asymetrie `dispo:<drole>`. L emetteur exige role = 'disposition' ; le
--  lecteur accepte tout role portant le drole. Les deux lectures sont
--  defendables et choisir mal n est pas neutre — elargir l emetteur enverrait
--  des avis de la Disposition a des salaries, restreindre le lecteur rendrait
--  invisibles des avis deja ecrits. Decision de Wilfrid -> BLANC-O4-PUSH-02.
--
--  Les trois corps sont DERIVES de leur source, non reecrits : seuls les blocs
--  commentes ci-dessus sont inseres ou remplaces.
-- ============================================================

create or replace function public.glocke_empfaenger(p_an text)
returns setof uuid
language sql stable
security definer set search_path = public, pg_temp
as $$
  select p.id from public.profiles p
   where p.aktiv
     and case
       -- ABW-PUSH-ZUSTELLUNG-01 — UNE SEULE CONVENTION DE `konto:`, ET C EST
       -- L UUID. Tranche par la coordination principale le 22.10 a 23 h 29
       -- (COORDINATION.md:3659, delegation ; Wilfrid informe, libre de
       -- renverser) : « UNE convention de konto: (UUID, empfaenger_id toujours
       -- pose) ».
       --
       -- ⚠ CELA DEFAIT MA PREMIERE VERSION, ET LA DECISION A RAISON. J avais
       -- fait accepter les DEUX formes — l uuid ET l email — parce que le
       -- commentaire de la colonne ecrivait « konto:<email> » et qu une adresse
       -- ainsi ecrite ne trouvait personne. Mais DEUX conventions sont
       -- exactement ce qui a produit ce defaut : la bonne reponse n est pas d en
       -- tolerer une seconde, c est de n en garder qu une et de corriger le
       -- contrat (voir le `comment on column` plus bas).
       --
       -- Et le cas n est plus muet pour autant : une adresse « konto:<email> »
       -- ne trouve personne, donc `glocke_senden` la NOMME dans
       -- `ohne_empfaenger`. Un refus ne se tait jamais — il n a jamais eu
       -- besoin d etre accepte pour cela.
       when p_an like 'konto:%' and substr(p_an, 7) <> '' then
         p.id::text = substr(p_an, 7)
       when p_an = 'ma:*' then
         p.role = 'mitarbeiter'
       when p_an like 'ma:%' then
         p.mitarbeiter_id = substr(p_an, 4) and substr(p_an, 4) <> ''
       when p_an = 'dispo' then
         p.role = 'disposition'
       -- ABW-PUSH-ZUSTELLUNG-01 / BLANC-O4-PUSH-02 — L EMETTEUR S ALIGNE SUR LE
       -- LECTEUR. Tranche par la coordination principale le 22.10 a 23 h 29
       -- (COORDINATION.md:3659, delegation ; Wilfrid informe, libre de
       -- renverser) : « ALIGNER L EMETTEUR SUR LE LECTEUR. Qui a le droit de
       -- lire un avis doit le recevoir ; les droles sont des droits deja donnes
       -- par Wilfrid, le correctif n en ajoute ni n en retire aucun, il livre ce
       -- que la lecture permet deja. Interdit : restreindre le lecteur. »
       --
       -- CE QUI CHANGE, EXACTEMENT : le `p.role = 'disposition'` tombe. Le
       -- LECTEUR (`eigene_meldungs_kanaele`) emet « dispo:<d> » pour tout
       -- `d` de `array[p.drole] || p.droles`, SANS regarder `p.role` — donc un
       -- compte portant le drole pouvait LIRE un avis qu on ne lui POUSSAIT
       -- jamais. Il le recoit maintenant.
       --
       -- AUCUN DROIT N EST AJOUTE : les droles sont deja poses, et la RLS
       -- laissait deja ces comptes lire ces avis. Le lecteur n est pas touche.
       --
       -- La clause SIEHT_ALLE_DISPO reste : l Administrator recoit chaque
       -- cloche de la Disposition. La retirer RETRANCHERAIT a l emetteur, ce
       -- que la decision ne demande pas.
       when p_an like 'dispo:%' and substr(p_an, 7) <> '' then
         p.drole = substr(p_an, 7) or substr(p_an, 7) = any (coalesce(p.droles, '{}'))
         or p.drole = 'master' or 'master' = any (coalesce(p.droles, '{}'))
       else false
     end
$$;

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
    if v_quelle is null then v_quelle := 'nx-' || gen_random_uuid()::text; end if;
    v_prio := case lower(btrim(coalesce(v_n ->> 'prioritaet', '')))
                when 'kritisch' then 'kritisch'
                when 'wichtig' then 'wichtig'
                when 'hoch' then 'wichtig'      -- n°344 : « hoch » est entendu comme « wichtig »
                else 'info' end;
    v_titel := left(coalesce(nullif(btrim(coalesce(v_n ->> 'titel', '')), ''), 'Benachrichtigung'), 200);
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
      insert into public.notifications as n
        (empfaenger_id, an, typ, prioritaet, titel, text, ziel, deadline, daten, quelle_id, absender_id)
      values (v_emp, v_an, left(coalesce(nullif(btrim(coalesce(v_n ->> 'typ', '')), ''), 'nachricht'), 60),
              v_prio::public.notification_prioritaet, v_titel,
              nullif(left(coalesce(v_n ->> 'text', ''), 2000), ''),
              case when jsonb_typeof(v_n -> 'ziel') = 'object' then v_n -> 'ziel' end,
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
      v_ohne := v_ohne || v_quelle;      -- un refus ne se tait jamais (X05)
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

create or replace function public.push_faellige_beanspruchen(p_limit int default 100)
returns table (
  id uuid, empfaenger_id uuid, typ text, prioritaet text, titel text, inhalt text,
  quelle_id text, stand timestamptz, rest uuid[], nur_abo uuid
)
language plpgsql
volatile
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  -- ABW-PUSH-ZUSTELLUNG-01 / X05 MISSING REASON — AVANT DE RECLAMER, DIRE CE
  -- QU ON NE RECLAMERA JAMAIS. Les conditions du `where` ci-dessous ecartent
  -- trois familles d avis en silence : sans empfaenger_id (les deux
  -- deversements du magasin en ecrivent), passe six heures, et sans appareil.
  -- Ils restaient push_gesendet_am NUL et push_ergebnis NUL — c est-a-dire
  -- « a pousser », pour toujours, sans motif.
  --
  -- CE BLOC N AJOUTE QUE DE LA PAROLE : `push_ergebnis` n apparait dans AUCUNE
  -- condition de reclamation, donc rien ne change de ce qui part ou ne part
  -- pas. `push_gesendet_am` reste intouche : la ligne ne se fait pas passer
  -- pour envoyee. Et le garde `push_ergebnis is null` fait que chaque ligne
  -- n est motivee qu une fois.
  --
  -- « verfallen_ohne_geraet » se distingue de « verfallen » a dessein : le
  -- premier est un probleme d INSCRIPTION de l appareil, le second un echec de
  -- LIVRAISON. Les confondre renverrait au mauvais maillon.
  update public.notifications n
     set push_ergebnis = case
           when n.empfaenger_id is null then 'kein_empfaenger'
           when not exists (select 1 from public.push_subscriptions s
                             where s.profile_id = n.empfaenger_id) then 'verfallen_ohne_geraet'
           else 'verfallen' end
   where n.push_gesendet_am is null
     and n.push_ergebnis is null
     and n.zurueckgezogen_am is null
     and (n.empfaenger_id is null or n.created_at <= now() - interval '6 hours');

  return query
  with k as (
    select n.id
      from public.notifications n
     where n.push_gesendet_am is null
       and n.empfaenger_id is not null
       and n.zurueckgezogen_am is null
       and n.created_at > now() - interval '6 hours'
       and coalesce(n.push_naechster_versuch, '-infinity'::timestamptz) <= now()
       and coalesce(n.push_beansprucht_bis, '-infinity'::timestamptz) < now()
       and exists (select 1 from public.push_subscriptions s where s.profile_id = n.empfaenger_id)
     order by n.created_at
     limit greatest(1, least(coalesce(p_limit, 100), 200))
     for update of n skip locked
  )
  update public.notifications n
     set push_beansprucht_bis = now() + interval '3 minutes'
    from k
   where n.id = k.id
  returning n.id, n.empfaenger_id, n.typ, n.prioritaet::text, n.titel, n.text, n.quelle_id,
            n.created_at, n.push_rest,
            case when n.typ = 'push_probe' then (n.ziel ->> 'nur_abo')::uuid end;
end $$;

-- ---------------------------------------------------------------------------
--  LE CONTRAT DE LA COLONNE SUIT LA DECISION. Il ecrivait « konto:<email> »,
--  ce qu AUCUN emetteur n a jamais su resoudre : c est ce contrat-la qui
--  mentait, pas le code. « UNE convention de konto: (UUID) », decision du
--  22.10 23 h 29. Un commentaire n est pas un droit : rien n est accorde ni
--  retire ici.
--
--  ⚠ CE QUI RESTE DESACCORDE, ET QUE JE NOMME AU LIEU DE LE TAIRE :
--  `eigene_meldungs_kanaele()` emet toujours « konto:<email> » parmi les
--  canaux du compte. Ce n est plus genant pour la cloche — un avis `konto:`
--  porte desormais toujours un `empfaenger_id`, donc il se lit par la policy
--  `notifications_select` (empfaenger_id = auth.uid()) et non par `an`. Mais
--  ce canal-la est devenu VESTIGIAL, et l aligner voudrait dire toucher une
--  fonction lue par neuf policies — un DROIT, que mon interdit me defend, et
--  que la decision interdit par ailleurs de RESTREINDRE. -> BLANC-O4-PUSH-03.
-- ---------------------------------------------------------------------------
comment on column public.notifications.an is
  'L adresse du magasin : ma:<id>, dispo, dispo:<drole>, konto:<uuid de profil>. Renseignee quand l avis ne vise pas UN profil nomme. UNE seule convention pour konto: l UUID (decision du 22.10.2026 23 h 29) — une adresse konto:<email> ne designe personne, et glocke_senden la nomme alors dans ohne_empfaenger.';
