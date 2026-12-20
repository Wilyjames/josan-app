-- =============================================================================
-- 20261125350000 · TAGESBERICHT — F2 : VORSCHLAG_AUS ET HERKUNFT DANS L'AUSKUNFT (Art. 15).
-- Décision de l'intégrateur TB.2 (verdict k97p F2 r3) : avant d'allumer read_from["tagesbericht:vorschlag"],
-- l'Auskunft rend aussi les deux données que F2 (20261125280000) stocke pour la personne. La dernière définition de
-- tagesbericht_auskunft est celle de G1 (20261125340000, posée après A+3 310000 et D4 320000) : l'ajout vit donc ICI.
-- =============================================================================
-- CE QUE CE FICHIER FAIT (rejouable ; AUCUNE table, AUCUNE donnée, AUCUN droit neuf ou retiré ; AUCUN DELETE ;
-- AUCUNE écriture dans le journal ni dans l'état partagé de l'app) :
--  ⓪ GARDE : F2 posée (les colonnes tagesbericht_personen.vorschlag_aus et tagesbericht_eintraege.herkunft
--    existent) ET l'Auskunft de G1 posée (le corps de tagesbericht_auskunft(int) rend auftrag_quittungen) ;
--    sinon la migration s'arrête (P0001) sans rien poser.
--  ① tagesbericht_auskunft(int) : le corps POSÉ PAR G1 (20261125340000) MOT POUR MOT, avec UNE seule insertion
--    dans le sommaire (p_jahr null), après les auftrag_quittungen de G1 : `vorschlag` —
--      · vorschlag_aus : son opposition au Vorschlag (DSGVO Art. 21), vrai ou faux ;
--      · herkunft      : la provenance de SES champs repris d'un Vorschlag, par jour et par tâche :
--                        datum, thema_id, herkunft { erledigt | geplant | zielbezug : wert }, archiviert.
--                        Comme tagesbericht_herkunft_lesen de F2 : la marque d'un champ VIDE n'est jamais rendue.
--    SEULEMENT si elle a fait opposition ou porte au moins une marque : sinon, le JSON de G1 au bit près. Le
--    détail par année (p_jahr) ne change pas (tagesbericht_tag_json reste sans la marque). Aucune lecture des
--    sources du Vorschlag (event_log, livre des ordres) : seulement ce que F2 a stocké. Même porte
--    (tagesbericht_datenschutz_konto), mêmes droits (authenticated, service_role ; jamais anon).
--
-- PAIE : aucun lien.
-- ROLLBACK : supabase/rollback/20261125350000_tagesbericht_auskunft_vorschlag_inverse.sql remet le corps de G1 À
-- L'OCTET (md5 du prosrc égal). Banc : src/modules/tagesbericht/__tests__/vorschlag-auskunft-pglite.test.js
-- =============================================================================

-- ⓪ ---------------------------------------------------------------------------
do $garde$
begin
  if not exists (select 1 from pg_catalog.pg_attribute a
                  where a.attrelid = to_regclass('public.tagesbericht_personen')
                    and a.attname = 'vorschlag_aus' and not a.attisdropped)
     or not exists (select 1 from pg_catalog.pg_attribute a
                     where a.attrelid = to_regclass('public.tagesbericht_eintraege')
                       and a.attname = 'herkunft' and not a.attisdropped) then
    raise exception 'F2 (20261125280000_tagesbericht_vorschlag) doit être posée avant 20261125350000 : tagesbericht_personen.vorschlag_aus ou tagesbericht_eintraege.herkunft manque'
      using errcode = 'P0001';
  end if;
  if to_regprocedure('public.tagesbericht_auskunft(integer)') is null
     or position('auftrag_quittungen' in (select p.prosrc from pg_catalog.pg_proc p
                                           where p.oid = to_regprocedure('public.tagesbericht_auskunft(integer)'))) = 0 then
    raise exception 'G1 (20261125340000_tagesbericht_auftrag_auskunft) doit être posée avant 20261125350000 : l''Auskunft de G1 manque'
      using errcode = 'P0001';
  end if;
end
$garde$;

-- ① ---------------------------------------------------------------------------
-- tagesbericht_auskunft : corps POSÉ PAR G1 (20261125340000) MOT POUR MOT, + la seule section F2 du sommaire.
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
