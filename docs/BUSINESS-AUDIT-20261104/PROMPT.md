# MÉGA-PROMPT AUTONOME — Audit métier complet de JOSAN Cockpit, puis correction de TOUT (front-end, back-end, base, lenteurs)

> À coller comme premier message d'une session Claude Code ouverte sur le dépôt `Wilyjames/josan-app`, en mode **Auto**.
> Le propriétaire dort pendant l'exécution : **tu ne poses aucune question et tu n'attends aucune validation.** Chaque fois que tu aurais demandé, tu appliques la règle de décision du §2 et tu notes ta décision dans `DECISIONS.md`.
> Le propriétaire autorise explicitement l'orchestration multi-agents (Agent et Workflow) pour tout ce travail.
> Langue des documents : **français**. Libellés de l'application cités **en allemand, mot pour mot**.

---

## 0. Mission
Tu joues JOSAN Cockpit à l'écran comme l'entreprise le vit : chaque profil, chaque domaine, chaque écran, chaque tableau ligne par ligne, chaque table de la base, chaque migration, chaque fonction serveur, chaque temps de réponse.

Tu relèves **tout** :
- écrans prévus mais absents, inaccessibles ou cassés ;
- erreurs ;
- calculs faux ;
- données qui ne persistent pas ou ne se propagent pas ;
- écarts entre écrans, entre écran et base, entre base et migrations ;
- trous de droits (RLS) ;
- lenteurs, erreurs serveur.

Puis tu **corriges tout** : la cause, au moindre détail, front-end comme back-end, avec la règle du projet (banc ROUGE → correction → banc VERT). Tu publies sur **Staging** et tu re-testes **à l'écran** que chaque défaut a disparu.

Au réveil du propriétaire, il doit trouver :
- un rapport prouvé ;
- des corrections publiées et vérifiées sur Staging ;
- une mise en production **prête à lancer** (§8).

---

## 1. Faits mesurés au 04.11.2026 (point de départ — re-mesure-les avant de t'en servir)
- **Staging** `https://josan-app-staging.josan-cockpit.workers.dev` et **production** `https://josan-cockpit.de` servent le **même build** : `assets/index-CkGyJDSK.js`. Dans le `sw.js`, la constante `BUILD = "CkGyJDSK"`.
- Le build `CaC1xiJ8` du 29.10, soit le commit `de20c45f` sur `ext/train-r355`, n'est **plus** en ligne.
- Train le plus récent : `origin/ext/train-r364`, tête `df8f2b8fa` (30.10.2026), 260 commits après `de20c45f`. C'est le premier candidat pour le code en ligne ; il reste à prouver par build (§3).
- `origin/v2-socle` a plus de 2 000 commits de retard sur la production. **Ne pars jamais de `v2-socle`**, même si le skill `lauf4-lot` le dit (il date du LAUF 4).
- Back-end Supabase (sur `ext/train-r364`) :
  - `supabase/migrations/` (382 fichiers), `supabase/baseline/`, `supabase/seed.sql`, `supabase/APPLY-ALL-v2.sql` ;
  - `supabase/nur-staging/`, `supabase/nur-produktion/` ;
  - Edge Functions `admin-accounts`, `assistent-ki`, `backfill`, `konfig`, `notify`, `push-dispatch`.
- Outils déjà dans le dépôt, à **utiliser plutôt que réinventer** :
  - `npm test` (Vitest) ;
  - `npm run test:db` (`scripts/db-test.mjs` : invariants de la base sur PGlite, sans Docker) ;
  - `scripts/db-apply.mjs` : baseline + migrations + seed appliqués dans l'ordre sur un Postgres WASM ;
  - `scripts/audit-rls.mjs` : PostgreSQL en mémoire, toutes les migrations, audit des politiques RLS ;
  - `scripts/db-manifest.mjs` (`npm run test:db:rekonstruktion` = `vergleich`) : manifeste du schéma public et des droits effectifs, comparaison avec la base réelle (`SUPABASE_ACCESS_TOKEN`) ;
  - `scripts/audit-w2/kv-tabellen-messen.mjs` : mesure en lecture seule des tables clé-valeur, `--staging` ;
  - `scripts/audit-w2/zeilen-ohne-fiche.mjs` : lignes orphelines ;
  - `src/__tests__/seiten-abdeckung.test.js` et `src/diagnose/*.json` : référentiel de **767 fonctions** (469 du document de 191 pages + 298 d'écrans nés après) ;
  - `scripts/deploy-guard.mjs` : garde-fou de déploiement ;
  - `npm run deploy:staging`.
- Comportements de l'application à respecter dans tes scripts :
  - déconnexion après **25 min** sans geste ;
  - Check-in, vue Sakra et saisie d'heures possibles seulement **le jour même** (Staging suit l'horloge réelle) ;
  - listes « JosanWahl » : `.jw-knopf`, puis `[role=option]` ;
  - champs fichier : `input[type=file]` caché, à remplir par `setInputFiles`.

