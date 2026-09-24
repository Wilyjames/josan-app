-- =============================================================================
--  BLOC 13 — L'EINSATZLEITUNG RÉPOND À LA QUESTION DU LOHNBÜRO, ET À RIEN
--  D'AUTRE DANS LA PAIE.
--
--  CE QUI EST MESURÉ (24.09.2026, tour 5 du bloc BE, BEWEIS-BE-einsatzleiter
--  .jsonl, ancre einsatzleiter-durch-klaerung-lohn). L'écran « Durchführung ›
--  Klärungen des Lohnbüros » (DurchfuehrungBoard.jsx:411-440) offre à
--  l'Einsatzleitung « 💬 Antworten » sur le cas « M03 Camille Perrin ·
--  BE-LOHN-S68 » (statut « Frage gesendet »). La réponse part par
--  `lohnKlaerungRepository.antworten` (lohn/klaerung.js:541-556), que la garde
--  de l'app laisse passer au titre du domaine `durchfuehrung`
--  (klaerung.js:716-721, `torWache("lohn", { je: { antworten:
--  "durchfuehrung" } })`). 240 s plus tard le cas est toujours là, toujours
--  « Frage gesendet », et l'écran a dit : « Kollision: state:lohnklaerung ».
--
--  CE N'ÉTAIT PAS UNE COLLISION. `state:lohnklaerung` est une clé de paie
--  (`app_state_ist_lohn`, 20260912130000) ; depuis Q23 (20260902190000),
--  l'Einsatzleitung la LIT (`lohn.select`) et ne l'ÉCRIT pas (`lohn.write` :
--  administrator, geschaeftsfuehrung, lohn). La policy `app_state_aendern`
--  (`using app_state_schreibbar(key)`) filtre donc la ligne : l'UPDATE du
--  compare-and-swap touche ZÉRO ligne, sans erreur, et le client
--  (src/supabase.js:240-247) lit « zéro ligne » comme « quelqu'un a écrit
--  entre-temps ». La file (`mitWiederholung`, storage.js) rejoue dix fois,
--  relit à chaque fois une version inchangée, et rend l'erreur.
--
--  DEUX DÉCISIONS SE CONTREDISAIENT, ET CETTE MIGRATION LES CONCILIE SANS EN
--  DÉFAIRE AUCUNE : le Wortlaut (Bloc 13) veut que l'Einsatzleitung réponde
--  aux questions du Lohnbüro ; Q23 veut qu'elle ne réécrive pas la paie.
--  L'Einsatzleitung reçoit donc un droit NEUF et ÉTROIT,
--  `lohnklaerung.antworten`, qui ouvre la SEULE clé `state:lohnklaerung` (et
--  son double `demo:`) ; un trigger n'y laisse passer, pour qui n'a pas
--  `lohn.write`, qu'UN geste : UN cas, et un seul, passe de « Frage
--  gesendet » à « Antwort erhalten », avec une réponse non vide, sans
--  qu'aucun autre champ de ce cas ni aucun autre cas ne change. Seul le
--  numéro qui NAÎT est admis, et seulement là où `nummeriert`
--  (klaerung.js:140-165) en poserait un : sur un cas qui n'en porte pas de
--  valide, et au format « K-AAAA-MM-NNN ». Elle ne crée aucun cas, n'en
--  retire aucun, n'en tranche aucun, n'en libère aucun, n'en écarte aucun ;
--  elle ne crée pas la clé, ne la renomme pas, ne l'efface pas. `lohn.write`
--  ne bouge pas : l'Einsatzleitung n'écrit toujours ni les taux, ni les
--  bulletins, ni aucune autre clé de paie.
--
--  RELU EN AUDITEUR LE 24.09, TROIS PORTES DE PLUS QUE LE PREMIER JET :
--   ① LE NOM DE LA LIGNE. `authenticated` a le droit UPDATE sur la colonne
--     `key` (mesuré au staging, information_schema.column_privileges). Dès
--     que le prédicat d'écriture laisse l'Einsatzleitung toucher la ligne,
--     un `update … set key = 'state:x' where key = 'state:lohnklaerung'`
--     passait la policy (écrire `state:x` vaut le lire) et le premier jet ne
--     jugeait que le NOUVEAU nom : la clé des cas disparaissait sous un autre
--     nom. L'inverse (renommer une clé à soi en `state:lohnklaerung` quand
--     elle manque) comparait l'ancienne valeur d'une AUTRE clé. Le trigger
--     juge donc l'ancien ET le nouveau nom, et refuse tout renommage.
--   ② L'EFFACEMENT. Aucune policy DELETE n'existe sur app_state (mesuré au
--     staging) : personne n'efface aujourd'hui. Le trigger le refuse quand
--     même à qui n'a que ce droit-ci, pour que l'étroitesse ne dépende pas
--     d'une policy qu'on ajouterait demain.
--   ③ LE SERVEUR. Le premier jet ne laissait passer que l'écriture SANS JWT ;
--     un appel `service_role` par REST (il porte des claims, sans
--     `user_role`) aurait été refusé sur cette clé, alors qu'il l'écrivait
--     librement la veille. Il passe, comme avant : « rien d'autre ne change ».
--
--  PUIS RELU CONTRADICTOIREMENT (droits et secrets, 24.09), TROIS PORTES DE PLUS :
--   ④ LA VERSION. Le trigger ne jugeait que `key` et `value` : une écriture
--     sans aucun cas changé mais avec `version = 9007199254740993` (ou
--     reculée, ou au plafond du bigint) passait la chaîne entière. Seuls
--     « inchangée » (upsert) et « +1 » (compare-and-swap) passent ;
--     `updated_at` est posé par le serveur.
--   ⑤ LE NUMÉRO QUI NAÎT n'est porté par aucun autre cas (« jamais deux
--     fois le même », klaerung.js:110).
--   ⑥ LES CHAMPS LIBRES sont des textes bornés : réponse 20000 signes,
--     `antwortVon` 200, `antwortTs` 40.
--
--  PUIS RELU PAR LE CORRECTEUR (24.09), DEUX AJUSTEMENTS :
--   ⑦ UN NUMÉRO « VALIDE » EST CELUI QUE `nummeriert` GARDE. `nummerLauf`
--     (klaerung.js:133-136) lit « K-2026-10-000 » comme AUCUN numéro (compteur
--     0) et le remplace ; le premier jet le tenait pour valide et aurait
--     refusé, à chaque essai, la réponse d'une liste qui en porte un. La forme
--     exige donc un compteur non nul, des deux côtés.
--   ⑧ UN REFUS DIT SON MOTIF : réponse vide, réponse trop longue, cas qui
--     n'attend pas de réponse, deux cas d'un coup, autre champ touché, chacun
--     sa phrase.
--
--  LES QUATRE COLONNES DE LA LIGNE SONT JUGÉES (mesuré au staging le 24.09 :
--  key, value, updated_at, version, et `authenticated` a UPDATE sur les
--  quatre) : `key` ne change pas (①), `value` ne change que de la réponse,
--  `version` reste ou fait +1 (④), `updated_at` est posé par le serveur.
--
--  C'EST UN DROIT : Wilfrid l'a accordé le 24.09, mot pour mot « corrige et
--  fait selon tn vorschlag ». Mesuré au banc PGlite
--  (src/modules/lohn/__tests__/lohnklaerung-antwort-der-einsatzleitung-rls.test.js,
--  double application, et la chaîne RLS + trigger jouée sous le rôle
--  `authenticated`). L'application à un monde est un geste de la session
--  principale : scripts/v10/balayage/migration-anwenden.mjs.
--
--  IDEMPOTENTE : `on conflict do nothing`, `create or replace function`,
--  `revoke`/`grant`, `drop trigger if exists` puis `create trigger`.
-- =============================================================================

