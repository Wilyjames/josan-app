# BESOIN — NACH de vertretung-pglite sur la tête (compte 2, lot I139 NACH-TETE, 19.12.2026)

**Constat** : sur la tête `reprise/pose-1218-n-essai` **940486de62**, sans aucun patch, `src/modules/tagesbericht/__tests__/vertretung-pglite.test.js`
tombe tout entier (24 « skipped », `expected […(527)] to deeply equal […(526)]`).
Comparaison de TOUTES les migrations de `supabase/migrations/*` après D1 (`20261125200000_tagesbericht_vertretung.sql`, ordre de `migrationsListe()`) à la liste `NACH` :
- **manquante (1)** : `20261219540000_zwilling_fakt_fuer_mich.sql` (b0cd132dd0, V2-MZ A53-2) ;
- **en trop** : aucune ; **doublons** : aucun ; liste déjà triée. Pas de liste `SANS_AUCH` dans ce banc.

| # | Patch | Base | Preuve (UTC / Berlin) |
|---|---|---|---|
| 01 | `01-nach-540000-tete.patch` — `NACH` : + `20261219540000_zwilling_fakt_fuer_mich.sql` après `…503600_v2_chat_ereignis.sql` (union triée, 1 ligne) | tête 940486de62 nue | `vertretung-pglite` rouge (24 skipped) → **24/24** et 24/24 ; banc c2 `nach-vollstaendig` 2/4 → **4/4** et 4/4 |
| 01b | `01b-nach-540000-apres-chaine.patch` — la même ligne, après `…506301_v2_erinnerung_version_server.sql` | tête + chaîne **I101 `rouges-n2-neufs/02` (506300) → `audit-final-reste/04` (506301) → `04a`** | chaîne appliquée : banc c2 2/4 (nomme 540000) → **4/4** ; `vertretung-pglite` **24/24** ; `erinnerung-version-506301` 11/11 — UTC et Berlin |

**Appliquer** : UN des deux. Tête seule : `git apply 01-nach-540000-tete.patch`. Avec la chaîne : I101-02, puis `audit-final-reste/04-l3-version-server.patch`, puis `04a-nach-apres-i101-02.patch`, puis `01b-nach-540000-apres-chaine.patch`.
(01 puis la chaîne ne s'applique pas : I101-02 et 04a touchent la même ligne de fin de liste ; dans ce cas, prendre 01b.)

**Banc c2** (branche `reprise/c2-seul-nach-vollstaendig-1219`, 1 commit sur la tête) : `src/__tests__/c2-nach-vollstaendig-1219/nach-vollstaendig.test.js`.
Il lit la liste `NACH` dans le texte du banc et la compare à `migrationsListe()` après D1, sans PGlite et en 1 s. Il nomme la migration manquante ou en trop, signale un doublon et vérifie l'ordre.
Rouge sur la tête nue (2/4, nomme 540000), vert avec 01 (4/4), UTC et Berlin.
Lecture seule. Le fichier de vertretung n'est pas à moi : le patch reste un texte, à appliquer par le propriétaire du fichier.
