-- =============================================================================
-- 20261128900100 · NETZ 1a — L'ANCRE D'UNE ÉTAPE D'ABLAUF : SON AUFGABE (concept Josan-Netz ; m9/zwilling-ablauf).
-- BROUILLON M9 — À POSER PAR M3 SEULEMENT, après son GO écrit sur le bus (règle de la propriétaire du 28.11 :
-- M9 écrit en base SOUS LE CONTRÔLE de M3 ; staging d'abord, prod sur un GO séparé).
--
-- POURQUOI : une étape ne porte qu'un titre libre ; seules 81 étapes sur 227 (prod, 28.11) retrouvent leur Aufgabe
-- à coup sûr. Avec l'ancre, un signal renseigne l'étape qui porte SON Aufgabe, et quand une Aufgabe change (fonction,
-- archive, fin programmée) le câblage se recalcule seul (src/lib/zwilling/verdrahtung.js).
--
-- CE QUE CE FICHIER CHANGE : tagesbericht_ablauf_schreiben accepte, par étape, le champ FACULTATIF `aufgabe_id`
-- (uuid d'une ligne de tagesbericht_themen de la MÊME fonction, non archivée — archivée admis pour archiver le
-- modèle, comme la règle E1 de la fonction). Absent ou null : l'étape est écrite EXACTEMENT comme avant (les 48
-- modèles posés et leurs rejeux identiques ne changent pas). Le corps est celui de 20261128140000 (E1), à
-- l'identique sauf ces lignes. La forme reste FERMÉE (P5) : ni lien, ni retour, ni Ablauf dans l'Ablauf.
-- RIEN D'AUTRE : même signature, même réponse, mêmes refus, SECURITY DEFINER, search_path '', mêmes droits
-- (EXECUTE à authenticated et service_role ; jamais anon). Aucune table, aucune donnée, aucun DELETE, aucun droit neuf.
-- Rejouable (create or replace). Sans la table des modèles ou des Aufgaben : rien n'est posé.
-- PAIE : aucun lien (aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel).
-- Inverse : supabase/rollback/20261128900100_netz_ablauf_aufgabe_anker_inverse.sql (le corps de 20261128140000).
-- Banc : src/lib/zwilling/__tests__/netz-1a-aufgabe-anker-pglite.test.js
-- =============================================================================
do $n1$
begin
  if to_regclass('public.tagesbericht_ablaeufe') is null or to_regclass('public.tagesbericht_themen') is null
     or to_regprocedure('public.tagesbericht_ablauf_schreiben(jsonb)') is null then
    raise notice '20261128900100 : Ablauf ou Aufgaben absents ici — rien n''est posé';
    return;
  end if;
  execute $n1fn$create or replace function public.tagesbericht_ablauf_schreiben(p_ablauf jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_ablauf_konto();
  v_id text;
  v_name text;
  v_version int;
  v_archiv boolean;
  v_schritte jsonb := '[]'::jsonb;
  v_s jsonb;
  v_i int := 0;
  v_titel text;
  v_frist int;
  v_aufgabe uuid;
  v_alt public.tagesbericht_ablaeufe;
  k text;
begin
  if v_konto <> 'leitung' then
    raise exception 'Keine Berechtigung — Abläufe pflegt die Geschäftsführung' using errcode = '42501';
  end if;
  if p_ablauf is null or jsonb_typeof(p_ablauf) <> 'object' then
    raise exception 'Ablauf ungültig' using errcode = '22023';
  end if;
  for k in select jsonb_object_keys(p_ablauf) loop
    if k not in ('id', 'name', 'version', 'schritte', 'archiviert') then
      raise exception 'Ablauf ungültig: unbekanntes Feld „%“', k using errcode = '22023';
    end if;
  end loop;
  v_id := p_ablauf ->> 'id';
  if v_id is null or v_id !~ '^[a-z0-9_]{2,40}$' then
    raise exception 'Ablauf ungültig: Kennung (a–z, 0–9, _ ; 2–40 Zeichen)' using errcode = '22023';
  end if;
  v_name := btrim(coalesce(p_ablauf ->> 'name', ''));
  if length(v_name) not between 1 and 80 then
    raise exception 'Ablauf ungültig: Name (1–80 Zeichen)' using errcode = '22023';
  end if;
  if p_ablauf ? 'version' and jsonb_typeof(p_ablauf -> 'version') not in ('number', 'null') then
    raise exception 'Ablauf ungültig: Version' using errcode = '22023';
  end if;
  v_version := case when jsonb_typeof(p_ablauf -> 'version') = 'number' then (p_ablauf ->> 'version')::numeric::int end;
  if p_ablauf ? 'archiviert' and jsonb_typeof(p_ablauf -> 'archiviert') not in ('boolean', 'null') then
    raise exception 'Ablauf ungültig: archiviert' using errcode = '22023';
  end if;
  v_archiv := coalesce((p_ablauf ->> 'archiviert')::boolean, false);
  if jsonb_typeof(p_ablauf -> 'schritte') is distinct from 'array' or jsonb_array_length(p_ablauf -> 'schritte') = 0 then
    raise exception 'Ablauf ungültig: mindestens ein Schritt' using errcode = '22023';
  end if;
  if jsonb_array_length(p_ablauf -> 'schritte') > 8 then
    raise exception 'Ablauf ungültig: höchstens 8 Schritte' using errcode = '22023';
  end if;
  for v_s in select e.value from jsonb_array_elements(p_ablauf -> 'schritte') with ordinality e(value, o) order by e.o loop
    v_i := v_i + 1;
    if jsonb_typeof(v_s) <> 'object' then
      raise exception 'Ablauf ungültig: Schritt %', v_i using errcode = '22023';
    end if;
    -- forme FERMÉE : ni retour, ni suivant, ni lien, ni ablauf (liste sans retour, sans récursion, P5)
    for k in select jsonb_object_keys(v_s) loop
      if k not in ('nr', 'funktion_id', 'titel', 'frist_werktage', 'aufgabe_id') then
        raise exception 'Ablauf ungültig: Schritt % kennt kein Feld „%“ (kein Rücksprung, kein Ablauf im Ablauf, kein Link)', v_i, k
          using errcode = '22023';
      end if;
    end loop;
    if jsonb_typeof(v_s -> 'nr') is distinct from 'number' or (v_s ->> 'nr')::numeric <> v_i then
      raise exception 'Ablauf ungültig: Schritte in der Reihenfolge 1, 2, 3 … (kein Rücksprung)' using errcode = '22023';
    end if;
    -- E1 (28.11) : ARCHIVER un modèle dont une fonction a été archivée depuis reste possible (la fonction doit exister) ;
    -- un modèle actif (créer, modifier, « Wieder aktiv ») garde la règle : fonction existante et NON archivée.
    if not exists (select 1 from public.tagesbericht_funktionen f
                    where f.id = (v_s ->> 'funktion_id') and (f.archiviert_am is null or v_archiv)) then
      raise exception 'Ablauf ungültig: Schritt % — Funktion unbekannt oder archiviert', v_i using errcode = '22023';
    end if;
    v_titel := btrim(coalesce(v_s ->> 'titel', ''));
    if jsonb_typeof(v_s -> 'titel') is distinct from 'string' or length(v_titel) not between 1 and 120 then
      raise exception 'Ablauf ungültig: Schritt % — Titel (1–120 Zeichen)', v_i using errcode = '22023';
    end if;
    if jsonb_typeof(v_s -> 'frist_werktage') is distinct from 'number'
       or (v_s ->> 'frist_werktage')::numeric <> trunc((v_s ->> 'frist_werktage')::numeric)
       or (v_s ->> 'frist_werktage')::numeric not between 0 and 30 then
      raise exception 'Ablauf ungültig: Schritt % — Frist in Werktagen (0–30)', v_i using errcode = '22023';
    end if;
    v_frist := (v_s ->> 'frist_werktage')::numeric::int;
    -- NETZ 1a (28.11) : l'ANCRE de l'étape — l'Aufgabe (tagesbericht_themen) qu'elle exécute. Facultative ; absente,
    -- l'étape garde exactement sa forme d'avant (un modèle posé ne change pas d'un octet). Présente : une Aufgabe
    -- EXISTANTE de la MÊME fonction, non archivée (pour archiver le modèle, archivée suffit, comme la fonction).
    v_aufgabe := null;
    if v_s ? 'aufgabe_id' and jsonb_typeof(v_s -> 'aufgabe_id') <> 'null' then
      if jsonb_typeof(v_s -> 'aufgabe_id') <> 'string'
         or (v_s ->> 'aufgabe_id') !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
        raise exception 'Ablauf ungültig: Schritt % — Aufgabe (Kennung)', v_i using errcode = '22023';
      end if;
      v_aufgabe := (v_s ->> 'aufgabe_id')::uuid;
      if not exists (select 1 from public.tagesbericht_themen t
                      where t.id = v_aufgabe and t.funktion_id = (v_s ->> 'funktion_id')
                        and (t.archiviert_am is null or v_archiv)) then
        raise exception 'Ablauf ungültig: Schritt % — Aufgabe unbekannt, archiviert oder einer anderen Funktion', v_i
          using errcode = '22023';
      end if;
    end if;
    v_schritte := v_schritte || jsonb_build_array(jsonb_build_object('nr', v_i, 'funktion_id', v_s ->> 'funktion_id',
                                                                      'titel', v_titel, 'frist_werktage', v_frist)
                                                  || case when v_aufgabe is null then '{}'::jsonb
                                                          else jsonb_build_object('aufgabe_id', v_aufgabe::text) end);
  end loop;

  select * into v_alt from public.tagesbericht_ablaeufe a where a.id = v_id for update;
  if not found then
    if v_version is not null then
      raise exception 'Ablauf unbekannt — bitte neu laden' using errcode = '22023';
    end if;
    insert into public.tagesbericht_ablaeufe (id, name, version, schritte, geaendert_von, archiviert_am)
    values (v_id, v_name, 1, v_schritte, auth.uid(), case when v_archiv then now() end)
    on conflict (id) do nothing;
    if not found then
      raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
    end if;
    return public.tagesbericht_ablauf_json(v_id);
  end if;
  -- un rejeu identique (réseau coupé après l'écriture) rend le modèle tel quel
  if v_alt.name = v_name and v_alt.schritte = v_schritte and (v_alt.archiviert_am is not null) = v_archiv then
    return public.tagesbericht_ablauf_json(v_id);
  end if;
  if v_version is distinct from v_alt.version then
    raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
  end if;
  update public.tagesbericht_ablaeufe a
     set name = v_name, schritte = v_schritte, version = a.version + 1,
         archiviert_am = case when v_archiv then coalesce(a.archiviert_am, now()) end,
         geaendert_am = now(), geaendert_von = auth.uid()
   where a.id = v_id;
  return public.tagesbericht_ablauf_json(v_id);
end;
$$;$n1fn$;
  execute $n1g$revoke execute on function public.tagesbericht_ablauf_schreiben(jsonb) from public, anon$n1g$;
  execute $n1g$grant execute on function public.tagesbericht_ablauf_schreiben(jsonb) to authenticated, service_role$n1g$;
end
$n1$;
