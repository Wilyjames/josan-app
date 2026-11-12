-- =============================================================================
-- M2.chef-serveur-2 · 12.11.2026 · L28 (audit Lohn 1111, docs/AUDIT-1111/lohn.md:60 ;
-- ancien AUDIT-BUSINESS GESAMT-K4 G43) — LE PONT maId → mitarbeiter.id CHOISIT
-- AU HASARD ENTRE HOMONYMES.
-- =============================================================================
-- CONSTAT : lohn_ma_uuid (seule définition : 20260912170000 l.122-136, jamais
--  redéfinie ni greffée) cherche `source_key = ref OR id = ref OR lower(name) =
--  lower(ref)`, trie sur source_key, id, puis deleted_at SEULEMENT, limit 1.
--  Elle ne regarde ni `aktiv` ni l'ambiguïté : entre un ancien (aktiv=false) et
--  un actif du même nom, le premier venu gagne ; entre deux actifs du même nom,
--  idem. Appelants (tous SECURITY DEFINER, colonne cible `mitarbeiter_id`
--  NULLABLE partout, FK vers mitarbeiter) :
--    buero_tag_nicht_doppelt()        trigger trg_12_kein_doppelter_tag (buero_zeiten)
--    kvs_lohnabschluss(…)             miroir state:lohnabschluss (clé = maId OU NOM)
--    kvs_lohnsaetze(…), lohnsatz_schreiben(jsonb), lohnsaetze_uebernehmen()
--    reprise_lohn_buero_aus_kv(text)  reprise unique
--  Aucun appel dans src/ (stammdatenTabellen.js:79 : commentaire).
--
-- CE QUE CE FICHIER POSE : une GREFFE de lohn_ma_uuid (pg_get_functiondef +
--  replace, motif exact une fois, marque /* 20261111429530 */). Une greffe
--  plutôt qu'un create or replace complet : le corps d'aujourd'hui reste le
--  texte servi en AUS, on ne le recopie pas. Le motif est la clause
--  `where r.ref is not null` ; on y ajoute un filtre :
--   AUS (read_from["lohn.ma_uuid_eindeutig"] absent ou ≠ 'ein') : le filtre est
--     vrai, la fonction rend mot pour mot ce qu'elle rend aujourd'hui ;
--   EIN : seule la fiche CHOISIE passe, choisie ainsi :
--     1. identité exacte (source_key, puis id) : elle gagne toujours, active ou
--        non (la paie d'un parti se ferme encore sous son maId) ;
--     2. sinon le NOM, par étage : fiche active non supprimée, puis inactive
--        non supprimée, puis supprimée ; on prend le premier étage non vide ;
--        s'il compte UNE fiche → elle ; s'il en compte plusieurs → NULL (aucun
--        choix au hasard).
--  NULL plutôt qu'une erreur : tous les appelants l'acceptent (colonnes
--  nullables ; le trigger buero « un homme inconnu ne se juge pas ») ; une
--  erreur ferait échouer l'écriture KV entière du miroir (state:lohnabschluss,
--  state:lohnsaetze) — une écriture légitime cassée.
--  Rien d'autre ne bouge (volatilité, DEFINER, search_path, grants, commentaire).
-- Fiche : docs/schalter/lohn-ma-uuid-eindeutig.md
-- Banc  : src/__tests__/zero-l28-1111/l28-lohn-ma-uuid-pglite.test.js
-- ROLLBACK :
--   update public.app_config set value = value - 'lohn.ma_uuid_eindeutig' where key = 'read_from';
--   -- (complet) replace inverse du motif ci-dessous.
-- =============================================================================

do $do$
declare
  v_def text := (select pg_get_functiondef(to_regprocedure('public.lohn_ma_uuid(text)')));
  v_alt text := 'where r.ref is not null';
  v_neu text := 'where r.ref is not null'
    || E'\n     and (coalesce((select c.value ->> ''lohn.ma_uuid_eindeutig'' from public.app_config c'
    || E'\n                     where c.key = ''read_from'' and jsonb_typeof(c.value) = ''object''), '''') <> ''ein''   /* 20261111429530 L28 */'
    || E'\n          or m.id = coalesce('
    || E'\n               (select i.id from public.mitarbeiter i'
    || E'\n                 where i.source_key = r.ref or i.id::text = r.ref'
    || E'\n                 order by (i.source_key = r.ref) desc, i.deleted_at nulls first'
    || E'\n                 limit 1),'
    || E'\n               (select case when count(*) = 1 then (array_agg(k.id))[1] end'
    || E'\n                  from (select n.id, rank() over (order by (n.deleted_at is null and coalesce(n.aktiv, true)) desc,'
    || E'\n                                                           (n.deleted_at is null) desc) as rg'
    || E'\n                          from public.mitarbeiter n'
    || E'\n                         where lower(n.name) = lower(r.ref)) k'
    || E'\n                 where k.rg = 1)))';
  v_n   int;
begin
  if v_def is null then
    raise notice 'L28 : lohn_ma_uuid fehlt in dieser Welt, unveraendert';
    return;
  end if;
  if position('/* 20261111429530 L28 */' in v_def) > 0 then return; end if;   -- rejouable
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n <> 1 then
    raise exception 'L28 : motif de lohn_ma_uuid trouvé % fois (attendu 1)', v_n;
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
