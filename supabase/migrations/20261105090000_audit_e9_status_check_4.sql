-- =============================================================================
-- AUDIT 05.11.2026 · LOT E9 · AUD-BACK-G6-013 (suite d'E7/E8) — LES 4 COLONNES
-- « PROBABLES » D'E7 DONT L'INVENTAIRE A DONNÉ UNE LISTE FERMÉE, EN
-- CHECK … NOT VALID (docs/BUSINESS-AUDIT-20261104-E9/README.md).
-- =============================================================================
-- PRÉPARÉ, PAS APPLIQUÉ : la pose est une décision (coordination, staging puis
--  prod). Même règle qu'E3/E8 : NOT VALID, seulement là où le code n'écrit que
--  la liste.
--
-- ÉCRIVAINS (05.11.2026) :
--  · fahrgemeinschaft_probleme.typ — reprise du 12.09 ; KV : fgProblemRepository
--    .melden, borné par FG_PROBLEM_TYPEN (fahrgemeinschaft/repository.js, lot E9).
--    Colonne NOT NULL default 'sonstiges'.
--  · kaskaden.art — miroir kvs_kaskaden (state:kaskade_journal) ; un seul
--    écrivain client : lib/baustelleCascade.js (KASKADE_ART_BAUSTELLE) ; NULL
--    admis (`clean(art) || null`).
--  · lohn_exporte.art — reprise/miroir de state:lohnexporte ; un seul écrivain
--    client : LohnBereich.jsx#exportSpur (csv, datev, gesamt, pdf, excel) ;
--    NULL admis (colonne sans NOT NULL).
--  · dokumentationen.art — miroir kvs_dokumentationen ; l'art vient de
--    dokumentation/logic.js#periodeSpanne (PERIODEN) ; '?' = repli de la
--    reprise (coalesce(nullif(art, ''), '?')). Colonne NOT NULL.
--  Les miroirs écrivent ligne par ligne (exception → kv_spiegel_fehler) : une
--  fiche hors liste y partirait, les autres passent.
--
-- MESURÉ (lecture seule, coordinateur, 05.11.2026) — aucune valeur hors liste :
--  staging : fg-probleme adresse_pruefen/fahrer_ausgefallen/fahrzeug_problem 1
--  chacun ; kaskaden baustelle_geloescht 36 ; lohn_exporte 0 ligne ;
--  dokumentationen monat 25.  prod : fg-probleme 0 ; kaskaden
--  baustelle_geloescht 29 ; lohn_exporte 0 ; dokumentationen 0.
--
-- WAS : 4 CHECK … NOT VALID (lignes existantes non vérifiées ; toute ligne
--  insérée ou modifiée l'est). Rejouable (nom vérifié, un CHECK déjà validé
--  n'est jamais redescendu). AUCUN VALIDATE ici.
-- NICHT GEÄNDERT : keine Zeile, kein Recht, keine Rolle.
-- OPTIONAL danach : node scripts/status-check-e9-trocken.mjs (Messung), dann
--   --validate (die VALIDATE, auskommentiert, eine nach der anderen).
-- ROLLBACK :
--   alter table public.fahrgemeinschaft_probleme drop constraint if exists fahrgemeinschaft_probleme_typ_liste;
--   alter table public.kaskaden drop constraint if exists kaskaden_art_liste;
--   alter table public.lohn_exporte drop constraint if exists lohn_exporte_art_liste;
--   alter table public.dokumentationen drop constraint if exists dokumentationen_art_liste;
-- =============================================================================

do $$
declare
  c record;
begin
  for c in
    select * from (values
      ('fahrgemeinschaft_probleme', 'fahrgemeinschaft_probleme_typ_liste',
       $c$typ in ('sonstiges', 'adresse_pruefen', 'passagier_offen', 'fahrer_ausgefallen', 'fahrzeug_problem')$c$),
      ('kaskaden', 'kaskaden_art_liste',
       $c$art is null or art in ('baustelle_geloescht')$c$),
      ('lohn_exporte', 'lohn_exporte_art_liste',
       $c$art is null or art in ('csv', 'datev', 'gesamt', 'pdf', 'excel')$c$),
      ('dokumentationen', 'dokumentationen_art_liste',
       $c$art in ('tag', 'woche', 'monat', 'jahr', '?')$c$)
    ) as t(tabelle, name, ausdruck)
  loop
    if not exists (select 1 from pg_constraint where conname = c.name
                     and conrelid = ('public.' || c.tabelle)::regclass) then
      execute format('alter table public.%I add constraint %I check (%s) not valid',
                     c.tabelle, c.name, c.ausdruck);
    end if;
  end loop;
end $$;

comment on constraint fahrgemeinschaft_probleme_typ_liste on public.fahrgemeinschaft_probleme is
  'AUD-BACK-G6-013 (E9, 05.11.2026) : FG_PROBLEM_TYPEN (fahrgemeinschaft/repository.js) — melden refuse toute autre art.';
comment on constraint kaskaden_art_liste on public.kaskaden is
  'AUD-BACK-G6-013 (E9, 05.11.2026) : KASKADE_ART_BAUSTELLE (lib/baustelleCascade.js), seul appelant d''absichtSchreiben ; NULL admis.';
comment on constraint lohn_exporte_art_liste on public.lohn_exporte is
  'AUD-BACK-G6-013 (E9, 05.11.2026) : arts de LohnBereich.jsx#exportSpur (csv, datev, gesamt, pdf, excel) ; NULL admis.';
comment on constraint dokumentationen_art_liste on public.dokumentationen is
  'AUD-BACK-G6-013 (E9, 05.11.2026) : PERIODEN (dokumentation/logic.js#periodeSpanne) + ? (repli de la reprise).';
