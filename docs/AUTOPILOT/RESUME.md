PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 59 — APERÇU EN TEMPS RÉEL** (`TEST-ULTIME-COMPLET.md` l. 883, § « X. MATÉRIEL »).
  Curseur **inchangé** : le drapeau `MIGRATION-FRAICHE` impose la vérification AVANT tout test.
STATUS=✅ **TICK_CLOSED — LA MIGRATION QUI FERME LA PAIE EST PASSÉE, ET RIEN NE S'EST ÉTEINT.**
  ① **CE QUI A CHANGÉ EN PRODUCTION À `16:44:40`** : `20260813120000_app_state_lohn_rollen.sql`,
  la migration refusée à tort au tick précédent. La porte a été réparée hors campagne
  (`8e1dd1c` — ne sonder que ce qui est une **relation**). Journal : `EN ATTENTE : 1` → `OK`
  → « 1 migration(s) appliquee(s). **Aucune ligne perdue** » (photo avant 75/75 tables, 4857 lignes).
  ② **CE QU'ELLE TOUCHE** : `role_permissions` (+3 lignes `lohn.select`), 2 fonctions neuves
  (`app_state_ist_lohn`, `app_state_lesbar`), et **les 3 policies de `app_state`** — la table où
  vit tout l'état de l'app. Lecture ET écriture passent désormais par `authorize('lohn.select')`.
  ③ **VÉRIFIÉ UN PAR UN, clé → écran → valeurs citées** (STATE-DIFFS § 18.08 16:44) :
  Lohn-Monat `Summe 3 · 19:00 · 88,00 € · −6,98 € · 81,02 €` · Konditionen `NZ 25 · SZ 50 · FZ 125`
  (valeurs de champ, pas innerText) · Nachweis `Lohnkosten-Gesamt 165,00 €` · Büro 3 lignes +
  Ventilation `FIX 3000,00 € / 60,00 € / 135,00 €` · Klärung `FÜR LOHN FREIGEGEBEN · 3`.
  **Aucun écran vide.** Sans l'insertion dans `role_permissions`, les six seraient noirs : elle est
  donc prouvée **par l'écran**, sans jamais interroger la table.
  ④ **L'ÉCRITURE AUSSI** — `A→B→A′` sur la clé fermée `state:buero` : Büro-Tag `P-N257-…` créé,
  **persisté après rechargement complet** (donc dans la table), puis retiré —
  `[PATCH] app_state?key=eq.state%3Abuero&version=eq.11&select=version => [200]`. Zéro objet P-* restant.
  ⑤ **LE TÉMOIN QUI TRANCHE** : `Wochenplan Lohn ≈ 256,75 €` — un écran **qui n'est pas la paie**
  calculé sur une clé **fermée**. Une policy trop large l'aurait effondré à `0,00 €` **sans erreur**
  (repli client `[]`, silencieux par conception). Intact.
  ⑥ **INVARIANTS AU CENTIME** : `2300,00 €` · `2300,00 €` · `88,00/−6,98/81,02` · `256,75 €` ·
  `2/3 bestätigt · 22:30 h` · `30:00 h geplant` · `KAPAZITÄT 1/14` · `OPTIMIERUNG (7)` — inchangés.
  ⑦ **0 erreur console · 880 requêtes `/rest/v1/` toutes `200`** (0 sur `/storage/`) ; 1 refresh
  de jeton `200` pendant la vérification, lectures suivantes toujours `200`.
LAST_CLOSED=vérification post-`APPLIQUE` du 18.08 16:44 (drapeau `MIGRATION-FRAICHE` levé ce tick).
NEXT_DEFECT=n257 (nextN = 257) — **aucun défaut produit trouvé ce tick.**
LAST_COMMIT=`(ce tick)` — voir git log · LAST_BUILD=**index-DUeums3w.js** (aucun déploiement ce tick)
AUTH_STATE=**AUTHENTIFIÉ** — onglet partagé retrouvé, aucun bootstrap. Jeton `role: authenticated`,
  `user_role: administrator`, `user_roles` **absent** (jeton d'avant les `droles`) : c'est
  `jwt_rolle()` qui porte le droit. 2 coupures MCP isolées, jamais 3 de suite → pas de BROWSER-WEDGED.
  ⚠ **ARBRE SALE, PAS LA CAMPAGNE** : `package.json`, `package-lock.json`, `capacitor.config.json`
  = travail iOS/mobile de Wilfrid. **Non touchés, non commités** — ne jamais les inclure.
OPEN_RESERVES=**⚠ EN TÊTE — `P0` : la FERMETURE n'est prouvée qu'AU BANC.** Que l'autorisé lise
  encore est mesuré à l'écran ; que `materialwirtschaft`/`kraftstoff`/`fuhrpark`/`mitarbeiter` **ne
  lisent plus** `state:lohn` ne l'est pas : la session porte `administrator`, `🔀 Profil wechseln` ne
  change que le profil **affiché** (le jeton ne bouge pas), et les comptes Zugänge sont désactivés.
  Sortie : un compte non-Lohn réactivé par Wilfrid. · `RESERVE(donnée)` `state:lohnabschluss` /
  `state:bueroabschluss` : aucune clôture n'existe (août rouvert, `‹` disabled) → lecture non
  discriminable à l'écran ; sortie = première clôture jouée. · `RESERVE(compte)` écriture d'un rôle.
  · **Anciennes** : TEST 8 · 10 · 11 · 12 · 15 · 16 · 23 · 24 · 46 · n°240 · n°242 · TEST 56 porte ③
  · n°245 · TEST 57 (a)(b) · TEST 58 (a)(b) · n°247 (a)(b)(c) · n°249 · n°250 · `datencenterBadge`
  · `heuteMonat` · limite mensuelle Kraftstoff · refus de `schichtTor` · `unterkunftImpakt`
  multi-jours · colonne 🏠 de l'Einsatztabelle.
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**aucun `OPEN`** — l'ancienne `P0` (migration refusée) est **CLOSE** ; les 3 réserves
  ci-dessus sont `RESERVE` à dessein : injouables par un worker, les laisser `OPEN` bouclerait.
STALE_PASSES=aucun. Aucun code applicatif modifié ; la base a changé sous les preuves, et c'est
  exactement ce qui vient d'être re-mesuré à l'écran.
FLAKY_BLOCKERS=aucun.
NEXT_ACTION=**TEST 59 — Aperçu en temps réel** (`TEST-ULTIME-COMPLET.md` l. 883) : par article,
  par chantier, par Mitarbeiter — et `disponible`/`dehors`/`défectueux` exacts.
