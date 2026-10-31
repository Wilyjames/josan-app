-- =============================================================================
-- seed.sql — P1 : données standard (PLAN-V2.md §3 + app_config par défaut)
-- =============================================================================
-- Idempotent (ON CONFLICT DO NOTHING) : rejouable sans effet de bord.
-- Ces matrices sont des DONNÉES : Admin/GF/Teamleiter les modifient dans
-- l'app (chaque modification journalisée dans event_log).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) role_permissions — matrice rôle → permission (§3.3, §3.4).
--    Rappel : tous les rôles Dispo ont la lecture du Planung + des stats de
--    leur niveau ; le Mitarbeiter passe par les policies « propres lignes »
--    (pas par plan.select).
--
--    30.10.2026 (K05.4b, Inhaber, QCM) : « einsatzplaner » N'EST PLUS SEMÉ ici.
--    Ce rôle v1 est désactivé par défaut (aucun profil d'écran, et
--    `rechte_katalog.standard` ne le nomme nulle part), et la graine EST le jeu
--    de données standard du dépôt : l'y laisser rendait ses 12 droits — dont
--    `plan.write` — à toute base fraîchement montée, et reprenait donc le
--    ⚠ retrait que `20261031123700_k05_4b_einsatzplaner_standard_weg.sql`
--    applique. Sa valeur d'enum reste (§ liste des rôles plus bas) : une valeur
--    d'enum ne se retire pas. NE PAS LE RE-SEMER.
-- ---------------------------------------------------------------------------

-- Lecture du planning (baustellen/schichten/zuweisungen/ansprechpartner/checkins)
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'plan.select'),
  ('geschaeftsfuehrung', 'plan.select'),
  ('teamleiter',         'plan.select'),
  ('einsatzleiter',      'plan.select'),
  ('statistiker',        'plan.select'),
  ('kraftstoff',         'plan.select'),
  ('fuhrpark',           'plan.select'),
  ('verwaltung',         'plan.select'),
  ('lohn',               'plan.select'),
  ('materialwirtschaft', 'plan.select'),
  ('ln_manager',         'plan.select')
on conflict do nothing;

-- Écriture du planning (UPDATE schichten/zuweisungen — raffinée colonne par
-- colonne via plan_spalten_rechte). Les rôles « une colonne » (kraftstoff,
-- fuhrpark, materialwirtschaft, ln_manager) ont besoin de plan.write pour
-- passer la RLS, le trigger trg_00_spalten_check fait le tri.
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'plan.write'),
  ('geschaeftsfuehrung', 'plan.write'),
  ('teamleiter',         'plan.write'),
  ('einsatzleiter',      'plan.write'),
  ('kraftstoff',         'plan.write'),
  ('fuhrpark',           'plan.write'),
  ('materialwirtschaft', 'plan.write'),
  ('ln_manager',         'plan.write')
on conflict do nothing;

-- Création/suppression de Schichten & Zuweisungen (structure du planning).
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'plan.anlegen'),
  ('geschaeftsfuehrung', 'plan.anlegen'),
  ('teamleiter',         'plan.anlegen'),
  ('einsatzleiter',      'plan.anlegen')
on conflict do nothing;

-- Baustellen & Ansprechpartner.
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'baustellen.write'),
  ('geschaeftsfuehrung', 'baustellen.write'),
  ('teamleiter',         'baustellen.write'),
  ('einsatzleiter',      'baustellen.write')
on conflict do nothing;

-- Fiches Mitarbeiter : lecture Dispo, écriture Verwaltung/Admin/GF (§7 cahier).
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'mitarbeiter.select'),
  ('geschaeftsfuehrung', 'mitarbeiter.select'),
  ('teamleiter',         'mitarbeiter.select'),
  ('einsatzleiter',      'mitarbeiter.select'),
  ('statistiker',        'mitarbeiter.select'),
  ('kraftstoff',         'mitarbeiter.select'),
  ('fuhrpark',           'mitarbeiter.select'),
  ('verwaltung',         'mitarbeiter.select'),
  ('lohn',               'mitarbeiter.select'),
  ('materialwirtschaft', 'mitarbeiter.select'),
  ('ln_manager',         'mitarbeiter.select'),
  ('administrator',      'mitarbeiter.write'),
  ('geschaeftsfuehrung', 'mitarbeiter.write'),
  ('verwaltung',         'mitarbeiter.write')
