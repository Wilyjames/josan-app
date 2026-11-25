-- =============================================================================
-- 20261125320000 · TAGESBERICHT — ÉTAPE D, LOT D4 : ÜBERGABE ET CLOCHES DE LA VERTRETUNG (serveur).
-- Concept TB.2 v7 §4 D (Übergabe), axe T3 §2.3, §3 ; demande M8.ctrl (bus fzy6) ; contrat D1 VERTRAG-STUFE-A §D.
-- EXIGE D1 (20261125200000_tagesbericht_vertretung) : la garde ⓪ refuse la pose sans elle. Ce fichier ne
-- redéfinit RIEN de D1 : il APPELLE tagesbericht_traeger_am(text, date) depuis ses fonctions SECURITY DEFINER.
-- EXIGE A+3 (20261125310000_tagesbericht_dsgvo_etapes, TB.2, md5 b9758599b121) : ordre de pose D1 → B (220000) →
-- E (240000) → A+3 (310000) → D4 (320000). tagesbericht_auskunft et tagesbericht_aufbewahrung_purgen sont redéfinies
-- ICI à partir du corps EXACT POSÉ PAR A+3 (et non plus de 100000 / 110000 : r1, réserve R1 du k97p ymjr) ; seule la
-- note de D4 s'y ajoute ; l'inverse remet les corps d'A+3 À L'OCTET. Aucune migration existante n'est modifiée.
-- =============================================================================
-- CE QUE CE FICHIER POSE (rejouable ; AUCUNE donnée existante touchée ; AUCUN droit neuf ou retiré ; aucune
-- écriture dans event_log ni app_state ; AUCUN DELETE hors de la purge de conservation, exception nommée Q5) :
--  ⓪ gardes : tagesbericht_traeger_am(text, date) et tagesbericht_fenster doivent exister (D1), sinon exception ;
--    tagesbericht_stufen_schwaerzen(text, uuid, text, int) et tagesbericht_stufen_version(text, uuid), propres à A+3,
--    doivent exister, sinon exception « A+3 (20261125310000) doit être posée avant » (rien n'est posé).
--  ① public.tagesbericht_uebergaben : la note de passation (Übergabe-Notiz) d'un·e titulaire, par fenêtre
--    d'absence (tagesbericht_fenster de D1, PROPRE au module) et par fonction qu'il/elle tient : AU PLUS 500
--    caractères de TEXTE BRUT (ni HTML, ni caractère de contrôle hors saut de ligne et tabulation). Une seule note
--    active par (fenêtre, fonction). AUCUNE colonne de motif, de catégorie ni de statut. Jamais supprimée hors
--    purge : archivée (archiviert_am). Une modification monte la version et laisse une trace { art, am, durch }
--    dans korrekturen, durch = un RÔLE ('selbst' | 'leitung'), JAMAIS un uuid, JAMAIS l'ancien texte (gabarit
--    Stufe A : korrekturen « text_geaendert » sans le contenu). RLS ACTIVÉE, AUCUNE policy, tout REVOKÉ ;
--    service_role : SELECT, INSERT, UPDATE seulement (ni DELETE ni TRUNCATE : « archiver, jamais supprimer »).
--  ② l'interrupteur PROPRE read_from["tagesbericht:uebergabe"] = "an", EN PLUS de tagesbericht:modul ET de
--    tagesbericht:vertretung (une fenêtre n'existe que sous D1) ; l'une absente (ou autre valeur) = AUS :
--    les RPC de ce fichier refusent (42501), la cloche ne part pas, l'Auskunft d'une personne sans fenêtre ni
--    note est celle d'hier au bit près.
--  ③ QUI : tagesbericht_vertretung_konto() de D1 (module, anon, inactif, non bureau → 42501 ; clé vertretung),
--    puis la clé ②. ÉCRIT : le/la titulaire de la fenêtre seul·e (soi ; jamais pour un autre) ; la leitung
--    (sonder.vollzugriff : GF et Administrator) peut seulement ARCHIVER ou SCHWÄRZEN une note (durch 'leitung').
--    LIT : le/la titulaire ses notes ; le porteur `vertretung` (selon tagesbericht_traeger_am, JOUR PAR JOUR,
--    dans la fenêtre ∩ [heute − 7 ; heute + 55], 62 jours d'écart comme la lecture de D1) la note de la fonction qu'il porte, avec ces jours seulement ;
--    la leitung toutes (comme la Stufe A). JAMAIS le Teamleiter (compte bureau : soi seulement).
--  ④ NON-FUITE (contrat §D) : le remplaçant reçoit { id, funktion_id, funktion, text, tage } — jamais la fenêtre
--    (von/bis), sa `quelle`, sa date de pose, l'id ni le nom du/de la titulaire, ni un statut. La note est un texte
--    écrit par un humain : l'écran porte le rappel fixe « Bitte keinen Grund der Abwesenheit angeben. »
--  ⑤ RPC (EXECUTE authenticated, service_role ; jamais anon) :
--    · tagesbericht_uebergabe_lesen()                     soi : { heute, eigene, fuer_mich [, leitung] }
--    · tagesbericht_uebergabe_schreiben(p_notiz, p_version) écrire / changer / archiver / schwärzen une note
--    internes (service_role seul) : tagesbericht_uebergabe_an(), tagesbericht_uebergabe_konto(),
--    tagesbericht_uebergabe_json(uuid), tagesbericht_uebergabe_tage(uuid, uuid).
--    Version dépassée : PT409 (JAMAIS 40001 : PostgREST 14 rejoue 40001 sans fin, cf. 20261021225500, FIX6).
--  ⑥ CLOCHES (tagesbericht_uebergabe_glocken(p_ausfuehren boolean default false), service_role SEUL) :
--    · le porteur `vertretung` d'un jour ouvré reçoit, le jour même, « Funktion X heute zu vertreten » ;
--    · chaque compte actif de la leitung (sonder.vollzugriff) reçoit une cloche par (fonction, jour ouvré)
--      `ungedeckt` (in_kraft ET werktag, konflikt compris) dans les 3 jours ouvrés à partir d'aujourd'hui ;
--    · quelle_id STABLE par (fonction, jour) : tagesbericht:vertretung:<funktion>:<jour> et
--      tagesbericht:ungedeckt:<funktion>:<jour> ; une cloche d'un jour ≥ heute qui n'est plus due (le jour
--      redevient couvert, le porteur change) est RETIRÉE par la voie existante : zurueckgezogen_am = now(),
--      jamais un DELETE (même écriture que glocke_zurueckziehen et notify_auto_taeglich, josan.intern) ;
--    · envoi par la fonction EXISTANTE notification_upsert, appelée SEULEMENT si to_regprocedure la trouve
--      (sinon rien n'est écrit, retour glocke:"fehlt") ; une cloche déjà vivante n'est pas réémise ; une cloche
--      RETIRÉE qui redevient due revit avec un texte daté (« erneut gemeldet … ») — la garde anti-résurrection
--      (20261124030000, clé glocke:keine_auferstehung_1064) ne rallume que sur un contenu changé ;
--    · AUCUN nom de personne dans le titre ni le texte (le nom de la FONCTION seulement) ;
--    · QUI DÉCLENCHE : un job service_role, À BLANC PAR DÉFAUT (rend des nombres, n'écrit rien) ; réel
--      (p_ausfuehren => true) seulement avec les trois clés modul, vertretung, uebergabe = "an" (sinon 42501,
--      rien écrit). Pas de pg_cron dans ce lot (comme la purge 20261125110000) : la planification est un acte
--      séparé de M8 (fiche). Jamais à la lecture (les lectures restent stables, sans écriture) : c'est le
--      modèle du lot 5 (tagesbericht:erinnerung, aucun envoi implicite).
--  ⑦ AUSKUNFT (Art. 15 / 20) : tagesbericht_auskunft(int) redéfinie — corps EXACT posé par A+3 (sections dialog,
--    ziele, vertretung = fenster / absagen / zuordnungen, chacune sous sa clé, GARDÉES telles quelles), plus, dans
--    le sommaire (p_jahr null) et SEULEMENT si la personne a au moins une note : `uebergaben` (ses notes, archivées
--    comprises, korrekturen comprises). Sans note : le JSON d'A+3, au bit près.
--  ⑧ PURGE (Q5, « fin d'année + 3 ans ») : tagesbericht_aufbewahrung_purgen(date, boolean) redéfinie — corps EXACT
--    posé par A+3 (liste fermée de 12 tables, GARDÉE), qui passe à 13 : + public.tagesbericht_uebergaben (une note
--    est échue quand le DERNIER jour de sa fenêtre — bis, sinon le jour de Berlin de l'archivage de la fenêtre — est
--    avant grenze ; une fenêtre ouverte et vivante garde ses notes), effacée AVANT tagesbericht_fenster (clé
--    étrangère uebergaben.fenster_id sans ON DELETE ; toute fenêtre purgée par A+3 — bis < grenze — a ses notes
--    échues aussi). Même verrou (réel seulement), même compte AVANT / APRÈS table par table (P0001 sinon, tout
--    annulé), même protocole (une entrée de nombres de plus).
--  SCHWÄRZEN (Art. 17) : tagesbericht_text_schwaerzen (20261125100000, puis 20261125120000) N'EST PAS touchée :
--    elle vise un jour (profil, datum, thema_id, feld) ; une note n'a pas de jour. La note se schwärzt par SA
--    porte (tagesbericht_uebergabe_schreiben, { id, schwaerzen:true } : texte → null, archivée, trace
--    { art:'geschwaerzt', durch }) ; aucun ancien texte n'est gardé nulle part (korrekturen sans contenu) : il n'y
--    a rien d'autre à noircir.
--
-- PAIE : aucun lien (P2, P6 = NON). Aucune table ni fonction de Lohn, d'Urlaub, d'Abwesenheit (module RH), de
-- Zeitbefund ou du Stundenzettel n'est lue ni écrite. Les fenêtres d'absence sont celles du module (D1).
--
-- ROLLBACK : la clé read_from["tagesbericht:uebergabe"] = "aus" (UPDATE, jamais un retrait) éteint tout (42501 ;
-- le job refuse le réel). Complet (jamais joué d'office) :
-- supabase/rollback/20261125320000_tagesbericht_uebergabe_inverse.sql (les fonctions neuves tombent ;
-- tagesbericht_auskunft et tagesbericht_aufbewahrung_purgen reprennent le corps posé par A+3 À L'OCTET ; la table
-- RESTE avec ses lignes et se relit au re-aller ; les cloches déjà parties restent dans la cloche).
-- Fiche : docs/schalter/tagesbericht-uebergabe.md · Contrat client : docs/tagesbericht/VERTRAG-STUFE-A.md §D4
-- Banc : src/modules/tagesbericht/__tests__/uebergabe-pglite.test.js
-- =============================================================================

-- ⓪ ---------------------------------------------------------------------------
do $garde$
begin
  if to_regprocedure('public.tagesbericht_traeger_am(text,date)') is null
     or to_regclass('public.tagesbericht_fenster') is null then
    raise exception 'D1 (20261125200000_tagesbericht_vertretung) doit être posée avant 20261125320000 : tagesbericht_traeger_am(text, date) ou tagesbericht_fenster manque';
  end if;
  -- r1 (k97p ymjr R1) : A+3 a redéfini l'Auskunft et la purge ; ce fichier repart de SES corps — sans elle, il les écraserait
  if to_regprocedure('public.tagesbericht_stufen_schwaerzen(text,uuid,text,integer)') is null
     or to_regprocedure('public.tagesbericht_stufen_version(text,uuid)') is null then
    raise exception 'A+3 (20261125310000) doit être posée avant 20261125320000 : tagesbericht_stufen_schwaerzen manque';
  end if;
end
$garde$;

-- ① ---------------------------------------------------------------------------
create table if not exists public.tagesbericht_uebergaben (
  id            uuid primary key default gen_random_uuid(),
  fenster_id    uuid not null references public.tagesbericht_fenster (id),
  funktion_id   text not null references public.tagesbericht_funktionen (id),
  profil_id     uuid not null references public.profiles (id),
  text          text check (text is null or char_length(text) between 1 and 500),
  version       int  not null default 1 check (version >= 1),
  erstellt_am   timestamptz not null default now(),
  geaendert_am  timestamptz not null default now(),
  korrekturen   jsonb not null default '[]'::jsonb,
  archiviert_am timestamptz,
  check (text is not null or archiviert_am is not null)
);
create unique index if not exists tagesbericht_uebergaben_aktiv_uidx
  on public.tagesbericht_uebergaben (fenster_id, funktion_id) where archiviert_am is null;
create index if not exists tagesbericht_uebergaben_profil_idx on public.tagesbericht_uebergaben (profil_id);
comment on table public.tagesbericht_uebergaben is
  'Tagesbericht D4 : Übergabe-Notiz einer Inhaberin / eines Inhabers je Abwesenheitsfenster und Funktion (höchstens 500 Zeichen, reiner Text), OHNE Grund. Nur über RPC. Nie löschen (außer Aufbewahrung), archivieren.';

alter table public.tagesbericht_uebergaben enable row level security;
revoke all on public.tagesbericht_uebergaben from public, anon, authenticated;
-- « archiver, jamais supprimer » : service_role lit, ajoute, met à jour ; ni DELETE ni TRUNCATE
revoke all on public.tagesbericht_uebergaben from service_role;
grant select, insert, update on public.tagesbericht_uebergaben to service_role;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('tagesbericht_uebergaben', 'betrieb', 'Tagesbericht D4 : Übergabe-Notiz je Abwesenheitsfenster und Funktion, ohne Grund.', null, 0)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ② ---------------------------------------------------------------------------
create or replace function public.tagesbericht_uebergabe_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'tagesbericht:uebergabe' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.tagesbericht_uebergabe_an() is
  'Tagesbericht D4 : read_from["tagesbericht:uebergabe"] = "an" (zusätzlich zu tagesbericht:modul und tagesbericht:vertretung). Absent = AUS.';
revoke all on function public.tagesbericht_uebergabe_an() from public, anon, authenticated;
grant execute on function public.tagesbericht_uebergabe_an() to service_role;

-- ③ 'leitung' | 'buero' : la porte de D1 d'abord (module, compte, clé vertretung → 42501), puis la clé ②.
create or replace function public.tagesbericht_uebergabe_konto()
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  k text := public.tagesbericht_vertretung_konto();
begin
  if not public.tagesbericht_uebergabe_an() then
    raise exception 'Übergabe-Funktionen sind ausgeschaltet' using errcode = '42501';
  end if;
  return k;
end;
$$;
revoke all on function public.tagesbericht_uebergabe_konto() from public, anon, authenticated;
grant execute on function public.tagesbericht_uebergabe_konto() to service_role;

-- Une note telle que la lit son auteur·e (ou la leitung). Jamais rendue telle quelle au remplaçant.
create or replace function public.tagesbericht_uebergabe_json(p_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('id', n.id, 'fenster_id', n.fenster_id, 'funktion_id', n.funktion_id, 'text', n.text,
           'version', n.version, 'archiviert', n.archiviert_am is not null, 'geaendert_am', n.geaendert_am)
    from public.tagesbericht_uebergaben n where n.id = p_id;
$$;
revoke all on function public.tagesbericht_uebergabe_json(uuid) from public, anon, authenticated;
grant execute on function public.tagesbericht_uebergabe_json(uuid) to service_role;

-- ④ Les jours où p_profil PORTE la fonction de la note par remplacement (tagesbericht_traeger_am de D1, jour par
-- jour), dans la fenêtre (vivante) ∩ [heute − 7 ; heute + 55] — 62 jours d'écart au plus, la borne de lecture de D1
-- (tagesbericht_vertretung_lesen, p_bis − p_von ≤ 62) ; une fenêtre « bis auf Weiteres » n'a pas de retour : sa note
-- reste lisible tant qu'elle est ouverte, pour les seuls jours de la borne qu'un remplaçant porte —, et seulement les jours où l'auteur·e de la note est
-- titulaire en vigueur de cette fonction. Note archivée ou vide : aucun jour.
create or replace function public.tagesbericht_uebergabe_tage(p_id uuid, p_profil uuid)
returns date[]
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(array_agg(x.d order by x.d), '{}'::date[])
    from (select n.funktion_id, b.a + i d
            from public.tagesbericht_uebergaben n
            join public.tagesbericht_fenster w on w.id = n.fenster_id and w.archiviert_am is null
            cross join lateral (select greatest(w.von, public.tagesbericht_heute() - 7) a,
                                       least(coalesce(w.bis, public.tagesbericht_heute() + 55),
                                             public.tagesbericht_heute() + 55) e) b
            cross join lateral generate_series(0, b.e - b.a) i
           where n.id = p_id and n.archiviert_am is null and n.text is not null and p_profil is not null
             and exists (select 1 from public.tagesbericht_zuordnungen h
                          where h.profil_id = n.profil_id and h.funktion_id = n.funktion_id and h.art = 'haupt'
                            and h.archiviert_am is null
                            and h.gueltig_ab <= b.a + i and (h.gueltig_bis is null or h.gueltig_bis >= b.a + i))) x
   where (select t ->> 'art' = 'vertretung' and t ->> 'traeger' = p_profil::text
            from (select public.tagesbericht_traeger_am(x.funktion_id, x.d) t) tt);
$$;
revoke all on function public.tagesbericht_uebergabe_tage(uuid, uuid) from public, anon, authenticated;
grant execute on function public.tagesbericht_uebergabe_tage(uuid, uuid) to service_role;

-- ⑤ ---------------------------------------------------------------------------
-- Ce que voit SOI (aucun paramètre de profil) :
--  eigene    : ses fenêtres vivantes (fin ≥ heute − 7 ou ouverte), chacune avec les fonctions qu'il/elle y tient
--              (haupt non archivée qui touche la fenêtre, fonction non archivée) et la note active de chacune ;
--  fuer_mich : les notes des fonctions qu'il/elle PORTE par remplacement (④), avec ces jours seulement ;
--  leitung   : (leitung seulement) toutes les notes actives des fenêtres vivantes, avec la personne et la fenêtre.
create or replace function public.tagesbericht_uebergabe_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  k text := public.tagesbericht_uebergabe_konto();
  v_heute date := public.tagesbericht_heute();
  r jsonb;
begin
  r := jsonb_build_object(
    'heute', v_heute,
    'eigene', coalesce((select jsonb_agg(jsonb_build_object('fenster_id', w.id, 'von', w.von, 'bis', w.bis,
        'funktionen', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', f.id, 'name', f.name,
                          'notiz', (select public.tagesbericht_uebergabe_json(n.id) from public.tagesbericht_uebergaben n
                                     where n.fenster_id = w.id and n.funktion_id = f.id and n.archiviert_am is null))
                          order by f.position, f.id)
                          from public.tagesbericht_funktionen f
                         where f.archiviert_am is null
                           and exists (select 1 from public.tagesbericht_zuordnungen h
                                        where h.profil_id = ich and h.funktion_id = f.id and h.art = 'haupt'
                                          and h.archiviert_am is null
                                          and h.gueltig_ab <= coalesce(w.bis, 'infinity'::date)
                                          and (h.gueltig_bis is null or h.gueltig_bis >= w.von))), '[]'::jsonb))
        order by w.von, w.id)
        from public.tagesbericht_fenster w
       where w.profil_id = ich and w.archiviert_am is null
         and (w.bis is null or w.bis >= v_heute - 7)), '[]'::jsonb),
    'fuer_mich', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'funktion_id', x.funktion_id,
        'funktion', x.name, 'text', x.text, 'tage', to_jsonb(x.tage)) order by x.tage[1], x.funktion_id, x.id)
        from (select n.id, n.funktion_id, f.name, n.text, public.tagesbericht_uebergabe_tage(n.id, ich) tage
                from public.tagesbericht_uebergaben n
                join public.tagesbericht_funktionen f on f.id = n.funktion_id
               where n.archiviert_am is null and n.profil_id <> ich
                 and exists (select 1 from public.tagesbericht_zuordnungen z
                              where z.profil_id = ich and z.funktion_id = n.funktion_id and z.art = 'vertretung'
                                and z.archiviert_am is null)) x
       where cardinality(x.tage) > 0), '[]'::jsonb));
  if k = 'leitung' then
    r := r || jsonb_build_object('leitung', coalesce((select jsonb_agg(public.tagesbericht_uebergabe_json(n.id)
        || jsonb_build_object('profil_id', n.profil_id, 'funktion', f.name, 'von', w.von, 'bis', w.bis)
        order by w.von, n.profil_id, f.position, n.id)
        from public.tagesbericht_uebergaben n
        join public.tagesbericht_fenster w on w.id = n.fenster_id and w.archiviert_am is null
        join public.tagesbericht_funktionen f on f.id = n.funktion_id
       where n.archiviert_am is null and (w.bis is null or w.bis >= v_heute - 7)), '[]'::jsonb));
  end if;
  return r;
