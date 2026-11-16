-- =============================================================================
-- AUDIT 05.11.2026 · LOT E8 · AUD-BACK-G6-013 (suite d'E3/E7) — LES LISTES
-- « FERMABLES TOUT DE SUITE » (docs/BUSINESS-AUDIT-20261104-E7/status-schreiber.md,
-- synthèse : 12 entrées = 14 colonnes) EN CHECK … NOT VALID.
-- =============================================================================
-- PRÉPARÉ, PAS APPLIQUÉ : soumis au propriétaire avant toute pose. Même règle
--  qu'E3 (« CHECK statuts : OUI, NOT VALID, seulement là où un banc prouve que
--  l'app n'écrit que des valeurs de la liste ; staging puis prod »).
--
-- REVÉRIFIÉ DANS LE CODE (05.11.2026, chaque écrivain client, fonction serveur,
--  défaut et reprise) — détail : docs/BUSINESS-AUDIT-20261104-E8/README.md.
--  13 colonnes gardées, 1 écartée :
--   KV4 (colonne générée daten->>…, écrite par le miroir kv4_spiegeln, ligne
--   par ligne : une ligne refusée part dans kv_spiegel_fehler, les autres
--   passent) — NULL admis (clé absente de la fiche = collection sans statut),
--   '' REFUSÉ (aucun écrivain ne pose une chaîne vide), liste par (quelle, teil) ;
--   un teil sans modèle de statut n'est pas borné :
--    · kraftstoff_kv_eintraege.status  (fuelreq : anfragen, belege,
--      rueckzahlungen, lohnabzuege ; tankbelegzuordnung — E7)
--    · antraege_kv_eintraege.status    (sonstige_antraege/antraege = ANTRAG_STATUS ;
--      state:antraege NON borné : vocabulaire Abwesenheit à mesurer d'abord)
--    · antraege_kv_eintraege.typ       (sonstige_antraege/antraege = ANTRAG_TYP ;
--      state:antraege NON borné : gespraech/sonstige… à mesurer)
--    · koordination_kv_eintraege.status (todos, ziele, berichte)
--    · ln_kv_anfragen.status           (offen, erledigt)
--    · notation_kv_eintraege.status    (notenVorschlaege, stellungnahmen —
--      écrivain stellungnahmeStatus/-Speichern borné dans ce lot)
--   REPRISE (12.09, aucun écrivain client ni serveur depuis) — NOT NULL déjà :
--    · fahrgemeinschaft_vorschlaege.status  = FG_STATUS
--    · statistik_entscheidung_verlauf.status = ENTSCHEIDUNG_STATUS + offen + '?'
--    · todo_status_verlauf.von_status  = NULL ou TODO_STATUS
--    · todo_status_verlauf.nach_status = TODO_STATUS + '?'
--    · unterkuenfte.status             = UNTERKUNFT_STATUS
--    · steuerfall_antworten.art        = FALL_ART (abwesenheit, unterkunft)
--    · fahrzeug_dokumente.art          = DOK_ARTEN de l'écran Fuhrpark (la liste
--      du commentaire de 20260724130000 était fausse) ; seul écrivain : la
--      fonction backfill, bornée dans ce lot (imEnum, repli « sonstiges »)
--   ÉCARTÉE : finanz_ausgaben.typ — aucun écrivain, AUSGABE_TYPEN n'est lu par
--    aucun écran et la démo écrit « Miete/Lager », « Material » : la liste du
--    code n'est pas celle des données.
--
-- WAS : 13 CHECK … NOT VALID (lignes existantes NON vérifiées ; toute ligne
--  insérée ou MODIFIÉE l'est — y compris l'UPDATE d'un ON DELETE SET NULL de
--  profil : tant qu'une ligne hors liste existe, le VALIDATE n'est pas posé et
--  la mesure scripts/status-check-12-trocken.mjs dit laquelle). Rejouable
--  (nom vérifié, un CHECK déjà validé n'est jamais redescendu).
-- NICHT GEÄNDERT : keine Zeile, kein Recht, keine Rolle.
-- OPTIONAL danach (0 Fehlzeilen gemessen) : les VALIDATE imprimés par
--   node scripts/status-check-12-trocken.mjs --validate
-- ROLLBACK :
--   alter table public.kraftstoff_kv_eintraege drop constraint if exists kraftstoff_kv_eintraege_status_liste;
--   alter table public.antraege_kv_eintraege drop constraint if exists antraege_kv_eintraege_status_liste;
--   alter table public.antraege_kv_eintraege drop constraint if exists antraege_kv_eintraege_typ_liste;
--   alter table public.koordination_kv_eintraege drop constraint if exists koordination_kv_eintraege_status_liste;
--   alter table public.ln_kv_anfragen drop constraint if exists ln_kv_anfragen_status_liste;
--   alter table public.notation_kv_eintraege drop constraint if exists notation_kv_eintraege_status_liste;
--   alter table public.fahrgemeinschaft_vorschlaege drop constraint if exists fahrgemeinschaft_vorschlaege_status_liste;
--   alter table public.statistik_entscheidung_verlauf drop constraint if exists statistik_entscheidung_verlauf_status_liste;
--   alter table public.todo_status_verlauf drop constraint if exists todo_status_verlauf_von_status_liste;
--   alter table public.todo_status_verlauf drop constraint if exists todo_status_verlauf_nach_status_liste;
--   alter table public.unterkuenfte drop constraint if exists unterkuenfte_status_liste;
--   alter table public.steuerfall_antworten drop constraint if exists steuerfall_antworten_art_liste;
--   alter table public.fahrzeug_dokumente drop constraint if exists fahrzeug_dokumente_art_liste;
-- Bank : src/__tests__/audit-e8/e8-status-check-12-pglite.test.js
-- =============================================================================
do $$
declare
  c record;
begin
  for c in
    select * from (values
      -- ---- KV4 : NULL admis, '' refusé, liste par (quelle, teil) -------------
      ('kraftstoff_kv_eintraege', 'kraftstoff_kv_eintraege_status_liste',
       $c$status is null or case
          when quelle = 'state:fuelreq' and teil = 'anfragen'
            then status in ('eingereicht', 'angenommen', 'abgelehnt', 'ausgezahlt', 'beleg_erhalten', 'abgeschlossen')
          when quelle = 'state:fuelreq' and teil = 'belege'
            then status in ('fehlt', 'eingereicht', 'geprueft')
          when quelle = 'state:fuelreq' and teil = 'rueckzahlungen'
            then status in ('offen', 'erledigt')
          when quelle = 'state:fuelreq' and teil = 'lohnabzuege'
            then status in ('vorgeschlagen', 'bestaetigt', 'abgelehnt', 'storniert')
          when quelle = 'state:tankbelegzuordnung'
            then status in ('vorschlag', 'freigegeben')
          else true end$c$),
      ('antraege_kv_eintraege', 'antraege_kv_eintraege_status_liste',
       $c$status is null or case
          when quelle = 'state:sonstige_antraege' and teil = 'antraege'
            then status in ('beantragt', 'kollege', 'pruefung', 'rueckfrage', 'genehmigt', 'abgelehnt', 'abgezogen', 'umgesetzt', 'entfallen')
          else true end$c$),
      ('antraege_kv_eintraege', 'antraege_kv_eintraege_typ_liste',
       $c$typ is null or case
          when quelle = 'state:sonstige_antraege' and teil = 'antraege'
            then typ in ('tausch', 'vorschuss')
          else true end$c$),
      ('koordination_kv_eintraege', 'koordination_kv_eintraege_status_liste',
       $c$status is null or case
          when quelle = 'state:koordination' and teil = 'todos'
            then status in ('offen', 'zugewiesen', 'in_arbeit', 'blockiert', 'erledigt', 'unzureichend', 'geprueft', 'storniert', 'verworfen')
          when quelle = 'state:koordination' and teil = 'ziele'
            then status in ('offen', 'gemeldet', 'unzureichend', 'erreicht', 'verfehlt')
          when quelle = 'state:koordination' and teil = 'berichte'
            then status in ('neu', 'gelesen', 'in_bearbeitung', 'erledigt')
          else true end$c$),
      ('ln_kv_anfragen', 'ln_kv_anfragen_status_liste',
       $c$status is null or status in ('offen', 'erledigt')$c$),
      ('notation_kv_eintraege', 'notation_kv_eintraege_status_liste',
       $c$status is null or case
          when quelle = 'state:notation' and teil = 'notenVorschlaege'
            then status in ('vorgeschlagen', 'angenommen', 'abgelehnt')
          when quelle = 'state:notation' and teil = 'stellungnahmen'
            then status in ('offen', 'erledigt')
          else true end$c$),
      -- ---- REPRISE (12.09) : colonnes NOT NULL, liste seule ----------------
      ('fahrgemeinschaft_vorschlaege', 'fahrgemeinschaft_vorschlaege_status_liste',
       $c$status in ('Vorschlag', 'Bestätigt', 'Abgelehnt', 'Änderung erforderlich', 'Problem', 'Beendet')$c$),
      ('statistik_entscheidung_verlauf', 'statistik_entscheidung_verlauf_status_liste',
       $c$status in ('Vorgeschlagen', 'In Prüfung', 'Entschieden', 'In Umsetzung', 'Umgesetzt', 'Abgelehnt', 'Wirkung bestätigt', 'Ohne Wirkung', 'offen', '?')$c$),
      ('todo_status_verlauf', 'todo_status_verlauf_von_status_liste',
       $c$von_status is null or von_status in ('offen', 'zugewiesen', 'in_arbeit', 'blockiert', 'erledigt', 'unzureichend', 'geprueft', 'storniert', 'verworfen')$c$),
      ('todo_status_verlauf', 'todo_status_verlauf_nach_status_liste',
       $c$nach_status in ('offen', 'zugewiesen', 'in_arbeit', 'blockiert', 'erledigt', 'unzureichend', 'geprueft', 'storniert', 'verworfen', '?')$c$),
      ('unterkuenfte', 'unterkuenfte_status_liste',
       $c$status in ('Aktiv', 'Voll', 'Nicht verfügbar', 'Beendet')$c$),
      ('steuerfall_antworten', 'steuerfall_antworten_art_liste',
       $c$art in ('abwesenheit', 'unterkunft')$c$),
      ('fahrzeug_dokumente', 'fahrzeug_dokumente_art_liste',
       $c$art in ('uebergabeprotokoll', 'fahrzeugschein', 'versicherung', 'tuev', 'adac', 'rechnung', 'sonstiges')$c$)
    ) as t(tabelle, name, ausdruck)
  loop
    if not exists (select 1 from pg_constraint where conname = c.name
                     and conrelid = ('public.' || c.tabelle)::regclass) then
      execute format('alter table public.%I add constraint %I check (%s) not valid',
                     c.tabelle, c.name, c.ausdruck);
    end if;
  end loop;
end $$;

comment on constraint kraftstoff_kv_eintraege_status_liste on public.kraftstoff_kv_eintraege is
  'AUD-BACK-G6-013 (E8, 05.11.2026) : statut par (quelle, teil) — fuelreq anfragen/belege/rueckzahlungen/lohnabzuege, tankbelegzuordnung (E7) ; NULL = collection sans statut.';
comment on constraint antraege_kv_eintraege_status_liste on public.antraege_kv_eintraege is
  'AUD-BACK-G6-013 (E8, 05.11.2026) : sonstige_antraege/antraege = ANTRAG_STATUS (antraege/logic.js) ; state:antraege non borné (à mesurer).';
comment on constraint antraege_kv_eintraege_typ_liste on public.antraege_kv_eintraege is
  'AUD-BACK-G6-013 (E8, 05.11.2026) : sonstige_antraege/antraege = ANTRAG_TYP (tausch, vorschuss) ; state:antraege non borné (à mesurer).';
comment on constraint koordination_kv_eintraege_status_liste on public.koordination_kv_eintraege is
  'AUD-BACK-G6-013 (E8, 05.11.2026) : todos = TODO_STATUS, ziele = ZIEL_STATUS, berichte = BERICHT_STATUS (koordination/logic.js).';
comment on constraint ln_kv_anfragen_status_liste on public.ln_kv_anfragen is
  'AUD-BACK-G6-013 (E8, 05.11.2026) : offen | erledigt (ln/anfrageRepository.js anfordern/erledigen).';
comment on constraint notation_kv_eintraege_status_liste on public.notation_kv_eintraege is
  'AUD-BACK-G6-013 (E8, 05.11.2026) : notenVorschlaege = VORSCHLAG_STATUS, stellungnahmen = STELLUNGNAHME_STATUS (notation/logic.js).';
comment on constraint fahrgemeinschaft_vorschlaege_status_liste on public.fahrgemeinschaft_vorschlaege is
  'AUD-BACK-G6-013 (E8, 05.11.2026) : FG_STATUS (fahrgemeinschaft/logic.js), reprise du 12.09 (défaut Vorschlag).';
comment on constraint statistik_entscheidung_verlauf_status_liste on public.statistik_entscheidung_verlauf is
  'AUD-BACK-G6-013 (E8, 05.11.2026) : ENTSCHEIDUNG_STATUS + offen (wirkungBewerten) + ? (reprise du 12.09).';
comment on constraint todo_status_verlauf_von_status_liste on public.todo_status_verlauf is
  'AUD-BACK-G6-013 (E8, 05.11.2026) : NULL (pas d''état d''avant) ou TODO_STATUS.';
comment on constraint todo_status_verlauf_nach_status_liste on public.todo_status_verlauf is
  'AUD-BACK-G6-013 (E8, 05.11.2026) : TODO_STATUS + ? (reprise du 12.09).';
comment on constraint unterkuenfte_status_liste on public.unterkuenfte is
  'AUD-BACK-G6-013 (E8, 05.11.2026) : UNTERKUNFT_STATUS (unterkunft/logic.js), reprise du 12.09 (défaut Aktiv).';
comment on constraint steuerfall_antworten_art_liste on public.steuerfall_antworten is
  'AUD-BACK-G6-013 (E8, 05.11.2026) : FALL_ART (einsatzsteuerung/logic.js) — abwesenheit, unterkunft.';
comment on constraint fahrzeug_dokumente_art_liste on public.fahrzeug_dokumente is
  'AUD-BACK-G6-013 (E8, 05.11.2026) : DOK_ARTEN de FuhrparkBereich.jsx ; backfill borné (imEnum, repli sonstiges).';
