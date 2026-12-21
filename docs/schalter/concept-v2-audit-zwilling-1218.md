# concept:v2_audit_zwilling_1218 — V2 · écarts corrigés par l'audit §09/§10 (plan 1217, fenêtre P)

**Clé** : `read_from["concept:v2_audit_zwilling_1218"] = "an"` — AUS par défaut (absente). Lue seulement côté écran par
`src/modules/v2/ansicht/zwilling/schalter.js` (`v2AuditZwillingAn`). Aucune migration, aucune lecture serveur de plus.

**Profil** : wer die V2-Einstiege „Szenarien“ und „Büro“ sieht — keine neue Sichtbarkeit (`src/modules/v2/ansicht/zwilling/schalter.js`).

**Audit** : `docs/plan-1217/audit/AUDIT-09-10.md`.

**Empfehlung: an (Entscheidung Chef 21.12, n°159).** Le Chef dit n'avoir jamais refusé cette clé ; elle est AN en prod depuis le 21.12.

**Rückweg** : clé absente ou ≠ "an" → l'entrée Szenarien et Büro rendent exactement la même chose qu'avant (banc à l'octet,
`zwilling-audit-1218.test.jsx`).

## Ce que fait la clé
- **9.3 · Drei Pläne nebeneinander** : une question de plus dans l'entrée Szenarien, juste après la crise. P0, P1 et P2 côte à côte
  (équipes, véhicules, Std. possibles, coût, écart à P0, ce qui reste à confirmer), sur les moteurs V2 (`krise/uebung.js`
  `plaeneRechnen`), prix de l'exemple marqués « Testdaten ». La lecture de direction : l'écart P1/P2, les 320 € de P0 non imputés
  une deuxième fois à C, aucune conclusion sur la marge ; deux plans identiques ne sont pas présentés comme deux alternatives.
- **10.7 · Büro** : « Gelesen um hh:mm » (heure de Berlin) et « Erneut lesen » ; quand la lecture échoue, « nicht gelesen » garde
  sa raison et offre « Erneut lesen ». Toujours la même et seule lecture `zwilling_buero_offen_lesen`.

**Paie** : rien. Rien n'est écrit, réservé ni envoyé.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: an** — allumage-pose-n 11.6 (nach 11.3, 11.4, 11.1); wirkt nur in Szenarien/Büro, die selbst AUS bleiben, bis der Chef sie freigibt.
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
