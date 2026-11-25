-- =============================================================================
-- 20261125260000 · TAGESBERICHT — G1 : AUFTRAG (un commandement de la Geschäftsführung adressé à une FONCTION).
-- Ordre direct du propriétaire ; concept TB.2 v7 §4 « G · Commandement » ; axe T6 §2.1–2.2 ; T8 §2.2 G.
-- Gabarits : 20261124210000 (posée en prod, INCHANGÉE), 20261124230000, 20261125100000.
-- =============================================================================
-- FORME RETENUE (la moins intrusive) : le commandement EST un objet `todo` EXISTANT de
-- state:koordination.todos, écrit par le client avec les champs qui existent déjà
-- (titel, besitzerRolle, deadline, quelle « zugewiesen », zugewiesenVon / gesetztVon,
-- refTabelle « tagesbericht_auftraege », refId = l'id de l'Auftrag, id du todo = l'id de l'Auftrag).
-- La structure des todos, la liste blanche de koordination/repository.js et la garde e18_01
-- NE BOUGENT PAS. Ce qui manque à l'objet todo — l'adresse « fonction », la Frist opposable
-- jugée au serveur et le journal de réception (empfang : rôle et date) — vit dans des TABLES
-- PROPRES AU MODULE, à côté, reliées par l'id.
--
-- CE QUE CE FICHIER POSE (rejouable ; AUCUNE donnée existante touchée ; AUCUN droit neuf ou retiré ;
-- AUCUN DELETE ; AUCUNE écriture dans event_log ni dans le magasin des todos) :
--  ① trois tables, RLS ACTIVÉE, AUCUNE policy, tout REVOKÉ (seules les RPC ci-dessous y vont),
--    classe posée dans la même migration (tabellen_klassen, betrieb) ; jamais de DELETE :
--    · tagesbericht_funktion_abteilungen  l'Abteilung (KOORD_ROLLEN) d'une fonction : la besitzerRolle
--                                         du todo, pour que toutes les portes existantes jugent
--                                         (décision par défaut G : « chaque fonction rattachée à une Abteilung »)
--    · tagesbericht_auftraege             un Auftrag : id (= id du todo), fonction, Abteilung au jour de
--                                         l'envoi, Frist (OBLIGATOIRE), quand, par qui (la leitung)
--    · tagesbericht_auftrag_empfang       le journal de réception : « Übernehmen » = une ligne
--                                         (ereignis 'uebernommen', art haupt | vertretung, grund, datum, am,
--                                         profil). UNE quittance par Auftrag (index unique partiel).
--                                         JAMAIS le statut du jour du titulaire (ni krank, ni urlaub).
--  ② l'interrupteur PROPRE read_from["tagesbericht:auftrag"] = "an", EN PLUS de
--    read_from["tagesbericht:modul"] = "an" ; l'une ou l'autre ABSENTE (ou autre valeur) = AUS :
--    toute RPC de ce fichier refuse (42501), rien n'est lu ni écrit — l'app d'hier au bit près.
--  ③ PORTE e18_01 (garde serveur des todos, 20261113432920, scharf = false) : ce fichier NE L'ARME PAS.
--    tagesbericht_auftrag_anlegen REFUSE (42501) tant qu'elle n'est pas scharf : aucun commandement
--    ne naît dans un magasin de todos dont la garde « le porteur ne se valide pas » n'est que cliente.
--    Ordre de pose (fiche docs/schalter/tagesbericht-auftrag.md) : M8 arme e18_01, PUIS la clé.
--  ④ QUI (tagesbericht_auftrag_konto) : exactement tagesbericht_konto() (module, anon, profil inactif,
--    ni sonder.vollzugriff ni compte bureau → 42501 ; rend 'leitung' | 'buero'), PUIS la clé.
--    Aucun droit neuf : la leitung = le droit EXISTANT sonder.vollzugriff (GF, Administrator).
--  ⑤ « QUI PORTE LA FONCTION CE JOUR-LÀ » — LA RÈGLE DE D1 (20261125200000) : tagesbericht_auftrag_traeger(profil,
--    datum), interne, garde sa forme (funktion_id, art, zu_vertreten) pour que les RPC ne changent pas, et APPELLE
--    tagesbericht_traeger_am(funktion, datum) de D1 pour chaque fonction que le profil tient (haupt) ou remplace
--    (vertretung) ce jour-là : une fonction hors vigueur pour D1 (in_kraft false) ne compte pas ; zu_vertreten =
--    D1 désigne CE remplaçant comme porteur du jour (art vertretung, traeger = le profil : titulaires absents,
--    rang, « Kann nicht », week-end et fériés compris — la règle est celle de D1, pas une copie).
--    Ce fichier NE DÉFINIT PAS tagesbericht_traeger_am (un create or replace ici écraserait celle de D1,
--    correction M8.ctrl 65a4). GARDE ⓪ : sans D1, la migration s'arrête (P0001) sans rien poser.
--    L'ancien bouchon (lecture des zuordnungen) ne vit plus que dans le banc, comme mutant.
--  ⑥ QUI VOIT UN AUFTRAG un jour donné (tagesbericht_auftrag_sicht) :
--    · le titulaire (haupt) en vigueur : toujours ;
--    · un remplaçant (vertretung) en vigueur : si le jour est « zu vertreten » (grund vertretung_aktiv),
--      OU si personne n'a quittancé QUITTUNG_STUNDEN = 4 h après l'envoi (grund ohne_quittung — le filet
--      du « malade qui n'écrit pas » ; réponse par défaut de l'annexe §7 G, délégation TB.2), OU s'il l'a
--      lui-même quittancé ;
--    · un Auftrag quittancé par un autre ne se montre plus au remplaçant (le titulaire le voit « übernommen ») ;
--    · fenêtre : envoyé dans les 60 jours avant le jour lu, jamais après.
--  ⑦ RPC (SECURITY DEFINER, search_path '' ; EXECUTE à authenticated et service_role ; jamais anon) :
--    · tagesbericht_auftrag_abteilung_setzen(funktion, rolle)  leitung : l'Abteilung d'une fonction
--      (rolle null = aucune) ; fonction inconnue ou archivée, rolle mal formée → 22023
--    · tagesbericht_auftrag_anlegen(id, funktion, frist)       leitung : naît l'Auftrag (le client écrit
--      ensuite le todo du même id) ; refus nommés (22023) : Auftrag-ID ungültig ; Funktion unbekannt
--      oder archiviert ; Funktion ohne Abteilung ; Frist fehlt ; Frist liegt in der Vergangenheit ;
--      Frist zu weit (> 366 j) ; Funktion heute nicht besetzt ; Auftrag-ID schon vergeben. Rejeu
--      identique (même id, même fonction, même Frist) : rend l'Auftrag tel quel, rien d'écrit.
--    · tagesbericht_auftraege_lesen(datum)                      leitung : tous les Aufträge de la fenêtre,
--      empfang complet (art, grund, datum, am, profil) + les Abteilungen ; bureau : SEULEMENT ceux de la
--      règle ⑥, empfang réduit (art, datum, am, von_mir) — jamais le profil d'un autre, jamais un grund.
--      datum null = aujourd'hui (Berlin) ; hors [heute − 60 ; heute + 7] → 22023.
--    · tagesbericht_auftrag_uebernehmen(id)                     « Übernehmen » : qui le voit AUJOURD'HUI
--      selon ⑥ (sinon 42501) ; déjà quittancé par un autre → PT409 « Schon übernommen » ; rejeu par le
--      même profil → la même ligne, rien d'écrit ; Auftrag inconnu → 22023.
--    · tagesbericht_auftrag_auskunft()                          Art. 15 de SOI : ses quittances (aucun
--      paramètre de profil).
--  ⑧ fonctions internes (EXECUTE service_role seul) : tagesbericht_auftrag_an(),
--    tagesbericht_auftrag_konto(), tagesbericht_auftrag_quittung_stunden() (= QUITTUNG_STUNDEN de
--    src/modules/tagesbericht/auftrag.js, juge le banc), tagesbericht_auftrag_traeger(uuid, date) (règle de D1),
--    tagesbericht_auftrag_sicht(uuid, date), tagesbericht_auftrag_json(text, text, uuid).
--
-- SAISIE : toute forme invalide → 22023, message allemand. Deux appareils : la quittance est UNE ligne
-- (index unique) ; le second « Übernehmen » reçoit PT409 (HTTP 409, jamais rejoué — règle de la maison
-- 20261021225500), jamais une violation d'unicité, jamais le code de sérialisation que PostgREST rejoue.
--
-- PAIE : aucun lien. Aucune table ni fonction de Lohn, d'Urlaub, d'Abwesenheit, de Zeitbefund ou du
-- Stundenzettel n'est lue ni écrite. Un Auftrag adressé à une fonction « Lohn » n'est qu'un texte de tâche.
--
-- ROLLBACK : la clé read_from["tagesbericht:auftrag"] = "aus" éteint tout (42501). Complet (jamais joué
-- d'office) : supabase/rollback/20261125260000_tagesbericht_auftrag_inverse.sql (les fonctions tombent ;
-- les tables RESTENT avec leurs lignes et se relisent au re-aller ; les todos nés restent des todos).
-- Fiche : docs/schalter/tagesbericht-auftrag.md
-- Bancs : src/modules/tagesbericht/__tests__/auftrag-pglite.test.js
-- =============================================================================

