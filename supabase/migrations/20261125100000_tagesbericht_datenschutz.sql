-- =============================================================================
-- 20261125100000 · TAGESBERICHT — A+1a : DATENSCHUTZ (DSGVO Art. 13, 15, 17, 20).
-- Fiche TB.2 « FICHES-A-ersatz-Aplus-F1 », FICHE 2 (A+ Datenschutz, clé tagesbericht:datenschutz) ;
-- décisions §0 Q1, Q5, Q7 du propriétaire ; esquisse A+1a reprise ligne à ligne contre le code de
-- 20261124210000 (posée en prod, INCHANGÉE), 20261124220000, 20261124230000 et 20261125000000.
-- =============================================================================
-- CE QUE CE FICHIER POSE (rejouable ; AUCUNE donnée existante touchée ; AUCUN droit neuf ou retiré ;
-- AUCUN DELETE ; AUCUNE écriture dans event_log ni app_state) :
--  ① deux colonnes sur public.tagesbericht_personen : hinweis_fassung (int ≥ 1) et hinweis_am
--    (timestamptz) — la Fassung du Datenschutzhinweis (Art. 13) que la personne a lue, et quand.
--    La table garde son gabarit (RLS ACTIVÉE, AUCUNE policy, tout REVOKÉ : 20261124210000 ①) ;
--    les colonnes neuves ne se lisent que par les RPC ci-dessous.
--  ② l'interrupteur PROPRE read_from["tagesbericht:datenschutz"] = "an", EN PLUS de
--    read_from["tagesbericht:modul"] = "an" ; l'une ou l'autre ABSENTE (ou autre valeur) = AUS :
--    toute RPC de ce fichier refuse (42501), rien n'est lu ni écrit.
--  ③ QUI (tagesbericht_datenschutz_konto) : exactement tagesbericht_konto() (module, anon, profil
--    inactif, ni sonder.vollzugriff ni compte bureau → 42501 ; rend 'leitung' | 'buero'), PUIS la clé.
--  ④ RPC (EXECUTE à authenticated et service_role ; jamais anon) :
--    · tagesbericht_hinweis_lesen()               → { aktuell, fassung, am } (soi seul)
--    · tagesbericht_hinweis_bestaetigen(fassung)   « Verstanden » : seulement la Fassung COURANTE (sinon
--      22023) ; une ligne personen absente est créée (std_*, farbe, geaendert_von : null) ; une ligne
--      présente ne change QUE hinweis_* (std_*, farbe, geaendert_am, geaendert_von intouchés) ; un rejeu
--      de la même Fassung garde la PREMIÈRE date.
--    · tagesbericht_auskunft(jahr)                 Art. 15 / 20 : TOUJOURS soi (aucun paramètre de
--      profil). jahr null = sommaire (person, zuordnungen, jahre, erinnerungen) ; sinon les jours de
--      l'année, korrekturen comprises, jours archivés compris, avec les titres des tâches citées.
--      JAMAIS von_profil d'une erinnerung, JAMAIS geaendert_von (l'uuid d'un compte de la leitung).
--    · tagesbericht_text_schwaerzen(profil, datum, thema_id, feld, version)   Art. 17 :
--      feld erledigt | geplant | zielbezug (thema_id requis) : le champ passe à null (la ligne de
--      l'entrée RESTE) ; feld 'verlauf' (thema_id null) : 'vorher' passe à null dans toutes les
--      korrekturen du jour (feld et am gardés). profil null = soi ; un autre profil : leitung seule.
--      version lue exigée (40001 sinon) ; version + 1 ; une korrektur { art:'geschwaerzt', feld,
--      thema_id, am, durch } où durch est un RÔLE ('selbst' | 'leitung'), JAMAIS un uuid ; jamais le
--      contenu d'un texte dans korrekturen.
--  ⑤ fonctions internes (EXECUTE service_role seul, comme tagesbericht_an / tagesbericht_konto) :
--    tagesbericht_datenschutz_an(), tagesbericht_hinweis_fassung() (= HINWEIS_FASSUNG de
--    src/modules/tagesbericht/konstanten.js, juge le banc), tagesbericht_datenschutz_konto().
--
-- Écarts à l'esquisse, voulus : tagesbericht_hinweis_fassung() est aussi REVOKÉE (interne) ;
-- l'Auskunft d'une année rend en plus `themen` (id, funktion_id, titel des tâches citées : un export
-- Art. 20 lisible) ; la vérification « verlauf » lit e.value (alias explicite) ; zuordnungen rend aussi
-- funktion_id ; erinnerungen rend aussi `archiviert`.
--
-- PAIE : aucun lien. Aucune table ni fonction de Lohn, d'Urlaub, d'Abwesenheit, de Zeitbefund ou du
-- Stundenzettel n'est lue ni écrite.
--
-- ROLLBACK : la clé read_from["tagesbericht:datenschutz"] = "aus" éteint tout (42501). Complet
-- (jamais joué d'office) : supabase/rollback/20261125100000_tagesbericht_datenschutz_inverse.sql
-- (les fonctions tombent ; les colonnes hinweis_* RESTENT avec leurs valeurs et se relisent au re-aller).
-- Fiche : docs/schalter/tagesbericht-datenschutz.md
-- Bancs : src/modules/tagesbericht/__tests__/datenschutz-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
alter table public.tagesbericht_personen add column if not exists hinweis_fassung int
  check (hinweis_fassung is null or hinweis_fassung >= 1);
alter table public.tagesbericht_personen add column if not exists hinweis_am timestamptz;
comment on column public.tagesbericht_personen.hinweis_fassung is
  'Tagesbericht A+ (DSGVO Art. 13) : gelesene Fassung des Datenschutzhinweises (null = noch nicht bestätigt). Nur über RPC.';
comment on column public.tagesbericht_personen.hinweis_am is
  'Tagesbericht A+ (DSGVO Art. 13) : wann diese Fassung zuerst bestätigt wurde. Nur über RPC.';

-- ② ---------------------------------------------------------------------------
create or replace function public.tagesbericht_datenschutz_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'tagesbericht:datenschutz' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.tagesbericht_datenschutz_an() is
  'Tagesbericht A+ : read_from["tagesbericht:datenschutz"] = "an" (zusätzlich zu tagesbericht:modul). Absent = AUS.';
revoke all on function public.tagesbericht_datenschutz_an() from public, anon, authenticated;
grant execute on function public.tagesbericht_datenschutz_an() to service_role;

-- La Fassung courante du Datenschutzhinweis = HINWEIS_FASSUNG de konstanten.js (banc).
create or replace function public.tagesbericht_hinweis_fassung()
returns int
language sql
immutable
set search_path = ''
as $$ select 1 $$;
revoke all on function public.tagesbericht_hinweis_fassung() from public, anon, authenticated;
grant execute on function public.tagesbericht_hinweis_fassung() to service_role;

-- ③ 'leitung' | 'buero' : tagesbericht_konto() d'abord (module, anon, inactif, non bureau → 42501), puis la clé.
create or replace function public.tagesbericht_datenschutz_konto()
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  k text := public.tagesbericht_konto();
begin
  if not public.tagesbericht_datenschutz_an() then
    raise exception 'Datenschutz-Funktionen sind ausgeschaltet' using errcode = '42501';
  end if;
  return k;
end;
$$;
revoke all on function public.tagesbericht_datenschutz_konto() from public, anon, authenticated;
grant execute on function public.tagesbericht_datenschutz_konto() to service_role;

-- ④ ---------------------------------------------------------------------------
-- Le Hinweis de SOI : la Fassung courante, celle lue, et quand.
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
  perform public.tagesbericht_datenschutz_konto();
  select * into p from public.tagesbericht_personen x where x.profil_id = ich;
  return jsonb_build_object('aktuell', public.tagesbericht_hinweis_fassung(),
                            'fassung', p.hinweis_fassung, 'am', p.hinweis_am);
end;
$$;
revoke execute on function public.tagesbericht_hinweis_lesen() from public, anon;
grant execute on function public.tagesbericht_hinweis_lesen() to authenticated, service_role;

-- « Verstanden » : seulement la Fassung courante ; rejeu = la première date ; rien d'autre ne bouge.
create or replace function public.tagesbericht_hinweis_bestaetigen(p_fassung int)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  perform public.tagesbericht_datenschutz_konto();
  if p_fassung is distinct from public.tagesbericht_hinweis_fassung() then
    raise exception 'Veraltete Fassung des Datenschutzhinweises — bitte neu laden' using errcode = '22023';
  end if;
  insert into public.tagesbericht_personen as x (profil_id, hinweis_fassung, hinweis_am)
  values (ich, p_fassung, now())
  on conflict (profil_id) do update
    set hinweis_am = case when x.hinweis_fassung = excluded.hinweis_fassung then x.hinweis_am else now() end,
        hinweis_fassung = excluded.hinweis_fassung;   -- std_*, farbe, geaendert_am, geaendert_von : intouchés
  return public.tagesbericht_hinweis_lesen();
end;
$$;
revoke execute on function public.tagesbericht_hinweis_bestaetigen(int) from public, anon;
grant execute on function public.tagesbericht_hinweis_bestaetigen(int) to authenticated, service_role;

-- Auskunft (Art. 15) et export (Art. 20) : TOUJOURS soi. p_jahr null = sommaire ; sinon les jours de l'année.
create or replace function public.tagesbericht_auskunft(p_jahr int default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  perform public.tagesbericht_datenschutz_konto();
  if p_jahr is not null and (p_jahr < 2000 or p_jahr > extract(year from public.tagesbericht_heute())::int) then
    raise exception 'Jahr ungültig' using errcode = '22023';
  end if;
  if p_jahr is null then
    return jsonb_build_object(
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
  end if;
  return jsonb_build_object(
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
end;
$$;
revoke execute on function public.tagesbericht_auskunft(int) from public, anon;
grant execute on function public.tagesbericht_auskunft(int) to authenticated, service_role;

-- Schwärzen (Art. 17). p_profil null = soi ; un autre → leitung seule. p_feld : erledigt | geplant | zielbezug
-- (p_thema_id requis) ou 'verlauf' (p_thema_id null : 'vorher' passe à null dans toutes les korrekturen du jour).
create or replace function public.tagesbericht_text_schwaerzen(p_profil uuid, p_datum date, p_thema_id uuid,
  p_feld text, p_version int)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  k text := public.tagesbericht_datenschutz_konto();
  wer uuid := coalesce(p_profil, auth.uid());
  g public.tagesbericht_tage;
  n int;
begin
  if wer <> ich and k <> 'leitung' then
    raise exception 'Keine Berechtigung — nur den eigenen Tagesbericht' using errcode = '42501';
  end if;
  if p_feld is null or p_feld not in ('erledigt', 'geplant', 'zielbezug', 'verlauf')
     or (p_feld = 'verlauf') <> (p_thema_id is null) then
    raise exception 'Schwärzen: Feld ungültig' using errcode = '22023';
  end if;
  select * into g from public.tagesbericht_tage x
   where x.profil_id = wer and x.datum = p_datum and x.archiviert_am is null
   for update;
  if not found then
    raise exception 'Kein Eintrag an diesem Tag' using errcode = '22023';
  end if;
  if p_version is distinct from g.version then
    raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = '40001';
  end if;
  if p_feld = 'verlauf' then
    if not exists (select 1 from jsonb_array_elements(g.korrekturen) e
                    where e.value ? 'vorher' and e.value -> 'vorher' <> 'null'::jsonb) then
      raise exception 'Nichts zu schwärzen' using errcode = '22023';
    end if;
    update public.tagesbericht_tage x
       set korrekturen = (select coalesce(jsonb_agg(case when t.e ? 'vorher'
                                    then (t.e - 'vorher') || jsonb_build_object('vorher', null) else t.e end
                                  order by t.o), '[]'::jsonb)
                            from jsonb_array_elements(x.korrekturen) with ordinality t(e, o))
     where x.id = g.id;
  else
    update public.tagesbericht_eintraege e set
      erledigt  = case when p_feld = 'erledigt'  then null else e.erledigt  end,
      geplant   = case when p_feld = 'geplant'   then null else e.geplant   end,
      zielbezug = case when p_feld = 'zielbezug' then null else e.zielbezug end,
      geaendert_am = now()
     where e.tag_id = g.id and e.thema_id = p_thema_id
       and ((p_feld = 'erledigt' and e.erledigt is not null)
            or (p_feld = 'geplant' and e.geplant is not null)
            or (p_feld = 'zielbezug' and e.zielbezug is not null));
    get diagnostics n = row_count;
    if n = 0 then
      raise exception 'Nichts zu schwärzen' using errcode = '22023';
    end if;
  end if;
  update public.tagesbericht_tage x set version = x.version + 1, geaendert_am = now(),
    korrekturen = x.korrekturen || jsonb_build_array(jsonb_build_object('art', 'geschwaerzt', 'feld', p_feld,
      'thema_id', p_thema_id, 'am', now(),
      'durch', case when wer = ich then 'selbst' else 'leitung' end))   -- un RÔLE, jamais un uuid
   where x.id = g.id;
  return public.tagesbericht_tag_json(g.id);
end;
$$;
revoke execute on function public.tagesbericht_text_schwaerzen(uuid, date, uuid, text, int) from public, anon;
grant execute on function public.tagesbericht_text_schwaerzen(uuid, date, uuid, text, int) to authenticated, service_role;
