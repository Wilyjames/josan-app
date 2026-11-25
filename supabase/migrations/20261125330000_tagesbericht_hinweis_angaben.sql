-- =============================================================================
-- 20261125330000 · TAGESBERICHT — A+2b : DIE ANGABEN DES DATENSCHUTZHINWEISES (Art. 13 DSGVO) IN DER APP.
-- Décision du propriétaire (24.11 / 25.11) : la Geschäftsführung remplit les trous du texte Art. 13 DANS
-- L'APP ; la clé tagesbericht:datenschutz ne passe « an » qu'ensuite. Jusqu'ici les trous étaient des
-- constantes du code (src/modules/tagesbericht/konstanten.js, HINWEIS_TEXT « [… von der Geschäftsführung
-- einzutragen] ») : la GF ne pouvait pas les remplir, la clé ne pouvait jamais passer « an ».
-- Lu ligne à ligne contre 20261124210000 (posée en prod, INCHANGÉE), 20261125100000 (INCHANGÉE) et
-- 20261125120000 (la règle PT409, INCHANGÉE).
-- =============================================================================
-- CE QUE CE FICHIER POSE (rejouable ; AUCUNE donnée existante touchée ; AUCUN droit neuf ou retiré ;
-- AUCUN DELETE ; AUCUNE écriture dans event_log ni app_state ; AUCUNE migration existante modifiée) :
--  ① public.tagesbericht_hinweis_angaben : UNE ligne pour le bureau (id = 1). Une colonne par trou du texte :
--    verantwortlich (Unternehmen, Anschrift), kontakt, auftragsverarbeiter (KI-Dienstleister et contrat
--    Art. 28), rechtsgrundlagen (le vermerk de la vérification), freigabe (la ligne de signature, en texte)
--    et freigabe_am (sa date) ; version (le conflit), fassung (la Fassung du Hinweis), korrekturen (la règle
--    de la maison : l'ANCIENNE valeur est gardée — { feld, vorher, am, version, durch:'leitung' }, jamais un
--    uuid), geaendert_am. Jamais une chaîne vide (null = trou). RLS ACTIVÉE, AUCUNE policy, tout REVOKÉ
--    (seules les RPC ci-dessous y vont) ; classe « betrieb ». Jamais de DELETE.
--  ② tagesbericht_hinweis_fassung() (20261125100000 : « select 1 ») est RECRÉÉE : elle lit la fassung de la
--    ligne ; pas de ligne = 1 (= HINWEIS_FASSUNG de konstanten.js, qui n'est plus qu'une valeur par défaut).
--    tagesbericht_hinweis_lesen / _bestaetigen (INCHANGÉES) l'appellent : une Fassung neuve = la carte
--    revient chez chacun.
--  ③ RPC (EXECUTE à authenticated et service_role ; jamais anon). Elles ne demandent QUE la clé
--    tagesbericht:modul (par tagesbericht_konto(), EXISTANTE : module, anon, profil inactif, Mitarbeiter,
--    compte non bureau → 42501) — PAS tagesbericht:datenschutz : la GF remplit AVANT l'allumage.
--    · tagesbericht_hinweis_angaben_lesen()  → { felder, version, fassung, vollstaendig, geaendert_am }
--      (tout compte du module : le texte est montré à chacun quand la clé datenschutz est « an »).
--    · tagesbericht_hinweis_angaben_schreiben(p_felder jsonb, p_version int) : la LEITUNG seule
--      (sonder.vollzugriff, droit EXISTANT ; un compte bureau → 42501). p_felder = un objet ; une clé absente
--      garde sa valeur ; "" ou des blancs = null (le trou revient). Refus, dans cet ordre : 42501 · 22023
--      (forme, champ inconnu, type, longueur, saut de ligne / caractère de contrôle, date) · PT409 « Ein
--      anderes Gerät war schneller — bitte neu laden » (p_version ≠ la version lue ; null = 0 = aucune ligne)
--      — JAMAIS le code de serialization_failure (règle de la maison 20261021225500, cf. 20261125120000).
--      Un rejeu IDENTIQUE (mêmes valeurs que la ligne) rend la ligne telle quelle, sans écrire, quelle que
--      soit p_version. La ligne est verrouillée (FOR UPDATE) ; la toute première écriture, sans ligne à verrouiller,
--      est gardée par ON CONFLICT … WHERE version = la version lue (deux premiers enregistrements simultanés : le
--      second → PT409). Une modification d'un texte DÉJÀ COMPLET passe fassung + 1 (chacun reconfirme) ;
--      tant que le texte n'était pas complet, fassung ne bouge pas.
--  ④ interne (EXECUTE service_role seul) : tagesbericht_hinweis_angaben_json().
--  ⑤ r2 (verdict k97p, tranché par TB.2) : la Fassung effective = le COUPLE (fassung en base, version du texte
--    = tagesbericht_hinweis_textfassung() = HINWEIS_TEXT_FASSUNG de konstanten.js) ; colonne
--    tagesbericht_personen.hinweis_textfassung ; tagesbericht_hinweis_lesen() RECRÉÉE (+ text_aktuell, text,
--    vollstaendig) ; tagesbericht_hinweis_bestaetigen(p_fassung, p_textfassung) NEUVE (refuse un texte incomplet,
--    22023) ; tagesbericht_hinweis_bestaetigen(p_fassung) RECRÉÉE (refuse toujours, 22023, r3). Détail au ⑤.
--  Les appels à d'autres fonctions du module passent par une garde to_regprocedure (42501 « Tagesbericht ist
--  nicht eingerichtet » si la base du module manque).
--
-- PAIE : aucun lien. Aucune table ni fonction de Lohn, d'Urlaub, d'Abwesenheit, de Zeitbefund ou du
-- Stundenzettel n'est lue ni écrite.
--
-- ORDRE DE POSE : APRÈS 20261125100000 (qui pose tagesbericht_hinweis_fassung « select 1 ») — rejouer
-- 20261125100000 après celle-ci ramènerait la Fassung à 1 ; rejouer celle-ci la relit de la table.
-- ROLLBACK (jamais joué d'office) : supabase/rollback/20261125330000_tagesbericht_hinweis_angaben_inverse.sql
-- (tagesbericht_hinweis_fassung(), tagesbericht_hinweis_lesen() et tagesbericht_hinweis_bestaetigen(int) reprennent
-- leur corps de 20261125100000 mot pour mot ; les fonctions neuves tombent ; la TABLE et la colonne
-- hinweis_textfassung RESTENT avec leurs valeurs et se relisent au re-aller).
-- Fiche : docs/schalter/tagesbericht-datenschutz.md (« Die Angaben füllt die Geschäftsführung »).
-- Bancs : src/modules/tagesbericht/__tests__/hinweis-angaben-pglite.test.js (serveur),
--         hinweis-angaben.test.jsx (éditeur, Hinweis avec les valeurs).
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create table if not exists public.tagesbericht_hinweis_angaben (
  id                  smallint primary key default 1 check (id = 1),
  verantwortlich      text check (verantwortlich is null or (length(verantwortlich) between 1 and 300 and verantwortlich = btrim(verantwortlich))),
  kontakt             text check (kontakt is null or (length(kontakt) between 1 and 200 and kontakt = btrim(kontakt))),
  auftragsverarbeiter text check (auftragsverarbeiter is null or (length(auftragsverarbeiter) between 1 and 500 and auftragsverarbeiter = btrim(auftragsverarbeiter))),
  rechtsgrundlagen    text check (rechtsgrundlagen is null or (length(rechtsgrundlagen) between 1 and 300 and rechtsgrundlagen = btrim(rechtsgrundlagen))),
  freigabe            text check (freigabe is null or (length(freigabe) between 1 and 200 and freigabe = btrim(freigabe))),
  freigabe_am         date check (freigabe_am is null or freigabe_am >= date '2026-01-01'),
  version             int not null default 1 check (version >= 1),
  fassung             int not null default 1 check (fassung >= 1),
  korrekturen         jsonb not null default '[]'::jsonb check (jsonb_typeof(korrekturen) = 'array'),
  geaendert_am        timestamptz not null default now()
);
comment on table public.tagesbericht_hinweis_angaben is
  'Tagesbericht A+2b : die Angaben der Geschäftsführung im Datenschutzhinweis (Art. 13 DSGVO) — eine Zeile (id = 1). Leer = Lücke. Alte Werte in korrekturen. Nur über RPC. Nie löschen.';

alter table public.tagesbericht_hinweis_angaben enable row level security;
revoke all on public.tagesbericht_hinweis_angaben from public, anon, authenticated;
grant all on public.tagesbericht_hinweis_angaben to service_role;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('tagesbericht_hinweis_angaben', 'betrieb', 'Tagesbericht A+2b : Angaben der Geschäftsführung im Datenschutzhinweis (Art. 13), eine Zeile für das Büro.', null, 0)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ② La Fassung courante : celle de la ligne ; sans ligne, 1 (= HINWEIS_FASSUNG de konstanten.js, défaut).
create or replace function public.tagesbericht_hinweis_fassung()
returns int
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select a.fassung from public.tagesbericht_hinweis_angaben a where a.id = 1), 1);
$$;
comment on function public.tagesbericht_hinweis_fassung() is
  'Tagesbericht A+2b : die gültige Fassung des Datenschutzhinweises = tagesbericht_hinweis_angaben.fassung (ohne Zeile: 1).';
