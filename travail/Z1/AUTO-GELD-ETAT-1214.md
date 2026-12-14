# AUTO-GELD · état à la passation vers DOK — 14.12.2026 (~06:40Z)

- Branche : `z1/auto-geld-1214` = **dd64153cd9** (base dfa3a8d662), poussée. Clé `autopilot:geld_1214` (+ maîtresse `zwilling:autopilot_1214`). Rien déployé, rien posé, rien allumé.
- Migration : `20261214160000_geld_autopilot_lexoffice.sql` ; inverse `supabase/rollback/20261214160000_geld_autopilot_lexoffice_inverse.sql` (retire job + fonctions, garde tables et lignes).

## Fait (lot 1)
- Freigabe Lexoffice des Tankbelege automatique après `einspruch_stunden` du Netz (24 Std.), job pg_cron `geld-lexoffice-auto-freigabe` (15 min, plafond 25) ; jamais si Einspruch ouvert, pruefen_grund, nom divergent, retirée ; si `kraftstoff:lexoffice_schon_da_1208` an : seulement après un Abgleich sans trouvaille. Trace `geld_autopilot_verlauf` (automatisch + raison), 1 cloche/jour au profil dispo:kraftstoff.
- Einspruch : `geld_lexoffice_einspruch_setzen(beleg, teil, aufheben)` (Kraftstoff-Manager, GF, Admin) pendant le délai.
- Carte `geld_autopilot_heute()` + composant `GeldAutopilotKarte` dans l'onglet Lexoffice (« Heute automatisch erledigt », « Wartet auf dich », « Läuft bald automatisch ») ; AUS = rien monté.
- ETAT-CIBLE : 2 entrées (dont zwilling:autopilot_1214 — à la fusion garder celle d'AUTO) ; fiche docs/schalter/autopilot-geld-1214.md ; m02 : 43 écarts attribués (ausstehend).
- Inventaire du domaine (20 lignes, A / délai / humain) : docs/ZWILLING-1213/AUTO-GELD-INVENTAR-1214.md.

## Vérifié
- banc pglite `src/__tests__/auto-geld-1214/geld-autopilot-lexoffice-pglite.test.js` 8/8 UTC + Berlin ; carte 4/4 UTC + Berlin.
- T12 ETAT-CIBLE vert ; 11 bancs qui balaient les migrations 129/129 ; lexoffice-tab, audit-schirm-rendu, design.klassen 629/629 ; build vert (adresses factices).

## Pas vérifié / reste
- Suite vitest COMPLÈTE : lancée en UTC, interrompue à la passation sans résultat → à rejouer (UTC + Berlin), et banc pglite des migrations complet.
- Aucune ligne ajoutée à vertretung-pglite.test.js (rien de Vertretung) — à confirmer.
- Décisions ouvertes : (1) Freigabe Lexoffice était un choix humain de la propriétaire (20261201005100) — automatisée avec délai + Einspruch, à confirmer ; (2) zwilling_autonomie_grenze plafonne geld à 3 — non redéfinie (fonction partagée, chez AUTO si besoin).
- Lot 2 prévu : Zuordnung Tankbeleg→Baustelle (Vorschläge), Leistungszeitraum Rechnung, Kosten-Vorschlag, archivage semaines, Abgleich Lexoffice quotidien, rappel Anfrage offen (tout de suite) ; relance Lexoffice après erreur passagère 5xx (1/jour). Lot 3 : Rückzahlung anfordern (délai 24 Std.), Anfrage-Freigabe sans Warnhinweis = Vorschlag, Prüfung OCR = saisie, Schicht entfallen non payée ; Mahnung Ausgangsrechnung via moteur du Netz (AUTO).
- Reste humain : Erinnern manuel (cran → Lohnabzug), Lohnabzug, Aufrechnung, Rückzahlung erlassen/aufgerechnet, fehlendes Geld, Belegverlust, Doppelbeleg, Trotz-Hinweis, Ablehnung, Buchung zurücknehmen.
