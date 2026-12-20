-- =============================================================================
-- INVERSE de 20261128140000_tagesbericht_ablauf_archiv.sql — jamais joué d'office.
-- Remet À L'OCTET les corps de 20261125270000 pour tagesbericht_ablauf_empfaenger et tagesbericht_ablauf_schreiben
-- (mêmes droits). Aucune donnée touchée.
-- =============================================================================
create or replace function public.tagesbericht_ablauf_empfaenger(p_funktion text, p_datum date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_ablauf_konto();
  v_heute date := public.tagesbericht_heute();
  v_ids uuid[];
  v_liste jsonb;
begin
  if p_funktion is null or p_datum is null then
    raise exception 'Funktion und Datum sind Pflicht' using errcode = '22023';
  end if;
  -- DSGVO R3 (relecture croisée du 25.11) : un compte BUREAU ne sonde pas les porteurs. Il ne lit QUE le jour
  -- même, et SEULEMENT la fonction de l'étape n + 1 d'un dossier `funktion_folge` en cours dont il porte
  -- l'étape n aujourd'hui (celle qu'il va transmettre) — sinon 42501. La leitung garde la vue large.
  if v_konto is distinct from 'leitung' then
    if p_datum <> v_heute then
      raise exception 'Keine Berechtigung — nur für heute, beim Weitergeben' using errcode = '42501';
    end if;
    begin
      v_liste := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
    exception when others then
      v_liste := '[]'::jsonb;
    end;
    if jsonb_typeof(v_liste) is distinct from 'array' then v_liste := '[]'::jsonb; end if;
    if not exists (
      select 1
        from jsonb_array_elements(v_liste) d(v)
        cross join lateral (select case when jsonb_typeof(d.v #> '{kontext,folge,schritte}') = 'array'
                                        then d.v #> '{kontext,folge,schritte}' else '[]'::jsonb end) f(schritte)
        cross join lateral jsonb_array_elements(f.schritte) n(s)
        cross join lateral jsonb_array_elements(f.schritte) m(s)
       where d.v ->> 'kette' = 'funktion_folge'
         and coalesce(jsonb_typeof(d.v -> 'abgebrochen'), 'null') = 'null'
         and jsonb_typeof(n.s -> 'nr') = 'number' and jsonb_typeof(m.s -> 'nr') = 'number'
         and (m.s ->> 'nr')::numeric = (n.s ->> 'nr')::numeric + 1
         and m.s ->> 'funktion_id' = p_funktion
         and exists (select 1 from public.tagesbericht_ablauf_traeger(n.s ->> 'funktion_id', v_heute) t
                      where t.profil_id = auth.uid())) then
      raise exception 'Keine Berechtigung — nur die nächste Funktion Ihres eigenen Schrittes' using errcode = '42501';
    end if;
  end if;
  if p_datum < v_heute - 7 or p_datum > v_heute + 7 then
    raise exception 'Datum außerhalb des Fensters (heute − 7 bis heute + 7)' using errcode = '22023';
  end if;
  if not exists (select 1 from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s(value)
                  where a.archiviert_am is null and s.value ->> 'funktion_id' = p_funktion) then
    raise exception 'Keine Berechtigung — diese Funktion gehört zu keinem Ablauf' using errcode = '42501';
  end if;
  select coalesce(array_agg(t.profil_id order by t.profil_id), '{}') into v_ids
    from public.tagesbericht_ablauf_traeger(p_funktion, p_datum) t;
  return jsonb_build_object('funktion_id', p_funktion, 'datum', p_datum,
                            'besetzt', coalesce(array_length(v_ids, 1), 0) > 0,
                            'empfaenger', to_jsonb(v_ids));
end;
$$;
revoke execute on function public.tagesbericht_ablauf_empfaenger(text, date) from public, anon;
grant execute on function public.tagesbericht_ablauf_empfaenger(text, date) to authenticated, service_role;

create or replace function public.tagesbericht_ablauf_schreiben(p_ablauf jsonb)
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
      if k not in ('nr', 'funktion_id', 'titel', 'frist_werktage') then
        raise exception 'Ablauf ungültig: Schritt % kennt kein Feld „%“ (kein Rücksprung, kein Ablauf im Ablauf, kein Link)', v_i, k
          using errcode = '22023';
      end if;
    end loop;
    if jsonb_typeof(v_s -> 'nr') is distinct from 'number' or (v_s ->> 'nr')::numeric <> v_i then
      raise exception 'Ablauf ungültig: Schritte in der Reihenfolge 1, 2, 3 … (kein Rücksprung)' using errcode = '22023';
    end if;
    if not exists (select 1 from public.tagesbericht_funktionen f
                    where f.id = (v_s ->> 'funktion_id') and f.archiviert_am is null) then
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
    v_schritte := v_schritte || jsonb_build_array(jsonb_build_object('nr', v_i, 'funktion_id', v_s ->> 'funktion_id',
                                                                      'titel', v_titel, 'frist_werktage', v_frist));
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
$$;
revoke execute on function public.tagesbericht_ablauf_schreiben(jsonb) from public, anon;
grant execute on function public.tagesbericht_ablauf_schreiben(jsonb) to authenticated, service_role;
