# concept:v2_verlagert_echt_1222 — Ergebniskontrolle: der Monat danach, verbessert oder nur verlagert? (concept §1.3, C2-KONZEPT-RESTE P7)

**Clé** : `read_from["concept:v2_verlagert_echt_1222"] = "an"` — AUS par défaut. Demande `concept:v2_ergebnis_1218` et `concept:v2_ergebnis_echt_1219` (AN en prod) : sans dossiers lus, aucun jugement.

**Profil** : Geschäftsführung und wer die Ergebniskontrolle in der Zwilling-Steuerung sieht (Karte ganz unten).

**Rückweg** : clé ≠ "an" → écran identique à hier, rien n'est lu. Rien ne reste en base : la carte n'écrit rien.

**Empfehlung: an**

## Was die Karte zeigt
Le jugement existait depuis le 20.12 (`concept:v2_verlagert_1220`, AN en prod) mais aucun écran ne l'appelait.
- Deux périodes de quatre semaines complètes ; la seconde finit dimanche dernier.
- Problème : Schicht « Problem » ou Ausfall, ou place restée sans personne. Storniert ne compte pas.
- Baustellen traitées : celles visées par une décision exécutée pendant la première période.
- « Verbessert », « Nur verlagert » (ce qui baisse ici remonte ailleurs) ou « Nicht verbessert », en nombres et en Std.
- Semaine manquante, dossiers non lus, aucune décision exécutée : « Nicht gemessen », avec la raison. Jamais une preuve d'effet.

- **Standardwerte** : 4 Wochen gegen 4 Wochen.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.** Kein Betrag, kein Name einer Person.

Bancs : `src/modules/v2/ansicht/ergebnis/__tests__/verlagert-echt-1222.test.jsx`.
