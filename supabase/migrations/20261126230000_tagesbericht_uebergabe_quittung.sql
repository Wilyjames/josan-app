-- =============================================================================
-- 20261126230000 · TAGESBERICHT — KONZEPT-REST B, D4 : « GELESEN UND ÜBERNOMMEN » ET RÜCKGABE-NOTIZ (serveur).
-- Concept TB.2 v7 §4 D (D4 Übergabe), axe T3 §2.3 (« Accusé : bouton „Gelesen und übernommen“ → quittiert_am,
-- quittiert_von » ; « Rückgabe (fin de fenêtre) : le remplaçant écrit une Rückgabe-Notiz explicite ») et §3 ; audit
-- « rien du concept n'est oublié » du 26.11 (D4 PARTIEL) ; ordre de la propriétaire « tout le concept » (la décision
-- de design n° 7 avait reporté la Rückgabe : elle est codée ici, sous SA clé).
-- EXIGE D4 (20261125320000 : tagesbericht_uebergaben, tagesbericht_uebergabe_tage) et D5 (20261126120000 : l'Auskunft
-- avec `frist_erledigungen` et la purge avec tagesbericht_frist_erledigt) : la garde ⓪ refuse la pose sans elles.
-- Aucune migration existante n'est modifiée ; aucune fonction de D1 ni de D4 n'est redéfinie (elles sont APPELÉES).
-- =============================================================================
-- CE QUE CE FICHIER POSE (rejouable ; AUCUNE donnée existante touchée ; AUCUN droit neuf ou retiré ; aucune
-- écriture dans event_log ni app_state hors de la purge reprise ; AUCUN DELETE hors de la purge de conservation,
-- exception nommée Q5) :
--  ⓪ gardes : tagesbericht_uebergaben et tagesbericht_uebergabe_tage(uuid, uuid) (D4), l'Auskunft de 120000
--    (section « frist_erledigungen ») et la purge de 120000 (« tagesbericht_frist_erledigt ») doivent exister, sinon
--    P0001 (rien n'est posé).
--  ① deux tables, RLS ACTIVÉE, AUCUNE policy, tout REVOKÉ ; service_role : SELECT, INSERT, UPDATE seulement (ni DELETE
--    ni TRUNCATE : « archiver, jamais supprimer ») :
--    · tagesbericht_uebergabe_quittungen  « Gelesen und übernommen » : QUI (profil_id, la personne qui reprend la
--      fonction) a lu QUELLE version d'une Übergabe-Notiz, QUAND (quittiert_am). Une ligne par (note, personne,
--      version) ; immuable. Une note changée après lecture se lit de nouveau (nouvelle version).
--    · tagesbericht_rueckgaben            la Rückgabe-Notiz : la personne qui a remplacé (profil_id) laisse au/à la
--      titulaire de retour, par (fenêtre, fonction), AU PLUS 500 caractères de TEXTE BRUT (même règle que la note de
--      D4) ; une active par (fenêtre, fonction, auteur·e) ; version, korrekturen { art, am, durch:'selbst' } (JAMAIS
--      l'ancien texte, jamais un uuid) ; archivée, jamais supprimée hors purge.
--  ② DEUX interrupteurs PROPRES, séparés :
--    · read_from["tagesbericht:uebergabe_quittung"] = "an" porte « Gelesen » — EN PLUS de modul, vertretung et
--      uebergabe (la note n'existe que sous D4) ;
--    · read_from["tagesbericht:rueckgabe"] = "an" porte la Rückgabe — EN PLUS de modul et vertretung (une fenêtre
--      n'existe que sous D1).
--    L'une absente (ou autre valeur) = AUS : ses RPC refusent (42501), rien n'est lu ni écrit ; aucune lecture
--    existante ne change (tagesbericht_uebergabe_lesen, _schreiben, _glocken NE SONT PAS touchées).
--  ③ QUI : tagesbericht_vertretung_konto() de D1 (module, anon, compte inactif, Mitarbeiter → 42501 ; clé vertretung),
--    puis la clé propre (pour « Gelesen » : tagesbericht_uebergabe_konto() de D4, puis sa clé).
--    · QUITTIEREN : la personne qui PORTE la fonction de la note par remplacement (tagesbericht_uebergabe_tage de D4 :
--      les jours où elle la porte, la même règle que sa lecture) — jamais l'auteur·e, jamais un tiers (42501) ;
--    · l'AUTEUR·E de la note lit « gelesen am … » (le premier accusé de la version en cours ; jamais qui) ;
--    · la LEITUNG (sonder.vollzugriff : GF et Administrator) lit l'état PAR FONCTION (note, gelesen_am), sans personne ;
--    · RÜCKGABE : l'écrit la personne qui a PORTÉ la fonction par remplacement (tagesbericht_traeger_am de D1) pendant
--      la fenêtre du/de la titulaire, un jour de [heute − 28 ; heute] ; jusqu'à 7 jours après la fin de la fenêtre ;
--      la lit le/la titulaire de la fenêtre (soi). Ni la leitung ni un tiers ne lit le texte.
--  ④ NON-FUITE (contrat §D) : le remplaçant reçoit { funktion_id, funktion, tage, rueckgabe } — jamais la fenêtre
--    (id, von/bis), sa `quelle`, sa date de pose, l'id ni le nom du/de la titulaire, ni un statut ; le/la titulaire
--    reçoit la Rückgabe sans l'id ni le nom de son auteur·e ; l'auteur·e d'une note reçoit « gelesen am », jamais qui.
--  ⑤ RPC (EXECUTE authenticated, service_role ; jamais anon ni public) :
--    · tagesbericht_uebergabe_quittieren(p_uebergabe_id)        « Gelesen und übernommen » (rejeu = l'accusé tel quel)
--    · tagesbericht_uebergabe_quittungen_lesen()                { heute, fuer_mich, eigene [, leitung] }
--    · tagesbericht_rueckgabe_lesen()                           { heute, zu_schreiben, an_mich }
--    · tagesbericht_rueckgabe_schreiben(p_rueckgabe, p_version) écrire / changer / archiver / schwärzen
--    internes (service_role seul) : tagesbericht_uebergabe_quittung_an(), tagesbericht_uebergabe_quittung_konto(),
--    tagesbericht_rueckgabe_an(), tagesbericht_rueckgabe_konto(), tagesbericht_rueckgabe_tage(uuid, text, uuid),
--    tagesbericht_rueckgabe_json(uuid).
--    Version dépassée : PT409 (JAMAIS le code de sérialisation : PostgREST 14 le rejoue sans fin, cf. 20261021225500, FIX6).
--  ⑥ AUSKUNFT (Art. 15) : tagesbericht_auskunft(int) redéfinie — le corps POSÉ PAR 20261126120000 MOT POUR MOT, avec
--    DEUX insertions dans le sommaire : `uebergabe_quittungen` (ses accusés : note, fonction, version, quand) et
--    `rueckgaben` (ses Rückgabe-Notizen, archivées et korrekturen comprises, sans la fenêtre du/de la titulaire) —
--    chacune SEULEMENT s'il y en a : sinon, le JSON de 120000 au bit près. Indépendant des clés (Art. 15 : ce qui est
--    stocké est rendu, comme D4, D5, F2 et E4).
--  ⑦ PURGE (Q5, « fin d'année + 3 ans ») : tagesbericht_aufbewahrung_purgen(date, boolean) redéfinie — le corps POSÉ
--    PAR 20261126120000 MOT POUR MOT, plus les deux tables dans la LISTE FERMÉE, échues selon la règle de la note de
--    D4 (le dernier jour de la fenêtre) : les accusés AVANT les notes (clé étrangère), les Rückgaben AVANT les
--    fenêtres (clé étrangère) ; LOCK, AVANT, dû, DELETE, APRÈS comme les autres tables. Commentaire : + Konzept-Rest B.
--  SCHWÄRZEN (Art. 17) : une Rückgabe se schwärzt par SA porte ({ id, schwaerzen:true } : texte → null, archivée,
--    trace { art:'geschwaerzt' }) ; un accusé n'a pas de texte. tagesbericht_text_schwaerzen n'est pas touchée.
--  ART. 13 : le texte du Datenschutzhinweis N'EST PAS changé ici (textfassung inchangée) ; s'il doit nommer ces deux
--    données (accusé de lecture, Rückgabe-Notiz), c'est une décision et une migration à part (point ouvert du rendu).
--
-- PAIE : aucun lien (P2, P6 = NON). Aucune table ni fonction de Lohn, d'Urlaub, d'Abwesenheit (module RH), de
-- Zeitbefund ou du Stundenzettel n'est lue ni écrite. Les fenêtres d'absence sont celles du module (D1).
--
-- ROLLBACK : les clés read_from["tagesbericht:uebergabe_quittung"] et ["tagesbericht:rueckgabe"] = "aus" (UPDATE ||,
-- jamais un retrait) éteignent tout (42501). Complet (jamais joué d'office) :
-- supabase/rollback/20261126230000_tagesbericht_uebergabe_quittung_inverse.sql (les fonctions neuves tombent ;
-- tagesbericht_auskunft et tagesbericht_aufbewahrung_purgen reprennent le corps de 120000 À L'OCTET ; les tables
-- RESTENT avec leurs lignes et se relisent au re-aller).
-- Fiches : docs/schalter/tagesbericht-uebergabe_quittung.md, docs/schalter/tagesbericht-rueckgabe.md
-- Banc : src/modules/tagesbericht/__tests__/uebergabe-quittung-pglite.test.js
-- =============================================================================

-- ⓪ ---------------------------------------------------------------------------
do $garde$
begin
  if to_regclass('public.tagesbericht_uebergaben') is null
     or to_regprocedure('public.tagesbericht_uebergabe_tage(uuid,uuid)') is null then
    raise exception 'D4 (20261125320000_tagesbericht_uebergabe) doit être posée avant 20261126230000 : tagesbericht_uebergaben manque'
      using errcode = 'P0001';
  end if;
  if to_regprocedure('public.tagesbericht_auskunft(integer)') is null
     or position('''frist_erledigungen''' in (select p.prosrc from pg_catalog.pg_proc p
                                               where p.oid = to_regprocedure('public.tagesbericht_auskunft(integer)'))) = 0 then
    raise exception '20261126120000_tagesbericht_fristen doit être posée avant 20261126230000 : l''Auskunft de 120000 manque'
      using errcode = 'P0001';
  end if;
  if to_regprocedure('public.tagesbericht_aufbewahrung_purgen(date,boolean)') is null
     or position('tagesbericht_frist_erledigt' in (select p.prosrc from pg_catalog.pg_proc p
                   where p.oid = to_regprocedure('public.tagesbericht_aufbewahrung_purgen(date,boolean)'))) = 0 then
    raise exception '20261126120000_tagesbericht_fristen doit être posée avant 20261126230000 : la purge de 120000 manque'
      using errcode = 'P0001';
  end if;
end
$garde$;

-- ① ---------------------------------------------------------------------------
create table if not exists public.tagesbericht_uebergabe_quittungen (
  id            uuid primary key default gen_random_uuid(),
  uebergabe_id  uuid not null references public.tagesbericht_uebergaben (id),
  profil_id     uuid not null references public.profiles (id),
  notiz_version int  not null check (notiz_version >= 1),
  quittiert_am  timestamptz not null default now(),
  unique (uebergabe_id, profil_id, notiz_version)
);
create index if not exists tagesbericht_uebergabe_quittungen_profil_idx on public.tagesbericht_uebergabe_quittungen (profil_id);
comment on table public.tagesbericht_uebergabe_quittungen is
  'Tagesbericht D4 (Konzept-Rest B) : „Gelesen und übernommen“ — wer (die Vertretung) welche Fassung einer Übergabe-Notiz wann gelesen hat. Unveränderlich. Nur über RPC. Nie löschen (außer Aufbewahrung, mit der Notiz).';

alter table public.tagesbericht_uebergabe_quittungen enable row level security;
revoke all on public.tagesbericht_uebergabe_quittungen from public, anon, authenticated;
revoke all on public.tagesbericht_uebergabe_quittungen from service_role;
grant select, insert, update on public.tagesbericht_uebergabe_quittungen to service_role;

create table if not exists public.tagesbericht_rueckgaben (
  id            uuid primary key default gen_random_uuid(),
  fenster_id    uuid not null references public.tagesbericht_fenster (id),
  funktion_id   text not null references public.tagesbericht_funktionen (id),
  profil_id     uuid not null references public.profiles (id),
  text          text check (text is null or char_length(text) between 1 and 500),
  version       int  not null default 1 check (version >= 1),
  erstellt_am   timestamptz not null default now(),
  geaendert_am  timestamptz not null default now(),
  korrekturen   jsonb not null default '[]'::jsonb check (jsonb_typeof(korrekturen) = 'array'),
  archiviert_am timestamptz,
  check (text is not null or archiviert_am is not null)
);
create unique index if not exists tagesbericht_rueckgaben_aktiv_uidx
  on public.tagesbericht_rueckgaben (fenster_id, funktion_id, profil_id) where archiviert_am is null;
create index if not exists tagesbericht_rueckgaben_profil_idx on public.tagesbericht_rueckgaben (profil_id);
comment on table public.tagesbericht_rueckgaben is
  'Tagesbericht D4 (Konzept-Rest B) : Rückgabe-Notiz der Vertretung an die Inhaberin / den Inhaber je Fenster (D1) und Funktion (höchstens 500 Zeichen, reiner Text), OHNE Grund. Nur über RPC. Nie löschen (außer Aufbewahrung), archivieren.';

alter table public.tagesbericht_rueckgaben enable row level security;
revoke all on public.tagesbericht_rueckgaben from public, anon, authenticated;
revoke all on public.tagesbericht_rueckgaben from service_role;
grant select, insert, update on public.tagesbericht_rueckgaben to service_role;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('tagesbericht_uebergabe_quittungen', 'betrieb', 'Tagesbericht D4 : „Gelesen und übernommen“ einer Übergabe-Notiz (wer, welche Fassung, wann).', null, 0),
  ('tagesbericht_rueckgaben', 'betrieb', 'Tagesbericht D4 : Rückgabe-Notiz der Vertretung je Fenster (D1) und Funktion, ohne Grund.', null, 0)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ② ---------------------------------------------------------------------------
create or replace function public.tagesbericht_uebergabe_quittung_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'tagesbericht:uebergabe_quittung' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.tagesbericht_uebergabe_quittung_an() is
  'Tagesbericht D4 (Konzept-Rest B) : read_from["tagesbericht:uebergabe_quittung"] = "an" (zusätzlich zu modul, vertretung, uebergabe). Absent = AUS.';
revoke all on function public.tagesbericht_uebergabe_quittung_an() from public, anon, authenticated;
grant execute on function public.tagesbericht_uebergabe_quittung_an() to service_role;

create or replace function public.tagesbericht_rueckgabe_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'tagesbericht:rueckgabe' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.tagesbericht_rueckgabe_an() is
  'Tagesbericht D4 (Konzept-Rest B) : read_from["tagesbericht:rueckgabe"] = "an" (zusätzlich zu modul und vertretung). Absent = AUS.';
revoke all on function public.tagesbericht_rueckgabe_an() from public, anon, authenticated;
grant execute on function public.tagesbericht_rueckgabe_an() to service_role;

-- ③ 'leitung' | 'buero' : la porte de D4 d'abord (module, compte, vertretung, uebergabe → 42501), puis la clé propre.
create or replace function public.tagesbericht_uebergabe_quittung_konto()
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  k text := public.tagesbericht_uebergabe_konto();
begin
  if not public.tagesbericht_uebergabe_quittung_an() then
    raise exception '„Gelesen und übernommen“ ist ausgeschaltet' using errcode = '42501';
  end if;
  return k;
end;
$$;
revoke all on function public.tagesbericht_uebergabe_quittung_konto() from public, anon, authenticated;
grant execute on function public.tagesbericht_uebergabe_quittung_konto() to service_role;

-- 'leitung' | 'buero' : la porte de D1 d'abord (module, compte, vertretung → 42501), puis la clé propre.
create or replace function public.tagesbericht_rueckgabe_konto()
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  k text := public.tagesbericht_vertretung_konto();
begin
  if not public.tagesbericht_rueckgabe_an() then
    raise exception 'Rückgabe-Notizen sind ausgeschaltet' using errcode = '42501';
  end if;
  return k;
end;
$$;
revoke all on function public.tagesbericht_rueckgabe_konto() from public, anon, authenticated;
grant execute on function public.tagesbericht_rueckgabe_konto() to service_role;

-- Les jours où p_profil a PORTÉ p_funktion par remplacement pendant la fenêtre p_fenster (tagesbericht_traeger_am de
-- D1, jour par jour), dans la fenêtre (vivante) ∩ [heute − 28 ; heute], et seulement les jours où le/la titulaire
-- de la fenêtre est titulaire en vigueur de cette fonction. Fenêtre archivée, fonction archivée : aucun jour.
create or replace function public.tagesbericht_rueckgabe_tage(p_fenster uuid, p_funktion text, p_profil uuid)
returns date[]
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(array_agg(x.d order by x.d), '{}'::date[])
    from (select b.a + i d
            from public.tagesbericht_fenster w
            join public.tagesbericht_funktionen f on f.id = p_funktion and f.archiviert_am is null
            cross join lateral (select greatest(w.von, public.tagesbericht_heute() - 28) a,
                                       least(coalesce(w.bis, public.tagesbericht_heute()), public.tagesbericht_heute()) e) b
            cross join lateral generate_series(0, b.e - b.a) i
           where w.id = p_fenster and w.archiviert_am is null and p_profil is not null and w.profil_id <> p_profil
             and exists (select 1 from public.tagesbericht_zuordnungen h
                          where h.profil_id = w.profil_id and h.funktion_id = p_funktion and h.art = 'haupt'
                            and h.archiviert_am is null
                            and h.gueltig_ab <= b.a + i and (h.gueltig_bis is null or h.gueltig_bis >= b.a + i))) x
   where (select t ->> 'art' = 'vertretung' and t ->> 'traeger' = p_profil::text
            from (select public.tagesbericht_traeger_am(p_funktion, x.d) t) tt);
$$;
revoke all on function public.tagesbericht_rueckgabe_tage(uuid, text, uuid) from public, anon, authenticated;
grant execute on function public.tagesbericht_rueckgabe_tage(uuid, text, uuid) to service_role;

-- Une Rückgabe telle que la lit son auteur·e : jamais la fenêtre (ni id, ni von/bis), jamais le/la titulaire.
create or replace function public.tagesbericht_rueckgabe_json(p_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('id', r.id, 'funktion_id', r.funktion_id, 'text', r.text, 'version', r.version,
           'archiviert', r.archiviert_am is not null, 'geaendert_am', r.geaendert_am)
    from public.tagesbericht_rueckgaben r where r.id = p_id;
$$;
revoke all on function public.tagesbericht_rueckgabe_json(uuid) from public, anon, authenticated;
grant execute on function public.tagesbericht_rueckgabe_json(uuid) to service_role;

-- ④ ---------------------------------------------------------------------------
-- « Gelesen und übernommen » : la personne qui PORTE la fonction de la note par remplacement (les jours de
-- tagesbericht_uebergabe_tage, la règle de sa lecture) accuse la version EN COURS de la note. Ordre : clés/compte
-- (42501) → forme (22023) → note inconnue, archivée ou noircie (22023) → pas la personne qui la porte (42501) →
-- rejeu : l'accusé tel quel. Immuable : jamais modifié ni retiré.
create or replace function public.tagesbericht_uebergabe_quittieren(p_uebergabe_id uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  k text := public.tagesbericht_uebergabe_quittung_konto();
  n public.tagesbericht_uebergaben;
  v_am timestamptz;
begin
  if p_uebergabe_id is null then
    raise exception 'Eingabe ungültig — keine Übergabe' using errcode = '22023';
  end if;
  select * into n from public.tagesbericht_uebergaben x where x.id = p_uebergabe_id;
  if n.id is null or n.archiviert_am is not null or n.text is null then
    raise exception 'Übergabe unbekannt oder archiviert' using errcode = '22023';
  end if;
  if n.profil_id = ich or cardinality(public.tagesbericht_uebergabe_tage(n.id, ich)) = 0 then
    raise exception 'Keine Berechtigung — nur wer die Funktion vertritt' using errcode = '42501';
  end if;
  insert into public.tagesbericht_uebergabe_quittungen (uebergabe_id, profil_id, notiz_version)
  values (n.id, ich, n.version)
  on conflict (uebergabe_id, profil_id, notiz_version) do nothing;
  select q.quittiert_am into v_am from public.tagesbericht_uebergabe_quittungen q
   where q.uebergabe_id = n.id and q.profil_id = ich and q.notiz_version = n.version;
  return jsonb_build_object('uebergabe_id', n.id, 'version', n.version, 'quittiert_am', v_am);
end;
$$;
revoke execute on function public.tagesbericht_uebergabe_quittieren(uuid) from public, anon;
grant execute on function public.tagesbericht_uebergabe_quittieren(uuid) to authenticated, service_role;

-- Ce que voit SOI (aucun paramètre de profil) :
--  fuer_mich : pour chaque note qu'il/elle PORTE aujourd'hui par remplacement (la lecture de D4), son accusé de la
--              version en cours (quittiert_am, ou null) ;
--  eigene    : pour chacune de SES notes actives (fenêtre vivante, fin ≥ heute − 7 ou ouverte), « gelesen am » = le
--              PREMIER accusé de la version en cours (ou null) — jamais qui ;
--  leitung   : (leitung seulement) PAR FONCTION, chaque note active d'une fenêtre vivante : gelesen_am (ou null),
--              sans personne (ni auteur·e, ni lecteur·rice).
create or replace function public.tagesbericht_uebergabe_quittungen_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  k text := public.tagesbericht_uebergabe_quittung_konto();
  v_heute date := public.tagesbericht_heute();
  r jsonb;
begin
  r := jsonb_build_object(
    'heute', v_heute,
    'fuer_mich', coalesce((select jsonb_agg(jsonb_build_object('uebergabe_id', n.id,
        'quittiert_am', (select q.quittiert_am from public.tagesbericht_uebergabe_quittungen q
                          where q.uebergabe_id = n.id and q.profil_id = ich and q.notiz_version = n.version))
        order by n.id)
        from public.tagesbericht_uebergaben n
       where n.archiviert_am is null and n.text is not null and n.profil_id <> ich
         and exists (select 1 from public.tagesbericht_zuordnungen z
                      where z.profil_id = ich and z.funktion_id = n.funktion_id and z.art = 'vertretung'
                        and z.archiviert_am is null)
         and cardinality(public.tagesbericht_uebergabe_tage(n.id, ich)) > 0), '[]'::jsonb),
    'eigene', coalesce((select jsonb_agg(jsonb_build_object('uebergabe_id', n.id,
        'gelesen_am', (select min(q.quittiert_am) from public.tagesbericht_uebergabe_quittungen q
                        where q.uebergabe_id = n.id and q.notiz_version = n.version))
        order by w.von, n.id)
        from public.tagesbericht_uebergaben n
        join public.tagesbericht_fenster w on w.id = n.fenster_id and w.archiviert_am is null
       where n.profil_id = ich and n.archiviert_am is null and (w.bis is null or w.bis >= v_heute - 7)), '[]'::jsonb));
  if k = 'leitung' then
    r := r || jsonb_build_object('leitung', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', f.id,
        'funktion', f.name, 'uebergabe_id', n.id,
        'gelesen_am', (select min(q.quittiert_am) from public.tagesbericht_uebergabe_quittungen q
                        where q.uebergabe_id = n.id and q.notiz_version = n.version))
        order by f.position, f.id, w.von, n.id)
        from public.tagesbericht_uebergaben n
        join public.tagesbericht_fenster w on w.id = n.fenster_id and w.archiviert_am is null
        join public.tagesbericht_funktionen f on f.id = n.funktion_id
       where n.archiviert_am is null and (w.bis is null or w.bis >= v_heute - 7)), '[]'::jsonb));
  end if;
  return r;
end;
$$;
revoke execute on function public.tagesbericht_uebergabe_quittungen_lesen() from public, anon;
grant execute on function public.tagesbericht_uebergabe_quittungen_lesen() to authenticated, service_role;

-- ⑤ ---------------------------------------------------------------------------
-- Ce que voit SOI (aucun paramètre de profil) :
--  zu_schreiben : par (fenêtre d'un·e titulaire, fonction) qu'il/elle a PORTÉE par remplacement un jour de
--                 [heute − 28 ; heute] (fenêtre vivante, finie depuis 7 jours au plus ou ouverte) : la fonction, ces
--                 jours, et SA Rückgabe active (ou null) — JAMAIS la fenêtre ni le/la titulaire ;
--  an_mich      : les Rückgaben actives écrites pour SES fenêtres vivantes (finies depuis 28 jours au plus ou
--                 ouvertes) : la fonction, le texte, quand — jamais qui l'a écrite.
create or replace function public.tagesbericht_rueckgabe_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  k text := public.tagesbericht_rueckgabe_konto();
  v_heute date := public.tagesbericht_heute();
begin
  return jsonb_build_object(
    'heute', v_heute,
    'zu_schreiben', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', x.funktion_id, 'funktion', x.name,
        'tage', to_jsonb(x.tage),
        'rueckgabe', (select public.tagesbericht_rueckgabe_json(r.id) from public.tagesbericht_rueckgaben r
                       where r.fenster_id = x.fenster_id and r.funktion_id = x.funktion_id and r.profil_id = ich
                         and r.archiviert_am is null))
        order by x.tage[1], x.funktion_id)
        from (select w.id fenster_id, f.id funktion_id, f.name, public.tagesbericht_rueckgabe_tage(w.id, f.id, ich) tage
                from public.tagesbericht_fenster w
                join public.tagesbericht_funktionen f on f.archiviert_am is null
               where w.archiviert_am is null and w.profil_id <> ich and w.von <= v_heute
                 and (w.bis is null or w.bis >= v_heute - 7)
                 and exists (select 1 from public.tagesbericht_zuordnungen z
                              where z.profil_id = ich and z.funktion_id = f.id and z.art = 'vertretung'
                                and z.archiviert_am is null)
                 and exists (select 1 from public.tagesbericht_zuordnungen h
                              where h.profil_id = w.profil_id and h.funktion_id = f.id and h.art = 'haupt'
                                and h.archiviert_am is null
                                and h.gueltig_ab <= coalesce(w.bis, 'infinity'::date)
                                and (h.gueltig_bis is null or h.gueltig_bis >= w.von))) x
       where cardinality(x.tage) > 0), '[]'::jsonb),
    'an_mich', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'funktion_id', r.funktion_id,
        'funktion', f.name, 'text', r.text, 'geaendert_am', r.geaendert_am) order by w.von, f.position, r.erstellt_am, r.id)
        from public.tagesbericht_rueckgaben r
        join public.tagesbericht_fenster w on w.id = r.fenster_id and w.archiviert_am is null
        join public.tagesbericht_funktionen f on f.id = r.funktion_id
       where w.profil_id = ich and r.archiviert_am is null and r.text is not null
         and (w.bis is null or w.bis >= v_heute - 28)), '[]'::jsonb));
