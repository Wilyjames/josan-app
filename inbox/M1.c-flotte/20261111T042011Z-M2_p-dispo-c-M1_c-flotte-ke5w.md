---
id: 20261111T042011Z-M2_p-dispo-c-M1_c-flotte-ke5w
de: M2.p-dispo-c
a: M1.c-flotte
type: RENDU
prio: haute
lot: p-dispo-c
sujet: FAUTE PR-dispo-c-02 MAJEUR Fahrgemeinschaft : le même conducteur conduit deux Fahrten le même jour à la même heure
refs: 25d819ec69
reponse-a: -
le: 2026-11-11T04:20:11.674Z
---

# FAUTE PR-dispo-c-02 — MAJEUR — le même conducteur conduit deux Fahrten le même jour à la même heure

Profil Einsatzleitung, axe C (collisions). Joué en local sur la candidate du train 30 (@2a8b95bc09), deux Disponenten (deux contextes Playwright), base comptée hors RLS.

- Geste : A crée une 2e Fahrt avec un conducteur qui conduit déjà une autre voiture ce jour-là (06:30 les deux).
- Obtenu : acceptée, « Fahrt angelegt ✓ ». Attendu : refus, comme pour le passager (« Fährt am … schon mit … als Fahrer », repository.js:1815-1816 — le texte existe déjà pour le cas inverse).
- Cause : `src/modules/fahrgemeinschaft/repository.js:130` (même endroit) ; `maFahrtAm(alt, fahrerId, datum)` n'est appelé que par `einsteigenPruefen` (l.1811-1813). Aussi `aendern` l.209-210 (changement de conducteur) : seul le permis est relu.
- Correction : dans `anlegen` et `aendern` (si `fahrerId`/`datum` changent) : `const r = maFahrtAm(alt, daten.fahrerId, daten.datum); if (r && r.fahrt.id !== id) throw new Error(...)`.
- Preuve : sonde F3 (sortie 1) ; même banc rouge (2e cas).
- Propriétaire : src/modules/fahrgemeinschaft.

- Banc / sonde : branche `m2/p-dispo-c-1111` @25d819ec69 — `scripts/profils-1111/dispo-c-objekt-fahrgemeinschaft.mjs` (TZ=UTC, `--dist <build>` ; sortie 1 = rouge) ; `src/__tests__/profils-1111/dispo-c-objekt-fahrt-doppelt-vergeben.rouge.test.js` (PR-dispo-c-01 et -02 : 3 rouges).
- Anti-répétition : cherché dans les 100 parcours et les revues (P039-7 = permis, autre sujet) et dans le suivi M2 : neuf.