end;
$$;
revoke execute on function public.tagesbericht_uebergabe_lesen() from public, anon;
grant execute on function public.tagesbericht_uebergabe_lesen() to authenticated, service_role;

-- Écrire, changer, archiver ou schwärzen une note. p_notiz =
--   { fenster_id, funktion_id, text }   écrire (neuve : p_version null/0) ou changer (p_version = la version lue) ;
--   { id, text }                        changer une note connue ;
--   { id, archiviert:true }             archiver (titulaire ou leitung) ;
--   { id, schwaerzen:true }             Art. 17 : texte → null, archivée (titulaire ou leitung).
-- Tout autre champ est ignoré : AUCUN motif. Ordre : clé/compte (42501) → forme (22023) → personne (42501) →
-- note archivée (22023 ; rejeu d'un archivage = la note telle quelle) → fenêtre (22023) → fonction (42501) →
-- texte (22023) → rejeu identique (rendu tel quel) → version (PT409, jamais 40001).
create or replace function public.tagesbericht_uebergabe_schreiben(p_notiz jsonb, p_version int)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  k text := public.tagesbericht_uebergabe_konto();
  v_heute date := public.tagesbericht_heute();
  v_id uuid;
  v_fenster uuid;
  v_funktion text;
  v_text text;
  v_arch boolean;
  v_schw boolean;
  w public.tagesbericht_fenster;
  alt public.tagesbericht_uebergaben;
  v_durch text;
begin
  if p_notiz is null or jsonb_typeof(p_notiz) <> 'object' then
    raise exception 'Eingabe ungültig — keine Übergabe' using errcode = '22023';
  end if;
  begin
    v_id := nullif(p_notiz ->> 'id', '')::uuid;
    v_fenster := nullif(p_notiz ->> 'fenster_id', '')::uuid;
    v_arch := coalesce((p_notiz ->> 'archiviert')::boolean, false);
    v_schw := coalesce((p_notiz ->> 'schwaerzen')::boolean, false);
  exception when invalid_text_representation then
    raise exception 'Eingabe ungültig — keine Übergabe' using errcode = '22023';
  end;
  v_funktion := nullif(p_notiz ->> 'funktion_id', '');
  if p_notiz ? 'text' and jsonb_typeof(p_notiz -> 'text') not in ('string', 'null') then
    raise exception 'Übergabe: Text erwartet' using errcode = '22023';
  end if;
  if v_id is not null then
    select * into alt from public.tagesbericht_uebergaben x where x.id = v_id;
    if alt.id is null then
      raise exception 'Eingabe ungültig — keine Übergabe' using errcode = '22023';
    end if;
    v_fenster := alt.fenster_id;   -- une note ne change jamais de fenêtre ni de fonction
    v_funktion := alt.funktion_id;
  end if;
  if v_fenster is null or v_funktion is null then
    raise exception 'Eingabe ungültig — keine Übergabe' using errcode = '22023';
  end if;
  select * into w from public.tagesbericht_fenster x where x.id = v_fenster;
  if w.id is null then
    raise exception 'Eingabe ungültig — keine Übergabe' using errcode = '22023';
  end if;
  -- la personne : l'auteur·e de la fenêtre écrit ; la leitung archive ou schwärzt une note qui existe
  if w.profil_id <> ich and not (k = 'leitung' and alt.id is not null and (v_arch or v_schw)) then
    raise exception 'Keine Berechtigung — nur die eigene Übergabe' using errcode = '42501';
  end if;
  v_durch := case when w.profil_id = ich then 'selbst' else 'leitung' end;   -- un RÔLE, jamais un uuid
  -- une note par (fenêtre, fonction) à la fois : deux appareils attendent l'un l'autre
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('tagesbericht_uebergaben'),
                                           pg_catalog.hashtext(v_fenster::text || '/' || v_funktion));
  if v_id is not null then
    select * into alt from public.tagesbericht_uebergaben x where x.id = v_id for update;
  else
    select * into alt from public.tagesbericht_uebergaben x
     where x.fenster_id = v_fenster and x.funktion_id = v_funktion and x.archiviert_am is null for update;
  end if;
  if alt.archiviert_am is not null then
    if (v_arch or v_schw) and (not v_schw or alt.text is null) then
      return public.tagesbericht_uebergabe_json(alt.id);   -- rejeu
    end if;
    raise exception 'Übergabe ist archiviert' using errcode = '22023';
  end if;
  if v_arch or v_schw then
    if alt.id is null then
      raise exception 'Eingabe ungültig — keine Übergabe' using errcode = '22023';
    end if;
    if p_version is distinct from alt.version then
      raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
    end if;
    update public.tagesbericht_uebergaben x
       set text = case when v_schw then null else x.text end,
           archiviert_am = now(), version = x.version + 1, geaendert_am = now(),
           korrekturen = x.korrekturen || jsonb_build_array(jsonb_build_object(
             'art', case when v_schw then 'geschwaerzt' else 'archiviert' end, 'am', now(), 'durch', v_durch))
     where x.id = alt.id;
    return public.tagesbericht_uebergabe_json(alt.id);
  end if;
  -- écrire : la fenêtre vivante, pas finie depuis plus de 7 jours
  if w.archiviert_am is not null then
    raise exception 'Abwesenheit ist archiviert' using errcode = '22023';
  end if;
  if w.bis is not null and w.bis < v_heute - 7 then
    raise exception 'Abwesenheit liegt mehr als 7 Tage zurück' using errcode = '22023';
  end if;
  if not exists (select 1 from public.tagesbericht_funktionen f
                  where f.id = v_funktion and f.archiviert_am is null)
     or not exists (select 1 from public.tagesbericht_zuordnungen h
                     where h.profil_id = ich and h.funktion_id = v_funktion and h.art = 'haupt'
                       and h.archiviert_am is null
                       and h.gueltig_ab <= coalesce(w.bis, 'infinity'::date)
                       and (h.gueltig_bis is null or h.gueltig_bis >= w.von)) then
    raise exception 'Keine Berechtigung — keine eigene Funktion in dieser Abwesenheit' using errcode = '42501';
  end if;
  -- le texte : brut, retours chariot normalisés, bords coupés ; 1…500 caractères ; aucun caractère de contrôle
  v_text := pg_catalog.btrim(replace(replace(coalesce(p_notiz ->> 'text', ''), E'\r\n', E'\n'), E'\r', E'\n'), E' \n\t');
  if v_text = '' then
    raise exception 'Übergabe: Text fehlt (zum Entfernen archivieren)' using errcode = '22023';
  end if;
  if char_length(v_text) > 500 then
    raise exception 'Übergabe: höchstens 500 Zeichen' using errcode = '22023';
  end if;
  if translate(v_text, E'\n\t', '') ~ '[[:cntrl:]]' then
    raise exception 'Übergabe: nur einfacher Text' using errcode = '22023';
  end if;
  -- rejeu identique : rien ne bouge
  if alt.id is not null and alt.text = v_text then
    return public.tagesbericht_uebergabe_json(alt.id);
  end if;
  if alt.id is null then
    if coalesce(p_version, 0) <> 0 then
      raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
    end if;
    begin
      insert into public.tagesbericht_uebergaben (fenster_id, funktion_id, profil_id, text)
      values (v_fenster, v_funktion, ich, v_text)
      returning id into v_id;
    exception when unique_violation then
      raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
    end;
    return public.tagesbericht_uebergabe_json(v_id);
  end if;
  if p_version is distinct from alt.version then
    raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
  end if;
  update public.tagesbericht_uebergaben x
     set text = v_text, version = x.version + 1, geaendert_am = now(),
         korrekturen = x.korrekturen || jsonb_build_array(jsonb_build_object('art', 'text_geaendert', 'am', now(),
           'durch', v_durch))   -- jamais l'ancien texte
   where x.id = alt.id;
  return public.tagesbericht_uebergabe_json(alt.id);
