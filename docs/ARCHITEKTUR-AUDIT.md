# Audit technique — Josan Cockpit (Bloc 1, 04.08.2026)

> Livrable du BLOC 1 de la mission (docs/MISSION-BLOECKE.md).
> Les 16 points d'inspection exigés, puis les risques et l'inventaire.
> Aucune fonction métier n'a été modifiée pendant cet audit.

## 1. Stack technique
- **Frontend** : React 18 + Vite, react-router, TanStack Query (cache/invalidation),
  i18n maison (`src/i18n.js` + `src/i18n.auto.js`, 2 497 clés, 6 langues de/fr/en/tr/pl/ro,
  complétées par `scripts/complete-i18n.cjs`).
- **Librairies** : jspdf + jspdf-autotable (PDF), exceljs/xlsx (Excel), qrcode (QR),
  tesseract.js (OCR, import dynamique), @supabase/supabase-js (auth + tables dormantes),
  @azure/msal-browser (import SharePoint), @electric-sql/pglite (tests SQL en dev).
- **Déploiement** : canal UNIQUE — Cloudflare Workers.
  `npm run build && npx wrangler deploy` publie `dist` en static assets sur
  josan-cockpit.de + www (SPA fallback, `wrangler.jsonc`). Les `VITE_*` sont
  **cuites dans le build** depuis le `.env` local : il n'y a aucune variable
  d'environnement au runtime, et donc aucun contexte de déploiement.
  *Netlify a été abandonné le 08.08.2026 — `netlify.toml` supprimé.*
  **STAGING (08.08.2026)** : second Worker `josan-app-staging` +
  second projet Supabase `josan-staging`. `npm run deploy:staging` /
  `npm run deploy` ; `scripts/deploy-guard.mjs` inspecte le build COMPILÉ et
  refuse de publier une version sur le mauvais environnement. Voir docs/STAGING.md.

## 2. Structure du frontend
- `src/legacy/App.jsx` (~5 500 lignes) : coquille historique — login, routing par
  `view` (chaîne), menus par rôle, PlanEdit (Einsatztabelle), vues MA, Stammdaten.
- `src/modules/<domaine>/` (23 modules) : abschluss, anschlaege, antraege,
  bestaetigung, chat, dateien (Datencenter/Postfach), datencenter, demo, diagnose,
  durchfuehrung, fahrgemeinschaft, fuhrpark, koordination, kraftstoff, ln, lohn,
  material, notation, notifications, statistik, todo, unterkunft, verwaltung.
  Convention : `logic.js` (pur, testé) · `repository.js` (I/O sérialisée) ·
  `components/` (React) · `__tests__/`.
