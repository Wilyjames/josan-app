# fix:datum_anzeige_1219 — V2 · Überwachung : Daten TT.MM.JJJJ (I165, compte 2 → patch C1)

**Clé** : `read_from["fix:datum_anzeige_1219"] = "an"` — AUS par défaut, client seulement. Nom fixé par la COORD (06:37Z, I158 →
I146c). Ce patch la lit dans `src/modules/v2/ansicht/ueberwachung/schalter.js` (`datumAnzeigeAn`). **Empfehlung: an**.

**Profil** : Geschäftsführung — sie sieht in der Überwachung „Fr 18.12.2026, 10:00“ statt „Fr 18.12., 10:00“ (der Server zeigt die Überwachung nur der Geschäftsführung).

**Rückweg** : clé absente ou ≠ "an" → `zeitText(iso)` et `ueberwachungBild(stand)` rendent exactement le texte d'hier
(« Fr 18.12., 10:00 ») : l'App est identique à l'octet. Aucune donnée, aucune migration.

## Ce que fait la clé
`ueberwachung/modell.js zeitText` reçoit `jahr` (défaut false) ; `ueberwachungBild(stand, { jahr })` le passe aux trois dates
(Stand, dernière publication d'un navigateur, dernier passage d'un job) ; `V2Ueberwachung.jsx` lit la clé.
L'Ausführung (même défaut « 18.12. 09:05 » en prod) est déjà corrigée sur la tête d'essai par RACCORD I158c (`ea2ea6ad5d`,
clé `fix:ausfuehrung_anzeige_1219`) : ce patch ne la touche pas.

Lohn/Projekte : manuell, auf Wunsch des Chefs — aucune date de paie ni de projet.

## Valeurs par défaut
Aucune valeur à régler : un interrupteur.

## Preuve
`src/__tests__/c2-prod-r0-1219/prod-r0-1219.test.js` : sans le patch, « date sans année : 18.12. » sur Überwachung (état echt,
4 profils, 390/1280) ; patch + clé AN : 0 écart, UTC et Europe/Berlin.