end;
$$;
revoke execute on function public.tagesbericht_uebergabe_schreiben(jsonb, int) from public, anon;
grant execute on function public.tagesbericht_uebergabe_schreiben(jsonb, int) to authenticated, service_role;

-- ⑥ ---------------------------------------------------------------------------
-- Les cloches de la Vertretung (job service_role). À BLANC par défaut : { heute, ausgefuehrt:false, glocke, soll,
-- senden, zurueckziehen, unveraendert } — des NOMBRES seulement, rien écrit. Réel (p_ausfuehren => true) : les trois
-- clés modul, vertretung, uebergabe = "an", sinon 42501 et rien écrit.
create or replace function public.tagesbericht_uebergabe_glocken(p_ausfuehren boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  aus boolean := coalesce(p_ausfuehren, false);
  v_heute date := public.tagesbericht_heute();
  v_da boolean := to_regprocedure('public.notification_upsert(uuid,text,public.notification_prioritaet,text,text,jsonb,text,uuid,boolean)') is not null;
  v_tage date[];
  v_soll jsonb;
  s record;
  alt public.notifications;
  n_senden int := 0;
  n_gleich int := 0;
  n_zurueck int := 0;
  v_text text;
begin
  if aus and not (public.tagesbericht_an() and public.tagesbericht_vertretung_an() and public.tagesbericht_uebergabe_an()) then
    raise exception 'Glocken nur mit tagesbericht:modul, tagesbericht:vertretung und tagesbericht:uebergabe = an'
      using errcode = '42501';
  end if;
  -- les 3 jours ouvrés (RP) à partir d'aujourd'hui inclus
  select coalesce(array_agg(x.d order by x.d), '{}'::date[]) into v_tage
    from (select v_heute + i d from generate_series(0, 20) i
           where extract(isodow from v_heute + i) < 6
             and not ((v_heute + i) = any (coalesce(public.tagesbericht_feiertage_rp(extract(year from v_heute + i)::int), '{}'::date[])))
           order by 1 limit 3) x;
  -- ce qui est DÛ : [{ empfaenger, quelle_id, typ, titel, text, ziel }]
  select coalesce(jsonb_agg(y order by y ->> 'quelle_id', y ->> 'empfaenger'), '[]'::jsonb) into v_soll
    from (
      -- ① le porteur `vertretung` d'aujourd'hui (jour ouvré), une cloche par fonction
      select jsonb_build_object('empfaenger', x.t ->> 'traeger',
               'quelle_id', 'tagesbericht:vertretung:' || f.id || ':' || to_char(v_heute, 'YYYY-MM-DD'),
               'typ', 'tagesbericht_vertretung',
               'titel', 'Funktion ' || f.name || ' heute zu vertreten',
               'text', 'Tagesbericht · ' || to_char(v_heute, 'DD.MM.YYYY') || ' · Übergabe und Aufgaben in „Mein Tagesbericht“.',
               'ziel', '{"view": "tagesbericht"}'::jsonb) y
        from public.tagesbericht_funktionen f
        cross join lateral (select public.tagesbericht_traeger_am(f.id, v_heute) t) x
       where v_heute = any (v_tage)
         and (x.t ->> 'in_kraft')::boolean and (x.t ->> 'werktag')::boolean and x.t ->> 'art' = 'vertretung'
      union all
      -- ② la leitung : chaque (fonction, jour ouvré) ungedeckt des 3 jours ouvrés
      select jsonb_build_object('empfaenger', p.id,
               'quelle_id', 'tagesbericht:ungedeckt:' || u.id || ':' || to_char(u.d, 'YYYY-MM-DD'),
               'typ', 'tagesbericht_ungedeckt',
               'titel', 'Funktion ' || u.name || ' am ' || to_char(u.d, 'DD.MM.') || ' ungedeckt',
               'text', case when (u.t ->> 'konflikt')::boolean
                            then 'Zwei Hauptverantwortliche ohne „geteilt“ — bitte den Vertretungsplan prüfen.'
                            else 'Niemand trägt die Funktion an diesem Werktag — bitte den Vertretungsplan prüfen.' end,
               'ziel', '{"view": "tagesberichte_team"}'::jsonb) y
        from (select f.id, f.name, d, public.tagesbericht_traeger_am(f.id, d) t
                from public.tagesbericht_funktionen f cross join unnest(v_tage) d) u
        join public.profiles p
          on coalesce(p.aktiv, true) and coalesce(public.hat_recht_fuer(p.id, 'sonder.vollzugriff'), false)
       where (u.t ->> 'in_kraft')::boolean and (u.t ->> 'werktag')::boolean and u.t ->> 'art' = 'ungedeckt'
    ) z;

  -- retirer (jamais supprimer) : les cloches vivantes d'un jour ≥ heute qui ne sont plus dues
  select count(*) into n_zurueck
    from public.notifications nn
   where nn.zurueckgezogen_am is null
     and (nn.quelle_id like 'tagesbericht:vertretung:%' or nn.quelle_id like 'tagesbericht:ungedeckt:%')
     and right(nn.quelle_id, 10) >= to_char(v_heute, 'YYYY-MM-DD')
     and not exists (select 1 from jsonb_array_elements(v_soll) e
                      where e.value ->> 'empfaenger' = nn.empfaenger_id::text and e.value ->> 'quelle_id' = nn.quelle_id);
  if aus and v_da and n_zurueck > 0 then
    perform set_config('josan.intern', 'on', true);
    update public.notifications nn set zurueckgezogen_am = now()
     where nn.zurueckgezogen_am is null
       and (nn.quelle_id like 'tagesbericht:vertretung:%' or nn.quelle_id like 'tagesbericht:ungedeckt:%')
       and right(nn.quelle_id, 10) >= to_char(v_heute, 'YYYY-MM-DD')
       and not exists (select 1 from jsonb_array_elements(v_soll) e
                        where e.value ->> 'empfaenger' = nn.empfaenger_id::text and e.value ->> 'quelle_id' = nn.quelle_id);
    perform set_config('josan.intern', '', true);
  end if;

  -- envoyer : une cloche vivante n'est pas réémise ; une cloche retirée qui redevient due revit, datée
  for s in select * from jsonb_to_recordset(v_soll) as r(empfaenger uuid, quelle_id text, typ text, titel text,
                                                          text text, ziel jsonb) loop
    select * into alt from public.notifications nn where nn.empfaenger_id = s.empfaenger and nn.quelle_id = s.quelle_id;
    if alt.id is not null and alt.zurueckgezogen_am is null then
      n_gleich := n_gleich + 1;
      continue;
    end if;
    n_senden := n_senden + 1;
    if aus and v_da then
      v_text := s.text || case when alt.id is null then ''
                               else ' · erneut gemeldet ' || to_char(now() at time zone 'Europe/Berlin', 'DD.MM. HH24:MI') end;
      perform public.notification_upsert(s.empfaenger, s.typ, 'wichtig'::public.notification_prioritaet, s.titel,
                                         v_text, s.ziel, s.quelle_id, null, false);
    end if;
  end loop;
  return jsonb_build_object('heute', v_heute, 'ausgefuehrt', aus and v_da, 'glocke', case when v_da then 'da' else 'fehlt' end,
    'soll', jsonb_array_length(v_soll), 'senden', n_senden, 'zurueckziehen', n_zurueck, 'unveraendert', n_gleich);
end;
$$;
comment on function public.tagesbericht_uebergabe_glocken(boolean) is
  'Tagesbericht D4 : Glocken der Vertretung (heute zu vertreten; ungedeckt in den nächsten 3 Werktagen an die Leitung). Standard: Probelauf (nur Zahlen). Echt nur mit tagesbericht:modul, :vertretung und :uebergabe = an. Zurückziehen ohne DELETE. Nur service_role.';
revoke all on function public.tagesbericht_uebergabe_glocken(boolean) from public, anon, authenticated;
grant execute on function public.tagesbericht_uebergabe_glocken(boolean) to service_role;

-- ⑦ ---------------------------------------------------------------------------
-- tagesbericht_auskunft : corps POSÉ PAR A+3 (20261125310000, md5 b9758599b121) MOT POUR MOT, sauf le sommaire, qui
-- reçoit `uebergaben` SEULEMENT si la personne a au moins une note (sinon : le JSON d'A+3 au bit près). Les sections
-- d'A+3 (dialog, ziele, vertretung : fenster, absagen, zuordnungen) restent telles quelles, chacune sous sa clé.
create or replace function public.tagesbericht_auskunft(p_jahr int default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  v_aus jsonb;
  v_marke constant text := '— geschwärzt —';
begin
  perform public.tagesbericht_datenschutz_konto();
  if p_jahr is not null and (p_jahr < 2000 or p_jahr > extract(year from public.tagesbericht_heute())::int) then
    raise exception 'Jahr ungültig' using errcode = '22023';
  end if;
  if p_jahr is null then
    v_aus := jsonb_build_object(
      -- geaendert_von = l'uuid du compte de la leitung qui a posé l'heure standard : jamais rendu
      'person', (select to_jsonb(x) - 'geaendert_von' from public.tagesbericht_personen x where x.profil_id = ich),
      'zuordnungen', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', z.funktion_id, 'funktion', f.name,
                         'art', z.art, 'gueltig_ab', z.gueltig_ab, 'gueltig_bis', z.gueltig_bis,
                         'archiviert', z.archiviert_am is not null) order by z.gueltig_ab, z.funktion_id)
                        from public.tagesbericht_zuordnungen z
                        join public.tagesbericht_funktionen f on f.id = z.funktion_id
                       where z.profil_id = ich), '[]'::jsonb),
      'jahre', coalesce((select jsonb_agg(jsonb_build_object('jahr', s.j, 'tage', s.n) order by s.j)
                           from (select extract(year from g.datum)::int j, count(*)::int n
                                   from public.tagesbericht_tage g where g.profil_id = ich group by 1) s), '[]'::jsonb),
      -- jamais von_profil (qui a rappelé) : seulement quand, pour quels jours, par quel canal
      'erinnerungen', coalesce((select jsonb_agg(jsonb_build_object('tag', e.tag, 'tage', e.tage,
                           'gesendet_am', e.gesendet_am, 'kanal', e.kanal, 'archiviert', e.archiviert_am is not null)
                           order by e.gesendet_am)
                          from public.tagesbericht_erinnerungen e where e.an_profil = ich), '[]'::jsonb));

    -- B · Dialog (tagesbericht:dialog) ------------------------------------------------------------------------
    if public.tagesbericht_dialog_an() then
      v_aus := v_aus || jsonb_build_object('dialog', jsonb_build_object(
        -- ce qui est dans SON rapport, et ce qu'elle a écrit ailleurs (la GF) ; l'auteur : un rôle, jamais un uuid
        'nachrichten', coalesce((select jsonb_agg(jsonb_build_object(
                           'id', r.id, 'datum', r.datum, 'thema_id', r.thema_id,
                           'titel', (select t.titel from public.tagesbericht_themen t where t.id = r.thema_id),
                           'art', r.art, 'eigener_bericht', r.profil_id = ich,
                           'von_rolle', case when r.von = ich then 'selbst' else 'leitung' end,
                           'text', case when r.zurueckgezogen_am is null
                                         and not (r.korrekturen @> '[{"art":"geschwaerzt"}]'::jsonb) then r.text end,
                           'zitat_feld', r.zitat_feld, 'erstellt_am', r.erstellt_am, 'korrekturen', r.korrekturen,
                           'zurueckgezogen', r.zurueckgezogen_am is not null,
                           'geschwaerzt', r.korrekturen @> '[{"art":"geschwaerzt"}]'::jsonb,
                           'version', public.tagesbericht_stufen_version('rueckmeldung', r.id),
                           'schwaerzbar', r.von = ich and r.zurueckgezogen_am is null
                                          and not (r.korrekturen @> '[{"art":"geschwaerzt"}]'::jsonb))
                           order by r.datum, r.erstellt_am, r.id)
                          from public.tagesbericht_rueckmeldungen r
                         where r.profil_id = ich or r.von = ich), '[]'::jsonb),
        -- « Braucht GF » : jamais qui l'a clos (erledigt_von)
        'punkte', coalesce((select jsonb_agg(jsonb_build_object('id', k.id, 'datum', k.datum, 'thema_id', k.thema_id,
                       'titel', (select t.titel from public.tagesbericht_themen t where t.id = k.thema_id),
                       'dringend', k.dringend, 'gesetzt_am', k.gesetzt_am,
                       'status', case when k.zurueckgezogen_am is not null then 'zurueckgezogen'
                                      when k.erledigt_am is not null then 'erledigt' else 'offen' end,
                       'erledigt_am', k.erledigt_am, 'ohne_antwort', k.ohne_antwort) order by k.gesetzt_am, k.id)
                      from public.tagesbericht_gf_punkte k where k.profil_id = ich), '[]'::jsonb),
        'weitergaben', jsonb_build_object(
          -- données : jamais le destinataire
          'gegeben', coalesce((select jsonb_agg(jsonb_build_object('id', w.id, 'datum', w.datum, 'thema_id', w.thema_id,
                         'titel', t.titel, 'notiz', case when w.notiz = v_marke then null else w.notiz end,
                         'status', w.status, 'erstellt_am', w.erstellt_am, 'entschieden_am', w.entschieden_am,
                         'korrekturen', w.korrekturen, 'geschwaerzt', w.korrekturen @> '[{"art":"geschwaerzt"}]'::jsonb,
                         'version', public.tagesbericht_stufen_version('weitergabe', w.id),
                         'schwaerzbar', w.notiz is not null and w.notiz <> v_marke) order by w.datum, w.erstellt_am, w.id)
                        from public.tagesbericht_weitergaben w join public.tagesbericht_themen t on t.id = w.thema_id
                       where w.von = ich), '[]'::jsonb),
          -- reçues : jamais le donneur
          'erhalten', coalesce((select jsonb_agg(jsonb_build_object('id', w.id, 'datum', w.datum, 'thema_id', w.thema_id,
                          'titel', t.titel, 'notiz', case when w.notiz = v_marke then null else w.notiz end,
                          'status', w.status, 'erstellt_am', w.erstellt_am, 'entschieden_am', w.entschieden_am,
                          'geschwaerzt', w.korrekturen @> '[{"art":"geschwaerzt"}]'::jsonb)
                          order by w.datum, w.erstellt_am, w.id)
                         from public.tagesbericht_weitergaben w join public.tagesbericht_themen t on t.id = w.thema_id
                        where w.an = ich), '[]'::jsonb)),
        -- ses marques de lecture (le rapport d'un autre : sans son profil)
        'gelesen', coalesce((select jsonb_agg(jsonb_build_object('datum', g.datum, 'gelesen_am', g.gelesen_am,
                        'eigener_bericht', g.profil_id = ich) order by g.datum, g.gelesen_am)
                       from public.tagesbericht_faden_gelesen g where g.leser = ich), '[]'::jsonb)));
    end if;

    -- E · Ziele (tagesbericht:ziele) --------------------------------------------------------------------------
    if public.tagesbericht_ziele_an() then
      v_aus := v_aus || jsonb_build_object('ziele', jsonb_build_object(
        -- SES Entwicklungsziele : jamais gesetzt_von ni geaendert_von (des uuid de la leitung)
        'entwicklungsziele', coalesce((select jsonb_agg(jsonb_build_object('id', z.id, 'titel', z.titel,
                                 'beschreibung', z.beschreibung, 'von', z.von, 'bis', z.bis, 'messart', z.messart,
                                 'status', z.status, 'stand', z.stand, 'stand_notiz', z.stand_notiz,
                                 'erstellt_am', z.erstellt_am, 'geaendert_am', z.geaendert_am,
                                 'archiviert', z.archiviert_am is not null, 'korrekturen', z.korrekturen,
                                 'version', z.version,
                                 'schwaerzbar', z.stand_notiz is not null and z.stand_notiz <> v_marke,
                                 'schritte', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'titel', s.titel,
                                                 'position', s.position, 'erledigt_am', s.erledigt_am,
                                                 'archiviert', s.archiviert_am is not null,
                                                 'schwaerzbar', s.titel <> v_marke) order by s.position, s.id)
                                                from public.tagesbericht_ziel_schritte s where s.ziel_id = z.id), '[]'::jsonb))
                                 order by z.von, z.id)
                                from public.tagesbericht_ziele z where z.art = 'person' and z.profil_id = ich), '[]'::jsonb),
        -- les notes de Messpunkt qu'elle a saisies (le titre de l'objectif : une donnée du référentiel)
        'messpunkt_notizen', coalesce((select jsonb_agg(jsonb_build_object('id', m.id, 'ziel_id', m.ziel_id,
                                 'ziel_titel', z.titel, 'datum', m.datum, 'wert', m.wert,
                                 'notiz', case when m.notiz = v_marke then null else m.notiz end,
                                 'erfasst_am', m.erfasst_am,
                                 'geschwaerzt', m.korrekturen @> '[{"art":"geschwaerzt"}]'::jsonb,
                                 'version', public.tagesbericht_stufen_version('messpunkt', m.id),
                                 'schwaerzbar', m.notiz <> v_marke) order by m.datum, m.id)
                                from public.tagesbericht_ziel_messpunkte m join public.tagesbericht_ziele z on z.id = m.ziel_id
                               where m.erfasst_von = ich and m.notiz is not null), '[]'::jsonb)));
    end if;

    -- D · Vertretung (tagesbericht:vertretung) ---------------------------------------------------------------
    if public.tagesbericht_vertretung_an() then
      v_aus := v_aus || jsonb_build_object('vertretung', jsonb_build_object(
        'fenster', coalesce((select jsonb_agg(jsonb_build_object('id', w.id, 'von', w.von, 'bis', w.bis,
                       'quelle', w.quelle, 'rueckwirkend', w.rueckwirkend, 'version', w.version,
                       'erstellt_am', w.erstellt_am, 'geaendert_am', w.geaendert_am,
                       'archiviert', w.archiviert_am is not null, 'korrekturen', w.korrekturen) order by w.von, w.id)
                      from public.tagesbericht_fenster w where w.profil_id = ich), '[]'::jsonb),
        'absagen', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', a.funktion_id, 'funktion', f.name,
                       'datum', a.datum, 'erstellt_am', a.erstellt_am, 'archiviert', a.archiviert_am is not null)
                       order by a.datum, a.funktion_id, a.erstellt_am)
                      from public.tagesbericht_absagen a join public.tagesbericht_funktionen f on f.id = a.funktion_id
                     where a.profil_id = ich), '[]'::jsonb),
        'zuordnungen', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', z.funktion_id, 'art', z.art,
                           'gueltig_ab', z.gueltig_ab, 'rang', z.rang, 'korrekturen', z.korrekturen)
                           order by z.gueltig_ab, z.funktion_id)
                          from public.tagesbericht_zuordnungen z where z.profil_id = ich), '[]'::jsonb)));
    end if;
    -- D4 (20261125320000) : ses Übergabe-Notizen, archivées comprises, avec leurs korrekturen (un rôle, jamais un uuid
    -- ni un ancien texte) — seulement s'il y en a : sinon, le JSON d'A+3 au bit près
    if exists (select 1 from public.tagesbericht_uebergaben n where n.profil_id = ich) then
      v_aus := v_aus || jsonb_build_object(
        'uebergaben', coalesce((select jsonb_agg(jsonb_build_object('id', n.id, 'fenster_id', n.fenster_id,
                          'funktion_id', n.funktion_id, 'funktion', f.name, 'text', n.text, 'version', n.version,
                          'erstellt_am', n.erstellt_am, 'geaendert_am', n.geaendert_am, 'korrekturen', n.korrekturen,
                          'archiviert', n.archiviert_am is not null) order by n.erstellt_am, n.id)
                         from public.tagesbericht_uebergaben n
                         join public.tagesbericht_funktionen f on f.id = n.funktion_id
                        where n.profil_id = ich), '[]'::jsonb));
    end if;
    return v_aus;
  end if;
  v_aus := jsonb_build_object(
    'jahr', p_jahr,
    'tage', coalesce((select jsonb_agg(public.tagesbericht_tag_json(g.id)
                         || jsonb_build_object('korrekturen', g.korrekturen, 'erstellt_am', g.erstellt_am,
                                               'archiviert', g.archiviert_am is not null)
                         order by g.datum, g.erstellt_am)
                        from public.tagesbericht_tage g
                       where g.profil_id = ich
                         and g.datum between make_date(p_jahr, 1, 1) and make_date(p_jahr, 12, 31)), '[]'::jsonb),
    'themen', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'funktion_id', t.funktion_id, 'titel', t.titel)
                           order by t.funktion_id, t.position, t.id)
                          from public.tagesbericht_themen t
                         where t.id in (select e.thema_id from public.tagesbericht_eintraege e
                                          join public.tagesbericht_tage g on g.id = e.tag_id
                                         where g.profil_id = ich
                                           and g.datum between make_date(p_jahr, 1, 1) and make_date(p_jahr, 12, 31))), '[]'::jsonb));
  -- E · « Bezug zu Ziel » et « Hindernis » de SES entrées de l'année
  if public.tagesbericht_ziele_an() then
    v_aus := v_aus || jsonb_build_object('zielbezuege', coalesce((select jsonb_agg(jsonb_build_object(
                         'datum', g.datum, 'thema_id', e.thema_id, 'ziel_id', e.ziel_id,
                         'ziel_titel', (select z.titel from public.tagesbericht_ziele z where z.id = e.ziel_id),
                         'hindernis_art', e.hindernis_art) order by g.datum, e.thema_id)
                        from public.tagesbericht_eintraege e
                        join public.tagesbericht_tage g on g.id = e.tag_id
                       where g.profil_id = ich
                         and g.datum between make_date(p_jahr, 1, 1) and make_date(p_jahr, 12, 31)
                         and (e.ziel_id is not null or e.hindernis_art is not null)), '[]'::jsonb));
  end if;
  return v_aus;