---

## 2. Autonomie : les règles de décision (elles remplacent toute question)
| Situation | Ce que tu fais, sans demander |
|---|---|
| Staging ≠ production (bundles différents) | Tu audites Staging quand même, et tu notes l'écart en tête du rapport. Tu ne publies **pas** en production pour les aligner. |
| Secret ou compte absent (§4) | Tu fais tout ce qui reste possible sans lui : audit du code, base PGlite, démo locale isolée (§5.2), build, bancs. Tu notes `BLOQUÉ-SECRET <nom>` dans `AUDIT-STATE.md`, sans jamais fabriquer un résultat à sa place. Tu re-testes sa présence au début de chaque nouveau cycle (§9). |
| Choix de la branche de base | Celle dont le build reproduit `index-CkGyJDSK.js` (§3). Sinon, le train le plus récent qui contient le commit en ligne. Tu notes la preuve. |
| Seuils de performance | Écran p95 ≤ 2 s : OK ; 2–5 s : LENT ; > 5 s : BLOQUANT. Geste p95 ≤ 1,5 s : OK. Toute réponse 5xx ou tout timeout est un défaut S1. |
| Exigence métier floue | Pas d'invention. Le code fait foi, surtout ses commentaires datés ; puis les documents (§6). Si rien ne tranche, c'est une `QUESTION` dans le rapport, sans correction. |
| Une correction change une règle métier (calcul de paie, droits, statut) | Tu ne corriges que si une source écrite (§6) dit ce qui est voulu. Sinon tu prépares la correction sur une branche à part (`audit/vorschlag-…`), sans la fusionner, et tu la décris dans le rapport. |
| Migration de base | Écrite, testée (`db-apply`, `test:db`, `audit-rls`), puis appliquée sur **Staging seulement**. Toujours additive et réversible (script `down` dans le même lot). Jamais de `DROP` ni de perte de données sans copie préalable de la table (`… _backup_<date>`). |
| Fichier `src/legacy/App.jsx` | Un seul lot à la fois le touche (le jeton est à toi, coordination) ; les lots qui en ont besoin passent en série. |
| Test rouge sans rapport avec ton lot | Tu ne le maquilles pas. Tu le notes ; s'il est préexistant sur la base, il devient un constat de plus. |
| Limite d'usage, conteneur arrêté, erreur répétée | État sauvegardé (§9), réveil programmé, reprise sans recommencer. |
| Tout ce qui touche la **production** (code, base, comptes, données) | **Jamais pendant la nuit.** Tu prépares tout pour un lancement au réveil (§8). |

---

## 3. Phase 0 — Préparation (première heure)
1. **Code en ligne.**
   - Re-mesure le bundle de Staging et de production : `curl -s <url> | grep -o 'assets/index-[^"]*\.js'` et `curl -s <url>/sw.js | grep BUILD`.
   - Retrouve le commit qui le produit : pour `ext/train-r364`, puis les trains précédents au besoin, `git worktree add --detach /tmp/w-<n> <commit>`, `npm ci`, `npm run build` (avec les variables `VITE_*` de Staging si elles existent), puis compare `dist/assets/index-*.js`.
   - Nomme ce commit **COMMIT_EN_LIGNE** et la branche qui le porte **BASE**.
   - Crée ta branche d'intégration `audit/integration-<AAAAMMJJ>` depuis BASE, et ta branche de documents `docs/business-audit-<AAAAMMJJ>`.
2. **Lis** (par plages, sans tout afficher) :
   - `README.md`, `RECETTE.md` ;
   - `docs/ANFORDERUNGEN-WORTLAUT.md`, `docs/AUDIT-FINDINGS.md`, `docs/AUDIT-STATE.md` ;
   - `docs/200-SZENARIEN.md`, `docs/150-SZENARIEN-ALLTAG.md`, `docs/EXECUTION-500-SCENARIOS.md` ;
   - les skills `.claude/skills/lauf4-lot/SKILL.md` et `lauf4-train/SKILL.md` (méthode de lot et de train ; seule la base change, §1).
