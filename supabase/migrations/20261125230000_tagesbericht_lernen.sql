-- =============================================================================
-- 20261125230000 · TAGESBERICHT — G3 : LERNEN (apprentissage des tâches répétées).
-- Concept v7 §4 « G · … apprentissage » (clé tagesbericht:lernen), axe T6 §2.4 ; décisions TB.2 (délégation
-- du propriétaire, additif 25.11 ~00:05Z : seuil d'apprentissage « 3 jours distincts sur 28 ») ; additif
-- ~00:20Z (« Teamleiter ne lit plus » : seuls la GF et l'admin lisent). Lu ligne à ligne contre le code de
-- 20261124210000 (posée en prod, INCHANGÉE) et de 20261125000000 (la garde de l'op « thema », INCHANGÉE).
-- =============================================================================
-- LE PRINCIPE : quand un même texte revient dans les champs Erledigt / Geplant d'une FONCTION (3 jours
-- distincts sur 28, le détecteur existant de koordination/logic.js), l'app PROPOSE à la Geschäftsführung d'en
-- faire une tâche fixe (tagesbericht_themen). Rien ne s'écrit seul : la GF accepte (op « thema » EXISTANTE de
-- tagesbericht_stamm_schreiben) ou refuse, avec un motif obligatoire.
-- Le calcul des propositions est CLIENT et PUR (src/modules/tagesbericht/lernen.js) : il lit les textes par
-- tagesbericht_lesen (la leitung lit tout, Stufe A), normalise, écarte tout texte à MONTANT ou à NOM (jamais
-- proposé, jamais stocké), groupe PAR FONCTION, applique le seuil. Le serveur ne garde QUE les décisions.
--
-- CE QUE CE FICHIER POSE (rejouable ; AUCUNE donnée existante touchée ; UN droit neuf, AUCUN retiré ;
-- AUCUN DELETE ; AUCUNE écriture dans event_log ni app_state ; AUCUNE migration existante modifiée) :
--  ① public.tagesbericht_lernentscheide : UNE décision par (fonction, schluessel) — pour toujours (une
--    proposition refusée ne revient jamais ; une acceptée non plus : elle est devenue une tâche fixe).
--    schluessel = l'empreinte FNV-1a (base 36) du texte NORMALISÉ (lernen.js, empreinte de lib/erfahrung) :
--    le serveur ne garde AUCUN texte du rapport, aucun profil_id, aucun auteur, aucun compte par personne.
--    La trace d'une décision est la LEITUNG ('leitung', qui seule décide) et une date, jamais un uuid de compte.
--    Refusée = archivée sous art 'abgelehnt' avec son motif ; jamais de DELETE. RLS ACTIVÉE, AUCUNE policy,
--    tout REVOKÉ (seules les RPC ci-dessous y vont).
--  ② l'interrupteur PROPRE read_from["tagesbericht:lernen"] = "an", EN PLUS de read_from["tagesbericht:modul"]
--    = "an" ; l'une ou l'autre ABSENTE (ou autre valeur) = AUS : toute RPC de ce fichier refuse (42501),
--    rien n'est lu ni écrit.
--  ③ QUI (tagesbericht_lernen_konto) : exactement tagesbericht_konto() (module, anon, profil inactif,
--    Mitarbeiter → 42501), puis la clé, puis la LEITUNG seule (sonder.vollzugriff, droit EXISTANT : GF et
--    Administrator) — un compte bureau, le Teamleiter compris, → 42501, même s'il tenait le droit ci-dessous.
--    Rend 'entscheiden' quand le compte tient le DROIT NEUF sonder.tagesbericht_lernen_entscheiden
--    (hat_recht_fuer, role_permissions), sinon 'lesen'. AUCUN nom de rôle dans le code (Rechte-Regel ③,
--    banc rechte/rollen-inventar-wache ; correction M3 sur ordre M8 12:05Z §5, avant la pose).
--    LIRE : la leitung (« GF et admin lisent tout », v6). DÉCIDER : qui tient le droit.
--  ③bis LE DROIT NEUF sonder.tagesbericht_lernen_entscheiden (modèle EXACT de 20261124230000 et de
--    20261119191000) : catalogue, standard ['master','chefin'], jamais retirable au master ; semé UNE fois
--    (premier passage seulement) à geschaeftsfuehrung (concept v7 §4 G « proposition à la GF ») ET à
--    administrator : « master/administrator hat immer alles » (décision du propriétaire 27.10, déclencheur
--    trg_rechte_katalog_nachziehen de 20261028030000, qui le redirait de toute façon). ÉCART AU CONCEPT, voulu :
--    l'Administrator décide aussi (il pouvait déjà poser la même tâche par l'op « thema » de la leitung) ; le
--    retrait d'un profil se décide dans la matrice des droits, jamais par le code. Aucun droit retiré.
--  ④ RPC (EXECUTE à authenticated et service_role ; jamais anon) :
--    · tagesbericht_lernen_lesen()  → { darf_entscheiden:bool, entscheide:[{ funktion_id, schluessel, art,
--      grund, thema_id, am, rolle }] } — ce que le client retire de ses propositions.
--    · tagesbericht_lernen_annehmen(funktion_id, schluessel, titel, gueltig_ab) « Als Thema übernehmen » :
--      UNE op « thema » passée à tagesbericht_stamm_schreiben (l'op EXISTANTE, sa garde comprise ; id neuf,
--      position = la dernière de la fonction + 1, gueltig_ab null = aujourd'hui de Berlin), PUIS la décision
--      'angenommen' (thema_id). Tout ou rien : un refus après l'op annule aussi la tâche.
--    · tagesbericht_lernen_ablehnen(funktion_id, schluessel, grund) « Ablehnen » : motif OBLIGATOIRE
--      (3 à 300 caractères après trim), décision 'abgelehnt'.
--    Refus, dans cet ordre : 42501 (clé, compte, pas la leitung, sans le droit pour décider) · 22023 « Vorschlag
--    ungültig » (schluessel mal formé) · 22023 « Funktion unbekannt oder archiviert » · 22023 « Vorschlag
--    wurde abgelehnt — er kommt nicht wieder » / « Vorschlag schon übernommen » · 22023 titel (vide, > 120,
--    avec un montant : « Titel mit Betrag — nicht als feste Aufgabe ») · 22023 « Gültig ab: heute bis
--    höchstens 90 Tage im Voraus » · 22023 « Grund ist Pflicht (3 bis 300 Zeichen) ».
--  ⑤ fonctions internes (EXECUTE service_role seul) : tagesbericht_lernen_an(), tagesbericht_lernen_konto().
--
-- « QUI PORTE LA FONCTION » (étape D, tagesbericht_traeger_am) : G3 n'en a PAS besoin — un texte appartient à
-- la fonction de sa tâche (tagesbericht_themen.funktion_id), jamais à une personne. Ni appel, ni garde.
--
-- PAIE : aucun lien. Aucune table ni fonction de Lohn, d'Urlaub, d'Abwesenheit, de Zeitbefund ou du
-- Stundenzettel n'est lue ni écrite. Un texte qui parle d'argent n'est jamais proposé (client) et un titre à
-- montant est refusé (serveur).
--
-- ROLLBACK : la clé read_from["tagesbericht:lernen"] = "aus" éteint tout (42501). Complet (jamais joué
-- d'office) : supabase/rollback/20261125230000_tagesbericht_lernen_inverse.sql (les fonctions tombent ; la
-- table RESTE avec ses décisions et se relit au re-aller ; les tâches fixes acceptées restent au référentiel).
-- Fiche : docs/schalter/tagesbericht-lernen.md
-- Bancs : src/modules/tagesbericht/__tests__/lernen-pglite.test.js (serveur), lernen.test.js (calcul pur),
--         lernen-vorschlaege.test.jsx (écran, porte, clé AUS).
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create table if not exists public.tagesbericht_lernentscheide (
  id             uuid primary key default gen_random_uuid(),
  funktion_id    text not null references public.tagesbericht_funktionen (id),
  schluessel     text not null check (schluessel ~ '^[0-9a-z]{1,7}$'),
  art            text not null check (art in ('angenommen', 'abgelehnt')),
  grund          text check (grund is null or length(btrim(grund)) between 3 and 300),
  thema_id       uuid references public.tagesbericht_themen (id),
  rolle          text not null check (rolle in ('leitung')),
  entschieden_am timestamptz not null default now(),
  check ((art = 'abgelehnt') = (grund is not null)),
  check ((art = 'angenommen') = (thema_id is not null)),
  unique (funktion_id, schluessel)
);
comment on table public.tagesbericht_lernentscheide is
  'Tagesbericht G3 (Lernen) : Entscheid der Leitung (Recht sonder.tagesbericht_lernen_entscheiden) über einen Vorschlag (feste Aufgabe aus wiederkehrendem Text) je Funktion. Nur Empreinte, nie Text, nie Person. Nur über RPC. Nie löschen.';

alter table public.tagesbericht_lernentscheide enable row level security;
revoke all on public.tagesbericht_lernentscheide from public, anon, authenticated;
grant all on public.tagesbericht_lernentscheide to service_role;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('tagesbericht_lernentscheide', 'betrieb', 'Tagesbericht G3 : Entscheide der GF über Lernvorschläge je Funktion (nur Empreinte, keine Person).', null, 0)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ③bis Le droit neuf (voir l'en-tête) : catalogue, puis semis au PREMIER passage seulement.
do $do$
declare
  v_erster boolean := true;
begin
  if to_regclass('public.rechte_katalog') is not null then
    v_erster := not exists (select 1 from public.rechte_katalog where recht = 'sonder.tagesbericht_lernen_entscheiden');
    insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
      ('sonder.tagesbericht_lernen_entscheiden', 'sonder', 'Qualität', 'Tagesbericht-Lernvorschläge entscheiden',
       'Entscheidet über die Vorschläge des Tagesberichts (ein Text, der in einer Funktion wiederkehrt): als feste Aufgabe übernehmen oder mit Grund ablehnen. Nur zusammen mit dem Vollzugriff der Leitung. Wirkt erst mit den Schaltern tagesbericht:modul und tagesbericht:lernen.',
       array['master', 'chefin']::text[], array['master']::text[])
    on conflict (recht) do nothing;
  end if;
  if v_erster and to_regclass('public.role_permissions') is not null then
    insert into public.role_permissions (rolle, permission) values
      ('geschaeftsfuehrung', 'sonder.tagesbericht_lernen_entscheiden'),
      ('administrator', 'sonder.tagesbericht_lernen_entscheiden')
    on conflict do nothing;
  end if;
end
$do$;

-- ② ---------------------------------------------------------------------------
create or replace function public.tagesbericht_lernen_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'tagesbericht:lernen' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.tagesbericht_lernen_an() is
  'Tagesbericht G3 : read_from["tagesbericht:lernen"] = "an" (zusätzlich zu tagesbericht:modul). Absent = AUS.';
revoke all on function public.tagesbericht_lernen_an() from public, anon, authenticated;
grant execute on function public.tagesbericht_lernen_an() to service_role;

-- ③ 'entscheiden' | 'lesen' : tagesbericht_konto() d'abord (module, anon, inactif, Mitarbeiter → 42501), puis la
-- clé, puis la leitung seule (un compte bureau — Teamleiter compris — n'entre jamais), puis le DROIT (jamais un nom
-- de rôle).
create or replace function public.tagesbericht_lernen_konto()
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  k text := public.tagesbericht_konto();
begin
  if not public.tagesbericht_lernen_an() then
    raise exception 'Lernvorschläge sind ausgeschaltet' using errcode = '42501';
  end if;
  if k is distinct from 'leitung' then
    raise exception 'Keine Berechtigung — Lernvorschläge sieht nur die Geschäftsführung' using errcode = '42501';
  end if;
  if coalesce(public.hat_recht_fuer(auth.uid(), 'sonder.tagesbericht_lernen_entscheiden'), false) then
    return 'entscheiden';
  end if;
  return 'lesen';
end;
$$;
revoke all on function public.tagesbericht_lernen_konto() from public, anon, authenticated;
grant execute on function public.tagesbericht_lernen_konto() to service_role;

-- ④ ---------------------------------------------------------------------------
-- Les décisions (la leitung) : ce que le client retire de ses propositions. Aucune personne.
create or replace function public.tagesbericht_lernen_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  k text := public.tagesbericht_lernen_konto();
begin
  return jsonb_build_object(
    'darf_entscheiden', k = 'entscheiden',
    'entscheide', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', e.funktion_id, 'schluessel', e.schluessel,
                     'art', e.art, 'grund', e.grund, 'thema_id', e.thema_id, 'am', e.entschieden_am, 'rolle', e.rolle)
                     order by e.funktion_id, e.schluessel)
                     from public.tagesbericht_lernentscheide e), '[]'::jsonb));
