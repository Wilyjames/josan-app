# PREUVE-sante-prod-T1 — coord/sante-prod-b f7bb26c07 (première relecture)

Relecteur adverse C.rel-sante (session_01XpNVG2uMmuxRKkY3QMqNkP), 07.11.2026. Tête relue : **f7bb26c07** (5d22169da reprise sur la prod hotfix 230b15964).

## VERDICT : ACCEPTÉ (f7bb26c07). Aucun bloquant, aucun majeur. 2 mineurs, qui ne bloquent pas.

## Identité et portes
- `git diff 230b15964 f7bb26c07 | git patch-id --stable` = `9eb3bcdaf645…` (annoncé : conforme). 5 fichiers, +595 : errorLog.js, 2 bancs, 1 migration NON POSÉE, TABLEAU.
- a1f95e4a4, dcccbfb32, 230b15964 : ancêtres de la tête.
- refus-motif-leer : 0 (7820 gestes). ESLint (fichiers touchés) : 0. Build prod : 0, 131 assets.
- Invariants : App.jsx 22520, roles.js 1901, styles.js 21440.
- **`liens.mjs --plan --controle` : 1 sur la tête, 0 sur la base 230b15964** → mineur m1.
- merge-tree, la tête comparée à la base 230b15964, contre t24 (ffdd70aa0) et toutes les branches coord/* : **aucun conflit nouveau** dû au lot. Les conflits existants viennent de la prod fusionnée : docs JSON, App.jsx, echtzeitKarte…

## Bancs
| Banc | Arbre | Résultat |
|---|---|---|
| sante-prod/s2 (7) + s1 (8) | tête | 15/15 |
| droits-fuites (16 fichiers) + sante-prod + w1k2-waechter-uhr + sim5-abw + diagnose (vt10f-g7, LOW-module, demo-welt) | **t24 + lot** (arbre fusionné, ce17d6730 et d772bf88e inclus) | 262/263 |
| le seul rouge : `droits-fuites/b1-ma-eigene-zeilen` « Bert confirme sa Schicht (conf2) » (42501 « Die Schicht ist vorbei ») | **t24 seul, sans le lot** | même rouge : préexistant, lié à la date, non imputable au lot |

## SQL de droits (dokumente_ablauf_pruefen, objet droits-fuites)
- La différence avec 120510 ① porte sur un seul geste : `benachrichtige_rolle('verwaltung', …)` est remplacé par une insertion directe sous `dok-ablauf:<source_key|id>:<daten.ablaufAm|ablauf_am>:<w>`, `on conflict do nothing`. Restent inchangés : le repère « DROITS-FUITES Ma-2 », le texte EL neutre, les erinnerungen, le statut, le planbar, le revoke/grant et le texte du bureau.
- La clé correspond au navigateur (verwaltung/repository.js:2658) : `stufe` = `warnStufe` = valeur de warnungTage, ce qui donne le même w. Un décalage de minuit entre Berlin et UTC ne crée pas de jumeau : la clé porte la date et le palier, pas le jour du passage.
- Le push n'est pas perdu : l'horloge push parcourt `notifications` (push_gesendet_am is null), pas benachrichtige_rolle.
- Destinataires : on passe de `profiles.rolle = 'verwaltung'` à `glocke_empfaenger('dispo:verwaltung')` (drole verwaltung **ou master**). C'est le public de la cloche du navigateur, qui montre déjà le type : pas de fuite nouvelle.

## Mutants du relecteur (sondes/mut.sh) : 14/14 tués
- S2 : M1 (paramètres d'URL), M2 (\d{7,}), M3 (sans DEMO), M4 (plafond 11), M5 (empreinte brute), M6 (stack envoyée), M7 (blocage 0), M8 (sans troncature).
- SQL : Q1 (on conflict → rajeunit), Q2 (clé = uuid), Q3 (dispo:planung), Q4 (retour de benachrichtige_rolle = jumeau).
- Droits, arbre t24 + lot : Q5 (le texte EL nomme le type), tué par droits-fuites b4 et b5 ; Q6 (repère Ma-2 retiré), tué par b4 ③ et sante-prod.

## Mineurs
- **m1** `docs/AUTOPILOT/VT2609/LAUF-4/LIENS-PLAN.json` cite toujours `src/modules/diagnose/errorLog.js:110` (devenue :185 avec l'ajout du lot). Conséquence : `liens --plan --controle` rend 1. Correctif : `node scripts/v10/lauf4/liens.mjs && node scripts/v10/lauf4/liens.mjs --plan`, puis commit (1 ligne + erzeugtAm). Excusable en branche : la pose relance la chaîne.
- **m2** `src/modules/diagnose/errorLog.js:111-125` (fehlerBereinigen) : ma sonde `sondes/sonde-s2-fuite.test.js` est 4/4 rouge. Passent tels quels : une URL **relative** avec paramètres (`/auth/v1/callback?access_token=…`, le motif exige `scheme://`), un JWT nu (`eyJ…`), un nom propre, un téléphone espacé (`0171 234 56 78`). Ce sont des cas rares, et la donnée ne quitte pas le journal interne. Mais le commentaire « aucune donnée personnelle » promet plus que le code. Proposition : couper `?…`/`#…` sur tout jeton contenant `/`, et `eyJ[\w-]+\.[\w-]+\.[\w-]+` → `{jwt}`.

## Observation (pas un défaut)
Le texte serveur du bureau dit « läuft in N Tagen ab » sans le nom du porteur. C'est le texte de 120510 ①, inchangé, et le navigateur pose sa cloche avec la même clé.