on conflict do nothing;

-- Presence : lecture planification + Verwaltung + Lohn ; traitement
-- (genehmigen/ablehnen) Verwaltung, Teamleiter, GF, Admin.
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'presence.select'),
  ('geschaeftsfuehrung', 'presence.select'),
  ('teamleiter',         'presence.select'),
  ('einsatzleiter',      'presence.select'),
  ('verwaltung',         'presence.select'),
  ('lohn',               'presence.select'),
  ('administrator',      'presence.write'),
  ('geschaeftsfuehrung', 'presence.write'),
  ('teamleiter',         'presence.write'),
  ('verwaltung',         'presence.write')
on conflict do nothing;

-- Urlaub-Konto : géré par la Verwaltung (§23), consulté par Lohn/direction.
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'urlaub.select'),
  ('geschaeftsfuehrung', 'urlaub.select'),
  ('teamleiter',         'urlaub.select'),
  ('verwaltung',         'urlaub.select'),
  ('lohn',               'urlaub.select'),
  ('administrator',      'urlaub.write'),
  ('verwaltung',         'urlaub.write')
on conflict do nothing;

-- Planungs-Fälle : visibles Einsatzleiter + Admin/GF/Teamleiter (§2.2) ;
-- décision par l'Einsatzleiter (et la direction).
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'planungsfaelle.select'),
  ('geschaeftsfuehrung', 'planungsfaelle.select'),
  ('teamleiter',         'planungsfaelle.select'),
  ('einsatzleiter',      'planungsfaelle.select'),
  ('administrator',      'planungsfaelle.schreiben'),
  ('geschaeftsfuehrung', 'planungsfaelle.schreiben'),
  ('teamleiter',         'planungsfaelle.schreiben'),
  ('einsatzleiter',      'planungsfaelle.schreiben')
on conflict do nothing;

-- Matériel : lecture Dispo (aucun montant) ; l'Einsatzleiter (et
-- l'Einsatzplaner/direction) PLANIFIE ; la Materialwirtschaft gère les
-- STATUTS du matériel planifié (amendement 17.07.2026) + le catalogue/stock.
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'material.select'),
  ('geschaeftsfuehrung', 'material.select'),
  ('teamleiter',         'material.select'),
  ('einsatzleiter',      'material.select'),
  ('statistiker',        'material.select'),
  ('kraftstoff',         'material.select'),
  ('fuhrpark',           'material.select'),
  ('verwaltung',         'material.select'),
  ('lohn',               'material.select'),
  ('materialwirtschaft', 'material.select'),
  ('ln_manager',         'material.select'),
  ('administrator',      'material.planen'),
  ('geschaeftsfuehrung', 'material.planen'),
  ('teamleiter',         'material.planen'),
  ('einsatzleiter',      'material.planen'),
  ('materialwirtschaft', 'material.status'),
  ('administrator',      'material.katalog.write'),
  ('materialwirtschaft', 'material.katalog.write')
on conflict do nothing;

-- Config runtime : écriture Admin/GF.
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'config.write'),
  ('geschaeftsfuehrung', 'config.write')
on conflict do nothing;

-- Matrices de droits : modifiables par Admin/GF/Teamleiter (§3.2.3).
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'rechte.write'),
  ('geschaeftsfuehrung', 'rechte.write'),
  ('teamleiter',         'rechte.write')
on conflict do nothing;

-- Verlauf global (event_log) : Administrator, GF/Chefin, Teamleiter (§2.9).
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'verlauf.select'),
  ('geschaeftsfuehrung', 'verlauf.select'),
  ('teamleiter',         'verlauf.select')
on conflict do nothing;

-- P2 — Retours WhatsApp (§19 du cahier) : saisie par les profils de
-- planification, VALIDATION par l'Einsatzleiter (et la direction) ; la file
-- est lisible par ces mêmes profils Dispo.
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'whatsapp.erfassen'),
  ('geschaeftsfuehrung', 'whatsapp.erfassen'),
  ('teamleiter',         'whatsapp.erfassen'),
  ('einsatzleiter',      'whatsapp.erfassen'),
  ('administrator',      'whatsapp.validieren'),
  ('geschaeftsfuehrung', 'whatsapp.validieren'),
  ('teamleiter',         'whatsapp.validieren'),
  ('einsatzleiter',      'whatsapp.validieren'),
  ('administrator',      'whatsapp.select'),
  ('geschaeftsfuehrung', 'whatsapp.select'),
  ('teamleiter',         'whatsapp.select'),
  ('einsatzleiter',      'whatsapp.select')