end;
$$;
revoke execute on function public.tagesbericht_auskunft(int) from public, anon;
grant execute on function public.tagesbericht_auskunft(int) to authenticated, service_role;

-- ⑧ ---------------------------------------------------------------------------
-- tagesbericht_aufbewahrung_purgen : corps POSÉ PAR A+3 MOT POUR MOT ; la liste fermée passe de 12 à 13 tables
-- (+ tagesbericht_uebergaben, effacée AVANT tagesbericht_fenster : clé étrangère sans ON DELETE).
create or replace function public.tagesbericht_aufbewahrung_purgen(p_stichtag date default null,
  p_ausfuehren boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  heute date := public.tagesbericht_heute();
  s date := coalesce(p_stichtag, public.tagesbericht_heute());
  aus boolean := coalesce(p_ausfuehren, false);
  grenze date;
  v_ziele uuid[];
  vorher jsonb;
  faellig jsonb;
  nachher jsonb;
  geloescht jsonb;
  n int;
  t text;
  z jsonb;
begin
  if s > heute then
    raise exception 'Stichtag liegt in der Zukunft' using errcode = '22023';
  end if;
  if s < date '2026-01-01' then
    raise exception 'Stichtag vor dem 01.01.2026 (vor dem Tagesbericht)' using errcode = '22023';
  end if;
  grenze := make_date(extract(year from s)::int - 3, 1, 1);
  if aus and not coalesce((select c.value ->> 'tagesbericht:aufbewahrung_loeschen' = 'an'
                             from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Löschen nur mit tagesbericht:aufbewahrung_loeschen = an' using errcode = '42501';
  end if;
  if aus then
    -- RÉEL seulement : les tables de la LISTE FERMÉE, et elles seules ; aucune écriture entre AVANT et APRÈS
    lock table public.tagesbericht_eintraege, public.tagesbericht_tage, public.tagesbericht_erinnerungen,
      public.tagesbericht_rueckmeldungen, public.tagesbericht_faden_gelesen, public.tagesbericht_gf_punkte,
      public.tagesbericht_weitergaben, public.tagesbericht_ziel_messpunkte, public.tagesbericht_ziel_schritte,
      public.tagesbericht_ziele, public.tagesbericht_absagen, public.tagesbericht_uebergaben, public.tagesbericht_fenster
      in share row exclusive mode;
  end if;
  -- E : les objectifs échus (bis < grenze), SAUF ceux qu'un objectif gardé cite (folgt_auf) ou qu'une entrée gardée
  -- cite (ziel_id) — fermeture récursive ; rien n'est réécrit pour en libérer un
  with recursive bleibt(id) as (
    select x.id from public.tagesbericht_ziele x
     where x.bis >= grenze
        or exists (select 1 from public.tagesbericht_eintraege e join public.tagesbericht_tage g on g.id = e.tag_id
                    where e.ziel_id = x.id and g.datum >= grenze)
    union
    select x.folgt_auf from public.tagesbericht_ziele x join bleibt b on b.id = x.id where x.folgt_auf is not null
  )
  select coalesce(array_agg(x.id), '{}'::uuid[]) into v_ziele
    from public.tagesbericht_ziele x where x.id not in (select b.id from bleibt b);
  -- AVANT et dû : UNE requête (à blanc, sans verrou, les deux restent cohérents)
  select jsonb_build_object(
           'tagesbericht_eintraege', (select count(*) from public.tagesbericht_eintraege),
           'tagesbericht_tage', (select count(*) from public.tagesbericht_tage),
           'tagesbericht_erinnerungen', (select count(*) from public.tagesbericht_erinnerungen),
           'tagesbericht_rueckmeldungen', (select count(*) from public.tagesbericht_rueckmeldungen),
           'tagesbericht_faden_gelesen', (select count(*) from public.tagesbericht_faden_gelesen),
           'tagesbericht_gf_punkte', (select count(*) from public.tagesbericht_gf_punkte),
           'tagesbericht_weitergaben', (select count(*) from public.tagesbericht_weitergaben),
           'tagesbericht_ziel_messpunkte', (select count(*) from public.tagesbericht_ziel_messpunkte),
           'tagesbericht_ziel_schritte', (select count(*) from public.tagesbericht_ziel_schritte),
           'tagesbericht_ziele', (select count(*) from public.tagesbericht_ziele),
           'tagesbericht_absagen', (select count(*) from public.tagesbericht_absagen),
           'tagesbericht_uebergaben', (select count(*) from public.tagesbericht_uebergaben),
           'tagesbericht_fenster', (select count(*) from public.tagesbericht_fenster)),
         jsonb_build_object(
           'tagesbericht_eintraege', (select count(*) from public.tagesbericht_eintraege e
                                        join public.tagesbericht_tage g on g.id = e.tag_id where g.datum < grenze),
           'tagesbericht_tage', (select count(*) from public.tagesbericht_tage g where g.datum < grenze),
           'tagesbericht_erinnerungen', (select count(*) from public.tagesbericht_erinnerungen r where r.tag < grenze),
           'tagesbericht_rueckmeldungen', (select count(*) from public.tagesbericht_rueckmeldungen r where r.datum < grenze),
           'tagesbericht_faden_gelesen', (select count(*) from public.tagesbericht_faden_gelesen r where r.datum < grenze),
           'tagesbericht_gf_punkte', (select count(*) from public.tagesbericht_gf_punkte r where r.datum < grenze),
           'tagesbericht_weitergaben', (select count(*) from public.tagesbericht_weitergaben r where r.datum < grenze),
           'tagesbericht_ziel_messpunkte', (select count(*) from public.tagesbericht_ziel_messpunkte r
                                              where r.datum < grenze or r.ziel_id = any (v_ziele)),
           'tagesbericht_ziel_schritte', (select count(*) from public.tagesbericht_ziel_schritte r where r.ziel_id = any (v_ziele)),
           'tagesbericht_ziele', cardinality(v_ziele),
           'tagesbericht_absagen', (select count(*) from public.tagesbericht_absagen r where r.datum < grenze),
           'tagesbericht_uebergaben', (select count(*) from public.tagesbericht_uebergaben u
                                         join public.tagesbericht_fenster w on w.id = u.fenster_id
                                        where coalesce(w.bis, (w.archiviert_am at time zone 'Europe/Berlin')::date) < grenze),
           'tagesbericht_fenster', (select count(*) from public.tagesbericht_fenster r where r.bis < grenze))
    into vorher, faellig;
  nachher := vorher;   -- à blanc : rien effacé, APRÈS = AVANT par construction (aucune fausse alarme sans verrou)
  geloescht := (select jsonb_object_agg(x.key, 0) from jsonb_each(vorher) x);
  if aus then
    -- EXCEPTION NOMMÉE (Q5) : chaque table de la liste fermée, les lignes qui citent d'abord
    delete from public.tagesbericht_eintraege e using public.tagesbericht_tage g
     where e.tag_id = g.id and g.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_eintraege', n);
    delete from public.tagesbericht_tage g where g.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_tage', n);
    delete from public.tagesbericht_erinnerungen r where r.tag < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_erinnerungen', n);
    delete from public.tagesbericht_rueckmeldungen r where r.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_rueckmeldungen', n);
    delete from public.tagesbericht_faden_gelesen r where r.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_faden_gelesen', n);
    delete from public.tagesbericht_gf_punkte r where r.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_gf_punkte', n);
    delete from public.tagesbericht_weitergaben r where r.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_weitergaben', n);
    delete from public.tagesbericht_ziel_messpunkte r where r.datum < grenze or r.ziel_id = any (v_ziele);
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_ziel_messpunkte', n);
    delete from public.tagesbericht_ziel_schritte r where r.ziel_id = any (v_ziele);
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_ziel_schritte', n);
    delete from public.tagesbericht_ziele r where r.id = any (v_ziele);
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_ziele', n);
    delete from public.tagesbericht_absagen r where r.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_absagen', n);
    -- D4 : les Übergabe-Notizen échues AVANT les fenêtres (clé étrangère uebergaben.fenster_id → fenster, sans
    -- ON DELETE) ; toute fenêtre échue (bis < grenze) a ses notes échues aussi (dernier jour = bis)
    delete from public.tagesbericht_uebergaben u using public.tagesbericht_fenster w
     where w.id = u.fenster_id and coalesce(w.bis, (w.archiviert_am at time zone 'Europe/Berlin')::date) < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_uebergaben', n);
    delete from public.tagesbericht_fenster r where r.bis < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_fenster', n);
    nachher := jsonb_build_object(
      'tagesbericht_eintraege', (select count(*) from public.tagesbericht_eintraege),
      'tagesbericht_tage', (select count(*) from public.tagesbericht_tage),
      'tagesbericht_erinnerungen', (select count(*) from public.tagesbericht_erinnerungen),
      'tagesbericht_rueckmeldungen', (select count(*) from public.tagesbericht_rueckmeldungen),
      'tagesbericht_faden_gelesen', (select count(*) from public.tagesbericht_faden_gelesen),
      'tagesbericht_gf_punkte', (select count(*) from public.tagesbericht_gf_punkte),
      'tagesbericht_weitergaben', (select count(*) from public.tagesbericht_weitergaben),
      'tagesbericht_ziel_messpunkte', (select count(*) from public.tagesbericht_ziel_messpunkte),
      'tagesbericht_ziel_schritte', (select count(*) from public.tagesbericht_ziel_schritte),
      'tagesbericht_ziele', (select count(*) from public.tagesbericht_ziele),
      'tagesbericht_absagen', (select count(*) from public.tagesbericht_absagen),
      'tagesbericht_uebergaben', (select count(*) from public.tagesbericht_uebergaben),
      'tagesbericht_fenster', (select count(*) from public.tagesbericht_fenster));
  end if;
  -- COMPTE AVANT / APRÈS, table par table : vorher − geloescht = nachher, et au réel geloescht = faellig
  for t in select x.key from jsonb_each(vorher) x loop
    if (vorher ->> t)::int - (geloescht ->> t)::int <> (nachher ->> t)::int
       or (aus and (geloescht ->> t)::int <> (faellig ->> t)::int) then
      raise exception 'Zählung vor/nach stimmt nicht — nichts gelöscht' using errcode = 'P0001';   -- tout est annulé
    end if;
  end loop;
  z := jsonb_build_object('stichtag', s, 'grenze', grenze, 'ausgefuehrt', aus, 'vorher', vorher,
    'faellig', faellig, 'geloescht', geloescht, 'nachher', nachher);
  insert into public.tagesbericht_loeschprotokoll (stichtag, grenze, ausgefuehrt, zahlen)
  values (s, grenze, aus, z);
  return z;
end;
$$;
comment on function public.tagesbericht_aufbewahrung_purgen(date, boolean) is
  'Tagesbericht A+ (Q5) + A+3 : Aufbewahrungslöschung, GESCHLOSSENE LISTE (tagesbericht_eintraege, _tage, _erinnerungen, _rueckmeldungen, _faden_gelesen, _gf_punkte, _weitergaben, _ziel_messpunkte, _ziel_schritte, _ziele, _absagen, _fenster, _uebergaben — D4 20261125320000, vor _fenster gelöscht), Tag des Jahres J bis 31.12.(J+3); Übergabe-Notiz: letzter Tag ihres Fensters. Standard: Probelauf (ohne Sperre). Echt nur mit read_from tagesbericht:aufbewahrung_loeschen = an. Stichtag 01.01.2026 bis heute. Nur service_role.';
revoke all on function public.tagesbericht_aufbewahrung_purgen(date, boolean) from public, anon, authenticated;
grant execute on function public.tagesbericht_aufbewahrung_purgen(date, boolean) to service_role;
