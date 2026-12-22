# planspiel:wenn_neues_projekt_1222 — Planspiel : aus der durchgespielten Baustelle ein echtes Projekt vorbereiten (Konzept §16.7)

**Clé** : `read_from["planspiel:wenn_neues_projekt_1222"] = "an"` — livrée **AUS** (absente). Client seulement, aucune migration.

**Empfehlung: an** — avec `planspiel:konzept_neu_ab_1221` et `zwilling:q6_konzept_1213` (les deux déjà an en prod).

**Profil** : wer Projekte sieht **und** anlegen darf (`ansicht.projekte` + `schreiben.projekte`). Andere lesen den Grund.

## Ce que fait la clé AN
Planspiel › « Krise durchspielen » › « Neuer Auftrag: Variante A und B » : dès qu'une équipe est choisie, chaque variante montre
« Als neues Projekt vorbereiten ». Le geste ouvre **le formulaire existant** « Neues Projekt » de Projekte (le chemin de
Zwilling-Steuerung › Szenarien, `zwillingRegler/q6`) : période préremplie, et une note « Aus der Simulation » dit le besoin
(personnes × jours, heures). **Rien n'est écrit** : le projet n'existe que si la personne appuie sur « Anlegen ».
- Date à négocier : aucune date n'est inventée, le champ reste vide.
- Aucun nom n'est transmis : l'équipe de la probe n'est pas reprise, et l'écran le dit.
- Sans le droit : le motif est dit, rien n'est noté. Si l'écran ne s'ouvre pas, la note est retirée.

## Pour les autres fenêtres
`host/plan1222/projekt/neuesProjekt1222.js` : `neuesProjektOeffnen({ von, tage, personen, stundenJeTag })` → `{ ok, grund }`.

## Rückweg
« aus » : aucun bouton, la variante d'avant à l'octet. Rien n'est stocké (une note de session, lue une fois).

## Fichiers
`src/modules/planspiel1215/host/plan1222/projekt/{neuesProjekt1222.js,NeuesProjektKnopf.jsx}` ; `host/NeuAB1221.jsx` (2 lignes) ;
`src/modules/zwillingRegler/q6/weitere.js` (une fonction ajoutée) ; `src/modules/v2/pilot/plan.js` (1 ligne).

## Bancs (UTC et Europe/Berlin)
`src/modules/planspiel1215/host/plan1222/projekt/__tests__/neues-projekt-1222.test.jsx`.