end;
$$;
revoke execute on function public.tagesbericht_lernen_lesen() from public, anon;
grant execute on function public.tagesbericht_lernen_lesen() to authenticated, service_role;

-- « Als Thema übernehmen » : l'op « thema » existante, puis la décision — tout ou rien.
create or replace function public.tagesbericht_lernen_annehmen(p_funktion_id text, p_schluessel text, p_titel text, p_gueltig_ab date)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_heute date;
  v_titel text := btrim(coalesce(p_titel, ''));
  v_ab date;
  v_pos int;
  v_id uuid := gen_random_uuid();
  v_art text;
begin
  if public.tagesbericht_lernen_konto() <> 'entscheiden' then
    raise exception 'Keine Berechtigung — über Lernvorschläge entscheidet nur, wer das Recht dazu hat' using errcode = '42501';
  end if;
  if p_schluessel is null or p_schluessel !~ '^[0-9a-z]{1,7}$' then
    raise exception 'Vorschlag ungültig' using errcode = '22023';
  end if;
  if not exists (select 1 from public.tagesbericht_funktionen f where f.id = p_funktion_id and f.archiviert_am is null) then
    raise exception 'Funktion unbekannt oder archiviert' using errcode = '22023';
  end if;
  select e.art into v_art from public.tagesbericht_lernentscheide e
   where e.funktion_id = p_funktion_id and e.schluessel = p_schluessel;
  if v_art = 'abgelehnt' then
    raise exception 'Vorschlag wurde abgelehnt — er kommt nicht wieder' using errcode = '22023';
  elsif v_art = 'angenommen' then
    raise exception 'Vorschlag schon übernommen' using errcode = '22023';
  end if;
  if length(v_titel) not between 1 and 120 then
    raise exception 'Titel: 1 bis 120 Zeichen' using errcode = '22023';
  end if;
  -- jamais une tâche fixe à montant (concept T6 §2.4, P3) : chiffre + devise, devise + chiffre, « 12,50 », « € »
  if v_titel ~* '[0-9][0-9 .,'']*(€|eur|euro)' or v_titel ~* '(€|eur|euro)[ ]*[0-9]'
     or v_titel ~ '[0-9],[0-9]{2}([^0-9]|$)' or position('€' in v_titel) > 0 then
    raise exception 'Titel mit Betrag — nicht als feste Aufgabe' using errcode = '22023';
  end if;
  v_heute := public.tagesbericht_heute();
  v_ab := coalesce(p_gueltig_ab, v_heute);
  if v_ab < v_heute or v_ab > v_heute + 90 then
    raise exception 'Gültig ab: heute bis höchstens 90 Tage im Voraus' using errcode = '22023';
  end if;
  select least(coalesce(max(t.position), 0) + 1, 999) into v_pos
    from public.tagesbericht_themen t where t.funktion_id = p_funktion_id and t.archiviert_am is null;
  -- l'op EXISTANTE (garde de 20261125000000 comprise) ; elle relit elle-même la leitung
  perform public.tagesbericht_stamm_schreiben(jsonb_build_array(jsonb_build_object(
    'art', 'thema', 'id', v_id, 'funktion_id', p_funktion_id, 'titel', v_titel, 'position', v_pos, 'gueltig_ab', v_ab)));
  begin
    insert into public.tagesbericht_lernentscheide (funktion_id, schluessel, art, thema_id, rolle)
    values (p_funktion_id, p_schluessel, 'angenommen', v_id, 'leitung');
  exception when unique_violation then
    -- deux gestes au même instant : le second est refusé, et sa tâche avec lui (l'exception annule tout)
    raise exception 'Vorschlag schon entschieden' using errcode = '22023';
  end;
  return jsonb_build_object('funktion_id', p_funktion_id, 'schluessel', p_schluessel, 'art', 'angenommen',
    'thema_id', v_id, 'titel', v_titel, 'gueltig_ab', v_ab, 'position', v_pos);
end;
$$;
revoke execute on function public.tagesbericht_lernen_annehmen(text, text, text, date) from public, anon;
grant execute on function public.tagesbericht_lernen_annehmen(text, text, text, date) to authenticated, service_role;

-- « Ablehnen » : motif obligatoire ; la proposition est archivée (art 'abgelehnt'), elle ne revient jamais.
create or replace function public.tagesbericht_lernen_ablehnen(p_funktion_id text, p_schluessel text, p_grund text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_grund text := btrim(coalesce(p_grund, ''));
  v_art text;
  v_am timestamptz;
begin
  if public.tagesbericht_lernen_konto() <> 'entscheiden' then
    raise exception 'Keine Berechtigung — über Lernvorschläge entscheidet nur, wer das Recht dazu hat' using errcode = '42501';
  end if;
  if p_schluessel is null or p_schluessel !~ '^[0-9a-z]{1,7}$' then
    raise exception 'Vorschlag ungültig' using errcode = '22023';
  end if;
  if not exists (select 1 from public.tagesbericht_funktionen f where f.id = p_funktion_id) then
    raise exception 'Funktion unbekannt oder archiviert' using errcode = '22023';
  end if;
  select e.art into v_art from public.tagesbericht_lernentscheide e
   where e.funktion_id = p_funktion_id and e.schluessel = p_schluessel;
  if v_art = 'abgelehnt' then
    raise exception 'Vorschlag wurde abgelehnt — er kommt nicht wieder' using errcode = '22023';
  elsif v_art = 'angenommen' then
    raise exception 'Vorschlag schon übernommen' using errcode = '22023';
  end if;
  if length(v_grund) not between 3 and 300 then
    raise exception 'Grund ist Pflicht (3 bis 300 Zeichen)' using errcode = '22023';
  end if;
  begin
    insert into public.tagesbericht_lernentscheide (funktion_id, schluessel, art, grund, rolle)
    values (p_funktion_id, p_schluessel, 'abgelehnt', v_grund, 'leitung')
    returning entschieden_am into v_am;
  exception when unique_violation then
    raise exception 'Vorschlag schon entschieden' using errcode = '22023';
  end;
  return jsonb_build_object('funktion_id', p_funktion_id, 'schluessel', p_schluessel, 'art', 'abgelehnt',
    'grund', v_grund, 'am', v_am, 'rolle', 'leitung');
end;
$$;
revoke execute on function public.tagesbericht_lernen_ablehnen(text, text, text) from public, anon;
grant execute on function public.tagesbericht_lernen_ablehnen(text, text, text) to authenticated, service_role;