on conflict do nothing;

-- P2 — Erinnerungen : lecture Dispo (vue « qui n'a pas répondu » de
-- l'Einsatzplaner, escalades Teamleiter). Écriture : système uniquement.
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'erinnerungen.select'),
  ('geschaeftsfuehrung', 'erinnerungen.select'),
  ('teamleiter',         'erinnerungen.select'),
  ('einsatzleiter',      'erinnerungen.select')
on conflict do nothing;

-- P3 — Kraftstoff (§2.3, cahier §15) : le gestionnaire kraftstoff traite
-- (rw via RPC) ; montants überwacht en LECTURE par GF/Teamleiter/Statistiker/
-- Admin ; le Mitarbeiter passe par les policies « propres lignes ».
insert into public.role_permissions (rolle, permission) values
  ('kraftstoff',         'kraftstoff.select'),
  ('administrator',      'kraftstoff.select'),
  ('geschaeftsfuehrung', 'kraftstoff.select'),
  ('teamleiter',         'kraftstoff.select'),
  ('statistiker',        'kraftstoff.select'),
  ('kraftstoff',         'kraftstoff.bearbeiten'),
  ('administrator',      'kraftstoff.bearbeiten')
on conflict do nothing;

-- P3 — Fuhrpark (§2.3, cahier §6/§7) : fuhrpark rw sur fahrzeuge* ; la
-- Verwaltung saisit les fahrzeug_kosten ; lecture Fuhrpark/Verwaltung/
-- direction/Statistiker/Kraftstoff. (La table fahrzeuge elle-même est
-- lisible par tout compte connecté : le MA choisit sa voiture à l'Anfrage.)
insert into public.role_permissions (rolle, permission) values
  ('fuhrpark',           'fuhrpark.select'),
  ('verwaltung',         'fuhrpark.select'),
  ('administrator',      'fuhrpark.select'),
  ('geschaeftsfuehrung', 'fuhrpark.select'),
  ('teamleiter',         'fuhrpark.select'),
  ('statistiker',        'fuhrpark.select'),
  ('kraftstoff',         'fuhrpark.select'),
  ('fuhrpark',           'fuhrpark.write'),
  ('administrator',      'fuhrpark.write'),
  ('fuhrpark',           'fuhrpark.kosten.write'),
  ('verwaltung',         'fuhrpark.kosten.write'),
  ('administrator',      'fuhrpark.kosten.write')
on conflict do nothing;

-- P3 — dateien : les rôles de traitement voient tout le registre ; chacun
-- voit par ailleurs ses propres uploads (policy). Le LN-Management reçoit
-- aussi les Tankbelege et gère ses fichiers (« Speicher », Wortlaut §P4).
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'dateien.select'),
  ('geschaeftsfuehrung', 'dateien.select'),
  ('teamleiter',         'dateien.select'),
  ('kraftstoff',         'dateien.select'),
  ('fuhrpark',           'dateien.select'),
  ('verwaltung',         'dateien.select'),
  ('ln_manager',         'dateien.select')
on conflict do nothing;

-- P4 — LN & Rechnungen (§2.4, cahier §12/§13/§14) : le ln_manager traite
-- (rw via RPC) leistungsnachweise/rechnungen/zuordnungen ; lecture (ro) pour
-- GF/Chefin, Teamleiter, Statistiker (rentabilité) et Admin. Le Sakra passe
-- par les policies « propres lignes » (sakra_mitarbeiter_id). L'escalade des
-- rejets répétés vise le Teamleiter (décision actée) ; le rôle existe côté v2.
insert into public.role_permissions (rolle, permission) values
  ('ln_manager',         'ln.select'),
  ('administrator',      'ln.select'),
  ('geschaeftsfuehrung', 'ln.select'),
  ('teamleiter',         'ln.select'),
  ('statistiker',        'ln.select'),
  ('ln_manager',         'ln.bearbeiten'),
  ('administrator',      'ln.bearbeiten')
on conflict do nothing;

