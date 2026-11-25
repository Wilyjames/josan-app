-- =============================================================================
-- 20261125270000 · TAGESBERICHT — G2 : ABLAUF (chaînes de fonctions, clé tagesbericht:ablauf).
-- Concept v7 §4 « G · Commandement, chaînes, apprentissage » ; T6 §2.3 et §4 ; T8 (gabarit serveur).
-- Ordre direct du propriétaire (G2). Gabarit : 20261124210000 (posée en prod, INCHANGÉE), 20261125100000.
-- =============================================================================
-- CE QUE CE FICHIER POSE (rejouable ; AUCUNE donnée existante touchée ; AUCUN droit neuf ou retiré ;
-- AUCUN DELETE ; AUCUNE écriture dans event_log ni app_state ; AUCUNE migration existante modifiée) :
--  ① la table public.tagesbericht_ablaeufe — le MODÈLE d'une chaîne de fonctions (« Ablaufvorlage »),
--    tenu par la leitung : id, name, version, schritte (liste FERMÉE de 1 à 8 étapes
--    { nr, funktion_id, titel, frist_werktage }), archiviert_am. RLS ACTIVÉE, AUCUNE policy, tout REVOKÉ
--    (anon, authenticated) ; service_role : SELECT, INSERT, UPDATE seulement (jamais DELETE : on archive).
--    Le DOSSIER d'une chaîne en cours n'est PAS ici : c'est un dossier `funktion_folge` de state:ketten
--    (src/lib/ketten), qui porte une COPIE FIGÉE des étapes du modèle prise au départ.
--  ② l'interrupteur PROPRE read_from["tagesbericht:ablauf"] = "an", EN PLUS de
--    read_from["tagesbericht:modul"] = "an" ; l'une ou l'autre ABSENTE (ou autre valeur) = AUS : toute RPC
--    de ce fichier refuse (42501), rien n'est lu ni écrit.
--  ③ QUI (tagesbericht_ablauf_konto) : exactement tagesbericht_konto() (module, anon, profil inactif,
--    ni sonder.vollzugriff ni compte bureau → 42501 ; rend 'leitung' | 'buero'), PUIS la clé.
--  ④ « D » — tagesbericht_ablauf_traeger(funktion, datum) : QUI PORTE une fonction ce jour-là. STUB marqué D,
--    sous un nom PROPRE à G2 (le nom tagesbericht_traeger_am(text, date) appartient à D1, 20261125200000 ;
--    sa seule présence prouve que D1 est posée — G2 ne le crée, ne le lit, ne le retire jamais) :
--    en attendant l'étape D (fenêtre d'absence, rang des remplaçants, porteur effectif unique), la règle
--    de la Stufe A sur tagesbericht_zuordnungen : les titulaires (haupt) en vigueur et présents ; sinon les
--    remplaçants (vertretung) en vigueur et présents. « Absent » = un jour tagesbericht_tage au statut
--    urlaub / krank / frei (la règle de vertretung_aktiv) ; compte inactif = absent. Fonction, affectation
--    archivées : ignorées. Interne (EXECUTE service_role seul). À l'intégration de D1, son CORPS appellera
--    tagesbericht_traeger_am (CREATE OR REPLACE, même signature).
--  ⑤ RPC (EXECUTE à authenticated et service_role ; jamais anon) :
--    · tagesbericht_ablaeufe_lesen()             leitung seule : les modèles (archivés compris, marqués),
--      jamais geaendert_von ;
--    · tagesbericht_ablauf_schreiben(p_ablauf)   leitung seule : créer, modifier, archiver un modèle.
--      Forme FERMÉE (22023 sinon) : clés de l'objet ⊂ { id, name, version, schritte, archiviert } ; clés
--      d'une étape = EXACTEMENT { nr, funktion_id, titel, frist_werktage } — aucun champ « retour », « suivant »,
--      « lien », « ablauf » : une liste sans retour, sans récursion, sans lien (P5) ; 1 à 8 étapes ;
--      nr = 1, 2, 3 … dans l'ordre ; fonction existante et non archivée ; titre 1–120 ; frist_werktage
--      entier 0–30. Version : neuf = version null → 1 ; existant = la version lue (PT409 sinon : HTTP 409, jamais rejoué ; jamais le code de sérialisation, règle 20261021225500) → + 1 ;
--      un rejeu identique rend le modèle tel quel (ni version neuve, ni écriture).
--    · tagesbericht_ablauf_empfaenger(p_funktion, p_datum)   leitung ou bureau : à qui adresser l'étape d'une
--      chaîne ce jour-là → { funktion_id, datum, besetzt, empfaenger: [profil_id…] }. Seulement pour une
--      fonction qui figure dans un modèle NON archivé (42501 sinon : pas de sonde du référentiel) ; datum
--      dans [heute − 7 ; heute + 30] (Berlin, 22023 sinon). JAMAIS le statut, jamais « haupt » / « vertretung »,
--      jamais une raison d'absence (R3).
--  ⑥ fonctions internes (EXECUTE service_role seul) : tagesbericht_ablauf_an(), tagesbericht_ablauf_konto(),
--    tagesbericht_ablauf_traeger(text, date).
--
-- RELAIS : aucun ici. Le relais d'une étape à la suivante est un GESTE de la personne qui finit
-- (« Erledigt melden und an ‹Funktion› weitergeben ») dans le client : SAMMEL_JA_ERLAUBT reste false.
--
-- PAIE : aucun lien. Aucune table ni fonction de Lohn, d'Urlaub, d'Abwesenheit, de Zeitbefund ou du
-- Stundenzettel n'est lue ni écrite. Une étape adressée à une fonction de paie n'est qu'un TEXTE de tâche (P5).
--
-- ROLLBACK : la clé read_from["tagesbericht:ablauf"] = "aus" éteint tout (42501). Complet (jamais joué
-- d'office) : supabase/rollback/20261125270000_tagesbericht_ablauf_inverse.sql (les fonctions tombent ;
-- la table RESTE avec ses modèles et se relit au re-aller).
-- Fiche : docs/schalter/tagesbericht-ablauf.md
-- Bancs : src/modules/tagesbericht/__tests__/ablauf-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create table if not exists public.tagesbericht_ablaeufe (
  id            text primary key check (id ~ '^[a-z0-9_]{2,40}$'),
  name          text not null check (length(btrim(name)) between 1 and 80),
  version       int  not null default 1 check (version >= 1),
  schritte      jsonb not null check (jsonb_typeof(schritte) = 'array'
                  and jsonb_array_length(schritte) between 1 and 8),
  erstellt_am   timestamptz not null default now(),
  geaendert_am  timestamptz not null default now(),
  geaendert_von uuid,
  archiviert_am timestamptz
);
comment on table public.tagesbericht_ablaeufe is
  'Tagesbericht G2 : Ablaufvorlage (Kette von Funktionen, 1–8 Schritte, ohne Rücksprung). Nur über RPC. Nie löschen, archivieren.';

