-- =============================================================================
--  LOT I (11.11.2026) — EIN MITARBEITER OHNE FUNKTION WIRD VON BAHNARZT UND
--  PSYCHO NICHT GESPERRT. UND NICHTS WEITER.
--
--  DÉCISION DU PROPRIÉTAIRE (Wilfrid, 10.11.2026), mot pour mot : « La fonction
--  SAS et Bahnerder et Helfer n'ont pas de Sperre sur le Bahnarzt et le
--  Psycho… ça ne doit pas être un facteur bloquant pour ces trois
--  fonctions-là. » Un homme SANS fonction inscrite se lit Helfer (Meldung 10,
--  src/lib/funktionen.js `mitStandardFunktion`) POUR CETTE EXEMPTION SEULE.
--
--  HISTOIRE DE CE FICHIER : sa première écriture (« restes 2 A », 10.11.2026)
--  lisait Helfer PARTOUT — un type à fonctions qui vise 200 (Prüfungsschein
--  Helfer) devenait dû à un employé de bureau sans fonction. Ce n'était pas la
--  décision. Le fichier n'a été posé sur AUCUNE base : il est corrigé ici, à sa
--  place, avant toute pose (seule exception à « ne jamais réécrire »).
--
--  CE QUE CETTE MIGRATION FAIT — UN corps de fonction, rien d'autre :
--  public.ma_voraussetzung_offen(p_ma uuid), corps de 20261110111100 recopié à
--  l'identique, avec UNE différence, dans la SEULE clause d'exemption : une
--  liste de fonctions VIDE (ou NULL) y vaut « {200} » — Helfer. La clause des
--  types à fonctions lit m.funktionen telle quelle, comme avant. Une liste
--  faite d'entrées vides ('{""}') n'est PAS visée : `normFunktion` les efface
--  à l'écriture, elle reste jugée comme avant. Conséquences, les mêmes que
--  côté client (verwaltung/logic.js, `ausnahmeSchluessel`) :
--   · Bahnarzt / Psycho ne sont plus « offen » pour un homme sans fonction ;
--   · tout AUTRE Pflicht le ferme comme avant ;
--   · AUCUN type à fonctions ne lui devient dû (Prüfungsschein Helfer compris).
--  Un homme QUI A des fonctions : réponse inchangée, mot pour mot. Un p_ma qui
--  ne désigne personne : inchangé (liste vide, pas de lecture Helfer).
--
--  NON TOUCHÉ : public.ma_gesperrte_funktionen (elle NOMME les fonctions du
--  registre ; un homme sans fonction n'en a aucune à nommer, avant comme
--  après), planbar_medizinisch (le serveur répond par personne et jour, le
--  client applique « ausser »), signature, stable, search_path, droits (create
--  or replace les garde), aucune donnée. AUCUN RECALCUL : mitarbeiter.planbar
--  se réaligne à la prochaine écriture de pièce (trg_60_planbar).
--
--  ROLLBACK : rejouer ma_voraussetzung_offen de 20261110111100.
--  REJOUABLE : create or replace.
--  Banc : src/__tests__/hotfix-sperre-1011/restes2-ohne-funktion-helfer-pglite.test.js
-- =============================================================================
create or replace function public.ma_voraussetzung_offen(p_ma uuid)
returns boolean
language sql stable
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.dokument_typen t
    where t.aktiv
      -- ① le type conditionne quelqu'un : Pflicht (tout le monde) ou une liste
      --    de fonctions qui touche CELLES de cet homme.
      and (
        -- HOTFIX SPERRE 10.11.2026 : Bahnarzt / Psycho ne sont pas dus à un homme
        -- dont TOUTES les fonctions sont Helfer, Bahnerder ou SAS (liste non vide).
        -- LOT I : un homme SANS fonction se lit Helfer ({200}) — ICI SEULEMENT.
        (t.pflicht and not (
          translate(lower(coalesce(t.name, '')), 'äÄ', 'aa') ~ '(bahnarzt|psycholog)'
          and exists (
            select 1 from unnest(coalesce((select case when coalesce(array_length(m.funktionen, 1), 0) > 0
                                                    then m.funktionen else array['200'] end
                                             from public.mitarbeiter m where m.id = p_ma), '{}')) f)
          and not exists (
            select 1 from unnest(coalesce((select case when coalesce(array_length(m.funktionen, 1), 0) > 0
                                                    then m.funktionen else array['200'] end
                                             from public.mitarbeiter m where m.id = p_ma), '{}')) f
            where not coalesce(public.funktions_code(f) in ('200', '250', '300', 'HELFER', 'ARB', 'ARBEITER', 'BAE', 'BE', 'BAHNERDER', 'SAS'), false))))
        or (not coalesce(t.pflicht, false) and exists (
          select 1
          from unnest(coalesce(t.voraussetzung_fuer_funktionen, '{}')) c
          -- LOT I : la liste TELLE QU'ELLE EST — sans fonction, aucun type à
          -- fonctions n'est dû (pas de lecture Helfer ici).
          join unnest(coalesce((select m.funktionen from public.mitarbeiter m where m.id = p_ma), '{}')) f
            on public.funktions_code(f) = public.funktions_code(c)
        ))
      )
      -- ② il a déjà été déposé (le « manquant » relève du régime de la maison)
      -- W2 27.10.2026 : « nur_abgelaufen » (le défaut) ne juge qu'un type dont
      -- l'homme a un exemplaire ; « auch_fehlend » ferme aussi sans exemplaire.
      and (exists (
        select 1 from public.ma_dokumente d
        where d.mitarbeiter_id = p_ma and d.typ_id = t.id and d.deleted_at is null)
        or public.dokument_sperrregel() = 'auch_fehlend')
      -- ③ et aucun exemplaire encore valable ne le couvre.
      and not public.dokument_typ_gedeckt(p_ma, t.id)
  );
$$;
