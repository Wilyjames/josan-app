# planspiel:stunden_gewinn_1222 — Planspiel: was bringt es, wenn von zwei Problemen einer Schicht eins gelöst ist (Konzept V2, 6.7 und R45; C2-KONZEPT-RESTE P10, 22.12.2026)

**Clé** : `read_from["planspiel:stunden_gewinn_1222"] = "an"` — **livrée AUS** (absente). Client seulement, aucune migration. Lue par `src/modules/planspiel1215/host/stundenGewinnOrt1222.js`, branchée par `host/pied1221/stundenGewinn.js`.

**Profil** : wer „Simulation“ oder „Umsetzung“ im Planspiel öffnen darf. Gerechnet wird nur mit dem Recht auf den Wochenplan ; eine verborgene Baustelle erscheint nicht.

**Rückweg** : clé absente, illisible ou ≠ « an » → aucune section, le morceau n'est jamais chargé : comportement identique. Rien n'est écrit en base.

**Empfehlung: an** — avec `planspiel:innen_ansicht_1218` et `planspiel:innen_zwilling_1218`.

## Ce que fait la clé AN
En bas des lieux « Simulation » et « Umsetzung » : on prend une vraie Schicht à venir, on pose deux problèmes (Unterkunft, Material, Fahrzeug) avec leurs heures, et on dit si l'équipe peut travailler par heures ou seulement la Schicht entière.
- Les heures où les deux manquent ne comptent qu'une fois.
- Relève possible : résoudre un seul problème rend les heures où l'autre ne manque pas.
- Schicht entière seulement : tant qu'un problème reste, aucune heure ne revient.
- Ce qui manque déjà aujourd'hui dans la Schicht est dit à part.

Calculs existants : `plan1222/simkern` pour les places et les trous d'aujourd'hui, `v2/ansicht/exposition/zweiProbleme1222.js` (le calcul de la V2) pour les heures.

## Limites
Les heures vont du début à la fin de la Schicht, pause comprise. Un exercice : ni le plan ni la règle de l'équipe ne sont changés. Les heures se déplacent par pas d'une heure.

## Standardwerte
Aucune valeur à régler. Départ : première moitié de la Schicht, puis les trois derniers quarts ; équipe indivisible.

## Bancs
`src/modules/planspiel1215/host/__tests__/stunden-gewinn-1222.test.jsx`.

Lohn/Projekte : manuell, auf Wunsch des Chefs (aucun montant, aucune heure de paie).
