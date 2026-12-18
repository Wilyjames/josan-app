# concept:v2_ecran_zeit_1219 — V2 · Bildschirm Zeit: ständige Bezugszeit, vier Daten eines Fakts, gerechte Prognose (compte 2, C2-ECRAN-ZEIT, lot 25)

**Clé** : `read_from["concept:v2_ecran_zeit_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an**.
Il faut AUSSI `read_from["concept:v2_zeit_genau_1219"] = "an"` (le moteur, fiche `concept-v2-zeit-genau-1219.md`), et l'hôte :
`concept:v2_ecran_wochenplan_1217` (la bande Wochenplan V2). Lue par `src/modules/v2/ansicht/zeit/V2ZeitBand.jsx` (`v2ZeitAn()`).
Aucune migration, aucune écriture, aucun appel réseau.

**Profil** : jedes Bürokonto, das den Wochenplan V2 sieht (Geschäftsführung, Disposition, Bauleitung, Büro); ein Mitarbeiter-Konto sieht nur sich selbst; keine Namen, keine Abwesenheitsgründe, keine Orte von Mitarbeitern, kein Lohn.

**Concept** : ch. 13.1, 13.2, 13.5 (`docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md`), à partir de `v2/zeit/genau.js`.

**AN** — au-dessus de la bande Wochenplan V2 (V2WochenplanBand.jsx, ligne `return` existante complétée par `v2ZeitDazu(…)`) :
- 13.1 bande **collée en haut** (position sticky), toujours visible : « Aktueller Stand · Bezugszeit Mo 14.12.2026 18:00
  (Europe/Berlin) », ce qui est exact à cet horizon, et hors présent « Vor jeder Ausführung wird der heutige Stand neu
  gelesen. ». Boutons (pas de liste déroulante) : Rückblick 7 Tage · Jetzt · 24 Std. · 7 Tage · 30 Tage · 90 Tage. À 30 Tage :
  veröffentlichter Plan, Planentwurf, Annahme à part, jamais additionnés (« nicht gemessen » sans données lues).
- 13.2 les quatre dates de chaque fait (Wirkung, Meldung, Eingang bei Josan, Letzte Prüfung), en Berlin ; date absente →
  « nicht gelesen », jamais complétée.
- 13.5 la prévision juste : Plan / Durchführung / LN akzeptiert, chacun à SA date de maturité (« erster Vergleich möglich
  am … » avant) ; corrections reçues après le Stichtag listées à part ; écart documentaire « noch zu qualifizieren ».

**Données** : sans `concept:v2_echte_daten_1217` → la copie de référence (`ansicht/zeit/kopie.js`, inventée, bandeau
« Kopie », instant fixe Mo 14.12.2026 18:00 Berlin, le même que la Lage). Avec les données réelles → Bezugszeit = l'horloge,
et AUCUN fait ni prévision inventés : « Fakten: nicht gelesen », « Prognose: nicht gemessen » tant qu'aucune source datée
n'est raccordée (BESOIN COMPTE 1 : lecteur réel des faits et des prévisions enregistrées).

**Valeurs par défaut posées (sources)** :
- Vue de départ : « Jetzt » (concept 13.1 : la vue courante est le présent ; fenêtre 60 min, `HORIZONTE` de `zeitachse.js`).
- Horizons proposés : ceux de `zeit/zeitachse.js` `HORIZONTE` (24 Std., 7, 30, 90 Tage) + Rückblick 7 Tage (concept 13.1).
- Maturité d'une cible Ist : Fälligkeit de la prévision si rien d'autre (règle de `genau.prognoseGerecht`).
- Signaux : aucun nouveau signal (rien à ajouter à `signale1216/signalPlan.js`).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien ici ne calcule ni n'affiche de paie.

**Rückweg** : une des clés absente ou ≠ "an" → `v2ZeitDazu` rend l'élément de l'hôte tel quel (aucun nœud, aucun calcul),
prouvé par le banc.
App identique à l'octet. En base : rien n'est écrit, aucune migration ni table — après l'arrêt de la clé, rien ne reste et rien n'est à défaire.

**Banc** : `src/modules/v2/ansicht/zeit/__tests__/ecran-zeit-1219.test.jsx` (UTC + Europe/Berlin).
