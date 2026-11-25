-- =============================================================================
-- INVERSE (ROLLBACK) de supabase/migrations/20261125320000_tagesbericht_uebergabe.sql (Tagesbericht D4).
-- JAMAIS posé d'office. D'abord : la clé read_from["tagesbericht:uebergabe"] = "aus" (UPDATE ||, jamais un retrait)
-- éteint tout (42501 ; le job des cloches refuse le réel). Cet inverse, en plus :
--  · retire les fonctions neuves de D4 (ordre inverse) ;
--  · remet tagesbericht_auskunft(int) et tagesbericht_aufbewahrung_purgen(date, boolean) au corps POSÉ PAR A+3
--    (20261125310000, md5 b9758599b121), À L'OCTET (blocs copiés de cette migration, de « create or replace » à la
--    ligne « grant » comprise ; banc ⑫) — A+3 n'est pas effacée une seconde fois ;
--  · GARDE la table tagesbericht_uebergaben avec ses lignes, ses droits et sa classe (on archive, on ne supprime pas) ;
--    la purge d'avant ne la connaît plus : ses notes restent jusqu'au re-aller (la migration se rejoue sans rien
--    toucher et les relit) ;
--  · les cloches déjà parties restent dans la cloche (elles se lisent ou se retirent comme toute cloche).
-- Rien de D1 (20261125200000) ni d'A+3 (20261125310000) n'est touché.
-- =============================================================================
drop function if exists public.tagesbericht_uebergabe_glocken(boolean);
drop function if exists public.tagesbericht_uebergabe_schreiben(jsonb, int);
drop function if exists public.tagesbericht_uebergabe_lesen();
drop function if exists public.tagesbericht_uebergabe_tage(uuid, uuid);
drop function if exists public.tagesbericht_uebergabe_json(uuid);
drop function if exists public.tagesbericht_uebergabe_konto();
drop function if exists public.tagesbericht_uebergabe_an();

-- tagesbericht_auskunft : le corps posé par A+3 (20261125310000), à l'octet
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

-- tagesbericht_aufbewahrung_purgen : le corps posé par A+3 (20261125310000), à l'octet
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
      public.tagesbericht_ziele, public.tagesbericht_absagen, public.tagesbericht_fenster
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
  'Tagesbericht A+ (Q5) + A+3 : Aufbewahrungslöschung, GESCHLOSSENE LISTE (tagesbericht_eintraege, _tage, _erinnerungen, _rueckmeldungen, _faden_gelesen, _gf_punkte, _weitergaben, _ziel_messpunkte, _ziel_schritte, _ziele, _absagen, _fenster), Tag des Jahres J bis 31.12.(J+3). Standard: Probelauf (ohne Sperre). Echt nur mit read_from tagesbericht:aufbewahrung_loeschen = an. Stichtag 01.01.2026 bis heute. Nur service_role.';
revoke all on function public.tagesbericht_aufbewahrung_purgen(date, boolean) from public, anon, authenticated;
grant execute on function public.tagesbericht_aufbewahrung_purgen(date, boolean) to service_role;
