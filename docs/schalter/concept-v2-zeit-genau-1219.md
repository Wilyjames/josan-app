# concept:v2_zeit_genau_1219 — V2 · Zeit genau: Bezugszeit, vier Daten, Quellen-Zuverlässigkeit, gerechte Prognose (compte 2, C2-ZEIT, lot 8)

**Clé** : `read_from["concept:v2_zeit_genau_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an**.
Lue par `src/modules/v2/zeit/genau.js` (`zeitGenauAn(readFrom)`). Aucune migration, aucune écriture, aucun appel réseau.

**Profil** : jedes Profil mit der Ansicht „plan“ (Bürokräfte sehen Namen der Mitarbeiter); ein Mitarbeiter-Konto sieht nur sich selbst; Quellen ohne Recht erscheinen als „nicht erlaubt“, ohne Uhrzeit und ohne Einzelheiten.

**Concept** : ch. 13.1, 13.2, 13.3, 13.5 (`docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md`). Ajoute à `zeit/zeitachse.js`
(moteur zeit déjà aktiviert) sans le modifier.

**AN** (fonctions pures, prêtes à être montées par un hôte V2) :
- 13.1 `bezugsLeiste` : « Rückblick / Aktueller Stand / Vorausschau · Bezugszeit Mo 14.12.2026 08:00 (Europe/Berlin) », toujours
  affichée ; avant toute exécution, le présent est relu. `planStaende` : à 30 jours, veröffentlichter Plan, Planentwurf et
  Annahme comptés à part (Std.), jamais additionnés ; vide → « nicht gemessen ».
- 13.2 `vierDaten` : Wirkung, Meldung, Eingang bei Josan, Letzte Prüfung, en heure de Berlin ; absente → « nicht gelesen ».
  `nachtDauer` : nuit de changement d'heure, durée sur les instants (9 Std. le 24/25.10, 7 Std. le 28/29.03), jours locaux.
- 13.3 `quelleZuverlaessigkeit` : score lisible « Zuverlässigkeit n von 3 · verlässlich / eingeschränkt / schwach / nicht
  verlässlich » avec ses raisons ; `zuverlaessigkeitGesamt` : jamais « verlässlich » si une source critique ne l'est pas.
- 13.5 `prognoseGerecht` : chaque cible Ist (Plan, Durchführung, LN akzeptiert) a sa date de maturité ; résultat au Stichtag
  et corrections reçues plus tard gardés à part ; écart documentaire « noch zu qualifizieren » ; sinon « nicht gemessen ».

**Valeurs par défaut posées (sources)** :
- Fenêtre « Aktueller Stand » : 60 min — horizon « jetzt » de `zeit/zeitachse.js` `HORIZONTE` (concept 13.1).
- Âge d'une source : ≤ 60 min = pas de baisse ; > 60 min = −1 ; > 24 Std. = −2 — horizons « jetzt » et « 24h » de `HORIZONTE`.
- Lesezeit inconnue = −1 ; lecture partielle = −1 (concept 13.3 « borner les conclusions ») ; non lue, périmée, contradictoire = 0.
- « veraltet » : seulement avec une durée de validité décidée par le propriétaire métier (même règle que
  `concept-v2-quellen-zeit-1218.md`) ; aucune n'est inventée : l'âge seul baisse le score, avec sa raison.
- Maturité d'une cible Ist : par défaut la Fälligkeit de la prévision (même règle que `prognoseGegenIst`, concept 13.5).
- Signaux : aucun nouveau signal créé par ce lot (rien à ajouter à `signale1216/signalPlan.js`).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien ici ne calcule ni n'affiche de paie ; la journée comptable et la
rémunération restent aux modules concernés (concept 13.2). Aucun motif d'absence, aucune ville.

**Rückweg** : clé absente ou ≠ "an" → rien ne change ; aucun fichier de l'app n'importe `genau.js`, `zeit/index.js` exporte la
même liste qu'avant, le moteur aktiviert rend la même sortie (prouvé par le banc).
En base : rien n'est écrit, aucune migration ni table — après l'arrêt de la clé, rien ne reste et rien n'est à défaire.

**Banc** : `src/modules/v2/zeit/__tests__/zeit-genau-1219.test.js` (UTC + Europe/Berlin).

## Sichtbar (Simulation C2-ALLUMAGE-REJEU, I133, 19.12.2026)

- **Bildschirm** : Wochenplan V2 › Zeitleiste (`src/modules/v2/ansicht/zeit/V2ZeitBand.jsx`), **erst mit `concept:v2_ecran_zeit_1219`** (n° 30 der Reihenfolge,
  der diese Clé voraussetzt). Allein (n° 16) : keine sichtbare Änderung — erwartet ; die Wirkung erscheint mit n° 30 auf dem Wochenplan.
