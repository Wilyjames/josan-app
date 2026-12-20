-- =============================================================================
-- 20261125280000 · TAGESBERICHT — F2 : VORSCHLAG (le brouillon proposé, panneau « Aus dem Cockpit »).
-- Concept v7 §4 « F2+ · Brouillon et Josan » ; axe T5 §2.2, §4.1, §4.3 ; axe T8 §2.2 F et §2.4 (Art. 21) ;
-- décisions du propriétaire §0 Q1, Q7 et « NON à P2 et NON à P6 » (F2b SUPPRIMÉ : aucun compteur du profil de
-- paie, aucune sous-clé). Écrite contre 20261124210000 (posée en prod, INCHANGÉE), 20261124220000,
-- 20261124230000, 20261125000000, 20261125100000 et 20261125110000 : aucune n'est modifiée.
-- =============================================================================
-- CE QUE CE FICHIER POSE (rejouable ; AUCUNE donnée existante touchée ; AUCUN droit neuf ou retiré ;
-- AUCUN DELETE ; AUCUNE écriture dans event_log ni app_state ; event_log est LU, jamais écrit) :
--  ① deux colonnes (ALTER … ADD COLUMN, les tables gardent leur gabarit : RLS ACTIVÉE, AUCUNE policy, tout
--    REVOKÉ — 20261124210000 ①) :
--    · tagesbericht_eintraege.herkunft jsonb '{}' — la PROVENANCE d'un champ repris d'un Vorschlag :
--      { erledigt | geplant | zielbezug : 'vorschlag' | 'vorschlag_bearbeitet' | 'geplant_uebernommen' }.
--      À l'écran : « vorgeschlagen » tant que la proposition n'est pas reprise (client seul, rien au serveur),
--      puis « aus Vorschlag » (cette colonne). Une marque d'un champ VIDE n'est jamais rendue (elle tombe à
--      la prochaine écriture de la marque). tagesbericht_tag_json n'est PAS touché : la leitung ne voit
--      jamais la marque (décision TB.2, annexe §7 F), ni l'Auskunft d'un autre.
--    · tagesbericht_personen.vorschlag_aus boolean false — l'OPPOSITION personnelle (DSGVO Art. 21) :
--      vrai = aucun Vorschlag, aucune source lue.
--  ② l'interrupteur PROPRE read_from["tagesbericht:vorschlag"] = "an", EN PLUS de
--    read_from["tagesbericht:modul"] = "an" ; l'une ou l'autre ABSENTE (ou autre valeur) = AUS : toute RPC de
--    ce fichier refuse (42501), rien n'est lu ni écrit ; la Stufe A et A+ restent au bit près.
--  ③ QUI (tagesbericht_vorschlag_konto) : tagesbericht_konto() (module, anon, profil inactif, Mitarbeiter →
--    42501), PUIS la clé, PUIS un compte BUREAU seulement : la leitung (sonder.vollzugriff : Geschäftsführung,
--    Administrator) reçoit 42501 — elle ne lit jamais le brouillon de personne, ni le sien n'existe.
--    Aucun paramètre de profil nulle part : c'est TOUJOURS auth.uid().
--  ④ RPC (EXECUTE à authenticated et service_role ; jamais anon) :
--    · tagesbericht_vorschlag_lesen(p_datum)   les sources du brouillon, en COMPTES seulement :
--        p_datum ∈ [heute − 7 ; heute] (Berlin), sinon 22023 (jamais le futur, jamais l'histoire) ;
--        opposition (vorschlag_aus) → { abgewaehlt: true }, rien lu ;
--        jour Urlaub / Krank / Frei (lu dans tagesbericht_tage, le rapport LUI-MÊME) → { gesperrt: true },
--        rien d'autre lu (event_log non plus) ;
--        sinon { letzter_tag, verlauf, auftragsbuch } :
--          letzter_tag   son dernier jour écrit AVANT p_datum (≤ 14 jours) qui a un « Geplant » :
--                        { datum, geplant: nombre de tâches } — le TEXTE se relit par tagesbericht_lesen (soi) ;
--          verlauf       SES propres actes du jour (event_log, quelle_key 'verlauf', akteur = auth.uid() posé
--                        par le serveur à l'écriture, demo exclu), par (rolle, domaene) : anzahl, ≤ 3 aktionen
--                        (code ADMIS + nombre), thema_id si la GF a relié ce domaine à une tâche que la personne tient
--                        ce jour-là (tagesbericht_signale, typ 'verlauf_<domaene>', aktiv) ; JAMAIS ref,
--                        details, vorher, nachher, grund, akteur_name, une heure ; domaines et profils en LISTE
--                        FERMÉE (ci-dessous) ; null = « nicht gelesen » (journal éteint, ou pas dans la table) ;
--          auftragsbuch  le livre des ordres de Josan sur le compte (smart_konto_ablage, art 'auftraege', si
--                        read_from["smart.auftragsbuch_server"] = "ein") : { erledigt: nombre d'ordres soldés
--                        « erledigt » ce jour-là, hors simple « zeigen » } ; null = « nicht gelesen ». Jamais un
--                        titre.
--        Rien n'est stocké par la lecture ; l'appel n'est pas journalisé.
--    · tagesbericht_herkunft_lesen(p_datum)    la provenance de SES champs ce jour-là { datum, herkunft:
--        { <thema_id>: { feld: wert } } } (champs non vides seulement).
--    · tagesbericht_herkunft_setzen(p_datum, p_thema_id, p_feld, p_wert)   poser (ou retirer : p_wert null) la
--        marque d'UN champ de SON jour, p_datum ∈ [heute − 7 ; heute] ; le champ doit être enregistré et non
--        vide (22023 « erst speichern ») ; jour Urlaub/Krank/Frei → 22023 ; ni version, ni korrektur : la
--        marque n'est pas le texte ; rejeu identique sans effet.
--    · tagesbericht_vorschlag_abwahl(p_aus)    l'opposition (Art. 21) : vrai = plus de Vorschlag ; faux =
--        de nouveau. Une ligne personen absente est créée (std_*, farbe, geaendert_* : null) ; une ligne
--        présente ne change QUE vorschlag_aus.
--  ⑤ fonctions internes (EXECUTE service_role seul) : tagesbericht_vorschlag_an(), tagesbericht_vorschlag_konto(),
--    tagesbericht_vorschlag_iso_tag(text).
--
-- LISTES FERMÉES DU VERLAUF (décision du lot, concept T5 §2.2 « refusé comme source ») : un domaine ou un
-- profil absent de la liste n'est jamais compté. Domaines : les métiers du bureau seulement — hors liste,
-- notamment, la paie et tout ce qui la touche (décision P2 NON du propriétaire ; P6 NON), les absences, les
-- demandes, les dossiers de personnel, les confirmations d'heures et la Durchführung, le chat et les
-- notifications (contenu de tiers), system, app, assistent, demo, test. Profils : ceux du bureau, sans le
-- profil de la paie (le compte d'un bureau qui porte AUSSI ce profil : ses actes sous ce profil ne sont jamais
-- comptés). ACTES : filtre FERMÉ par ADMISSION (v_aktionen, 26 codes, tous hors paie, jumelle client
-- VORSCHLAG_AKTIONEN au caractère près) ; un acte n'est compté et nommé QUE si son code est dans la liste — un
-- code inconnu, nouveau ou d'un autre module n'est JAMAIS compté (admission, pas exclusion). Élargir une liste =
-- une migration neuve, relue. Décision du propriétaire (prudence P2) : les Leistungsnachweise sont HORS liste
-- (aucun code ln_*, ni le domaine ln, ni le profil lnb).
--
-- MODÈLE DE LANGUE (Q7) : rien ici ne part vers un modèle ; le texte du rapport n'est jamais envoyé.
-- PAIE : aucun lien. Aucune table ni fonction de la paie, des congés, des absences, des constats d'heures ni
-- des feuilles d'heures n'est lue ni écrite (le banc le vérifie sur le texte de ce fichier, commentaires compris).
--
-- ROLLBACK : la clé read_from["tagesbericht:vorschlag"] = "aus" éteint tout (42501). Complet (jamais joué
-- d'office) : supabase/rollback/20261125280000_tagesbericht_vorschlag_inverse.sql (les fonctions tombent ; les
-- COLONNES herkunft et vorschlag_aus RESTENT avec leurs valeurs et se relisent au re-aller).
-- Fiche : docs/schalter/tagesbericht-vorschlag.md
-- Bancs : src/modules/tagesbericht/__tests__/vorschlag-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
alter table public.tagesbericht_eintraege add column if not exists herkunft jsonb not null default '{}'::jsonb
  constraint tagesbericht_eintraege_herkunft_check check (
    jsonb_typeof(herkunft) = 'object'
    and (herkunft - 'erledigt' - 'geplant' - 'zielbezug') = '{}'::jsonb
    and coalesce(herkunft ->> 'erledigt', 'vorschlag') in ('vorschlag', 'vorschlag_bearbeitet', 'geplant_uebernommen')
    and coalesce(herkunft ->> 'geplant', 'vorschlag') in ('vorschlag', 'vorschlag_bearbeitet', 'geplant_uebernommen')
    and coalesce(herkunft ->> 'zielbezug', 'vorschlag') in ('vorschlag', 'vorschlag_bearbeitet', 'geplant_uebernommen'));
comment on column public.tagesbericht_eintraege.herkunft is
  'Tagesbericht F2 : Herkunft eines Feldes aus einem Vorschlag ({feld: vorschlag|vorschlag_bearbeitet|geplant_uebernommen}). Nur über RPC, nur für die Person selbst.';

alter table public.tagesbericht_personen add column if not exists vorschlag_aus boolean not null default false;
comment on column public.tagesbericht_personen.vorschlag_aus is
  'Tagesbericht F2 (DSGVO Art. 21) : true = die Person hat den Vorschlag abgewählt; keine Quelle wird gelesen. Nur über RPC.';

-- ② ---------------------------------------------------------------------------
create or replace function public.tagesbericht_vorschlag_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'tagesbericht:vorschlag' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.tagesbericht_vorschlag_an() is
  'Tagesbericht F2 : read_from["tagesbericht:vorschlag"] = "an" (zusätzlich zu tagesbericht:modul). Absent = AUS.';
revoke all on function public.tagesbericht_vorschlag_an() from public, anon, authenticated;
grant execute on function public.tagesbericht_vorschlag_an() to service_role;

-- ③ le compte BUREAU de soi : tagesbericht_konto() d'abord, puis la clé, puis jamais la leitung.
create or replace function public.tagesbericht_vorschlag_konto()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  k text := public.tagesbericht_konto();
begin
  if not public.tagesbericht_vorschlag_an() then
    raise exception 'Der Vorschlag ist ausgeschaltet' using errcode = '42501';
  end if;
  if k is distinct from 'buero' then
    raise exception 'Keine Berechtigung — der Vorschlag gehört nur zum eigenen Büro-Konto' using errcode = '42501';
  end if;
  return auth.uid();
end;
$$;
revoke all on function public.tagesbericht_vorschlag_konto() from public, anon, authenticated;
grant execute on function public.tagesbericht_vorschlag_konto() to service_role;

-- Un horodatage ISO de l'appareil (livre des ordres) → le jour de Berlin ; illisible → null (jamais une erreur).
create or replace function public.tagesbericht_vorschlag_iso_tag(p text)
returns date
language plpgsql
stable
set search_path = ''
as $$
begin
  if p is null or p !~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}' then return null; end if;
  return (p::timestamptz at time zone 'Europe/Berlin')::date;
exception when others then
  return null;
end;
$$;
revoke all on function public.tagesbericht_vorschlag_iso_tag(text) from public, anon, authenticated;
grant execute on function public.tagesbericht_vorschlag_iso_tag(text) to service_role;

-- ④ ---------------------------------------------------------------------------
-- Les sources du brouillon de SOI pour p_datum, en COMPTES seulement.
create or replace function public.tagesbericht_vorschlag_lesen(p_datum date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := public.tagesbericht_vorschlag_konto();
  v_heute date := public.tagesbericht_heute();
  v_karte jsonb;
  v_von timestamptz;
  v_bis timestamptz;
  v_letzter jsonb;
  v_verlauf jsonb := null;
  v_buch jsonb := null;
  -- LISTES FERMÉES (voir l'en-tête) : un domaine ou un profil hors liste n'est jamais compté
  v_domaenen text[] := array['anschlaege', 'audit', 'datencenter', 'dateien', 'dossier', 'einsatzsteuerung',
    'erfahrung', 'fahrgemeinschaft', 'fuhrpark', 'kette', 'koordination', 'kraftstoff', 'material',
    'notation', 'plan', 'planung', 'projekte', 'smart', 'stammdaten', 'statistik', 'unterkunft', 'verwaltung',
    'zugaenge'];
  v_rollen text[] := array['teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker',
    'projektmanager', 'kraftstoff', 'fuhrpark', 'verwaltung', 'material', 'qm'];
  -- ADMISSION des actes : seuls ces codes, tous hors paie, sont comptés et nommés ; tout autre code (inconnu,
  -- nouveau, ou d'un autre module) est ignoré. Jumelle client : VORSCHLAG_AKTIONEN (vorschlag.js), même texte.
  v_aktionen text[] := array['schicht_geaendert', 'schicht_zugewiesen', 'schicht_entfernt',
    'schicht_status_geaendert', 'woche_angelegt', 'woche_kopiert', 'plan_kasten_freigegeben',
    'plan_kasten_uebernommen', 'plan_vorschlag_uebernommen', 'artikel_angelegt', 'artikel_geaendert',
    'ausgabe_gebucht', 'rueckgabe_gebucht', 'aufgabe_angelegt', 'aufgabe_geaendert', 'aufgabe_status_geaendert',
    'problem_gemeldet', 'problem_erledigt', 'projekt_angelegt', 'projekt_geaendert', 'fahrzeug_geaendert',
    'fahrt_angelegt', 'dokument_erfasst', 'befund_angelegt', 'nichtkonformitaet_erfasst', 'kette_schritt_erledigt'];
begin
  if p_datum is null or p_datum > v_heute or p_datum < v_heute - 7 then
    raise exception 'Vorschlag nur für heute und die letzten 7 Tage' using errcode = '22023';
  end if;
  if exists (select 1 from public.tagesbericht_personen x where x.profil_id = ich and x.vorschlag_aus) then
    return jsonb_build_object('datum', p_datum, 'abgewaehlt', true, 'gesperrt', false);
  end if;
  -- Urlaub / Krank / Frei : lu dans le rapport LUI-MÊME ; rien d'autre n'est lu
  if exists (select 1 from public.tagesbericht_tage g
              where g.profil_id = ich and g.datum = p_datum and g.archiviert_am is null
                and g.status in ('urlaub', 'krank', 'frei')) then
    return jsonb_build_object('datum', p_datum, 'abgewaehlt', false, 'gesperrt', true);
  end if;

  -- S1 · son dernier jour écrit avant p_datum (≤ 14 jours) qui porte un « Geplant » : la date et un nombre
  select jsonb_build_object('datum', s.datum, 'geplant', s.n) into v_letzter
    from (select g.datum, count(*)::int n
            from public.tagesbericht_tage g
            join public.tagesbericht_eintraege e on e.tag_id = g.id and e.geplant is not null
           where g.profil_id = ich and g.archiviert_am is null
             and g.datum < p_datum and g.datum >= p_datum - 14
           group by g.datum
           order by g.datum desc
           limit 1) s;

  select c.value into v_karte from public.app_config c where c.key = 'read_from';
  v_karte := coalesce(v_karte, '{}'::jsonb);

  -- S2 · ses propres actes du Verlauf ce jour-là (jour de Berlin) ; journal éteint ou hors table : non lu
  if coalesce(v_karte ->> 'verlauf', '') in ('tables', 'dual') and coalesce(v_karte ->> 'verlauf:ganz', '') <> 'aus' then
    v_von := p_datum::timestamp at time zone 'Europe/Berlin';
    v_bis := (p_datum + 1)::timestamp at time zone 'Europe/Berlin';
    with akte as (
      select l.rolle, l.domaene, l.aktion
        from public.event_log l
       where l.quelle_key = 'verlauf' and l.akteur = ich and not coalesce(l.demo, false)
         and l.am >= v_von and l.am < v_bis
         and l.domaene = any (v_domaenen) and l.rolle = any (v_rollen)
         and l.aktion = any (v_aktionen)
    ), gruppe as (
      select a.rolle, a.domaene, count(*)::int n from akte a group by a.rolle, a.domaene
    ), aktion as (
      select a.rolle, a.domaene, a.aktion, count(*)::int n,
             row_number() over (partition by a.rolle, a.domaene order by count(*) desc, a.aktion) r
        from akte a
       group by a.rolle, a.domaene, a.aktion
    )
    select jsonb_build_object(
             'anzahl', coalesce(sum(g.n), 0)::int,
             'gruppen', coalesce(jsonb_agg(jsonb_build_object(
                 'rolle', g.rolle, 'domaene', g.domaene, 'anzahl', g.n,
                 'aktionen', coalesce((select jsonb_agg(jsonb_build_object('aktion', x.aktion, 'anzahl', x.n) order by x.r)
                                         from aktion x where x.rolle = g.rolle and x.domaene = g.domaene and x.r <= 3), '[]'::jsonb),
                 'thema_id', (select s.thema_id from public.tagesbericht_signale s
                               where s.typ = 'verlauf_' || g.domaene and s.aktiv and s.thema_id is not null
                                 and s.thema_id in (select a.thema_id from public.tagesbericht_themen_am(ich, p_datum) a)))
               order by g.n desc, g.rolle, g.domaene), '[]'::jsonb))
      into v_verlauf
      from gruppe g;
  end if;

  -- S3 · le livre des ordres de Josan sur le compte : un nombre d'ordres soldés « erledigt » ce jour-là
  if coalesce(v_karte ->> 'smart.auftragsbuch_server', '') = 'ein' then
    select jsonb_build_object('erledigt', count(*)::int) into v_buch
      from public.smart_konto_ablage a
      cross join lateral jsonb_array_elements(a.wert) x
     where a.profil = ich and a.art = 'auftraege'
       and jsonb_typeof(x.value) = 'object'
       and x.value ->> 'stand' = 'erledigt'
       and coalesce(x.value ->> 'stufe', '') <> 'zeigen'
       and public.tagesbericht_vorschlag_iso_tag(coalesce(x.value ->> 'geaendert', x.value ->> 'zeit')) = p_datum;
  end if;

  return jsonb_build_object('datum', p_datum, 'abgewaehlt', false, 'gesperrt', false,
    'letzter_tag', v_letzter, 'verlauf', v_verlauf, 'auftragsbuch', v_buch);
end;
$$;
revoke execute on function public.tagesbericht_vorschlag_lesen(date) from public, anon;
grant execute on function public.tagesbericht_vorschlag_lesen(date) to authenticated, service_role;

-- La provenance de SES champs un jour donné (champs non vides seulement).
create or replace function public.tagesbericht_herkunft_lesen(p_datum date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := public.tagesbericht_vorschlag_konto();
begin
  if p_datum is null then
    raise exception 'Datum fehlt' using errcode = '22023';
  end if;
  return jsonb_build_object('datum', p_datum, 'herkunft', coalesce((
    select jsonb_object_agg(e.thema_id::text, h.wert)
      from public.tagesbericht_tage g
      join public.tagesbericht_eintraege e on e.tag_id = g.id
      cross join lateral (select jsonb_strip_nulls(jsonb_build_object(
               'erledigt', case when e.erledigt is not null then e.herkunft ->> 'erledigt' end,
               'geplant', case when e.geplant is not null then e.herkunft ->> 'geplant' end,
               'zielbezug', case when e.zielbezug is not null then e.herkunft ->> 'zielbezug' end)) wert) h
     where g.profil_id = ich and g.datum = p_datum and g.archiviert_am is null
       and h.wert <> '{}'::jsonb), '{}'::jsonb));
end;
$$;
revoke execute on function public.tagesbericht_herkunft_lesen(date) from public, anon;
grant execute on function public.tagesbericht_herkunft_lesen(date) to authenticated, service_role;

-- Poser (ou retirer, p_wert null) la marque d'UN champ de SON jour. Ni version ni korrektur : ce n'est pas le texte.
create or replace function public.tagesbericht_herkunft_setzen(p_datum date, p_thema_id uuid, p_feld text, p_wert text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.tagesbericht_vorschlag_konto();
  v_heute date := public.tagesbericht_heute();
  g public.tagesbericht_tage;
  e public.tagesbericht_eintraege;
  v_text text;
  v_neu jsonb;
begin
  if p_datum is null or p_datum > v_heute or p_datum < v_heute - 7 then
    raise exception 'Vorschlag nur für heute und die letzten 7 Tage' using errcode = '22023';
  end if;
  if p_feld is null or p_feld not in ('erledigt', 'geplant', 'zielbezug') then
    raise exception 'Herkunft: Feld ungültig' using errcode = '22023';
  end if;
  if p_wert is not null and p_wert not in ('vorschlag', 'vorschlag_bearbeitet', 'geplant_uebernommen') then
    raise exception 'Herkunft: Wert ungültig' using errcode = '22023';
  end if;
  select * into g from public.tagesbericht_tage x
   where x.profil_id = ich and x.datum = p_datum and x.archiviert_am is null;
  if not found then
    raise exception 'Bitte zuerst speichern' using errcode = '22023';
  end if;
  if g.status in ('urlaub', 'krank', 'frei') then
    raise exception 'An diesem Tag gibt es keinen Vorschlag' using errcode = '22023';
  end if;
  select * into e from public.tagesbericht_eintraege x
   where x.tag_id = g.id and x.thema_id = p_thema_id
   for update;
  if not found then
    raise exception 'Bitte zuerst speichern' using errcode = '22023';
  end if;
  v_text := case p_feld when 'erledigt' then e.erledigt when 'geplant' then e.geplant else e.zielbezug end;
  if p_wert is not null and v_text is null then
    raise exception 'Bitte zuerst speichern' using errcode = '22023';
  end if;
  v_neu := case when p_wert is null then e.herkunft - p_feld else e.herkunft || jsonb_build_object(p_feld, p_wert) end;
  -- une marque d'un champ devenu vide tombe ici
  if e.erledigt is null then v_neu := v_neu - 'erledigt'; end if;
  if e.geplant is null then v_neu := v_neu - 'geplant'; end if;
  if e.zielbezug is null then v_neu := v_neu - 'zielbezug'; end if;
  if v_neu is distinct from e.herkunft then
    update public.tagesbericht_eintraege x set herkunft = v_neu where x.id = e.id;
  end if;
  return jsonb_build_object('datum', p_datum, 'thema_id', p_thema_id, 'herkunft', v_neu);
end;
$$;
revoke execute on function public.tagesbericht_herkunft_setzen(date, uuid, text, text) from public, anon;
grant execute on function public.tagesbericht_herkunft_setzen(date, uuid, text, text) to authenticated, service_role;

-- L'opposition (Art. 21) : vrai = plus de Vorschlag. Rien d'autre ne change dans la ligne.
create or replace function public.tagesbericht_vorschlag_abwahl(p_aus boolean)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.tagesbericht_vorschlag_konto();
begin
  if p_aus is null then
    raise exception 'Ja oder Nein' using errcode = '22023';
  end if;
  insert into public.tagesbericht_personen as x (profil_id, vorschlag_aus)
  values (ich, p_aus)
  on conflict (profil_id) do update set vorschlag_aus = excluded.vorschlag_aus;   -- std_*, farbe, hinweis_*, geaendert_* : intouchés
  return jsonb_build_object('abgewaehlt', p_aus);
end;
$$;
revoke execute on function public.tagesbericht_vorschlag_abwahl(boolean) from public, anon;
grant execute on function public.tagesbericht_vorschlag_abwahl(boolean) to authenticated, service_role;