revoke all on function public.tagesbericht_hinweis_fassung() from public, anon, authenticated;
grant execute on function public.tagesbericht_hinweis_fassung() to service_role;

-- ④ L'état rendu au client (aucun korrekturen, aucun uuid). Sans ligne : tout null, version 0, fassung 1.
create or replace function public.tagesbericht_hinweis_angaben_json()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  a public.tagesbericht_hinweis_angaben;
begin
  select * into a from public.tagesbericht_hinweis_angaben x where x.id = 1;
  return jsonb_build_object(
    'felder', jsonb_build_object('verantwortlich', a.verantwortlich, 'kontakt', a.kontakt,
      'auftragsverarbeiter', a.auftragsverarbeiter, 'rechtsgrundlagen', a.rechtsgrundlagen,
      'freigabe', a.freigabe, 'freigabe_am', a.freigabe_am),
    'version', coalesce(a.version, 0),
    'fassung', coalesce(a.fassung, 1),
    'vollstaendig', a.id is not null and a.verantwortlich is not null and a.kontakt is not null
      and a.auftragsverarbeiter is not null and a.rechtsgrundlagen is not null
      and a.freigabe is not null and a.freigabe_am is not null,
    'geaendert_am', a.geaendert_am);
end;
$$;
revoke all on function public.tagesbericht_hinweis_angaben_json() from public, anon, authenticated;
grant execute on function public.tagesbericht_hinweis_angaben_json() to service_role;

