# STAND 16.12 — PLANSPIEL-KORREKTUR / PLANSPIEL-INHALT

Branche : `reprise/planspiel-korrektur-1216`. Arrêt ordonné : rien de nouveau commencé.

## Fait (poussé)

| SHA | Lot |
|---|---|
| f147038c51 | rapatriement des sources de la ville (docs/planspiel-1215), régénération identique à l'octet |
| d93623e857 · 10b570d773 | lot 1–2 : B2/B3 (Ist et goulot = Leitstand), notes de dev retirées (§3.1), rAF qui s'arrête, poids, RAPPORT + captures |
| 91ff023656 | lot 3 : banc sécurité (« Sakra vor Ort », « Übungswelt ») |
| 9c6b3025a3 | lot 4 : registre de lecture intégrale après fusion pose-1216-b (PROUVÉE) |
| bab6b8269b · 0edea2c454 | lot 5 : fiche des gares sur la chaîne du Leitstand ; Geschichten appariées par numéro de catalogue |
| c1bcb77dc6 | INHALT.md (inventaire contenu → source) |
| 28b22feb6b | lot 6 : couleur des gares, voie, anneau du goulot = chaîne lue |
| 4961a9d31c | source unique zahlenQuelle1216 (sous hotfix:eine_quelle_1216) + banc ⑥ |
| 026cc99d1a | HOTFIX place : ville = 92 % de la largeur ; carte repeinte après lecture (cause de « Ist nicht gelesen ») |
| fe363e3110 | vie de la ville (remplacée ensuite par FIDÉLITÉ) |
| 3b84d7bbcc · 05e4f300d8 | plus de fictif : vrais projets à la place de « Baustelle A/B/C », ponts gris ; « Einstellen » réparé (data-reiter → data-ps-tor) ; garde-ecran ; fusion pose-1216-e |
| e484b33258 | FIDÉLITÉ : aucune boucle ; pastille immobile qui bat ; mouvement seulement sur fait observé, avec l'heure ; relecture des dossiers 60 s |
| f718fbcc24 | EINSTELLEN lot 1 : autonomie 1–5 par ligne du catalogue (sig.*), setter réel zwilling_autonomie_setzen, banc PGlite |

## Bancs

- **05e4f300d8 = VERT** : 27 fichiers Planspiel × UTC + Europe/Berlin (54/54) ; planspiel-1215-sicherheit 8/8 UTC et 8/8 Berlin.
- e484b33258 : non benché en entier (sonde FIDÉLITÉ : 0 image au repos, faits datés OK ; laeuft 36/36).
- f718fbcc24 : tests gestes/einstellen/garde verts UTC+Berlin (agent) ; sicherheit NON lancé.
- O11 : rouge « AUS : la tournée » (délai 180 s sous charge, non rejoué seul) ; « Einstellen » rouge avant 05e4f300d8 (réparé, non rejoué en O11).

## Pas fait / en partie

- Soll (bestätigen / ersetzen / zurück, « Alle abgeleiteten Sollwerte bestätigen ») : PAS FAIT (agent arrêté par la limite, aucun fichier changé).
- Autopilot par domaine, Netz 0–3 dans la ville : pas fait (le geste netzSteuerung existait déjà).
- Banc de fidélité PGlite « N faits → N animations » : pas fait.
- Signaux qui pulsent : pas de lecture des ENVOIS ; la cloche (notificationsRepository.list(who)) ne donne que les notifications du profil connecté → VERNETZUNG.
- Ponts : gris « nicht gemessen » (décision b) ; miroir de la file Kompass → VERNETZUNG.

## Décisions / pièges

- Le cadre ne doit jamais porter `data-reiter` (la fiche le prend pour un onglet).
- Les bancs vitest se lancent UN fichier à la fois (plusieurs = blocage) ; sicherheit ≈ 35 min par fuseau.
- Ne jamais régénérer planspiel.gen.js pendant un banc ; sources : docs/planspiel-1215/plan → scripts/planspiel-1215/app-bauen.mjs.
- Autonomie : le code ne la permet que par ligne du catalogue, pas par Ablauf/pas/chaîne.
- `lesen/fiche.js` : chaîne sans `wirksam` (ketteBerechnen) → g.ist.
