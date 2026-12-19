# fix:v2_dossier_garde_1219 — V2 · Ausführung der Entscheidungen: nur das Büro ruft den Server (A44-E)

**Clé** : `read_from["fix:v2_dossier_garde_1219"] = "an"` — AUS par défaut (absente), client seulement. Il faut AUSSI
`concept:v2_dossier_1218`. **Empfehlung: an** — le serveur refuse déjà ces appels (`zwilling_regler_garde`, 42501) ; la clé
évite seulement l'appel inutile. Lue par `src/modules/v2/dossier/speicher.js` (`dossierGardeAn`).

**Profil** : Büro mit Zwilling-Regler (unverändert) — ein Mitarbeiter-Konto oder ein Konto ohne Büro-Profil ruft nichts mehr auf.

**Rückweg** : clé absente ou ≠ "an" → l'écran du Lot E (`V2Ausfuehrung.jsx`) ne passe pas `buero` : les appels
`dossierLesen`, `messungenLesen`, `messungErfassen` sont ceux d'avant, octet pour octet. Aucune ligne ajoutée à
`V2Ausfuehrung.jsx` (147 lignes) : l'import et la petite fonction `gardeBuero` complètent la ligne d'import existante, chaque
appel reçoit `buero: gardeBuero(karte)`. Aucune migration.

## Ce que fait la clé
- AN : chaque appel serveur de l'écran passe `buero = zwillingBuero` (`zwillingRegler/freigabe1216.js`, le miroir client de
  `zwilling_regler_garde`) ; seul `true` appelle. Mitarbeiter, profil absent ou inconnu → `speicher.js` rend
  `{ grund: "kein_recht" }` sans aucun appel ; l'écran dit « Entscheidungen nicht gelesen ».
- L'écran A2 (`concept:v2_entscheidung_anlegen_1219`) passe la garde toujours (A44), sans cette clé.

## Valeurs par défaut posées
- Aucune.

## Ce que la clé ne fait PAS
- Aucun droit n'est redéfini ; aucune écriture. **Lohn/Projekte : manuell, auf Wunsch des Chefs.**

## Bancs (UTC et Europe/Berlin)
- `src/modules/v2/ansicht/entscheidung/__tests__/entscheidung-garde-a44.test.jsx` ④ : clé AUS → les appels d'avant (mêmes
  arguments) ; AN + Mitarbeiter → aucun appel ; AN + Büro → l'appel.
- `src/modules/v2/ansicht/ausfuehrung/__tests__/ausfuehrung-e.test.jsx` (inchangé, vert).
