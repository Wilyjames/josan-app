# ETAT DOK — Projekt-Dokumentation hebdomadaire (clé projekte:dokumentation_1214)

## 2026-12-14T01:59Z — ÉTAPE 2 (logique + écran) POUSSÉE

- Branche : `dok/projektdoku-1214` = **54eeef8ee2**.
- Fait : logique pure `src/modules/projekte/projektDoku1214.js` ; dépôt `projektDokuRepository.js` (3 RPC, textes allemands) ; écran `components/ProjektDokumentation.jsx` + `projektDoku.css` (onglets Baustelle/Los, KW, « Dokumentation erzeugen », Ergänzungen, zones de signature, pad, Speichern, Neu erstellen, PDF/Drucken par lib/dokument/pdf.js, historique) ; insertion dans ProjekteBereich.jsx (2 lignes, import paresseux, garde `projektDokuAn() &&`, aucun hook neuf) ; fiche `docs/schalter/projekte-dokumentation-1214.md`.
- Bancs : pglite 9/9 UTC + 9/9 Berlin ; plan (suit le plan / figé) 7/7 UTC + 7/7 Berlin ; écran 5/5 UTC + 5/5 Berlin. Related + design/v10/px/klassen/kontrast : en cours (UTC puis Berlin).
- Migrations : 20261214100000 (seule).
- Reste : bancs transverses, captures (390/768/1440/2560, AN/AUS, clair/sombre, 3 profils, PDF), RENDU.
- Blocages : aucun.

## 2026-12-14T01:49Z — ÉTAPE 1 (serveur) POUSSÉE

- Branche : `dok/projektdoku-1214` = **46e1e5eb5d** (base PROD dcda72b4dd).
- Fait : migration `20261214100000_projekt_dokumentation.sql` (table + 3 RPC + garde trigger), inverse `supabase/rollback/20261214100000_projekt_dokumentation_inverse.sql` (aucun effacement), banc `src/modules/projekte/__tests__/projektdoku-1214-pglite.test.js` **9/9 UTC, 9/9 Berlin** ; ajout de 100000 à la liste NACH de `vertretung-pglite.test.js`.
- Droits (role_permissions existants, aucun droit neuf) : lire = projekte.select ; erzeugen/speichern/unterschreiben = projekte.select ET (schreiben.projekte | schreiben.nachtrag | schreiben.plan | baustellen.write) → GF, Admin, Projektmanager, Statistiker, Teamleiter, Einsatzleitung. Lohn / LN-Management : lecture seule.
- En cours : logique pure `src/modules/projekte/projektDoku1214.js` (plan → document), puis écran + PDF.
- Reste : écran, PDF, bancs « suit le plan », bancs transverses, captures, fiche, RENDU.
- Blocages : aucun.

## 2026-12-14T~02:00Z — DÉMARRAGE

- Branche : `dok/projektdoku-1214`, base = PROD dcda72b4dd (pas encore poussée, aucun commit).
- Ordres lus : ORDRES-DOK.md (1 ligne : « Commence. Écris ton plan »).

### Plan court
1. Lecture : ProjekteBereich.jsx, pjBereiche.js, nachtragModellSchirm.js, planification, Tagesbericht, Material, LN, Nachträge, `src/lib/dokument/pdf.js`, rôles réels.
2. Logique PURE `src/modules/projekte/projektDoku1214.js` : (Projekt, Los/Baustelle, KW) + données réelles → modèle du document (Personal / Anmerkungen / Anweisungen / Material / LN / Nachträge / Vorkommnisse) ; rubrique vide = « Keine Einträge in dieser Woche » ; KW lundi→dimanche Europe/Berlin.
3. Stockage : une table neuve (migration 20261214100000) `projekt_dokumentation` : une ligne vivante (entwurf) par (projekt, los, kw) — index unique partiel = aucune version double ; Speichern → `gespeichert` ; signatures → figé (horodaté) ; « Neu erstellen » → l'ancien passe `ersetzt`. RLS + tabellen_klassen + SECURITY DEFINER (search_path = '') + rollback + banc PGlite.
4. Écran : onglet « Dokumentation » dans le projet (Projekte), derrière `schalterAn("projekte:dokumentation_1214")` ; AUS = l'app comme avant. Bouton « Dokumentation erzeugen » (semaine écoulée), aperçu, édition Anmerkungen/Anweisungen, Speichern, pad de signature par coordinateur (nom, fonction, date/heure), Neu erstellen, historique.
5. PDF : gabarit premium (bleu nuit / doré / crème, logo) par `baueDokumentPdf` / `dokumentPdfAusgabe` / `unterschriftZeile` — aucun 3e moteur.
6. Bancs : vitest (UTC + Berlin), banc « le document suit le plan », PGlite (droits, figé, pas de doublon), bancs design/v10/px/klassen/kontrast.
7. Captures 390/768/1440/2560, AN/AUS, clair/sombre, 3 profils + PDF → `docs/releves/projektdoku-1214/`.
8. Fiche `docs/schalter/`, RENDU.md.

### Fait
- rien encore (lecture en cours).

### Bancs
- —

### Migrations
- réservées 20261214100000–20261214109999 ; aucune écrite.

### Blocages
- aucun.