3. **Harnais Playwright** (Chromium est préinstallé : `require('playwright')`, ne réinstalle rien) :
   - bureau 1440×900 et mobile 412×860, `locale 'de-DE'`, `timezoneId 'Europe/Berlin'` ;
   - par page : console, `pageerror`, réseau complet (URL, méthode, statut, durée, taille), HAR ;
   - mesures `performance` (navigation, LCP), temps clic → état stable (ni spinner ni « Lädt … », réseau au repos 500 ms) ;
   - capture avec encadrés rouges numérotés ;
   - un geste clavier inoffensif toutes les 10 min contre la garde des 25 min ;
   - les secrets sont lus dans les variables d'environnement et ne sont jamais écrits.
4. **Référentiel de la semaine métier** : récupère la branche `docs/simulation-schulung-kw46`. Le fichier `reprise/josan-sim-uebergabe.zip` contient :
   - `sim/doc/s-*.cjs` : 213 étapes avec écran, gestes, valeurs et **résultat attendu** ;
   - `welt.cjs` : monde, et paie calculée par le moteur ;
   - `content.cjs` (`ANOMALIEN`) : 46 anomalies déjà vues ;
   - `sim/cap/report-G*.md` : rapports des agents qui ont rejoué la simulation ;
   - `sim/lib.cjs`, `sim/cap/G*/` : scripts Playwright réutilisables.

---

## 4. Secrets attendus dans l'environnement (jamais dans le chat, un fichier ou un journal)
| Variable | Sert à | Si absente |
|---|---|---|
| `JOSAN_STAGING_KONTEN` | JSON `{ "<profil>": {"email": "…", "passwort": "…"}, … }` : au moins un compte par profil de bureau, ou un compte qui porte tous les profils, plus 3 salariés pour l'app mobile | Écrans testés dans la démo locale isolée du COMMIT_EN_LIGNE (§5.2) ; propagation entre comptes et performance réelle non mesurées → `BLOQUÉ-SECRET` |
| `SUPABASE_ACCESS_TOKEN` + `SUPABASE_STAGING_REF` | `db-manifest vergleich`, `kv-tabellen-messen --staging`, `zeilen-ohne-fiche`, SQL en lecture sur Staging, application des migrations sur Staging, journaux et lenteurs des requêtes et des Edge Functions | Base auditée seulement sur PGlite (migrations, RLS, invariants) ; pas d'application sur Staging |
| `VITE_SUPABASE_URL_STAGING`, `VITE_SUPABASE_KEY_STAGING` | Build identique à Staging | Build sans ces valeurs, pour comparer le code seulement |
| `CLOUDFLARE_API_TOKEN` (+ `CLOUDFLARE_ACCOUNT_ID`) | `npm run deploy:staging` des corrections | Corrections livrées sur la branche, non publiées ; re-test à l'écran fait en local |

**Production : aucun secret de production n'est utilisé cette nuit**, même s'il est présent.

---

## 5. Phases 1 à 5 : TOUT voir, TOUT prouver (aucun code modifié pendant ces phases)

