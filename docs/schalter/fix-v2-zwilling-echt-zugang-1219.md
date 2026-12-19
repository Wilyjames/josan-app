# fix:v2_zwilling_echt_zugang_1219 — V2 · Szenarien mit echten Daten: Büro und Strategie erreichbar (I167b, C2-ZWILLING-ECHT-ZUGANG)

**Clé** : `read_from["fix:v2_zwilling_echt_zugang_1219"] = "an"`. AUS par défaut (absente), côté client seulement.
Lue par `src/modules/v2/ansicht/zwilling/echtZugang.jsx` (`echtZugangAn`, `echtZugangOffen`).
Elle n'agit que si quatre conditions sont réunies :
- `concept:v2_zwilling_echt_1218` AN ;
- `concept:v2_echte_daten_1217` AN ;
- un compte du bureau (`bueroKonto`) ;
- le branchement dans `V2Zwilling.jsx` (code du compte 1) est posé : patch `docs/plan-1217/compte2/besoins/I167b/zwilling-echt-zugang/`.

**Empfehlung: an**, en même temps que `concept:v2_zwilling_echt_1218`. Sans elle, Büro et Strategie réels sont inatteignables (constat I167b, banc allumage-21 ④).

**Profil** : Geschäftsführung, Büro, Disposition, Einsatzleitung — jedes Konto mit einem Büro-Profil. Mitarbeiter
(oder ein Konto ohne Profil) sieht das Bild von gestern („Szenarien · nicht gelesen“) und sonst nichts.

**Rückweg** : clé absente ou ≠ "an" → `echtZugangDazu(el)` rend `el` lui-même (même objet). L'App est identique à l'octet (banc `src/__tests__/c2-seul-zwilling-echt-zugang-1219`, ①). Rien n'est écrit en base, aucune migration.

## Ce que fait la clé (avec echte_daten AN)
- Sous « Szenarien · nicht gelesen · mit echten Daten noch nicht verfügbar » (gardé tel quel), une carte « Szenarien · echte Daten » propose deux questions :
  - **Wer fehlt im Büro?** (`BueroEcht`) : lecture serveur `zwilling_buero_offen_lesen`, avec la garde bureau ; « nicht gelesen » si elle échoue ;
  - **Einstellen oder schulen: was bringt es?** (`StrategieEcht`) : calcul sur le plan chargé (`appStand`) ; « nicht gelesen » si rien n'est lu.
- La partie Übung de Szenarien (Krise 16:40, Pläne, Belastung…) reste fermée : jamais la Kopie.

Lohn/Projekte : manuell, auf Wunsch des Chefs. La clé ne lit ni paie ni projet. Les montants de la Strategie suivent la règle existante (`betragVerborgen` : « Betrag nicht freigegeben » hors profil Geld).

## Valeurs par défaut
Aucune valeur à régler : un seul interrupteur.

## Preuve
`src/__tests__/c2-seul-zwilling-echt-zugang-1219/echt-zugang.test.jsx` : 15/15 en UTC et en Europe/Berlin, patch posé comme non posé.
`src/__tests__/c2-seul-allumage-21-1219/allumage-21.test.jsx` : 132/132 dans les deux états.
