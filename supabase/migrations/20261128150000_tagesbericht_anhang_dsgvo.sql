-- =============================================================================
-- 20261128150000 · TAGESBERICHT — LES PIÈCES JOINTES DANS LA PURGE (Q5) ET L'AUSKUNFT (Art. 15) (audit lot F, 28.11.2026).
-- CONSTAT (reproduit en PGlite, banc anhang-dsgvo-pglite) : 20261127120000 a posé tagesbericht_anhaenge
-- (tag_id → tagesbericht_tage, SANS ON DELETE) sans toucher la purge. Une purge RÉELLE dont la limite passe un jour
-- qui porte une pièce jointe (même archivée, même jamais confirmée) s'arrête net : 23503 (clé étrangère), TOUT est
-- annulé — aucune donnée échue ne part plus, pour personne. À blanc : la pièce jointe n'est ni comptée ni annoncée.
-- De même, tagesbericht_auskunft(jahr) ne rend pas les pièces jointes de la personne (nom, type, taille, quand) :
-- l'Auskunft rend pourtant tout ce qui est stocké sur elle (règle tenue par D4, D5, F2, E4, Konzept-Rest B).
-- EXIGE 20261126230000 (la purge, l'Auskunft et leurs tables) et 20261127120000 (tagesbericht_anhaenge) : la garde ⓪ refuse la
-- pose sans elles. Aucune migration posée n'est réécrite.
-- =============================================================================
-- CE QUE CE FICHIER POSE (rejouable ; AUCUNE donnée existante touchée ; AUCUN droit neuf pour authenticated ni anon ;
-- l'interrupteur tagesbericht:aufbewahrung_loeschen N'EST PAS touché — il reste AUS, la purge réelle reste refusée) :
--  ⓪ garde : tagesbericht_anhaenge, la purge et l'Auskunft de 20261126230000 (« tagesbericht_uebergabe_quittungen »)
--    doivent exister, sinon P0001 (rien n'est posé).
--  ① la file public.tagesbericht_anhang_loeschauftraege (RLS ACTIVÉE, AUCUNE policy, tout REVOKÉ ; service_role :
--    SELECT, INSERT, DELETE) : (bucket, pfad, groesse, eingereiht_am). Le fichier d'une pièce jointe effacée ne peut
--    PAS quitter storage.objects par SQL (déclencheur storage.protect_delete de la plateforme, relu en prod le
--    28.11 : « use the Storage API » ; la maison n'efface d'ailleurs jamais d'objet en SQL). La purge inscrit donc
--    son CHEMIN ici ; un processus service_role (à écrire, jamais lancé d'office) le retire par l'API Storage
--    (storage.from('tagesbericht-anhang').remove([pfad])) puis efface la ligne de la file. Aucun nom de fichier,
--    aucun contenu : le chemin (uuid de compte / jour / uuid) et la taille. Tant qu'un chemin est dans la file, plus
--    aucune RPC ni policy ne rend le fichier (la ligne tagesbericht_anhaenge est partie : tagesbericht_anhang_lesbar
--    rend faux).
--  ② tagesbericht_auskunft(int) redéfinie — le corps POSÉ PAR 20261126230000 MOT POUR MOT, plus, dans la réponse
--    d'une ANNÉE, `anhaenge` : SES pièces jointes de l'année (archivées et non confirmées comprises : id, datum, name,
--    typ, groesse, erstellt_am, hochgeladen_am, archiviert_am ; jamais le chemin, ni erstellt_von ni archiviert_von)
--    — seulement s'il y en a : sinon, le JSON de 230000 au bit près. Le fichier lui-même se relit par l'écran
--    (tagesbericht_anhaenge_lesen, clé tagesbericht:anhang). Droits identiques (authenticated, service_role).
--  ③ tagesbericht_aufbewahrung_purgen(date, boolean) redéfinie — le corps POSÉ PAR 20261126230000 MOT POUR MOT, plus
--    tagesbericht_anhaenge dans la LISTE FERMÉE : échue avec son jour (le jour du Tagesbericht, g.datum < grenze),
--    archivée ou non ; LOCK, AVANT, dû, DELETE (AVANT tagesbericht_tage), APRÈS comme les autres tables ; la file
--    dans le LOCK ; la réponse porte en plus `anhang_dateien_eingereiht` (le nombre de chemins inscrits). Commentaire :
--    + lot F. Droits identiques (service_role seul).
--
-- PAIE : aucun lien. Aucune table ni fonction de Lohn, d'Urlaub, d'Abwesenheit, de Zeitbefund ou du Stundenzettel.
-- ROLLBACK (jamais joué d'office) : supabase/rollback/20261128150000_tagesbericht_anhang_dsgvo_inverse.sql (la purge
-- et l'Auskunft reprennent le corps de 20261126230000 À L'OCTET ; la file RESTE avec ses lignes).
-- Banc : src/modules/tagesbericht/__tests__/anhang-dsgvo-pglite.test.js
-- =============================================================================

-- ⓪ ---------------------------------------------------------------------------
do $garde$
begin
  if to_regclass('public.tagesbericht_anhaenge') is null then
    raise exception '20261127120000_tagesbericht_anhang doit être posée avant 20261128150000 : tagesbericht_anhaenge manque'
      using errcode = 'P0001';
  end if;
  if to_regprocedure('public.tagesbericht_aufbewahrung_purgen(date,boolean)') is null
     or position('tagesbericht_uebergabe_quittungen' in (select p.prosrc from pg_catalog.pg_proc p
                   where p.oid = to_regprocedure('public.tagesbericht_aufbewahrung_purgen(date,boolean)'))) = 0 then
    raise exception '20261126230000_tagesbericht_uebergabe_quittung doit être posée avant 20261128150000 : la purge de 230000 manque'
      using errcode = 'P0001';
  end if;
  if to_regprocedure('public.tagesbericht_auskunft(integer)') is null
     or position('uebergabe_quittungen' in (select p.prosrc from pg_catalog.pg_proc p
                   where p.oid = to_regprocedure('public.tagesbericht_auskunft(integer)'))) = 0 then
    raise exception '20261126230000_tagesbericht_uebergabe_quittung doit être posée avant 20261128150000 : l''Auskunft de 230000 manque'
      using errcode = 'P0001';
  end if;
end
$garde$;

-- ① ---------------------------------------------------------------------------
create table if not exists public.tagesbericht_anhang_loeschauftraege (
  bucket        text not null default 'tagesbericht-anhang' check (bucket = 'tagesbericht-anhang'),
  pfad          text not null,
  groesse       bigint,
  eingereiht_am timestamptz not null default now(),
  primary key (bucket, pfad)
);
comment on table public.tagesbericht_anhang_loeschauftraege is
  'Tagesbericht Aufbewahrung (lot F, 20261128150000) : Dateien gelöschter Anhänge, die über die Storage-API aus dem Bucket tagesbericht-anhang zu entfernen sind (SQL darf storage.objects nicht löschen). Nur service_role. Zeile nach dem Entfernen löschen. Kein Bezug zu Lohn.';
alter table public.tagesbericht_anhang_loeschauftraege enable row level security;
revoke all on public.tagesbericht_anhang_loeschauftraege from public, anon, authenticated, service_role;
grant select, insert, delete on public.tagesbericht_anhang_loeschauftraege to service_role;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('tagesbericht_anhang_loeschauftraege', 'betrieb', 'Tagesbericht : Löschaufträge für Dateien gelöschter Anhänge (Aufbewahrung).', null, 0)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ② tagesbericht_auskunft : corps POSÉ PAR 20261126230000 MOT POUR MOT, + `anhaenge` dans la réponse d'une année (lot F).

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
  -- lot F (20261128150000) : SES pièces jointes de l'année (tagesbericht_anhaenge, 20261127120000), archivées et non
  -- confirmées comprises — nom, type, taille, quand ; jamais le chemin du fichier, ni erstellt_von ni archiviert_von
  -- (des uuid de compte) ; seulement s'il y en a : sinon, le JSON de 230000 au bit près. Indépendant des clés
  -- (Art. 15 : ce qui est stocké est rendu, comme D4, D5, F2, E4 et Konzept-Rest B)
  if exists (select 1 from public.tagesbericht_anhaenge a where a.profil_id = ich
                and a.datum between make_date(p_jahr, 1, 1) and make_date(p_jahr, 12, 31)) then
    v_aus := v_aus || jsonb_build_object('anhaenge', (select jsonb_agg(jsonb_build_object('id', a.id, 'datum', a.datum,
                         'name', a.name, 'typ', a.typ, 'groesse', a.groesse, 'erstellt_am', a.erstellt_am,
                         'hochgeladen_am', a.hochgeladen_am, 'archiviert_am', a.archiviert_am)
                         order by a.datum, a.erstellt_am, a.id)
                        from public.tagesbericht_anhaenge a
                       where a.profil_id = ich
                         and a.datum between make_date(p_jahr, 1, 1) and make_date(p_jahr, 12, 31)));
  end if;
  return v_aus;
end;
$$;
revoke execute on function public.tagesbericht_auskunft(int) from public, anon;
grant execute on function public.tagesbericht_auskunft(int) to authenticated, service_role;

-- ③ tagesbericht_aufbewahrung_purgen : corps POSÉ PAR 20261126230000 MOT POUR MOT, + les pièces jointes (lot F).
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
  -- lot F (20261128150000) : les pièces jointes des jours effacés (tagesbericht_anhaenge, 20261127120000)
  v_eingereiht int := 0;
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
    lock table public.tagesbericht_eintraege, public.tagesbericht_anhaenge, public.tagesbericht_anhang_loeschauftraege,
      public.tagesbericht_tage, public.tagesbericht_erinnerungen,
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
           'tagesbericht_anhaenge', (select count(*) from public.tagesbericht_anhaenge),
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
           'tagesbericht_anhaenge', (select count(*) from public.tagesbericht_anhaenge a
                                       join public.tagesbericht_tage g on g.id = a.tag_id where g.datum < grenze),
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
    -- lot F (20261128150000) : les pièces jointes du jour partent AVANT lui (tagesbericht_anhaenge.tag_id → tage,
    -- sans ON DELETE : sans cela 23503, tout annulé) — archivées ou non, confirmées ou non. Le FICHIER ne peut pas
    -- quitter storage.objects en SQL (déclencheur storage.protect_delete : « use the Storage API ») : son chemin est
    -- inscrit dans tagesbericht_anhang_loeschauftraege, d'où un processus service_role le retire par l'API Storage
    insert into public.tagesbericht_anhang_loeschauftraege (bucket, pfad, groesse)
    select 'tagesbericht-anhang', a.pfad, a.groesse from public.tagesbericht_anhaenge a
      join public.tagesbericht_tage g on g.id = a.tag_id where g.datum < grenze
    on conflict (bucket, pfad) do nothing;
    get diagnostics v_eingereiht = row_count;
    delete from public.tagesbericht_anhaenge a using public.tagesbericht_tage g
     where a.tag_id = g.id and g.datum < grenze;
    get diagnostics n = row_count; geloescht := geloescht || jsonb_build_object('tagesbericht_anhaenge', n);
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
      'tagesbericht_anhaenge', (select count(*) from public.tagesbericht_anhaenge),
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
    'faellig', faellig, 'geloescht', geloescht, 'nachher', nachher,
    'anhang_dateien_eingereiht', v_eingereiht);
  insert into public.tagesbericht_loeschprotokoll (stichtag, grenze, ausgefuehrt, zahlen)
  values (s, grenze, aus, z);
  return z;
end;
$$;
comment on function public.tagesbericht_aufbewahrung_purgen(date, boolean) is
  'Tagesbericht A+ (Q5) + A+3 : Aufbewahrungslöschung, GESCHLOSSENE LISTE (tagesbericht_eintraege, _tage, _erinnerungen, _rueckmeldungen, _faden_gelesen, _gf_punkte, _weitergaben, _ziel_messpunkte, _ziel_schritte, _zielgespraech_ziele, _zielgespraeche, _auftrag_empfang, _ziele, _absagen, _fenster, _uebergaben — D4 20261125320000, vor _fenster gelöscht ; E4 20261125360000 : Zielgespräch mit datum vor der Grenze, Verknüpfungen zuerst, vor _ziele ; ein von einem behaltenen Zielgespräch zitiertes Ziel bleibt ; G1 20261125370000 : Empfangsjournal mit datum vor der Grenze, der Auftrag bleibt ; R4 20261125390000 : ein Fenster ohne bis (bis auf Weiteres) mit von vor der Grenze, samt seinen Übergabe-Notizen ; G2 20261125410000 : Ablauf-Dossiers (funktion_folge in state:ketten, sonst nichts dort) mit Ende vor der Grenze — Ende = letzte datierte Tatsache des Ablaufs, sonst sein Beginn ; G2b 20261125420000 : mit jedem gelöschten Ablauf-Dossier die Aufgaben seiner Schritte (state:koordination, kette:<Dossier>:folge_<n>), sonst keine Aufgabe ; G2c 20261125430000 : mit jedem gelöschten Ablauf-Dossier seine Verlaufseinträge (kette_* zum Dossier, aufgabe_* zu seinen Aufgaben ; state:eventlog*, archiv.eventlog_kv_tage — nicht event_log), und die Erinnerungen seiner Aufgaben (state:aufgabenerinnerung, -zurueck) ; keine Benachrichtigung ; D5 20261126120000 : Frist-Erledigungen (tagesbericht_frist_erledigt) mit faellig_am vor der Grenze, die Frist-Regel bleibt ; lot F 20261128150000 : Anhänge (tagesbericht_anhaenge) mit ihrem Tag, vor _tage ; ihre Dateien (Bucket tagesbericht-anhang) in tagesbericht_anhang_loeschauftraege zum Entfernen über die Storage-API ; Konzept-Rest B 20261126230000 : Quittungen „Gelesen und übernommen“ mit ihrer Übergabe-Notiz (vor _uebergaben) und Rückgabe-Notizen nach der Regel der Übergabe-Notiz (vor _fenster)), Tag des Jahres J bis 31.12.(J+3); Übergabe-Notiz: letzter Tag ihres Fensters. Standard: Probelauf (ohne Sperre). Echt nur mit read_from tagesbericht:aufbewahrung_loeschen = an. Stichtag 01.01.2026 bis heute. Nur service_role.';
revoke all on function public.tagesbericht_aufbewahrung_purgen(date, boolean) from public, anon, authenticated;
grant execute on function public.tagesbericht_aufbewahrung_purgen(date, boolean) to service_role;
