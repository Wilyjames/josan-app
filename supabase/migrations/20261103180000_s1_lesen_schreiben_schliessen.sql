-- =============================================================================
-- LOT S1 SÉCURITÉ (03.11.2026) — FERMER LA LECTURE MA ET L'ÉCRITURE DISPO
-- HORS MATRICE. Livré AUS : aucun verdict ne change tant que
-- 20261103180290 (EIN, séparée) n'est pas posée.
-- =============================================================================
-- CONSTAT (audit prod, session simulée, 03.11.) :
--  C1 un Mitarbeiter sans droit lit par REST 321/386 lignes de app_state et
--     34 tables miroirs (*_kv_*, policy app_state_lesbar(quelle)) : le journal
--     (state:eventlog*), les conf/conf2/wa/verf/ist de tous, qualis, rechnreg,
--     statistik, smart-bilanz, dossiers, akten, unterkunft*, les file:* de
--     tous, les chats d'autrui. Cause : le « else … true » final de
--     app_state_lesbar ; unbekannt_sperren ne joue qu'à l'écriture.
--  E1 un profil Dispo sans entrée de matrice écrit tout ce qu'il lit
--     (app_state_schreibbar retombe sur lesbar → true).
--
-- MESURE (lecture seule, 03.11.) : journaux PostgREST de prod 27.10–03.11,
-- les 84 comptes Mitarbeiter (role=mitarbeiter, aucun droit) : clés lues et
-- écrites par REST, RPC appelées. verlauf = tables, verlauf:kv = aus : le
-- Mitarbeiter n'a plus besoin de state:eventlog* au KV (ses lectures du
-- 31.10–03.11 sont le repli « carte pas encore lue », sans usage ; ses
-- écritures partent par verlauf_anhaengen). Liste blanche = ce que les écrans
-- MA (App.jsx MA, src/ma, src/modules/*/Ma*, KraftstoffBereich, SakraLn…)
-- importent, recoupé avec la mesure.
--
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée métier touchée) :
--  ① deux interrupteurs, AUS :
--     app_state_ma_schalter.lesen_scharf          (lecture MA hors liste)
--     app_state_matrix_schalter.schreiben_scharf  (écriture Dispo hors matrice)
--  ② app_state_ma_leseliste : la liste blanche MA (muster, règle) ;
--     liste blanche = cette liste ∪ app_state_eigen_spec (la part, inchangée)
--     ∪ app_state_ma_schreibregel (« qui écrit doit lire »), moins les 'zu'.
--  ③ app_state_schreibmatrix_ergaenzung : les clés que les écrans Dispo
--     écrivent sans ligne exacte de app_state_schreibmatrix ni de lacune —
--     muster (« * » final) → droits (a|b|c, catalogue rechte_katalog).
--     Séparée de la schreibmatrix : app_state_matrix_urteil lit celle-ci tout
--     de suite (scharf = true en prod) ; la Ergänzung ne joue qu'avec
--     schreiben_scharf → AUS = aujourd'hui.
--  ④ app_state_lesematrix : les clés sensibles, mappées sur les droits des
--     écrans qui les lisent, posées scharf = FALSE (sans effet) ; EIN les arme.
--     state:eventlog* : inchangée ici (r35 A4 : ansicht.verlauf) ; EIN l'arme.
--  ⑤ app_state_ma_lesen_urteil (nouveau), et ses deux juges
--     app_state_ma_lese_beteiligt (chat) / app_state_ma_lese_datei (file:*) ;
--     app_state_dispo_schreib_urteil (nouveau).
--  ⑥ app_state_lesbar : le corps PROD (20261103120000) + UN argument dans le
--     coalesce générique : coalesce(ma_lese_urteil, MA_LESEN_URTEIL,
--     lese_urteil, true). Ordre des branches nommées inchangé.
--     app_state_schreibbar : le corps PROD + UNE branche avant le repli sur
--     lesbar : dispo_schreib_urteil (null hors EIN / hors session Dispo).
--  Les tables miroirs (*_kv_*, eventlog_archiv_marken) gardent leur policy
--  app_state_lesbar(quelle) : elles suivent sans être touchées.
--
-- WELTEN : lesbar/schreibbar ne sont remplacées que si la base porte la forme
-- 20261103120000 (ou déjà celle-ci) — sinon NOTICE, comme 120000.
-- Bancs : src/__tests__/s1/s1-rls-fermer-pglite.test.js.
-- ROLLBACK :
--   update public.app_state_ma_schalter set lesen_scharf = false;
--   update public.app_state_matrix_schalter set schreiben_scharf = false;
--   -- (complet) les corps de lesbar/schreibbar de 20261103120000, puis :
--   delete from public.app_state_lesematrix where notiz like 'S1 %';
--   update public.app_state_lesematrix set scharf = false where grundschluessel = 'state:eventlog*';
--   drop function if exists public.app_state_ma_lesen_urteil(text), public.app_state_ma_lese_beteiligt(text),
--     public.app_state_ma_lese_datei(text), public.app_state_dispo_schreib_urteil(text);
--   drop table if exists public.app_state_ma_leseliste, public.app_state_schreibmatrix_ergaenzung;
--   alter table public.app_state_ma_schalter drop column if exists lesen_scharf;
--   alter table public.app_state_matrix_schalter drop column if exists schreiben_scharf;
-- =============================================================================

-- ① ---------------------------------------------------------------------------
-- (une base de banc sans la phase 1 / sans la matrice n'a pas la table : NOTICE, rien d'autre)
do $do$
begin
  if to_regclass('public.app_state_ma_schalter') is not null then
    alter table public.app_state_ma_schalter add column if not exists lesen_scharf boolean not null default false;
    comment on column public.app_state_ma_schalter.lesen_scharf is
      'S1 (03.11.2026) : true = la session Mitarbeiter ne lit que sa liste blanche (app_state_ma_lesen_urteil). false = comme avant.';
  else
    raise notice 'S1 : app_state_ma_schalter fehlt (diese Welt ohne Phase 1)';
  end if;
  if to_regclass('public.app_state_matrix_schalter') is not null then
    alter table public.app_state_matrix_schalter add column if not exists schreiben_scharf boolean not null default false;
    comment on column public.app_state_matrix_schalter.schreiben_scharf is
      'S1 (03.11.2026) : true = un profil Dispo n''écrit pas une clé sans ligne de matrice, de lacune ou de Ergänzung (app_state_dispo_schreib_urteil). false = comme avant.';
  else
    raise notice 'S1 : app_state_matrix_schalter fehlt';
  end if;
end
$do$;

-- ② ---------------------------------------------------------------------------
create table if not exists public.app_state_ma_leseliste (
  muster text primary key,
  regel  text not null check (regel in ('offen', 'zu', 'teil', 'beteiligt', 'eigene_datei')),
  notiz  text
);
comment on table public.app_state_ma_leseliste is
  'S1 (03.11.2026) : ce que la session Mitarbeiter lit EN PLUS de sa part (eigen_spec) et de ce qu''elle écrit (ma_schreibregel). offen = lit ; zu = ne lit pas (même si elle l''écrivait) ; teil = la part seulement ; beteiligt = chat dont elle est participante ; eigene_datei = ses propres fichiers. Muster « …* » = préfixe.';

-- ③ ---------------------------------------------------------------------------
create table if not exists public.app_state_schreibmatrix_ergaenzung (
  muster text primary key,
  recht  text not null,
  notiz  text
);
comment on table public.app_state_schreibmatrix_ergaenzung is
  'S1 (03.11.2026) : clés écrites par les écrans Dispo sans ligne exacte de app_state_schreibmatrix ni lacune. recht = a|b|c (rechte_katalog). Ne joue qu''avec app_state_matrix_schalter.schreiben_scharf. Qui écrit doit lire : le verdict exige aussi app_state_lesbar.';

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('app_state_ma_leseliste', 'referenz',
   'S1 (03.11.2026) : la liste blanche de lecture du Mitarbeiter. Reglage, survit a la sortie d usine.', null),
  ('app_state_schreibmatrix_ergaenzung', 'referenz',
   'S1 (03.11.2026) : les cles ecrites par la Dispo hors schreibmatrix, et leurs droits. Reglage, survit a la sortie d usine.', null)
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung, quelle_key = excluded.quelle_key;

alter table public.app_state_ma_leseliste             enable row level security;
alter table public.app_state_schreibmatrix_ergaenzung enable row level security;
revoke all on public.app_state_ma_leseliste, public.app_state_schreibmatrix_ergaenzung from public, anon, authenticated;

-- La liste blanche MA (au-delà de eigen_spec et ma_schreibregel). Mesure prod
-- 27.10–03.11 + import des écrans MA (le rapport S1 donne la source de chaque ligne).
insert into public.app_state_ma_leseliste (muster, regel, notiz) values
  ('state:eventlog*',   'zu',           'Journal : verlauf = tables (verlauf_anhaengen / verlauf_seite). La règle d''écriture anhaengen reste, la lecture KV non.'),
  ('chat:konv:*',       'beteiligt',    'Chat : seulement les fils dont il est participant (app_state_ma_konv_beteiligt + fil de chantier b_ de son bloc).'),
  ('file:*',            'eigene_datei', 'Fichiers : les siens (dateiautor, LN/Quali/Antrag à lui, dokp signé, fiche de paie à lui).'),
  ('app:ui',            'offen',        'Réglages d''affichage de la maison (boot).'),
  ('app:demoglobal',    'offen',        'Drapeau démo global (boot).'),
  ('plan:index',        'offen',        'Index des semaines publiées (Plan, Kraftstoff VerbrauchMeineWoche, Chat).'),
  ('state:hinweise',    'offen',        'Hinweise du plan (MA prop hinweise, notifications/repository).'),
  ('state:brett',       'offen',        'Anschläge (MaAnschlaege, anschlaege/logic).'),
  ('state:brettack',    'offen',        'Anschläge : quittances (MaAnschlaege).'),
  ('state:anschlaege',  'offen',        'Anschläge v2 (MaAnschlaege).'),
  ('state:unterkunft',  'offen',        'Unterkunft : MaUnterkunftPanel / MaUnterkunftKommend (unterkunftRepository.liste). DÉCISION : projection.'),
  ('state:abschluss',   'offen',        'Wochen-/Monatssperre (verrouille la saisie MA).'),
  ('state:lnanfragen',  'offen',        'LN-Anfragen adressées au MA (lnAnfrageRepository.fuerMitarbeiter). DÉCISION : projection.'),
  ('state:lnklaerung',  'offen',        'LN-Klärung (klaerungRepository.liste, MA).'),
  ('state:sakrakanal',  'offen',        'Kanal SAKRA (SakraLnBereich, ln/hooks kanalRepository).'),
  ('geo:*',             'offen',        'Cache de géocodage (Treffpunkt, trajets).'),
  ('geoadr:*',          'offen',        'Cache de géocodage par adresse.'),
  ('route:*',           'offen',        'Cache des trajets.')
on conflict (muster) do update set regel = excluded.regel, notiz = excluded.notiz;

-- Les écritures Dispo hors matrice exacte / lacune / branche nommée.
-- ALLE = les quatre droits que portent les 15 profils (schreiben.meldungen…) :
-- les clés du système (journal, sentinelles, caches) que tout poste écrit.
insert into public.app_state_schreibmatrix_ergaenzung (muster, recht, notiz) values
  ('plan:week:*',        'plan.write|schreiben.plan|schreiben.material|schreiben.ln|schreiben.durchfuehrung|schreiben.bestaetigung|schreiben.zeitbefund|schreiben.abschluss|schreiben.fuhrpark|schreiben.kraftstoff|schreiben.verwaltung|schreiben.sakra', 'Semaines (KV) : PlanEdit et les gestes qui écrivent une cellule.'),
  ('plan:index',         'plan.write|schreiben.plan|schreiben.abschluss', 'Index des semaines (planung.js).'),
  ('plan:praesenz:*',    'presence.write|plan.write|schreiben.plan', 'Présence dans le plan.'),
  ('state:weeks',        'plan.write|schreiben.plan', 'Ancien agrégat des semaines.'),
  ('state:conf',         'schreiben.bestaetigung|schreiben.plan|plan.write|schreiben.verwaltung|schreiben.ln|schreiben.abschluss|sonder.wa_bestaetigen', 'Bestätigungen v1 (+ renommage Verwaltung).'),
  ('state:conf2',        'schreiben.bestaetigung|schreiben.plan|plan.write|schreiben.verwaltung|schreiben.ln|schreiben.abschluss|sonder.wa_bestaetigen', 'Bestätigungen.'),
  ('state:wa',           'schreiben.bestaetigung|schreiben.plan|plan.write|schreiben.verwaltung|sonder.wa_bestaetigen', 'WA.'),
  ('state:verf',         'schreiben.bestaetigung|schreiben.plan|plan.write|schreiben.verwaltung|schreiben.dokumentation', 'Verfügbarkeiten.'),
  ('state:ist',          'schreiben.zeitbefund|schreiben.durchfuehrung|schreiben.plan|plan.write|schreiben.abschluss|schreiben.lohn|sonder.ist_bestaetigen|sonder.ist_freigabe', 'Ist-Zeiten.'),
  ('state:durchfuehrung','schreiben.zeitbefund|schreiben.durchfuehrung|schreiben.plan|plan.write|schreiben.abschluss|schreiben.lohn|schreiben.verwaltung', 'Durchführung.'),
  ('state:anwesen',      'schreiben.zeitbefund|schreiben.durchfuehrung|schreiben.plan|plan.write', 'Anwesenheit.'),
  ('state:psaq',         'psa.write|schreiben.plan|plan.write|schreiben.material', 'PSA-Quittungen.'),
  ('state:msgs',         'schreiben.nachrichten|schreiben.plan|plan.write', 'Messages MA/Dispo.'),
  ('state:dispomsgs',    'schreiben.nachrichten', 'Messages internes Dispo.'),
  ('state:showroom',     'schreiben.nachrichten|showroom.moderieren', 'Showroom Dispo.'),
  ('chat:konv:*',        'schreiben.nachrichten', 'Chat.'),
  ('state:chatindex',    'schreiben.nachrichten', 'Index du chat.'),
  ('state:hinweise',     'schreiben.meldungen|schreiben.plan|plan.write', 'Hinweise.'),
  ('state:brett',        'schreiben.anschlaege|anschlaege.write|schreiben.lesequittung', 'Anschläge.'),
  ('state:brettack',     'schreiben.anschlaege|anschlaege.write|schreiben.lesequittung', 'Anschläge : quittances.'),
  ('state:dokumente',    'dokumente.write|schreiben.dateien|schreiben.dokument-senden|schreiben.dokumentation|schreiben.dokument_archivieren|schreiben.akte|schreiben.verwaltung', 'Dokumente.'),
  ('file:*',             'dateien.write|schreiben.dateien|schreiben.dokument-senden|schreiben.dokumentation|schreiben.nachrichten|schreiben.akte|schreiben.ln|schreiben.kraftstoff|schreiben.fuhrpark|schreiben.material|schreiben.verwaltung|schreiben.unterkunft|schreiben.anschlaege|schreiben.nichtkonformitaet_melden', 'Fichiers (pièces jointes de tous les écrans).'),
  ('state:fileindex',    'dateien.write|schreiben.dateien|schreiben.dokument-senden|schreiben.dokumentation|schreiben.nachrichten|schreiben.akte|schreiben.ln|schreiben.kraftstoff|schreiben.fuhrpark|schreiben.material|schreiben.verwaltung|schreiben.unterkunft|schreiben.anschlaege|schreiben.nichtkonformitaet_melden', 'Index des fichiers.'),
  ('foto:*',             'mitarbeiter.write|personal.write|schreiben.verwaltung|schreiben.meldungen|schreiben.nachrichten', 'Photos de profil (MA par la Verwaltung, la sienne par chacun).'),
  ('geo:*',              'schreiben.meldungen|schreiben.nachrichten|schreiben.koordination|schreiben.lesequittung', 'ALLE : cache de géocodage.'),
  ('geoadr:*',           'schreiben.meldungen|schreiben.nachrichten|schreiben.koordination|schreiben.lesequittung', 'ALLE : cache de géocodage.'),
  ('route:*',            'schreiben.meldungen|schreiben.nachrichten|schreiben.koordination|schreiben.lesequittung', 'ALLE : cache des trajets.'),
  ('state:eventlog*',    'schreiben.meldungen|schreiben.nachrichten|schreiben.koordination|schreiben.lesequittung', 'ALLE : journal au KV (repli si la porte verlauf_anhaengen manque).'),
  ('state:sentinelle',   'schreiben.meldungen|schreiben.nachrichten|schreiben.koordination|schreiben.lesequittung', 'ALLE : sentinelles du temps réel.'),
  ('state:aufgabenerinnerung*', 'schreiben.meldungen|schreiben.nachrichten|schreiben.koordination|schreiben.lesequittung', 'ALLE : rappels de tâches.'),
  ('app:aufgabenfilter', 'schreiben.meldungen|schreiben.nachrichten|schreiben.koordination|schreiben.lesequittung', 'ALLE : préférence d''écran.'),
  ('app:berichtleser',   'schreiben.meldungen|schreiben.nachrichten|schreiben.koordination|schreiben.lesequittung', 'ALLE : préférence d''écran.'),
  ('app:modulnav:*',     'schreiben.meldungen|schreiben.nachrichten|schreiben.koordination|schreiben.lesequittung', 'ALLE : navigation des modules.'),
  ('app:uk-bedarf:*',    'schreiben.unterkunft|schreiben.verwaltung|schreiben.plan', 'Besoin Unterkunft.'),
  ('state:smart-bilanz', 'ansicht.bilanz|ansicht.lage|ansicht.cockpit|ansicht.gfcockpit', 'Bilanz : instantané écrit par qui ouvre la Bilanz.'),
  ('state:kaskade_journal', 'plan.write|schreiben.plan|baustellen.write|baustellen.adresse_bearbeiten|sonder.baustelle_ueberall_loeschen|config.write', 'Cascades Baustelle (baustelleCascade, darfSchreiben plan).'),
  ('state:rechnreg',     'ansicht.finanzen|rechnung.register.import|schreiben.ln|schreiben.erloes_zuordnung|schreiben.kosten|schreiben.plan', 'Rechnungsausgang (FinanzenView, LN).'),
  ('state:fuelwk',       'schreiben.kraftstoff|schreiben.plan|schreiben.fuhrpark|ansicht.finanzen', 'Kraftstoff/Woche (sans 20261103160000).'),
  ('state:abschluss',    'schreiben.abschluss|abschluss.write|schreiben.plan', 'Wochenabschluss.'),
  ('state:dispoprofiles','config.write|rechte.write|schreiben.buero|schreiben.verwaltung', 'Profils Dispo (Rechte, Büro).'),
  ('state:admin_reset_audit', 'config.write|sonder.werksreset', 'Audit des effacements admin.'),
  ('backup:*',           'config.write|sonder.werksreset|plan.write|abschluss.write|schreiben.abschluss', 'Sauvegardes (restauration, import Excel, réouverture de mois).'),
  ('app:demoglobal',     'config.write|sonder.vollzugriff', 'Démo globale.'),
  ('state:unterkunft:elmarke', 'schreiben.unterkunft|schreiben.verwaltung|schreiben.plan', 'Unterkunft : marque EL.'),
  ('state:unterkunft_pruefung', 'schreiben.unterkunft|schreiben.verwaltung|schreiben.plan', 'Unterkunft : contrôle.'),
  ('state:fahrgemeinschaften', 'schreiben.fahrgemeinschaft|schreiben.verwaltung|schreiben.plan', 'Fahrgemeinschaften (pluriel).')
on conflict (muster) do update set recht = excluded.recht, notiz = excluded.notiz;

-- ④ ---------------------------------------------------------------------------
-- Clés sensibles : droit = les écrans Dispo qui les lisent (grep, rapport S1)
-- + les domaines qui les écrivent (qui écrit doit lire). scharf = false ici.
insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values
  ('state:rechnreg',           'ansicht.plan|ansicht.ln|ln.select|ansicht.finanzen|finanzen.daten_lesen|dokumentation.select|rechnung.register.import|schreiben.ln|schreiben.erloes_zuordnung|schreiben.kosten', false,
   'S1 : PlanEdit (wochenEinnahmen), FinanzenView, Cockpit, LN, Dokumentation.'),
  ('state:rechnungzuordnung',  'ansicht.ln|ln.select|dateien.select|ansicht.datencenter|dokumentation.select|schreiben.ln|schreiben.dateien', false,
   'S1 : LN Rechnung, Datencenter, Dokumentation.'),
  ('state:statistik',          'statistik.select|kosten.select|ansicht.statkosten|verwaltung.daten_lesen|dokumentation.select|schreiben.kosten|schreiben.plan|schreiben.meldungen|schreiben.antraege|schreiben.einsatz_freigabe|schreiben.urlaubkonto|schreiben.verwaltung', false,
   'S1 : Statistik, Verwaltung, DATEV, Dokumentation ; écrite par la matrice (antraege…verwaltung).'),
  ('state:statistik_*',        'statistik.select|kosten.select|ansicht.statkosten|ansicht.entscheidungen|ansicht.lage|dokumentation.select|schreiben.kosten|schreiben.entscheidung|schreiben.entscheidung_vorschlag', false,
   'S1 : Befunde, Entscheidungen, Wirtschaftsregeln.'),
  ('state:smart-bilanz',       'ansicht.bilanz|ansicht.lage|ansicht.cockpit|ansicht.gfcockpit', false,
   'S1 : Bilanz (bilanzRepository).'),
  ('state:dossiers',           'schreiben.dossier|ansicht.ln|ln.select|ansicht.bilanz|dokumentation.select', false,
   'S1 : Dossiers (smart, LnDossier).'),
  ('state:akten',              'projekte.select|ansicht.projekte|schreiben.akte|schreiben.projekte|schreiben.checkliste_abzeichnen|dokumentation.select|plan.write', false,
   'S1 : Akten (projekte, AkteAnsicht, baustelleCascade).'),
  ('state:qualis',             'mitarbeiter.select|personal.select|ansicht.plan|dokumentation.select|schreiben.meldungen|schreiben.verwaltung|schreiben.antraege|schreiben.einsatz_freigabe|schreiben.urlaubkonto', false,
   'S1 : PlanEdit (qualifications), Verwaltung, Dokumentation. Le MA la lit par sa règle d''écriture (liste).'),
  ('state:admin_reset_audit',  'config.write|sonder.werksreset', false,
   'S1 : effacements admin (backup.js).'),
  ('state:kaskade_journal',    'plan.write|schreiben.plan|baustellen.write|baustellen.adresse_bearbeiten|sonder.baustelle_ueberall_loeschen|config.write', false,
   'S1 : reprise des cascades (kaskadenNachholenErlaubt = darfSchreiben plan).'),
  ('state:unterkunft*',        'unterkunft.select|ansicht.unterkunft|unterkunft.daten_lesen|schreiben.unterkunft|dokumentation.select|ansicht.plan', false,
   'S1 : Unterkunft, Plan (SaatPanel), Verwaltung, Kraftstoff, Statistik, Dokumentation.')
on conflict (grundschluessel) do nothing;
-- le journal : la ligne state:eventlog* reste celle de r35 (A4 : ansicht.verlauf, le menu Verlauf) ;
-- 20261103180290 l'arme. verlauf_seite rend à chacun ses domaines (r35), la table fait foi.

-- ⑤ ---------------------------------------------------------------------------
create or replace function public.app_state_ma_lese_beteiligt(p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_vor  text := case when p_key like 'demo:%' then 'demo:' else '' end;
  v_gk   text := public.app_state_grundschluessel(p_key);
  v_konv text;
  v_akte record;
  m      text[];
begin
  if v_gk not like 'chat:konv:%' then return false; end if;
  -- un fil NEUF (pas encore de ligne) : rien à lire, et il doit pouvoir le créer (WITH CHECK
  -- de l'insert ; la garde juge ses messages) — ensuite « qui a écrit est participant ».
  if not exists (select 1 from public.app_state a where a.key = p_key) then return true; end if;
  v_konv := substr(v_gk, length('chat:konv:') + 1);
  if public.app_state_ma_konv_beteiligt(v_vor, v_konv) then return true; end if;
  -- le fil d'un chantier (chat/logic.js baustelleKonvId : b_<semaine>_b<bloc>) :
  -- participant = une cellule de ce bloc, cette semaine, à lui.
  m := regexp_match(v_konv, '^b_(.+)_b(\d+)$');
  if m is null then return false; end if;
  select a.ma_id, a.ma_name into v_akte from public.app_state_ma_akte() a;
  return exists (select 1
    from public.app_state s
   where s.key like v_vor || 'plan:week:%'
     and public.app_state_ma_slug(substr(s.key, length(v_vor || 'plan:week:') + 1)) = m[1]
     and exists (select 1 from public.app_state_ma_woche_zellen(public.app_state_ma_json(s.value)) z
                  where z.bi = m[2]::int
                    and ((v_akte.ma_id is not null and z.maid = v_akte.ma_id)
                         or (v_akte.ma_name is not null and public.app_state_ma_namensschluessel(z.name) = v_akte.ma_name))));
end;
$$;
revoke all on function public.app_state_ma_lese_beteiligt(text) from public, anon, authenticated;

create or replace function public.app_state_ma_lese_datei(p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_gk   text := public.app_state_grundschluessel(p_key);
  v_akte record;
  v_neu  boolean;
  v_vor  text := case when p_key like 'demo:%' then 'demo:' else '' end;
  v_id   text;
  v_j    jsonb;
  v_doc  text;
begin
  if v_gk not like 'file:%' then return false; end if;
  if exists (select 1 from public.app_state_ma_dateiautor d where d.key = p_key and d.profil = auth.uid()) then
    return true;
  end if;
  if v_gk like 'file:dokp-%' and public.c15_e16_dokp_beteiligt(p_key) then return true; end if;
  -- une pièce NEUVE (ni ligne KV, ni objet du bucket) : rien à lire, et son dépôt doit passer
  -- (WITH CHECK du bucket kv-dateien, qui juge avant que la garde n'inscrive l'auteur).
  if not exists (select 1 from public.app_state a where a.key = p_key) then
    if to_regclass('storage.objects') is null then return true; end if;
    execute 'select not exists (select 1 from storage.objects o where o.name = $1)' into v_neu using p_key;
    if v_neu then return true; end if;
  end if;
  select a.ma_id, a.ma_name into v_akte from public.app_state_ma_akte() a;
  -- ses LN, ses Qualis, ses Anträge : la même règle que l'écriture (sans rien écrire : p_neu_zeile = false).
  if (v_akte.ma_id is not null or v_akte.ma_name is not null)
     and public.app_state_ma_datei(p_key, false, v_akte.ma_id, v_akte.ma_name) is null then
    return true;
  end if;
  -- son Antrag (AU, Urlaub…) au nom de son compte ; ses pièces de Personalakte (tous types).
  v_id := substr(v_gk, length('file:') + 1);
  begin
    select a.value::jsonb into v_j from public.app_state a where a.key = v_vor || 'state:antraege';
    if jsonb_typeof(v_j) = 'array' and exists (select 1 from jsonb_array_elements(v_j) e
         where jsonb_typeof(e) = 'object' and e ->> 'fileId' = v_id
           and ((nullif(e ->> 'maId', '') is not null and e ->> 'maId' = any(public.app_state_eigene_ids()))
                or public.app_state_ma_namensschluessel(e ->> 'name') = public.app_state_ma_namensschluessel(public.app_state_eigener_name()))) then
      return true;
    end if;
    select a.value::jsonb into v_j from public.app_state a where a.key = v_vor || 'state:personalakte';
    if jsonb_typeof(v_j -> 'dokumente') = 'object' then
      select d.key into v_doc from jsonb_each(v_j -> 'dokumente') d
       where jsonb_typeof(d.value) = 'object' and d.value ->> 'dateiId' = v_id limit 1;
      if v_doc is not null then
        select a.value::jsonb into v_j from public.app_state a where a.key = v_vor || 'state:verwaltung';
        if jsonb_typeof(v_j -> 'maDokumente') = 'array' and exists (select 1 from jsonb_array_elements(v_j -> 'maDokumente') x
             where jsonb_typeof(x) = 'object' and x ->> 'id' = v_doc
               and x ->> 'mitarbeiterId' = any(public.app_state_eigene_ids())) then
          return true;
        end if;
      end if;
    end if;
  exception when others then null;
  end;
  -- sa fiche de paie (state:lohn, maId = lui) / son document médical : les juges des fichiers.
  return coalesce(public.app_state_datei_urteil(p_key), false) or coalesce(public.app_state_datei_gesundheit(p_key), false);
end;
$$;
revoke all on function public.app_state_ma_lese_datei(text) from public, anon, authenticated;

create or replace function public.app_state_ma_lesen_urteil(p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_gk     text;
  v_regel  text;
  v_claims text;
  v_merk   text;
  v_ma     boolean;
begin
  -- AUS (défaut) : muet — lesbar juge comme avant.
  if not coalesce((select s.lesen_scharf from public.app_state_ma_schalter s limit 1), false) then return null; end if;
  -- PERF (mesure S1) : la règle d'abord — « teil » est muet pour tous, sans juger la session.
  v_gk := public.app_state_grundschluessel(p_key);
  select l.regel into v_regel from public.app_state_ma_leseliste l
   where l.muster = v_gk
      or (right(l.muster, 1) = '*' and left(v_gk, length(l.muster) - 1) = left(l.muster, length(l.muster) - 1))
   order by (l.muster = v_gk) desc, length(l.muster) desc
   limit 1;
  if v_regel = 'teil' then return null; end if;
  -- PERF (mesure S1) : app_state_ma_sitzung() une fois par transaction (une requête PostgREST), pas une
  -- par ligne. Le souvenir est local à la transaction et lié aux claims mot pour mot : d'autres claims,
  -- un autre souvenir. Seul du SQL de la même session peut poser ce réglage (PostgREST ne pose que
  -- request.*) ; il est effacé en fin de transaction.
  v_claims := coalesce(current_setting('request.jwt.claims', true), '');
  v_merk := coalesce(current_setting('app_state.s1_ma_sitzung', true), '');
  if v_merk = v_claims || '#t' then v_ma := true;
  elsif v_merk = v_claims || '#f' then v_ma := false;
  else
    v_ma := public.app_state_ma_sitzung();
    perform set_config('app_state.s1_ma_sitzung', v_claims || case when v_ma then '#t' else '#f' end, true);
  end if;
  if not v_ma then return null; end if;
  if v_regel = 'zu' then return false; end if;
  if v_regel = 'offen' then return true; end if;
  -- participant / sa pièce : null — les urteile d'aujourd'hui (Lesematrix, fichiers de santé…) jugent
  -- encore ; sinon : non.
  if v_regel = 'beteiligt' then return case when public.app_state_ma_lese_beteiligt(p_key) then null else false end; end if;
  if v_regel = 'eigene_datei' then return case when public.app_state_ma_lese_datei(p_key) then null else false end; end if;
  -- sa part : les urteile d'aujourd'hui décident (ligne entière ou part par la RPC).
  if public.app_state_eigen_spec_von(v_gk) is not null then return null; end if;
  -- ce qu'il écrit, il le lit (le client relit la ligne avant son compare-and-swap).
  if exists (select 1 from public.app_state_ma_schreibregel r
              where r.muster = v_gk
                 or (right(r.muster, 1) = '*' and left(v_gk, length(r.muster) - 1) = left(r.muster, length(r.muster) - 1))) then
    return true;
  end if;
  return false;
end;
$$;
revoke all on function public.app_state_ma_lesen_urteil(text) from public, anon;
grant execute on function public.app_state_ma_lesen_urteil(text) to authenticated, service_role;
comment on function public.app_state_ma_lesen_urteil(text) is
  'S1 (03.11.2026) : null hors session Mitarbeiter ou AUS ; sinon la liste blanche (offen → true, zu → false, beteiligt/eigene_datei → null si à lui sinon false, eigen_spec → null, ma_schreibregel → true, le reste → false).';

create or replace function public.app_state_dispo_schreib_urteil(p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_drole text;
  v_gk    text;
  v_recht text;
begin
  -- le levier de la matrice (scharf) désarme aussi ce juge ; schreiben_scharf est le sien.
  if not coalesce((select s.scharf and s.schreiben_scharf from public.app_state_matrix_schalter s limit 1), false) then return null; end if;
  -- hors session Dispo : muet (comme app_state_matrix_urteil).
  v_drole := public.app_state_drole();
  if v_drole is null or not exists (select 1 from public.app_state_dispo_profil d where d.drole = v_drole) then return null; end if;
  v_gk := public.app_state_grundschluessel(p_key);
  select e.recht into v_recht from public.app_state_schreibmatrix_ergaenzung e
   where e.muster = v_gk
      or (right(e.muster, 1) = '*' and left(v_gk, length(e.muster) - 1) = left(e.muster, length(e.muster) - 1))
   order by (e.muster = v_gk) desc, length(e.muster) desc
   limit 1;
  if v_recht is null then return false; end if;
  return public.app_state_lese_recht(v_recht) and public.app_state_lesbar(p_key);
end;
$$;
revoke all on function public.app_state_dispo_schreib_urteil(text) from public, anon;
grant execute on function public.app_state_dispo_schreib_urteil(text) to authenticated, service_role;
comment on function public.app_state_dispo_schreib_urteil(text) is
  'S1 (03.11.2026) : null hors session Dispo ou AUS ; sinon la Ergänzung (muster → droits) ET la lecture ; clé sans ligne → false.';

-- ⑥ ---------------------------------------------------------------------------
do $do$
begin
  if not (position('else coalesce(public.app_state_ma_lese_urteil(p_key),' in coalesce((select prosrc from pg_proc where oid = to_regprocedure('public.app_state_lesbar(text)')), '')) > 0
      and position('rentabilitaet.select' in coalesce((select prosrc from pg_proc where oid = to_regprocedure('public.app_state_lesbar(text)')), '')) > 0
      and to_regclass('public.app_state_ma_schalter') is not null and to_regclass('public.app_state_ma_schreibregel') is not null
      and to_regclass('public.app_state_eigen_spec') is not null and to_regclass('public.app_state_ma_dateiautor') is not null) then
    raise notice 'S1 : app_state_lesbar unveraendert (diese Welt traegt nicht die Fassung 20261103120000)';
    return;
  end if;
  execute $fn$
create or replace function public.app_state_lesbar(p_key text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case when public.c15_tuer_zu('e20') and public.app_state_grundschluessel(p_key) = 'state:finanzen'
                   then public.authorize('rentabilitaet.select')
                    and coalesce(public.app_state_ma_lese_urteil(p_key),
                                 public.app_state_lese_urteil(p_key), true)
              when public.app_state_grundschluessel(p_key) = 'state:lohnsaetze'
                   then public.authorize('lohnsatz.select') and public.app_state_lohn_enger(p_key)
              when public.app_state_grundschluessel(p_key) = 'state:lohnkosten'
                   then public.authorize('lohn.select') or public.authorize('personalkosten.select')
              when public.app_state_ist_lohn(p_key)
                   then public.authorize('lohn.select') and public.app_state_lohn_enger(p_key)
              when public.app_state_ist_personal(p_key) then public.authorize('personal.select')
              -- r35 : die MA-Sitzung liest ihre Projektion (app_state_eigen_lesen) ; sonst das
              -- Leseurteil ; sonst offen. PERF 03.11 : coalesce, jedes Teilurteil höchstens EINMAL.
              -- S1 03.11 : dahinter die Weißliste der MA-Sitzung (null ausser lesen_scharf).
              else coalesce(public.app_state_ma_lese_urteil(p_key),
                            public.app_state_ma_lesen_urteil(p_key),
                            public.app_state_lese_urteil(p_key), true) end;
$$
$fn$;
end
$do$;
grant execute on function public.app_state_lesbar(text) to authenticated, service_role;

do $do$
begin
  if not (position('schreiben.lohnkosten_ablage' in coalesce((select prosrc from pg_proc where oid = to_regprocedure('public.app_state_schreibbar(text)')), '')) > 0
      and position('v_u := public.app_state_luecken_urteil(p_key);' in coalesce((select prosrc from pg_proc where oid = to_regprocedure('public.app_state_schreibbar(text)')), '')) > 0
      and to_regclass('public.app_state_matrix_schalter') is not null and to_regclass('public.app_state_dispo_profil') is not null) then
    raise notice 'S1 : app_state_schreibbar unveraendert (diese Welt traegt nicht die Fassung 20261103120000)';
    return;
  end if;
  execute $fn$
create or replace function public.app_state_schreibbar(p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_gk text := public.app_state_grundschluessel(p_key);
  v_u  boolean;
begin
  if v_gk = 'app:ui' then return public.authorize('anzeige.write'); end if;
  if v_gk = 'state:verwaltung' then return public.authorize('verwaltung.write'); end if;
  if v_gk = 'state:lohnklaerung' then
    return public.authorize('lohn.write') or public.authorize('lohnklaerung.antworten');
  end if;
  if v_gk = 'state:woerterbuch' then return public.authorize('woerterbuch.write'); end if;
  -- 27.10.2026 R3.3 Inhaber-Entscheid : l'agrégat Lohnkosten par son droit nommé.
  if v_gk = 'state:lohnkosten' then return public.authorize('schreiben.lohnkosten_ablage'); end if;
  if public.app_state_ist_lohn(p_key) then return public.authorize('lohn.write'); end if;
  v_u := public.app_state_matrix_urteil(p_key);
  if v_u is not null then return v_u or public.app_state_feld_oeffnet(p_key); end if;
  -- 27.10.2026 (rebase sur R3.1) : la branche des lacunes (20261027110000) reste.
  v_u := public.app_state_luecken_urteil(p_key);
  if v_u is not null then return v_u or public.app_state_feld_oeffnet(p_key); end if;
  -- S1 03.11 : session Dispo, clé sans ligne de matrice ni lacune — la Ergänzung
  -- (null tant que schreiben_scharf est AUS, et hors session Dispo).
  v_u := public.app_state_dispo_schreib_urteil(p_key);
  if v_u is not null then return v_u or public.app_state_feld_oeffnet(p_key); end if;
  return public.app_state_lesbar(p_key);
end;
$$
$fn$;
end
$do$;
grant execute on function public.app_state_schreibbar(text) to authenticated, service_role;
