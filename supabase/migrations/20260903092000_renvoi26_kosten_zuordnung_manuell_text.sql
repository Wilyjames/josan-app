-- =============================================================================
-- 20260903092000_renvoi26_kosten_zuordnung_manuell_text.sql
-- RENVOI #26 — LA RPC ATTENDAIT DES UUID, L'APPLICATION LUI ENVOYAIT « kp-1 ».
-- 03.09.2026 — WILFRID TRANCHE (renvoi #26) : « tout ce qui doit encore être
-- tranché se tranche selon ta recommandation, et tu implémentes tout ».
-- =============================================================================
--
--  CE QUI L'A FAIT NAÎTRE, mesuré aux deux bouts.
--
--  Au SERVEUR (supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql
--  l.228) : `kosten_zuordnung_manuell(p_zuordnung uuid, p_baustelle uuid,
--  p_client_request_id text)`.
--
--  Chez L'APPELANT (src/modules/statistik/repository.js l.250, lecture seule) :
--      rpc("kosten_zuordnung_manuell", { p_zuordnung: args.kostenId,
--          p_baustelle: r.baustelle, p_client_request_id: uid() })
--  · `args.kostenId` est la clef du KV — « kp-1 », « kp-5 », « kp-6 » sont dans
--    le jeu de démonstration du même fichier (l.298, l.305-307) ;
--  · `r.baustelle` est le NOM du chantier, tel que le KV vient de l'écrire —
--    « Karlsruhe Gbf » (l.306), pas un identifiant.
--  Deux textes, donc, contre deux uuid. La RPC ne pouvait que refuser : ni
--  « kp-1 » ni « Karlsruhe Gbf » ne se castent en uuid, et PostgREST renvoie
--  une erreur d'invocation avant même que le corps de la fonction s'exécute.
--
--  CE QUE ÇA CACHAIT. Le 02.09, un correctif a fait partir la Baustelle choisie
--  AVEC la RPC — le commentaire de l'appelant le raconte : jusque-là « la
--  Zuordnung manuelle n'atteignait JAMAIS le serveur sous dualSchreiben, et le
--  KV restait seul à porter le chantier ». Le correctif a bien envoyé la valeur ;
--  il ne pouvait pas savoir que la signature ne saurait pas la lire. Le défaut
--  s'est donc DÉPLACÉ, du silence au refus — c'est un progrès, ce n'est pas la
--  réparation.
--
-- =============================================================================
--  CE QUE CETTE MIGRATION FAIT — ET LES DEUX CHOIX QU'ELLE TRANCHE EN CLAIR
-- =============================================================================
--
--  Elle donne à la RPC une signature TEXTE, et lui apprend à résoudre elle-même
--  ce qu'on lui tend : un uuid reste un uuid, une clef du KV devient l'uuid
--  qu'elle désigne, un nom de chantier devient le chantier qui le porte.
--
--  CHOIX 1 — UNE SEULE FONCTION, PAS DEUX. On ne pose PAS une surcharge à côté
--  de la version uuid : PostgREST choisit une fonction par le NOM de ses
--  paramètres, et deux fonctions portant `p_zuordnung`/`p_baustelle` avec des
--  types différents le laissent sans candidat (PGRST203, « could not choose the
--  best candidate function »). Ajouter une surcharge aurait donc cassé aussi
--  l'appel qui marchait. L'ancienne signature est déposée, la neuve la remplace
--  — et elle accepte tout ce que l'ancienne acceptait, puisqu'un uuid écrit en
--  texte est reconnu et casté. Conséquence à savoir, écrite plutôt que
--  découverte : un appelant SQL qui passait des variables `uuid` doit désormais
--  écrire `::text` (le dépôt n'en compte qu'un, scripts/db-test.mjs, qui passe
--  déjà ses paramètres en texte depuis JS).
--
--  CHOIX 2 — EN CAS D'AMBIGUÏTÉ, ELLE REFUSE. C'est la lecture la plus prudente
--  et elle mérite d'être dite : si DEUX chantiers vivants portent le même nom,
--  la fonction ne choisit pas — elle lève une erreur nommée. Deviner reviendrait
--  à imputer des euros à un chantier au hasard, et un coût mal imputé ne se voit
--  pas : il se lit comme un chiffre juste. On préfère un refus visible à une
--  rentabilité fausse. Même règle pour l'introuvable : rien n'est écrit, rien
--  n'est inventé, le message dit ce qui n'a pas été trouvé.
--
--  L'ORDRE DE RÉSOLUTION, pour chacun des deux arguments :
--   · `p_zuordnung` : uuid ? → tel quel. Sinon → `kosten_positionen.source_key`
--     (la colonne d'idempotence KV→tables, §6 du socle : c'est exactement là
--     qu'atterrit `neu.id`, cf. `eigeneKostenSpeichern` chez l'appelant), puis
--     la `kosten_zuordnungen` de cette position.
--   · `p_baustelle` : uuid ? → tel quel. Sinon `baustellen.source_key`, puis
--     `baustellen.name` — sur les chantiers NON supprimés seulement
--     (`deleted_at is null`) : réaffecter un coût à un chantier effacé serait
--     l'y perdre.
--
--  CE QU'ELLE NE CHANGE PAS : la garde `kosten.zuordnen` (Statistiker + Admin),
--  l'obligation d'une Baustelle (`22023` si elle manque), l'idempotence par
--  `client_request_id`, la trace `log_event('kosten.zuordnung_manuell', …)` et
--  le delta vers `agg_kosten_baustelle.sonstige` (trigger, inchangé). Les deux
--  RPC voisines — `kosten_zuordnung_bestaetigen` et `_ablehnen` — ne sont PAS
--  touchées : elles ne prennent qu'un `p_zuordnung`, et l'appelant leur envoie
--  la même clef texte. C'est le MÊME défaut, sur deux fonctions de plus ; il est
--  hors du renvoi #26, qui nomme `kosten_zuordnung_manuell`. Il est déposé en
--  `offen` plutôt que corrigé au passage : élargir un renvoi sans le dire, c'est
--  la façon dont un correctif devient une décision que personne n'a prise.
--
--  Idempotente : DROP … IF EXISTS + CREATE OR REPLACE. Double application
--  vérifiée au banc PGlite (scripts/db-test.mjs, section Y).
-- =============================================================================

-- 1) L'ancienne signature part. `if exists` : la seconde application ne trouve
--    plus rien à déposer et ne s'en plaint pas.
drop function if exists public.kosten_zuordnung_manuell(uuid, uuid, text);

