# fix:v2_dossier_zwei_tabs_1218 — V2 · Dossier R6 : deux onglets, un seul choix (audit compte 2 F48 (3), 19.12)

**Clé** : `read_from["fix:v2_dossier_zwei_tabs_1218"] = "an"` — AUS par défaut (absente). **Empfehlung: an** (correctif d'ordre en double).
Exige aussi `concept:v2_dossier_1218`. Lue par `src/modules/v2/dossier/speicher.js` (`zweiTabsAn`) et par la migration
`20261218590000_v2_dossier_zwei_tabs` (`v2_dossier_zwei_tabs_an()`). Inverse : `supabase/rollback/20261218590000_v2_dossier_zwei_tabs_inverse.sql`.

**Profil** : wie das Dossier (concept:v2_dossier_1218) — wer entscheiden darf, sieht im zweiten Tab « Inzwischen geändert — bitte neu laden. » statt eines zweiten Auftrags.

**Écart corrigé** : deux onglets ouverts sur le même dossier choisissaient deux options différentes ; chacun créait d'abord son
ordre dans la Vernetzung (speicher.js, ordre avant le choix serveur), puis le serveur refusait le second choix : un ordre
« wartet_ja » vivant restait pour une option non retenue.

**AN** : avant tout ordre, `zwilling_entscheidung_reservieren` relit le dossier « for update » : déjà décidé pour une autre
option, ou autre option réservée depuis moins de 10 min → 40001, aucun ordre créé, message « Inzwischen geändert — bitte neu
laden. ». `zwilling_entscheidung_entscheiden` exige la réservation de cette option (< 10 min). Si le serveur refuse malgré tout
après l'ordre, speicher.js retire l'ordre par le Nein de la Vernetzung (`zwilling_auftrag_nein`, motif « Entscheidung inzwischen
geändert »). Hors ligne : rien créé.

**Valeurs par défaut posées** : réservation 10 min (aucune autre). Lohn/Projekte : manuell, auf Wunsch des Chefs.

**Rückweg** : clé absente ou ≠ "an" → aucun appel de réservation, `entscheiden` serveur sans la clause, résultat identique à l'octet.

**Banc** : `src/__tests__/zwei-tabs-c1/dossier-r6-zwei-tabs-pglite.test.js`, `src/modules/v2/dossier/__tests__/zwei-tabs-1218.test.js`.