-- ORDRE : LA PORTE D'ABORD, LE DROIT ENSUITE, LE PRÉDICAT EN DERNIER. Chaque
-- étape ne fait que fermer tant que la dernière n'est pas posée : le trigger
-- seul ne restreint que ce qui passe déjà, le droit seul n'est lu par aucun
-- prédicat. Une application interrompue (la porte SQL envoie le fichier d'un
-- bloc) laisse donc le monde au moins aussi fermé que la veille, jamais
-- ouvert sans sa porte.

-- 1) LA PORTE RÉSEAU DU GESTE : ce que `lohnklaerung.antworten` permet, et
--    rien de plus. Un prédicat de policy juge une CLÉ ; seul un trigger voit
--    l'ancienne ET la nouvelle ligne (même raisonnement que S35,
--    20260905093000).
create or replace function public.lohnklaerung_nur_die_antwort()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_claims  text := coalesce(current_setting('request.jwt.claims', true), '');
  v_alt_key text;
  v_neu_key text;
  v_alt_text text;
  v_alt jsonb;
  v_neu jsonb;
  v_a jsonb;
  v_b jsonb;
  v_i int;
  v_geaendert int := 0;
  -- Les quatre champs qu'écrit `antworten` (klaerung.js:547-548), et eux seuls.
  v_antwortfelder constant text[] := array['antwort', 'antwortVon', 'antwortTs', 'status'];
  -- La forme d'un numéro valide : NUMMER_RE de klaerung.js:118, ET un compteur
  -- non nul, comme `nummerLauf` (klaerung.js:133-136) qui lit « -000 » comme
  -- aucun numéro (⑦).
  v_nummer_form constant text := '^K-[0-9]{4}-[0-9]{2}-(?=[0-9]*[1-9])[0-9]{3,}$';
