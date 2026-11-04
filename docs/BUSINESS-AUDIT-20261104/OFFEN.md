# Constats encore OUVERTS après les trains 5, 6 et 7 (04.11.2026 ~13:45)

Base : origin/audit/integration-20261104 = ee62f61fb (= production, bundle index-BhZfHict.js).
Détail de chaque constat : g1…g6.json, g3b.json dans ce dossier. Décisions du propriétaire : ../audit-docs/docs/BUSINESS-AUDIT-20261104/DECISIONS.md.
Consigne du propriétaire : « corrige tout ce qui reste ouvert ».

## Lot A — App.jsx (jeton unique src/legacy/App.jsx)
- AUD-D20-G5-003 boot MA > 5 s : sortir l'écran MA (fonction MA ~l.19530 de App.jsx) dans un module chargé à part (import() différé) en gardant App.jsx à 22520 lignes (remplacer le corps par un appel + lignes de commentaire). BOOT_ZUSTAND (src/lib/ladeplan.js) : ne retirer une clé que si un banc prouve qu'aucun setter du MA ne l'écrit (le MA reçoit {...shared} : setRechnreg, setFin, setLohn, setQualis, setIst…) ; sinon la garder. Mesure scripts/r33/boot-bank (--rollen mitarbeiter) avant/après.
- AUD-D04-G2-001 éditeur Wochenplan : Sperre mémorisée.
- AUD-D06-G2-006 panneau Ersatz (App.jsx ~10845) sans la Machbarkeit du Planungsassistent.
- AUD-D04-G2-002 addBlock persiste un Kasten vide : la doctrine du code (« Un Kasten naît VIDE », Verlauf kasten_angelegt) le veut → vérifier seulement le DOUBLE chemin RPC + PATCH (une seule écriture).
- AUD-D15-003 producteurs QM einweisungFehlt / kontrolleOffen : hook useQmQuellen(week, aktiv: brauchtQuelle) branché dans menueWeltBau (App.jsx).
- AUD-D07-G2-003 alerte « Sakra hat abgesagt » au plan ; AUD-D07-G2-008 auteur du Schwarzes Brett (nom/profil, jamais l'e-mail) ; AUD-D05-G2-008 Plan senden : exclure un refus motivé (statusMap) ; AUD-D04-G2-008 refus classé à part dans la Bilanz.
- Perf : AUD-D05-G2-006 chat chargé au montage ; AUD-D06-G2-005 relectures plan/photos dans Anträge ; AUD-D10-307 notifications ×2 ; AUD-D11-410 plan_woche_lesen ×13, glocke ×72, state:fuelreq relu entier ; AUD-X-002 (verlaufNutzungLesen / App.jsx ~4213 tronqué) ; AUD-D04-G2-003 lectures Unterkunft/Steuer/Monatsabschluss au 1er rendu (différer).
- AUD-D09-304 la pile de toasts (déjà vidée au « ⏳ ») — vérifier.

## Lot B — back-end (supabase/**, scripts/db-*, fonctions Edge sauf admin-accounts)
- RPC plan_woche_schreiben : un rôle « une colonne » (plan_spalten_rechte) peut réécrire toute la semaine → même garde de colonnes que trg_00_spalten_check (AUD-BACK-G6-002 suite).
- AUD-BACK-G6-012 CHECK woche_tag : corriger d'abord le générateur du chat (src/modules/chat) qui écrit des woche_tag hors forme, puis CHECK NOT VALID + validate si 0 ligne fautive.
- AUD-BACK-G6-013 listes CHECK par colonne (statuts) : NOT VALID, seulement là où les miroirs n'écrivent que des valeurs de la liste (banc).
- AUD-BACK-G6-006 zuweisungen non alimentée par le noyau : la déclarer OBSOLET (COMMENT) si aucun lecteur ; sinon l'alimenter.
- AUD-BACK-G6-036 lectures using(true) : restreindre table par table où l'app ne lit pas en anon/autre profil (rapport scripts/audit-rls.mjs) — aucun droit ôté à un écran qui l'utilise (banc par table).
- AUD-BACK-G6-014 colonnes d'argent en float/real → numeric(12,2) seulement si aucune vue/fonction ne casse et que les arrondis sont identiques (banc) ; sinon VORSCHLAG.
- AUD-D10-306 lignes fahrzeuge imp-* (import de recette, daten NULL) : archiver par migration additive après contrôle (jamais DELETE).
- AUD-D08-421 lecture ciblée du Verlauf pour l'encart Erfahrung du LN (RPC agrégée) au lieu de paginer toute la fenêtre.
- AUD-D11-407 écriture du blob Kraftstoff entier (139 Ko) au lieu de kv_zeilen_setzen.
- Parité stammdaten staging abweichend = 120 (prod 0) après audit_g6_funktionen_aus_spur : expliquer (lecture seule) et proposer la correction.

## Lot C — modules hors App.jsx
- gate-sweep : scripts/v10/gardes/gate-sweep.mjs l.444 `hilfsFunktionen` `j > i` → `j >= i` ; régénérer gate-sweep.json (ERZEUGEN=1) ; corriger les 3 rouges réels révélés (nachfassen D1, lehreSchreiben I1, akten.setzen D1) ; retirer VERT_HERITE de src/__tests__/gate-sweep.test.js une fois mesuré.
- AUD-D10-305b / AUD-D17-301 euro() sans séparateur de milliers (src/lib/format.js) : passer au format de-DE « 1.234,56 € » partout ; adapter les bancs qui figent l'ancienne forme (commentaire AUD) — attention lohn (la forme euroTausend existe déjà).
- AUD-D14-004 Ist borné à aujourd'hui dans le PDF client ; AUD-D14-005 statut storniert + édition d'un Nachtrag ; AUD-D15-007 Verantwortlich d'une mesure NK = profil/personne choisie (JosanWahl) au lieu du texte libre, + cloche ; AUD-D15-009 sources Befähigung/Unterweisung/PSA/Sicherungsmaterial de l'Audit-Mappe ; AUD-D18-003 groupes manquants de l'Akte (Material, Auftrag, Unterkünfte, Marge, Lektionen, Aufgaben) en lecture au clic.
- AUD-D12-011 unterkunft/repository.js invalidiere() : invalider par clé (adapter interaktion.invalidation-clefs avec commentaire).
- AUD-D08-418 app MA : cartes LN regroupées par période ; AUD-D08-410 passage 9→5 « ohne LN » pendant le chargement.
- Lohn : changement de mois 2,8 s (lohnMonatQuelle) ; AUD-D18-001 translittération ä/ö/ü/ß aussi dans lib/export/brand.js et verlauf/csv.js (adapter le banc lohn « Hans-M-ller »).
- AUD-D11-308 Kraftstoff Belege : 8 requêtes à l'ouverture (trace réseau en local, Playwright) puis corriger.

Règles communes : BRIEF-COMMUN.md + BRIEF-LOT.md ; invariants de lignes App.jsx 22520, styles.js 21440, roles.js 1901, MaDokument.jsx 514, DokumentAnsicht.jsx 1824 (et tout fichier cité par numéro de ligne par un banc) ; aucun droit d'accès ôté à un écran qui l'utilise ; rien sur staging/prod ; tests un fichier à la fois `--maxWorkers=1` (mémoire limitée : le conteneur redémarre si on la dépasse).