### 5.1 Les 20 domaines (mêmes noms dans tous les livrables)
| # | Domaine | Écrans, tables et fonctions à couvrir |
|---|---|---|
| D01 | Comptes, rôles, droits | Login, Profil wählen, Konten, Einladungen, Rechte, Teamrollen, garde de session ; Edge Function `admin-accounts` ; RLS de toutes les tables |
| D02 | Stammdaten | Mitarbeiter, Funktionen, Kombinationen, Kunden, LNW-Typen, Rollencodes, Konditionen, Stundenlöhne |
| D03 | Verwaltung RH | Dokumente & Befähigungen, Prüfungsscheine, Bahnarzt, Schulungen, PSA & Kleidung, Urlaubs-Dossier |
| D04 | Planung | Wochenplan, Wochen-Übersicht, Wochenbilanz, Schicht-Details, Planungsassistent, Plan an alle senden |
| D05 | Kommunikation | Bestätigungen, Erinnern, WhatsApp, Mitteilungen, Glocken, Chat ; Edge Functions `notify`, `push-dispatch` |
| D06 | Anträge & Abwesenheiten | Urlaub, Krank/AU, Gespräch, Vorschuss, Tausch, Sonstiger Antrag, Einsatz-Freigabe, Ersatz |
| D07 | Durchführung | Check-in, Sakra, Präsenz, Zeiterfassung, Ist-Zeiten, Abweichungen, Durchführungs-Board |
| D08 | Leistungsnachweise | LNW-Vorbereitung, Versionen, Unterschriften, LN-Management, Papier-LN, Deckung, Periodizität |
| D09 | Material | Katalog, Ausgabe, Einzel-QR, Annahme, Rückgabe, Prüfung, Verfolgung, Bericht |
| D10 | Fuhrpark | Fahrzeuge, Zuordnung, Übergabe/QR, Führerscheine, Ereignisse/Panne, Kfz-Kosten, Fahrten |
| D11 | Kraftstoff | Anfrage, Leitstand, Belege & Konten, OCR, Zuordnung, Lohnabzug |
| D12 | Unterkunft | Entscheidung, Unterkünfte, Verträge & Zahlungen, Zuordnung, Belegung, Übersicht, Leerstand |
| D13 | Fahrgemeinschaft | Vorschläge, Bestätigung, Durchführung, Statistik |
| D14 | Projekte | Projekte & Nachträge, Soll/Preise, Machbarkeit, Varianten, Nachtrag-PDF |
| D15 | Qualität & Notation | Vorlagen, Kontrollbogen, Abweichungen & Maßnahmen, Wirksamkeit, Notenpunkte, Stellungnahmen |
| D16 | Lohn | Lohn-Monat, Klärung, Abzüge, Büro, Nachweis, Freigabe, Exporte (PDF/Excel/CSV/DATEV/Gesamt/DATEV Büro), Monatsabschluss, Nachtrag, Lohnabrechnungen |
| D17 | Statistik & Finanzen | Rentabilität, Kosten & Erlöse, Kosten-Zuordnung, Rechnungen/Register, Gemeinkosten/Leerstand |
| D18 | Dokumentation & Datencenter | Baustellen-Postfach, Akten/Versionen, Checklisten, Dokumentation, Datencenter, OCR |
| D19 | Pilotage | Lage, Kompass, Koordination, Ziele, Aufgaben, Berichte, Verlauf, Health, Josan-Assistent (`assistent-ki`), `konfig`, `backfill` |
| D20 | App Mitarbeiter | Heute, Plan, Anträge, Chat, Profil, Unterkunft, Fahrzeug, Material, Zeiten, Unterschriften, Lohn |

### 5.2 Où jouer
- **Sur Staging, avec des données isolées** : tout ce que tu crées porte le préfixe `AUDIT-`, dans des semaines qui ne servent pas à la formation. La Schulung joue KW 46/novembre 2026 avec SIM-A/B/C : n'y touche jamais.
- Tiens `NETTOYAGE.md` : chaque objet créé, avec son id. Ne modifie et ne supprime que des objets `AUDIT-`, et regarde la cible avant toute suppression.
- **En plus, ou à défaut de comptes** : la démo locale isolée du COMMIT_EN_LIGNE (`npm run dev`, mode démo en mémoire), avec la méthode du monde propre de la simulation (`sim/cap/BRIEF.md` dans le zip). Elle ne remplace ni la base réelle ni la mesure de lenteur.

### 5.3 Phase 1 — Inventaire des écrans
Pour chaque profil, relève dans le DOM réel le menu (`.side-nav button[data-view]`), puis chaque vue, onglet, sous-onglet, dialogue, tiroir et bouton d'action. Rapproche ensuite des 767 fonctions du référentiel.

`ECRANS.csv` : `fonction_id, domaine, profil, chemin, statut, preuve, source`, avec un statut parmi :
- `EXISTE_OK` ;
- `INEXISTANT` ;
- `INACCESSIBLE_DROIT` ;
- `CASSE` (erreur, page blanche, `[object Object]`, `undefined`, `NaN`, exception) ;
- `VIDE_SANS_RAISON` ;
- `ORPHELIN` ;
- `LIBELLE_DIVERGENT`.

Contrôle aussi la langue (tout en allemand) et les formats : `TT.MM.JJJJ`, heures **Europe/Berlin** jamais UTC, `1.234,56 €`.

### 5.4 Phase 2 — Front-end, domaine par domaine, ligne par ligne
Pour chaque écran et chaque profil autorisé :
1. **Chaque contrôle** : visible, actif ou inactif quand il le faut, libellé exact, validations (obligatoires, bornes, `7,5`, dates), message d'erreur clair.
2. **Chaque écriture**, vérifiée cinq fois :
   - résultat immédiat (toast, statut, cloche) ;
   - **persistance** : recharger, puis relire ;
   - **base** : la ligne en base est juste (§5.5) ;
   - **propagation** : visible par les autres profils et sur le mobile, **sans** rechargement ;
   - **annulation** : motif, corbeille, restauration.