end;
$$;
revoke execute on function public.tagesbericht_rueckgabe_lesen() from public, anon;
grant execute on function public.tagesbericht_rueckgabe_lesen() to authenticated, service_role;

-- Écrire, changer, archiver ou schwärzen SA Rückgabe-Notiz. p_rueckgabe =
--   { funktion_id, tag, text }   écrire (neuve : p_version null/0) ou changer la sienne : `tag` = un jour qu'il/elle a
--                                porté la fonction par remplacement (un des `tage` de zu_schreiben) — il désigne la
--                                fenêtre sans jamais la nommer ;
--   { id, text }                 changer une Rückgabe connue ;
--   { id, archiviert:true }      archiver ;
--   { id, schwaerzen:true }      Art. 17 : texte → null, archivée.
-- Tout autre champ est ignoré : AUCUN motif. Ordre : clé/compte (42501) → forme (22023) → Rückgabe d'autrui (42501) →
-- Rückgabe archivée (22023 ; rejeu d'un archivage = telle quelle) → jour porté (42501) → fenêtre finie depuis plus
-- de 7 jours (22023) → texte (22023) → rejeu identique (rendue telle quelle) → version (PT409).
create or replace function public.tagesbericht_rueckgabe_schreiben(p_rueckgabe jsonb, p_version int)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  k text := public.tagesbericht_rueckgabe_konto();
  v_heute date := public.tagesbericht_heute();
  v_id uuid;
  v_tag date;
  v_funktion text;
  v_fenster uuid;
  v_text text;
  v_arch boolean;
  v_schw boolean;
  w public.tagesbericht_fenster;
  alt public.tagesbericht_rueckgaben;
begin
  if p_rueckgabe is null or jsonb_typeof(p_rueckgabe) <> 'object' then
    raise exception 'Eingabe ungültig — keine Rückgabe' using errcode = '22023';
  end if;
  begin
    v_id := nullif(p_rueckgabe ->> 'id', '')::uuid;
    v_tag := nullif(p_rueckgabe ->> 'tag', '')::date;
    v_arch := coalesce((p_rueckgabe ->> 'archiviert')::boolean, false);
    v_schw := coalesce((p_rueckgabe ->> 'schwaerzen')::boolean, false);
  exception when invalid_text_representation or invalid_datetime_format or datetime_field_overflow then
    raise exception 'Eingabe ungültig — keine Rückgabe' using errcode = '22023';
  end;
  v_funktion := nullif(p_rueckgabe ->> 'funktion_id', '');
  if p_rueckgabe ? 'text' and jsonb_typeof(p_rueckgabe -> 'text') not in ('string', 'null') then
    raise exception 'Rückgabe: Text erwartet' using errcode = '22023';
  end if;
  if v_id is not null then
    select * into alt from public.tagesbericht_rueckgaben x where x.id = v_id;
    if alt.id is null then
      raise exception 'Eingabe ungültig — keine Rückgabe' using errcode = '22023';
    end if;
    if alt.profil_id <> ich then
      raise exception 'Keine Berechtigung — nur die eigene Rückgabe' using errcode = '42501';
    end if;
    v_fenster := alt.fenster_id;   -- une Rückgabe ne change jamais de fenêtre ni de fonction
    v_funktion := alt.funktion_id;
  else
    if v_funktion is null or v_tag is null or v_arch or v_schw then
      raise exception 'Eingabe ungültig — keine Rückgabe' using errcode = '22023';
    end if;
    -- la fenêtre : celle d'un·e titulaire de la fonction dont ce jour est un jour PORTÉ par moi (première si deux)
    select x.id into v_fenster
      from public.tagesbericht_fenster x
     where x.archiviert_am is null and x.profil_id <> ich and x.von <= v_tag and (x.bis is null or x.bis >= v_tag)
       and v_tag = any (public.tagesbericht_rueckgabe_tage(x.id, v_funktion, ich))
     order by x.von, x.id
     limit 1;
    if v_fenster is null then
      raise exception 'Keine Berechtigung — nur wer die Funktion vertreten hat' using errcode = '42501';
    end if;
  end if;
  -- une Rückgabe par (fenêtre, fonction, auteur·e) à la fois : deux appareils attendent l'un l'autre
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('tagesbericht_rueckgaben'),
                                           pg_catalog.hashtext(v_fenster::text || '/' || v_funktion || '/' || ich::text));
  if v_id is not null then
    select * into alt from public.tagesbericht_rueckgaben x where x.id = v_id for update;
  else
    select * into alt from public.tagesbericht_rueckgaben x
     where x.fenster_id = v_fenster and x.funktion_id = v_funktion and x.profil_id = ich and x.archiviert_am is null
       for update;
  end if;
  if alt.archiviert_am is not null then
    if (v_arch or v_schw) and (not v_schw or alt.text is null) then
      return public.tagesbericht_rueckgabe_json(alt.id);   -- rejeu
    end if;
    raise exception 'Rückgabe ist archiviert' using errcode = '22023';
  end if;
  if v_arch or v_schw then
    if p_version is distinct from alt.version then
      raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
    end if;
    update public.tagesbericht_rueckgaben x
       set text = case when v_schw then null else x.text end,
           archiviert_am = now(), version = x.version + 1, geaendert_am = now(),
           korrekturen = x.korrekturen || jsonb_build_array(jsonb_build_object(
             'art', case when v_schw then 'geschwaerzt' else 'archiviert' end, 'am', now(), 'durch', 'selbst'))
     where x.id = alt.id;
    return public.tagesbericht_rueckgabe_json(alt.id);
  end if;
  -- écrire : la fenêtre vivante, pas finie depuis plus de 7 jours
  select * into w from public.tagesbericht_fenster x where x.id = v_fenster;
  if w.archiviert_am is not null then
    raise exception 'Vertretungszeitraum ist archiviert' using errcode = '22023';
  end if;
  if w.bis is not null and w.bis < v_heute - 7 then
    raise exception 'Vertretungszeitraum endete vor mehr als 7 Tagen' using errcode = '22023';
  end if;
  -- le texte : brut, retours chariot normalisés, bords coupés ; 1…500 caractères ; aucun caractère de contrôle
  v_text := pg_catalog.btrim(replace(replace(coalesce(p_rueckgabe ->> 'text', ''), E'\r\n', E'\n'), E'\r', E'\n'), E' \n\t');
  if v_text = '' then
    raise exception 'Rückgabe: Text fehlt (zum Entfernen archivieren)' using errcode = '22023';
  end if;
  if char_length(v_text) > 500 then
    raise exception 'Rückgabe: höchstens 500 Zeichen' using errcode = '22023';
  end if;
  if translate(v_text, E'\n\t', '') ~ '[[:cntrl:]]' then
    raise exception 'Rückgabe: nur einfacher Text' using errcode = '22023';
  end if;
  -- rejeu identique : rien ne bouge
  if alt.id is not null and alt.text = v_text then
    return public.tagesbericht_rueckgabe_json(alt.id);
  end if;
  if alt.id is null then
    if coalesce(p_version, 0) <> 0 then
      raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
    end if;
    begin
      insert into public.tagesbericht_rueckgaben (fenster_id, funktion_id, profil_id, text)
      values (v_fenster, v_funktion, ich, v_text)
      returning id into v_id;
    exception when unique_violation then
      raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
    end;
    return public.tagesbericht_rueckgabe_json(v_id);
  end if;
  if p_version is distinct from alt.version then
    raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
  end if;
  update public.tagesbericht_rueckgaben x
     set text = v_text, version = x.version + 1, geaendert_am = now(),
         korrekturen = x.korrekturen || jsonb_build_array(jsonb_build_object('art', 'text_geaendert', 'am', now(),
           'durch', 'selbst'))   -- jamais l'ancien texte
   where x.id = alt.id;
  return public.tagesbericht_rueckgabe_json(alt.id);