begin
  if tg_op <> 'INSERT' then v_alt_key := public.app_state_grundschluessel(old.key); end if;
  if tg_op <> 'DELETE' then v_neu_key := public.app_state_grundschluessel(new.key); end if;

  -- LIBRE, comme la veille : toute ligne qui n'est pas celle des cas, ni
  -- avant ni après l'écriture (le cas de toutes les autres clés, jugé d'abord
  -- et sans autre requête) ;
  if v_alt_key is distinct from 'state:lohnklaerung' and v_neu_key is distinct from 'state:lohnklaerung' then
    if tg_op = 'DELETE' then return old; end if;
    return new;
  end if;
  -- … les écritures sans JWT (migrations, semis, porte SQL) ; le service_role
  -- (③) ; le Lohnbüro, la direction et l'administration (lohn.write).
  if v_claims = ''
     or coalesce(nullif(v_claims, '')::jsonb ->> 'role', '') = 'service_role'
     or public.authorize('lohn.write') then
    if tg_op = 'DELETE' then return old; end if;
    return new;
  end if;

  if not public.authorize('lohnklaerung.antworten') then
    raise exception 'Keine Berechtigung — die Klärungsfälle schreibt das Lohnbüro'
      using errcode = '42501';
  end if;
  -- ② Effacer la clé, c'est retirer tous les cas d'un coup.
  if tg_op = 'DELETE' then
    raise exception 'Keine Berechtigung — die Einsatzleitung löscht keine Klärungsfälle'
      using errcode = '42501';
  end if;
  -- ① Renommer la ligne, c'est l'effacer sous son nom (ou en fabriquer une).
  if tg_op = 'UPDATE' and new.key is distinct from old.key then
    raise exception 'Keine Berechtigung — die Einsatzleitung benennt keine Klärungsfälle um'
      using errcode = '42501';
  end if;
  -- ④ La VERSION est le verrou du compare-and-swap de TOUS les postes
  --    (src/supabase.js:242 écrit `version: erwartung.v + 1` ; l'upsert de
  --    repli ne la touche pas). Reculée, elle laisse passer l'écriture périmée
  --    d'un autre poste du Lohnbüro ; portée au-delà de 2^53 (aucun navigateur
  --    ne relit sa valeur exacte) ou au plafond du bigint, chaque écriture du
  --    Lohnbüro sur cette clé tombe en « Kollision » : plus de cas tranché,
  --    plus de Freigabe du mois. Seuls « inchangée » et « +1 » sont une
  --    réponse. L'horodatage de la ligne est celui du serveur.
  if tg_op = 'UPDATE' then
    if new.version is distinct from old.version and new.version is distinct from old.version + 1 then
      raise exception 'Keine Berechtigung — die Einsatzleitung verstellt die Version der Klärungsfälle nicht'
        using errcode = '42501';
    end if;
    new.updated_at := now();
  end if;
  -- UPSERT : PostgREST fait tourner le trigger en INSERT avant de découvrir le
  -- conflit, `old` y est vide — on relit la ligne existante (piège mesuré au
  -- banc de S35). Le conflit refait ensuite passer la ligne ici en UPDATE.
  v_alt_text := case when tg_op = 'UPDATE' then old.value
                     else (select s.value from public.app_state s where s.key = new.key) end;
  if v_alt_text is null then
    raise exception 'Keine Berechtigung — die Einsatzleitung beantwortet eine offene Frage des Lohnbüros, sie legt keinen Klärungsfall an'
      using errcode = '42501';
  end if;
  begin
    v_alt := v_alt_text::jsonb;
    v_neu := new.value::jsonb;
  exception when others then
    raise exception 'Keine Berechtigung — die Klärungsfälle sind nicht lesbar, es wird nichts geschrieben'
      using errcode = '42501';
  end;
  -- Le DOCUMENT ENTIER est comparé, case par case, à sa place : ni ajout, ni
  -- retrait, ni déplacement.
  if jsonb_typeof(v_alt) is distinct from 'array' or jsonb_typeof(v_neu) is distinct from 'array'
     or jsonb_array_length(v_alt) <> jsonb_array_length(v_neu) then
    raise exception 'Keine Berechtigung — die Einsatzleitung beantwortet eine Frage, sie fügt keinen Fall hinzu und entfernt keinen'
      using errcode = '42501';
  end if;
  for v_i in 0 .. jsonb_array_length(v_neu) - 1 loop
    v_a := v_alt -> v_i;
    v_b := v_neu -> v_i;
    -- Le numéro qui NAÎT est admis, là où `nummeriert` le poserait : l'ancien
    -- cas n'en porte pas de valide, le nouveau en porte un au bon format. Un
    -- numéro valide qui CHANGE ne l'est pas.
    if jsonb_typeof(v_a) = 'object' and jsonb_typeof(v_b) = 'object'
       and coalesce(btrim(v_a ->> 'nummer'), '') !~ v_nummer_form
       and coalesce(btrim(v_b ->> 'nummer'), '') ~ v_nummer_form then
      -- ⑤ « Jamais deux fois le même » (klaerung.js:110) : le numéro qui naît
      -- n'est porté par aucun autre cas, ni ancien ni né dans la même écriture.
      if (select count(*) from jsonb_array_elements(v_neu) e
           where jsonb_typeof(e) = 'object'
             and btrim(e ->> 'nummer') = btrim(v_b ->> 'nummer')) <> 1 then
        raise exception 'Keine Berechtigung — eine Fallnummer wird nicht doppelt vergeben'
          using errcode = '42501';
      end if;
      v_a := v_a || jsonb_build_object('nummer', v_b -> 'nummer');
    end if;
    continue when v_a = v_b;
    v_geaendert := v_geaendert + 1;
    -- ⑧ Chaque refus dit son motif.
    if v_geaendert > 1 then
      raise exception 'Keine Berechtigung — die Einsatzleitung beantwortet eine offene Frage nach der anderen, nicht zwei Fälle auf einmal'
        using errcode = '42501';
    end if;
    if jsonb_typeof(v_a) is distinct from 'object' or jsonb_typeof(v_b) is distinct from 'object'
       or (v_a ->> 'id') is distinct from (v_b ->> 'id')
       or (v_a ->> 'status') is distinct from 'Frage gesendet'
       or (v_b ->> 'status') is distinct from 'Antwort erhalten' then
      raise exception 'Keine Berechtigung — die Einsatzleitung beantwortet nur eine offene Frage (« Frage gesendet » → « Antwort erhalten »)'
        using errcode = '42501';
    end if;
    if jsonb_typeof(v_b -> 'antwort') is distinct from 'string'
       or (v_b ->> 'antwort') !~ '[^[:space:]]' then
      raise exception 'Keine Berechtigung — die Antwort ist Pflicht'
        using errcode = '42501';
    end if;
    -- ⑥ Les champs libres restent des textes bornés : la clé des cas est
    --    lue en entier par chaque poste de la paie.
    if length(v_b ->> 'antwort') > 20000 then
      raise exception 'Keine Berechtigung — die Antwort ist zu lang (höchstens 20000 Zeichen)'
        using errcode = '42501';
    end if;
    if jsonb_typeof(v_b -> 'antwortVon') is distinct from 'string'
       or length(v_b ->> 'antwortVon') > 200
       or jsonb_typeof(v_b -> 'antwortTs') is distinct from 'string'
       or length(v_b ->> 'antwortTs') > 40
       or (v_a - v_antwortfelder) is distinct from (v_b - v_antwortfelder) then
      raise exception 'Keine Berechtigung — die Einsatzleitung beantwortet genau eine offene Frage des Lohnbüros und ändert sonst nichts'
        using errcode = '42501';
    end if;
  end loop;
  return new;
