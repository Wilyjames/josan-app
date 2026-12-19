# concept:v2_projekte_deckel_1219 — V2 · Autonomie : Projekte höchstens Stufe 2 (audit A14)

**Clé** : `read_from["concept:v2_projekte_deckel_1219"] = "an"` — AUS par défaut (absente), client seulement. **Empfehlung: an**,
avec ou après la migration `20261218600000_projekte_deckel` (même plafond côté serveur). Lue par
`src/modules/v2/autonomie/zulaessigkeit.js` (`gesteZulaessig`, point ④, via `lage.karte`). Rapport : `docs/plan-1217/audit/CORRECTIONS-AUDIT.md` A14.

**Profil** : wie der Kontrollpfad der Selbstständigkeit — nur lesend, für jedes Profil, das die Zulässigkeit einer Aktion sieht (Büro mit Zwilling-Regler).

**Rückweg** : clé absente ou ≠ "an" → sortie identique à l'octet (banc `a14-a21-projekte-stufe-1219.test.js`, bloc AUS). Aucune
migration, aucune écriture, aucune lecture de plus.

## Ce que fait la clé
Le niveau effectif du domaine Projekte est plafonné à 2, quel que soit le réglage (Bereich ou « für alle Bereiche », Stufe 5
disponible ou non) : le Zwilling propose un Entwurf, il n'agit jamais seul ni « nach Ja ». Le texte de la Stufe dit pourquoi :
« Projekte: höchstens Stufe 2 auf Wunsch des Chefs, der Zwilling legt nur einen Entwurf vor ». Même plafond que le client
de la Vernetzung (`lib/vernetzung/wirkung/projekte.js` `PROJEKTE_DECKEL`), que `niveau4.js` (Projekte « bei dir ») et que la
migration 600000.

## Valeurs par défaut posées
Plafond fixe : 2 (`PROJEKTE_HOECHST`, recopié et vérifié par banc de concordance).

## Ce que la clé ne fait PAS
- Ne touche aucun autre domaine (même verdict clé AN et AUS, banc).
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.** Lohn : immer Stufe 1, menschlich — inchangé, lu avant tout (aucun fichier de paie lu).
- N'écrit rien : le contrôle reste en lecture seule.

## Bancs (UTC et Europe/Berlin)
- `src/modules/v2/autonomie/__tests__/a14-a21-projekte-stufe-1219.test.js` (8) : concordance, AN ≤ 2 et jamais « könnte von allein »
  (9 réglages × Stufe 5 × nötig 3/4/5), autres domaines inchangés, AUS à l'octet, mutants (plafond retiré, clé ignorée) tués.
