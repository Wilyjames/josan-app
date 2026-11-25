-- =============================================================================
-- 20261125270000 · TAGESBERICHT — G2 : ABLAUF (chaînes de fonctions, clé tagesbericht:ablauf).
-- Concept v7 §4 « G · Commandement, chaînes, apprentissage » ; T6 §2.3 et §4 ; T8 (gabarit serveur).
-- Ordre direct du propriétaire (G2). Gabarit : 20261124210000 (posée en prod, INCHANGÉE), 20261125100000.
-- =============================================================================
-- CE QUE CE FICHIER POSE (rejouable ; AUCUNE donnée existante touchée ; AUCUN droit neuf ou retiré ;
-- AUCUN DELETE ; AUCUNE écriture dans event_log ; dans app_state, la SEULE écriture est celle de ⑦ — une entrée
-- d'un dossier `funktion_folge` de state:ketten, par son porteur ; AUCUNE migration existante modifiée) :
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
--      chaîne ce jour-là → { funktion_id, datum, besetzt, empfaenger: [profil_id…] }. Un compte BUREAU : le jour
--      même seulement, et seulement la fonction de l'étape n + 1 d'un dossier en cours dont il porte l'étape n
--      aujourd'hui (42501 sinon : pas de sondage des absences, DSGVO R3) ; la leitung garde la vue ci-dessous. Seulement pour une
--      fonction qui figure dans un modèle NON archivé (42501 sinon : pas de sonde du référentiel) ; datum
--      dans [heute − 7 ; heute + 30] (Berlin, 22023 sinon). JAMAIS le statut, jamais « haupt » / « vertretung »,
--      jamais une raison d'absence (R3).
--  ⑥ fonctions internes (EXECUTE service_role seul) : tagesbericht_ablauf_an(), tagesbericht_ablauf_konto(),
--    tagesbericht_ablauf_traeger(text, date).
--
--  ⑦ RPC tagesbericht_ablauf_weitergabe_eintragen(p_kette_id, p_nr)   le PORTEUR de l'étape n ce jour-là
--    (stub tagesbericht_ablauf_traeger) inscrit au dossier le relais de SON étape (entrée folge_(n+1)), rien
--    d'autre ; décision du propriétaire du 25.11 : au lieu du droit `kette` pour les bureaux (aucun droit neuf).
--
-- RELAIS : le relais d'une étape à la suivante est un GESTE de la personne qui finit (« Erledigt melden und
-- an ‹Funktion› weitergeben ») dans le client : SAMMEL_JA_ERLAUBT reste false. Le geste pose la tâche
-- (state:koordination), puis ⑦ l'inscrit au dossier.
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