-- P5 — Registre documentaire (§2.5). Catalogue lisible par tous (formulaires) ;
-- documents non-médicaux : lecture Verwaltung/direction + MA propriétaire (policy),
-- médicaux : Verwaltung/GF/Admin avec accès fichier LOGGÉ (RPC) ; métadonnées
-- (ablauf_am) pour l'Einsatzleiter (suivi planbar + alertes J-30/J-7).
insert into public.role_permissions (rolle, permission) values
  ('verwaltung',         'dokumente.select'),
  ('administrator',      'dokumente.select'),
  ('geschaeftsfuehrung', 'dokumente.select'),
  ('verwaltung',         'dokumente.write'),
  ('administrator',      'dokumente.write'),
  ('verwaltung',         'dokumente.medizinisch.select'),
  ('administrator',      'dokumente.medizinisch.select'),
  ('geschaeftsfuehrung', 'dokumente.medizinisch.select'),
  ('einsatzleiter',      'dokumente.meta.select'),
  ('teamleiter',         'dokumente.meta.select'),
  ('verwaltung',         'dokumente.meta.select'),
  ('administrator',      'dokumente.meta.select'),
  ('geschaeftsfuehrung', 'dokumente.meta.select')
on conflict do nothing;

-- P5 — Schulungen (§2.5) : gérées par la Verwaltung, kosten remontent au Statistiker.
insert into public.role_permissions (rolle, permission) values
  ('verwaltung',         'schulungen.select'),
  ('administrator',      'schulungen.select'),
  ('geschaeftsfuehrung', 'schulungen.select'),
  ('teamleiter',         'schulungen.select'),
  ('statistiker',        'schulungen.select'),
  ('verwaltung',         'schulungen.write'),
  ('administrator',      'schulungen.write')
on conflict do nothing;

-- P5 — kosten_positionen (§2.5, correction N2) : la Verwaltung saisit les
-- catégories standard ; le Statistiker consolide + catégories libres (flexible).
insert into public.role_permissions (rolle, permission) values
  ('statistiker',        'kosten.select'),
  ('verwaltung',         'kosten.select'),
  ('geschaeftsfuehrung', 'kosten.select'),
  ('teamleiter',         'kosten.select'),
  ('administrator',      'kosten.select'),
  ('verwaltung',         'kosten.write'),
  ('statistiker',        'kosten.write'),
  ('administrator',      'kosten.write')
on conflict do nothing;

-- P7 — Statistiker (§20/§64) : Zuordnung des Kosten qui remontent (accepter le
-- Vorschlag / refuser / manuell) réservée au Statistiker + Admin ; la vue de
-- rentabilité par chantier (stats_voll, §3.4) est lisible par Statistiker/Lohn/
-- GF/Teamleiter/Admin.
insert into public.role_permissions (rolle, permission) values
  ('statistiker',        'kosten.zuordnen'),
  ('administrator',      'kosten.zuordnen'),
  ('statistiker',        'rentabilitaet.select'),
  ('lohn',               'rentabilitaet.select'),
  ('geschaeftsfuehrung', 'rentabilitaet.select'),
  ('teamleiter',         'rentabilitaet.select'),
  ('administrator',      'rentabilitaet.select')
on conflict do nothing;

-- P5 — Notation (§2.6, §3.4) : note & Stellungnahmen visibles Einsatzleiter +
-- direction (Teamleiter/GF/Admin), JAMAIS le Mitarbeiter (DSGVO). Écriture
-- manuelle par la direction ; les triggers (definer) alimentent le reste.
insert into public.role_permissions (rolle, permission) values
  ('einsatzleiter',      'bewertung.select'),
  ('teamleiter',         'bewertung.select'),
  ('geschaeftsfuehrung', 'bewertung.select'),
  ('administrator',      'bewertung.select'),
  ('einsatzleiter',      'bewertung.write'),
  ('teamleiter',         'bewertung.write'),
  ('geschaeftsfuehrung', 'bewertung.write'),
  ('administrator',      'bewertung.write'),
  ('einsatzleiter',      'stellungnahmen.select'),
  ('teamleiter',         'stellungnahmen.select'),
  ('geschaeftsfuehrung', 'stellungnahmen.select'),
  ('administrator',      'stellungnahmen.select'),
  ('einsatzleiter',      'stellungnahmen.write'),
  ('teamleiter',         'stellungnahmen.write'),
  ('geschaeftsfuehrung', 'stellungnahmen.write'),
  ('administrator',      'stellungnahmen.write')
on conflict do nothing;