-- 2) La signature qui accepte ce que l'application envoie réellement.
create or replace function public.kosten_zuordnung_manuell(
  p_zuordnung        text,
  p_baustelle        text,
  p_client_request_id text default null
)
returns public.kosten_zuordnungen
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_row       public.kosten_zuordnungen;
  v_zuordnung uuid;
  v_baustelle uuid;
  v_treffer   int;
  c_uuid constant text :=
    '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$';
begin
  if not public.authorize('kosten.zuordnen') then
    raise exception 'Keine Berechtigung (kosten.zuordnen)' using errcode = '42501';
  end if;
  if p_baustelle is null or btrim(p_baustelle) = '' then
    raise exception 'Baustelle für manuelle Zuordnung erforderlich' using errcode = '22023';
  end if;
  if p_zuordnung is null or btrim(p_zuordnung) = '' then
    raise exception 'Zuordnung für manuelle Zuordnung erforderlich' using errcode = '22023';
  end if;

  -- --- la Zuordnung : uuid, sinon clef du KV (kosten_positionen.source_key) ---
  if p_zuordnung ~ c_uuid then
    v_zuordnung := p_zuordnung::uuid;
  else
    select z.id into v_zuordnung
      from public.kosten_zuordnungen z
      join public.kosten_positionen k on k.id = z.kosten_position_id
     where k.source_key = p_zuordnung;
    if v_zuordnung is null then
      raise exception 'Zuordnung % nicht gefunden (weder UUID noch source_key einer kosten_position)',
        p_zuordnung using errcode = 'P0002';
    end if;
  end if;

  -- --- la Baustelle : uuid, sinon source_key, sinon NOM exact ---------------
  if p_baustelle ~ c_uuid then
    v_baustelle := p_baustelle::uuid;
  else
    select b.id into v_baustelle
      from public.baustellen b
     where b.source_key = p_baustelle and b.deleted_at is null;
    if v_baustelle is null then
      select count(*) into v_treffer
        from public.baustellen b
       where b.name = p_baustelle and b.deleted_at is null;
      if v_treffer = 0 then
        raise exception 'Baustelle % nicht gefunden (weder UUID noch source_key noch Name)',
          p_baustelle using errcode = 'P0002';
      end if;
      -- Choix 2 : on ne devine pas. Un coût imputé au mauvais chantier se lit
      -- comme un chiffre juste — un refus, lui, se voit.
      if v_treffer > 1 then
        raise exception 'Baustellenname % ist nicht eindeutig (% aktive Baustellen) — bitte UUID übergeben',
          p_baustelle, v_treffer using errcode = '21000';
      end if;
      select b.id into v_baustelle
        from public.baustellen b
       where b.name = p_baustelle and b.deleted_at is null;
    end if;
  end if;

  -- --- la décision, mot pour mot celle du 18.07 ------------------------------
  update public.kosten_zuordnungen
    set status = 'manuell', ziel_baustelle_id = v_baustelle,
        entschieden_von = auth.uid(), entschieden_am = now(),
        client_request_id = coalesce(client_request_id, p_client_request_id)
    where id = v_zuordnung
    returning * into v_row;
  if v_row.id is null then raise exception 'Zuordnung % nicht gefunden', p_zuordnung; end if;
  perform public.log_event('kosten.zuordnung_manuell', 'kosten_zuordnungen', v_row.id,
    jsonb_build_object('baustelle_id', v_baustelle, 'eingang', p_baustelle));
  return v_row;
end $$;

grant execute on function public.kosten_zuordnung_manuell(text, text, text) to authenticated, service_role;

comment on function public.kosten_zuordnung_manuell(text, text, text) is
  'Zuordnung manuelle d''un Kosten-Item à une Baustelle (Wortlaut §20). Renvoi #26, 03.09.2026 : la signature était (uuid, uuid, text) alors que le module Statistik envoie des clefs de KV (« kp-1 ») et des NOMS de chantier (« Karlsruhe Gbf ») — src/modules/statistik/repository.js:250. Elle accepte désormais du texte et résout elle-même : uuid tel quel, sinon source_key, sinon (pour la Baustelle) le nom exact d''un chantier non supprimé. Elle REFUSE plutôt que de deviner : nom introuvable ou nom porté par deux chantiers vivants → erreur nommée, aucune écriture. Une seule signature volontairement (une surcharge rendrait le choix de fonction ambigu côté PostgREST) : un appelant SQL passe donc ses uuid en ::text.';