-- ⑦ LE PORTEUR INSCRIT LE RELAIS DE SON ÉTAPE (décision du propriétaire du 25.11) ---------------------
-- La personne qui porte la fonction de l'étape n CE JOUR-LÀ (tagesbericht_ablauf_traeger) inscrit au dossier
-- `funktion_folge` de state:ketten le relais de SON étape — et rien d'autre : ni démarrer, ni un modèle, ni
-- l'étape d'autrui, ni interrompre. Aucun droit neuf (le droit `kette` n'est PAS donné aux bureaux) : la porte
-- est cette fonction, qui juge au serveur. Ce qu'elle écrit est EXACTEMENT ce que le moteur (src/lib/ketten,
-- freigeben + schrittAusfuehren, via « Weitergaben eintragen ») écrirait : l'entrée folge_(n+1) passe à
-- « erledigt », son oui (freigabe) est celui du porteur (nom, profil, sammel false), son résultat est la tâche
-- déjà posée (schonDa) ; le dossier prend geaendertAm. Rien d'autre ne bouge dans state:ketten.
-- Conditions (lues au serveur, dans cet ordre) : clé + compte (42501) ; dossier `funktion_folge` connu
-- (42501 sinon : pas de sonde) ; l'appelant porte la fonction de l'étape n aujourd'hui (42501) ; dossier non
-- interrompu ; étape n posée au dossier ; sa tâche (state:koordination) faite (erledigt | geprueft) ; la tâche
-- de l'étape n + 1 posée en relais de la n (refId, abhaengigVon) — sinon 22023, rien écrit. Entrée n + 1 déjà
-- inscrite : rendue telle quelle (rejeu). Dernière étape : rien à inscrire. Écriture sous la version lue
-- (PT409 si une autre est passée entre-temps). Aucune ligne dans event_log par cette fonction.
create or replace function public.tagesbericht_ablauf_weitergabe_eintragen(p_kette_id text, p_nr integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_konto    text := public.tagesbericht_ablauf_konto();
  v_heute    date := public.tagesbericht_heute();
  v_row      record;
  v_liste    jsonb;
  v_koord    jsonb;
  v_i        integer;
  v_d        jsonb;
  v_folge    jsonb;
  v_funktion text;
  v_n        jsonb;
  v_j        integer;
  v_e        jsonb;
  v_rang     integer;
  v_jetzt    text;
  v_name     text;
  v_drole    text;
  v_auf_n    text;
  v_auf_m    text;
  v_t        jsonb;
  v_m        jsonb;
begin
  if p_kette_id is null or left(p_kette_id, 15) <> 'funktion_folge:' or length(p_kette_id) > 200
     or p_nr is null or p_nr < 1 or p_nr > 8 then
    raise exception 'Ablauf und Schritt sind Pflicht' using errcode = '22023';
  end if;
  select a.value, a.version into v_row from public.app_state a where a.key = 'state:ketten' for update;
  begin
    v_liste := coalesce(nullif(v_row.value, ''), '[]')::jsonb;
  exception when others then
    raise exception 'Keine Berechtigung — der Ablauf ist nicht lesbar' using errcode = '42501';
  end;
  if jsonb_typeof(v_liste) is distinct from 'array' then
    raise exception 'Keine Berechtigung — der Ablauf ist nicht lesbar' using errcode = '42501';
  end if;
  select (o.i - 1)::integer, o.d into v_i, v_d
    from jsonb_array_elements(v_liste) with ordinality o(d, i)
   where o.d ->> 'id' = p_kette_id and o.d ->> 'kette' = 'funktion_folge'
   limit 1;
  if v_d is null then
    raise exception 'Keine Berechtigung — kein solcher Ablauf' using errcode = '42501';
  end if;
  v_folge := v_d #> '{kontext,folge,schritte}';
  if jsonb_typeof(v_folge) is distinct from 'array' then
    raise exception 'Keine Berechtigung — der Ablauf ist nicht lesbar' using errcode = '42501';
  end if;
  select s.value ->> 'funktion_id' into v_funktion
    from jsonb_array_elements(v_folge) s(value) where s.value -> 'nr' = to_jsonb(p_nr) limit 1;
  if v_funktion is null then
    raise exception 'Diesen Schritt gibt es im Ablauf nicht' using errcode = '22023';
  end if;
  -- SON étape : l'appelant porte la fonction de l'étape n aujourd'hui (ni l'étape d'autrui, ni la suivante)
  if not exists (select 1 from public.tagesbericht_ablauf_traeger(v_funktion, v_heute) t where t.profil_id = auth.uid()) then
    raise exception 'Keine Berechtigung — Sie tragen diesen Schritt heute nicht' using errcode = '42501';
  end if;
  if v_d -> 'abgebrochen' is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null' then
    raise exception 'Der Ablauf ist abgebrochen' using errcode = '22023';
  end if;
  if p_nr >= jsonb_array_length(v_folge) then
    -- dernière étape : rien à inscrire au dossier (sa fin se lit sur la tâche)
    return jsonb_build_object('kette_id', p_kette_id, 'nr', p_nr, 'eingetragen', null, 'unveraendert', true);
  end if;
  select e.value into v_n from jsonb_array_elements(v_d -> 'schritte') e(value)
   where e.value ->> 'code' = 'folge_' || p_nr limit 1;
  if v_n is null or v_n ->> 'stand' is distinct from 'erledigt' then
    raise exception 'Dieser Schritt ist im Ablauf noch nicht gesetzt' using errcode = '22023';
  end if;
  select (o.i - 1)::integer, o.e into v_j, v_e
    from jsonb_array_elements(v_d -> 'schritte') with ordinality o(e, i)
   where o.e ->> 'code' = 'folge_' || (p_nr + 1) limit 1;
  if v_e is null then
    raise exception 'Der nächste Schritt fehlt im Ablauf' using errcode = '22023';
  end if;
  if v_e ->> 'stand' = 'erledigt' then
    return jsonb_build_object('kette_id', p_kette_id, 'nr', p_nr, 'eingetragen', p_nr + 1, 'unveraendert', true);
  end if;
  -- les tâches (state:koordination) : la n faite, la n + 1 posée en relais de la n
  v_auf_n := 'kette:' || p_kette_id || ':folge_' || p_nr;
  v_auf_m := 'kette:' || p_kette_id || ':folge_' || (p_nr + 1);
  begin
    select coalesce(nullif(a.value, ''), '{}')::jsonb -> 'todos' into v_koord
      from public.app_state a where a.key = 'state:koordination';
  exception when others then
    v_koord := null;
  end;
  if jsonb_typeof(v_koord) is distinct from 'array' then
    raise exception 'Die Aufgaben sind nicht lesbar — nichts eingetragen' using errcode = '22023';
  end if;
  select t.value into v_t from jsonb_array_elements(v_koord) t(value) where t.value ->> 'id' = v_auf_n limit 1;
  if v_t is null or coalesce(v_t ->> 'status', '') not in ('erledigt', 'geprueft') then
    raise exception 'Dieser Schritt ist noch nicht erledigt' using errcode = '22023';
  end if;
  select t.value into v_m from jsonb_array_elements(v_koord) t(value) where t.value ->> 'id' = v_auf_m limit 1;
  if v_m is null or v_m ->> 'refId' is distinct from p_kette_id or v_m ->> 'abhaengigVon' is distinct from v_auf_n then
    raise exception 'Die Weitergabe fehlt — zuerst „Erledigt melden und weitergeben“' using errcode = '22023';
  end if;
  -- le rang suivant du dossier (kette.js naechsterRang : le plus grand rang, oui compris, + 1)
  select coalesce(max(greatest(coalesce((case when jsonb_typeof(e.value -> 'rang') = 'number' then (e.value ->> 'rang')::numeric end), 0),
                               coalesce((case when jsonb_typeof(e.value #> '{freigabe,rang}') = 'number' then (e.value #>> '{freigabe,rang}')::numeric end), 0))), 0)::integer + 1
    into v_rang from jsonb_array_elements(v_d -> 'schritte') e(value);
  select p.name, p.drole into v_name, v_drole from public.profiles p where p.id = auth.uid();
  v_jetzt := to_char(clock_timestamp() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  v_e := v_e || jsonb_build_object(
    'stand', 'erledigt', 'rang', v_rang + 1,
    'freigabe', jsonb_build_object('von', v_name, 'rolle', v_drole, 'am', v_jetzt, 'rang', v_rang, 'sammel', false),
    'ergebnis', jsonb_build_object('tor', 'todoRepository.todoSpeichern', 'aufgabe', v_auf_m, 'schonDa', true, 'von', v_name),
    'refus', null,
    'versuche', coalesce((case when jsonb_typeof(v_e -> 'versuche') = 'number' then (v_e ->> 'versuche')::integer end), 0) + 1,
    'am', v_jetzt);
  v_d := jsonb_set(v_d, array['schritte', v_j::text], v_e) || jsonb_build_object('geaendertAm', v_jetzt);
  v_liste := jsonb_set(v_liste, array[v_i::text], v_d);
  update public.app_state
     set value = v_liste::text, version = coalesce(v_row.version, 0) + 1, updated_at = now()
   where key = 'state:ketten' and version is not distinct from v_row.version;
  if not found then
    raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
  end if;
  return jsonb_build_object('kette_id', p_kette_id, 'nr', p_nr, 'eingetragen', p_nr + 1, 'unveraendert', false);
end;
$$;
comment on function public.tagesbericht_ablauf_weitergabe_eintragen(text, integer) is
  'Tagesbericht G2 — der Träger der Funktion von Schritt n (heute) trägt die Weitergabe SEINES Schrittes in den Ablauf (state:ketten) ein, sonst nichts. Kein neues Recht.';
revoke execute on function public.tagesbericht_ablauf_weitergabe_eintragen(text, integer) from public, anon;
grant execute on function public.tagesbericht_ablauf_weitergabe_eintragen(text, integer) to authenticated, service_role;