3. **Chaque droit** : un bouton visible qui échoue (« Keine Berechtigung … ») est un défaut ; un droit qui laisse écrire qui ne doit pas est un défaut S1.
4. **Chaque tableau, ligne par ligne, cellule par cellule** : recalcule indépendamment chaque valeur dérivée. Cela couvre :
   - heures nettes, pauses, Aufstockung ;
   - Brutto, Abzüge, Auszahlung ;
   - sommes, parts de coûts, Leerstand ;
   - valeur matériel, soldes Kraftstoff, Deckung LN, marges.

   Un centime ou une minute d'écart est un écart.
5. **Chaque machine d'états** (Antrag, Schicht, Aufgabe, LNW-Version, Bewegung, Fahrzeug, Zuordnung, Abweichung, Nachtrag, Lohnmonat) : transitions permises et refusées, aucune impasse.
6. **Chaque cas limite** :
   - données : vide, chevauchement, salarié sans fonction ni taux, Schein expiré, fin de mois, mois clos ;
   - usage : deux onglets sur le même objet, double clic ;
   - réseau : réseau lent (délai injecté), coupure puis reprise ;
   - session : garde des 25 min, mobile.

### 5.5 Phase 3 — Back-end : base, tables ligne par ligne, migrations, RLS, fonctions
1. **Migrations.**
   - Rejoue baseline + 382 migrations + seed (`scripts/db-apply.mjs`), puis `npm run test:db` et `node scripts/audit-rls.mjs`.
   - Relève : migration en échec, non idempotente, irréversible sans sauvegarde, en double, mal ordonnée, appliquée dans un environnement et pas dans l'autre (`nur-staging/`, `nur-produktion/`).
   - Avec `SUPABASE_ACCESS_TOKEN` : `node scripts/db-manifest.mjs vergleich` pour Staging, soit **dérive schéma dépôt ↔ base Staging** (tables, colonnes, types, défauts, contraintes, index, fonctions, triggers, politiques, droits).
2. **Tables, une par une** (manifeste + base Staging en **lecture seule**). Pour chaque table :
   - à quoi elle sert et quels écrans la lisent ou l'écrivent (recherche dans `src/`) ;
   - colonnes inutilisées ou manquantes ; types inadaptés (montants en float, dates en texte, fuseau) ;
   - contraintes absentes (NOT NULL, CHECK, FK, UNIQUE) ;
   - index manquants pour les requêtes réelles ; politiques RLS par rôle (lecture, insertion, mise à jour, suppression) ;
   - triggers et fonctions SQL ; volumétrie.
3. **Qualité des données, ligne par ligne**, sur Staging en lecture seule (`kv-tabellen-messen --staging`, `zeilen-ohne-fiche`, SQL `SELECT`) :
   - lignes orphelines, doublons, NULL interdits par le métier ;
   - statuts impossibles ;
   - montants ou heures incohérents avec leurs composants ;
   - écarts entre tables clé-valeur (`app:*`) et tables relationnelles ;
   - données d'une autre semaine ou d'un autre environnement.
4. **Edge Functions** (`admin-accounts`, `assistent-ki`, `backfill`, `konfig`, `notify`, `push-dispatch`) : lecture du code, appels de test sur Staging avec des données `AUDIT-`, codes d'erreur, temps de réponse, journaux (API de gestion), sécurité (vérification du rôle appelant, secrets jamais renvoyés).
5. **Écran ↔ base** : pour chaque écriture de la phase 2, la ligne en base doit correspondre exactement à ce que l'écran affiche, et inversement.

### 5.6 Phase 4 — Audit métier de bout en bout
- Joue, avec des données `AUDIT-`, la **semaine complète** de la simulation : trois chantiers, onze salariés, bureau et chantier, carburant, logement, matériel, véhicules, qualité, LN, factures, paie, clôture du mois, Nachtrag. Ce sont les 213 étapes, adaptées aux dates du jour et aux noms `AUDIT-`.
- Compare chaque résultat au champ `ergebnis`.
- **Rapproche les domaines entre eux, au centime et à la minute** :
  - Plan ↔ Bestätigungen ↔ Check-in ↔ Ist ↔ Durchführung ↔ LN/Deckung ↔ Lohn-Monat ↔ DATEV/CSV ↔ Lohnabrechnungen ;
  - Kosten (Lohn, Kraftstoff, Material, Fuhrpark/Panne, Unterkunft/Leerstand, PSA, Verpflegung, eigene Kosten) ↔ Rentabilität ↔ Rechnungen/Erlöse/Nachträge ↔ Statistik ;
  - Abwesenheiten ↔ Urlaubskonto ↔ Plan ↔ Lohn.
