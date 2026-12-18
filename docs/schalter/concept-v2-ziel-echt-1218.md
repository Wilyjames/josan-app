# concept:v2_ziel_echt_1218 — V2 · „Gleiches Ziel, vier Blickwinkel“ auf dem echten Plan (concept 10.6 l.814 ; audit P, lot P-F)

**Clé** : `read_from["concept:v2_ziel_echt_1218"] = "an"` — AUS par défaut (absente). **Empfehlung: an**.
Lue par `src/modules/v2/ansicht/zwilling/zielEcht.jsx` (`zielEchtAn`) ; effet seulement si `concept:v2_echte_daten_1217`
est aussi AN, et avec l'écran Zwilling-Steuerung (`concept:v2_ecran_steuerung_1218`). Aucune migration, aucune écriture,
aucun réseau nouveau (lecture par le relais existant `appStand`), aucun signal.

**Profil** : wer den Wochenplan sehen darf (Recht „plan“, `anschluss/sicht.js`); ohne dieses Recht nur die Ablehnung, keine Zahl; keine Namen (die Störung nennt „die Person mit den meisten Std.“), kein Lohn.

**Ce que ça fait (AN)** — à la place de l'exercice (monde du ch. 09), sur le plan réel de la semaine montrée :
- **Angestrebt** : les Std. de toutes les Schichten, équipes complètes (+ « Heute bereit : … ») ;
- **Beste vergleichbare Woche** : **nicht gelesen** — LIMITE : la règle existe (`zwillingRegler/reglerPremium/modellVoll.js`
  `gesamtZiel().erreichbar`, source S16 du concept) mais la V2 ne peut pas l'importer (`stundenKette.js` tire la paie) et ne
  lit pas l'historique ; aucune copie de la règle (arbitrage COORD 22:12). Elle s'affichera quand un hôte passera le chiffre ;
- **Künftig berechnet** : **nicht gemessen** tant qu'aucune ressource future n'est saisie dans « Strategie » ;
- **Bei Störung** : la personne qui porte le plus de Std. de la semaine est retirée **sur la copie**, tout est recalculé
  (`szenario/gesamt.js`), « statt N bereit ».
Calcul : `anschluss/zielEcht.js`, lecteur inscrit dans `LAUF_LESER` et `AUSGAENGE` (garde sicht-1218).

**Valeurs par défaut posées** : aucune. Lohn/Projekte : manuell, auf Wunsch des Chefs.

**Rückweg** : clé absente ou ≠ "an" (ou données réelles AUS) → l'exercice d'hier, le même objet, à l'octet.

**Banc** : `src/modules/v2/anschluss/__tests__/ziel-echt-1218.test.jsx`.