-- P5 — Todos (§2.7, décision 18.07) : überwachung (voir TOUTES les tâches) et
-- assignation par GF/Teamleiter/Admin ; chaque profil gère les siennes (policy).
insert into public.role_permissions (rolle, permission) values
  ('geschaeftsfuehrung', 'todos.uebersicht'),
  ('teamleiter',         'todos.uebersicht'),
  ('administrator',      'todos.uebersicht'),
  ('geschaeftsfuehrung', 'todos.zuweisen'),
  ('teamleiter',         'todos.zuweisen'),
  ('administrator',      'todos.zuweisen')
on conflict do nothing;

-- P5 — Sonstige Anträge (§7 : Tausch/Vorschuss). Vorschuss → Lohn ; Tausch →
-- Einsatzleiter ; le MA dépose/voir les siens (policy « propres lignes »).
insert into public.role_permissions (rolle, permission) values
  ('verwaltung',         'antraege.sonstige.select'),
  ('lohn',               'antraege.sonstige.select'),
  ('einsatzleiter',      'antraege.sonstige.select'),
  ('teamleiter',         'antraege.sonstige.select'),
  ('geschaeftsfuehrung', 'antraege.sonstige.select'),
  ('administrator',      'antraege.sonstige.select'),
  ('verwaltung',         'antraege.sonstige.write'),
  ('lohn',               'antraege.sonstige.write'),
  ('einsatzleiter',      'antraege.sonstige.write'),
  ('administrator',      'antraege.sonstige.write')
on conflict do nothing;

-- P5 — DSGVO : export Art. 15 (dossier complet) réservé Verwaltung/GF/Admin (§3.5).
insert into public.role_permissions (rolle, permission) values
  ('verwaltung',         'dsgvo.export'),
  ('geschaeftsfuehrung', 'dsgvo.export'),
  ('administrator',      'dsgvo.export')
on conflict do nothing;

-- P6 — Chat par Schicht (§2.8, §7-P6). Le fil est réservé à ses PARTICIPANTS
-- (l'équipe du Schicht). Exception documentée §3.3 : les fils de Schicht
-- ARCHIVÉS sont lisibles par les rôles de supervision — c'est le dossier
-- chantier (Baustellen-Postfach), qui résout la contradiction onglet Chat /
-- dossier complet. Aucune écriture par ce biais (les fils archivés sont en
-- lecture seule ; la RLS nachrichten_insert reste participants-only).
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'chat.archiv.select'),
  ('geschaeftsfuehrung', 'chat.archiv.select'),
  ('teamleiter',         'chat.archiv.select'),
  ('einsatzleiter',      'chat.archiv.select'),
  ('statistiker',        'chat.archiv.select'),
  ('ln_manager',         'chat.archiv.select')
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- 2) plan_spalten_rechte — droits d'écriture colonne par colonne (§3.2.3).
--    Standard : Einsatzplaner/-leiter (et direction) → tout, y compris le
--    matériel planifié (c'est l'Einsatzleiter qui planifie le matériel dans
--    la mosaïque — amendement 17.07.2026) ; Materialwirtschaft → statuts &
--    localisation du matériel SEULEMENT ; LN-Manager → ln/re ; Kraftstoff →
--    mit_auto + fahrzeug_id ; Fuhrpark → fahrzeug_id ; Mitarbeiter → famille
--    « status » de SA Zuweisung (bestätigen/ablehnen — la RLS le limite à ses
--    propres lignes), PAS la famille « bestaetigung_meta » (deadline_am,
--    quelle, whatsapp_validiert_von : réservée aux profils Dispo).
--    Les spalten ln/re s'appliqueront aux tables LN/RE (P4).
-- ---------------------------------------------------------------------------
insert into public.plan_spalten_rechte (rolle, spalte, darf_schreiben)
select r.rolle, s.spalte, true
from (values
  ('administrator'::public.rolle),
  ('geschaeftsfuehrung'::public.rolle),
  ('teamleiter'::public.rolle),
  ('einsatzplaner'::public.rolle),
  ('einsatzleiter'::public.rolle)
) as r (rolle)
cross join (values
  ('datum'), ('uhrzeit'), ('baustelle'), ('typ'), ('status'), ('kritisch'),
  ('notiz'), ('funktion'), ('mitarbeiter'), ('material'), ('material_status'),
  ('material_standort'), ('ln'), ('re'), ('mit_auto'), ('fahrzeug_id'),
  ('bestaetigung_meta')
) as s (spalte)
on conflict do nothing;