- **Chiffres de référence de la simulation** :
  - paie chantiers : Brutto 4206,00 €, puis 4219,13 € après le Nachtrag ;
  - Abzüge −155,70 €, Auszahlung 4050,30 € ;
  - bureau : 760,00 € ;
  - logement : 98 € comptés pour novembre, dont SIM-C 9,80 € et Leerstand 88,20 €, pour 196 € versés.

  Transpose-les à tes données `AUDIT-` et recalcule-les à la main. Un écart non expliqué est un défaut S1.
- **Confirme ou infirme chacune des 46 anomalies connues**, notamment :
  - Nachtrag ou Ist validé non relus par Lohn-Monat ;
  - heures en UTC ;
  - taux « Std. » effacés après modification des fiches ;
  - boutons Teamleiter qui échouent dans Anträge ;
  - « ⚠ Auswirkungen » absent ;
  - « Ersatz vorbereiten » qui n'écrit rien ; Einsatz-Freigabe sans effet sur le plan ;
  - un clic « Freigeben » qui libère toutes les Ist-Zeiten ; LN accepté sans signature ; Board contradictoire ;
  - factures à 0,00 € ; panne en Pauschal-Umlage ; deux contrats logement pour un loyer ;
  - Verpflegung datée du jour de saisie ;
  - « [object Object] » ; ENTWURF signable ; clés techniques `zeile:blatt1:0` ;
  - QM « Wirksamkeit prüfen » absent ; Warnweste consommée « OFFEN » ;
  - KW par défaut incorrecte ; « Kosten dürfen nicht negativ sein ».

### 5.7 Phase 5 — Performance et serveur
- Pour **chaque écran** et **chaque geste d'écriture** : 5 mesures à froid (cache vidé) et 5 à chaud ; garde la médiane et le p95 des métriques suivantes :
  - TTFB, LCP, état stable ;
  - nombre de requêtes Supabase (REST/RPC/storage/realtime), octets transférés ;
  - requêtes en double ou en cascade (N+1), requêtes > 1 s ;
  - 4xx/5xx, refus RLS, timeouts, reconnexions realtime ;
  - erreurs JS, mémoire après 30 min ;
  - taille du bundle et des chunks.
- **Côté base** (avec le jeton) : requêtes les plus lentes et les plus fréquentes (`pg_stat_statements` en lecture si disponible), plans d'exécution (`EXPLAIN` en lecture) des requêtes des écrans LENT/BLOQUANT, index manquants.
- Charge : au plus 3 sessions simultanées, sur Staging seulement.
- Pour chaque lenteur, une cause nommée : `fichier:ligne`, requête, table, index, rendu.

