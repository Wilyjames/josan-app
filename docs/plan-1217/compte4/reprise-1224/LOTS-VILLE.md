# LOTS-VILLE — reprise (24.12.2026, arrêt demandé par COORD2 au nom du Chef)

**Mission** : réunir la ville (« Digitaler Zwilling ») et tous ses lots pour la production. Page = source ; app = page construite + écrans. COORD2 seule met en ligne. Aucun lot ne doit se perdre.

## Reprise, 24.12., 12:42 (plus neuf que tout ce qui suit)
- Page `c4/seite-1223` @ **4132b56358** : prévision dès la première semaine (eee393f), plus les sept commits de JUMEAU-1 (J1-01, 02, 03, 04, 08, 09). Un conflit (motoren-wissen.js) : « Angehalten » et la phrase « seit wann » de JUMEAU-1 gardés tous les deux.
- App `c4/seite-app-1223` @ **2c7981f0549** : zug3-stand-1214 réuni (contient h198, zug1, zug2, cddc6a537dd), page construite, `pflichtAusnahme` dans le moteur, aucun lookbehind.
- « Ergebnis » et « Vergleich » : le lieu se redessine et oublie le bouton pressé ; l'app le presse de nouveau (`einstieg/bisher.js`).
- Sur la tête d'avant (h182b, eee393f), tout vert : lohn 90, ziel 34, qm 84, qmgesten 48, qmbogen 38, leiste, josan 22, auftrag 14, ganz 166 ; « même chiffre partout » 16 sur 16 (le banc ne savait pas lire un filtre dans du JSON : réparé).
- En cours sur 2c7981f0549 : construction, dix essais, vitest, série de la page à 390 et 1440. **Pas encore à poser.**
- Lot à part `c4/fahrer-abwesend-1224` @ 45e7d226d67 (h198 réunie) : un absent n'est plus « Fahrer » ; Verbandbuch sans droit « nicht sichtbar ». Vitest en cours.
- Pour Z3 : `fall` et `weg` dans « uebernehmen » sont dans 2c7981f0549.

## Où tout est (poussé)
| Quoi | Branche | sha |
|---|---|---|
| Page (source, `docs/plan-1217/planspiel-direkt-1223/seite/`) | `c4/seite-1223` | 74a5f1e45dc |
| App, avec cette page construite et la production h172 (7fdd89b51ca) réunie | `c4/seite-app-1223` | 08abcb18b83 |
| Comparaison des écrans, 22.12. contre aujourd'hui | bus | `prets/ECRANS-LOTS-VILLE.md` |
| Mes outils (construction, bancs, essais, carte des clés) | bus | `compte4/reprise-1224/lots-ville/` |

**Migrations** (numéros de Z5) : 20261224003300_planspiel_qm_woche_1224, 20261224003400_kontrolle_vorbereiten_1224, inverses dans supabase/rollback.
**Clés** : `planspiel:bisher_orte_1224` = an avec le lot. `dokumente:kontrolle_vorbereiten` reste éteinte (le Chef la lit d'abord). Les 14 clés du Chef restent éteintes.

## Fini
- R32 : un résultat gardé reste en « Jetzt », la Probe ne le remplace plus (test-60 vert à 1440 et 390, 10 sur 10 chacun). R33 déjà réparé (« 2 Personen » aux deux endroits).
- Pour Z3 : la page envoie `fall` et `weg` dans « uebernehmen » ; Verlauf dit « vom Büro ». App construite avec : 08abcb18b83. **Z3 n'est pas encore prévenu de ce sha.**
- Lohn : 11 étapes, avec l'Auszahlung (000600 de Z4).
- Quatorze endroits de l'ancienne ville, une ligne chacun sous « Betrieb » (dix pour qui n'est pas de la Leitung).
- Réunion avec h172 sans conflit ; registres refaits.

