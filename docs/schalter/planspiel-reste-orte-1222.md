# planspiel:reste_orte_1222 — Planspiel: fünf Orte der Stadt zeigen, was dort zu klären ist (C2-KONZEPT-RESTE P8, 22.12.2026)

**Clé** : `read_from["planspiel:reste_orte_1222"] = "an"` — **livrée AUS** (absente). Client seulement, aucune migration. Lue par `src/modules/planspiel1215/host/resteOrt1222.js` (`resteOrteAn`), branchée par `host/pied1221/resteOrt.js` (registre `host/innenPied1221.js`).

**Profil** : wer den Ort im Planspiel öffnen darf. Jeder Abschnitt verlangt ein Recht, das es schon gibt: Wochenplan (Einsatzleitung, Gedächtnis), Material, Projekte. Ohne Recht: „Dein Profil öffnet diese Angaben nicht.“, und nichts wird gelesen. Projektnamen nur mit dem Recht „Projekte“.

**Rückweg** : clé absente, illisible ou ≠ « an » → aucun de ces lieux ne reçoit la section, son morceau n'est jamais chargé : comportement identique. Rien n'est écrit en base.

**Empfehlung: an** — avec `planspiel:innen_ansicht_1218` et les intérieurs de ces lieux (sans eux, le lieu ne s'ouvre pas).

## Ce que fait la clé AN
Un clic sur le lieu ouvre l'intérieur d'aujourd'hui, inchangé ; tout en bas s'ajoute une section :

| Ort | Abschnitt | Konzept |
|---|---|---|
| Einsatzleitung, Wochenplan, Planung | Stunden ohne sicheres Projekt : la barre des heures, les deux raisons à toucher, les Baustellen, « Im Wochenplan klären » | 5.4 |
| Materialwirtschaft, Material | Was im Lager wirklich frei ist : par article, le jour le plus tendu ; une pièce déjà sur sa Baustelle n'est pas retirée deux fois | 7.8 |
| Projektleitung, Projekte, LV | Alarme mit derselben Ursache : Alarme → 1 Ursache → Schichten et heures touchées | 4.2 |
| Kommunikation, Nachrichten, Bestätigungen | Eine Antwort nimmt ihre Erinnerung mit : la règle, éteinte ou allumée, et ses cinq cas | 4.1 |
| Gedächtnis | Nachtfahrten früh oder spät bestätigt ; der Monat danach : verbessert oder nur verlagert | 15.2, 1.3 |

- La section « Erinnerung » ne fait que DIRE l'état de `concept:v2_erinnerung_antwort_1222` (serveur, migration 20261222140000) : cette clé-ci ne l'allume pas.
- Les autres sections calculent avec les modules des lots P1, P6 et P7 ; elles marchent même si les clés de ces lots (écrans V2) sont AUS.
- Une source non lue : « nicht gelesen », jamais 0. Aucun nom de personne, aucun montant.
- `host/innenPied1221.js` : plusieurs sections AN pour le même lieu sont posées l'une sous l'autre (texte identique à celui de c2/plan-motor-1222).

## Standardwerte
Rückblick 4 Wochen für Stunden ohne Projekt, 12 Wochen für Nachtfahrten, 4 gegen 4 Wochen für den Vergleich, „früh“ = 24 Stunden vorher : die Werte der Lose P1, P6 und P7, hier nicht verändert.

## Bancs
`src/modules/planspiel1215/host/__tests__/reste-orte-1222.test.jsx`.

Lohn/Projekte : manuell, auf Wunsch des Chefs (lecture seule ici, aucun montant).
