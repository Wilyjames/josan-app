# fix:josan_planbar_frage_1224 — Josan: „Warum ist … nicht planbar?“ ist eine Frage

**Clé** : `read_from["fix:josan_planbar_frage_1224"] = "an"` — **livrée AUS** (absente). `josan:zwilling_eins_1223` allumée vaut aussi.
**Profil** : tout le bureau. Aucun droit changé, aucune paie, aucun montant, aucune lecture nouvelle, aucune migration.
**Empfehlung: an.**

## Pourquoi (C4-ABNAHME-3, 24.12.2026)
1. « Warum ist (Person) nicht planbar? » était pris pour un ordre : Josan préparait « Im Plan schreiben » (rien ne s'écrit sans Ja), et la question restait sans réponse.
2. « Wer ist nicht planbar? » listait tous les papiers expirés et disait « deshalb nicht planbar ». Pour une personne bloquée par une pièce médicale, la cause affichée était un autre papier, qui ne bloque pas.

## Ce que fait la clé AN
- Une phrase qui commence par Warum, Wer, Wann, Wie viele (et les mêmes mots dans les cinq autres langues) ne prépare jamais un ordre. « Kannst du … einplanen? » reste un ordre.
- La réponse vient de la règle du radar « Wer ist nicht planbar » : seulement ce qui bloque, par personne et par fonction.
- Pièce médicale : son nom pour qui a `dokumente.medizinisch.select` ; pour les autres « Pflichtnachweis », sans date.
- Le profil sans la page « Dokumente » lit, comme hier, que ce n'est pas à lui.

**Rückweg** : « aus » ou absente → l'écran d'hier.
**Banc** : `src/lib/assistent/wissen/__tests__/planbar-1224.test.js`.