end $$;

comment on function public.lohnklaerung_nur_die_antwort() is
  'Bloc 13 / Q23 : qui n a pas lohn.write mais lohnklaerung.antworten (l Einsatzleitung) ne peut, sur '
  'state:lohnklaerung (et demo:), que faire passer UN cas de « Frage gesendet » a « Antwort erhalten », '
  'avec une reponse non vide et des textes bornes. Rien d autre ne change : ni un autre champ, ni un autre '
  'cas, ni la version (inchangee ou +1), ni l horodatage (pose par le serveur). Seul un numero qui nait '
  'est admis, au format K-AAAA-MM-NNN (compteur non nul), unique, sur un cas qui n en porte pas de valide. '
  'Ni creation, ni renommage, ni effacement de la cle. Sans JWT (migrations, semis, porte SQL), '
  'service_role et lohn.write : libres, comme la veille.';

-- Une fonction `security definer` est un droit (audit du 12.09) : celle-ci ne
-- s'appelle que comme trigger, et même ainsi personne d'autre que les comptes
-- connectés et le serveur ne la reçoit.
revoke all on function public.lohnklaerung_nur_die_antwort() from public;
revoke all on function public.lohnklaerung_nur_die_antwort() from anon;
grant execute on function public.lohnklaerung_nur_die_antwort() to authenticated, service_role;

