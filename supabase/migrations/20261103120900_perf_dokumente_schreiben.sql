-- =============================================================================
-- PERF 03.11.2026 — EINE FICHE SCHREIBEN KOSTET EINE FICHE (state:dokumente) :
-- dokument_setzen liest die Liste EINMAL, die Folger beweisen die Zeile EINMAL,
-- kv_zeilen_domaene ohne 116 reguläre Ausdrücke je Aufruf.
-- =============================================================================
-- BEFUND (Prod uvtruhrykxkvjutbzkup, 03.11., nur lesend ; PGlite gemessen) :
--  · state:dokumente = 2 288 461 Bytes, 295 Fiches, v5948. pg_stat_statements :
--    dokument_setzen 655 Aufrufe Ø 925,8 ms (max 7,1 s), WAL ≈ 2,03 Mo je Aufruf ;
--    die k4-Nachspiel-Blöcke (do $k4$ …) bis 25 s.
--  · PGlite, Blob 2,2 Mo / 295 Fiches, Konto Disposition, Schalter wie Prod
--    (schreib_zeile.dokumente = ein, kv_spiegel.dokumente = an, lies_zeile.ln = ein),
--    pg_stat_user_functions je Schreibung einer Fiche :
--      dokument_setzen (selbst) ≈ 107 ms : die Liste wird FÜNFMAL gelesen —
--        json_typeof(v_alt::json) (Prüfung des ganzen Texts), dann zweimal
--        json_array_elements(v_alt::json) (jedes Mal Prüfung + Zerlegung) ;
--      die Folger prüfen JEDER für sich md5(new.value) gegen
--        josan.dokument_teil_md5 (trg_93_dokumente_papierkorb, kvs_dokumente
--        über trg_95_kv_spiegel, trg_97_dokumente_kopf_stand,
--        trg_97_u2_dokumente_zeilen_folgen) : vier md5 über 2,2 Mo ;
--      kv_zeilen_domaene ≈ 4–7 ms je Aufruf (Prod 2,3 ms), zweimal je Schreibung
--        (trg_96_kv_zeilen_form, trg_97_u1_kv_zeilen_blob) : regexp gegen 116
--        Muster, von denen 114 ein wörtlicher Schlüssel sind (« ^state:x$ »).
--  · kv_spiegel / kvs_dokumente (Tabelle ausgangsdokumente) ist NICHT doppelt :
--    gelesen von dokument_lesen (Spiegel zuerst, solange kv_spiegel.dokumente =
--    an), von ext28_dokument_cas_basis (der CAS je Fiche, read_from
--    « dokumente:cas » = fiche in Prod : ausgangsdokumente.kv_version datiert
--    jede Fiche), dokument_kette_lesen (dual/tables), papierkorb (ext21). Der
--    Spiegel bleibt AN ; er nimmt nur den geteilten Beweis (②).
--
-- WAS :
--  ① dokument_teil_bewiesen(key, version, value) — DER Beweis von
--    20261029160410 (josan.dokument_teil gesetzt UND md5(Zeile) =
--    josan.dokument_teil_md5), EINMAL je (Transaktion, Schlüssel, Version,
--    Länge, erwartetes md5) gerechnet und in josan.dokument_teil_beweis
--    (transaktionslokal) gemerkt ; die folgenden Folger lesen die Marke.
--    Ergebnis IDENTISCH zum bisherigen Ausdruck (falsch ohne Teil/md5).
--  ② die vier Folger nehmen ① statt ihres md5 — sonst Wort für Wort ihr Körper
--    von heute : app_state_dokumente_papierkorb (20261030270000), kvs_dokumente
--    (20261029160500), dokumente_kopf_stand_folgen (20261030240200),
--    dokumente_zeilen_folgen (20261102180000). Bewiesen → jeder Folger behandelt
--    NUR die eine Fiche (wie bisher) ; sonst sein ganzer Weg (wie bisher).
--    dokumente_zeilen_folgen führt dazu dokumente_zeilen_stand (neu, ⑤).
--  ③ dokument_setzen : dieselbe Liste, derselbe Text (Fiche für Fiche ihr
--    Originaltext, die neue am Platz der ersten Fiche ihrer id oder am Ende),
--    dieselben Fehler — aber EINE Zerlegung (json_array_elements einmal,
--    materialisiert) statt fünf. Die Prüfung « ist eine Liste » : beginnt der
--    Text (nach Leerraum) mit « [ », ist er — wenn lesbar — eine Liste, und
--    unlesbar scheitert er an DERSELBEN Stelle (json-Eingabe) mit DERSELBEN
--    Meldung ; sonst der alte Ausdruck json_typeof(v_alt::json) wörtlich.
--  ④ kv_zeilen_domaene(key) : kv_zeilen_domaene_index (neu, abgeleitet, je
--    Statement aus kv_zeilen_domaenen neu gebaut) — wörtliche Muster
--    « ^<ohne Metazeichen>$ » als Gleichheit (Primärschlüssel), die übrigen
--    (Prod : 2, ^plan:praesenz:.+$ und ^chat:konv:.+$) als regulärer Ausdruck ;
--    Ergebnis = kleinste passende Domäne, wie « order by domaene limit 1 ».
--    Bewiesen in Prod und Staging (lesend, dieselbe Ableitung inline) : 770 bzw.
--    1 584 Schlüssel (app_state, demo:-Varianten, kv_zeilen, '', NULL), 0 Abweichung.
--  ⑤ dokumente_zeilen_stand(key, version, am, laenge) : « die Zeilen von
--    state:dokumente sind die Fiches DIESER Version » — gesetzt nach einem
--    vollen Abgleich, fortgeschrieben nach einer bewiesenen Fiche NUR wenn er
--    vorher stimmte. Gelesen von dokumente_ketten_lesen (20261103120920) ;
--    falsch/fehlend → der Leser nimmt den Blob wie heute.
--
-- Rechte : kein GRANT an Clients, keine Policy ; neue Tabellen RLS an, nur
-- Eigentümer (wie kv_zeilen). Daten : nichts wird gelöscht (der Index ist eine
-- Ableitung von kv_zeilen_domaenen und wird aus ihr neu gebaut).
-- REJOUABLE : create or replace, if not exists, drop trigger if exists.
-- ROLLBACK (Körper von heute zurück, in dieser Reihenfolge) :
--   dokument_setzen aus 20261031022000 ; app_state_dokumente_papierkorb aus
--   20261030270000 ; kvs_dokumente aus 20261029160500 ;
--   dokumente_kopf_stand_folgen aus 20261030240200 ; dokumente_zeilen_folgen aus
--   20261102180000 ; kv_zeilen_domaene aus 20261031161100 (create or replace) ;
--   drop trigger if exists trg_kv_zeilen_domaene_index on public.kv_zeilen_domaenen;
--   drop function if exists public.kv_zeilen_domaene_index_trg();
--   drop function if exists public.kv_zeilen_domaene_index_neu();
--   drop function if exists public.kv_zeilen_muster_woertlich(text);
--   drop function if exists public.dokument_teil_bewiesen(text, bigint, text);
--   (kv_zeilen_domaene_index / dokumente_zeilen_stand dürfen liegen bleiben.)
-- =============================================================================

-- ① --------------------------------------------------------------------------
create or replace function public.dokument_teil_bewiesen(p_key text, p_version bigint, p_value text)
returns boolean
language plpgsql
volatile
set search_path = public, pg_temp
as $$
declare
  v_md5  text := nullif(current_setting('josan.dokument_teil_md5', true), '');
  v_tag  text;
  v_memo text;
  v_ok   boolean;
begin
  if nullif(current_setting('josan.dokument_teil', true), '') is null or v_md5 is null or p_value is null then
    return false;
  end if;
  v_tag := txid_current()::text || '|' || coalesce(p_key, '') || '|' || coalesce(p_version::text, '')
           || '|' || octet_length(p_value)::text || '|' || v_md5;
  v_memo := coalesce(current_setting('josan.dokument_teil_beweis', true), '');
  if v_memo = 't|' || v_tag then return true; end if;
  if v_memo = 'f|' || v_tag then return false; end if;
  v_ok := md5(p_value) = v_md5;
  perform set_config('josan.dokument_teil_beweis', case when v_ok then 't|' else 'f|' end || v_tag, true);
  return v_ok;
end;
$$;
comment on function public.dokument_teil_bewiesen(text, bigint, text) is
  'PERF 03.11.2026 : der Beweis von dokument_setzen (josan.dokument_teil + md5 der Zeile = josan.dokument_teil_md5), einmal je Transaktion/Schluessel/Version gerechnet und gemerkt.';
revoke all on function public.dokument_teil_bewiesen(text, bigint, text) from public, anon, authenticated;

-- ② --------------------------------------------------------------------------
create or replace function public.app_state_dokumente_papierkorb()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_ids    text[];
  v_quelle text;
begin
  if tg_op = 'UPDATE' then
    if old.value is not distinct from new.value then return null; end if;
    -- dokument_setzen remplace ou ajoute UNE fiche : la ligne écrite est celle
    -- qu'il a composée (même empreinte que kvs_dokumente) → rien ne sort.
    -- PERF 03.11.2026 : l'empreinte est prouvée une fois (dokument_teil_bewiesen).
    if public.dokument_teil_bewiesen(new.key, new.version, new.value) then
      return null;
    end if;
  end if;
  begin
    v_ids := array(select json_array_elements_text(nullif(current_setting('josan.dokumente_entfernen', true), '')::json));
  exception when others then
    v_ids := '{}';
  end;
  if coalesce(array_length(v_ids, 1), 0) > 0 and tg_op = 'UPDATE' then
    v_quelle := 'loeschgeste';
  else
    v_ids := null;
    v_quelle := case when tg_op = 'DELETE' then 'zeile_geloescht'
                     when v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then 'dienst'
                     else 'schreiben' end;
  end if;
  begin
    perform public.papierkorb_einlegen(old.key, old.value, case when tg_op = 'UPDATE' then new.value end,
              v_ids, old.version, v_quelle, nullif(current_setting('josan.papierkorb_grund', true), ''));
  exception when invalid_text_representation or invalid_parameter_value then
    -- une ancienne valeur illisible n'a pas de fiches à déposer
    null;
  end;
  return null;
end;
$$;
revoke all on function public.app_state_dokumente_papierkorb() from public, anon, authenticated;

create or replace function public.kvs_dokumente(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  r        record;
  e        jsonb;
  v_sids   text[];
  v_schr   int := 0;
  v_weg    int := 0;
  v_fehler int := 0;
  v_teil   text := nullif(current_setting('josan.dokument_teil', true), '');
  v_daten  jsonb;
begin
  -- R3.4 : le raccourci seulement si la ligne écrite est EXACTEMENT celle que
  -- dokument_setzen a composée (même empreinte) ; sinon un déclencheur AVANT
  -- l'a réécrite, et le miroir rapproche les deux listes réellement écrites.
  -- PERF 03.11.2026 : l'empreinte est prouvée une fois (dokument_teil_bewiesen).
  if v_teil is not null and p_alt is not null and p_neu is not null
     and public.dokument_teil_bewiesen(p_key, p_version, p_neu) then
    v_daten := nullif(current_setting('josan.dokument_teil_daten', true), '')::jsonb;
  else
    v_teil := null;
  end if;
  for r in
    -- 3.3.2 : la comparaison étroite (kvs_dokumente_aenderungen), même résultat
    select x.eintrag_id, x.daten, x.weg from public.kvs_dokumente_aenderungen(p_alt, p_neu) x where v_teil is null
    union all
    select v_teil, v_daten, false where v_teil is not null and v_daten is not null
  loop
    if r.weg then
      delete from public.ausgangsdokumente
       where id = r.eintrag_id and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    e := r.daten;
    begin
      v_sids := case when jsonb_typeof(e -> 'sids') = 'array'
                     then array(select jsonb_array_elements_text(e -> 'sids')) end;
      insert into public.ausgangsdokumente as t
        (id, wurzel, vorgaenger, version, modell_version, vorlage, vorlage_version, akte, baustelle,
         sids, zeitraum, felder, tabellen, zu_ergaenzen, zustand, erstellt_am, erstellt_von,
         geaendert_am, ausgabe, rueckgabe, verlauf, daten, kv_version, updated_at)
      values
        (r.eintrag_id, coalesce(e ->> 'wurzel', r.eintrag_id), e ->> 'vorgaenger',
         coalesce((e ->> 'version')::int, 1), coalesce((e ->> 'modellVersion')::int, 1),
         e ->> 'vorlage', e ->> 'vorlageVersion', e ->> 'akte', e ->> 'baustelle',
         v_sids, nullif(e -> 'zeitraum', 'null'), nullif(e -> 'felder', 'null'),
         nullif(e -> 'tabellen', 'null'), nullif(e -> 'zuErgaenzen', 'null'),
         coalesce(e ->> 'zustand', 'Entwurf'), public.kv_ts(e ->> 'erstelltAm'), e ->> 'erstelltVon',
         public.kv_ts(e ->> 'geaendertAm'), nullif(e -> 'ausgabe', 'null'), nullif(e -> 'rueckgabe', 'null'),
         coalesce(case when jsonb_typeof(e -> 'verlauf') = 'array' then e -> 'verlauf' end, '[]'::jsonb),
         e, p_version, now())
      on conflict (id) do update set
        wurzel = excluded.wurzel, vorgaenger = excluded.vorgaenger, version = excluded.version,
        modell_version = excluded.modell_version, vorlage = excluded.vorlage,
        vorlage_version = excluded.vorlage_version, akte = excluded.akte, baustelle = excluded.baustelle,
        sids = excluded.sids, zeitraum = excluded.zeitraum, felder = excluded.felder,
        tabellen = excluded.tabellen, zu_ergaenzen = excluded.zu_ergaenzen, zustand = excluded.zustand,
        erstellt_am = excluded.erstellt_am, erstellt_von = excluded.erstellt_von,
        geaendert_am = excluded.geaendert_am, ausgabe = excluded.ausgabe, rueckgabe = excluded.rueckgabe,
        verlauf = excluded.verlauf, daten = excluded.daten, kv_version = excluded.kv_version,
        updated_at = now()
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('dokumente', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;

  -- alt NULL = tout aligner : ce que le KV ne porte plus quitte la table.
  if p_alt is null then
    delete from public.ausgangsdokumente t
     where coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv_eintraege(p_neu, 'liste') n where n.eintrag_id = t.id);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler,
    'teil', v_teil is not null);
end;
$$;
revoke all on function public.kvs_dokumente(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.dokumente_kopf_stand_folgen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_s       public.dokumente_kopf_stand%rowtype;
  v_teil    text;
  v_daten   text;
  v_hat_alt text;
  v_alt     text;
  v_dok     jsonb;
  v_flag    boolean;
  v_pos     bigint;
  v_ma_teil text;     -- 240200
begin
  if tg_op = 'DELETE' then
    delete from public.dokumente_kopf_stand where key = old.key;
    return null;
  end if;
  if new.value is null then
    delete from public.dokumente_kopf_stand where key = new.key;
    return null;
  end if;

  if tg_op = 'UPDATE' then
    select * into v_s from public.dokumente_kopf_stand s where s.key = new.key;
    if found and v_s.gueltig and v_s.version = old.version and v_s.am is not distinct from old.updated_at
       and old.value is not null and v_s.laenge = octet_length(old.value) then
      -- la valeur n'a pas bougé (version ou horodatage seuls) : le stand suit la ligne
      if octet_length(new.value) = v_s.laenge and new.value = old.value then
        update public.dokumente_kopf_stand set version = new.version, am = new.updated_at where key = new.key;
        return null;
      end if;
      -- dokument_setzen : une fiche nommée, la ligne exactement celle que la porte a cousue
      v_teil    := nullif(current_setting('josan.dokument_teil', true), '');
      v_daten   := current_setting('josan.dokument_teil_daten', true);
      v_hat_alt := current_setting('josan.dokument_teil_hat_alt', true);
      v_alt     := current_setting('josan.dokument_teil_alt', true);
      -- PERF 03.11.2026 : l'empreinte est prouvée une fois (dokument_teil_bewiesen).
      if v_teil is not null and v_hat_alt in ('t', 'f') and coalesce(v_daten, '') <> ''
         and jsonb_typeof(v_s.liste) = 'array'
         and octet_length(new.value) = v_s.laenge + octet_length(v_daten)
               - (case when v_hat_alt = 't' then octet_length(v_alt)
                       when jsonb_array_length(v_s.liste) = 0 then 0 else -1 end)
         and public.dokument_teil_bewiesen(new.key, new.version, new.value) then
        begin
          v_dok := v_daten::jsonb;
          -- 240200 : la position par la colonne `ids` (même règle : la première fiche-objet de cet id)
          v_pos := case when v_s.ids is not null then array_position(v_s.ids, v_teil) else (
            select t.o from jsonb_array_elements(v_s.liste) with ordinality t(e, o)
             where jsonb_typeof(t.e) = 'object' and t.e ->> 'id' = v_teil order by t.o limit 1) end;
          if (v_pos is not null) = (v_hat_alt = 't') then
            v_flag := public.dokument_offene_pflicht(v_dok);
            if v_pos is not null then
              update public.dokumente_kopf_stand
                 set liste = jsonb_set(liste, array[(v_pos - 1)::text], public.dokument_kopf_aus(v_dok)),
                     n = n - (case when pflicht[v_pos] then 1 else 0 end) + (case when v_flag then 1 else 0 end),
                     pflicht[v_pos] = v_flag,
                     version = new.version, am = new.updated_at, laenge = octet_length(new.value)
               where key = new.key;
            else
              update public.dokumente_kopf_stand
                 set liste = liste || jsonb_build_array(public.dokument_kopf_aus(v_dok)),
                     n = n + (case when v_flag then 1 else 0 end),
                     pflicht = array_append(pflicht, v_flag),
                     ids = case when ids is not null then array_append(ids, v_teil) end,
                     version = new.version, am = new.updated_at, laenge = octet_length(new.value)
               where key = new.key;
            end if;
            return null;
          end if;
        exception when others then
          null;   -- le calcul entier, plus bas
        end;
      end if;
      -- 240200 : le geste du MA par dokument_setzen — la garde (trg_15) a réécrit
      -- la ligne et nommé la seule fiche qui change (voir l'en-tête).
      v_ma_teil := nullif(current_setting('josan.dokument_ma_teil', true), '');
      -- `eindeutig` : l'ancienne liste n'a que des fiches-objets, chacune à id non vide et unique.
      if v_ma_teil is not null and v_ma_teil = v_teil and v_hat_alt = 't'
         and jsonb_typeof(v_s.liste) = 'array' and v_s.eindeutig is true and v_s.ids is not null
         and hashtextextended(new.value, 0)::text = current_setting('josan.dokument_ma_hash', true) then
        begin
          v_dok := current_setting('josan.dokument_ma_dok', true)::jsonb;
          v_pos := array_position(v_s.ids, v_teil);
          if v_pos is not null and jsonb_typeof(v_dok) = 'object' and v_dok ->> 'id' = v_teil then
            v_flag := public.dokument_offene_pflicht(v_dok);
            update public.dokumente_kopf_stand
               set liste = jsonb_set(liste, array[(v_pos - 1)::text], public.dokument_kopf_aus(v_dok)),
                   n = n - (case when pflicht[v_pos] then 1 else 0 end) + (case when v_flag then 1 else 0 end),
                   pflicht[v_pos] = v_flag,
                   version = new.version, am = new.updated_at, laenge = octet_length(new.value)
             where key = new.key;
            return null;
          end if;
        exception when others then
          null;   -- le calcul entier, plus bas
        end;
      end if;
    end if;
  end if;

  perform public.dokumente_kopf_stand_setzen(new.key, new.value, new.version, new.updated_at);
  return null;
end;
$$;
revoke all on function public.dokumente_kopf_stand_folgen() from public, anon, authenticated;

-- ⑤ (vor dem Folger, der ihn schreibt) ---------------------------------------
create table if not exists public.dokumente_zeilen_stand (
  key        text primary key,
  version    bigint not null,
  am         timestamptz,
  laenge     bigint not null,
  gesetzt_am timestamptz not null default now()
);
comment on table public.dokumente_zeilen_stand is
  'PERF 03.11.2026 : die Zeilen (kv_zeilen) von state:dokumente sind die Fiches DIESER Version (version, am, laenge des KV). Gesetzt von dokumente_zeilen_folgen ; gelesen von dokumente_ketten_lesen.';
alter table public.dokumente_zeilen_stand enable row level security;
revoke all on table public.dokumente_zeilen_stand from public, anon, authenticated;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('dokumente_zeilen_stand', 'system',
  'PERF 03.11.2026 : Marke je Schluessel, dass kv_zeilen die Fiches der aktuellen KV-Version traegt ; abgeleitet, vom Ausloeser trg_97_u2_dokumente_zeilen_folgen gehalten.',
  null)
on conflict (tabelle) do nothing;

create or replace function public.dokumente_zeilen_folgen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_teil  text;
  v_daten text;
  v_spec  jsonb;
  v_dok   jsonb;
  v_r     jsonb;
begin
  if new.key is distinct from 'state:dokumente' or new.value is null then return null; end if;
  if to_regprocedure('public.schreib_zeile_an(text)') is null or not public.schreib_zeile_an('dokumente') then
    return null;   -- Schalter AUS (oder Kern zurückgebaut) : wie heute, nichts
  end if;
  if tg_op = 'UPDATE' and new.value is not distinct from old.value then
    -- PERF 03.11.2026 : derselbe Wert, die Zeilen bleiben richtig — der Stand folgt der Version
    update public.dokumente_zeilen_stand s set version = new.version, am = new.updated_at, gesetzt_am = now()
     where s.key = new.key and s.version = old.version and s.am is not distinct from old.updated_at
       and s.laenge = octet_length(old.value);
    return null;
  end if;
  begin
    -- dokument_setzen : eine Fiche, die Zeile ist bewiesen dieselbe, die die Porte genäht hat
    -- PERF 03.11.2026 : der Beweis einmal (dokument_teil_bewiesen)
    v_teil  := nullif(current_setting('josan.dokument_teil', true), '');
    v_daten := nullif(current_setting('josan.dokument_teil_daten', true), '');
    if v_teil is not null and v_daten is not null
       and public.dokument_teil_bewiesen(new.key, new.version, new.value) then
      v_dok := v_daten::jsonb;
      select d.spec -> 0 into v_spec from public.kv_zeilen_domaenen d where d.domaene = 'dokumente';
      if jsonb_typeof(v_dok) = 'object' and coalesce(public.kv_zeilen_eid(v_dok, v_spec), '') = v_teil then
        insert into public.kv_zeilen as k (schluessel, teil, eintrag_id, domaene, daten, version, geaendert_am, geaendert_von, geste)
        values (new.key, '', v_teil, 'dokumente', v_dok, 1, now(), auth.uid(), null)
        on conflict (schluessel, teil, eintrag_id) do update
          set daten = excluded.daten, version = k.version + 1, geaendert_am = now(), geaendert_von = auth.uid(),
              geste = null, domaene = excluded.domaene
          where k.daten is distinct from excluded.daten;
        -- PERF 03.11.2026 : stimmte der Stand VOR dieser Schreibung, stimmt er danach (eine Fiche mehr/anders)
        if tg_op = 'UPDATE' then
          update public.dokumente_zeilen_stand s
             set version = new.version, am = new.updated_at, laenge = octet_length(new.value), gesetzt_am = now()
           where s.key = new.key and s.version = old.version and s.am is not distinct from old.updated_at
             and s.laenge = octet_length(old.value);
        end if;
        return null;
      end if;
    end if;
    v_r := public.dokumente_zeilen_abgleichen(new.value, new.key);
    if coalesce((v_r ->> 'ok')::boolean, false) then
      insert into public.dokumente_zeilen_stand as s (key, version, am, laenge, gesetzt_am)
      values (new.key, new.version, new.updated_at, octet_length(new.value), now())
      on conflict (key) do update
        set version = excluded.version, am = excluded.am, laenge = excluded.laenge, gesetzt_am = now();
    end if;
  exception when others then
    raise warning 'dokumente_zeilen_folgen : Zeilen nicht nachgezogen (%) — die Schreibung bleibt, kv_zeilen_paritaet zeigt es', sqlerrm;
  end;
  return null;
end;
$$;
revoke all on function public.dokumente_zeilen_folgen() from public, anon, authenticated;

-- ③ --------------------------------------------------------------------------
create or replace function public.dokument_setzen(p_key text, p_dok text, p_version bigint)
returns jsonb
language plpgsql
set search_path = public, pg_temp
as $$
-- LE TEXTE, PAS jsonb. `jsonb` range les clés d'un objet à sa façon : une
-- fiche relue n'aurait plus le texte que le navigateur a écrit, et le client
-- compare des contenus par JSON.stringify (ablage.js, `inhalt`) — chaque
-- démarrage aurait vu « changé » et réécrit (mesuré au banc de démarrage).
-- La liste est donc recousue en TEXTE : les autres fiches gardent leur texte
-- à l'octet, la fiche posée est le texte reçu. jsonb ne sert qu'à vérifier.
-- PERF 03.11.2026 : la liste est lue UNE fois (json_array_elements, matérialisé).
declare
  v_dok   jsonb;
  v_id    text;
  v_alt   text;
  v_pos   bigint;
  v_neu   text;
  v_ver   bigint;
  v_alt_dok text;   -- EXT-03
  v_basis bigint := p_version;   -- EXT-28 D2 : la version sur laquelle on écrit
  v_fiche boolean := false;      -- EXT-28 D2 : écrite par le CAS de la fiche
begin
  if p_key is null or p_key not in ('state:dokumente', 'demo:state:dokumente') then
    raise exception 'dokument_setzen : clé non admise (%)', p_key using errcode = '22023';
  end if;
  begin
    v_dok := p_dok::jsonb;
  exception when others then
    raise exception 'dokument_setzen : document sans id (JSON illisible)' using errcode = '22023';
  end;
  v_id := v_dok ->> 'id';
  if v_dok is null or jsonb_typeof(v_dok) <> 'object' or coalesce(v_id, '') = '' then
    raise exception 'dokument_setzen : document sans id' using errcode = '22023';
  end if;
  if p_version is null then
    raise exception 'dokument_setzen : version attendue manquante' using errcode = '22023';
  end if;

  -- La ligne telle que la RLS la montre, à la version lue par le navigateur.
  select a.value into v_alt from public.app_state a where a.key = p_key and a.version = p_version;
  if not found then
    -- EXT-28 D2 : la clé a bougé. Derrière read_from["dokumente:cas"] = fiche SEULEMENT, la
    -- fiche (et sa chaîne) inchangée depuis p_version s'écrit sur la version courante.
    v_basis := public.ext28_dokument_cas_basis(p_key, array[v_id], v_dok, p_version);
    if v_basis is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
    select a.value into v_alt from public.app_state a where a.key = p_key and a.version = v_basis;
    if not found then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
    v_fiche := true;
  end if;
  v_alt := coalesce(v_alt, '[]');
  -- PERF 03.11.2026 : un texte qui commence par « [ » est une liste s'il est lisible (et illisible,
  -- il tombe plus bas sur la même lecture json, avec la même erreur) ; sinon la vérification d'origine.
  if left(ltrim(left(v_alt, 64), E' \t\n\r'), 1) <> '[' then
    if json_typeof(v_alt::json) <> 'array' then
      raise exception 'dokument_setzen : la clé ne porte pas une liste' using errcode = '22023';
    end if;
  end if;

  -- `json` (et non jsonb) rend chaque élément dans son texte d'origine.
  -- EXT-03 (28.10.2026) : la même recherche rend aussi le TEXTE de l'ancienne
  -- fiche (même passe, même coût) ; la garde trg_16 la juge sans relire la liste.
  -- PERF 03.11.2026 : position, ancienne fiche et liste recousue dans la MÊME passe.
  with e as materialized (
    select t.e, t.o from json_array_elements(v_alt::json) with ordinality t(e, o)
  ), p as (
    select min(e.o) filter (where json_typeof(e.e) = 'object' and e.e ->> 'id' = v_id) as pos from e
  )
  select p.pos,
         (select e.e::text from e where e.o = p.pos),
         '[' || coalesce((select string_agg(case when e.o = p.pos then p_dok else e.e::text end, ',' order by e.o) from e)
                           || case when p.pos is null then ',' || p_dok else '' end,
                         p_dok) || ']'
    into v_pos, v_alt_dok, v_neu
    from p;

  -- Le miroir (kvs_dokumente) apprend QUEL document a changé : il ne relira
  -- pas les deux listes. Local à la transaction ; effacé juste après.
  perform set_config('josan.dokument_teil', v_id, true);
  perform set_config('josan.dokument_teil_daten', p_dok, true);
  -- R3.4 : l'empreinte de la ligne QUE CETTE PORTE écrit. Un déclencheur AVANT
  -- qui la réécrit (la garde du Mitarbeiter) change l'empreinte : le miroir
  -- reprend alors la ligne réellement écrite, pas la demande du navigateur.
  perform set_config('josan.dokument_teil_md5', md5(v_neu), true);
  -- EXT-03 : l'ancienne fiche pour la garde (vide = fiche née) ; local, effacé après.
  perform set_config('josan.dokument_teil_alt', coalesce(v_alt_dok, ''), true);
  perform set_config('josan.dokument_teil_hat_alt', case when v_pos is null then 'f' else 't' end, true);
  update public.app_state a
     set value = v_neu, version = v_basis + 1, updated_at = now()
   where a.key = p_key and a.version = v_basis
  returning a.version into v_ver;
  perform set_config('josan.dokument_teil', '', true);
  perform set_config('josan.dokument_teil_daten', '', true);
  perform set_config('josan.dokument_teil_md5', '', true);
  perform set_config('josan.dokument_teil_alt', '', true);
  perform set_config('josan.dokument_teil_hat_alt', '', true);
  perform set_config('josan.dokument_teil_beweis', '', true);   -- PERF 03.11.2026 : la marque de ①
  if v_ver is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
  if v_fiche then return jsonb_build_object('ok', true, 'version', v_ver, 'cas', 'fiche'); end if;
  return jsonb_build_object('ok', true, 'version', v_ver);
end;
$$;
revoke all on function public.dokument_setzen(text, text, bigint) from public, anon;
grant execute on function public.dokument_setzen(text, text, bigint) to authenticated, service_role;

-- ④ --------------------------------------------------------------------------
-- Ein Muster ist wörtlich, wenn es « ^…$ » ist und dazwischen kein Metazeichen trägt :
-- dann trifft es genau den Schlüssel zwischen ^ und $ (ARE : $ nur am Ende, ohne Optionen).
create or replace function public.kv_zeilen_muster_woertlich(p_muster text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when left(p_muster, 1) = '^' and right(p_muster, 1) = '$' and length(p_muster) >= 2
               and translate(substr(p_muster, 2, length(p_muster) - 2), '.^$*+?()[]{}|' || chr(92), '')
                   = substr(p_muster, 2, length(p_muster) - 2)
              then substr(p_muster, 2, length(p_muster) - 2) end;
$$;
revoke all on function public.kv_zeilen_muster_woertlich(text) from public, anon, authenticated;

create table if not exists public.kv_zeilen_domaene_index (
  art        text not null check (art in ('exakt', 'muster')),
  schluessel text not null,
  domaene    text not null,
  primary key (art, schluessel, domaene)
);
comment on table public.kv_zeilen_domaene_index is
  'PERF 03.11.2026 : Ableitung von kv_zeilen_domaenen fuer kv_zeilen_domaene — exakt = woertliches Muster (Grundschluessel), muster = regulaerer Ausdruck. Je Statement auf kv_zeilen_domaenen neu gebaut.';
alter table public.kv_zeilen_domaene_index enable row level security;
revoke all on table public.kv_zeilen_domaene_index from public, anon, authenticated;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('kv_zeilen_domaene_index', 'system',
  'PERF 03.11.2026 : abgeleiteter Index Grundschluessel → Domaene (aus kv_zeilen_domaenen), von trg_kv_zeilen_domaene_index gehalten.',
  null)
on conflict (tabelle) do nothing;

create or replace function public.kv_zeilen_domaene_index_neu()
returns void
language sql
security definer
set search_path = public, pg_temp
as $$
  delete from public.kv_zeilen_domaene_index;
  insert into public.kv_zeilen_domaene_index (art, schluessel, domaene)
  select case when public.kv_zeilen_muster_woertlich(d.muster) is not null then 'exakt' else 'muster' end,
         coalesce(public.kv_zeilen_muster_woertlich(d.muster), d.muster), d.domaene
    from public.kv_zeilen_domaenen d
   where d.muster is not null and d.domaene is not null
  on conflict do nothing;
$$;
revoke all on function public.kv_zeilen_domaene_index_neu() from public, anon, authenticated;

create or replace function public.kv_zeilen_domaene_index_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  perform public.kv_zeilen_domaene_index_neu();
  return null;
end;
$$;
revoke all on function public.kv_zeilen_domaene_index_trg() from public, anon, authenticated;
drop trigger if exists trg_kv_zeilen_domaene_index on public.kv_zeilen_domaenen;
create trigger trg_kv_zeilen_domaene_index
  after insert or update or delete or truncate on public.kv_zeilen_domaenen
  for each statement execute function public.kv_zeilen_domaene_index_trg();

select public.kv_zeilen_domaene_index_neu();

create or replace function public.kv_zeilen_domaene(p_key text)
returns public.kv_zeilen_domaenen
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  -- PERF 03.11.2026 : dieselbe Antwort wie « regexp_replace(key, '^demo:', '') ~ muster order by domaene
  -- limit 1 » — die wörtlichen Muster als Gleichheit, nur die übrigen als regulärer Ausdruck.
  with g as (select case when coalesce(p_key, '') like 'demo:%' then substr(p_key, 6) else coalesce(p_key, '') end as k)
  select d.* from public.kv_zeilen_domaenen d
   where d.domaene = (select min(x.domaene) from (
            select i.domaene from public.kv_zeilen_domaene_index i, g
             where i.art = 'exakt' and i.schluessel = g.k
            union all
            select i.domaene from public.kv_zeilen_domaene_index i, g
             where i.art = 'muster' and g.k ~ i.schluessel) x)
   limit 1;
$$;
revoke all on function public.kv_zeilen_domaene(text) from public, anon;
grant execute on function public.kv_zeilen_domaene(text) to authenticated, service_role;

-- ⑤ der heutige Stand der Zeilen (nur Schalter EIN ; der Abgleich ist idempotent, 20261102180000 ③)
do $$
declare
  a record;
  r jsonb;
begin
  if to_regprocedure('public.schreib_zeile_an(text)') is null or not public.schreib_zeile_an('dokumente') then
    return;
  end if;
  for a in select s.key, s.value, s.version, s.updated_at from public.app_state s
            where s.key = 'state:dokumente' and s.value is not null loop
    r := public.dokumente_zeilen_abgleichen(a.value, a.key);
    if coalesce((r ->> 'ok')::boolean, false) then
      insert into public.dokumente_zeilen_stand as s (key, version, am, laenge, gesetzt_am)
      values (a.key, a.version, a.updated_at, octet_length(a.value), now())
      on conflict (key) do update
        set version = excluded.version, am = excluded.am, laenge = excluded.laenge, gesetzt_am = now();
    end if;
  end loop;
end
$$;