- `src/lib/` : woche.js (flatten Einsätze + porte de confirmation + Durchführung),
  lohn.js (statusWirkung = autorité des statuts, composition des taux), funktionen.js
  (catalogue codé), vertrag.js (contrats/AZK/ÜZ), verlauf.js (trace universelle),
  geo.js (Nominatim/Photon/OSRM), baustelleCascade.js (suppression en cascade),
  backup.js (46 clés d'état), storage.js (cœur), export/ (PDF/Excel premium).

## 3. Structure du backend
- **Backend effectif** : stockage clé-valeur servi par `window.storage`
  (worker Cloudflare, non versionné dans ce repo) — lu/écrit par `src/lib/storage.js`.
  Écritures **sérialisées par clé** (`sSeriell`/`seriellesRepository`, 21 repositories).
- **Modes** : team (window.storage + temps réel), localStorage (secours),
  DEMO locale (mémoire), DÉMO GLOBALE (préfixe `demo:` — Wortlaut 42).
- **Offline** : miroir localStorage (`spiegel:*`) + file d'attente d'écritures
  (`ausstand:schreiben`) rejouée au retour du réseau (P8).

## 4. Base de données
- Production actuelle : le KV ci-dessus (46 clés `state:*` + `plan:index`/`plan:week:*`
  + `file:*`/`foto:*` + `backup:*` + `chat:konv:*` + `geo:*`).
- Supabase (Postgres) : configuré (`src/supabase.js`, `VITE_*` cuites au build),
  utilisé pour l'AUTHENTIFICATION ; les tables métier existent en migrations mais
  la lecture est revenue au KV (rollback du 24.07, `backendFlag.js` purge le drapeau).

## 5. Migrations
- `supabase/migrations/` : 20 fichiers (baseline, enums, tables noyau, event_log,
  triggers planung, RLS, P2 notifications/Bestätigung-RPC, P3 fuhrpark/kraftstoff,
  P4 LN/RE, P5 dokumente/kosten/notation/todos, P6 chat, P7 statistik).
- État : **fichiers seulement** — pas de staging appliqué (décision actée) ;
  le dual-write RPC est best-effort et inactif par défaut.

## 6. Authentification
- `src/AuthGate.jsx` + Supabase (email/mot de passe). Multi-profils par compte
  (`droles[]`, sélecteur). Côté app : rôles Dispo + Mitarbeiter par PIN individuel.
  La démo n'est PAS accessible avant login (décision).

## 7. Rôles
- `src/lib/roles.js` : master (Admin), chefin (Geschäftsführung), teamleiter,
  einsatzleiter, statistiker, lohn, kraftstoff (Tank Manager), fuhrpark, verwaltung,
  material, lnb (LN-Management) + mitarbeiter (côté MA). Correspond à la liste
  minimale de la mission (SAKRA = fonction du plan, pas un rôle de connexion ;
  ses droits passent par le canal Sakra et les écrans MA).

## 8. Permissions
- `DISPO_ALLOW` (vues par rôle), `DISPO_PLAN_SCHREIBT`, `MATERIAL_SCHREIBT`,
  `FUHRPARK_SCHREIBT`, surcharges configurables (`schreibRollen`, garde-fous master).
  Médical : accès loggé (DSGVO, `medizinischZugriffe`). Lohn : vues réservées
  (lohn/chefin/master, MA ne voit jamais d'euros). Interrupteurs (démo globale,
  Werksreset) : master seul, vérifié dans le code.
- **Limite structurelle honnête** : le KV n'applique pas de RLS par requête —
  l'application applique les permissions ; les RLS serveur existent dans les
  migrations Supabase (dormantes).

## 9. Modules existants
Les 23 modules listés au point 2 — inventaire fonctionnel au § « Fonctionnalités ».

## 10. Services temps réel
- `window.storage.subscribe` (worker) → invalidations TanStack Query planifiées
  (180 ms) + intervalle filet de 15 s ; Broadcast par topic pour le Sakra-Kanal
  (`KANAL_TOPIC`). La porte de confirmation et la démo globale se re-lisent
  au boot ET à chaque événement temps réel.

## 11. Tests existants
- **1 744 tests / 116 fichiers** (vitest) : 17 scénarios de bout en bout
  (`src/__tests__/szenario.01…17`), audits ciblés, tests unitaires par module.
  Gates rituels : complete-i18n → eslint → vitest → build → deploy.

## 12. Tâches automatiques
- Pas de cron serveur. En-app : intervalle 15 s (refresh), rejeu offline à
  l'événement `online`, relances Beleg par Mahnstufen (3/7/14 j) calculées à la
  lecture, digest/prévisions P8 côté client. `scripts/complete-i18n.cjs` = outil
  de build (traductions), lancé manuellement.

## 13. Stockage des fichiers
- `src/lib/files.js` : `file:<id>`/`foto:<id>` en KV (dataURL compressée,
  prepFile max 1400-1600 px). Exclus du miroir offline (quota). Suppression en
  cascade avec les entités (baustelleCascade collecte les fileId).

## 14. Génération des PDF
- `src/lib/export/` : gabarit premium navy/or (`dokument.js` + `pdf.js` jspdf,
  `excel.js` exceljs, `datev.js`) — utilisé par Lohn-Monat, Mitarbeiter-Verlauf,
  exports Statistik. Le Nachweis (template officiel) : rendu écran + window.print
  (l'onglet Nachweis) ; le PDF jspdf au gabarit du template = **Bloc 29**.

## 15. OCR existant
- `src/modules/kraftstoff/ocr.js` : tesseract.js (deu) en import dynamique,
  `erkenneBetrag` (un ticket) + `erkenneSumme` (multi-tickets, somme) ;
  `ocrBetragAusText`/`ocrSummeAusTexten` (extraction des montants). Contrat :
  Vorschlag seulement, la saisie humaine fait foi. Extraction date/station/
  carburant/quantité/n° ticket/véhicule/devise : **pas encore** (Bloc 16).

## 16. Problèmes de duplication (constatés)
- `App.jsx` legacy héberge encore des vues doublées par les modules :
  LohnMonatView/LohnSaetzeView (recouverts par LohnBereich, menu déjà dédoublé,
  routes vivantes), MaterialView (mosaïque semaine, recouverte par le Kasten du
  plan + MaterialVerfolgung).
- Deux caches géo (`GEO` mémoire + clés `geo:`/`route:` KV) — cohérents mais
  deux niveaux.
- Trace : eventlog universel (lib/verlauf) + audits par domaine (material.audit,
  baustelle_delete_audit…) — complémentaires, pas contradictoires ; l'unification
  totale reste un choix (les audits par domaine portent des payloads riches).

## Risques
1. **Backend KV sans RLS par requête** : la sécurité fine repose sur l'app ;
   les RLS Supabase sont prêtes mais dormantes (réactivation = staging + clés,
   territoire de le propriétaire).
2. **App.jsx ~5 500 lignes** : chaque édition y est délicate ; la migration vers
   les modules est engagée mais inachevée.
3. **Quota localStorage** (miroir offline ~5 Mo) : les gros mondes tronquent le
   miroir (déjà géré par exclusions, à surveiller).
4. **Services publics gratuits** (Nominatim/Photon/OSRM, CDN tesseract) :
   dépendances réseau best-effort — l'app dégrade proprement, mais pas de SLA.
5. **Double canal de déploiement** : risque de versions décalées si un canal est oublié.
6. **Retention bornée** de l'eventlog (500) et du Sakra-Kanal (300) : suffisant
   au quotidien, à archiver avant Werksreset (le backup complet le fait).

## Fonctionnalités déjà présentes (inventaire)
Planification (Einsatztabelle, assistant qualifié par Schein, Wochen-Übersicht +
archive auto, horizon libre) · Bestätigung tri-état versionnée + porte (rien sans
confirmation) · Durchführung (fait/pas fait, motifs) · Lohn (Monat auto, composition
Grundlohn+Zusatz par code, contrats/AZK/ÜZ par MA, Steuerklasse, Büro séparé,
Nachweis écran+print, DATEV/CSV/PDF/Excel, Abzüge carburant, clôture mensuelle avec
snapshot, Lohn-Sperre par documents) · LN/RE (cycle complet, Leistungszeitraum
multi-chantiers, Klärung attachée à la Schicht, présence réelle consolidée) ·
Kraftstoff (demandes dynamiques, Belege multi-PDF+OCR, Belegverlust, dettes/coupures,
zuordnung auto en Vorschlag) · Material (inventaire, QR, transferts motivés, storno,
Teilannahme, radar, rapport par Baustelle) · Fuhrpark (véhicules, zuordnung par
période, TÜV/ADAC/coûts) · Verwaltung (documents bloquants planif+salaire, Schulungen
→ UP, Urlaub 30.03 auto, Anträge in Prüfung + formulaire) · Unterkunft (colonne 🏠
dans la table, périodes, paiements, loyers→Statistik, km auto) · Fahrgemeinschaft
(regroupements proposés, voitures à vide) · Statistik (tous les coûts consolidés,
rentabilité, Kostenmodell réglé par l'humain) · Notation interne · Chat/Sakra-Kanal
(destinataire individuel, rapports liés) · Datencenter (classement auto + Lösch-
Protokoll) · Baustellen-Postfach (dossier complet en osmose) · Todos (priorité,
Frist, pièces) · Notifications actionnables routées par rôle · Diagnose/System-Health
(master) + interrupteurs démo globale/Werksreset · i18n 6 langues · PWA offline.
