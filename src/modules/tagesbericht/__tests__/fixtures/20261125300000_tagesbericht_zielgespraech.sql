-- =============================================================================
-- 20261125300000 · TAGESBERICHT — E4 : ZIELGESPRÄCH (préparation, compte rendu convenu, Entwicklungsziel posé
-- ensemble). Concept v7 §0 Q1 (pas de Betriebsrat ni de DSB : E4 n'attend plus le §94 BetrVG), Q4 (objectifs de
-- fonction ET Entwicklungsziel, SANS verdict, sans note ni classement, sans lien avec une rémunération), §4 « E »
-- et « B », §6 (P4 refusé, avec garde serveur) ; axe T4 §2.4 ; décisions TB.2 (E : Zielgespräch une fois par an).
-- Base : 5446cc2601 — 20261125220000 (B · Dialog) et 20261125240000 (E · Ziele) NON modifiés ; aucune de leurs
-- fonctions n'est redéfinie ici (ce fichier les APPELLE : la porte E, la GF et les cloches de B).
-- =============================================================================
-- CE QUE CE FICHIER POSE (rejouable ; AUCUNE donnée existante touchée ; AUCUN droit neuf ou retiré ;
-- AUCUN DELETE ; AUCUNE écriture dans le journal ni dans l'état de l'app) :
--  ① deux tables (RLS ACTIVÉE, AUCUNE policy, tout REVOKÉ ; classe betrieb ; jamais de DELETE : archiviert_am) :
--    · tagesbericht_zielgespraeche      un entretien GF ↔ une personne bureau : date, référence de Termin
--                                       facultative (opaque, sans contenu), la PRÉPARATION de la personne (privée
--                                       jusqu'à « freigeben »), le PROTOKOLL de la GF (structure FERMÉE, SANS
--                                       échelle : rückblick par objectif, Unterstützung avec « wer » et « bis »,
--                                       Entwicklungsziele proposés, Vereinbarungen), puis la réponse de la
--                                       personne : bestätigt, ou Stellungnahme (son texte, jamais modifiable par
--                                       la GF). Statut : geplant → gefuehrt → bestaetigt | stellungnahme ;
--                                       geplant → abgesagt (archivé). Les jours sont des DATES de Berlin.
--    · tagesbericht_zielgespraech_ziele les Entwicklungsziele NÉS d'un entretien (lien gespräch → ziel).
--  ② l'interrupteur PROPRE read_from["tagesbericht:zielgespraech"] = "an", effectif seulement si
--    tagesbericht:modul ET tagesbericht:ziele sont "an" (porte E : tagesbericht_ziele_konto) ; l'une des trois
--    absente (ou autre valeur) = AUS : toute RPC de ce fichier refuse (42501), rien lu ni écrit ; E et B restent
--    au bit près ce qu'ils étaient.
--  ③ QUI : la porte E (module, anon, inactif, Mitarbeiter → 42501 ; 'leitung' = droit EXISTANT
--    sonder.vollzugriff | 'buero'), puis la clé. La GF = tagesbericht_dialog_gf (B : sonder.vollzugriff SANS
--    Administrator) : elle SEULE ouvre un entretien (planen) ; seule la GF qui l'a ouvert le déplace, l'annule,
--    écrit le protocole et le clôt. L'Administrator LIT (comme en B). La personne : prépare, « freigibt »,
--    bestätigt ou écrit une Stellungnahme — sur SON entretien seulement. Remplaçant, collègue, Teamleiter,
--    Mitarbeiter : rien. Aucun droit neuf.
--  ④ RPC (EXECUTE à authenticated et service_role ; jamais anon) :
--    · tagesbericht_zielgespraech_lesen(profil)       soi (profil null), ou la leitung pour une personne ; la
--                                                     préparation n'est rendue à la leitung QUE freigegeben ; le
--                                                     protocole n'est rendu à la personne QUE clos (gefuehrt).
--    · tagesbericht_zielgespraech_schreiben(op)        UNE op, LISTE BLANCHE des clés (toute autre → 22023) :
--        planen · verschieben · absagen · protokoll · abschliessen      la GF (celle qui a ouvert, sauf planen)
--        vorbereiten · freigeben · bestaetigen · stellungnahme          la personne de l'entretien
--      version périmée → PT409 (HTTP 409, jamais rejoué : règle de la maison 20261021225500 / FIX6) ; planen rejoué (même id, même contenu) → la ligne telle quelle.
--    · tagesbericht_zielgespraeche_uebersicht()       leitung : par personne, des DATES et un statut (dernier,
--                                                     prochain), aucun chiffre, aucun tri par valeur.
--  ⑤ internes (EXECUTE service_role seul) : tagesbericht_zielgespraech_an(), tagesbericht_zielgespraech_konto(),
--    tagesbericht_zielgespraech_ziel_sichtbar(uuid, uuid), tagesbericht_zielgespraech_protokoll_pruefen(uuid, jsonb),
--    tagesbericht_zielgespraech_json(uuid, uuid).
--  ⑥ LE CONVENU : un Entwicklungsziel proposé au protocole n'existe dans tagesbericht_ziele (art 'person', stand
--    'offen', SANS verdict — les contraintes de E le garantissent) qu'au moment où la PERSONNE bestätigt. Une
--    Stellungnahme ne crée aucun objectif (rien n'est convenu). Sans geste en 14 jours : « nicht bestätigt »
--    (calculé à la lecture), sans conséquence ; la réponse est alors fermée.
--  ⑦ CLOCHES (Team Dispo, « Mitteilungen ») par les aides EXISTANTES de B (tagesbericht_dialog_glocke /
--    _glocke_weg → notification_upsert) ; titres NEUTRES (jamais un contenu, jamais un statut) :
--      tb:zg:<id>:konto:<person>    entretien planifié / déplacé       → la personne (wichtig)
--      tb:zgv:<id>:konto:<gf>       préparation freigegeben           → la GF (info)
--      tb:zgp:<id>:konto:<person>   protocole à confirmer              → la personne (wichtig)
--      tb:zgb:<id>:konto:<gf>       bestätigt / Stellungnahme          → la GF (info)
--    Le Termin du fil à deux de Team Dispo n'est PAS posé par ce fichier (docs/tagesbericht/E4-APP-PATCH.md) ;
--    termin_ref n'en garde que la référence.
--
-- GARDE (« Brandmauer », P4 refusé) : aucune échelle, aucune note, aucun classement, aucun lien avec une
-- rémunération : le protocole est une liste FERMÉE de clés et de types (texte, date, liste) ; AUCUNE valeur
-- numérique n'y entre ; les colonnes sont une liste fermée (banc) ; aucun objet hors du module n'est lu ni écrit.
-- PAIE : aucun lien. Aucune table ni fonction de Lohn, d'Urlaub, d'Abwesenheit, de Zeitbefund ou du
-- Stundenzettel n'est lue ni écrite.
--
-- ROLLBACK : la clé read_from["tagesbericht:zielgespraech"] = "aus" éteint tout (42501). Complet (jamais joué
-- d'office, et AVANT ceux de E et de B) : supabase/rollback/20261125300000_tagesbericht_zielgespraech_inverse.sql
-- (les fonctions tombent ; tables et valeurs RESTENT et se relisent au re-aller).
-- Fiche : docs/schalter/tagesbericht-zielgespraech.md
-- Banc : src/modules/tagesbericht/__tests__/zielgespraech-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create table if not exists public.tagesbericht_zielgespraeche (
  id               uuid primary key,
  profil_id        uuid not null references public.profiles (id),
  gf_id            uuid not null references public.profiles (id),
  datum            date not null,
  termin_ref       text check (termin_ref is null or termin_ref ~ '^[A-Za-z0-9_:.-]{1,80}$'),
  status           text not null default 'geplant'
                     check (status in ('geplant', 'gefuehrt', 'bestaetigt', 'stellungnahme', 'abgesagt')),
  vorbereitung     jsonb not null default '{}'::jsonb check (jsonb_typeof(vorbereitung) = 'object'),
  freigegeben_am   date,
  protokoll        jsonb not null default '{}'::jsonb check (jsonb_typeof(protokoll) = 'object'),
  gefuehrt_am      date,
  bestaetigt_am    date,
  stellungnahme    text check (stellungnahme is null or length(btrim(stellungnahme)) between 1 and 2000),
  stellungnahme_am date,
  version          int  not null default 1 check (version >= 1),
  erstellt_am      timestamptz not null default now(),
  geaendert_am     timestamptz not null default now(),
  archiviert_am    timestamptz,
  korrekturen      jsonb not null default '[]'::jsonb,
  check (profil_id <> gf_id),
  check ((status in ('geplant', 'abgesagt')) = (gefuehrt_am is null)),
  check ((status = 'bestaetigt') = (bestaetigt_am is not null)),
  check ((status = 'stellungnahme') = (stellungnahme is not null and stellungnahme_am is not null)),
  check ((status = 'abgesagt') = (archiviert_am is not null))
);
create index if not exists tagesbericht_zielgespraeche_profil_idx on public.tagesbericht_zielgespraeche (profil_id, datum);
-- au plus UN entretien planifié (non clos, non annulé) par personne
create unique index if not exists tagesbericht_zielgespraeche_geplant_uidx
  on public.tagesbericht_zielgespraeche (profil_id) where status = 'geplant';

create table if not exists public.tagesbericht_zielgespraech_ziele (
  gespraech_id  uuid not null references public.tagesbericht_zielgespraeche (id),
  ziel_id       uuid not null references public.tagesbericht_ziele (id),
  erstellt_am   timestamptz not null default now(),
  primary key (gespraech_id, ziel_id)
);

comment on table public.tagesbericht_zielgespraeche is
  'Tagesbericht E4 (25.11.2026) : Zielgespräch GF ↔ Person — Vorbereitung (privat bis Freigabe), Protokoll ohne Skala, Bestätigung oder Stellungnahme. Nur über RPC. Nie löschen, archivieren.';
comment on table public.tagesbericht_zielgespraech_ziele is
  'Tagesbericht E4 : Entwicklungsziele, die in einem Zielgespräch vereinbart (von der Person bestätigt) wurden. Nur über RPC.';

do $do$
declare
  t text;
begin
  foreach t in array array['tagesbericht_zielgespraeche', 'tagesbericht_zielgespraech_ziele'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end
$do$;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('tagesbericht_zielgespraeche', 'betrieb', 'Tagesbericht E4 (25.11.2026) : Zielgespräch, ohne Urteil über die Person.', null, 0),
  ('tagesbericht_zielgespraech_ziele', 'betrieb', 'Tagesbericht E4 : im Zielgespräch vereinbarte Entwicklungsziele.', null, 0)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ② / ③ / ⑤ -------------------------------------------------------------------
create or replace function public.tagesbericht_zielgespraech_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.tagesbericht_ziele_an()
     and coalesce((select c.value ->> 'tagesbericht:zielgespraech' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.tagesbericht_zielgespraech_an() is
  'Tagesbericht E4 : read_from["tagesbericht:zielgespraech"] = "an" (zusätzlich zu tagesbericht:modul und tagesbericht:ziele). Absent = AUS.';
revoke all on function public.tagesbericht_zielgespraech_an() from public, anon, authenticated;
grant execute on function public.tagesbericht_zielgespraech_an() to service_role;

-- 'leitung' | 'buero' : la porte E d'abord (module, clé ziele, anon, inactif, non bureau → 42501), puis la clé.
create or replace function public.tagesbericht_zielgespraech_konto()
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  k text := public.tagesbericht_ziele_konto();
begin
  if not public.tagesbericht_zielgespraech_an() then
    raise exception 'Zielgespräche sind ausgeschaltet' using errcode = '42501';
  end if;
  return k;
end;
$$;
revoke all on function public.tagesbericht_zielgespraech_konto() from public, anon, authenticated;
grant execute on function public.tagesbericht_zielgespraech_konto() to service_role;

-- Un objectif que la personne peut citer dans SON entretien : un Funktionsziel d'une fonction qu'elle tient ou
-- remplace pendant la période de l'objectif, ou SON Entwicklungsziel. Jamais celui d'un autre.
create or replace function public.tagesbericht_zielgespraech_ziel_sichtbar(p_profil uuid, p_ziel uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.tagesbericht_ziele z
     where z.id = p_ziel and z.archiviert_am is null
       and ((z.art = 'person' and z.profil_id = p_profil)
            or (z.art = 'funktion' and exists (
                  select 1 from public.tagesbericht_zuordnungen a
                   where a.profil_id = p_profil and a.funktion_id = z.funktion_id and a.archiviert_am is null
                     and a.gueltig_ab <= z.bis and (a.gueltig_bis is null or a.gueltig_bis >= z.von)))));
$$;
revoke all on function public.tagesbericht_zielgespraech_ziel_sichtbar(uuid, uuid) from public, anon, authenticated;
grant execute on function public.tagesbericht_zielgespraech_ziel_sichtbar(uuid, uuid) to service_role;

-- Le protocole : STRUCTURE FERMÉE. Rend le protocole nettoyé, ou lève 22023 (clé hors liste, type faux, valeur
-- numérique, longueur). p_profil : la personne (pour les objectifs cités). AUCUNE échelle n'a de place ici.
--   { rueckblick:[{ ziel_id, text }] ≤ 20,
--     unterstuetzung:[{ text, wer:'leitung'|'person', bis:date|null }] ≤ 10,
--     entwicklungsziele:[{ titel, beschreibung, messart:'meilensteine'|'janein', bis:date, schritte:[text] ≤ 12 }] ≤ 3,
--     vereinbarungen: text ≤ 2000 }
create or replace function public.tagesbericht_zielgespraech_protokoll_pruefen(p_profil uuid, p_protokoll jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_heute date := public.tagesbericht_heute();
  k text;
  e jsonb;
  s jsonb;
  v_rb jsonb := '[]'::jsonb;
  v_us jsonb := '[]'::jsonb;
  v_ez jsonb := '[]'::jsonb;
  v_sch jsonb;
  v_bis date;
  v_text text;
begin
  if p_protokoll is null or jsonb_typeof(p_protokoll) <> 'object' then
    raise exception 'Protokoll ungültig' using errcode = '22023';
  end if;
  for k in select jsonb_object_keys(p_protokoll) loop
    if not k = any (array['rueckblick', 'unterstuetzung', 'entwicklungsziele', 'vereinbarungen']) then
      raise exception 'Protokoll ungültig — Feld nicht vorgesehen: %', k using errcode = '22023';
    end if;
  end loop;
  -- Rückblick : un objectif cité, une phrase (le Stand de l'Entwicklungsziel reste celui de la personne)
  if p_protokoll ? 'rueckblick' then
    if jsonb_typeof(p_protokoll -> 'rueckblick') <> 'array' or jsonb_array_length(p_protokoll -> 'rueckblick') > 20 then
      raise exception 'Protokoll ungültig — Rückblick: eine Liste (höchstens 20)' using errcode = '22023';
    end if;
    for e in select * from jsonb_array_elements(p_protokoll -> 'rueckblick') loop
      if jsonb_typeof(e) <> 'object' then raise exception 'Protokoll ungültig — Rückblick' using errcode = '22023'; end if;
      for k in select jsonb_object_keys(e) loop
        if not k = any (array['ziel_id', 'text']) then
          raise exception 'Protokoll ungültig — Feld nicht vorgesehen: rueckblick.%', k using errcode = '22023';
        end if;
      end loop;
      if jsonb_typeof(e -> 'text') is distinct from 'string' or length(btrim(e ->> 'text')) not between 1 and 500 then
        raise exception 'Protokoll ungültig — Rückblick: ein Satz (1 bis 500 Zeichen)' using errcode = '22023';
      end if;
      if jsonb_typeof(e -> 'ziel_id') is distinct from 'string'
         or not public.tagesbericht_zielgespraech_ziel_sichtbar(p_profil, (e ->> 'ziel_id')::uuid) then
        raise exception 'Protokoll ungültig — Rückblick: ein Ziel dieser Person' using errcode = '22023';
      end if;
      v_rb := v_rb || jsonb_build_array(jsonb_build_object('ziel_id', e ->> 'ziel_id', 'text', btrim(e ->> 'text')));
    end loop;
  end if;
  -- Hindernisse & Unterstützung : la mesure, QUI la porte (la GF autant que la personne), jusqu'à quand
  if p_protokoll ? 'unterstuetzung' then
    if jsonb_typeof(p_protokoll -> 'unterstuetzung') <> 'array' or jsonb_array_length(p_protokoll -> 'unterstuetzung') > 10 then
      raise exception 'Protokoll ungültig — Unterstützung: eine Liste (höchstens 10)' using errcode = '22023';
    end if;
    for e in select * from jsonb_array_elements(p_protokoll -> 'unterstuetzung') loop
      if jsonb_typeof(e) <> 'object' then raise exception 'Protokoll ungültig — Unterstützung' using errcode = '22023'; end if;
      for k in select jsonb_object_keys(e) loop
        if not k = any (array['text', 'wer', 'bis']) then
          raise exception 'Protokoll ungültig — Feld nicht vorgesehen: unterstuetzung.%', k using errcode = '22023';
        end if;
      end loop;
      if jsonb_typeof(e -> 'text') is distinct from 'string' or length(btrim(e ->> 'text')) not between 1 and 300 then
        raise exception 'Protokoll ungültig — Unterstützung: Maßnahme (1 bis 300 Zeichen)' using errcode = '22023';
      end if;
      if coalesce(e ->> 'wer', '') not in ('leitung', 'person') or jsonb_typeof(e -> 'wer') <> 'string' then
        raise exception 'Protokoll ungültig — Unterstützung: wer = leitung oder person' using errcode = '22023';
      end if;
      if e ? 'bis' and jsonb_typeof(e -> 'bis') not in ('string', 'null') then
        raise exception 'Protokoll ungültig — Unterstützung: bis = Datum' using errcode = '22023';
      end if;
      v_bis := (e ->> 'bis')::date;
      v_us := v_us || jsonb_build_array(jsonb_build_object('text', btrim(e ->> 'text'), 'wer', e ->> 'wer', 'bis', v_bis));
    end loop;
  end if;
  -- Entwicklungsziele proposés : nés seulement à la confirmation de la personne (aucune Kennzahl : Meilensteine
  -- ou Ja/Nein, comme E l'impose) ; « bis » laisse les 14 jours de réponse et tient dans les 400 jours de E.
  if p_protokoll ? 'entwicklungsziele' then
    if jsonb_typeof(p_protokoll -> 'entwicklungsziele') <> 'array' or jsonb_array_length(p_protokoll -> 'entwicklungsziele') > 3 then
      raise exception 'Protokoll ungültig — Entwicklungsziele: eine Liste (höchstens 3)' using errcode = '22023';
    end if;
    for e in select * from jsonb_array_elements(p_protokoll -> 'entwicklungsziele') loop
      if jsonb_typeof(e) <> 'object' then raise exception 'Protokoll ungültig — Entwicklungsziel' using errcode = '22023'; end if;
      for k in select jsonb_object_keys(e) loop
        if not k = any (array['titel', 'beschreibung', 'messart', 'bis', 'schritte']) then
          raise exception 'Protokoll ungültig — Feld nicht vorgesehen: entwicklungsziele.%', k using errcode = '22023';
        end if;
      end loop;
      if jsonb_typeof(e -> 'titel') is distinct from 'string' or length(btrim(e ->> 'titel')) not between 1 and 120 then
        raise exception 'Protokoll ungültig — Entwicklungsziel: Titel (1 bis 120 Zeichen)' using errcode = '22023';
      end if;
      if e ? 'beschreibung' and (jsonb_typeof(e -> 'beschreibung') not in ('string', 'null') or length(coalesce(e ->> 'beschreibung', '')) > 2000) then
        raise exception 'Protokoll ungültig — Entwicklungsziel: Beschreibung (höchstens 2000 Zeichen)' using errcode = '22023';
      end if;
      if coalesce(e ->> 'messart', '') not in ('meilensteine', 'janein') or jsonb_typeof(e -> 'messart') <> 'string' then
        raise exception 'Protokoll ungültig — Entwicklungsziel: Meilensteine oder Ja/Nein' using errcode = '22023';
      end if;
      v_bis := (e ->> 'bis')::date;
      if jsonb_typeof(e -> 'bis') is distinct from 'string' or v_bis < v_heute + 14 or v_bis > v_heute + 386 then
        raise exception 'Protokoll ungültig — Entwicklungsziel: bis frühestens in 14 Tagen, höchstens in 386 Tagen' using errcode = '22023';
      end if;
      v_sch := '[]'::jsonb;
      if e ? 'schritte' then
        if jsonb_typeof(e -> 'schritte') <> 'array' or jsonb_array_length(e -> 'schritte') > 12
           or (e ->> 'messart' = 'janein' and jsonb_array_length(e -> 'schritte') > 0) then
          raise exception 'Protokoll ungültig — Meilensteine: eine Liste (höchstens 12, nur bei Meilensteinen)' using errcode = '22023';
        end if;
        for s in select * from jsonb_array_elements(e -> 'schritte') loop
          if jsonb_typeof(s) <> 'string' or length(btrim(s #>> '{}')) not between 1 and 120 then
            raise exception 'Protokoll ungültig — Meilenstein: Titel (1 bis 120 Zeichen)' using errcode = '22023';
          end if;
          v_sch := v_sch || to_jsonb(btrim(s #>> '{}'));
        end loop;
      end if;
      v_ez := v_ez || jsonb_build_array(jsonb_build_object('titel', btrim(e ->> 'titel'),
        'beschreibung', nullif(btrim(coalesce(e ->> 'beschreibung', '')), ''), 'messart', e ->> 'messart', 'bis', v_bis, 'schritte', v_sch));
    end loop;
  end if;
  if p_protokoll ? 'vereinbarungen' then
    if jsonb_typeof(p_protokoll -> 'vereinbarungen') not in ('string', 'null') or length(coalesce(p_protokoll ->> 'vereinbarungen', '')) > 2000 then
      raise exception 'Protokoll ungültig — Vereinbarungen: Text (höchstens 2000 Zeichen)' using errcode = '22023';
    end if;
  end if;
  v_text := nullif(btrim(coalesce(p_protokoll ->> 'vereinbarungen', '')), '');
  return jsonb_build_object('rueckblick', v_rb, 'unterstuetzung', v_us, 'entwicklungsziele', v_ez, 'vereinbarungen', v_text);
exception
  when invalid_text_representation or invalid_datetime_format or datetime_field_overflow then
    raise exception 'Protokoll ungültig — Kennung oder Datum prüfen' using errcode = '22023';
end;
$$;
revoke all on function public.tagesbericht_zielgespraech_protokoll_pruefen(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.tagesbericht_zielgespraech_protokoll_pruefen(uuid, jsonb) to service_role;

-- Un entretien, tel que le lecteur p_ich le voit. Jamais l'uuid de la GF ; la préparation à la leitung seulement
-- freigegeben ; le protocole à la personne seulement clos.
create or replace function public.tagesbericht_zielgespraech_json(p_id uuid, p_ich uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
           'id', g.id, 'profil_id', g.profil_id, 'datum', g.datum, 'termin_ref', g.termin_ref,
           'status', g.status, 'version', g.version,
           'vorbereitet', g.freigegeben_am is not null, 'freigegeben_am', g.freigegeben_am,
           'vorbereitung', case when g.profil_id = p_ich or g.freigegeben_am is not null then g.vorbereitung end,
           'protokoll', case when g.profil_id <> p_ich or g.status in ('gefuehrt', 'bestaetigt', 'stellungnahme') then g.protokoll end,
           'gefuehrt_am', g.gefuehrt_am,
           'frist_bis', g.gefuehrt_am + 14,
           'nicht_bestaetigt', g.status = 'gefuehrt' and public.tagesbericht_heute() > g.gefuehrt_am + 14,
           'bestaetigt_am', g.bestaetigt_am, 'stellungnahme', g.stellungnahme, 'stellungnahme_am', g.stellungnahme_am,
           'eigen_gf', g.gf_id = p_ich, 'eigen_person', g.profil_id = p_ich,
           'ziele', coalesce((select jsonb_agg(l.ziel_id order by l.erstellt_am, l.ziel_id)
                                from public.tagesbericht_zielgespraech_ziele l where l.gespraech_id = g.id), '[]'::jsonb))
    from public.tagesbericht_zielgespraeche g where g.id = p_id;
$$;
revoke all on function public.tagesbericht_zielgespraech_json(uuid, uuid) from public, anon, authenticated;
grant execute on function public.tagesbericht_zielgespraech_json(uuid, uuid) to service_role;

-- ④ ---------------------------------------------------------------------------
-- Lire les entretiens d'une personne : les siens (p_profil null ou soi), ou ceux d'une personne (leitung).
create or replace function public.tagesbericht_zielgespraech_lesen(p_profil uuid default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_zielgespraech_konto();
  ich uuid := auth.uid();
  v_profil uuid := coalesce(p_profil, auth.uid());
begin
  if v_profil <> ich and v_konto <> 'leitung' then
    raise exception 'Keine Berechtigung — Zielgespräche sieht nur die Person und die Leitung' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'heute', public.tagesbericht_heute(),
    'profil_id', v_profil,
    'darf_planen', public.tagesbericht_dialog_gf(ich) and v_profil <> ich,
    'gespraeche', coalesce((select jsonb_agg(public.tagesbericht_zielgespraech_json(g.id, ich) order by g.datum desc, g.id)
                              from public.tagesbericht_zielgespraeche g
                             where g.profil_id = v_profil and g.archiviert_am is null), '[]'::jsonb));
end;
$$;
revoke execute on function public.tagesbericht_zielgespraech_lesen(uuid) from public, anon;
grant execute on function public.tagesbericht_zielgespraech_lesen(uuid) to authenticated, service_role;

-- Écrire : UNE op (voir ④). Chaque op n'admet QUE ses clés : une clé de plus → 22023, rien écrit.
create or replace function public.tagesbericht_zielgespraech_schreiben(p_op jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_zielgespraech_konto();
  ich uuid := auth.uid();
  v_heute date := public.tagesbericht_heute();
  v_art text;
  v_erlaubt text[];
  k text;
  v_id uuid;
  g public.tagesbericht_zielgespraeche;
  v_datum date;
  v_ref text;
  v_prot jsonb;
  v_vorb jsonb;
  e jsonb;
  v_ziel uuid;
  v_pos int;
  v_s jsonb;
  v_n int;
begin
  if p_op is null or jsonb_typeof(p_op) <> 'object' then
    raise exception 'Eingabe ungültig' using errcode = '22023';
  end if;
  v_art := p_op ->> 'art';
  v_erlaubt := case v_art
    when 'planen'        then array['art', 'id', 'profil_id', 'datum', 'termin_ref']
    when 'verschieben'   then array['art', 'id', 'version', 'datum', 'termin_ref']
    when 'absagen'       then array['art', 'id', 'version']
    when 'vorbereiten'   then array['art', 'id', 'version', 'markiert', 'punkte']
    when 'freigeben'     then array['art', 'id', 'version']
    when 'protokoll'     then array['art', 'id', 'version', 'rueckblick', 'unterstuetzung', 'entwicklungsziele', 'vereinbarungen']
    when 'abschliessen'  then array['art', 'id', 'version']
    when 'bestaetigen'   then array['art', 'id', 'version']
    when 'stellungnahme' then array['art', 'id', 'version', 'text']
    else null end;
  if v_erlaubt is null then
    raise exception 'Eingabe ungültig — Art unbekannt: %', coalesce(v_art, '—') using errcode = '22023';
  end if;
  for k in select jsonb_object_keys(p_op) loop
    if not k = any (v_erlaubt) then
      raise exception 'Eingabe ungültig — Feld nicht vorgesehen: %', k using errcode = '22023';
    end if;
  end loop;

  begin
    v_id := (p_op ->> 'id')::uuid;
    if v_id is null then raise exception 'Eingabe ungültig — Kennung fehlt' using errcode = '22023'; end if;

    -- planen : la GF seule ouvre l'entretien -----------------------------------------------------------------
    if v_art = 'planen' then
      if v_konto <> 'leitung' or not public.tagesbericht_dialog_gf(ich) then
        raise exception 'Keine Berechtigung — ein Zielgespräch eröffnet die Geschäftsführung' using errcode = '42501';
      end if;
      v_datum := (p_op ->> 'datum')::date;
      v_ref := nullif(btrim(coalesce(p_op ->> 'termin_ref', '')), '');
      select * into g from public.tagesbericht_zielgespraeche x where x.id = v_id;
      if g.id is not null then
        -- rejeu (réseau coupé) : même GF, même personne, même date → la ligne telle quelle
        if g.gf_id = ich and g.profil_id = (p_op ->> 'profil_id')::uuid and g.datum = v_datum then
          return public.tagesbericht_zielgespraech_json(g.id, ich);
        end if;
        raise exception 'Eingabe ungültig — Kennung schon vergeben' using errcode = '22023';
      end if;
      if (p_op ->> 'profil_id')::uuid is null or (p_op ->> 'profil_id')::uuid = ich
         or not exists (select 1 from public.profiles p where p.id = (p_op ->> 'profil_id')::uuid
                          and p.role = 'disposition' and coalesce(p.aktiv, true)) then
        raise exception 'Eingabe ungültig — Zielgespräch: nur mit einem aktiven Büro-Konto (nicht mit sich selbst)' using errcode = '22023';
      end if;
      if v_datum is null or v_datum < v_heute - 30 or v_datum > v_heute + 365 then
        raise exception 'Eingabe ungültig — Datum: höchstens 30 Tage zurück, höchstens ein Jahr voraus' using errcode = '22023';
      end if;
      if exists (select 1 from public.tagesbericht_zielgespraeche x
                  where x.profil_id = (p_op ->> 'profil_id')::uuid and x.status = 'geplant') then
        raise exception 'Eingabe ungültig — für diese Person ist schon ein Zielgespräch geplant' using errcode = '22023';
      end if;
      insert into public.tagesbericht_zielgespraeche (id, profil_id, gf_id, datum, termin_ref)
      values (v_id, (p_op ->> 'profil_id')::uuid, ich, v_datum, v_ref);
      perform public.tagesbericht_dialog_glocke((p_op ->> 'profil_id')::uuid, 'tagesbericht_zielgespraech', 'wichtig',
        'Zielgespräch am ' || to_char(v_datum, 'DD.MM.YYYY'), 'Im Tagesbericht vorbereiten.',
        jsonb_build_object('view', 'tagesbericht', 'zielgespraech', v_id),
        'tb:zg:' || v_id::text || ':konto:' || ((p_op ->> 'profil_id')::uuid)::text, false);
      return public.tagesbericht_zielgespraech_json(v_id, ich);
    end if;

    select * into g from public.tagesbericht_zielgespraeche x where x.id = v_id for update;
    if g.id is null then
      raise exception 'Zielgespräch unbekannt' using errcode = '22023';
    end if;

    -- les gestes de la GF qui a ouvert l'entretien ---------------------------------------------------------------
    if v_art in ('verschieben', 'absagen', 'protokoll', 'abschliessen') then
      if v_konto <> 'leitung' or g.gf_id <> ich or not public.tagesbericht_dialog_gf(ich) then
        raise exception 'Keine Berechtigung — das Zielgespräch führt die Geschäftsführung, die es eröffnet hat' using errcode = '42501';
      end if;
    -- les gestes de la personne, sur SON entretien -----------------------------------------------------------------
    elsif g.profil_id <> ich then
      raise exception 'Keine Berechtigung — nur die Person selbst' using errcode = '42501';
    end if;
    if (p_op ->> 'version')::int is distinct from g.version then
      raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
    end if;
    if v_art in ('verschieben', 'absagen', 'protokoll', 'abschliessen', 'vorbereiten', 'freigeben') and g.status <> 'geplant' then
      raise exception 'Eingabe ungültig — das Zielgespräch ist nicht mehr offen' using errcode = '22023';
    end if;

    if v_art = 'verschieben' then
      v_datum := coalesce((p_op ->> 'datum')::date, g.datum);
      if v_datum < v_heute - 30 or v_datum > v_heute + 365 then
        raise exception 'Eingabe ungültig — Datum: höchstens 30 Tage zurück, höchstens ein Jahr voraus' using errcode = '22023';
      end if;
      update public.tagesbericht_zielgespraeche x set datum = v_datum,
        termin_ref = case when p_op ? 'termin_ref' then nullif(btrim(coalesce(p_op ->> 'termin_ref', '')), '') else x.termin_ref end,
        version = x.version + 1, geaendert_am = now(),
        korrekturen = x.korrekturen || jsonb_build_object('art', 'verschoben', 'am', now())
       where x.id = g.id;
      if v_datum <> g.datum then
        perform public.tagesbericht_dialog_glocke(g.profil_id, 'tagesbericht_zielgespraech', 'wichtig',
          'Zielgespräch am ' || to_char(v_datum, 'DD.MM.YYYY'), 'Im Tagesbericht vorbereiten.',
          jsonb_build_object('view', 'tagesbericht', 'zielgespraech', g.id),
          'tb:zg:' || g.id::text || ':konto:' || g.profil_id::text, false);
      end if;

    elsif v_art = 'absagen' then
      update public.tagesbericht_zielgespraeche x set status = 'abgesagt', archiviert_am = now(),
        version = x.version + 1, geaendert_am = now(),
        korrekturen = x.korrekturen || jsonb_build_object('art', 'abgesagt', 'am', now())
       where x.id = g.id;
      perform public.tagesbericht_dialog_glocke_weg('tb:zg%:' || g.id::text || ':konto:%');

    elsif v_art = 'vorbereiten' then
      if g.freigegeben_am is not null then
        raise exception 'Eingabe ungültig — die Vorbereitung ist schon freigegeben' using errcode = '22023';
      end if;
      v_vorb := g.vorbereitung;
      if p_op ? 'punkte' then
        if jsonb_typeof(p_op -> 'punkte') not in ('string', 'null') or length(coalesce(p_op ->> 'punkte', '')) > 2000 then
          raise exception 'Eingabe ungültig — Meine Punkte: Text (höchstens 2000 Zeichen)' using errcode = '22023';
        end if;
        v_vorb := v_vorb || jsonb_build_object('punkte', nullif(btrim(coalesce(p_op ->> 'punkte', '')), ''));
      end if;
      if p_op ? 'markiert' then
        if jsonb_typeof(p_op -> 'markiert') <> 'array' or jsonb_array_length(p_op -> 'markiert') > 20 then
          raise exception 'Eingabe ungültig — markierte Ziele: eine Liste (höchstens 20)' using errcode = '22023';
        end if;
        for e in select * from jsonb_array_elements(p_op -> 'markiert') loop
          if jsonb_typeof(e) <> 'string' or not public.tagesbericht_zielgespraech_ziel_sichtbar(ich, (e #>> '{}')::uuid) then
            raise exception 'Eingabe ungültig — markiert: nur eigene Ziele' using errcode = '22023';
          end if;
        end loop;
        v_vorb := v_vorb || jsonb_build_object('markiert',
          coalesce((select jsonb_agg(distinct x #>> '{}') from jsonb_array_elements(p_op -> 'markiert') x), '[]'::jsonb));
      end if;
      update public.tagesbericht_zielgespraeche x set vorbereitung = v_vorb,
        version = x.version + 1, geaendert_am = now()
       where x.id = g.id;

    elsif v_art = 'freigeben' then
      if g.freigegeben_am is not null then
        raise exception 'Eingabe ungültig — die Vorbereitung ist schon freigegeben' using errcode = '22023';
      end if;
      update public.tagesbericht_zielgespraeche x set freigegeben_am = v_heute,
        version = x.version + 1, geaendert_am = now(),
        korrekturen = x.korrekturen || jsonb_build_object('art', 'freigegeben', 'am', now())
       where x.id = g.id;
      perform public.tagesbericht_dialog_glocke(g.gf_id, 'tagesbericht_zielgespraech', 'info',
        'Zielgespräch: Vorbereitung freigegeben', 'In Tagesberichte Team öffnen.',
        jsonb_build_object('view', 'tagesberichte_team', 'zielgespraech', g.id, 'profil', g.profil_id),
        'tb:zgv:' || g.id::text || ':konto:' || g.gf_id::text, false);

    elsif v_art = 'protokoll' then
      -- seules les parties ENVOYÉES remplacent les parties gardées ; le brouillon ENTIER est revérifié et gardé
      -- sous sa forme complète (les quatre parties, rien d'autre)
      v_prot := public.tagesbericht_zielgespraech_protokoll_pruefen(g.profil_id, g.protokoll
        || (select coalesce(jsonb_object_agg(x.key, x.value), '{}'::jsonb) from jsonb_each(p_op) x
             where x.key in ('rueckblick', 'unterstuetzung', 'entwicklungsziele', 'vereinbarungen')));
      update public.tagesbericht_zielgespraeche x set protokoll = v_prot,
        version = x.version + 1, geaendert_am = now()
       where x.id = g.id;

    elsif v_art = 'abschliessen' then
      if g.datum > v_heute then
        raise exception 'Eingabe ungültig — ein Zielgespräch in der Zukunft wird nicht abgeschlossen' using errcode = '22023';
      end if;
      -- le brouillon est revérifié tel qu'il est aujourd'hui (objectifs encore visibles, « bis » encore tenable)
      v_prot := public.tagesbericht_zielgespraech_protokoll_pruefen(g.profil_id, g.protokoll);
      if jsonb_array_length(v_prot -> 'rueckblick') = 0 and jsonb_array_length(v_prot -> 'unterstuetzung') = 0
         and jsonb_array_length(v_prot -> 'entwicklungsziele') = 0 and v_prot ->> 'vereinbarungen' is null then
        raise exception 'Eingabe ungültig — das Protokoll ist leer' using errcode = '22023';
      end if;
      update public.tagesbericht_zielgespraeche x set status = 'gefuehrt', gefuehrt_am = v_heute, protokoll = v_prot,
        version = x.version + 1, geaendert_am = now(),
        korrekturen = x.korrekturen || jsonb_build_object('art', 'gefuehrt', 'am', now())
       where x.id = g.id;
      perform public.tagesbericht_dialog_glocke_weg('tb:zg:' || g.id::text || ':konto:%');
      perform public.tagesbericht_dialog_glocke_weg('tb:zgv:' || g.id::text || ':konto:%');
      perform public.tagesbericht_dialog_glocke(g.profil_id, 'tagesbericht_zielgespraech', 'wichtig',
        'Zielgespräch: Protokoll zur Bestätigung', 'Im Tagesbericht lesen und bestätigen.',
        jsonb_build_object('view', 'tagesbericht', 'zielgespraech', g.id),
        'tb:zgp:' || g.id::text || ':konto:' || g.profil_id::text, false);

    else   -- bestaetigen | stellungnahme : la personne répond au protocole clos, dans les 14 jours
      if g.status <> 'gefuehrt' then
        raise exception 'Eingabe ungültig — das Protokoll wartet nicht auf eine Antwort' using errcode = '22023';
      end if;
      if v_heute > g.gefuehrt_am + 14 then
        raise exception 'Eingabe ungültig — die Frist von 14 Tagen ist vorbei (nicht bestätigt)' using errcode = '22023';
      end if;
      if v_art = 'bestaetigen' then
        -- LE CONVENU : les Entwicklungsziele proposés naissent maintenant, sans verdict, Stand « offen »
        for e in select * from jsonb_array_elements(coalesce(g.protokoll -> 'entwicklungsziele', '[]'::jsonb)) loop
          v_ziel := gen_random_uuid();
          insert into public.tagesbericht_ziele (id, art, profil_id, titel, beschreibung, von, bis, messart, stand,
            gesetzt_von, geaendert_von, korrekturen)
          values (v_ziel, 'person', g.profil_id, e ->> 'titel', e ->> 'beschreibung', v_heute, (e ->> 'bis')::date,
            e ->> 'messart', 'offen', g.gf_id, ich,
            jsonb_build_array(jsonb_build_object('art', 'vereinbart', 'am', now(), 'durch', 'zielgespraech')));
          v_pos := 0;
          for v_s in select * from jsonb_array_elements(coalesce(e -> 'schritte', '[]'::jsonb)) loop
            v_pos := v_pos + 1;
            insert into public.tagesbericht_ziel_schritte (id, ziel_id, titel, position)
            values (gen_random_uuid(), v_ziel, v_s #>> '{}', v_pos);
          end loop;
          insert into public.tagesbericht_zielgespraech_ziele (gespraech_id, ziel_id) values (g.id, v_ziel);
        end loop;
        update public.tagesbericht_zielgespraeche x set status = 'bestaetigt', bestaetigt_am = v_heute,
          version = x.version + 1, geaendert_am = now(),
          korrekturen = x.korrekturen || jsonb_build_object('art', 'bestaetigt', 'am', now())
         where x.id = g.id;
      else
        if jsonb_typeof(p_op -> 'text') is distinct from 'string' or length(btrim(p_op ->> 'text')) not between 1 and 2000 then
          raise exception 'Eingabe ungültig — Stellungnahme: Text (1 bis 2000 Zeichen)' using errcode = '22023';
        end if;
        update public.tagesbericht_zielgespraeche x set status = 'stellungnahme', stellungnahme = btrim(p_op ->> 'text'),
          stellungnahme_am = v_heute, version = x.version + 1, geaendert_am = now(),
          korrekturen = x.korrekturen || jsonb_build_object('art', 'stellungnahme', 'am', now())
         where x.id = g.id;
      end if;
      perform public.tagesbericht_dialog_glocke_weg('tb:zgp:' || g.id::text || ':konto:%');
      perform public.tagesbericht_dialog_glocke(g.gf_id, 'tagesbericht_zielgespraech', 'info',
        case when v_art = 'bestaetigen' then 'Zielgespräch: Protokoll bestätigt' else 'Zielgespräch: Stellungnahme erhalten' end,
        'In Tagesberichte Team öffnen.',
        jsonb_build_object('view', 'tagesberichte_team', 'zielgespraech', g.id, 'profil', g.profil_id),
        'tb:zgb:' || g.id::text || ':konto:' || g.gf_id::text, false);
    end if;
  exception
    when invalid_text_representation or invalid_datetime_format or datetime_field_overflow
      or numeric_value_out_of_range or check_violation or not_null_violation or foreign_key_violation then
      raise exception 'Eingabe ungültig — Kennung, Datum oder Text prüfen' using errcode = '22023';
    when unique_violation then
      raise exception 'Eingabe ungültig — für diese Person ist schon ein Zielgespräch geplant' using errcode = '22023';
  end;
  return public.tagesbericht_zielgespraech_json(v_id, ich);
end;
$$;
revoke execute on function public.tagesbericht_zielgespraech_schreiben(jsonb) from public, anon;
grant execute on function public.tagesbericht_zielgespraech_schreiben(jsonb) to authenticated, service_role;

-- La vue d'ensemble de la leitung : par personne bureau (affectée à une fonction, ou déjà en entretien), la date
-- du dernier entretien clos, celle du prochain, le statut du plus récent — DES DATES, aucun chiffre, aucun compte,
-- l'ordre est celui des noms (jamais une valeur).
create or replace function public.tagesbericht_zielgespraeche_uebersicht()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_zielgespraech_konto();
  ich uuid := auth.uid();
begin
  if v_konto <> 'leitung' then
    raise exception 'Keine Berechtigung — die Übersicht sieht die Leitung' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'heute', public.tagesbericht_heute(),
    'darf_planen', public.tagesbericht_dialog_gf(ich),
    'personen', coalesce((select jsonb_agg(jsonb_build_object(
        'profil_id', p.id,
        'letztes', (select max(g.gefuehrt_am) from public.tagesbericht_zielgespraeche g
                     where g.profil_id = p.id and g.archiviert_am is null and g.gefuehrt_am is not null),
        'naechstes', (select g.datum from public.tagesbericht_zielgespraeche g
                       where g.profil_id = p.id and g.status = 'geplant'),
        'status', (select case when g.status = 'geplant' and g.freigegeben_am is not null then 'vorbereitet'
                               when g.status = 'gefuehrt' and public.tagesbericht_heute() > g.gefuehrt_am + 14 then 'nicht_bestaetigt'
                               else g.status end
                     from public.tagesbericht_zielgespraeche g
                    where g.profil_id = p.id and g.archiviert_am is null
                    order by g.datum desc, g.erstellt_am desc limit 1))
        order by lower(coalesce(p.name, p.email, '')), p.id)
      from public.profiles p
     where p.id <> ich and p.role = 'disposition' and coalesce(p.aktiv, true)
       and (exists (select 1 from public.tagesbericht_zuordnungen a where a.profil_id = p.id and a.archiviert_am is null)
            or exists (select 1 from public.tagesbericht_zielgespraeche g where g.profil_id = p.id))), '[]'::jsonb));
end;
$$;
revoke execute on function public.tagesbericht_zielgespraeche_uebersicht() from public, anon;
grant execute on function public.tagesbericht_zielgespraeche_uebersicht() to authenticated, service_role;
