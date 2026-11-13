-- ============================================================
--  M2 · REGISTRE n473 (12.11.2026) — funktions_code connaît les ANCIENNES
--  GRAPHIES, comme le client. Derrière un interrupteur, AUS par défaut.
--
--  Constat (banc src/__tests__/zero-n473-1111/funktions-code-alte-schreibweisen-pglite.test.js) :
--   public.funktions_code (20260911100000, search_path figé par 20261103180370)
--   rend le code à trois chiffres en tête, sinon l'écriture nue en majuscules.
--   Elle n'a PAS la table des anciennes graphies de src/lib/funktionen.js
--   (ALTE_SCHREIBWEISEN) : funktions_code('HIBA') = 'HIBA', le client lit 375.
--   Les portes de l'application normalisent (n473 côté client), mais une
--   écriture REST directe (mitarbeiter.funktionen, dokument_typen.
--   voraussetzung_fuer_funktionen) garde « HIBA » : ma_voraussetzung_offen,
--   ma_gesperrte_funktionen et donc mitarbeiter.planbar (Plansperre, pièces
--   requises par fonction) ne la rapprochent d'aucune fonction. Deux juges,
--   deux verdicts.
--
--  Correction :
--   ① public.funktions_alte_schreibweisen() : la table du client, MOT POUR MOT
--     (42 entrées ; le banc la compare entrée par entrée au fichier client) ;
--   ② public.funktion_code_normalisieren_ein() : read_from["funktion.code_
--     normalisieren"] = 'ein' (sinon false) ;
--   ③ GREFFE de funktions_code (pg_get_functiondef + replace du motif exact,
--     exception si le motif n'est pas là exactement une fois, saut si la marque
--     est posée, notice si la fonction manque) : quand l'interrupteur est EIN et
--     qu'il n'y a pas de code en tête, l'écriture pliée comme le client (trim,
--     espaces réduits, NFC, majuscules) est cherchée dans la table, puis le
--     texte après un nombre en tête (le « dernier recours » du client). Trouvée
--     → le code ; sinon → la réponse d'aujourd'hui, mot pour mot (aucune
--     valeur inconnue n'est refusée ni effacée). IMMUTABLE → STABLE : elle lit
--     désormais app_config (aucun index, aucune colonne générée ne l'utilise :
--     vérifié au banc).
--
--  AUS (aucune entrée) : funktions_code rend exactement ce qu'elle rend
--  aujourd'hui. Aucune donnée réécrite par cette migration. EIN : un homme
--  écrit « HIBA » est jugé comme « 375 HIB » (il peut devenir NON planbar si
--  une pièce requise pour 375 est périmée : c'est le but, et c'est pourquoi
--  c'est derrière un interrupteur). mitarbeiter.planbar / gesperrte_funktionen
--  se réalignent à la prochaine écriture (trg_60_planbar), pas ici.
--  Fiche : docs/schalter/funktion-code-normalisieren.md. Rejouable.
-- ============================================================

create or replace function public.funktions_alte_schreibweisen()
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select '{"SIPO":"100","SI":"100","SICHERUNGSPOSTEN":"100","ASP":"100","SA":"150","SAKRA":"150","SA W":"175","SAW":"175","ARB":"200","ARBEITER":"200","ARB W":"225","ARBW":"225","BAE":"250","BE":"250","BAHNERDER":"250","MO LF":"275","MOLF":"275","MO":"275","LF":"275","SAS":"300","BÜP":"325","BUEP":"325","BUP":"325","HBÜP":"350","HBUEP":"350","HBUP":"350","HIB":"375","HIBA":"375","ATWS BED":"400","ATWS B":"400","ATWS-BED":"400","ATWSBED":"400","ATWS-B":"400","ATWS":"400","WS HFE":"425","HFE":"425","WSHFE":"425","HELFER FA":"375","SA-UV":"150","SAUV":"150","KOORDINATOR":"275","HELFER":"200"}'::jsonb
$$;
comment on function public.funktions_alte_schreibweisen() is
  'n473 : copie mot pour mot de ALTE_SCHREIBWEISEN (src/lib/funktionen.js). Le banc zero-n473-1111 rougit si les deux divergent.';
revoke all on function public.funktions_alte_schreibweisen() from public, anon;
grant execute on function public.funktions_alte_schreibweisen() to authenticated, service_role;

create or replace function public.funktion_code_normalisieren_ein()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'funktion.code_normalisieren'
                     from public.app_config c where c.key = 'read_from') = 'ein', false)
$$;
revoke all on function public.funktion_code_normalisieren_ein() from public, anon;
grant execute on function public.funktion_code_normalisieren_ein() to authenticated, service_role;

do $greffe$
declare
  v_oid  oid := to_regprocedure('public.funktions_code(text)');
  v_def  text;
  v_alt  constant text := $m$regexp_replace(upper(btrim(coalesce(p, ''))), '\s+', ' ', 'g'));$m$;
  v_neu  constant text := $m$/* 20261111429860 n473 : anciennes graphies, si read_from["funktion.code_normalisieren"] = 'ein' */
    case when public.funktion_code_normalisieren_ein() then (
      select coalesce(public.funktions_alte_schreibweisen() ->> s.g,
                      public.funktions_alte_schreibweisen() ->> regexp_replace(s.g, '^[0-9]+ ?', ''))
      from (select regexp_replace(upper(normalize(btrim(regexp_replace(coalesce(p, ''), '\s+', ' ', 'g')), NFC)), '\s+', ' ', 'g') as g) s)
    end,
    regexp_replace(upper(btrim(coalesce(p, ''))), '\s+', ' ', 'g'));$m$;
  v_n    int;
begin
  if v_oid is null then
    raise notice '20261111429860 : public.funktions_code(text) absente, rien à greffer';
    return;
  end if;
  v_def := pg_get_functiondef(v_oid);
  if position('/* 20261111429860' in v_def) > 0 then
    raise notice '20261111429860 : greffe déjà posée';
    return;
  end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n <> 1 then
    raise exception '20261111429860 : motif de funktions_code trouvé % fois (attendu 1)', v_n;
  end if;
  v_n := (length(v_def) - length(replace(v_def, E'\n IMMUTABLE\n', ''))) / length(E'\n IMMUTABLE\n');
  if v_n <> 1 then
    raise exception '20261111429860 : IMMUTABLE de funktions_code trouvé % fois (attendu 1)', v_n;
  end if;
  v_def := replace(replace(v_def, v_alt, v_neu), E'\n IMMUTABLE\n', E'\n STABLE\n');
  execute v_def;
end
$greffe$;

comment on function public.funktions_code(text) is
  'La clef de comparaison d''une fonction : le code à trois chiffres en tête '
  '(« 375 HIB » -> « 375 »), sinon l''écriture nue en majuscules. Miroir de '
  'lib/funktionen.js#funktionsCode. n473 (20261111429860) : avec read_from['
  '"funktion.code_normalisieren"] = ''ein'', les anciennes graphies '
  '(funktions_alte_schreibweisen) rendent leur code (« HIBA » -> « 375 »).';
