# `fix:v2_signal_was_text_1219` — « was » d'un signal V2 en allemand (fenêtre P, 19.12.2026, audit A18)

**Clé** : `public.app_config`, ligne `key = 'read_from'`, entrée `"fix:v2_signal_was_text_1219"`. Seule la valeur `"an"` allume ; absente, illisible ou autre = AUS.
Côté CLIENT seulement : aucune fonction serveur, aucune migration, aucune écriture.
**Rückweg** : clé AUS → le champ `was` est celui d'hier, à l'octet.

**Profil** : Büro-Profile, die V2-Signale erhalten: „was“ zeigt deutsche Titel statt interner Kennungen. Rechte unverändert.

**Pourquoi** (DOSSIER 12-27) : la notification doit dire ce qui a changé. Le champ `was` d'un signal (`propagation/benachrichtigung.js` l.69) joignait les ids internes des événements (« panne, auftrag_geaendert »).

**Ce que fait la clé** (`src/modules/v2/propagation/audit1219.js#wasText`, pur) :
- `was` = les titres allemands du catalogue §12.1 (`EREIGNISSE.titel` : « Panne », « Auftrag geändert » …), dans l'ordre, sans doublon ;
- un événement sans titre : « Weitere Meldung » ;
- un dossier de santé garde « Schicht ohne Besetzung », sans motif, comme hier.

**Lignes complétées, aucune ajoutée** : `benachrichtigung.js` l.28 (import), l.69.
**Banc** : `src/modules/v2/propagation/__tests__/audit-1219.test.js` ③ (UTC et Europe/Berlin).

## Valeurs par défaut
Aucune valeur à régler : les titres viennent du catalogue §12.1 (`EREIGNISSE.titel`, `propagation/ereignisse.js`) ; le mot de repli « Weitere Meldung » est fixe (`audit1219.js#wasText`).

**Empfehlung: an** — texte seul, aucun droit ni écriture : la notification dit ce qui a changé en allemand au lieu d'identifiants internes (concept §12.3, audit A18). Complété le 19.12.2026 par K-FICHES (compte 3, contrôle B-21).