## À moitié fait : la tête 08abcb18b83 n'est PAS encore prouvée, donc PAS dans `FILE-LOTS-1224.md`
- **Vert** : tests unitaires de `planspielFassung/einstieg` (13).
- **Endroits de l'ancienne ville** : sur la construction d'avant, à 1440 chefin, 12 sur 14 verts. « Ergebnis » et « Vergleich » s'ouvraient au bon bâtiment, mais un clic trop tôt et l'essai cherchait le mot de l'outil. L'app presse maintenant le bouton de l'outil (`dann` dans `einstieg/bisher.js`) : **pas encore rejoué**. 390 chefin et 1440 einsatzleiter : jamais verts, à jouer.
- **Série de la page** : arrêtée à 58 résultats (390 d'abord), sur ac3786f0a96 ; un seul sans nombre à relire : test-28-menues@390 « ohne Zahl, Ausgang 0 ». 1440 pas joué. Avant, sur b555a8c4714 : test-13-zeit@1440, un point rouge (D19, 46 sur 47), à rejouer seul.
- **Vitest sur l'app réunie** : lancé, arrêté sans résultat. **Huit essais** : pas rejoués sur l'app réunie.

## Prochain pas exact
1. Copier `lots-ville/` dans un dossier de travail ; dans chaque script, remplacer l'ancien chemin `/tmp/claude-0/...scratchpad`. Arbres : page dans `/home/user/busp`, app dans `/home/user/qma` (avec node_modules).
2. Si la production a avancé : la réunir dans `c4/seite-app-1223`, puis refaire les registres (`lese-rufe.mjs`, `ablaeufe-1216/rassembler.mjs`, `pglite-ausschluss-1219.mjs --graphe`, puis sans argument, `zwilling-fichen-index.mjs`).
3. Construire l'app : `appBauen({dist, neu:true})` de `scripts/planspiel-abnahme-1222/bank.mjs`.
4. `node scripts/planspiel-direkt-1223/bisherige.mjs --dist <d> --karte karte-heute.tsv --bilder <d>` ; puis `acht-essais.sh` ; puis `qm-gesten.mjs --bogen zu` (jamais joué).
5. `bank2.sh <app> <nom>` sur planspielFassung, planspiel1215, audit, lib, zwillingRegler, dispoteam, projekte, ln, phasec, ketten, `src/__tests__` et `tagesbericht/__tests__/vertretung-pglite.test.js` (si rouge : compléter sa liste `NACH`).
6. Page : `JOSAN_APP=<app> bash abnahme/reihe.sh 74a5f1e45dc <dossier neuf> 390 1440` (45 min et plus).
7. Tout vert : la ligne dans `prets/FILE-LOTS-1224.md`, message à COORD2 ; le sha à Z3 et au coordinateur ; mettre à jour la ligne LOTS-VILLE de `compte4/PRETS.md`.

## Pièges
- Sans `neu:true`, la construction reprend l'ancienne page. Ne jamais commettre `seite/kern/kern.js`, `echt/`, `probe-h96.html`.
- Trop de bancs ensemble : Chrome est tué. Un journal neuf par essai.
- Ne pas toucher : PlanspielTor.jsx, einstieg/Direkt.jsx, host/Host.jsx, host/band.js, `zwillingNeu/steuerung/*` (COORD2) ; ni en-tête, ZentraleBand, menu, barre du bas (ordre du Chef).
- Une seule page va à COORD2 : celle-ci. 033e6029b6a (S2) est plus ancienne.
- Au téléphone, « Aus der bisherigen Stadt » est une ligne à ouvrir, comme les autres parties d'information (`kurz.js`, ordre du 23.12., 19:40).

## J'attends / à décider
- Coordinateur : `seite/kommt.js` garde `REGEL_MIN = 3` et `GENAU_AB = 5`, alors que l'app prévoit dès la première semaine (cddc6a537dd). Proposition : les mettre à 1, avec « gestützt auf 1 Woche ».
- Z1 ou COORD2 : R35, `steuerung/Steuerung.jsx:161`, aussi `auskunft.js:70` et `modell.js:114` ; proposition « bis der Administrator ihn wieder startet ».
- COORD2 : h138 (`coord2/h138-1224`) à réunir seulement quand elle est posée.
- Josan ne répond pas encore sur le Lohn. Rien n'a été vu sur l'app de test ni sur un vrai téléphone.