-- ③ ---------------------------------------------------------------------------
-- Lire : tout compte du module (clé tagesbericht:modul seule).
create or replace function public.tagesbericht_hinweis_angaben_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if to_regprocedure('public.tagesbericht_konto()') is null then
    raise exception 'Tagesbericht ist nicht eingerichtet' using errcode = '42501';
  end if;
  perform public.tagesbericht_konto();
  return public.tagesbericht_hinweis_angaben_json();
end;
$$;
revoke execute on function public.tagesbericht_hinweis_angaben_lesen() from public, anon;
grant execute on function public.tagesbericht_hinweis_angaben_lesen() to authenticated, service_role;

-- Écrire : la leitung seule. Clé absente = garder ; "" = null ; rejeu identique = rien ; texte complet modifié = fassung + 1.
create or replace function public.tagesbericht_hinweis_angaben_schreiben(p_felder jsonb, p_version int)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  a public.tagesbericht_hinweis_angaben;
  da boolean;
  v_text text[] := array['verantwortlich', 'kontakt', 'auftragsverarbeiter', 'rechtsgrundlagen', 'freigabe'];
  v_max int[] := array[300, 200, 500, 300, 200];
  v_label text[] := array['Verantwortlicher (Unternehmen, Anschrift)', 'Kontakt für Datenschutzfragen',
    'KI-Dienstleister und Vertrag nach Art. 28 DSGVO', 'Prüfung der Rechtsgrundlagen',
    'Unterschrift der Geschäftsführung'];
  v_alt jsonb;
  v_neu jsonb;
  v_wert jsonb;
  v_s text;
  v_d date;
  v_heute date;
  k text;
  i int;
  v_korr jsonb := '[]'::jsonb;
  v_vollst_vorher boolean;
  v_jetzt timestamptz := now();
