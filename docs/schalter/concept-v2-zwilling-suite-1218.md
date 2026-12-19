# concept:v2_zwilling_suite_1218 — V2 · Lot D suite : scénarios et Steuerung sur les 4 modes (concept 8.1–8.2, 9.4, 9.6, 10.3, 10.5 ; E1-380, E1-404 ; plan 1217, fenêtre P)

**Clé** : `read_from["concept:v2_zwilling_suite_1218"] = "an"` — AUS par défaut (absente).
Lue par `src/modules/v2/ansicht/zwilling/schalter.js` (`v2ZwillingSuiteAn`) ; agit SEULEMENT à l'intérieur des écrans D-2
(`concept:v2_ecran_steuerung_1218`, `concept:v2_ecran_szenarien_1218`, `concept:v2_ecran_modi_1218`) : sans eux, rien.

**Profil** : celui des hôtes (Zwilling-Steuerung ; Digitaler Zwilling).

**Empfehlung: aus (Entscheidung Chef).** La clé reste absente ; la fiche reste pour le jour où le Chef la rallume.

**Rückweg** : clé absente ou ≠ "an" → les écrans D-2 rendent exactement la même chose (banc : rendu identique à l'octet).

## Ce que fait la clé
- Entrée unique « Was willst du wissen? » : deux questions de plus, juste après la Krise —
  « Was wäre, wenn noch etwas ausfällt? » (Belastungsprobe, `krise/KriseBelastung.jsx`) et « Um 16:40 hat sich die Lage
  geändert » (`krise/Krise1640.jsx`). Ces deux écrans sont ceux de V2-TERRAIN, montés tels quels, sous leur propre clé
  `concept:v2_krise_voll_1218` ; si elle est éteinte, l'entrée le dit.
- « Ziel suchen » calculé : le jumeau inversé (`ziel/varianten.js zielSuche`) sur l'exercice du ch. 09 (mêmes codes que
  `kriseWelt.js`, prix « Testdaten » de `krise/uebung.js`). Choix à l'écran : leviers (Verstärkung, Mietwagen, Bett) et plafond
  (keine / 400 / 470 / 600 €). Référence 320 €, Sparsam 465 € (+145 €), Robust 545 € ; le dépassement du plafond est dit.
- Ergebniskontrolle (Steuerung) : le bouton ouvre l'écran V2 `V2ErgebnisTor` (ancre `v2.ergebnis`), seulement si
  `concept:v2_ergebnis_1218` est aussi allumée ; sinon « noch nicht verfügbar ».
- Restent « Eingabe noch nicht angeschlossen » : Büro (il faut les étapes ouvertes et les titulaires lus) et Strategie 30/90
  (il faut le plan de quatre semaines réel) — rien n'est inventé.

Tout sur copie (bandeau « Simulation · keine Änderungen am Einsatzplan ») : rien n'est écrit, réservé ni envoyé. Paie : rien lu.
Aucune migration.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: an** — Liste ALLUMER Nr. 13 (nach 12); ohne die D-2-Bildschirme (Steuerung, Szenarien, Modi — AUS) wirkt sie nicht.
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
