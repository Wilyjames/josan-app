# planspiel:plan_konzept_1222 — Planspiel : la ville d'aujourd'hui, optimisée d'après le concept (compte 2, 22.12.2026)

**Clé** : `read_from["planspiel:plan_konzept_1222"] = "an"` — **livrée AUS** (absente). Clé COMMUNE aux morceaux de
`src/modules/planspiel1215/host/plan1222/<morceau>/` (docs/plan-1217/compte2/CONTRAT-PLAN-1222.md).

**Règle du Chef (22.12)** : la ville reste telle quelle ; rien n'est retiré ni remplacé, chaque morceau s'ajoute aux lieux existants.

**Retour / Rückweg** : « aus » ou absente → aucun bloc ne se pose, rien n'est chargé, la ville d'avant.

**Empfehlung: an** — après la recette C2-PLAN-ABNAHME.

## Morceau `motor/` (C2-PLAN-MOTOR) — le moteur vivant, sous l'intérieur de chaque lieu

Branché par `host/pied1221/motorOrt.js` (registre `host/innenPied1221.js`, qui accepte désormais plusieurs pieds pour un lieu).
- « Regler » (la tour) : canal d'alarme (Arbeitsunfall, Sicherheitsrisiko ; Geschäftsführung seule), dernier et prochain passage, Einspruch,
  garde-fous, 7 organes, niveaux 1 à 5 avec 28 jours d'historique, 7 raccordements ; les neuf moteurs (nom simple, état lu, bouton vers leur
  lieu actuel) ; l'Autopilot : fait, pourquoi, résultat, semaine par semaine, ce qu'il pourrait faire de plus (proposition ; Geld et Lohn jamais).
- Sinne, Vorausschau, Vorschläge, Probe, Hände, Stimme, Gedächtnis : ce que l'organe fait maintenant, ses assistants, ses briques.
- « Störungen » : canal d'alarme, perturbations et anticipation sur les 7 gares et les 8 conditions. Chaque gare et condition : les siennes.
  « Ruhig » seulement si la file ET l'écran du lieu ont été lus en entier ; sinon ce qui manque est nommé.

L'alarme (Geschäftsführung) apparaît aussi au-dessus de la ville dès l'ouverture (`motor/kopf.js`, appelé par le pied, `stadtOffen`) ; sans alarme, rien.

Lectures existantes seulement (`netz_leitung_lesen`, `netz_zwilling_verlauf`, `zwilling_autonomie_lesen`, `zwilling_auftraege_lesen`,
`zwilling_fakten_lesen`, Verlauf) ; aucune écriture, aucune migration. Non lu = « nicht gelesen ». Le prochain passage est estimé (Takt 15 Min.).