insert into public.plan_spalten_rechte (rolle, spalte, darf_schreiben) values
  ('materialwirtschaft', 'material_status',   true),
  ('materialwirtschaft', 'material_standort', true),
  ('ln_manager',         'ln',                true),
  ('ln_manager',         're',                true),
  ('kraftstoff',         'mit_auto',          true),
  ('kraftstoff',         'fahrzeug_id',       true),
  ('fuhrpark',           'fahrzeug_id',       true),
  ('mitarbeiter',        'status',            true)
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- 3) app_config — valeurs par défaut (PLAN-V2.md §2 intro).
--    Aligné sur les valeurs legacy (src/lib/lohn.js) pour zéro changement de
--    comportement : Pausenregel 5h→30/9h→45/10h→60, Zuschläge nuit 25 %
--    22:00–06:00, dimanche 50 %, férié 125 %, samedi 20 % (inactif),
--    consommation Auto 8 l/100 km, prix 2 €/l.
-- ---------------------------------------------------------------------------
insert into public.app_config (key, value) values
  -- Bestätigung des Schichten : deadline en heures, escalade des relances (§5).
  ('deadline_bestaetigung_h',        '24'),
  -- LN : escalade à partir de N rejets (§2.4) vers le rôle d'escalade.
  ('ln_eskalation_ablehnungen',      '2'),
  ('ln_eskalation_rolle',            '"teamleiter"'),
  -- Kraftstoff : consommations programmables (Auto/Bus) + prix (§2.3).
  ('kraftstoff_verbrauch_auto_l100', '8'),
  ('kraftstoff_verbrauch_bus_l100',  '12'),
  ('kraftstoff_preis_eur_l',         '2'),
  -- Tankbeleg : délai de rappel (rappels sans blocage, §5 / P3).
  ('tankbeleg_erinnerung_tage',      '14'),
  -- P2 — intervalle entre deux stufen de relance (erinnerungen_verarbeiten).
  ('erinnerung_stufen_intervall_h',  '12'),
  -- Pausenregel configurable (mêmes paliers que la v1).
  ('pausenregeln',                   '[{"ab_h":5,"pause_min":30},{"ab_h":9,"pause_min":45},{"ab_h":10,"pause_min":60}]'),
  -- Zuschläge (mêmes règles que ZUSCHLAG_DEF de la v1) — exploités en P7.
  ('zuschlaege',                     '[{"id":"z-nacht","name":"Nachtzuschlag","proz":25,"typ":"nacht","von":"22:00","bis":"06:00","tage":[],"aktiv":true},{"id":"z-so","name":"Sonntagszuschlag","proz":50,"typ":"tag","von":"","bis":"","tage":[6],"aktiv":true},{"id":"z-fei","name":"Feiertagszuschlag","proz":125,"typ":"feiertag","von":"","bis":"","tage":[],"aktiv":true},{"id":"z-sa","name":"Samstagszuschlag","proz":20,"typ":"tag","von":"","bis":"","tage":[5],"aktiv":false}]'),
  -- Règle Ausfall bezahlt (§2.7) : Zuschläge de nuit non comptés si non travaillés.
  ('ausfall_bezahlt_mit_zuschlaegen','false'),
  -- ArbZG : seuils de contrôle de charge (Ruhezeit 11 h — Radar v1).
  ('arbzg',                          '{"ruhezeit_h":11,"max_stunden_tag":10,"ziel_stunden_woche":40}'),
  -- Urlaub : déchéance du report au 31.03 (plan Kasten/v2).
  ('urlaub_uebertrag_verfall',       '"03-31"'),
  -- P5 — Notation (§2.6/§3.5) : Startwert de la note (somme pondérée bornée
  -- [0,100], transparente Art. 22) + delta appliqué à un Verursacher de Stellungnahme.
  ('zuverlaessigkeit_start',         '100'),
  ('bewertung_delta_stellungnahme',  '-5'),
  -- Feature flags v2 : bascule par domaine read_from tables|kv (§6) — tout
  -- reste sur le KV tant que la migration du domaine n'est pas coupée.
  ('read_from',                      '{"planung":"kv","kraftstoff":"kv","ln":"kv","lohn":"kv","material":"kv","verwaltung":"kv","chat":"kv"}')
on conflict do nothing;