begin
  if to_regprocedure('public.tagesbericht_konto()') is null or to_regprocedure('public.tagesbericht_heute()') is null then
    raise exception 'Tagesbericht ist nicht eingerichtet' using errcode = '42501';
  end if;
  if public.tagesbericht_konto() is distinct from 'leitung' then
    raise exception 'Keine Berechtigung — die Angaben des Datenschutzhinweises füllt die Geschäftsführung' using errcode = '42501';
  end if;
  if p_felder is null or jsonb_typeof(p_felder) <> 'object' then
    raise exception 'Eingabe ungültig — die Angaben als Objekt' using errcode = '22023';
  end if;
  for k in select jsonb_object_keys(p_felder) loop
    if not (k = any (v_text) or k = 'freigabe_am') then
      raise exception 'Unbekanntes Feld: %', k using errcode = '22023';
    end if;
  end loop;

  select * into a from public.tagesbericht_hinweis_angaben x where x.id = 1 for update;
  da := found;
  v_alt := jsonb_build_object('verantwortlich', a.verantwortlich, 'kontakt', a.kontakt,
    'auftragsverarbeiter', a.auftragsverarbeiter, 'rechtsgrundlagen', a.rechtsgrundlagen,
    'freigabe', a.freigabe, 'freigabe_am', a.freigabe_am);
  v_neu := v_alt;

  -- les textes : une ligne, sans caractère de contrôle ; blancs autour retirés ; "" = null
  for i in 1 .. array_length(v_text, 1) loop
    continue when not (p_felder ? v_text[i]);
    v_wert := p_felder -> v_text[i];
    if jsonb_typeof(v_wert) = 'null' then
      v_s := null;
    elsif jsonb_typeof(v_wert) = 'string' then
      v_s := nullif(btrim(v_wert #>> '{}'), '');
    else
      raise exception '%: Text erwartet', v_label[i] using errcode = '22023';
    end if;
    if v_s is not null and v_s ~ '[[:cntrl:]]' then
      raise exception '%: nur eine Zeile, ohne Zeilenumbruch', v_label[i] using errcode = '22023';
    end if;
    if v_s is not null and length(v_s) > v_max[i] then
      raise exception '%: höchstens % Zeichen', v_label[i], v_max[i] using errcode = '22023';
    end if;
    v_neu := jsonb_set(v_neu, array[v_text[i]], coalesce(to_jsonb(v_s), 'null'::jsonb));
  end loop;
  -- la date de la signature : « YYYY-MM-DD », du 01.01.2026 à aujourd'hui (Berlin)
  if p_felder ? 'freigabe_am' then
    v_wert := p_felder -> 'freigabe_am';
    if jsonb_typeof(v_wert) = 'null' or (jsonb_typeof(v_wert) = 'string' and btrim(v_wert #>> '{}') = '') then
      v_d := null;
    elsif jsonb_typeof(v_wert) = 'string' and btrim(v_wert #>> '{}') ~ '^\d{4}-\d{2}-\d{2}$' then
      begin
        v_d := (btrim(v_wert #>> '{}'))::date;
      exception when others then
        raise exception 'Datum der Unterschrift ungültig — als JJJJ-MM-TT' using errcode = '22023';
      end;
    else
      raise exception 'Datum der Unterschrift ungültig — als JJJJ-MM-TT' using errcode = '22023';
    end if;
    v_heute := public.tagesbericht_heute();
    if v_d is not null and (v_d < date '2026-01-01' or v_d > v_heute) then
      raise exception 'Datum der Unterschrift: frühestens 01.01.2026, spätestens heute' using errcode = '22023';
    end if;
    v_neu := jsonb_set(v_neu, '{freigabe_am}', coalesce(to_jsonb(v_d::text), 'null'::jsonb));
  end if;

  -- rejeu identique (ou rien de neuf) : la ligne telle quelle, rien n'est écrit, quelle que soit la version
  if v_neu = v_alt then
    return public.tagesbericht_hinweis_angaben_json();
  end if;
  if coalesce(p_version, 0) is distinct from coalesce(a.version, 0) then
    raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
  end if;

  -- l'ancienne valeur de chaque champ changé est GARDÉE (règle de la maison) ; un rôle, jamais un uuid
  for k in select x from unnest(v_text || array['freigabe_am']) x loop
    if (v_neu -> k) is distinct from (v_alt -> k) then
      v_korr := v_korr || jsonb_build_array(jsonb_build_object('feld', k, 'vorher', v_alt -> k, 'am', v_jetzt,
        'version', coalesce(a.version, 0) + 1, 'durch', 'leitung'));
    end if;
  end loop;
  v_vollst_vorher := da and a.verantwortlich is not null and a.kontakt is not null and a.auftragsverarbeiter is not null
    and a.rechtsgrundlagen is not null and a.freigabe is not null and a.freigabe_am is not null;

  insert into public.tagesbericht_hinweis_angaben as x (id, verantwortlich, kontakt, auftragsverarbeiter,
    rechtsgrundlagen, freigabe, freigabe_am, version, fassung, korrekturen, geaendert_am)
  values (1, v_neu ->> 'verantwortlich', v_neu ->> 'kontakt', v_neu ->> 'auftragsverarbeiter',
    v_neu ->> 'rechtsgrundlagen', v_neu ->> 'freigabe', (v_neu ->> 'freigabe_am')::date, 1, 1, v_korr, v_jetzt)
  on conflict (id) do update set
    verantwortlich = excluded.verantwortlich, kontakt = excluded.kontakt,
    auftragsverarbeiter = excluded.auftragsverarbeiter, rechtsgrundlagen = excluded.rechtsgrundlagen,
    freigabe = excluded.freigabe, freigabe_am = excluded.freigabe_am,
    version = x.version + 1,
    fassung = x.fassung + case when v_vollst_vorher then 1 else 0 end,
    korrekturen = x.korrekturen || excluded.korrekturen,
    geaendert_am = excluded.geaendert_am
  where x.version = coalesce(a.version, 0);
  -- deux premiers enregistrements simultanés (aucune ligne à verrouiller) : le second voit la ligne du premier → PT409
  if not found then
    raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
  end if;
  return public.tagesbericht_hinweis_angaben_json();
end;
$$;
revoke execute on function public.tagesbericht_hinweis_angaben_schreiben(jsonb, int) from public, anon;
grant execute on function public.tagesbericht_hinweis_angaben_schreiben(jsonb, int) to authenticated, service_role;

-- ⑤ ---------------------------------------------------------------------------
-- r2 (verdict k97p de M3, tranché par TB.2) : LA FASSUNG EFFECTIVE = LE COUPLE (fassung en base, version du texte).
--  · tagesbericht_hinweis_textfassung() : la version du TEXTE Art. 13 (HINWEIS_TEXT de konstanten.js) =
--    HINWEIS_TEXT_FASSUNG de konstanten.js (le banc juge l'égalité). Un lot qui change le texte (ex. la mention G2,
--    décision n° 6 du propriétaire) monte LES DEUX dans le même lot : la constante du client ET une migration qui
--    recrée cette fonction à la même valeur. Interne (service_role seul).
--  · public.tagesbericht_personen.hinweis_textfassung : la version du texte que la personne a confirmée (null = aucune
--    confirmation sous le couple : la carte revient). Colonne neuve, gabarit de la table inchangé (RLS, 0 policy).
--  · tagesbericht_hinweis_lesen() (20261125100000) est RECRÉÉE : elle rend en plus text_aktuell, text (la version du
--    texte confirmée) et vollstaendig (les six Angaben remplies) — { aktuell, text_aktuell, fassung, text, am,
--    vollstaendig }. Une hausse de fassung OU de la version du texte rend la carte due chez chacun.
--  · tagesbericht_hinweis_bestaetigen(p_fassung, p_textfassung) (NEUVE) reçoit et stocke la Fassung effective. Refus,
--    dans cet ordre : 42501 (clé tagesbericht:datenschutz, compte : tagesbericht_datenschutz_konto) · 22023 « Der
--    Datenschutzhinweis ist noch nicht vollständig » (Angaben incomplètes : rien à confirmer) · 22023 « Veraltete
--    Fassung des Datenschutzhinweises — bitte neu laden » (l'une OU l'autre ≠ la courante). Un rejeu du même couple
--    garde la PREMIÈRE date ; std_*, farbe, geaendert_am, geaendert_von intouchés.
--  · tagesbericht_hinweis_bestaetigen(p_fassung) (20261125100000) est RECRÉÉE et ne confirme plus rien (r3, verdict
--    k97p A1) : le client d'avant A+2b affiche HINWEIS_TEXT avec ses trous « [… einzutragen] », pas les Angaben ; il ne
--    peut donc confirmer aucune Fassung effective. Mêmes gardes 42501, puis toujours 22023 « Veraltete Fassung – bitte
--    die Seite neu laden. » (rien écrit). Le client neuf n'appelle que la forme à deux paramètres.
create or replace function public.tagesbericht_hinweis_textfassung()
returns int
language sql
immutable
security definer
set search_path = ''
as $$ select 1 $$;
comment on function public.tagesbericht_hinweis_textfassung() is
  'Tagesbericht A+2b r2 : Version des Hinweistextes (Art. 13) = HINWEIS_TEXT_FASSUNG in konstanten.js. Gültige Fassung = (tagesbericht_hinweis_fassung(), diese).';
revoke all on function public.tagesbericht_hinweis_textfassung() from public, anon, authenticated;
grant execute on function public.tagesbericht_hinweis_textfassung() to service_role;

alter table public.tagesbericht_personen add column if not exists hinweis_textfassung int
  check (hinweis_textfassung is null or hinweis_textfassung >= 1);
comment on column public.tagesbericht_personen.hinweis_textfassung is
  'Tagesbericht A+2b r2 : bestätigte Version des Hinweistextes (mit hinweis_fassung = die gültige Fassung; null = unter r2 noch nicht bestätigt). Nur über RPC.';

-- Le Hinweis de SOI : la Fassung effective courante (aktuell, text_aktuell), celle confirmée (fassung, text), quand,
-- et si les Angaben sont complètes.
create or replace function public.tagesbericht_hinweis_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  p public.tagesbericht_personen;
begin
  if to_regprocedure('public.tagesbericht_datenschutz_konto()') is null then
    raise exception 'Tagesbericht ist nicht eingerichtet' using errcode = '42501';
  end if;
  perform public.tagesbericht_datenschutz_konto();
  select * into p from public.tagesbericht_personen x where x.profil_id = ich;
  return jsonb_build_object('aktuell', public.tagesbericht_hinweis_fassung(),
                            'text_aktuell', public.tagesbericht_hinweis_textfassung(),
                            'fassung', p.hinweis_fassung, 'text', p.hinweis_textfassung, 'am', p.hinweis_am,
                            'vollstaendig', coalesce((public.tagesbericht_hinweis_angaben_json() ->> 'vollstaendig')::boolean, false));
end;
$$;
revoke execute on function public.tagesbericht_hinweis_lesen() from public, anon;
grant execute on function public.tagesbericht_hinweis_lesen() to authenticated, service_role;

-- « Verstanden » : seulement la Fassung effective COURANTE (le couple), seulement un texte complet ; rejeu = la première date.
create or replace function public.tagesbericht_hinweis_bestaetigen(p_fassung int, p_textfassung int)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if to_regprocedure('public.tagesbericht_datenschutz_konto()') is null then
    raise exception 'Tagesbericht ist nicht eingerichtet' using errcode = '42501';
  end if;
  perform public.tagesbericht_datenschutz_konto();
  if not coalesce((public.tagesbericht_hinweis_angaben_json() ->> 'vollstaendig')::boolean, false) then
    raise exception 'Der Datenschutzhinweis ist noch nicht vollständig' using errcode = '22023';
  end if;
  if p_fassung is distinct from public.tagesbericht_hinweis_fassung()
     or p_textfassung is distinct from public.tagesbericht_hinweis_textfassung() then
    raise exception 'Veraltete Fassung des Datenschutzhinweises — bitte neu laden' using errcode = '22023';
  end if;
  insert into public.tagesbericht_personen as x (profil_id, hinweis_fassung, hinweis_textfassung, hinweis_am)
  values (ich, p_fassung, p_textfassung, now())
  on conflict (profil_id) do update
    set hinweis_am = case when x.hinweis_fassung = excluded.hinweis_fassung
                           and x.hinweis_textfassung = excluded.hinweis_textfassung then x.hinweis_am else now() end,
        hinweis_fassung = excluded.hinweis_fassung,
        hinweis_textfassung = excluded.hinweis_textfassung;   -- std_*, farbe, geaendert_am, geaendert_von : intouchés
  return public.tagesbericht_hinweis_lesen();
end;
$$;
revoke execute on function public.tagesbericht_hinweis_bestaetigen(int, int) from public, anon;
grant execute on function public.tagesbericht_hinweis_bestaetigen(int, int) to authenticated, service_role;

-- L'appel d'avant r2 (un seul paramètre) : ce client-là montre HINWEIS_TEXT AVEC SES TROUS, pas les Angaben → il ne
-- confirme RIEN. Mêmes gardes 42501 que la forme neuve, puis toujours 22023 « Veraltete Fassung … » (r3, verdict k97p A1).
create or replace function public.tagesbericht_hinweis_bestaetigen(p_fassung int)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if to_regprocedure('public.tagesbericht_datenschutz_konto()') is null then
    raise exception 'Tagesbericht ist nicht eingerichtet' using errcode = '42501';
  end if;
  perform public.tagesbericht_datenschutz_konto();
  raise exception 'Veraltete Fassung – bitte die Seite neu laden.' using errcode = '22023';
end;
$$;
revoke execute on function public.tagesbericht_hinweis_bestaetigen(int) from public, anon;
grant execute on function public.tagesbericht_hinweis_bestaetigen(int) to authenticated, service_role;