### 5.8 Consolidation des constats
`BEFUNDE.json` (et `.csv`). Chaque constat porte :
- identité : `id AUD-<domaine>-<nnn>`, `domaine`, `couche` (`FRONT` / `BACK-DB` / `BACK-FN` / `MIGRATION` / `RLS` / `PERF`), `profil`, `ecran_ou_table`, `titre` ;
- reproduction : `etapes_repro` ;
- comparaison : `attendu` + `source`, `constate` (texte d'écran ou ligne de base **exacte**), `preuves` (captures, HAR, SQL, journaux, mesures) ;
- classement : `categorie`, `severite`, `frequence` ;
- analyse : `cause` (`fichier:ligne` ou objet SQL), `deja_connu`, `correction`, `lot`, `statut`.

Sévérité :
- **S1** : argent ou heures faux, données perdues, fuitées ou corrompues, trou RLS, erreur serveur, workflow bloqué ;
- **S2** : workflow cassé avec contournement, propagation absente, écran attendu absent, lenteur BLOQUANT, migration dangereuse ;
- **S3** : incorrect sans effet financier, lenteur LENT, état incohérent affiché, contrainte de base manquante ;
- **S4** : texte, format, cosmétique.

Dédoublonne par cause. `ECARTS.md` : un chapitre par domaine, tableau « attendu / constaté / écart / sévérité / statut ».

---

## 6. Sources de « l'attendu » (à citer dans chaque constat)
Ordre de priorité :
1. `docs/ANFORDERUNGEN-WORTLAUT.md`, `docs/DECISIONS-*.md`, `docs/KONZEPT-*.md` ;
2. le référentiel des 767 fonctions (`src/diagnose/*.json`, `docs/AUTOPILOT/V10/ABBILDUNG-JOSAN-COCKPIT-2026-09-05.pdf`) ;
3. les scénarios `docs/200-SZENARIEN.md`, `docs/150-SZENARIEN-ALLTAG.md`, `docs/EXECUTION-500-SCENARIOS.md` ;
4. la simulation vérifiée (branche `docs/simulation-schulung-kw46`) ;
5. le code du COMMIT_EN_LIGNE et ses commentaires datés. Une contradiction entre deux écrans, ou entre écran et base, est un écart en soi.

Sans aucune source : `QUESTION`, jamais une invention.

---

## 7. Phase 6 — Corriger TOUT (S1 → S2 → S3 → S4)
1. **Lots.** Regroupe les défauts par fichiers et objets SQL touchés, pour que deux lots n'écrivent jamais le même fichier ; `App.jsx` en série. Chaque lot a sa branche `audit/lot-<domaine>-<n>`, partie de `audit/integration-<date>`.
2. **Pour chaque défaut** :
   1. **banc ROUGE** qui le reproduit : Vitest pour le front et la logique, `test:db` ou PGlite pour la base, test RLS dans `audit-rls`, test d'Edge Function. Il échoue pour la bonne raison ; sortie gardée ;
   2. **correction de la cause**, dans le style du code autour (commentaires datés comme le projet le fait). Pas de contournement, pas de seuil assoupli, pas de valeur forcée à l'écran, pas de `skip` ;
   3. **banc VERT**, puis les bancs du domaine, puis `npm run lint`, `npm run build`, `npm run test:db`, `node scripts/audit-rls.mjs`. Avant chaque fusion dans `audit/integration-<date>` : **suite complète** `npm test`, verdict lu au code de sortie (`cmd > log 2>&1; echo EXIT=$?`) ;
   4. **calculs S1** : un banc qui recalcule l'exemple complet (paie, coûts par chantier, logement, matériel) ;
   5. **migrations** : nouveau fichier daté dans `supabase/migrations/`, additif, avec son retour arrière et son test PGlite. Applique-le sur **Staging** seulement (API de gestion ou CLI avec `SUPABASE_ACCESS_TOKEN`), puis `db-manifest vergleich` doit montrer zéro dérive ;
   6. **performance** : la cause (requête groupée, index, pagination, mémoïsation, chargement différé, N+1 supprimé), avec une mesure avant/après selon le protocole de la phase 5 ;
   7. **écrans inexistants** : créés seulement si une source (§6) les exige, dans le style du produit, avec un banc et le test d'abdeckung (`src/__tests__/seiten-abdeckung.test.js`) à jour.
3. **Fusion.** Tu es la coordination cette nuit : tu fusionnes chaque lot vert dans `audit/integration-<date>` selon la méthode `lauf4-train` (contrôle `devant`/`derrière`, `git merge-tree` avant de fondre ; jamais d'avance rapide qui efface). Ensuite, suite complète.
4. **Publication sur Staging**, par vagues de lots :
   - `npm run deploy:staging` depuis `audit/integration-<date>` (le garde-fou `deploy-guard` doit passer ; jamais `npm run deploy` ni `deploy:beide`, qui touchent la production) ;
   - attends le nouveau `BUILD` dans `sw.js`, puis re-teste à l'écran.
5. **Re-test à l'écran.** Un constat n'est fermé (`statut: FERME`) que si le même script Playwright prouve sur Staging que le défaut a disparu : capture « après », mesure « après ». Sinon il reste ouvert, avec la raison.
6. **Commits** : messages clairs (`fix(<domaine>): <constat AUD-…> — <cause>`), un défaut ou un groupe cohérent par commit. Pousse chaque branche avec `git push -u origin <branche>` ; en cas d'erreur réseau, réessaie 4 fois (2 s, 4 s, 8 s, 16 s).

---

## 8. Production : prête au réveil, jamais lancée la nuit
Prépare `MISE-EN-PRODUCTION.md` sur la branche de documents :
- le commit exact à publier, et la preuve que la suite complète, `test:db` et `audit-rls` sont verts sur ce commit ;
- la liste des migrations à appliquer à la base de production, dans l'ordre, avec leurs retours arrière et une sauvegarde préalable ;
- la commande (`npm run deploy` depuis ce commit, garde-fou compris) ;
- les vérifications après publication (bundle, `BUILD`, 10 gestes témoins) ;
- les risques, et les défauts encore ouverts avec leur raison.

---

## 9. Ne jamais s'arrêter avant la fin
- `AUDIT-STATE.md`, tenu à jour à chaque étape et poussé au moins toutes les 30 minutes sur `docs/business-audit-<date>`, contient :
  - phase et domaine en cours, dernier constat ;
  - lots ouverts, fusionnés et publiés ;
  - prochaine action précise ;
  - secrets manquants.
- Avant de finir un tour alors que du travail reste, **programme ton réveil** (`ScheduleWakeup` ou `send_later` : 20 à 30 min ; après une limite d'usage, à l'heure de remise à zéro annoncée). Au réveil, relis `AUDIT-STATE.md` et continue, sans recommencer.
- Agents :
  - jusqu'à 6 en parallèle pour les phases 1 à 5 (un par groupe de domaines) ;
  - un agent par lot en phase 6, en respectant la règle du projet sur les modèles des lots (clause 548 du skill `lauf4-lot`), si l'outil permet de choisir.

  Les sous-agents **ne peuvent pas écrire de fichiers `.md`** de rapport : ils rendent leurs constats en JSON dans leur réponse finale, et tu les enregistres.
- Lecture économe : par plages, avec `grep` avant de lire ; jamais un JSON ou un journal entier affiché.

---

## 10. Livrables (branche `docs/business-audit-<AAAAMMJJ>`)
```
docs/BUSINESS-AUDIT-<date>/
  RAPPORT.md               synthèse d'une page + chiffres + décisions laissées au propriétaire
  ECARTS.md                par domaine : attendu / constaté / écart / sévérité / statut
  BEFUNDE.json, .csv       tous les constats, avec leur statut final
  ECRANS.csv               profil × écran × statut (avant / après)
  DB-TABLES.md             table par table : rôle, colonnes, contraintes, index, RLS, qualité des données, corrections
  MIGRATIONS.md            dérive dépôt ↔ Staging, migrations ajoutées, appliquées sur Staging, à appliquer en production
  PERF.csv                 écran/geste × médiane × p95 × requêtes × octets × avant/après
  METIER-RAPPROCHEMENT.md  paie, coûts, logement, matériel, rentabilité : recalcul vs application
  PLAN-LOTS.md             lots, fichiers, défauts couverts, statut (fusionné, publié, vérifié)
  MISE-EN-PRODUCTION.md    §8
  DECISIONS.md             chaque décision prise seul, avec la règle du §2 appliquée
  NETTOYAGE.md             objets AUDIT- créés sur Staging
  AUDIT-STATE.md           état pour la reprise
  captures/<domaine>/<id>-avant.png | -apres.png ;  har/ ;  scripts/ (harnais rejouable, sans secret)
```

---

## 11. Terminé quand
- [ ] COMMIT_EN_LIGNE prouvé ; Staging = production au départ (ou écart noté).
- [ ] 767 fonctions classées ; chaque `INEXISTANT` / `CASSE` / `INACCESSIBLE_DROIT` a un constat.
- [ ] 20 domaines testés à l'écran pour tous les profils autorisés ; chaque écriture vérifiée (écran, rechargement, base, propagation, annulation).
- [ ] Tables, migrations, RLS et Edge Functions audités ; dérive dépôt ↔ Staging nulle après correction.
- [ ] Semaine métier complète jouée ; paie, coûts, logement et matériel rapprochés au centime ; 46 anomalies tranchées.
- [ ] Chaque écran et chaque geste mesuré avant/après ; chaque LENT ou BLOQUANT a une cause et une correction mesurée.
- [ ] **Tous les S1, S2, S3 et S4 corrigés**, ou bien laissés ouverts avec la raison exacte (source manquante, décision métier, secret absent).
- [ ] Corrections fusionnées dans `audit/integration-<date>`, publiées sur Staging, **re-testées à l'écran**.
- [ ] `MISE-EN-PRODUCTION.md` prêt ; aucun geste en production ; aucun secret dans aucun fichier.
- [ ] Le dernier message au propriétaire (français, court) : ce qui est corrigé et vérifié, ce qui reste ouvert et pourquoi, les chiffres avant/après, le lien de la branche de documents, et l'unique commande pour aller en production.