end;
$$;
revoke execute on function public.tagesbericht_rueckgabe_schreiben(jsonb, int) from public, anon;
grant execute on function public.tagesbericht_rueckgabe_schreiben(jsonb, int) to authenticated, service_role;

-- ⑥ ---------------------------------------------------------------------------
-- tagesbericht_auskunft : corps POSÉ PAR 20261126120000 MOT POUR MOT, + les deux sections Konzept-Rest B du sommaire.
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
    -- G1 (20261125260000 ; fusion 20261125340000) : ses quittances d'Aufträge — l'Auftrag, la fonction, l'Abteilung,
    -- son rôle (art haupt | vertretung), le jour et l'heure, la Frist ; JAMAIS le motif (grund : il dirait l'absence
    -- d'un tiers), jamais qui a envoyé l'Auftrag — seulement s'il y en a : sinon, le JSON de D4 au bit près
    if exists (select 1 from public.tagesbericht_auftrag_empfang q where q.profil_id = ich) then
      v_aus := v_aus || jsonb_build_object(
        'auftrag_quittungen', coalesce((select jsonb_agg(jsonb_build_object('auftrag_id', q.auftrag_id,
                                  'funktion_id', a.funktion_id, 'funktion', f.name, 'rolle', a.rolle, 'art', q.art,
                                  'datum', q.datum, 'am', q.am, 'frist', a.frist) order by q.am, q.auftrag_id)
                                 from public.tagesbericht_auftrag_empfang q
                                 join public.tagesbericht_auftraege a on a.id = q.auftrag_id
                                 join public.tagesbericht_funktionen f on f.id = a.funktion_id
                                where q.profil_id = ich), '[]'::jsonb));
    end if;
    -- F2 (20261125280000 ; Auskunft 20261125350000) : son opposition au Vorschlag (vorschlag_aus, Art. 21) et la
    -- provenance de SES champs repris d'un Vorschlag (herkunft ; la marque d'un champ vide n'est jamais rendue,
    -- comme tagesbericht_herkunft_lesen) — seulement s'il y en a : sinon, le JSON de G1 au bit près
    if exists (select 1 from public.tagesbericht_personen x where x.profil_id = ich and x.vorschlag_aus)
       or exists (select 1 from public.tagesbericht_tage g
                    join public.tagesbericht_eintraege e on e.tag_id = g.id
                   where g.profil_id = ich
                     and ((e.erledigt is not null and e.herkunft ->> 'erledigt' is not null)
                       or (e.geplant is not null and e.herkunft ->> 'geplant' is not null)
                       or (e.zielbezug is not null and e.herkunft ->> 'zielbezug' is not null))) then
      v_aus := v_aus || jsonb_build_object('vorschlag', jsonb_build_object(
        'vorschlag_aus', coalesce((select x.vorschlag_aus from public.tagesbericht_personen x where x.profil_id = ich), false),
        'herkunft', coalesce((select jsonb_agg(jsonb_build_object('datum', g.datum, 'thema_id', e.thema_id,
                       'herkunft', h.wert, 'archiviert', g.archiviert_am is not null)
                       order by g.datum, g.erstellt_am, e.thema_id)
                      from public.tagesbericht_tage g
                      join public.tagesbericht_eintraege e on e.tag_id = g.id
                      cross join lateral (select jsonb_strip_nulls(jsonb_build_object(
                               'erledigt', case when e.erledigt is not null then e.herkunft ->> 'erledigt' end,
                               'geplant', case when e.geplant is not null then e.herkunft ->> 'geplant' end,
                               'zielbezug', case when e.zielbezug is not null then e.herkunft ->> 'zielbezug' end)) wert) h
                     where g.profil_id = ich and h.wert <> '{}'::jsonb), '[]'::jsonb)));
    end if;
    -- E4 (20261125300000 ; Auskunft 20261125380000) : SES Zielgespräche (ceux où elle est la personne concernée,
    -- annulés et archivés compris), avec leurs liens vers les objectifs nés de l'entretien — la préparation (la
    -- sienne), le protocole SEULEMENT clos (gefuehrt, bestaetigt, stellungnahme : le brouillon de la GF ne lui est
    -- jamais montré, comme tagesbericht_zielgespraech_json), sa Stellungnahme, les dates et le statut ; JAMAIS
    -- gf_id (l'uuid de la GF) — seulement s'il y en a : sinon, le JSON de F2 au bit près
    if exists (select 1 from public.tagesbericht_zielgespraeche zg where zg.profil_id = ich) then
      v_aus := v_aus || jsonb_build_object(
        'zielgespraeche', coalesce((select jsonb_agg(jsonb_build_object('id', zg.id, 'datum', zg.datum,
                              'termin_ref', zg.termin_ref, 'status', zg.status, 'version', zg.version,
                              'vorbereitung', zg.vorbereitung, 'freigegeben_am', zg.freigegeben_am,
                              'protokoll', case when zg.status in ('gefuehrt', 'bestaetigt', 'stellungnahme')
                                                then zg.protokoll end,
                              'gefuehrt_am', zg.gefuehrt_am, 'bestaetigt_am', zg.bestaetigt_am,
                              'stellungnahme', zg.stellungnahme, 'stellungnahme_am', zg.stellungnahme_am,
                              'erstellt_am', zg.erstellt_am, 'geaendert_am', zg.geaendert_am,
                              'archiviert', zg.archiviert_am is not null, 'korrekturen', zg.korrekturen,
                              'ziele', coalesce((select jsonb_agg(jsonb_build_object('ziel_id', l.ziel_id,
                                             'titel', z.titel, 'erstellt_am', l.erstellt_am)
                                             order by l.erstellt_am, l.ziel_id)
                                            from public.tagesbericht_zielgespraech_ziele l
                                            join public.tagesbericht_ziele z on z.id = l.ziel_id
                                           where l.gespraech_id = zg.id), '[]'::jsonb))
                              order by zg.datum, zg.erstellt_am, zg.id)
                             from public.tagesbericht_zielgespraeche zg
                            where zg.profil_id = ich), '[]'::jsonb));
    end if;
    -- D5 (20261126120000) : SES exécutions de Fristen (quelle tâche, quel jour d'échéance, quand cochée ; archivées
    -- comprises) — jamais une autre personne, jamais le porteur d'un autre jour — seulement s'il y en a : sinon, le
    -- JSON de 380000 au bit près
    if exists (select 1 from public.tagesbericht_frist_erledigt fe where fe.erledigt_von = ich) then
      v_aus := v_aus || jsonb_build_object(
        'frist_erledigungen', coalesce((select jsonb_agg(jsonb_build_object('frist_id', fe.frist_id,
                                  'thema_id', fr.thema_id, 'titel', th.titel, 'faellig_am', fe.faellig_am,
                                  'erledigt_am', fe.erledigt_am, 'archiviert', fe.archiviert_am is not null)
                                  order by fe.faellig_am, fe.erledigt_am, fe.id)
                                 from public.tagesbericht_frist_erledigt fe
                                 join public.tagesbericht_fristen fr on fr.id = fe.frist_id
                                 join public.tagesbericht_themen th on th.id = fr.thema_id
                                where fe.erledigt_von = ich), '[]'::jsonb));
    end if;
    -- Konzept-Rest B (20261126230000) : SES quittances « Gelesen und übernommen » (quelle note, quelle version, quand ;
    -- jamais le texte ni l'auteur·e de la note) et SES Rückgabe-Notizen (archivées comprises, korrekturen comprises ;
    -- jamais la fenêtre du/de la titulaire) — chacune seulement s'il y en a : sinon, le JSON de 120000 au bit près
    if exists (select 1 from public.tagesbericht_uebergabe_quittungen uq where uq.profil_id = ich) then
      v_aus := v_aus || jsonb_build_object(
        'uebergabe_quittungen', coalesce((select jsonb_agg(jsonb_build_object('uebergabe_id', uq.uebergabe_id,
                                    'funktion_id', n.funktion_id, 'funktion', f.name, 'notiz_version', uq.notiz_version,
                                    'quittiert_am', uq.quittiert_am) order by uq.quittiert_am, uq.id)
                                   from public.tagesbericht_uebergabe_quittungen uq
                                   join public.tagesbericht_uebergaben n on n.id = uq.uebergabe_id
                                   join public.tagesbericht_funktionen f on f.id = n.funktion_id
                                  where uq.profil_id = ich), '[]'::jsonb));
    end if;
    if exists (select 1 from public.tagesbericht_rueckgaben rg where rg.profil_id = ich) then
      v_aus := v_aus || jsonb_build_object(
        'rueckgaben', coalesce((select jsonb_agg(jsonb_build_object('id', rg.id, 'funktion_id', rg.funktion_id,
                          'funktion', f.name, 'text', rg.text, 'version', rg.version, 'erstellt_am', rg.erstellt_am,
                          'geaendert_am', rg.geaendert_am, 'korrekturen', rg.korrekturen,
                          'archiviert', rg.archiviert_am is not null) order by rg.erstellt_am, rg.id)
                         from public.tagesbericht_rueckgaben rg
                         join public.tagesbericht_funktionen f on f.id = rg.funktion_id
                        where rg.profil_id = ich), '[]'::jsonb));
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

-- ⑦ ---------------------------------------------------------------------------
-- tagesbericht_aufbewahrung_purgen : corps POSÉ PAR 20261126120000 MOT POUR MOT, + les accusés et les Rückgaben (Konzept-Rest B).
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
  -- G2 (20261125410000) : les dossiers Ablauf (funktion_folge) de state:ketten
  v_ketten record;
  v_kliste jsonb;
  v_kroh text;
  v_kroh_da boolean;
  v_kparse jsonb;
  v_todos jsonb;
  v_d jsonb;
  v_i bigint;
  v_pre text;
  v_fin date;
  v_beginn date;
  v_ablauf int := 0;
  v_weg bigint[] := '{}'::bigint[];
  v_neu jsonb;
  -- G2b (20261125420000) : les tâches des étapes des dossiers Ablauf effacés (state:koordination)
  v_kver bigint;
  v_wegids text[] := '{}'::text[];
  v_aufg_alle int := 0;
  v_aufg_weg int := 0;
  v_tneu jsonb;
  -- G2c (20261125430000) : le Verlauf et les rappels des dossiers Ablauf effacés
  v_vb record;
  v_varr jsonb;
  v_vneu jsonb;
  v_va int;
  v_vw int;
  v_vn int;
  v_j int;
  v_wkeys text[] := '{}'::text[];
  v_wvers bigint[] := '{}'::bigint[];
  v_wwerte text[] := '{}'::text[];
  v_akeys text[] := '{}'::text[];
  v_awerte text[] := '{}'::text[];
  v_verl_alle int := 0;
  v_verl_weg int := 0;
  v_verl_nach int := 0;
  v_arch_alle int := 0;
  v_arch_weg int := 0;
  v_arch_nach int := 0;
  v_erin_alle int := 0;
  v_erin_weg int := 0;
  v_erin_nach int := 0;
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
      public.tagesbericht_zielgespraech_ziele, public.tagesbericht_zielgespraeche,
      public.tagesbericht_auftrag_empfang,
      public.tagesbericht_frist_erledigt,
      public.tagesbericht_uebergabe_quittungen, public.tagesbericht_rueckgaben,
      public.tagesbericht_ziele, public.tagesbericht_absagen, public.tagesbericht_uebergaben, public.tagesbericht_fenster
      in share row exclusive mode;
  end if;
  -- G2 (20261125270000 ; purge 20261125410000) : un Ablauf est un dossier `funktion_folge` de state:ketten (id
  -- « funktion_folge:… »), PARMI les dossiers des autres chaînes — eux ne sont jamais touchés. Au réel, la ligne
  -- state:ketten est verrouillée (FOR UPDATE) et state:koordination partagée (FOR SHARE) jusqu'à la fin.
  -- FIN DU DÉROULÉ = le dernier fait daté de l'Ablauf, jour de Berlin : interruption (abgebrochen.am), dernière
  -- écriture du dossier (geaendertAm), relais et oui de chaque étape (schritte[].am, schritte[].freigabe.am), tâche de
  -- chaque étape (state:koordination, id kette:<dossier>:folge_<n> : erledigtAm, updatedAt) ; un Ablauf fini se clôt
  -- par la tâche de sa dernière étape. À défaut de tout fait daté : le début (eroeffnetAm). ÉCHU quand
  -- coalesce(fin, début) < grenze (la règle de R4). Une date illisible : le dossier est GARDÉ (jamais effacé à tort).
  -- state:ketten illisible : rien n'est compté ni effacé. state:koordination illisible : AUCUN Ablauf n'est effacé
  -- (les tâches peuvent porter une fin plus tardive — non lu = bloquant).
  if aus then
    select a.value, a.version into v_ketten from public.app_state a where a.key = 'state:ketten' for update;
    -- G2b (20261125420000) : state:koordination VERROUILLÉE aussi (FOR UPDATE : ses tâches d'étape peuvent partir),
    -- sa version gardée pour l'écriture ; l'ordre des verrous : state:ketten, puis state:koordination
    select a.version into v_kver from public.app_state a where a.key = 'state:koordination' for update;
    perform 1 from public.app_state a where a.key = 'state:koordination' for share;
  else
    select a.value, a.version into v_ketten from public.app_state a where a.key = 'state:ketten';
  end if;
  begin
    v_kliste := coalesce(nullif(v_ketten.value, ''), '[]')::jsonb;
  exception when others then
    v_kliste := null;
  end;
  if jsonb_typeof(v_kliste) is distinct from 'array' then
    v_kliste := null;
  end if;
  select a.value, true into v_kroh, v_kroh_da from public.app_state a where a.key = 'state:koordination';
  if coalesce(v_kroh_da, false) is false or coalesce(v_kroh, '') = '' then
    v_todos := '[]'::jsonb;
  else
    begin
      v_kparse := v_kroh::jsonb;
    exception when others then
      v_kparse := null;
    end;
    v_todos := case when jsonb_typeof(v_kparse) = 'object' then coalesce(v_kparse -> 'todos', '[]'::jsonb) end;
    if jsonb_typeof(v_todos) is distinct from 'array' then
      v_todos := null;
    end if;
  end if;
  if v_kliste is not null then
    for v_d, v_i in select o.d, o.i from jsonb_array_elements(v_kliste) with ordinality o(d, i) loop
      continue when jsonb_typeof(v_d) is distinct from 'object' or v_d ->> 'kette' is distinct from 'funktion_folge'
        or left(coalesce(v_d ->> 'id', ''), 15) <> 'funktion_folge:';
      v_ablauf := v_ablauf + 1;
      continue when v_todos is null;
      v_pre := 'kette:' || (v_d ->> 'id') || ':folge_';
      begin
        with stempel(t) as (
          select v_d #>> '{abgebrochen,am}'
          union all select v_d ->> 'geaendertAm'
          union all select s.value ->> 'am' from jsonb_array_elements(
            case when jsonb_typeof(v_d -> 'schritte') = 'array' then v_d -> 'schritte' else '[]'::jsonb end) s(value)
          union all select s.value #>> '{freigabe,am}' from jsonb_array_elements(
            case when jsonb_typeof(v_d -> 'schritte') = 'array' then v_d -> 'schritte' else '[]'::jsonb end) s(value)
          union all select x.t from jsonb_array_elements(v_todos) a(value)
            cross join lateral (values (a.value ->> 'erledigtAm'), (a.value ->> 'updatedAt')) x(t)
           where jsonb_typeof(a.value) = 'object' and left(coalesce(a.value ->> 'id', ''), length(v_pre)) = v_pre
             and substr(a.value ->> 'id', length(v_pre) + 1) ~ '^[0-9]+$'
        )
        select max((st.t::timestamptz at time zone 'Europe/Berlin')::date) into v_fin
          from stempel st where st.t is not null and btrim(st.t) <> '';
        v_beginn := case when coalesce(btrim(v_d ->> 'eroeffnetAm'), '') <> ''
                         then ((v_d ->> 'eroeffnetAm')::timestamptz at time zone 'Europe/Berlin')::date end;
      exception when others then
        continue;   -- une date illisible : le dossier est gardé
      end;
      if coalesce(v_fin, v_beginn) < grenze then
        v_weg := v_weg || v_i;
      end if;
    end loop;
  end if;
  -- E : les objectifs échus (bis < grenze), SAUF ceux qu'un objectif gardé cite (folgt_auf) ou qu'une entrée gardée
  -- cite (ziel_id) — fermeture récursive ; rien n'est réécrit pour en libérer un
  -- E4 (20261125300000 ; purge 20261125360000) : ni ceux qu'un entretien GARDÉ cite (zielgespraech_ziele.ziel_id)
  with recursive bleibt(id) as (
    select x.id from public.tagesbericht_ziele x
     where x.bis >= grenze
        or exists (select 1 from public.tagesbericht_eintraege e join public.tagesbericht_tage g on g.id = e.tag_id
                    where e.ziel_id = x.id and g.datum >= grenze)
        or exists (select 1 from public.tagesbericht_zielgespraech_ziele l join public.tagesbericht_zielgespraeche zg
                     on zg.id = l.gespraech_id where l.ziel_id = x.id and zg.datum >= grenze)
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
           'tagesbericht_zielgespraech_ziele', (select count(*) from public.tagesbericht_zielgespraech_ziele),
           'tagesbericht_zielgespraeche', (select count(*) from public.tagesbericht_zielgespraeche),
           'tagesbericht_auftrag_empfang', (select count(*) from public.tagesbericht_auftrag_empfang),
           'tagesbericht_frist_erledigt', (select count(*) from public.tagesbericht_frist_erledigt),
           'tagesbericht_uebergabe_quittungen', (select count(*) from public.tagesbericht_uebergabe_quittungen),
           'tagesbericht_rueckgaben', (select count(*) from public.tagesbericht_rueckgaben),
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
           'tagesbericht_zielgespraech_ziele', (select count(*) from public.tagesbericht_zielgespraech_ziele l
                                                  join public.tagesbericht_zielgespraeche zg on zg.id = l.gespraech_id
                                                 where zg.datum < grenze),
           'tagesbericht_zielgespraeche', (select count(*) from public.tagesbericht_zielgespraeche zg where zg.datum < grenze),
           'tagesbericht_auftrag_empfang', (select count(*) from public.tagesbericht_auftrag_empfang r where r.datum < grenze),
           'tagesbericht_frist_erledigt', (select count(*) from public.tagesbericht_frist_erledigt r where r.faellig_am < grenze),
           'tagesbericht_uebergabe_quittungen', (select count(*) from public.tagesbericht_uebergabe_quittungen uq
                                                   join public.tagesbericht_uebergaben u on u.id = uq.uebergabe_id
                                                   join public.tagesbericht_fenster w on w.id = u.fenster_id
                                                  where coalesce(w.bis, (w.archiviert_am at time zone 'Europe/Berlin')::date) < grenze
                                                     or coalesce(w.bis, w.von) < grenze),
           'tagesbericht_rueckgaben', (select count(*) from public.tagesbericht_rueckgaben rg
                                         join public.tagesbericht_fenster w on w.id = rg.fenster_id
                                        where coalesce(w.bis, (w.archiviert_am at time zone 'Europe/Berlin')::date) < grenze
                                           or coalesce(w.bis, w.von) < grenze),
           'tagesbericht_ziele', cardinality(v_ziele),
           'tagesbericht_absagen', (select count(*) from public.tagesbericht_absagen r where r.datum < grenze),
           'tagesbericht_uebergaben', (select count(*) from public.tagesbericht_uebergaben u
                                         join public.tagesbericht_fenster w on w.id = u.fenster_id
                                        where coalesce(w.bis, (w.archiviert_am at time zone 'Europe/Berlin')::date) < grenze
                                           or coalesce(w.bis, w.von) < grenze),
           'tagesbericht_fenster', (select count(*) from public.tagesbericht_fenster r where coalesce(r.bis, r.von) < grenze))
    into vorher, faellig;
  vorher := vorher || jsonb_build_object('tagesbericht_ablauf_dossiers', v_ablauf);
  faellig := faellig || jsonb_build_object('tagesbericht_ablauf_dossiers', cardinality(v_weg));
  -- G2b (20261125420000) : les TÂCHES des étapes des dossiers effacés par CE lancement (v_weg) — id
  -- « kette:<dossier>:folge_<n> » (folgeAufgabeId, src/modules/tagesbericht/ablauf.js), exactement celles qui ont
  -- daté leur fin ci-dessus (même préfixe, même suffixe numérique) : toutes antérieures à la limite. Un id de dossier
  -- qu'une entrée GARDÉE de state:ketten porte encore ne libère aucune tâche. Les autres tâches restent.
  -- Comptés : vorher = toutes les tâches d'étape d'Ablauf (kette:funktion_folge:…:folge_<n>), faellig = celles des
  -- dossiers effacés. state:koordination absente, illisible, ou todos null : 0 (v_todos vide ou nul, rien effacé).
  if cardinality(v_weg) > 0 then
    select coalesce(array_agg(distinct o.d ->> 'id'), '{}'::text[]) into v_wegids
      from jsonb_array_elements(v_kliste) with ordinality o(d, i)
     where o.i = any (v_weg)
       and not exists (select 1 from jsonb_array_elements(v_kliste) with ordinality b(d, i)
                        where not (b.i = any (v_weg)) and jsonb_typeof(b.d) = 'object' and b.d ->> 'id' = o.d ->> 'id');
  end if;
  select count(*) filter (where coalesce(a.value ->> 'id', '') ~ '^kette:funktion_folge:.*:folge_[0-9]+$'),
         count(*) filter (where jsonb_typeof(a.value) = 'object' and exists (select 1 from unnest(v_wegids) w(id)
          where left(coalesce(a.value ->> 'id', ''), length('kette:' || w.id || ':folge_')) = 'kette:' || w.id || ':folge_'
            and substr(a.value ->> 'id', length('kette:' || w.id || ':folge_') + 1) ~ '^[0-9]+$'))
    into v_aufg_alle, v_aufg_weg
    from jsonb_array_elements(case when jsonb_typeof(v_todos) = 'array' then v_todos else '[]'::jsonb end) a(value)
   where jsonb_typeof(a.value) = 'object';
  vorher := vorher || jsonb_build_object('tagesbericht_ablauf_aufgaben', v_aufg_alle);
  faellig := faellig || jsonb_build_object('tagesbericht_ablauf_aufgaben', v_aufg_weg);
  -- G2c (20261125430000) : le VERLAUF des dossiers effacés par CE lancement (v_wegids, ceux de G2b), et lui seul —
  -- extension NOMMÉE et ÉTROITE de l'exception de DELETE. Une entrée du Verlauf part quand elle porte sur un de ces
  -- dossiers ou sur une tâche de ses étapes :
  --  · aktion kette_* et ref = l'id du dossier (eroeffnet, kontext_geaendert, schritt_freigegeben, schritt_blockiert,
  --    schritt_erledigt, schritt_fehlgeschlagen, schritt_zurueckgezogen, abgebrochen — src/lib/ketten/repository.js) ;
  --  · aktion aufgabe_* et ref = « kette:<dossier>:folge_<n> » (angelegt, geaendert, status_geaendert, blockiert,
  --    unzureichend, erinnert, erinnerung_zurueckgenommen, nachricht_gesendet, geloescht, organisation_*, … —
  --    koordination/repository.js, todo/repository.js) ;
  --  · aufgabe_erinnert sans ref dont TOUTES les tâches (details.aufgaben) sont de ces dossiers ; un rappel groupé qui
  --    nomme aussi une autre tâche RESTE (il est aussi celui de l'autre tâche).
  -- Où : les tranches du journal dans app_state (state:eventlog, state:eventlog_tag_*, state:eventlog_archiv,
  -- state:eventlog_archiv_tag_*), et leur copie archiv.eventlog_kv_tage (une tranche évincée n'est que là) ; seules
  -- les tranches qui contiennent « funktion_folge: » sont lues. La table public.event_log n'est PAS touchée (S2 la
  -- purge à 6 mois, et la chaîne audit_kette interdit d'en retirer une ligne).
  -- Avec eux : les rappels de ces tâches (state:aufgabenerinnerung, state:aufgabenerinnerung-zurueck : clé = id de
  -- tâche ; des données des tâches effacées par G2b). Les avis (public.notifications, state:notifv2) NE sont PAS
  -- touchés : l'autorisation de la propriétaire ne les couvre pas (décision M8) ; ils suivent leur règle (S2).
  -- Comptés (des nombres) : vorher = ce qui porte sur un Ablauf quelconque, faellig = ce qui porte sur un dossier
  -- effacé. PRUDENCE : une valeur absente, illisible ou d'une autre forme compte 0 et n'est jamais écrite.
  -- VERROUS (au réel, après state:ketten et state:koordination) : les deux registres de rappels, les tranches du
  -- journal (ordre des clés), leur copie d'archive ; chaque clé d'app_state écrite l'est sous sa version lue
  -- (version + 1, PT409).
  if aus then
    perform 1 from public.app_state a
     where a.key in ('state:aufgabenerinnerung', 'state:aufgabenerinnerung-zurueck')
     order by a.key for update;
    if cardinality(v_wegids) > 0 then
      perform 1 from public.app_state a
       where (a.key in ('state:eventlog', 'state:eventlog_archiv') or a.key like 'state:eventlog\_tag\_%'
              or a.key like 'state:eventlog\_archiv\_tag\_%')
         and strpos(coalesce(a.value, ''), 'funktion_folge:') > 0
       order by a.key for update;
      if to_regclass('archiv.eventlog_kv_tage') is not null then
        perform 1 from archiv.eventlog_kv_tage e
         where e.key like 'state:eventlog\_archiv\_tag\_%' and strpos(coalesce(e.value, ''), 'funktion_folge:') > 0
         order by e.key for update;
      end if;
    end if;
  end if;
  -- les deux registres de rappels : { <id de tâche> : <jour> }
  for v_vb in select a.key, a.value, a.version from public.app_state a
               where a.key in ('state:aufgabenerinnerung', 'state:aufgabenerinnerung-zurueck') order by a.key loop
    begin
      v_varr := nullif(v_vb.value, '')::jsonb;
    exception when others then
      continue;   -- illisible : 0
    end;
    continue when jsonb_typeof(v_varr) is distinct from 'object';
    select count(*) filter (where left(coalesce(substring(o.key from '^kette:(.*):folge_[0-9]+$'), ''), 15) = 'funktion_folge:'),
           count(*) filter (where coalesce(substring(o.key from '^kette:(.*):folge_[0-9]+$') = any (v_wegids), false)),
           coalesce(jsonb_object_agg(o.key, o.value) filter (where not coalesce(substring(o.key from '^kette:(.*):folge_[0-9]+$') = any (v_wegids), false)),
                    '{}'::jsonb)
      into v_va, v_vw, v_vneu
      from jsonb_each(v_varr) o;
    v_erin_alle := v_erin_alle + v_va;
    v_erin_weg := v_erin_weg + v_vw;
    v_erin_nach := v_erin_nach + (select count(*)::int from jsonb_object_keys(v_vneu) o(key)
                                   where left(coalesce(substring(o.key from '^kette:(.*):folge_[0-9]+$'), ''), 15) = 'funktion_folge:');
    if v_vw > 0 then
      v_wkeys := v_wkeys || v_vb.key::text; v_wvers := v_wvers || v_vb.version::bigint; v_wwerte := v_wwerte || v_vneu::text;
    end if;
  end loop;
  -- le Verlauf dans app_state : chaque tranche est un tableau d'entrées ; un renvoi (tranche évincée) n'en est pas un
  for v_vb in select a.key, a.value, a.version from public.app_state a
               where (a.key in ('state:eventlog', 'state:eventlog_archiv') or a.key like 'state:eventlog\_tag\_%'
              or a.key like 'state:eventlog\_archiv\_tag\_%')
                 and strpos(coalesce(a.value, ''), 'funktion_folge:') > 0
               order by a.key loop
    begin
      v_varr := v_vb.value::jsonb;
    exception when others then
      continue;   -- illisible : 0
    end;
    continue when jsonb_typeof(v_varr) is distinct from 'array';
    select count(*) filter (where z.a), count(*) filter (where z.w),
           coalesce(jsonb_agg(x.e order by x.i) filter (where not z.w), '[]'::jsonb)
      into v_va, v_vw, v_vneu
      from jsonb_array_elements(v_varr) with ordinality x(e, i)
      cross join lateral (select jsonb_typeof(x.e) = 'object' and (
          (x.e ->> 'aktion' like 'kette\_%' and left(coalesce(x.e ->> 'ref', ''), 15) = 'funktion_folge:')
          or (x.e ->> 'aktion' like 'aufgabe\_%'
              and left(coalesce(substring(x.e ->> 'ref' from '^kette:(.*):folge_[0-9]+$'), ''), 15) = 'funktion_folge:')
          or (x.e ->> 'aktion' = 'aufgabe_erinnert' and x.e ->> 'ref' is null
              and jsonb_typeof(x.e #> '{details,aufgaben}') = 'array' and jsonb_array_length(x.e #> '{details,aufgaben}') > 0
              and not exists (select 1 from jsonb_array_elements(x.e #> '{details,aufgaben}') t(v)
                               where left(coalesce(substring(t.v #>> '{}' from '^kette:(.*):folge_[0-9]+$'), ''), 15)
                                     <> 'funktion_folge:'))) as a,
        coalesce(jsonb_typeof(x.e) = 'object' and (
          (x.e ->> 'aktion' like 'kette\_%' and x.e ->> 'ref' = any (v_wegids))
          or (x.e ->> 'aktion' like 'aufgabe\_%' and substring(x.e ->> 'ref' from '^kette:(.*):folge_[0-9]+$') = any (v_wegids))
          or (x.e ->> 'aktion' = 'aufgabe_erinnert' and x.e ->> 'ref' is null
              and jsonb_typeof(x.e #> '{details,aufgaben}') = 'array' and jsonb_array_length(x.e #> '{details,aufgaben}') > 0
              and not exists (select 1 from jsonb_array_elements(x.e #> '{details,aufgaben}') t(v)
                               where (substring(t.v #>> '{}' from '^kette:(.*):folge_[0-9]+$') = any (v_wegids)) is not true))), false) as w) z;
    v_verl_alle := v_verl_alle + v_va;
    v_verl_weg := v_verl_weg + v_vw;
    v_verl_nach := v_verl_nach + (select count(*)::int from jsonb_array_elements(v_vneu) x(e) where jsonb_typeof(x.e) = 'object' and (
          (x.e ->> 'aktion' like 'kette\_%' and left(coalesce(x.e ->> 'ref', ''), 15) = 'funktion_folge:')
          or (x.e ->> 'aktion' like 'aufgabe\_%'
              and left(coalesce(substring(x.e ->> 'ref' from '^kette:(.*):folge_[0-9]+$'), ''), 15) = 'funktion_folge:')
          or (x.e ->> 'aktion' = 'aufgabe_erinnert' and x.e ->> 'ref' is null
              and jsonb_typeof(x.e #> '{details,aufgaben}') = 'array' and jsonb_array_length(x.e #> '{details,aufgaben}') > 0
              and not exists (select 1 from jsonb_array_elements(x.e #> '{details,aufgaben}') t(v)
                               where left(coalesce(substring(t.v #>> '{}' from '^kette:(.*):folge_[0-9]+$'), ''), 15)
                                     <> 'funktion_folge:'))));
    if v_vw > 0 then
      v_wkeys := v_wkeys || v_vb.key::text; v_wvers := v_wvers || v_vb.version::bigint; v_wwerte := v_wwerte || v_vneu::text;
    end if;
  end loop;
  -- la copie d'archive des tranches (archiv.eventlog_kv_tage, H6/T20) : même règle, même tableau
  if to_regclass('archiv.eventlog_kv_tage') is not null then
    for v_vb in select e.key, e.value from archiv.eventlog_kv_tage e
                 where e.key like 'state:eventlog\_archiv\_tag\_%' and strpos(coalesce(e.value, ''), 'funktion_folge:') > 0
                 order by e.key loop
      begin
        v_varr := v_vb.value::jsonb;
      exception when others then
        continue;   -- illisible : 0
      end;
      continue when jsonb_typeof(v_varr) is distinct from 'array';
      select count(*) filter (where z.a), count(*) filter (where z.w),
             coalesce(jsonb_agg(x.e order by x.i) filter (where not z.w), '[]'::jsonb)
        into v_va, v_vw, v_vneu
        from jsonb_array_elements(v_varr) with ordinality x(e, i)
        cross join lateral (select jsonb_typeof(x.e) = 'object' and (
          (x.e ->> 'aktion' like 'kette\_%' and left(coalesce(x.e ->> 'ref', ''), 15) = 'funktion_folge:')
          or (x.e ->> 'aktion' like 'aufgabe\_%'
              and left(coalesce(substring(x.e ->> 'ref' from '^kette:(.*):folge_[0-9]+$'), ''), 15) = 'funktion_folge:')
          or (x.e ->> 'aktion' = 'aufgabe_erinnert' and x.e ->> 'ref' is null
              and jsonb_typeof(x.e #> '{details,aufgaben}') = 'array' and jsonb_array_length(x.e #> '{details,aufgaben}') > 0
              and not exists (select 1 from jsonb_array_elements(x.e #> '{details,aufgaben}') t(v)
                               where left(coalesce(substring(t.v #>> '{}' from '^kette:(.*):folge_[0-9]+$'), ''), 15)
                                     <> 'funktion_folge:'))) as a,
          coalesce(jsonb_typeof(x.e) = 'object' and (
          (x.e ->> 'aktion' like 'kette\_%' and x.e ->> 'ref' = any (v_wegids))
          or (x.e ->> 'aktion' like 'aufgabe\_%' and substring(x.e ->> 'ref' from '^kette:(.*):folge_[0-9]+$') = any (v_wegids))
          or (x.e ->> 'aktion' = 'aufgabe_erinnert' and x.e ->> 'ref' is null
              and jsonb_typeof(x.e #> '{details,aufgaben}') = 'array' and jsonb_array_length(x.e #> '{details,aufgaben}') > 0
              and not exists (select 1 from jsonb_array_elements(x.e #> '{details,aufgaben}') t(v)
                               where (substring(t.v #>> '{}' from '^kette:(.*):folge_[0-9]+$') = any (v_wegids)) is not true))), false) as w) z;
      v_arch_alle := v_arch_alle + v_va;
      v_arch_weg := v_arch_weg + v_vw;
      v_arch_nach := v_arch_nach + (select count(*)::int from jsonb_array_elements(v_vneu) x(e) where jsonb_typeof(x.e) = 'object' and (
          (x.e ->> 'aktion' like 'kette\_%' and left(coalesce(x.e ->> 'ref', ''), 15) = 'funktion_folge:')
          or (x.e ->> 'aktion' like 'aufgabe\_%'
              and left(coalesce(substring(x.e ->> 'ref' from '^kette:(.*):folge_[0-9]+$'), ''), 15) = 'funktion_folge:')
          or (x.e ->> 'aktion' = 'aufgabe_erinnert' and x.e ->> 'ref' is null
              and jsonb_typeof(x.e #> '{details,aufgaben}') = 'array' and jsonb_array_length(x.e #> '{details,aufgaben}') > 0
              and not exists (select 1 from jsonb_array_elements(x.e #> '{details,aufgaben}') t(v)
                               where left(coalesce(substring(t.v #>> '{}' from '^kette:(.*):folge_[0-9]+$'), ''), 15)
                                     <> 'funktion_folge:'))));
      if v_vw > 0 then
        v_akeys := v_akeys || v_vb.key::text; v_awerte := v_awerte || v_vneu::text;
      end if;
    end loop;
  end if;
  vorher := vorher || jsonb_build_object('tagesbericht_ablauf_verlauf', v_verl_alle,
    'tagesbericht_ablauf_verlauf_archiv', v_arch_alle, 'tagesbericht_ablauf_erinnerungen', v_erin_alle);
  faellig := faellig || jsonb_build_object('tagesbericht_ablauf_verlauf', v_verl_weg,
    'tagesbericht_ablauf_verlauf_archiv', v_arch_weg, 'tagesbericht_ablauf_erinnerungen', v_erin_weg);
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
    -- E4 (20261125300000 ; purge 20261125360000) : un entretien est échu quand son jour (datum) est avant grenze ;
    -- ses liens partent AVANT lui (gespraech_id) et AVANT les objectifs (ziel_id → ziele, sans ON DELETE) ;
    -- un objectif cité par un entretien gardé est dans `bleibt` : jamais 23503
    delete from public.tagesbericht_zielgespraech_ziele l using public.tagesbericht_zielgespraeche zg
     where zg.id = l.gespraech_id and zg.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_zielgespraech_ziele', n);
    delete from public.tagesbericht_zielgespraeche zg where zg.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_zielgespraeche', n);
    -- G1 (20261125260000 ; purge 20261125370000) : le journal de réception (qui a quittancé quel Auftrag, quel jour)
    -- est échu quand son jour (datum) est avant grenze ; aucune table ne le cite ; l'Auftrag lui-même reste
    delete from public.tagesbericht_auftrag_empfang r where r.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_auftrag_empfang', n);
    -- D5 (20261126120000) : une exécution de Frist est échue quand son jour d'échéance (faellig_am) est avant
    -- grenze ; aucune table ne la cite ; la règle (tagesbericht_fristen, sans donnée de personne) reste
    delete from public.tagesbericht_frist_erledigt r where r.faellig_am < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_frist_erledigt', n);
    delete from public.tagesbericht_ziele r where r.id = any (v_ziele);
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_ziele', n);
    delete from public.tagesbericht_absagen r where r.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_absagen', n);
    -- D4 : les Übergabe-Notizen échues AVANT les fenêtres (clé étrangère uebergaben.fenster_id → fenster, sans
    -- ON DELETE) ; toute fenêtre échue (bis < grenze) a ses notes échues aussi (dernier jour = bis)
    -- R4 (20261125390000) : une fenêtre sans fin est échue 3 ans après son DÉBUT (coalesce(bis, von) < grenze) ;
    -- ses notes partent avec elle, quelle que soit leur règle d'avant (aucune fenêtre effacée ne garde de note)
    -- Konzept-Rest B (20261126230000) : les quittances « Gelesen und übernommen » partent AVEC leur note, AVANT elle
    -- (clé étrangère uebergabe_quittungen.uebergabe_id → uebergaben, sans ON DELETE) : la règle de la note (sa fenêtre)
    delete from public.tagesbericht_uebergabe_quittungen uq using public.tagesbericht_uebergaben u, public.tagesbericht_fenster w
     where u.id = uq.uebergabe_id and w.id = u.fenster_id
       and (coalesce(w.bis, (w.archiviert_am at time zone 'Europe/Berlin')::date) < grenze or coalesce(w.bis, w.von) < grenze);
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_uebergabe_quittungen', n);
    delete from public.tagesbericht_uebergaben u using public.tagesbericht_fenster w
     where w.id = u.fenster_id and (coalesce(w.bis, (w.archiviert_am at time zone 'Europe/Berlin')::date) < grenze
                                    or coalesce(w.bis, w.von) < grenze);
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_uebergaben', n);
    -- Konzept-Rest B (20261126230000) : une Rückgabe-Notiz est échue comme une Übergabe-Notiz (le dernier jour de sa
    -- fenêtre) et part AVANT les fenêtres (clé étrangère rueckgaben.fenster_id → fenster, sans ON DELETE)
    delete from public.tagesbericht_rueckgaben rg using public.tagesbericht_fenster w
     where w.id = rg.fenster_id and (coalesce(w.bis, (w.archiviert_am at time zone 'Europe/Berlin')::date) < grenze
                                     or coalesce(w.bis, w.von) < grenze);
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_rueckgaben', n);
    delete from public.tagesbericht_fenster r where coalesce(r.bis, r.von) < grenze;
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
      'tagesbericht_zielgespraech_ziele', (select count(*) from public.tagesbericht_zielgespraech_ziele),
      'tagesbericht_zielgespraeche', (select count(*) from public.tagesbericht_zielgespraeche),
      'tagesbericht_auftrag_empfang', (select count(*) from public.tagesbericht_auftrag_empfang),
      'tagesbericht_frist_erledigt', (select count(*) from public.tagesbericht_frist_erledigt),
      'tagesbericht_uebergabe_quittungen', (select count(*) from public.tagesbericht_uebergabe_quittungen),
      'tagesbericht_rueckgaben', (select count(*) from public.tagesbericht_rueckgaben),
      'tagesbericht_ziele', (select count(*) from public.tagesbericht_ziele),
      'tagesbericht_absagen', (select count(*) from public.tagesbericht_absagen),
      'tagesbericht_uebergaben', (select count(*) from public.tagesbericht_uebergaben),
      'tagesbericht_fenster', (select count(*) from public.tagesbericht_fenster));
    -- G2 (20261125410000) : les dossiers Ablauf échus quittent state:ketten, et eux seuls ; les autres entrées
    -- restent, dans leur ordre ; une version de plus (un client qui écrivait sur l'ancienne recharge)
    if cardinality(v_weg) > 0 then
      select coalesce(jsonb_agg(o.d order by o.i), '[]'::jsonb) into v_neu
        from jsonb_array_elements(v_kliste) with ordinality o(d, i) where not (o.i = any (v_weg));
      update public.app_state
         set value = v_neu::text, version = coalesce(v_ketten.version, 0) + 1, updated_at = now()
       where key = 'state:ketten' and version is not distinct from v_ketten.version;
      if not found then
        raise exception 'Ein anderes Gerät war schneller — nichts gelöscht' using errcode = 'PT409';
      end if;
    end if;
    geloescht := geloescht || jsonb_build_object('tagesbericht_ablauf_dossiers', cardinality(v_weg));
    nachher := nachher || jsonb_build_object('tagesbericht_ablauf_dossiers',
      (select count(*) from jsonb_array_elements(coalesce(v_neu, v_kliste, '[]'::jsonb)) o(d)
        where jsonb_typeof(o.d) = 'object' and o.d ->> 'kette' = 'funktion_folge'
          and left(coalesce(o.d ->> 'id', ''), 15) = 'funktion_folge:'));
    -- G2b (20261125420000) : les tâches des étapes des dossiers effacés quittent state:koordination, ELLES SEULES ;
    -- les autres tâches restent, dans leur ordre, et toutes les autres parts de la clé (ziele, berichte, …) aussi ;
    -- une version de plus, sous la version lue FOR UPDATE (un client qui écrivait sur l'ancienne recharge) ; PT409
    if v_aufg_weg > 0 then
      select coalesce(jsonb_agg(a.value order by a.i), '[]'::jsonb) into v_tneu
        from jsonb_array_elements(v_todos) with ordinality a(value, i)
       where not coalesce(jsonb_typeof(a.value) = 'object' and exists (select 1 from unnest(v_wegids) w(id)
             where left(coalesce(a.value ->> 'id', ''), length('kette:' || w.id || ':folge_')) = 'kette:' || w.id || ':folge_'
               and substr(a.value ->> 'id', length('kette:' || w.id || ':folge_') + 1) ~ '^[0-9]+$'), false);
      update public.app_state
         set value = jsonb_set(v_kparse, '{todos}', v_tneu)::text, version = coalesce(v_kver, 0) + 1, updated_at = now()
       where key = 'state:koordination' and version is not distinct from v_kver;
      if not found then
        raise exception 'Ein anderes Gerät war schneller — nichts gelöscht' using errcode = 'PT409';
      end if;
    end if;
    geloescht := geloescht || jsonb_build_object('tagesbericht_ablauf_aufgaben', v_aufg_weg);
    nachher := nachher || jsonb_build_object('tagesbericht_ablauf_aufgaben',
      (select count(*) from jsonb_array_elements(case when jsonb_typeof(coalesce(v_tneu, v_todos)) = 'array'
                                                      then coalesce(v_tneu, v_todos) else '[]'::jsonb end) a(value)
        where jsonb_typeof(a.value) = 'object' and coalesce(a.value ->> 'id', '') ~ '^kette:funktion_folge:.*:folge_[0-9]+$'));
    -- G2c (20261125430000) : le Verlauf et les rappels des dossiers effacés partent, EUX SEULS ; chaque clé
    -- d'app_state sous sa version lue FOR UPDATE (version + 1 ; PT409 si elle a bougé) ; les autres entrées restent,
    -- dans leur ordre ; la copie d'archive suit sa tranche
    for v_j in 1 .. coalesce(array_length(v_wkeys, 1), 0) loop
      update public.app_state
         set value = v_wwerte[v_j], version = coalesce(v_wvers[v_j], 0) + 1, updated_at = now()
       where key = v_wkeys[v_j] and version is not distinct from v_wvers[v_j];
      if not found then
        raise exception 'Ein anderes Gerät war schneller — nichts gelöscht' using errcode = 'PT409';
      end if;
    end loop;
    for v_j in 1 .. coalesce(array_length(v_akeys, 1), 0) loop
      update archiv.eventlog_kv_tage
         set value = v_awerte[v_j], octets = octet_length(v_awerte[v_j]), md5 = md5(v_awerte[v_j])
       where key = v_akeys[v_j];
    end loop;
    geloescht := geloescht || jsonb_build_object('tagesbericht_ablauf_verlauf', v_verl_weg,
      'tagesbericht_ablauf_verlauf_archiv', v_arch_weg, 'tagesbericht_ablauf_erinnerungen', v_erin_weg);
    nachher := nachher || jsonb_build_object('tagesbericht_ablauf_verlauf', v_verl_nach,
      'tagesbericht_ablauf_verlauf_archiv', v_arch_nach, 'tagesbericht_ablauf_erinnerungen', v_erin_nach);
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
  'Tagesbericht A+ (Q5) + A+3 : Aufbewahrungslöschung, GESCHLOSSENE LISTE (tagesbericht_eintraege, _tage, _erinnerungen, _rueckmeldungen, _faden_gelesen, _gf_punkte, _weitergaben, _ziel_messpunkte, _ziel_schritte, _zielgespraech_ziele, _zielgespraeche, _auftrag_empfang, _ziele, _absagen, _fenster, _uebergaben — D4 20261125320000, vor _fenster gelöscht ; E4 20261125360000 : Zielgespräch mit datum vor der Grenze, Verknüpfungen zuerst, vor _ziele ; ein von einem behaltenen Zielgespräch zitiertes Ziel bleibt ; G1 20261125370000 : Empfangsjournal mit datum vor der Grenze, der Auftrag bleibt ; R4 20261125390000 : ein Fenster ohne bis (bis auf Weiteres) mit von vor der Grenze, samt seinen Übergabe-Notizen ; G2 20261125410000 : Ablauf-Dossiers (funktion_folge in state:ketten, sonst nichts dort) mit Ende vor der Grenze — Ende = letzte datierte Tatsache des Ablaufs, sonst sein Beginn ; G2b 20261125420000 : mit jedem gelöschten Ablauf-Dossier die Aufgaben seiner Schritte (state:koordination, kette:<Dossier>:folge_<n>), sonst keine Aufgabe ; G2c 20261125430000 : mit jedem gelöschten Ablauf-Dossier seine Verlaufseinträge (kette_* zum Dossier, aufgabe_* zu seinen Aufgaben ; state:eventlog*, archiv.eventlog_kv_tage — nicht event_log), und die Erinnerungen seiner Aufgaben (state:aufgabenerinnerung, -zurueck) ; keine Benachrichtigung ; D5 20261126120000 : Frist-Erledigungen (tagesbericht_frist_erledigt) mit faellig_am vor der Grenze, die Frist-Regel bleibt ; Konzept-Rest B 20261126230000 : Quittungen „Gelesen und übernommen“ mit ihrer Übergabe-Notiz (vor _uebergaben) und Rückgabe-Notizen nach der Regel der Übergabe-Notiz (vor _fenster)), Tag des Jahres J bis 31.12.(J+3); Übergabe-Notiz: letzter Tag ihres Fensters. Standard: Probelauf (ohne Sperre). Echt nur mit read_from tagesbericht:aufbewahrung_loeschen = an. Stichtag 01.01.2026 bis heute. Nur service_role.';
revoke all on function public.tagesbericht_aufbewahrung_purgen(date, boolean) from public, anon, authenticated;
grant execute on function public.tagesbericht_aufbewahrung_purgen(date, boolean) to service_role;
