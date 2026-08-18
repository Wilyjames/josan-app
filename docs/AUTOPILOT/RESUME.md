PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 59 — APERÇU EN TEMPS RÉEL** (`TEST-ULTIME-COMPLET.md` l. 883, § « X. MATÉRIEL »).
  Le curseur **n'a pas avancé** : ce tick était une vérification de production, pas un TEST.
STATUS=✅ **TICK_CLOSED — 4 MIGRATIONS ONT TOUCHÉ LA PRODUCTION ; VÉRIFIÉES UNE PAR UNE, L'APP EST SAINE.**
  ① **LE STATUT MENTAIT PAR OMISSION.** Le superviseur a conclu `ECHEC_MIGRATION`
  (exit 7) à `16:23:59` — donc **aucun drapeau `MIGRATION-FRAICHE`**, donc personne
  n'aurait vérifié. Or le journal (`MIGRATIONS.log` l. 47-60) montre **4 migrations
  ÉCRITES EN PRODUCTION** à `16:23:55-57` avant l'échec de la 5ème, dont **deux sur
  les droits de `app_state`** — la table où vit tout l'état de l'app. Vérifier fut
  donc le tick : s'arrêter au statut, c'était refaire juillet.
  ② **PHOTO D'AVANT GRATUITE** : l'onglet partagé portait encore le rendu du worker
  précédent (`16:23:12`), **43 s avant** la 1ère migration. État pré-migration réel.
  ③ **VÉRIFIÉ UN PAR UN (migration → table → écran, valeurs citées)** — voir
  STATE-DIFFS § MIGRATIONS DU 18.08 : `version` **adoptée sur 185/185 lectures**
  (0 repli) · RLS passante **pour la bonne raison** (JWT `role: authenticated`) ·
  `Mein Konto ▸ TEAM & ROLLEN` **sans « Unbekannte Rolle »**, les 3 nouveaux profils
  rendus (🏠 Unterkunft · 🚗 Fahrgemeinschaft · 📐 Projektmanager).
  ④ **LA PREUVE D'ÉCRITURE — une requête tranche les deux migrations `app_state`** :
  `[PATCH] app_state?key=eq.state%3Aunterkunft_regeln&version=eq.8&select=version => [200]`.
  L'écran seul ne prouvait rien (`sSet` met à jour le miroir **même hors ligne**).
  **A→B→A′ constaté APRÈS RECHARGEMENT** (donc relu de la table) : `60`→KPI **1** ·
  `27`→KPI **0**, ligne disparue · `60` rendu→KPI **1**, ligne revenue. Le n°256 a
  survécu aux 4 migrations.
  ⑤ **INVARIANTS AU CENTIME** : `MIETE 2300,00 €` · `LEERSTAND 2300,00 €` ·
  `Lohn ≈ 256,75 €` · Lohn-Monat août `Summe 88,00 €` (3 Einsätze, `19:00` netto) ·
  `2/3 bestätigt · 22:30 h` · `KAPAZITÄT 1/14` · `OPTIMIERUNG (7)` — tous inchangés.
  ⑥ **0 erreur console · 187 requêtes `/rest/v1/`, toutes `200`** (0 sur `/storage/`).
NEXT_DEFECT=n257 (nextN = 257) — **aucun défaut produit trouvé ce tick.**
LAST_COMMIT=`(ce tick)` — voir git log
LAST_BUILD=**index-DUeums3w.js** (inchangé, aucun déploiement ce tick)
AUTH_STATE=**AUTHENTIFIÉ** — onglet retrouvé, aucun bootstrap. JWT `role/aud =
  authenticated`, non expiré. 2 timeouts isolés (`screenshot`, `click`), **jamais 3
  de suite**, appels réussis entre les deux → pas de drapeau BROWSER-WEDGED.
  ⚠ **ARBRE DE TRAVAIL SALE, ET CE N'EST PAS LA CAMPAGNE** : `package.json`,
  `package-lock.json` (+8 dépendances `@capacitor/*`) et `capacitor.config.json`
  (non suivi, `appId de.josancockpit.app`) = **travail iOS/mobile de Wilfrid**.
  **Non touchés, non commités** ; ce tick n'a commité que des chemins nommés
  explicitement. Ne jamais les inclure dans un commit de campagne.
OPEN_RESERVES=**⚠ EN TÊTE — `P0` LA PAIE RESTE LISIBLE PAR TOUTE SESSION CONNECTÉE.**
  La migration `20260813120000_app_state_lohn_rollen.sql` a été **refusée à tort** :
  son SQL est sain (rejeu mémoire vert), mais la vérification des droits de
  `migration-supabase.ps1` interroge les identifiants **comme des tables** —
  `select count(*) from public."app_state_ist_lohn"` — alors que c'est une
  **FONCTION** → `42P01` → Postgres annule un fichier correct. Forme **(i) une porte
  de trop**, dans l'outil. **La porte appartient au superviseur : constaté, documenté,
  aucun contournement, aucune autre route vers la base.** À trancher par Wilfrid.
  · **`RESERVE(compte)`** écriture d'un rôle (`✎ Rollen`→`Speichern`) non rejouée :
  mute un compte Disposition réel + Verlauf irréversible, comptes Zugänge désactivés.
  · **Anciennes** : TEST 8 · 10 · 11 · 12 · 15 · 16 · 23 · 24 · 46 · n°240 · n°242 ·
  TEST 56 porte ③ · n°245 · TEST 57 (a)(b) · TEST 58 (a)(b) · n°247 (a)(b)(c) · n°249
  · n°250 · `datencenterBadge` · `heuteMonat` · limite mensuelle Kraftstoff · refus de
  `schichtTor` · `unterkunftImpakt` multi-jours · colonne 🏠 de l'Einsatztabelle.
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**aucun `OPEN`** — les 2 lignes ajoutées ce tick sont en `RESERVE` **à
  dessein** : injouables par un worker (porte du superviseur ; compte inexistant). Les
  laisser `OPEN` mettrait chaque tick en mode RETEST sans issue — la boucle de v5.4.
STALE_PASSES=aucun. Aucun code applicatif modifié ce tick ; la base a changé sous les
  preuves, et c'est précisément ce qui vient d'être re-mesuré à l'écran.
FLAKY_BLOCKERS=aucun.
NEXT_ACTION=**TEST 59 — Aperçu en temps réel** (`TEST-ULTIME-COMPLET.md` l. 883) :
  par article, par chantier, par Mitarbeiter — et `disponible`/`dehors`/`défectueux` exacts.
