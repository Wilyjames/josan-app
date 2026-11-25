-- =============================================================================
-- 20261125220000 · TAGESBERICHT — ÉTAPE B · LE DIALOGUE (B1 serveur). Clé `tagesbericht:dialog`.
-- Concept v7 §4 « B » (accepté par le propriétaire), axe T1 ; décisions TB.2 (délégation, annexe §7) :
--   « Braucht GF » sonne chez la GF seule (jamais le Teamleiter, jamais l'Administrator) ; première cloche
--   du jour puis silence, « Dringend » toujours ; la Weitergabe est ACCEPTÉE par le collègue ; l'Administrator
--   LIT sans écrire de Rückmeldung.
-- =============================================================================
-- JAMAIS PAR LES MESSAGES DIRECTS DE TEAM DISPO : `state:dispomsgs` est UNE ligne de app_state lisible par
-- tout compte Dispo (20261106150400). Les textes du dialogue vivent dans les tables ci-dessous, derrière les
-- portes du Tagesbericht (la personne + la leitung). AUCUNE fonction de ce fichier n'écrit app_state ni
-- event_log (banc). Team Dispo ne reçoit qu'une CLOCHE NEUTRE (titre sans texte du rapport ni statut).
--
-- CE QUE CE FICHIER POSE (rejouable ; AUCUNE donnée existante touchée ; AUCUN droit neuf ou retiré) :
--  ① quatre tables, RLS ACTIVÉE, AUCUNE policy, tout REVOKÉ (seules les RPC y vont), jamais de DELETE :
--    · tagesbericht_rueckmeldungen  le fil d'un jour (thema_id null) ou d'une tâche d'un jour, dans le rapport
--      de `profil_id` : 'rueckmeldung' (la GF), 'antwort' et 'stellungnahme' (la personne), 'anliegen' (le
--      texte d'un « Braucht GF »). Correction par l'auteur dans les 15 minutes (korrekturen ne garde QUE le
--      fait du changement, jamais l'ancien texte — doctrine DSGVO Art. 17 de la Stufe A) ; ensuite retrait
--      (`zurueckgezogen_am`, la bulle reste « zurückgenommen » ; A+3 : le texte est REMPLACÉ en base par la marque
--      « — zurückgenommen — », plus rien en clair). Schwärzen (Art. 17, A+3, 20261125310000) : la marque
--      « — geschwärzt — » et une korrektur { art:'geschwaerzt' } ; le texte n'est plus rendu.
--    · tagesbericht_faden_gelesen   qui a lu le fil d'un jour (lecteur, rapport, jour). L'Administrator qui
--      lit le rapport d'un autre n'écrit rien (doctrine Postfach).
--    · tagesbericht_gf_punkte       « Braucht GF » : posé par la personne sur SON jour ou une tâche de son
--      jour (−30 j … +14 j), option `dringend`, au plus UN ouvert par (jour, tâche), au plus 10 ouverts par
--      personne ; clos par la GF (erledigt, avec ou sans réponse) ou retiré par la personne.
--    · tagesbericht_weitergaben     une tâche fixe pour UN jour (aujourd'hui … +14 j) offerte à un collègue
--      (compte bureau actif), qui l'accepte ou la refuse ; l'offre non décidée le jour passé est « verfallen »
--      (calculé à la lecture, rien n'est écrit). Acceptée, la tâche entre dans les tâches du jour du collègue
--      (③). Le collègue ne voit JAMAIS le texte ni le statut du donneur ; le donneur ne voit jamais pourquoi.
--  ② l'interrupteur PROPRE read_from["tagesbericht:dialog"] = "an", EN PLUS de tagesbericht:modul ; l'une ou
--    l'autre absente = AUS : toute RPC du dialogue refuse (42501) et ③ n'a aucun effet (Stufe A au bit près).
--  ③ tagesbericht_themen_am : create or replace = la requête de 20261124210000 reprise SANS CHANGEMENT de sens
--    (première branche, même filtres, même priorité haupt avant vertretung) + UNE branche `art = 'weitergabe'` (Weitergabe ACCEPTÉE à cette personne ce jour-là), SOUS LA CLÉ. Les autres RPC de
--    la Stufe A ne sont pas réécrites : tagesbericht_tag_schreiben lit themen_am, le collègue écrit donc la
--    tâche reçue dans SON rapport ; la tâche se lit au client par tagesbericht_dialog_lesen (titre, fonction).
--  ④ QUI : tagesbericht_konto() (Stufe A) puis la clé. 'leitung' = sonder.vollzugriff (droit EXISTANT) ;
--    la GF est la leitung qui n'est pas Administrator (rollen_von) : elle seule écrit une Rückmeldung, clôt
--    un point et reçoit la cloche « Braucht GF ». Un compte bureau ('buero') n'agit que dans SON rapport.
--    Mitarbeiter, inactif, anon : jamais (42501).
--  ⑤ LES CLOCHES (Team Dispo, rubrique « Mitteilungen ») : posées PAR LE SERVEUR dans ces RPC, par la RPC
--    EXISTANTE notification_upsert (modèle de l'Erwähnung, 20261108240300), une par fait et par destinataire
--    (quelle_id stable) ; tant qu'elle n'est pas lue, une mise à jour part SANS push (p_vor_start) ; jamais de
--    push à un absent du jour (statut urlaub/krank/frei dans SON Tagesbericht — le statut n'est jamais écrit
--    dans la cloche) ; jamais de cloche pour sa propre action, ni pour une correction ; jamais à
--    l'Administrator ; retirée dès que le fait est réglé. Le titre ne porte qu'un prénom, une date et le titre
--    d'une tâche fixe du référentiel — jamais un texte du rapport, jamais un statut.
--      tb:rm:<profil>:<jour>:konto:<profil>   Rückmeldung de la GF        → la personne   (wichtig)
--      tb:aw:<profil>:<jour>:konto:<gf>       réponse de la personne      → la GF auteure (info)
--      tb:gf:<aujourd'hui>:konto:<gf>         n points ouverts            → chaque GF (wichtig ; 1re du jour
--                                             avec push, puis mises à jour silencieuses)
--      tb:gfd:<punkt>:konto:<gf>              point « Dringend »          → chaque GF (kritisch, toujours)
--      tb:wg:<weitergabe>:konto:<an>          offre de Weitergabe         → le collègue (wichtig)
--      tb:wgd:<weitergabe>:konto:<von>        offre décidée               → le donneur (info, silencieuse)
--    Sans la fonction notification_upsert (base sans cloche), rien ne sonne et le dialogue marche.
--    Le Zielgespräch n'est PAS dans ce lot : il réutilisera le Termin existant (`dispo_chat_termin_anlegen`,
--    fil `dispo:dm:<a>:<b>`, titre neutre) — docs/tagesbericht/B4-APP-PATCH.md ; aucune table de Termin ici.
--  ⑥ RPC (authenticated, jamais anon) :
--    · tagesbericht_dialog_lesen(profil, von, bis)                          soi, ou leitung ; ≤ 62 jours
--    · tagesbericht_rueckmeldung_schreiben(profil, datum, thema, text, zitat_feld, art, client_id, erledigt)
--    · tagesbericht_rueckmeldung_korrigieren(id, text)                     l'auteur, 15 minutes
--    · tagesbericht_rueckmeldung_zuruecknehmen(id)                         l'auteur
--    · tagesbericht_faden_gelesen(profil, datum)                           le lecteur (l'Admin : rien)
--    · tagesbericht_gf_punkt_setzen(datum, thema, dringend, text, client_id)  soi
--    · tagesbericht_gf_punkt_zurueckziehen(id)                             soi
--    · tagesbericht_gf_punkt_erledigen(id, ohne_antwort)                   la GF
--    · tagesbericht_gf_punkte_offen()                                      leitung (GF et Admin lisent)
--    · tagesbericht_weitergabe_anbieten(thema, datum, an, notiz, client_id)   soi
--    · tagesbericht_weitergabe_entscheiden(id, ja)                         le collègue
--    · tagesbericht_weitergabe_zurueckziehen(id)                           le donneur, tant qu'offerte
--    Rejeu : un `client_id` déjà écrit par le même auteur rend la ligne telle quelle (réseau coupé).
--    Erreurs : 42501 (droit, clé), 22023 (saisie, message allemand), jamais 40001 (rien ne s'écrase : un
--    message s'ajoute, une correction vise une ligne de l'auteur seul).
--
-- PAIE : aucun lien. Aucune table ni fonction de Lohn, d'Urlaub, d'Abwesenheit, de Zeitbefund ou du
-- Stundenzettel n'est lue ni écrite. L'« absent » des cloches se lit dans tagesbericht_tage (la personne l'a
-- écrit elle-même), jamais dans un module d'absence.
-- D (fonctions vivantes) : ce lot n'a pas besoin du porteur d'une fonction (tagesbericht_traeger_am) : la
-- Weitergabe vise une personne nommée par le donneur, la cloche GF vise la GF. Rien n'appelle le stub D.
--
-- ROLLBACK : la clé à "aus" (UPDATE ||) éteint tout (42501 ; themen_am revient à la Stufe A). Complet (jamais
-- joué d'office) : supabase/rollback/20261125220000_tagesbericht_dialog_inverse.sql (les fonctions neuves
-- tombent, themen_am reprend le corps de 20261124210000 à l'octet ; les tables restent : on ne supprime pas).
-- Fiche : docs/schalter/tagesbericht-dialog.md
-- Banc : src/modules/tagesbericht/__tests__/dialog-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create table if not exists public.tagesbericht_rueckmeldungen (
  id                uuid primary key default gen_random_uuid(),
  profil_id         uuid not null references public.profiles (id),
  datum             date not null,
  thema_id          uuid references public.tagesbericht_themen (id),
  von               uuid not null references public.profiles (id),
  art               text not null check (art in ('rueckmeldung', 'antwort', 'stellungnahme', 'anliegen')),
  text              text not null check (length(btrim(text)) between 1 and 2000),
  zitat_feld        text check (zitat_feld is null or zitat_feld in ('erledigt', 'geplant', 'zielbezug')),
  client_id         text not null check (client_id ~ '^[A-Za-z0-9_:.-]{8,80}$'),
  erstellt_am       timestamptz not null default now(),
  geaendert_am      timestamptz not null default now(),
  korrekturen       jsonb not null default '[]'::jsonb,
  zurueckgezogen_am timestamptz,
  unique (von, client_id)
);
create index if not exists tagesbericht_rueckmeldungen_faden_idx on public.tagesbericht_rueckmeldungen (profil_id, datum);

create table if not exists public.tagesbericht_faden_gelesen (
  leser       uuid not null references public.profiles (id),
  profil_id   uuid not null references public.profiles (id),
  datum       date not null,
  gelesen_am  timestamptz not null default now(),
  primary key (leser, profil_id, datum)
);

create table if not exists public.tagesbericht_gf_punkte (
  id                uuid primary key default gen_random_uuid(),
  profil_id         uuid not null references public.profiles (id),
  datum             date not null,
  thema_id          uuid references public.tagesbericht_themen (id),
  dringend          boolean not null default false,
  client_id         text not null check (client_id ~ '^[A-Za-z0-9_:.-]{8,80}$'),
  gesetzt_am        timestamptz not null default now(),
  erledigt_am       timestamptz,
  erledigt_von      uuid references public.profiles (id),
  ohne_antwort      boolean not null default false,
  zurueckgezogen_am timestamptz,
  check (erledigt_am is null or zurueckgezogen_am is null),
  check ((erledigt_am is null) = (erledigt_von is null)),
  unique (profil_id, client_id)
);
create unique index if not exists tagesbericht_gf_punkte_offen_uidx
  on public.tagesbericht_gf_punkte (profil_id, datum, coalesce(thema_id, '00000000-0000-0000-0000-000000000000'::uuid))
  where erledigt_am is null and zurueckgezogen_am is null;

create table if not exists public.tagesbericht_weitergaben (
  id             uuid primary key default gen_random_uuid(),
  thema_id       uuid not null references public.tagesbericht_themen (id),
  datum          date not null,
  von            uuid not null references public.profiles (id),
  an             uuid not null references public.profiles (id),
  notiz          text check (notiz is null or length(btrim(notiz)) between 1 and 280),
  status         text not null default 'angeboten' check (status in ('angeboten', 'angenommen', 'abgelehnt', 'zurueckgezogen')),
  client_id      text not null check (client_id ~ '^[A-Za-z0-9_:.-]{8,80}$'),
  erstellt_am    timestamptz not null default now(),
  entschieden_am timestamptz,
  check (von <> an),
  unique (von, client_id)
);
create unique index if not exists tagesbericht_weitergaben_aktiv_uidx
  on public.tagesbericht_weitergaben (thema_id, datum, von) where status in ('angeboten', 'angenommen');
create index if not exists tagesbericht_weitergaben_an_idx on public.tagesbericht_weitergaben (an, datum);

comment on table public.tagesbericht_rueckmeldungen is
  'Tagesbericht B (Dialog) : Faden eines Tages oder einer Aufgabe im Bericht von profil_id (Rückmeldung der GF, Antwort, Stellungnahme, Anliegen). Nur über RPC. Nie löschen: zurückziehen.';
comment on table public.tagesbericht_faden_gelesen is
  'Tagesbericht B (Dialog) : wer den Faden eines Tages gelesen hat. Nur über RPC.';
comment on table public.tagesbericht_gf_punkte is
  'Tagesbericht B (Dialog) : « Braucht GF » einer Person auf ihrem Tag oder einer Aufgabe. Nur über RPC. Nie löschen: erledigt oder zurückgezogen.';
comment on table public.tagesbericht_weitergaben is
  'Tagesbericht B (Dialog) : eine Aufgabe für einen Tag an eine Kollegin / einen Kollegen, angenommen oder abgelehnt. Kein Text, kein Status des Gebers. Nur über RPC.';

do $do$
declare
  t text;
begin
  foreach t in array array['tagesbericht_rueckmeldungen', 'tagesbericht_faden_gelesen', 'tagesbericht_gf_punkte',
    'tagesbericht_weitergaben'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end
$do$;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('tagesbericht_rueckmeldungen', 'betrieb', 'Tagesbericht B (25.11.2026) : Rückmeldungen und Antworten im Tagesbericht.', null, 0),
  ('tagesbericht_faden_gelesen', 'betrieb', 'Tagesbericht B : Lesestand der Fäden.', null, 0),
  ('tagesbericht_gf_punkte', 'betrieb', 'Tagesbericht B : « Braucht GF ».', null, 0),
  ('tagesbericht_weitergaben', 'betrieb', 'Tagesbericht B : Weitergabe einer Aufgabe für einen Tag.', null, 0)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ② ---------------------------------------------------------------------------
create or replace function public.tagesbericht_dialog_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'tagesbericht:dialog' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.tagesbericht_dialog_an() is
  'Tagesbericht B : read_from["tagesbericht:dialog"] = "an" (zusätzlich zu tagesbericht:modul). Absent = AUS.';
revoke all on function public.tagesbericht_dialog_an() from public, anon, authenticated;
grant execute on function public.tagesbericht_dialog_an() to service_role;

-- ④ qui : la porte de la Stufe A, puis la clé propre.
create or replace function public.tagesbericht_dialog_konto()
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v text := public.tagesbericht_konto();
begin
  if not public.tagesbericht_dialog_an() then
    raise exception 'Rückmeldungen im Tagesbericht sind ausgeschaltet' using errcode = '42501';
  end if;
  return v;
end;
$$;
revoke all on function public.tagesbericht_dialog_konto() from public, anon, authenticated;
grant execute on function public.tagesbericht_dialog_konto() to service_role;

-- La GF : profil actif, sonder.vollzugriff, et PAS Administrator (l'Admin lit, n'écrit pas, ne sonne pas).
create or replace function public.tagesbericht_dialog_gf(p_uid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select coalesce(p.aktiv, true)
                          and coalesce(public.hat_recht_fuer(p.id, 'sonder.vollzugriff'), false)
                          and not ('administrator' = any (coalesce(public.rollen_von(p.id), '{}'::text[])))
                     from public.profiles p where p.id = p_uid), false);
$$;
revoke all on function public.tagesbericht_dialog_gf(uuid) from public, anon, authenticated;
grant execute on function public.tagesbericht_dialog_gf(uuid) to service_role;

-- Le prénom montré (jamais l'adresse entière).
create or replace function public.tagesbericht_dialog_vorname(p_uid uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select coalesce(nullif(split_part(btrim(coalesce(p.name, '')), ' ', 1), ''),
                                   nullif(initcap(split_part(split_part(coalesce(p.email, ''), '@', 1), '.', 1)), ''))
                     from public.profiles p where p.id = p_uid), 'Jemand');
$$;
revoke all on function public.tagesbericht_dialog_vorname(uuid) from public, anon, authenticated;
grant execute on function public.tagesbericht_dialog_vorname(uuid) to service_role;

-- Absent aujourd'hui (Berlin) selon SON Tagesbericht : jamais rendu, sert seulement à taire le push.
create or replace function public.tagesbericht_dialog_abwesend(p_uid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.tagesbericht_tage g
                  where g.profil_id = p_uid and g.datum = public.tagesbericht_heute() and g.archiviert_am is null
                    and g.status in ('urlaub', 'krank', 'frei'));
$$;
revoke all on function public.tagesbericht_dialog_abwesend(uuid) from public, anon, authenticated;
grant execute on function public.tagesbericht_dialog_abwesend(uuid) to service_role;

-- La tâche appartient-elle au rapport de la personne ce jour-là (tâche permise, ou entrée déjà écrite) ?
create or replace function public.tagesbericht_dialog_thema_im_bericht(p_profil uuid, p_datum date, p_thema uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.tagesbericht_themen_am(p_profil, p_datum) a where a.thema_id = p_thema)
      or exists (select 1 from public.tagesbericht_eintraege e
                   join public.tagesbericht_tage g on g.id = e.tag_id
                  where g.profil_id = p_profil and g.datum = p_datum and g.archiviert_am is null and e.thema_id = p_thema);
$$;
revoke all on function public.tagesbericht_dialog_thema_im_bericht(uuid, date, uuid) from public, anon, authenticated;
grant execute on function public.tagesbericht_dialog_thema_im_bericht(uuid, date, uuid) to service_role;

-- ⑤ Une cloche (RPC existante notification_upsert). Jamais pour soi. Sans push : demandé (p_still), absent
-- du jour, ou la même cloche est encore non lue (mise à jour silencieuse). p_text : un compte (« 2 Nachrichten »),
-- jamais un texte du rapport — il change avec le fait, la cloche repart non lue (avec push si elle était lue).
create or replace function public.tagesbericht_dialog_glocke(p_an uuid, p_typ text, p_prio text, p_titel text,
  p_text text, p_ziel jsonb, p_quelle text, p_still boolean)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_still boolean;
begin
  -- jamais une cloche neuve pour sa propre action ; la GF qui clôt un point met SA cloche du jour à jour (sans push)
  if p_an is null or (p_an = auth.uid() and not coalesce(p_still, false)) then return; end if;
  if to_regprocedure('public.notification_upsert(uuid, text, public.notification_prioritaet, text, text, jsonb, text, uuid, boolean)') is null then
    return;
  end if;
  v_still := coalesce(p_still, false) or public.tagesbericht_dialog_abwesend(p_an)
    or exists (select 1 from public.notifications n
                where n.empfaenger_id = p_an and n.quelle_id = p_quelle
                  and n.gelesen_am is null and n.zurueckgezogen_am is null);
  perform public.notification_upsert(p_an, p_typ, p_prio::public.notification_prioritaet, left(p_titel, 160),
    left(coalesce(p_text, 'Im Tagesbericht öffnen.'), 200), p_ziel, p_quelle, auth.uid(), v_still);
end;
$$;
revoke all on function public.tagesbericht_dialog_glocke(uuid, text, text, text, text, jsonb, text, boolean) from public, anon, authenticated;
grant execute on function public.tagesbericht_dialog_glocke(uuid, text, text, text, text, jsonb, text, boolean) to service_role;

-- Le texte d'une cloche de fil : un COMPTE, jamais un contenu. p_gf : les messages de la GF (pour la personne),
-- sinon ceux de la personne (pour la GF).
create or replace function public.tagesbericht_dialog_zahl_text(p_profil uuid, p_datum date, p_gf boolean)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select n || case when p_gf then case when n = 1 then ' Nachricht der Geschäftsführung' else ' Nachrichten der Geschäftsführung' end
                   else case when n = 1 then ' Antwort' else ' Antworten' end end || ' — im Tagesbericht öffnen.'
    from (select count(*)::int n from public.tagesbericht_rueckmeldungen r
           where r.profil_id = p_profil and r.datum = p_datum and r.zurueckgezogen_am is null
             and (case when p_gf then r.art = 'rueckmeldung' else r.art in ('antwort', 'stellungnahme') end)) x;
$$;
revoke all on function public.tagesbericht_dialog_zahl_text(uuid, date, boolean) from public, anon, authenticated;
grant execute on function public.tagesbericht_dialog_zahl_text(uuid, date, boolean) to service_role;

-- Retirer des cloches (quelle_id LIKE p_muster) : le fait est réglé.
create or replace function public.tagesbericht_dialog_glocke_weg(p_muster text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if to_regclass('public.notifications') is null then return; end if;
  perform set_config('josan.intern', 'on', true);
  update public.notifications n set zurueckgezogen_am = now()
   where n.quelle_id like p_muster and n.zurueckgezogen_am is null;
  perform set_config('josan.intern', '', true);
end;
$$;
revoke all on function public.tagesbericht_dialog_glocke_weg(text) from public, anon, authenticated;
grant execute on function public.tagesbericht_dialog_glocke_weg(text) to service_role;

-- La cloche « Braucht GF » de chaque GF : n points ouverts (une cloche par jour ; la première du jour sonne,
-- la suite se met à jour sans push ; plus rien d'ouvert : retirée). p_neu = un point vient d'être posé.
create or replace function public.tagesbericht_dialog_gf_nachfuehren(p_neu boolean)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_n int;
  v_heute date := public.tagesbericht_heute();
  v_q text;
  g record;
begin
  select count(*)::int into v_n from public.tagesbericht_gf_punkte x
   where x.erledigt_am is null and x.zurueckgezogen_am is null;
  for g in select p.id from public.profiles p
            where coalesce(p.aktiv, true) and p.role = 'disposition' and public.tagesbericht_dialog_gf(p.id) loop
    v_q := 'tb:gf:' || v_heute::text || ':konto:' || g.id::text;
    -- les cloches des jours passés : remplacées par celle d'aujourd'hui ; plus rien d'ouvert : toutes retirées
    if to_regclass('public.notifications') is not null then
      perform set_config('josan.intern', 'on', true);
      update public.notifications n set zurueckgezogen_am = now()
       where n.empfaenger_id = g.id and n.quelle_id like 'tb:gf:%' and n.zurueckgezogen_am is null
         and (v_n = 0 or n.quelle_id <> v_q);
      perform set_config('josan.intern', '', true);
    end if;
    if v_n = 0 then continue; end if;
    if not p_neu and to_regclass('public.notifications') is not null
       and not exists (select 1 from public.notifications n where n.empfaenger_id = g.id and n.quelle_id = v_q) then
      continue;   -- pas de cloche du jour à tenir à jour : un point clos ne crée pas de cloche
    end if;
    perform public.tagesbericht_dialog_glocke(g.id, 'tagesbericht_braucht_gf', 'wichtig',
      'Tagesbericht: ' || v_n || case when v_n = 1 then ' Punkt' else ' Punkte' end || ' für die GF',
      'Im Tagesbericht öffnen.', jsonb_build_object('view', 'tagesberichte_team', 'offen', true), v_q,
      to_regclass('public.notifications') is not null
        and exists (select 1 from public.notifications n where n.empfaenger_id = g.id and n.quelle_id = v_q));
  end loop;
end;
$$;
revoke all on function public.tagesbericht_dialog_gf_nachfuehren(boolean) from public, anon, authenticated;
grant execute on function public.tagesbericht_dialog_gf_nachfuehren(boolean) to service_role;

-- (remarque k97p n° 3) Les cloches réglées par le temps, retirées chez le lecteur quand il ouvre le dialogue ou la liste :
-- une offre de Weitergabe « verfallen » (non décidée, jour passé) ou déjà décidée / retirée ; la cloche « Braucht GF »
-- d'un jour passé (celle d'aujourd'hui seule reste). Rien d'autre n'est touché.
create or replace function public.tagesbericht_dialog_glocken_aufraeumen(p_uid uuid)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_heute date := public.tagesbericht_heute();
begin
  if p_uid is null or to_regclass('public.notifications') is null then return; end if;
  perform set_config('josan.intern', 'on', true);
  update public.notifications n set zurueckgezogen_am = now()
   where n.empfaenger_id = p_uid and n.zurueckgezogen_am is null
     and ((n.quelle_id like 'tb:wg:%' and exists (
             select 1 from public.tagesbericht_weitergaben w
              where n.quelle_id = 'tb:wg:' || w.id::text || ':konto:' || p_uid::text
                and (w.status <> 'angeboten' or w.datum < v_heute)))
          or (n.quelle_id like 'tb:gf:%' and n.quelle_id <> 'tb:gf:' || v_heute::text || ':konto:' || p_uid::text));
  perform set_config('josan.intern', '', true);
end;
$$;
revoke all on function public.tagesbericht_dialog_glocken_aufraeumen(uuid) from public, anon, authenticated;
grant execute on function public.tagesbericht_dialog_glocken_aufraeumen(uuid) to service_role;

-- Un message tel que l'écran le lit (un texte retiré n'est plus rendu).
create or replace function public.tagesbericht_rueckmeldung_json(p_id uuid, p_ich uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('id', r.id, 'datum', r.datum, 'thema_id', r.thema_id, 'art', r.art,
           'von_name', case when r.art = 'rueckmeldung' then 'Geschäftsführung' else public.tagesbericht_dialog_vorname(r.von) end,
           'eigen', r.von = p_ich,
           'text', case when r.zurueckgezogen_am is null and not (r.korrekturen @> '[{"art":"geschwaerzt"}]'::jsonb) then r.text end,
           'zitat_feld', r.zitat_feld, 'erstellt_am', r.erstellt_am,
           'korrigiert', r.korrekturen @> '[{"art":"geaendert"}]'::jsonb,
           'zurueckgezogen', r.zurueckgezogen_am is not null,
           'geschwaerzt', r.korrekturen @> '[{"art":"geschwaerzt"}]'::jsonb,
           'korrigierbar_bis', r.erstellt_am + interval '15 minutes',
           -- décision TB.2 : la version du message = 1 + nombre de korrekturen (celle qu'attend le Schwärzen d'A+3)
           'version', 1 + jsonb_array_length(r.korrekturen))
    from public.tagesbericht_rueckmeldungen r where r.id = p_id;
$$;
revoke all on function public.tagesbericht_rueckmeldung_json(uuid, uuid) from public, anon, authenticated;
grant execute on function public.tagesbericht_rueckmeldung_json(uuid, uuid) to service_role;

-- ③ ---------------------------------------------------------------------------
-- La requête de 20261124210000 (première branche, inchangée), + la branche Weitergabe SOUS LA CLÉ.
-- Clé AUS : la seconde branche ne rend rien, la fonction rend exactement les lignes de la Stufe A (banc).
create or replace function public.tagesbericht_themen_am(p_profil uuid, p_datum date)
returns table (thema_id uuid, funktion_id text, art text)
language sql
stable
security definer
set search_path = ''
as $$
  select distinct on (x.id) x.id, x.funktion_id, x.art from (
  select t.id, t.funktion_id, z.art
    from public.tagesbericht_zuordnungen z
    join public.tagesbericht_funktionen f on f.id = z.funktion_id and f.archiviert_am is null
    join public.tagesbericht_themen t on t.funktion_id = z.funktion_id and t.archiviert_am is null
   where z.profil_id = p_profil and z.archiviert_am is null
     and z.gueltig_ab <= p_datum and (z.gueltig_bis is null or z.gueltig_bis >= p_datum)
     and t.gueltig_ab <= p_datum and (t.gueltig_bis is null or t.gueltig_bis >= p_datum)
  union all
  -- B (tagesbericht:dialog) : une tâche ACCEPTÉE d'un collègue pour ce jour-là
  select t.id, t.funktion_id, 'weitergabe'::text
    from public.tagesbericht_weitergaben w
    join public.tagesbericht_themen t on t.id = w.thema_id and t.archiviert_am is null
    join public.tagesbericht_funktionen f on f.id = t.funktion_id and f.archiviert_am is null
   where public.tagesbericht_dialog_an()
     and w.an = p_profil and w.datum = p_datum and w.status = 'angenommen'
     and t.gueltig_ab <= p_datum and (t.gueltig_bis is null or t.gueltig_bis >= p_datum)
  ) x
   order by x.id, case x.art when 'haupt' then 0 when 'vertretung' then 1 else 2 end;
$$;
revoke execute on function public.tagesbericht_themen_am(uuid, date) from public, anon, authenticated;
grant execute on function public.tagesbericht_themen_am(uuid, date) to service_role;

-- ⑥ ---------------------------------------------------------------------------
-- Lire le dialogue d'un rapport sur une période (≤ 62 jours) : le sien, ou leitung (GF ou Admin).
create or replace function public.tagesbericht_dialog_lesen(p_profil uuid, p_von date, p_bis date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_dialog_konto();
  ich uuid := auth.uid();
  v_wer uuid := coalesce(p_profil, auth.uid());
  v_heute date := public.tagesbericht_heute();
  v_rolle text;
begin
  if v_wer <> ich and v_konto <> 'leitung' then
    raise exception 'Keine Berechtigung — nur den eigenen Tagesbericht' using errcode = '42501';
  end if;
  if p_von is null or p_bis is null or p_bis < p_von or p_bis - p_von > 62 then
    raise exception 'Zeitraum ungültig (höchstens 62 Tage)' using errcode = '22023';
  end if;
  v_rolle := case when v_wer = ich then 'selbst' when public.tagesbericht_dialog_gf(ich) then 'leitung' else 'admin' end;
  return jsonb_build_object(
    'profil_id', v_wer,
    'rolle', v_rolle,
    'darf_schreiben', v_rolle <> 'admin',
    'heute', v_heute,
    'nachrichten', coalesce((select jsonb_agg(public.tagesbericht_rueckmeldung_json(r.id, ich) order by r.erstellt_am, r.id)
                               from public.tagesbericht_rueckmeldungen r
                              where r.profil_id = v_wer and r.datum between p_von and p_bis), '[]'::jsonb),
    -- le lecteur : ce qu'il a lu ; l'autre côté : la personne (pour la GF), la GF (pour la personne)
    'gelesen', coalesce((select jsonb_object_agg(g.datum::text, g.gelesen_am)
                           from public.tagesbericht_faden_gelesen g
                          where g.leser = ich and g.profil_id = v_wer and g.datum between p_von and p_bis), '{}'::jsonb),
    'gegenseite_gelesen', coalesce((select jsonb_object_agg(x.datum::text, x.am) from (
                             select g.datum, max(g.gelesen_am) am from public.tagesbericht_faden_gelesen g
                              where g.profil_id = v_wer and g.datum between p_von and p_bis
                                and case when v_rolle = 'selbst' then g.leser <> v_wer else g.leser = v_wer end
                              group by g.datum) x), '{}'::jsonb),
    'punkte', coalesce((select jsonb_agg(jsonb_build_object('id', k.id, 'datum', k.datum, 'thema_id', k.thema_id,
                           'dringend', k.dringend, 'gesetzt_am', k.gesetzt_am,
                           'status', case when k.zurueckgezogen_am is not null then 'zurueckgezogen'
                                          when k.erledigt_am is not null then 'erledigt' else 'offen' end,
                           'erledigt_am', k.erledigt_am, 'ohne_antwort', k.ohne_antwort) order by k.gesetzt_am, k.id)
                          from public.tagesbericht_gf_punkte k
                         where k.profil_id = v_wer and k.datum between p_von and p_bis), '[]'::jsonb),
    'weitergaben', jsonb_build_object(
      'gegeben', coalesce((select jsonb_agg(jsonb_build_object('id', w.id, 'thema_id', w.thema_id, 'titel', t.titel,
                             'datum', w.datum, 'an', w.an, 'an_name', public.tagesbericht_dialog_vorname(w.an),
                             'notiz', w.notiz, 'status', w.status,
                             'verfallen', w.status = 'angeboten' and w.datum < v_heute) order by w.datum, w.erstellt_am)
                            from public.tagesbericht_weitergaben w join public.tagesbericht_themen t on t.id = w.thema_id
                           where w.von = v_wer and w.datum between p_von and p_bis), '[]'::jsonb),
      -- reçues : le titre de la tâche, sa fonction, la date, le prénom du donneur, la note — JAMAIS son texte ni son statut
      'erhalten', coalesce((select jsonb_agg(jsonb_build_object('id', w.id, 'thema_id', w.thema_id, 'titel', t.titel,
                              'position', t.position, 'funktion_id', t.funktion_id, 'funktion_name', f.name,
                              'datum', w.datum, 'von_name', public.tagesbericht_dialog_vorname(w.von),
                              'notiz', w.notiz, 'status', w.status,
                              'verfallen', w.status = 'angeboten' and w.datum < v_heute) order by w.datum, w.erstellt_am)
                             from public.tagesbericht_weitergaben w
                             join public.tagesbericht_themen t on t.id = w.thema_id
                             join public.tagesbericht_funktionen f on f.id = t.funktion_id
                            where w.an = v_wer and w.status <> 'zurueckgezogen' and w.datum between p_von and p_bis), '[]'::jsonb))
  );
end;
$$;
revoke execute on function public.tagesbericht_dialog_lesen(uuid, date, date) from public, anon;
grant execute on function public.tagesbericht_dialog_lesen(uuid, date, date) to authenticated, service_role;

-- Écrire dans un fil. La GF (leitung non Admin) dans le rapport d'un autre : 'rueckmeldung' (p_erledigt : les
-- points ouverts du même fil sont clos). La personne dans SON rapport : 'antwort' ou 'stellungnahme'.
create or replace function public.tagesbericht_rueckmeldung_schreiben(p_profil uuid, p_datum date, p_thema uuid,
  p_text text, p_zitat_feld text, p_art text, p_client_id text, p_erledigt boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_dialog_konto();
  ich uuid := auth.uid();
  v_wer uuid := coalesce(p_profil, auth.uid());
  v_heute date := public.tagesbericht_heute();
  v_art text;
  v_text text;
  v_id uuid;
  v_n int;
  g record;
begin
  if v_wer <> ich then
    if v_konto <> 'leitung' then
      raise exception 'Keine Berechtigung — nur im eigenen Tagesbericht' using errcode = '42501';
    end if;
    if not public.tagesbericht_dialog_gf(ich) then
      raise exception 'Keine Berechtigung — die Administration liest Rückmeldungen nur' using errcode = '42501';
    end if;
    -- (k97p n° 5) seulement dans le rapport d'un compte bureau ACTIF (jamais un Mitarbeiter, un inactif, un inconnu)
    if not exists (select 1 from public.profiles p where p.id = v_wer and p.role = 'disposition' and coalesce(p.aktiv, true)) then
      raise exception 'Rückmeldung nur im Bericht eines aktiven Büro-Kontos' using errcode = '22023';
    end if;
    v_art := 'rueckmeldung';
  else
    v_art := coalesce(nullif(btrim(coalesce(p_art, '')), ''), 'antwort');
    if v_art not in ('antwort', 'stellungnahme') then
      raise exception 'Art ungültig (Antwort oder Stellungnahme)' using errcode = '22023';
    end if;
  end if;
  if p_client_id is null or p_client_id !~ '^[A-Za-z0-9_:.-]{8,80}$' or p_client_id like 'punkt:%' then
    raise exception 'Kennung ungültig' using errcode = '22023';   -- k97p n° 6 : « punkt: » est réservé au serveur (Anliegen)
  end if;
  -- rejeu : la même kennung du même auteur → la ligne telle quelle
  select r.id into v_id from public.tagesbericht_rueckmeldungen r where r.von = ich and r.client_id = p_client_id;
  if v_id is not null then return public.tagesbericht_rueckmeldung_json(v_id, ich); end if;

  if p_datum is null or p_datum < date '2026-01-01'
     or p_datum > v_heute + (case when v_art = 'rueckmeldung' then 0 else 14 end) then
    if v_art = 'rueckmeldung' then   -- k97p n° 5 : le message dit la borne de CET auteur
      raise exception 'Rückmeldung nur zu einem vergangenen oder heutigen Tag' using errcode = '22023';
    end if;
    raise exception 'Antwort höchstens 14 Tage im Voraus' using errcode = '22023';
  end if;
  v_text := btrim(coalesce(p_text, ''));
  if length(v_text) = 0 or length(v_text) > 2000 then
    raise exception 'Text: 1 bis 2000 Zeichen' using errcode = '22023';
  end if;
  if p_zitat_feld is not null and p_zitat_feld not in ('erledigt', 'geplant', 'zielbezug') then
    raise exception 'Bezug ungültig (Erledigt, Geplant oder Zielbezug)' using errcode = '22023';
  end if;
  if p_thema is not null and not public.tagesbericht_dialog_thema_im_bericht(v_wer, p_datum, p_thema) then
    raise exception 'Diese Aufgabe gehört an diesem Tag nicht zum Bericht' using errcode = '22023';
  end if;
  begin
    insert into public.tagesbericht_rueckmeldungen (profil_id, datum, thema_id, von, art, text, zitat_feld, client_id)
    values (v_wer, p_datum, p_thema, ich, v_art, v_text, p_zitat_feld, p_client_id)
    returning id into v_id;
  exception when unique_violation then
    select r.id into v_id from public.tagesbericht_rueckmeldungen r where r.von = ich and r.client_id = p_client_id;
    return public.tagesbericht_rueckmeldung_json(v_id, ich);
  end;

  if v_art = 'rueckmeldung' then
    perform public.tagesbericht_dialog_glocke(v_wer, 'tagesbericht_rueckmeldung', 'wichtig',
      'Rückmeldung der Geschäftsführung · ' || to_char(p_datum, 'DD.MM.'),
      public.tagesbericht_dialog_zahl_text(v_wer, p_datum, true),
      jsonb_build_object('view', 'tagesbericht', 'datum', p_datum, 'thema', p_thema),
      'tb:rm:' || v_wer::text || ':' || p_datum::text || ':konto:' || v_wer::text, false);
    if coalesce(p_erledigt, false) then
      update public.tagesbericht_gf_punkte k set erledigt_am = now(), erledigt_von = ich
       where k.profil_id = v_wer and k.datum = p_datum and k.thema_id is not distinct from p_thema
         and k.erledigt_am is null and k.zurueckgezogen_am is null;
      get diagnostics v_n = row_count;
      if v_n > 0 then
        perform public.tagesbericht_dialog_glocke_weg('tb:gfd:' || k.id::text || ':konto:%')
           from public.tagesbericht_gf_punkte k
          where k.profil_id = v_wer and k.datum = p_datum and k.thema_id is not distinct from p_thema and k.erledigt_von = ich;
        perform public.tagesbericht_dialog_gf_nachfuehren(false);
      end if;
    end if;
  else
    -- la réponse sonne chez la GF qui a écrit dans le fil de ce jour (jamais l'Admin, jamais un Teamleiter)
    for g in select distinct r.von from public.tagesbericht_rueckmeldungen r
              where r.profil_id = v_wer and r.datum = p_datum and r.art = 'rueckmeldung' and r.zurueckgezogen_am is null loop
      if public.tagesbericht_dialog_gf(g.von) then
        perform public.tagesbericht_dialog_glocke(g.von, 'tagesbericht_antwort', 'info',
          'Antwort von ' || public.tagesbericht_dialog_vorname(ich) || ' · ' || to_char(p_datum, 'DD.MM.'),
          public.tagesbericht_dialog_zahl_text(v_wer, p_datum, false),
          jsonb_build_object('view', 'tagesberichte_team', 'profil', v_wer, 'datum', p_datum),
          'tb:aw:' || v_wer::text || ':' || p_datum::text || ':konto:' || g.von::text, false);
      end if;
    end loop;
  end if;
  return public.tagesbericht_rueckmeldung_json(v_id, ich);
end;
$$;
revoke execute on function public.tagesbericht_rueckmeldung_schreiben(uuid, date, uuid, text, text, text, text, boolean) from public, anon;
grant execute on function public.tagesbericht_rueckmeldung_schreiben(uuid, date, uuid, text, text, text, text, boolean) to authenticated, service_role;

-- Corriger SON message dans les 15 minutes (korrekturen : seulement « geändert », jamais l'ancien texte). Pas de cloche.
create or replace function public.tagesbericht_rueckmeldung_korrigieren(p_id uuid, p_text text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_dialog_konto();
  ich uuid := auth.uid();
  r public.tagesbericht_rueckmeldungen;
  v_text text := btrim(coalesce(p_text, ''));
begin
  select * into r from public.tagesbericht_rueckmeldungen x where x.id = p_id for update;
  if not found then raise exception 'Nachricht unbekannt' using errcode = '22023'; end if;
  if r.von <> ich then
    raise exception 'Keine Berechtigung — nur wer sie geschrieben hat' using errcode = '42501';
  end if;
  if r.zurueckgezogen_am is not null then
    raise exception 'Schon zurückgenommen' using errcode = '22023';
  end if;
  if r.korrekturen @> '[{"art":"geschwaerzt"}]'::jsonb then
    raise exception 'Geschwärzt — nicht mehr korrigierbar' using errcode = '22023';
  end if;
  if length(v_text) = 0 or length(v_text) > 2000 then
    raise exception 'Text: 1 bis 2000 Zeichen' using errcode = '22023';
  end if;
  if v_text = r.text then return public.tagesbericht_rueckmeldung_json(r.id, ich); end if;
  if now() > r.erstellt_am + interval '15 minutes' then
    raise exception 'Nur in den ersten 15 Minuten korrigierbar — danach zurücknehmen' using errcode = '22023';
  end if;
  update public.tagesbericht_rueckmeldungen x
     set text = v_text, geaendert_am = now(),
         korrekturen = x.korrekturen || jsonb_build_array(jsonb_build_object('am', now(), 'art', 'geaendert'))
   where x.id = r.id;
  return public.tagesbericht_rueckmeldung_json(r.id, ich);
end;
$$;
revoke execute on function public.tagesbericht_rueckmeldung_korrigieren(uuid, text) from public, anon;
grant execute on function public.tagesbericht_rueckmeldung_korrigieren(uuid, text) to authenticated, service_role;

-- Retirer SON message (la bulle reste « zurückgenommen » ; A+3 : le texte est remplacé en base par la marque
-- « — zurückgenommen — », rien ne reste en clair, même pour service_role ; la ligne reste ; jamais de DELETE).
create or replace function public.tagesbericht_rueckmeldung_zuruecknehmen(p_id uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_dialog_konto();
  ich uuid := auth.uid();
  r public.tagesbericht_rueckmeldungen;
begin
  select * into r from public.tagesbericht_rueckmeldungen x where x.id = p_id for update;
  if not found then raise exception 'Nachricht unbekannt' using errcode = '22023'; end if;
  if r.von <> ich then
    raise exception 'Keine Berechtigung — nur wer sie geschrieben hat' using errcode = '42501';
  end if;
  if r.zurueckgezogen_am is null then
    update public.tagesbericht_rueckmeldungen x set zurueckgezogen_am = now(), text = '— zurückgenommen —', geaendert_am = now()
     where x.id = r.id;
    -- plus aucun message actif du même côté ce jour-là : la cloche part
    if r.art = 'rueckmeldung' and not exists (select 1 from public.tagesbericht_rueckmeldungen x
        where x.profil_id = r.profil_id and x.datum = r.datum and x.art = 'rueckmeldung' and x.zurueckgezogen_am is null) then
      perform public.tagesbericht_dialog_glocke_weg('tb:rm:' || r.profil_id::text || ':' || r.datum::text || ':konto:%');
    elsif r.art in ('antwort', 'stellungnahme') and not exists (select 1 from public.tagesbericht_rueckmeldungen x
        where x.profil_id = r.profil_id and x.datum = r.datum and x.art in ('antwort', 'stellungnahme') and x.zurueckgezogen_am is null) then
      perform public.tagesbericht_dialog_glocke_weg('tb:aw:' || r.profil_id::text || ':' || r.datum::text || ':konto:%');
    end if;
  end if;
  return public.tagesbericht_rueckmeldung_json(r.id, ich);
end;
$$;
revoke execute on function public.tagesbericht_rueckmeldung_zuruecknehmen(uuid) from public, anon;
grant execute on function public.tagesbericht_rueckmeldung_zuruecknehmen(uuid) to authenticated, service_role;

-- Le fil d'un jour est lu : la ligne de lecture et les cloches du fil chez le lecteur. L'Admin qui lit le
-- rapport d'un autre : rien n'est écrit.
create or replace function public.tagesbericht_faden_gelesen(p_profil uuid, p_datum date)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_dialog_konto();
  ich uuid := auth.uid();
  v_wer uuid := coalesce(p_profil, auth.uid());
  v_q text;
begin
  if v_wer <> ich and v_konto <> 'leitung' then
    raise exception 'Keine Berechtigung — nur den eigenen Tagesbericht' using errcode = '42501';
  end if;
  if p_datum is null or p_datum < date '2026-01-01' or p_datum > public.tagesbericht_heute() + 14 then
    raise exception 'Datum ungültig' using errcode = '22023';
  end if;
  if v_wer <> ich and not public.tagesbericht_dialog_gf(ich) then
    return jsonb_build_object('gemerkt', false);
  end if;
  insert into public.tagesbericht_faden_gelesen as g (leser, profil_id, datum, gelesen_am)
  values (ich, v_wer, p_datum, now())
  on conflict (leser, profil_id, datum) do update set gelesen_am = excluded.gelesen_am;
  v_q := case when v_wer = ich then 'tb:rm:' else 'tb:aw:' end || v_wer::text || ':' || p_datum::text || ':konto:' || ich::text;
  if to_regclass('public.notifications') is not null then
    update public.notifications n set gelesen_am = now()
     where n.empfaenger_id = ich and n.quelle_id = v_q and n.gelesen_am is null;
  end if;
  perform public.tagesbericht_dialog_glocken_aufraeumen(ich);   -- k97p n° 3 : offres verfallen, « Braucht GF » d'hier
  return jsonb_build_object('gemerkt', true);
end;
$$;
revoke execute on function public.tagesbericht_faden_gelesen(uuid, date) from public, anon;
grant execute on function public.tagesbericht_faden_gelesen(uuid, date) to authenticated, service_role;

-- « Braucht GF » sur SON jour (p_thema null) ou une tâche de son jour.
create or replace function public.tagesbericht_gf_punkt_setzen(p_datum date, p_thema uuid, p_dringend boolean,
  p_text text, p_client_id text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_dialog_konto();
  ich uuid := auth.uid();
  v_heute date := public.tagesbericht_heute();
  v_text text := nullif(btrim(coalesce(p_text, '')), '');
  k public.tagesbericht_gf_punkte;
  g record;
begin
  if p_client_id is null or p_client_id !~ '^[A-Za-z0-9_:.-]{8,80}$' then
    raise exception 'Kennung ungültig' using errcode = '22023';
  end if;
  select * into k from public.tagesbericht_gf_punkte x where x.profil_id = ich and x.client_id = p_client_id;
  if found then
    return jsonb_build_object('id', k.id, 'datum', k.datum, 'thema_id', k.thema_id, 'dringend', k.dringend, 'status',
      case when k.zurueckgezogen_am is not null then 'zurueckgezogen' when k.erledigt_am is not null then 'erledigt' else 'offen' end);
  end if;
  if p_datum is null or p_datum < v_heute - 30 or p_datum > v_heute + 14 then
    raise exception 'Datum: höchstens 30 Tage zurück und 14 Tage voraus' using errcode = '22023';
  end if;
  if p_thema is not null and not public.tagesbericht_dialog_thema_im_bericht(ich, p_datum, p_thema) then
    raise exception 'Diese Aufgabe gehört an diesem Tag nicht zum Bericht' using errcode = '22023';
  end if;
  if v_text is not null and length(v_text) > 280 then
    raise exception 'Worum geht''s? höchstens 280 Zeichen' using errcode = '22023';
  end if;
  if exists (select 1 from public.tagesbericht_gf_punkte x where x.profil_id = ich and x.datum = p_datum
              and x.thema_id is not distinct from p_thema and x.erledigt_am is null and x.zurueckgezogen_am is null) then
    raise exception 'Hier ist schon ein Punkt für die GF offen' using errcode = '22023';
  end if;
  if (select count(*) from public.tagesbericht_gf_punkte x
       where x.profil_id = ich and x.erledigt_am is null and x.zurueckgezogen_am is null) >= 10 then
    raise exception 'Zu viele offene Punkte — bitte bündeln' using errcode = '22023';
  end if;
  begin
    insert into public.tagesbericht_gf_punkte (profil_id, datum, thema_id, dringend, client_id)
    values (ich, p_datum, p_thema, coalesce(p_dringend, false), p_client_id)
    returning * into k;
  exception when unique_violation then
    raise exception 'Hier ist schon ein Punkt für die GF offen' using errcode = '22023';
  end;
  if v_text is not null then
    insert into public.tagesbericht_rueckmeldungen (profil_id, datum, thema_id, von, art, text, client_id)
    values (ich, p_datum, p_thema, ich, 'anliegen', v_text, 'punkt:' || k.id::text);
  end if;
  -- les cloches : chaque GF (jamais l'Admin, jamais un Teamleiter)
  if k.dringend then
    for g in select p.id from public.profiles p
              where coalesce(p.aktiv, true) and p.role = 'disposition' and public.tagesbericht_dialog_gf(p.id) loop
      perform public.tagesbericht_dialog_glocke(g.id, 'tagesbericht_braucht_gf', 'kritisch',
        'Tagesbericht: ' || public.tagesbericht_dialog_vorname(ich) || ' braucht die GF · dringend · ' || to_char(p_datum, 'DD.MM.'),
        'Im Tagesbericht öffnen.', jsonb_build_object('view', 'tagesberichte_team', 'profil', ich, 'datum', p_datum),
        'tb:gfd:' || k.id::text || ':konto:' || g.id::text, false);
    end loop;
  end if;
  perform public.tagesbericht_dialog_gf_nachfuehren(true);
  return jsonb_build_object('id', k.id, 'datum', k.datum, 'thema_id', k.thema_id, 'dringend', k.dringend, 'status', 'offen');
end;
$$;
revoke execute on function public.tagesbericht_gf_punkt_setzen(date, uuid, boolean, text, text) from public, anon;
grant execute on function public.tagesbericht_gf_punkt_setzen(date, uuid, boolean, text, text) to authenticated, service_role;

-- La personne retire SON point, tant qu'il est ouvert.
create or replace function public.tagesbericht_gf_punkt_zurueckziehen(p_id uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_dialog_konto();
  ich uuid := auth.uid();
  k public.tagesbericht_gf_punkte;
begin
  select * into k from public.tagesbericht_gf_punkte x where x.id = p_id for update;
  if not found then raise exception 'Punkt unbekannt' using errcode = '22023'; end if;
  if k.profil_id <> ich then
    raise exception 'Keine Berechtigung — nur der eigene Punkt' using errcode = '42501';
  end if;
  if k.erledigt_am is not null then raise exception 'Punkt ist schon erledigt' using errcode = '22023'; end if;
  if k.zurueckgezogen_am is null then
    update public.tagesbericht_gf_punkte x set zurueckgezogen_am = now() where x.id = k.id;
    perform public.tagesbericht_dialog_glocke_weg('tb:gfd:' || k.id::text || ':konto:%');
    perform public.tagesbericht_dialog_gf_nachfuehren(false);
  end if;
  return jsonb_build_object('id', k.id, 'status', 'zurueckgezogen');
end;
$$;
revoke execute on function public.tagesbericht_gf_punkt_zurueckziehen(uuid) from public, anon;
grant execute on function public.tagesbericht_gf_punkt_zurueckziehen(uuid) to authenticated, service_role;

-- La GF clôt un point (avec réponse : par tagesbericht_rueckmeldung_schreiben(…, p_erledigt := true) ;
-- sans : ici, p_ohne_antwort). L'Admin : 42501.
create or replace function public.tagesbericht_gf_punkt_erledigen(p_id uuid, p_ohne_antwort boolean default true)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_dialog_konto();
  ich uuid := auth.uid();
  k public.tagesbericht_gf_punkte;
begin
  if v_konto <> 'leitung' or not public.tagesbericht_dialog_gf(ich) then
    raise exception 'Keine Berechtigung — Punkte schließt die Geschäftsführung' using errcode = '42501';
  end if;
  select * into k from public.tagesbericht_gf_punkte x where x.id = p_id for update;
  if not found then raise exception 'Punkt unbekannt' using errcode = '22023'; end if;
  if k.zurueckgezogen_am is not null then raise exception 'Punkt wurde zurückgezogen' using errcode = '22023'; end if;
  if k.erledigt_am is null then
    update public.tagesbericht_gf_punkte x set erledigt_am = now(), erledigt_von = ich, ohne_antwort = coalesce(p_ohne_antwort, true)
     where x.id = k.id;
    perform public.tagesbericht_dialog_glocke_weg('tb:gfd:' || k.id::text || ':konto:%');
    perform public.tagesbericht_dialog_gf_nachfuehren(false);
  end if;
  return jsonb_build_object('id', k.id, 'status', 'erledigt');
end;
$$;
revoke execute on function public.tagesbericht_gf_punkt_erledigen(uuid, boolean) from public, anon;
grant execute on function public.tagesbericht_gf_punkt_erledigen(uuid, boolean) to authenticated, service_role;

-- La tuile « Braucht GF » et la liste « Offene Punkte » (leitung : la GF, et l'Admin qui lit) : Dringend d'abord,
-- puis le plus ancien. Aucune statistique par personne : seulement ce qui est ouvert.
create or replace function public.tagesbericht_gf_punkte_offen()
returns jsonb
language plpgsql
volatile   -- k97p n° 3 : la GF qui ouvre la liste retire ses cloches « Braucht GF » des jours passés
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_dialog_konto();
begin
  if v_konto <> 'leitung' then
    raise exception 'Keine Berechtigung — nur für die Leitung' using errcode = '42501';
  end if;
  if public.tagesbericht_dialog_gf(auth.uid()) then
    perform public.tagesbericht_dialog_glocken_aufraeumen(auth.uid());
  end if;
  return jsonb_build_object(
    'heute', public.tagesbericht_heute(),
    'darf_schliessen', public.tagesbericht_dialog_gf(auth.uid()),
    'punkte', coalesce((select jsonb_agg(jsonb_build_object('id', k.id, 'profil_id', k.profil_id,
                 'name', public.tagesbericht_dialog_vorname(k.profil_id), 'datum', k.datum, 'thema_id', k.thema_id,
                 'titel', t.titel, 'dringend', k.dringend, 'gesetzt_am', k.gesetzt_am,
                 'anliegen', (select r.text from public.tagesbericht_rueckmeldungen r
                               where r.von = k.profil_id and r.client_id = 'punkt:' || k.id::text and r.zurueckgezogen_am is null
                                 and not (r.korrekturen @> '[{"art":"geschwaerzt"}]'::jsonb)))
                 order by k.dringend desc, k.gesetzt_am, k.id)
               from public.tagesbericht_gf_punkte k
               left join public.tagesbericht_themen t on t.id = k.thema_id
              where k.erledigt_am is null and k.zurueckgezogen_am is null), '[]'::jsonb));
end;
$$;
revoke execute on function public.tagesbericht_gf_punkte_offen() from public, anon;
grant execute on function public.tagesbericht_gf_punkte_offen() to authenticated, service_role;

-- Offrir une tâche de SES fonctions, pour un jour (aujourd'hui … +14), à un collègue bureau actif.
create or replace function public.tagesbericht_weitergabe_anbieten(p_thema uuid, p_datum date, p_an uuid,
  p_notiz text, p_client_id text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_dialog_konto();
  ich uuid := auth.uid();
  v_heute date := public.tagesbericht_heute();
  v_notiz text := nullif(btrim(coalesce(p_notiz, '')), '');
  v_art text;
  v_titel text;
  w public.tagesbericht_weitergaben;
begin
  if p_client_id is null or p_client_id !~ '^[A-Za-z0-9_:.-]{8,80}$' then
    raise exception 'Kennung ungültig' using errcode = '22023';
  end if;
  select * into w from public.tagesbericht_weitergaben x where x.von = ich and x.client_id = p_client_id;
  if found then return jsonb_build_object('id', w.id, 'status', w.status); end if;
  if p_thema is null or p_datum is null or p_datum < v_heute or p_datum > v_heute + 14 then
    raise exception 'Weitergeben: heute oder bis 14 Tage im Voraus' using errcode = '22023';
  end if;
  if p_an is null or p_an = ich then
    raise exception 'Weitergeben: bitte eine andere Person wählen' using errcode = '22023';
  end if;
  if not exists (select 1 from public.profiles p where p.id = p_an and p.role = 'disposition' and coalesce(p.aktiv, true)) then
    raise exception 'Person unbekannt oder kein aktives Büro-Konto' using errcode = '22023';
  end if;
  select a.art into v_art from public.tagesbericht_themen_am(ich, p_datum) a where a.thema_id = p_thema;
  if v_art is null then
    raise exception 'Diese Aufgabe gehört an diesem Tag nicht zu deinen Funktionen' using errcode = '42501';
  end if;
  if v_art = 'weitergabe' then
    raise exception 'Eine übernommene Aufgabe wird nicht weitergegeben' using errcode = '22023';
  end if;
  if exists (select 1 from public.tagesbericht_themen_am(p_an, p_datum) a where a.thema_id = p_thema) then
    raise exception 'Person hat die Aufgabe schon' using errcode = '22023';
  end if;
  if v_notiz is not null and length(v_notiz) > 280 then
    raise exception 'Notiz: höchstens 280 Zeichen' using errcode = '22023';
  end if;
  begin
    insert into public.tagesbericht_weitergaben (thema_id, datum, von, an, notiz, client_id)
    values (p_thema, p_datum, ich, p_an, v_notiz, p_client_id)
    returning * into w;
  exception when unique_violation then
    raise exception 'Diese Aufgabe ist für den Tag schon weitergegeben' using errcode = '22023';
  end;
  select t.titel into v_titel from public.tagesbericht_themen t where t.id = p_thema;
  perform public.tagesbericht_dialog_glocke(p_an, 'tagesbericht_weitergabe', 'wichtig',
    public.tagesbericht_dialog_vorname(ich) || ' gibt dir eine Aufgabe ab: ' || left(v_titel, 80) || ' · ' || to_char(p_datum, 'DD.MM.'),
    'Im Tagesbericht öffnen.', jsonb_build_object('view', 'tagesbericht', 'datum', p_datum, 'weitergabe', w.id),
    'tb:wg:' || w.id::text || ':konto:' || p_an::text, false);
  return jsonb_build_object('id', w.id, 'status', w.status);
end;
$$;
revoke execute on function public.tagesbericht_weitergabe_anbieten(uuid, date, uuid, text, text) from public, anon;
grant execute on function public.tagesbericht_weitergabe_anbieten(uuid, date, uuid, text, text) to authenticated, service_role;

-- Le collègue accepte ou refuse (jusqu'au jour même).
create or replace function public.tagesbericht_weitergabe_entscheiden(p_id uuid, p_ja boolean)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_dialog_konto();
  ich uuid := auth.uid();
  w public.tagesbericht_weitergaben;
  v_ziel text;
  v_titel text;
begin
  if p_ja is null then raise exception 'Bitte annehmen oder ablehnen' using errcode = '22023'; end if;
  select * into w from public.tagesbericht_weitergaben x where x.id = p_id for update;
  if not found then raise exception 'Angebot unbekannt' using errcode = '22023'; end if;
  if w.an <> ich then
    raise exception 'Keine Berechtigung — nur wer das Angebot bekommen hat' using errcode = '42501';
  end if;
  v_ziel := case when p_ja then 'angenommen' else 'abgelehnt' end;
  if w.status = v_ziel then return jsonb_build_object('id', w.id, 'status', w.status); end if;
  if w.status <> 'angeboten' then
    raise exception 'Das Angebot ist nicht mehr offen' using errcode = '22023';
  end if;
  if w.datum < public.tagesbericht_heute() then
    raise exception 'Das Angebot ist verfallen' using errcode = '22023';
  end if;
  if p_ja and exists (select 1 from public.tagesbericht_themen_am(ich, w.datum) a where a.thema_id = w.thema_id) then
    raise exception 'Du hast die Aufgabe an dem Tag schon' using errcode = '22023';
  end if;
  update public.tagesbericht_weitergaben x set status = v_ziel, entschieden_am = now() where x.id = w.id;
  perform public.tagesbericht_dialog_glocke_weg('tb:wg:' || w.id::text || ':konto:%');
  select t.titel into v_titel from public.tagesbericht_themen t where t.id = w.thema_id;
  perform public.tagesbericht_dialog_glocke(w.von, 'tagesbericht_weitergabe_entschieden', 'info',
    case when p_ja then 'Aufgabe angenommen: ' else 'Aufgabe nicht übernommen: ' end || left(v_titel, 80) || ' · ' || to_char(w.datum, 'DD.MM.'),
    'Im Tagesbericht öffnen.', jsonb_build_object('view', 'tagesbericht', 'datum', w.datum),
    'tb:wgd:' || w.id::text || ':konto:' || w.von::text, true);
  return jsonb_build_object('id', w.id, 'status', v_ziel);
end;
$$;
revoke execute on function public.tagesbericht_weitergabe_entscheiden(uuid, boolean) from public, anon;
grant execute on function public.tagesbericht_weitergabe_entscheiden(uuid, boolean) to authenticated, service_role;

-- Le donneur retire son offre, tant qu'elle n'est pas décidée.
create or replace function public.tagesbericht_weitergabe_zurueckziehen(p_id uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_dialog_konto();
  ich uuid := auth.uid();
  w public.tagesbericht_weitergaben;
begin
  select * into w from public.tagesbericht_weitergaben x where x.id = p_id for update;
  if not found then raise exception 'Angebot unbekannt' using errcode = '22023'; end if;
  if w.von <> ich then
    raise exception 'Keine Berechtigung — nur wer die Aufgabe weitergegeben hat' using errcode = '42501';
  end if;
  if w.status = 'zurueckgezogen' then return jsonb_build_object('id', w.id, 'status', w.status); end if;
  if w.status <> 'angeboten' then
    raise exception 'Nur ein offenes Angebot lässt sich zurückziehen' using errcode = '22023';
  end if;
  update public.tagesbericht_weitergaben x set status = 'zurueckgezogen', entschieden_am = now() where x.id = w.id;
  perform public.tagesbericht_dialog_glocke_weg('tb:wg:' || w.id::text || ':konto:%');
  return jsonb_build_object('id', w.id, 'status', 'zurueckgezogen');
end;
$$;
revoke execute on function public.tagesbericht_weitergabe_zurueckziehen(uuid) from public, anon;
grant execute on function public.tagesbericht_weitergabe_zurueckziehen(uuid) to authenticated, service_role;
