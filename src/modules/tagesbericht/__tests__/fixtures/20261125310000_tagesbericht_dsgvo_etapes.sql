-- =============================================================================
-- 20261125310000 · TAGESBERICHT — A+3 : DSGVO DES ÉTAPES (Art. 15, 17, Aufbewahrung) pour B, E et D.
-- Concept v7 §4 A+ et additif « Décisions TB.2 » (Schwärzen par la leitung gardé, version exigée, trace par
-- rôle) ; axe T8 §2.3–2.4. Base : 20261125100000 (A+1a) et 20261125110000 (A+1b/c), NON modifiées ; les
-- étapes 20261125200000 (D), 20261125220000 (B), 20261125240000 (E), NON modifiées.
-- =============================================================================
-- AUCUNE CLÉ NEUVE. Ce qui touche B reste derrière tagesbericht:dialog, E derrière tagesbericht:ziele, D derrière
-- tagesbericht:vertretung — EN PLUS de tagesbericht:datenschutz (et donc de tagesbericht:modul) pour l'Auskunft et
-- le Schwärzen. Clés d'étape AUS : l'Auskunft rend EXACTEMENT ce que rendait 20261125100000 (banc).
--
-- CE QUE CE FICHIER POSE (rejouable ; AUCUN droit neuf ou retiré ; AUCUNE écriture dans event_log ni app_state) :
--  ⓪ une garde : les tables de B, E et D doivent exister (20261125200000, 220000, 240000 joués avant) ; sinon
--    la migration s'arrête (P0001) sans rien poser.
--  ① une colonne sur public.tagesbericht_weitergaben : korrekturen jsonb (défaut []) — la trace d'un Schwärzen de
--    la note (art, feld, am, durch = RÔLE), jamais un contenu. Elle reste au retour (on ne supprime pas).
--  ② tagesbericht_auskunft(jahr) — REDÉFINIE (corps de 20261125100000 + sections d'étape, chacune SOUS SA CLÉ) :
--    · sommaire (jahr null) + `dialog` (tagesbericht:dialog) : nachrichten (Rückmeldungen reçues dans SON rapport
--      et tout ce qu'elle a écrit — Antwort, Stellungnahme, Anliegen, Rückmeldung —, von_rolle 'selbst' | 'leitung',
--      jamais l'uuid de l'auteur ni le profil d'un autre rapport), punkte (« Braucht GF », jamais erledigt_von),
--      weitergaben { gegeben (sans le destinataire), erhalten (sans le donneur) }, gelesen (ses marques de lecture) ;
--    · sommaire + `ziele` (tagesbericht:ziele) : entwicklungsziele (les siens : titre, description, Stand, Notiz,
--      Meilensteine, korrekturen — jamais gesetzt_von ni geaendert_von), messpunkt_notizen (les notes qu'elle a
--      écrites : erfasst_von = soi) ;
--    · sommaire + `vertretung` (tagesbericht:vertretung) : fenster (ses fenêtres d'absence, korrekturen par rôle),
--      absagen (« Kann nicht vertreten »), zuordnungen (rang et korrekturen D0 de SES affectations) ;
--    · une année + `zielbezuege` (tagesbericht:ziele) : ziel_id et hindernis_art de SES entrées de l'année.
--    Un texte retiré ou schwärzé n'est jamais rendu (null) ; chaque texte à elle porte `version` et `schwaerzbar`.
--  ③ tagesbericht_stufen_schwaerzen(objekt, id, feld, version) — Art. 17 pour les textes de B et E (D n'a AUCUN
--    texte libre : fenster et absagen n'ont ni motif ni note — rien à schwärzen) :
--      objekt 'rueckmeldung' feld 'text'        · la personne pour CE QU'ELLE A ÉCRIT, la leitung pour tout
--      objekt 'weitergabe'   feld 'notiz'       · le donneur, la leitung
--      objekt 'ziel'         feld 'titel' | 'beschreibung' | 'warum' : la leitung ; 'stand_notiz' : aussi la
--                                               personne de SON Entwicklungsziel
--      objekt 'schritt'      feld 'titel'       · la leitung ; la personne de SON Entwicklungsziel
--      objekt 'messpunkt'    feld 'notiz'       · qui l'a saisi (erfasst_von), la leitung
--    Le texte est REMPLACÉ en base par la marque « — geschwärzt — » (la ligne reste ; jamais de DELETE) ; une
--    korrektur { art:'geschwaerzt', feld, am, durch:'selbst'|'leitung' } s'ajoute (schritt : sur son objectif, avec
--    schritt_id) — jamais un contenu, jamais un uuid de personne. VERSION EXIGÉE (celle rendue par l'Auskunft) :
--      ziel, schritt : tagesbericht_ziele.version (+1) ; rueckmeldung, weitergabe, messpunkt : 1 + le nombre de
--      korrekturen de la ligne (+1 par le Schwärzen) ;
--    version dépassée → PT409 (HTTP 409, JAMAIS 40001 : règle 20261021225500) ; rien à schwärzen (vide, déjà
--    schwärzé, retiré) → 22023 ; objet ou champ inconnu → 22023 ; droit → 42501 ; clé d'étape AUS → 42501.
--    Interne : tagesbericht_stufen_version(objekt, id) (service_role seul) — la même règle pour l'Auskunft.
--  ④ tagesbericht_aufbewahrung_purgen(stichtag, ausfuehren) — REDÉFINIE (corps de 20261125110000 / A+1c, même
--    échéance « fin d'année + 3 ans », même clé tagesbericht:aufbewahrung_loeschen pour le réel, À BLANC PAR
--    DÉFAUT, verrou au réel seul, compte AVANT / APRÈS par table sinon P0001 et tout annulé). LISTE FERMÉE ÉTENDUE :
--      lot 1 / 5  tagesbericht_eintraege, tagesbericht_tage (datum < grenze), tagesbericht_erinnerungen (tag < grenze)
--      B          tagesbericht_rueckmeldungen, tagesbericht_faden_gelesen, tagesbericht_gf_punkte,
--                 tagesbericht_weitergaben (datum < grenze)
--      E          tagesbericht_ziel_messpunkte (datum < grenze, ou objectif échu), tagesbericht_ziel_schritte
--                 (objectif échu), tagesbericht_ziele (bis < grenze ; GARDÉ tant qu'un objectif gardé le cite par
--                 folgt_auf ou qu'une entrée gardée le cite par ziel_id — fermeture récursive, rien n'est réécrit)
--      D          tagesbericht_absagen (datum < grenze), tagesbericht_fenster (bis < grenze ; « bis auf Weiteres »
--                 jamais)
--    JAMAIS : le référentiel (funktionen, themen, zuordnungen, personen, einstellungen, signale), lernentscheide,
--    loeschprotokoll (on y ajoute), event_log, app_state, ni aucune table de paie, de temps, d'Urlaub ou
--    d'Abwesenheit (RH). Aucun TRUNCATE, aucun DROP.
--
-- B · zurücknehmen : le texte d'une Rückmeldung retirée n'est plus en clair — c'est déjà le corps de
--   tagesbericht_rueckmeldung_zuruecknehmen dans 20261125220000 (marque « — zurückgenommen — », TB-1, 2d30fa1854) :
--   cette migration ne la redéfinit PAS (banc : la marque est vérifiée ici).
--
-- PAIE : aucun lien. Aucune table ni fonction de Lohn, d'Urlaub, d'Abwesenheit, de Zeitbefund ou du
-- Stundenzettel n'est lue ni écrite.
--
-- ROLLBACK : clés d'étape à "aus" : l'Auskunft revient au sommaire d'A+1a, le Schwärzen d'étape refuse (42501) ;
-- tagesbericht:aufbewahrung_loeschen = "aus" interdit la purge réelle. Complet (jamais joué d'office) :
-- supabase/rollback/20261125310000_tagesbericht_dsgvo_etapes_inverse.sql (tagesbericht_auskunft reprend le corps de
-- 20261125100000 à l'octet, tagesbericht_aufbewahrung_purgen celui de 20261125110000 à l'octet ; les deux fonctions
-- neuves tombent ; la colonne weitergaben.korrekturen RESTE). Ce qui a été schwärzé ou purgé ne revient pas.
-- Fiches : docs/schalter/tagesbericht-datenschutz.md, docs/schalter/tagesbericht-aufbewahrung-loeschen.md (§ A+3)
-- Banc : src/modules/tagesbericht/__tests__/dsgvo-etapes-pglite.test.js
-- =============================================================================

-- ⓪ ---------------------------------------------------------------------------
do $do$
begin
  if to_regclass('public.tagesbericht_rueckmeldungen') is null or to_regclass('public.tagesbericht_weitergaben') is null
     or to_regclass('public.tagesbericht_ziele') is null or to_regclass('public.tagesbericht_ziel_messpunkte') is null
     or to_regclass('public.tagesbericht_fenster') is null or to_regclass('public.tagesbericht_absagen') is null
     or to_regprocedure('public.tagesbericht_auskunft(integer)') is null
     or to_regprocedure('public.tagesbericht_aufbewahrung_purgen(date,boolean)') is null then
    raise exception 'A+3 (20261125310000) braucht 20261125100000, 110000, 200000, 220000 und 240000' using errcode = 'P0001';
  end if;
end
$do$;

-- ① ---------------------------------------------------------------------------
alter table public.tagesbericht_weitergaben add column if not exists korrekturen jsonb not null default '[]'::jsonb;
comment on column public.tagesbericht_weitergaben.korrekturen is
  'Tagesbericht A+3 (DSGVO Art. 17) : Spur einer Schwärzung der Notiz [{ art, feld, am, durch }] — nie ein Inhalt, nie eine Person. Nur über RPC.';

-- ③ (interne, avant ②) --------------------------------------------------------
-- La version d'un texte d'étape : ziel et schritt = la version de l'objectif ; sinon 1 + le nombre de korrekturen.
create or replace function public.tagesbericht_stufen_version(p_objekt text, p_id uuid)
returns int
language sql
stable
security definer
set search_path = ''
as $$
  select case p_objekt
    when 'rueckmeldung' then (select 1 + jsonb_array_length(r.korrekturen) from public.tagesbericht_rueckmeldungen r where r.id = p_id)
    when 'weitergabe' then (select 1 + jsonb_array_length(w.korrekturen) from public.tagesbericht_weitergaben w where w.id = p_id)
    when 'messpunkt' then (select 1 + jsonb_array_length(m.korrekturen) from public.tagesbericht_ziel_messpunkte m where m.id = p_id)
    when 'ziel' then (select z.version from public.tagesbericht_ziele z where z.id = p_id)
    when 'schritt' then (select z.version from public.tagesbericht_ziel_schritte s
                           join public.tagesbericht_ziele z on z.id = s.ziel_id where s.id = p_id)
  end;
$$;
revoke all on function public.tagesbericht_stufen_version(text, uuid) from public, anon, authenticated;
grant execute on function public.tagesbericht_stufen_version(text, uuid) to service_role;

-- ② ---------------------------------------------------------------------------
-- Auskunft (Art. 15) et export (Art. 20) : TOUJOURS soi. Le corps de 20261125100000, puis les sections d'étape,
-- chacune seulement sous sa clé (absente : la clé de la section n'existe pas dans la réponse).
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

-- ③ ---------------------------------------------------------------------------
-- Schwärzen (Art. 17) d'un texte de B ou E. Le texte devient la marque ; une trace par rôle ; version exigée.
create or replace function public.tagesbericht_stufen_schwaerzen(p_objekt text, p_id uuid, p_feld text, p_version int)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  k text := public.tagesbericht_datenschutz_konto();
  v_marke constant text := '— geschwärzt —';
  v_selbst boolean;
  v_darf boolean;
  v_text text;
  v_version int;
  v_durch text;
  v_ziel uuid;
  r public.tagesbericht_rueckmeldungen;
  w public.tagesbericht_weitergaben;
  z public.tagesbericht_ziele;
  s public.tagesbericht_ziel_schritte;
  m public.tagesbericht_ziel_messpunkte;
begin
  if p_objekt is null or p_id is null or p_feld is null
     or not ((p_objekt = 'rueckmeldung' and p_feld = 'text')
          or (p_objekt = 'weitergabe' and p_feld = 'notiz')
          or (p_objekt = 'ziel' and p_feld in ('titel', 'beschreibung', 'warum', 'stand_notiz'))
          or (p_objekt = 'schritt' and p_feld = 'titel')
          or (p_objekt = 'messpunkt' and p_feld = 'notiz')) then
    raise exception 'Schwärzen: Objekt oder Feld ungültig' using errcode = '22023';
  end if;
  -- sans clé neuve : B derrière tagesbericht:dialog, E derrière tagesbericht:ziele
  if p_objekt in ('rueckmeldung', 'weitergabe') and not public.tagesbericht_dialog_an() then
    raise exception 'Rückmeldungen im Tagesbericht sind ausgeschaltet' using errcode = '42501';
  end if;
  if p_objekt in ('ziel', 'schritt', 'messpunkt') and not public.tagesbericht_ziele_an() then
    raise exception 'Ziele sind ausgeschaltet' using errcode = '42501';
  end if;

  if p_objekt = 'rueckmeldung' then
    select * into r from public.tagesbericht_rueckmeldungen x where x.id = p_id for update;
    if not found then raise exception 'Nichts zu schwärzen' using errcode = '22023'; end if;
    v_selbst := r.von = ich;
    v_text := case when r.zurueckgezogen_am is null and not (r.korrekturen @> '[{"art":"geschwaerzt"}]'::jsonb) then r.text end;
  elsif p_objekt = 'weitergabe' then
    select * into w from public.tagesbericht_weitergaben x where x.id = p_id for update;
    if not found then raise exception 'Nichts zu schwärzen' using errcode = '22023'; end if;
    v_selbst := w.von = ich;
    v_text := w.notiz;
  elsif p_objekt = 'ziel' then
    select * into z from public.tagesbericht_ziele x where x.id = p_id for update;
    if not found then raise exception 'Nichts zu schwärzen' using errcode = '22023'; end if;
    -- la personne : seulement la note de Stand de SON Entwicklungsziel (elle seule l'écrit)
    v_selbst := p_feld = 'stand_notiz' and z.art = 'person' and z.profil_id = ich;
    v_text := case p_feld when 'titel' then z.titel when 'beschreibung' then z.beschreibung
                          when 'warum' then z.warum else z.stand_notiz end;
    v_ziel := z.id;
  elsif p_objekt = 'schritt' then
    select * into s from public.tagesbericht_ziel_schritte x where x.id = p_id for update;
    if not found then raise exception 'Nichts zu schwärzen' using errcode = '22023'; end if;
    select * into z from public.tagesbericht_ziele x where x.id = s.ziel_id for update;
    v_selbst := z.art = 'person' and z.profil_id = ich;
    v_text := s.titel;
    v_ziel := z.id;
  else
    select * into m from public.tagesbericht_ziel_messpunkte x where x.id = p_id for update;
    if not found then raise exception 'Nichts zu schwärzen' using errcode = '22023'; end if;
    v_selbst := m.erfasst_von is not distinct from ich;
    v_text := m.notiz;
  end if;

  v_darf := coalesce(v_selbst, false) or k = 'leitung';
  if not v_darf then
    raise exception 'Keine Berechtigung — nur eigene Texte' using errcode = '42501';
  end if;
  v_version := public.tagesbericht_stufen_version(p_objekt, p_id);
  if p_version is distinct from v_version then
    raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
  end if;
  if v_text is null or btrim(v_text) = '' or v_text = v_marke then
    raise exception 'Nichts zu schwärzen' using errcode = '22023';
  end if;
  v_durch := case when coalesce(v_selbst, false) then 'selbst' else 'leitung' end;   -- un RÔLE, jamais un uuid

  if p_objekt = 'rueckmeldung' then
    update public.tagesbericht_rueckmeldungen x set text = v_marke, geaendert_am = now(),
      korrekturen = x.korrekturen || jsonb_build_array(jsonb_build_object('art', 'geschwaerzt', 'feld', 'text',
        'am', now(), 'durch', v_durch))
     where x.id = p_id;
  elsif p_objekt = 'weitergabe' then
    update public.tagesbericht_weitergaben x set notiz = v_marke,
      korrekturen = x.korrekturen || jsonb_build_array(jsonb_build_object('art', 'geschwaerzt', 'feld', 'notiz',
        'am', now(), 'durch', v_durch))
     where x.id = p_id;
  elsif p_objekt = 'ziel' then
    update public.tagesbericht_ziele x set
      titel = case when p_feld = 'titel' then v_marke else x.titel end,
      beschreibung = case when p_feld = 'beschreibung' then v_marke else x.beschreibung end,
      warum = case when p_feld = 'warum' then v_marke else x.warum end,
      stand_notiz = case when p_feld = 'stand_notiz' then v_marke else x.stand_notiz end,
      version = x.version + 1, geaendert_am = now(),
      korrekturen = x.korrekturen || jsonb_build_array(jsonb_build_object('art', 'geschwaerzt', 'feld', p_feld,
        'am', now(), 'durch', v_durch))
     where x.id = p_id;
  elsif p_objekt = 'schritt' then
    update public.tagesbericht_ziel_schritte x set titel = v_marke, geaendert_am = now() where x.id = p_id;
    update public.tagesbericht_ziele x set version = x.version + 1, geaendert_am = now(),
      korrekturen = x.korrekturen || jsonb_build_array(jsonb_build_object('art', 'geschwaerzt', 'feld', 'schritt',
        'schritt_id', p_id, 'am', now(), 'durch', v_durch))
     where x.id = v_ziel;
  else
    update public.tagesbericht_ziel_messpunkte x set notiz = v_marke,
      korrekturen = x.korrekturen || jsonb_build_array(jsonb_build_object('art', 'geschwaerzt', 'feld', 'notiz',
        'am', now(), 'durch', v_durch))
     where x.id = p_id;
  end if;
  return jsonb_build_object('objekt', p_objekt, 'id', p_id, 'feld', p_feld, 'geschwaerzt', true,
    'durch', v_durch, 'version', public.tagesbericht_stufen_version(p_objekt, p_id));
end;
$$;
revoke execute on function public.tagesbericht_stufen_schwaerzen(text, uuid, text, int) from public, anon;
grant execute on function public.tagesbericht_stufen_schwaerzen(text, uuid, text, int) to authenticated, service_role;

-- ④ ---------------------------------------------------------------------------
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