-- ⓪ ---------------------------------------------------------------------------
do $garde$
begin
  if to_regprocedure('public.tagesbericht_traeger_am(text,date)') is null then
    raise exception 'D1 (20261125200000_tagesbericht_vertretung) doit être posée avant 20261125260000 : tagesbericht_traeger_am(text, date) manque'
      using errcode = 'P0001';
  end if;
end
$garde$;

-- ① ---------------------------------------------------------------------------
create table if not exists public.tagesbericht_funktion_abteilungen (
  funktion_id   text primary key references public.tagesbericht_funktionen (id),
  rolle         text check (rolle is null or rolle ~ '^[a-z_]{2,30}$'),
  geaendert_am  timestamptz not null default now(),
  geaendert_von uuid
);

create table if not exists public.tagesbericht_auftraege (
  id            text primary key check (id ~ '^tba-[a-z0-9-]{8,60}$'),
  funktion_id   text not null references public.tagesbericht_funktionen (id),
  rolle         text not null check (rolle ~ '^[a-z_]{2,30}$'),
  frist         timestamptz not null,
  erstellt_am   timestamptz not null default now()
  -- décision propriétaire R-c : aucune colonne n'identifie l'auteur (aucun uuid d'acteur stocké ici)
);
create index if not exists tagesbericht_auftraege_funktion_idx on public.tagesbericht_auftraege (funktion_id, erstellt_am);

create table if not exists public.tagesbericht_auftrag_empfang (
  id            uuid primary key default gen_random_uuid(),
  auftrag_id    text not null references public.tagesbericht_auftraege (id),
  ereignis      text not null default 'uebernommen' check (ereignis in ('uebernommen')),
  profil_id     uuid not null references public.profiles (id),
  art           text not null check (art in ('haupt', 'vertretung')),
  grund         text not null check (grund in ('haupt', 'vertretung_aktiv', 'ohne_quittung')),
  datum         date not null,
  am            timestamptz not null default now()
);
create unique index if not exists tagesbericht_auftrag_empfang_quittung_uidx
  on public.tagesbericht_auftrag_empfang (auftrag_id) where ereignis = 'uebernommen';
create index if not exists tagesbericht_auftrag_empfang_profil_idx on public.tagesbericht_auftrag_empfang (profil_id);

comment on table public.tagesbericht_funktion_abteilungen is
  'Tagesbericht G1 : Abteilung (KOORD_ROLLEN) einer Funktion — besitzerRolle der Auftrags-Aufgabe. Nur über RPC. Nie löschen.';
comment on table public.tagesbericht_auftraege is
  'Tagesbericht G1 : Auftrag der Geschäftsführung an eine Funktion (id = id der zugehörigen Aufgabe). Frist Pflicht. Nur über RPC. Nie löschen.';
comment on table public.tagesbericht_auftrag_empfang is
  'Tagesbericht G1 : Empfangsjournal eines Auftrags (Übernehmen : Rolle haupt/vertretung und Datum ; nie der Status des Tages). Nur über RPC. Nie löschen.';

do $do$
declare
  t text;
begin
  foreach t in array array['tagesbericht_funktion_abteilungen', 'tagesbericht_auftraege', 'tagesbericht_auftrag_empfang'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    -- « Nie löschen » : service_role lit, ajoute et met à jour, rien d'autre (ni DELETE, ni TRUNCATE) — comme FIX5
    execute format('revoke all on public.%I from service_role', t);
    execute format('grant select, insert, update on public.%I to service_role', t);
  end loop;
end
$do$;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('tagesbericht_funktion_abteilungen', 'betrieb', 'Tagesbericht G1 : Abteilung je Funktion (Empfänger der Auftrags-Aufgabe).', null, 0),
  ('tagesbericht_auftraege', 'betrieb', 'Tagesbericht G1 : Aufträge der Geschäftsführung an Funktionen (Frist, Abteilung).', null, 0),
  ('tagesbericht_auftrag_empfang', 'betrieb', 'Tagesbericht G1 : Empfangsjournal der Aufträge (Rolle und Datum).', null, 0)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ② ---------------------------------------------------------------------------
create or replace function public.tagesbericht_auftrag_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'tagesbericht:auftrag' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.tagesbericht_auftrag_an() is
  'Tagesbericht G1 : read_from["tagesbericht:auftrag"] = "an" (zusätzlich zu tagesbericht:modul). Absent = AUS.';
revoke all on function public.tagesbericht_auftrag_an() from public, anon, authenticated;
grant execute on function public.tagesbericht_auftrag_an() to service_role;

-- Le délai de quittance avant que les remplaçants voient un Auftrag (= QUITTUNG_STUNDEN de auftrag.js, banc).
create or replace function public.tagesbericht_auftrag_quittung_stunden()
returns int
language sql
immutable
set search_path = ''
as $$ select 4 $$;
revoke all on function public.tagesbericht_auftrag_quittung_stunden() from public, anon, authenticated;
grant execute on function public.tagesbericht_auftrag_quittung_stunden() to service_role;

-- ④ 'leitung' | 'buero' : tagesbericht_konto() d'abord (module, anon, inactif, non bureau → 42501), puis la clé.
create or replace function public.tagesbericht_auftrag_konto()
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  k text := public.tagesbericht_konto();
begin
  if not public.tagesbericht_auftrag_an() then
    raise exception 'Aufträge sind ausgeschaltet' using errcode = '42501';
  end if;
  return k;
end;
$$;
revoke all on function public.tagesbericht_auftrag_konto() from public, anon, authenticated;
grant execute on function public.tagesbericht_auftrag_konto() to service_role;

-- ⑤ Les fonctions qu'un profil tient (haupt) ou remplace (vertretung) un jour donné, et si D1 le désigne
-- porteur du jour par remplacement (zu_vertreten). La règle est celle de tagesbericht_traeger_am (D1).
create or replace function public.tagesbericht_auftrag_traeger(p_profil uuid, p_datum date)
returns table (funktion_id text, art text, zu_vertreten boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select x.funktion_id, x.art,
         x.art = 'vertretung'
           and coalesce(x.t ->> 'art' = 'vertretung' and x.t ->> 'traeger' = p_profil::text, false) as zu_vertreten
    from (select distinct on (z.funktion_id) z.funktion_id, z.art,
                 public.tagesbericht_traeger_am(z.funktion_id, p_datum) t
            from public.tagesbericht_zuordnungen z
            join public.tagesbericht_funktionen f on f.id = z.funktion_id and f.archiviert_am is null
           where z.profil_id = p_profil and z.archiviert_am is null
             and z.gueltig_ab <= p_datum and (z.gueltig_bis is null or z.gueltig_bis >= p_datum)
           order by z.funktion_id, case z.art when 'haupt' then 0 else 1 end) x
   where coalesce((x.t ->> 'in_kraft')::boolean, false);
$$;
comment on function public.tagesbericht_auftrag_traeger(uuid, date) is
  'Tagesbericht G1 : Funktionen eines Profils an einem Tag (haupt/vertretung); zu_vertreten = D1 (tagesbericht_traeger_am) nennt dieses Profil als Vertretung des Tages.';
revoke all on function public.tagesbericht_auftrag_traeger(uuid, date) from public, anon, authenticated;
grant execute on function public.tagesbericht_auftrag_traeger(uuid, date) to service_role;

-- ⑥ Les Aufträge qu'un profil voit un jour donné (als : haupt | vertretung ; grund : haupt | vertretung_aktiv |
-- ohne_quittung | quittiert).
create or replace function public.tagesbericht_auftrag_sicht(p_profil uuid, p_datum date)
returns table (auftrag_id text, als text, grund text)
language sql
stable
security definer
set search_path = ''
as $$
  select distinct on (a.id) a.id,
         t.art,
         case when t.art = 'haupt' then 'haupt'
              when e.profil_id = p_profil then 'quittiert'
              when t.zu_vertreten then 'vertretung_aktiv'
              else 'ohne_quittung' end
    from public.tagesbericht_auftraege a
    join public.tagesbericht_auftrag_traeger(p_profil, p_datum) t on t.funktion_id = a.funktion_id
    left join public.tagesbericht_auftrag_empfang e on e.auftrag_id = a.id and e.ereignis = 'uebernommen'
   where (a.erstellt_am at time zone 'Europe/Berlin')::date <= p_datum
     and (a.erstellt_am at time zone 'Europe/Berlin')::date >= p_datum - 60
     and (t.art = 'haupt'
          or e.profil_id = p_profil
          or (e.auftrag_id is null and t.zu_vertreten)
          or (e.auftrag_id is null
              and now() >= a.erstellt_am + make_interval(hours => public.tagesbericht_auftrag_quittung_stunden())))
   order by a.id, case t.art when 'haupt' then 0 else 1 end;
$$;
revoke all on function public.tagesbericht_auftrag_sicht(uuid, date) from public, anon, authenticated;
grant execute on function public.tagesbericht_auftrag_sicht(uuid, date) to service_role;

-- Un Auftrag tel que l'écran le lit. p_sicht null = la leitung (empfang complet) ; sinon le rôle du lecteur
-- (haupt | vertretung) et p_ich = son profil (empfang réduit : jamais le profil d'un autre, jamais un grund).
create or replace function public.tagesbericht_auftrag_json(p_id text, p_sicht text, p_ich uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
           'id', a.id, 'funktion_id', a.funktion_id, 'funktion', f.name, 'rolle', a.rolle,
           'frist', a.frist, 'erstellt_am', a.erstellt_am, 'als', p_sicht,
           'ohne_quittung', e.auftrag_id is null
                            and now() >= a.erstellt_am + make_interval(hours => public.tagesbericht_auftrag_quittung_stunden()),
           'empfang', case when e.auftrag_id is null then null
                           when p_sicht is null then jsonb_build_object('art', e.art, 'grund', e.grund, 'datum', e.datum,
                                                                        'am', e.am, 'profil_id', e.profil_id)
                           else jsonb_build_object('art', e.art, 'datum', e.datum, 'am', e.am,
                                                   'von_mir', e.profil_id = p_ich) end)
    from public.tagesbericht_auftraege a
    join public.tagesbericht_funktionen f on f.id = a.funktion_id
    left join public.tagesbericht_auftrag_empfang e on e.auftrag_id = a.id and e.ereignis = 'uebernommen'
   where a.id = p_id;
$$;
revoke all on function public.tagesbericht_auftrag_json(text, text, uuid) from public, anon, authenticated;
grant execute on function public.tagesbericht_auftrag_json(text, text, uuid) to service_role;

-- ⑦ ---------------------------------------------------------------------------
-- L'Abteilung d'une fonction (leitung). rolle null = aucune (la fonction ne reçoit plus d'Auftrag).
create or replace function public.tagesbericht_auftrag_abteilung_setzen(p_funktion text, p_rolle text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_auftrag_konto();
  v_rolle text := nullif(btrim(coalesce(p_rolle, '')), '');
begin
  if v_konto <> 'leitung' then
    raise exception 'Keine Berechtigung — nur die Geschäftsführung ordnet Funktionen zu' using errcode = '42501';
  end if;
  if p_funktion is null or not exists (select 1 from public.tagesbericht_funktionen f
                                        where f.id = p_funktion and f.archiviert_am is null) then
    raise exception 'Funktion unbekannt oder archiviert' using errcode = '22023';
  end if;
  if v_rolle is not null and v_rolle !~ '^[a-z_]{2,30}$' then
    raise exception 'Abteilung ungültig' using errcode = '22023';
  end if;
  insert into public.tagesbericht_funktion_abteilungen (funktion_id, rolle, geaendert_am, geaendert_von)
  values (p_funktion, v_rolle, now(), auth.uid())
  on conflict (funktion_id) do update set rolle = excluded.rolle, geaendert_am = excluded.geaendert_am,
    geaendert_von = excluded.geaendert_von
  where public.tagesbericht_funktion_abteilungen.rolle is distinct from excluded.rolle;
  return jsonb_build_object('funktion_id', p_funktion, 'rolle', v_rolle);
end;
$$;
revoke execute on function public.tagesbericht_auftrag_abteilung_setzen(text, text) from public, anon;
grant execute on function public.tagesbericht_auftrag_abteilung_setzen(text, text) to authenticated, service_role;

-- Naissance d'un Auftrag (leitung). Le client écrit ENSUITE le todo du même id (objet todo existant).
create or replace function public.tagesbericht_auftrag_anlegen(p_id text, p_funktion text, p_frist timestamptz)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_auftrag_konto();
  v_heute date := public.tagesbericht_heute();
  v_rolle text;
  alt public.tagesbericht_auftraege;
begin
  if v_konto <> 'leitung' then
    raise exception 'Keine Berechtigung — Aufträge gibt nur die Geschäftsführung' using errcode = '42501';
  end if;
  -- ③ : la garde serveur des todos doit être armée avant qu'un commandement naisse (fiche, ordre de pose)
  if not coalesce(public.c15_tuer_zu('e18_01'), false) then
    raise exception 'Aufträge erst, wenn die Aufgaben-Garde (e18_01) scharf ist' using errcode = '42501';
  end if;
  if p_id is null or p_id !~ '^tba-[a-z0-9-]{8,60}$' then
    raise exception 'Auftrag-ID ungültig' using errcode = '22023';
  end if;
  -- rejeu : même id, même fonction, même Frist → l'Auftrag tel quel ; autre contenu → refus
  select * into alt from public.tagesbericht_auftraege a where a.id = p_id;
  if found then
    if alt.funktion_id is not distinct from p_funktion and alt.frist is not distinct from p_frist then
      return public.tagesbericht_auftrag_json(p_id, null, auth.uid());
    end if;
    raise exception 'Auftrag-ID schon vergeben' using errcode = '22023';
  end if;
  if p_funktion is null or not exists (select 1 from public.tagesbericht_funktionen f
                                        where f.id = p_funktion and f.archiviert_am is null) then
    raise exception 'Funktion unbekannt oder archiviert' using errcode = '22023';
  end if;
  select a.rolle into v_rolle from public.tagesbericht_funktion_abteilungen a where a.funktion_id = p_funktion;
  if v_rolle is null then
    raise exception 'Funktion ohne Abteilung — bitte zuerst eine Abteilung zuordnen' using errcode = '22023';
  end if;
  if p_frist is null then
    raise exception 'Frist fehlt — ein Auftrag braucht eine Frist' using errcode = '22023';
  end if;
  if p_frist <= now() then
    raise exception 'Frist liegt in der Vergangenheit' using errcode = '22023';
  end if;
  if p_frist > now() + interval '366 days' then
    raise exception 'Frist zu weit (höchstens ein Jahr)' using errcode = '22023';
  end if;
  -- quelqu'un tient (haupt) ou remplace (vertretung) la fonction aujourd'hui, avec un compte actif
  if not exists (select 1 from public.tagesbericht_zuordnungen z
                   join public.profiles p on p.id = z.profil_id and coalesce(p.aktiv, true)
                  where z.funktion_id = p_funktion and z.archiviert_am is null
                    and z.gueltig_ab <= v_heute and (z.gueltig_bis is null or z.gueltig_bis >= v_heute)) then
    raise exception 'Funktion heute nicht besetzt' using errcode = '22023';
  end if;
  insert into public.tagesbericht_auftraege (id, funktion_id, rolle, frist, erstellt_am)
  values (p_id, p_funktion, v_rolle, p_frist, now())
  on conflict (id) do nothing;
  if not found then
    raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
  end if;
  return public.tagesbericht_auftrag_json(p_id, null, auth.uid());
end;
$$;
revoke execute on function public.tagesbericht_auftrag_anlegen(text, text, timestamptz) from public, anon;
grant execute on function public.tagesbericht_auftrag_anlegen(text, text, timestamptz) to authenticated, service_role;

-- Lire les Aufträge d'un jour : la leitung tout (avec les Abteilungen), un bureau la règle ⑥.
create or replace function public.tagesbericht_auftraege_lesen(p_datum date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_auftrag_konto();
  ich uuid := auth.uid();
  v_heute date := public.tagesbericht_heute();
  v_datum date := coalesce(p_datum, public.tagesbericht_heute());
begin
  if v_datum < v_heute - 60 or v_datum > v_heute + 7 then
    raise exception 'Datum ungültig (höchstens 60 Tage zurück, 7 Tage voraus)' using errcode = '22023';
  end if;
  if v_konto = 'leitung' then
    return jsonb_build_object(
      'datum', v_datum,
      'quittung_stunden', public.tagesbericht_auftrag_quittung_stunden(),
      'auftraege', coalesce((select jsonb_agg(public.tagesbericht_auftrag_json(a.id, null, ich) order by a.erstellt_am, a.id)
                               from public.tagesbericht_auftraege a
                              where (a.erstellt_am at time zone 'Europe/Berlin')::date between v_datum - 60 and v_datum), '[]'::jsonb),
      'abteilungen', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', x.funktion_id, 'rolle', x.rolle) order by x.funktion_id)
                                 from public.tagesbericht_funktion_abteilungen x where x.rolle is not null), '[]'::jsonb));
  end if;
  return jsonb_build_object(
    'datum', v_datum,
    'quittung_stunden', public.tagesbericht_auftrag_quittung_stunden(),
    'auftraege', coalesce((select jsonb_agg(public.tagesbericht_auftrag_json(s.auftrag_id, s.als, ich)
                                            order by a.erstellt_am, a.id)
                             from public.tagesbericht_auftrag_sicht(ich, v_datum) s
                             join public.tagesbericht_auftraege a on a.id = s.auftrag_id), '[]'::jsonb));
end;
$$;
revoke execute on function public.tagesbericht_auftraege_lesen(date) from public, anon;
grant execute on function public.tagesbericht_auftraege_lesen(date) to authenticated, service_role;

-- « Übernehmen » : une quittance par Auftrag ; qui le voit aujourd'hui selon ⑥.
create or replace function public.tagesbericht_auftrag_uebernehmen(p_id text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_auftrag_konto();
  ich uuid := auth.uid();
  v_heute date := public.tagesbericht_heute();
  s record;
  e public.tagesbericht_auftrag_empfang;
begin
  if p_id is null or not exists (select 1 from public.tagesbericht_auftraege a where a.id = p_id) then
    raise exception 'Auftrag unbekannt' using errcode = '22023';
  end if;
  select * into e from public.tagesbericht_auftrag_empfang x where x.auftrag_id = p_id and x.ereignis = 'uebernommen';
  if found then
    if e.profil_id = ich then
      return public.tagesbericht_auftrag_json(p_id, e.art, ich);   -- rejeu : la même quittance, rien d'écrit
    end if;
    raise exception 'Schon übernommen' using errcode = 'PT409';
  end if;
  select * into s from public.tagesbericht_auftrag_sicht(ich, v_heute) x where x.auftrag_id = p_id;
  if not found then
    raise exception 'Keine Berechtigung — nur wer die Funktion heute hält oder vertritt' using errcode = '42501';
  end if;
  insert into public.tagesbericht_auftrag_empfang (auftrag_id, ereignis, profil_id, art, grund, datum, am)
  values (p_id, 'uebernommen', ich, s.als, s.grund, v_heute, now())
  on conflict (auftrag_id) where ereignis = 'uebernommen' do nothing;
  if not found then
    raise exception 'Schon übernommen' using errcode = 'PT409';
  end if;
  return public.tagesbericht_auftrag_json(p_id, s.als, ich);
end;
$$;
revoke execute on function public.tagesbericht_auftrag_uebernehmen(text) from public, anon;
grant execute on function public.tagesbericht_auftrag_uebernehmen(text) to authenticated, service_role;

-- Art. 15 de SOI : ses quittances (jamais celles d'un autre, aucun paramètre de profil).
create or replace function public.tagesbericht_auftrag_auskunft()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  perform public.tagesbericht_auftrag_konto();
  return jsonb_build_object('quittungen', coalesce((
    select jsonb_agg(jsonb_build_object('auftrag_id', e.auftrag_id, 'funktion_id', a.funktion_id, 'art', e.art,
                                        'grund', e.grund, 'datum', e.datum, 'am', e.am) order by e.am, e.auftrag_id)
      from public.tagesbericht_auftrag_empfang e
      join public.tagesbericht_auftraege a on a.id = e.auftrag_id
     where e.profil_id = ich), '[]'::jsonb));
end;
$$;
revoke execute on function public.tagesbericht_auftrag_auskunft() from public, anon;
grant execute on function public.tagesbericht_auftrag_auskunft() to authenticated, service_role;