alter table public.tagesbericht_ablaeufe enable row level security;
revoke all on public.tagesbericht_ablaeufe from public, anon, authenticated, service_role;
grant select, insert, update on public.tagesbericht_ablaeufe to service_role;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('tagesbericht_ablaeufe', 'betrieb', 'Tagesbericht G2 : Ablaufvorlagen (Ketten von Funktionen), von der Geschäftsführung gepflegt.', null, 0)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ② ---------------------------------------------------------------------------
create or replace function public.tagesbericht_ablauf_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'tagesbericht:ablauf' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.tagesbericht_ablauf_an() is
  'Tagesbericht G2 : read_from["tagesbericht:ablauf"] = "an" (zusätzlich zu tagesbericht:modul). Absent = AUS.';
revoke all on function public.tagesbericht_ablauf_an() from public, anon, authenticated;
grant execute on function public.tagesbericht_ablauf_an() to service_role;

-- ③ 'leitung' | 'buero' : tagesbericht_konto() d'abord (module, anon, inactif, non bureau → 42501), puis la clé.
create or replace function public.tagesbericht_ablauf_konto()
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  k text := public.tagesbericht_konto();
begin
  if not public.tagesbericht_ablauf_an() then
    raise exception 'Abläufe sind ausgeschaltet' using errcode = '42501';
  end if;
  return k;