drop trigger if exists trg_20_lohnklaerung_nur_die_antwort on public.app_state;
create trigger trg_20_lohnklaerung_nur_die_antwort
  before insert or update or delete on public.app_state
  for each row execute function public.lohnklaerung_nur_die_antwort();

-- 2) LE DROIT ÉTROIT, à l'Einsatzleitung seule (Bloc 13 la nomme).
insert into public.role_permissions (rolle, permission) values
  ('einsatzleiter', 'lohnklaerung.antworten')
on conflict do nothing;

-- 3) LE PRÉDICAT D'ÉCRITURE : une branche neuve pour la seule clé des cas de
--    Klärung, AVANT la branche générale de la paie (un CASE rend la première
--    branche vraie, et `state:lohnklaerung` satisfait aussi
--    `app_state_ist_lohn`). Les autres branches sont celles du 13.09
--    (20260913110000), inchangées, dans le même ordre.
create or replace function public.app_state_schreibbar(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select case when public.app_state_grundschluessel(p_key) = 'app:ui'
                   then public.authorize('anzeige.write')
              when public.app_state_grundschluessel(p_key) = 'state:verwaltung'
                   then public.authorize('verwaltung.write')
              when public.app_state_grundschluessel(p_key) = 'state:lohnklaerung'
                   then public.authorize('lohn.write') or public.authorize('lohnklaerung.antworten')
              when public.app_state_ist_lohn(p_key)   then public.authorize('lohn.write')
              else public.app_state_lesbar(p_key) end;
$$;

comment on function public.app_state_schreibbar(text) is
  'Qui peut ECRIRE cette cle de app_state. « app:ui » : seul le master (anzeige.write). '
  '« state:verwaltung » : verwaltung.write. « state:lohnklaerung » : lohn.write, ou '
  'lohnklaerung.antworten (l Einsatzleitung, Bloc 13), que le trigger '
  'trg_20_lohnklaerung_nur_die_antwort restreint a la seule reponse a une question ouverte. '
  'Les autres cles de paie : lohn.write. Le reste : comme la lecture.';
