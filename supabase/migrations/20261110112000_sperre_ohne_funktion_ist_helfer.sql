-- =============================================================================
--  RESTES 2 A (10.11.2026) — EIN MITARBEITER OHNE FUNKTION IST HELFER, AUCH IM
--  SPIEGEL DER SPERRE.
--
--  DÉCISION DU COORDINATEUR (10.11.2026), à la suite du hotfix 20261110111100 :
--  « une seule vérité — là où l'on juge la planifiabilité d'un HOMME, "sans
--  fonction" se lit Helfer, donc l'exemption Bahnarzt / Psycho s'applique ; les
--  autres Pflicht (Aufenthaltstitel …) le ferment toujours ». C'est la règle de
--  la maison depuis le 30.10.2026 (Meldung 10, src/lib/funktionen.js
--  `mitStandardFunktion`) : la porte d'une Schicht sans fonction et la porte de
--  la paie lisaient déjà Helfer ; le radar, le dossier et ce miroir lisaient
--  « aucune fonction = tout Pflicht dû ».
--
--  CE QUE CETTE MIGRATION FAIT — UN corps de fonction, rien d'autre :
--  public.ma_voraussetzung_offen(p_ma uuid), corps de 20261110111100 recopié à
--  l'identique, avec UNE différence : les fonctions de l'homme se lisent par la
--  même sous-requête partout, et une liste VIDE (ou NULL) y vaut « {200} » —
--  Helfer. Une liste faite d'entrées vides ('{""}') n'est PAS visée : elle ne
--  peut pas arriver au miroir (`normFunktion` les efface à l'écriture) et reste
--  jugée comme avant, ici comme dans ma_gesperrte_funktionen. Conséquences, les
--  mêmes que côté client
--  (verwaltung/logic.js, `mannFn`) :
--   · Bahnarzt / Psycho ne sont plus « offen » pour un homme sans fonction ;
--   · tout AUTRE Pflicht le ferme comme avant ;
--   · un type à fonctions qui vise 200 (Prüfungsschein Helfer) lui est dû,
--     comme la porte de la Schicht le lui demande déjà.
--  Un homme QUI A des fonctions : réponse inchangée, mot pour mot. Un p_ma qui
--  ne désigne personne : inchangé (liste vide, pas de lecture Helfer).
--
--  NON TOUCHÉ : public.ma_gesperrte_funktionen (elle NOMME les fonctions du
--  registre ; un homme sans fonction n'en a aucune à nommer, avant comme après
--  — rien de dérivé ne s'écrit sur un Helfer présumé), planbar_medizinisch (le
--  serveur répond par personne et jour, le client applique « ausser » à la
--  liste lue Helfer), signature, stable, search_path, droits (create or replace
--  les garde), aucune donnée. AUCUN RECALCUL : mitarbeiter.planbar d'un homme
--  déjà fermé se réaligne à sa prochaine écriture de pièce (trg_60_planbar).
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
        -- RESTES 2 A : un homme SANS fonction se lit Helfer ({200}).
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
          join unnest(coalesce((select case when coalesce(array_length(m.funktionen, 1), 0) > 0
                                         then m.funktionen else array['200'] end
                                  from public.mitarbeiter m where m.id = p_ma), '{}')) f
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
