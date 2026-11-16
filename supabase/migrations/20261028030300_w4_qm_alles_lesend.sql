-- =============================================================================
-- W4 « QM SIEHT ALLES, NUR LESEND » (27.10.2026) — INHABER-ENTSCHEID, EN DONNÉES.
-- =============================================================================
-- INHABER (via coordination) : « QM: sieht ALLE Menüs, aber nur LESEND (kein
-- Schreibrecht), um Fehler zu finden. … Beträge € je Person und
-- Gesundheitsdateien bleiben für qm nach den früheren Inhaber-Entscheiden
-- maskiert (Ansicht offen, Werte maskiert). »
--
--  ① chaque menu du catalogue (`ansicht.*`), System-Health compris (coordination
--     27.10.2026 : « QM: auch System-Health/Diagnose lesend geben ») — la vue
--     s'ouvre EN LECTURE (App.jsx, nurLesen : chaque geste grisé) ;
--  ② chaque droit de LECTURE du catalogue (art 'lesen'), SAUF les montants par
--     personne et la santé : lohn.betraege_lesen (personalkosten.select rendu le
--     27.10, A12 : l'agrégat state:lohnkosten), personal.gesundheit_lesen, dokumente.medizinisch.select — la vue s'ouvre,
--     les projections de RLS-Lesen masquent ces valeurs ; et lesen.thema.lohn
--     (les Mitteilungen de paie se lisent en clair, aucune projection ne les
--     masque) ;
--  ②a `dateien.select` : RENDU (27.10.2026) — le registre suit les règles des
--     fichiers (040790) et la santé est armée (040800) : une ligne `au` ne se
--     lit plus par ce droit seul ;
--  ②b les TAUX par personne non plus (Rollen-Prüfung A5, coordination
--     27.10.2026 : « Einsatzleitung sieht keine €; QM nur lesend ohne € ») :
--     lohnsatz.select et lohn.saetze_lesen sont RETIRÉS à qm, lohn.saetze_lesen
--     à l'einsatzleiter. Le menu Stundenlöhne reste ouvert à qm, sans taux ;
--  ③ INHABER-ENTSCHEID (coordination, 27.10.2026) : « QM behält seine eigenen
--     QM-Schreibgesten laut Wortlaut 287 (QM-Freigabe der Vorlagen, Abweichungen
--     & Maßnahmen, Baustellenkontrollen) … Schreiben NUR diese QM-Bereiche ».
--     Wortlaut 287 « il propose, il n'ordonne pas » ; concept QM §11 « trois
--     domaines et pas un de plus » : qm_freigabe, nichtkonformitaet(_massnahme,
--     _melden), akte (Audit-Probe, Nachweis-Paket, Baustellenkontrolle dans
--     l'AKTE) ; et audit_mappe, nachfassen (« Erinnerung ohne Entscheidung »).
--     Restent les accusés de communication (nachrichten, meldungen,
--     lesequittung, berichte_lesen) : les siens, pas le domaine d'un autre.
--     RETIRÉS : ln_anforderung, dokument-senden. GARDÉS (coordination 27.10.2026, mesuré) :
--     dokumentation (sa propre documentation / rapport qualité à la GF, Aufgabe 8)
--     et koordination (Audit-Probe et Nachfassen y posent des tâches — ses gestes QM) ;
--  ③b AUCUN autre droit d'écriture nouveau (`schreiben.*`, `*.write`, `sonder.*`) : les
--     écritures de fond d'un lecteur sont sautées sans trace (torwache.still),
--     un geste de la main reçoit le refus nommé.
--
-- ROLLBACK : les lignes ajoutées sont journalisées par trg_99_audit
-- (event_log, tabelle role_permissions) ; les retirer, ou dans la matrice.
-- =============================================================================

insert into public.role_permissions (rolle, permission)
select 'qualitaetsmanagement', k.recht
  from public.rechte_katalog k
 where k.art in ('ansicht', 'lesen')
   -- personalkosten.select : RENDU le 27.10.2026 (coordination A12) — state:lohnkosten est l'agrégat,
   -- sans personne ; les menus de paie s'ouvrent avec un bandeau « Beträge je Person nur … »
   and k.recht not in ('lohn.betraege_lesen',
                       'personal.gesundheit_lesen', 'dokumente.medizinisch.select',
                       'lesen.thema.lohn', 'lohnsatz.select', 'lohn.saetze_lesen',
                       -- dateien.select : plus exclu (27.10.2026) — 040790/040800 filtrent les lignes `au`
                       -- 27.10.2026 (r32, Inhaber) : Personalakte pour QM « LESEN, aber OHNE € und OHNE
                       -- Gesundheit » — projection à venir (RLS-Lesen) ; d'ici là rien plutôt que la ligne entière
                       'personal.select')
   -- 27.10.2026 (coordination) : « generell die personenbezogenen Ganz-Zeilen-Rechte (personal.select,
   -- lohn.*, gesundheit) für QM ausnehmen » — la Personalakte se lit par personal.akte_lesen (030800).
   and (k.art = 'ansicht' or (k.recht not like 'lohn.%' and k.recht not like 'lohnsatz.%'
        and k.recht not like 'personal.%' and k.recht not like '%gesundheit%' and k.recht not like '%medizin%'))
on conflict do nothing;
delete from public.role_permissions
 where rolle = 'qualitaetsmanagement'
   and (permission = 'personal.select' or permission like 'lohn.%' or permission like 'lohnsatz.%'
        or permission like '%gesundheit%' or permission like '%medizin%')
   and permission not like 'schreiben.%' and permission not like 'ansicht.%';

-- ②b ---------------------------------------------------------------------------
delete from public.role_permissions
 where (rolle = 'qualitaetsmanagement' and permission in ('lohnsatz.select', 'lohn.saetze_lesen'))
    or (rolle = 'einsatzleiter' and permission = 'lohn.saetze_lesen');

-- ③ ---------------------------------------------------------------------------
delete from public.role_permissions
 where rolle = 'qualitaetsmanagement'
   and permission in ('schreiben.ln_anforderung', 'schreiben.dokument-senden');
-- 27.10.2026 (intégration r32) : le standard de roles.js suit (sans qm) — la
-- copie serveur du standard aussi (banc bugs947/l15 ⑥ : elle = roles.js).
delete from public.app_state_bereich_standard
 where drole = 'qm' and bereich in ('ln_anforderung', 'dokument-senden');