end;
$$;
revoke all on function public.tagesbericht_ablauf_konto() from public, anon, authenticated;
grant execute on function public.tagesbericht_ablauf_konto() to service_role;

-- ④ D (STUB) ------------------------------------------------------------------
-- Qui porte la fonction ce jour-là. STUB « D » : la règle de la Stufe A, jusqu'à l'intégration de D1 (son corps appellera alors tagesbericht_traeger_am).
create or replace function public.tagesbericht_ablauf_traeger(p_funktion text, p_datum date)
returns table (profil_id uuid)
language sql
stable
security definer
set search_path = ''
as $$
  with gilt as (
    select z.profil_id, z.art
      from public.tagesbericht_zuordnungen z
      join public.tagesbericht_funktionen f on f.id = z.funktion_id and f.archiviert_am is null
      join public.profiles p on p.id = z.profil_id and coalesce(p.aktiv, true)
     where z.funktion_id = p_funktion and z.archiviert_am is null
       and z.gueltig_ab <= p_datum and (z.gueltig_bis is null or z.gueltig_bis >= p_datum)
       and not exists (select 1 from public.tagesbericht_tage g
                        where g.profil_id = z.profil_id and g.datum = p_datum and g.archiviert_am is null
                          and g.status in ('urlaub', 'krank', 'frei'))
  )
  select distinct x.profil_id from gilt x
   where x.art = 'haupt'
      or (x.art = 'vertretung' and not exists (select 1 from gilt h where h.art = 'haupt'))
   order by 1;
$$;
comment on function public.tagesbericht_ablauf_traeger(text, date) is
  'Tagesbericht — STUB D (Ablauf) : Träger einer Funktion an einem Tag (Regel der Stufe A : anwesende haupt, sonst anwesende vertretung). Intern. Mit D1 ruft der Körper die Träger-Funktion von D1 (20261125200000), gleiche Signatur.';
revoke all on function public.tagesbericht_ablauf_traeger(text, date) from public, anon, authenticated;
grant execute on function public.tagesbericht_ablauf_traeger(text, date) to service_role;

-- ⑤ ---------------------------------------------------------------------------
-- Un modèle, tel que l'écran le lit (jamais geaendert_von).
create or replace function public.tagesbericht_ablauf_json(p_id text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('id', a.id, 'name', a.name, 'version', a.version, 'schritte', a.schritte,
                            'archiviert', a.archiviert_am is not null, 'geaendert_am', a.geaendert_am)
    from public.tagesbericht_ablaeufe a where a.id = p_id;
$$;
revoke all on function public.tagesbericht_ablauf_json(text) from public, anon, authenticated;
grant execute on function public.tagesbericht_ablauf_json(text) to service_role;

-- Les modèles (leitung seule), archivés compris.
create or replace function public.tagesbericht_ablaeufe_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if public.tagesbericht_ablauf_konto() <> 'leitung' then
    raise exception 'Keine Berechtigung — Abläufe pflegt die Geschäftsführung' using errcode = '42501';
  end if;
  return coalesce((select jsonb_agg(public.tagesbericht_ablauf_json(a.id) order by a.name, a.id)
                     from public.tagesbericht_ablaeufe a), '[]'::jsonb);
end;
$$;
revoke execute on function public.tagesbericht_ablaeufe_lesen() from public, anon;
grant execute on function public.tagesbericht_ablaeufe_lesen() to authenticated, service_role;

-- Créer, modifier, archiver un modèle (leitung seule). Forme fermée ; liste sans retour ; ≤ 8 étapes.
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

-- À qui adresser l'étape d'une chaîne ce jour-là (leitung ou bureau). Jamais le statut, jamais l'art.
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
begin
  if p_funktion is null or p_datum is null then
    raise exception 'Funktion und Datum sind Pflicht' using errcode = '22023';
  end if;
  if p_datum < v_heute - 7 or p_datum > v_heute + 30 then
    raise exception 'Datum außerhalb des Fensters (heute − 7 bis heute + 30)' using errcode = '22023';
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
