# C2-ROUGES-POSES-PURES (lot I68, 19.12.2026) — rouges relevés sur les poses PURES

Poses : `reprise/pose-1218-m` @ e1543740a3, pose n @ d740a110be. Branche : `reprise/c2-rouges-poses-pures-1219` (sur pose n).
Chaque banc joué seul, `--maxWorkers=1`, UTC et Europe/Berlin.

## A · `warum/__tests__/warum-dossier-aus-1218.test.jsx` (pose m) — DÉJÀ COUVERT, non refait
- Origine : 76a0f941e5 (lot P, compte 1) : `.v2e-knopf[aria-disabled="true"]` ajouté à V2E_CSS sans clé.
- Couvert par `besoins/pose-m-bloquant/01-stil-aria-disabled.patch` (bm-01 de l'INDEX ; même blob 77a57d5341 sur
  `reprise/c2-patch-bloquant-m-1219` @ d1805cee7b et 4932e2de99).
- Preuve : pose m pure 3 failed | 1 passed → pose m + bm-01 4/4 ; stil-ohne-schluessel 5/5 (UTC et Berlin).

## B · `warum-1218` ⑥ et C · `ecrans-echt-1218` ⑤ « App.jsx … identiques à la base » (pose n)
- Origine : R7-FIX (fix:wochenplan_gleichzeitig_1218, REPRISE, compte 1) — aa71efdabb, c1a4d12f35, 7c9d345f77, fusionnés dans
  la pose n par 40f7e9512e. App.jsx : 3 lignes existantes complétées (l.96 import, l.9892 `gleichzeitig=`, l.22457
  `planHinweiseFuerMeldung` + commentaire), 22520 lignes, 0 ajoutée. Les gardes exigent App.jsx = leur base à l'octet.
- Couvert par l'INDEX ou POSE-N-DELTA-C2 ? NON (aucun patch c2/coord ne touche ces bancs ni ne nomme ces compléments ;
  les fusions dn-00 ne touchent ni App.jsx ni ces bancs). Les patchs langue lg-04/lg-05 visent d'autres lignes d'App.jsx.
- Même cause, même pose n pure : mz-1218 ⑥, ecrans-172-1217 ⑤, hotfix-wochenplan, uhrzeit-lesen, lager-zuordnen,
  gewohnheit-ruhig, einsatz-ruhig, chiffres-einsatz (1215).

### Correctif
- Sur la branche (fichiers c2, hors zone) : `src/modules/v2/__tests__/_appErgaenzungen.js` — liste NOMMÉE des compléments
  permis de App.jsx (même méthode que `_leitstandErgaenzungen.js`), et sa contre-épreuve `app-ergaenzungen-1219.test.js`
  5/5 sur pose n ET pose m : ① sans ses compléments App.jsx = pose m à l'octet ; ② bis les lignes qui diffèrent sont
  EXACTEMENT 96, 9892, 22457 ; ③ / ③ bis un complément inconnu, déplacé ou de plus fait tomber la comparaison ;
  ④ sans R7-FIX rien n'est retiré.
- `01-zone-interdite-warum-echt-mz.patch` — warum-1218 ⑥, ecrans-echt-1218 ⑤, mz-1218 ⑥ : App.jsx comparé via
  `appOhneErgaenzungen` (ligne d'import complétée, aucune ligne ajoutée).
  **NON PROUVÉ par c2 : zone interdite, preuve à faire par le compte 1 (git apply sur pose n pure puis banc).**
  Écrit comme texte (difflib) sans toucher ces fichiers ; `git apply --check` : s'applique sur pose m et sur pose n.
- `02-hors-zone-rueckbau-ecrans172.patch` — `hotfix-wochenplan-1215/rueckbau.js` (`ohneWochenplan1215` retire aussi les
  compléments nommés ; couvre les 6 bancs 1215) et ecrans-172-1217 ⑤. PROUVÉ (UTC et Berlin) :
  | banc | pose n pure | pose n + 02 | pose m + 02 |
  |---|---|---|---|
  | ecrans-172-1217 | 1 failed | 24/24 | 24/24 |
  | hotfix-wochenplan-1215 | 1 failed | 15/15 | 15/15 |
  | uhrzeit-lesen-1215 | 1 failed | 13/13 | 13/13 |
  | lager-zuordnen-1215 | 1 failed | 26/26 | 26/26 |
  | gewohnheit-ruhig-1215 | 1 failed | 10/10 | 10/10 |
  | einsatz-ruhig-1215 | 1 failed | 9/9 | 9/9 |
  | chiffres-einsatz-1215 | 2 failed | **2 failed** (autre cause, voir plus bas) | 20/20 |

### Preuve à faire par le compte 1 (patch 01), sur la pose n pure
```
git checkout --detach d740a110be
git checkout origin/reprise/c2-rouges-poses-pures-1219 -- src/modules/v2/__tests__/_appErgaenzungen.js src/modules/v2/__tests__/app-ergaenzungen-1219.test.js
git apply docs/plan-1217/compte2/besoins/rouges-poses-pures/01-zone-interdite-warum-echt-mz.patch   # fichier pris sur la même branche
for tz in UTC Europe/Berlin; do for f in src/modules/v2/ansicht/warum/__tests__/warum-1218.test.jsx src/modules/v2/anschluss/__tests__/ecrans-echt-1218.test.jsx src/modules/v2/ansicht/mz/__tests__/mz-1218.test.jsx src/modules/v2/__tests__/app-ergaenzungen-1219.test.js; do TZ=$tz npx vitest run $f --maxWorkers=1; echo "EXIT=$? $tz $f"; done; done
```
Attendu : avant le patch, 1 failed dans chacun des trois bancs (« App.jsx … identiques à la base ») ; après, 14/14, 21/21, 29/29.

## BESOIN COMPTE 1
1. Poser `01-zone-interdite-warum-echt-mz.patch` (warum, anschluss, mz : zones du compte 1), après la preuve ci-dessus.
2. Poser `02-hors-zone-rueckbau-ecrans172.patch` (fichiers du compte 1, prouvé ici).
3. Tout autre complément futur d'App.jsx : une entrée dans `APP_ERGAENZUNGEN`, jamais une garde affaiblie.

## Hors App.jsx, constaté lors du lot I68 (traité par I92 ci-dessous)
- `chiffres-einsatz-1215` « fichiers épinglés et fichiers interdits » + « useC2Quellen … » sur pose n : `src/hooks/useC2Quellen.js`
  a 144 lignes au lieu de 143 — cc0e8ad3db (COMPTE2 V2 F16, canal chat → événement) puis 9e4af07e67 (C2-RELECTURE F29).
  Cause compte 2 : à confier au lot F16/F29.
- `terrain-1218` et `ma-optionen-1219` (gardes d'hôtes) rouges sur pose n pure : autre cause, non analysée ici.

# C2-ROUGES-N-RESTE (lot I92, 19.12.2026) — suite, même branche

## (1) `chiffres-einsatz-1215` sur la pose n : `src/hooks/useC2Quellen.js` 144 lignes au lieu de 143
- Origine : NOS commits cc0e8ad3db (V2 F16, canal chat → événement, `zwilling:chat_ereignis_1219` AUS) puis 9e4af07e67 (F29) :
  une ligne d'import + branchement (`einmalTorSetzen(...)`) AJOUTÉE en fin de fichier, et deux lignes existantes complétées
  (`const c2W = useMemo(...)`, `useChatEreignisse(c2W.problemGemeldet); return c2W;`).
  `useC2Quellen.js` importe la paie : `import { weekIndexForDate } from "../lib/woche.js"` (l.30) — woche.js non ouvert.
- Décision : la LIGNE est superflue (rien n'exige une ligne à part), les COMPLÉMENTS sont légitimes (lignes complétées).
  - Sur la branche : la ligne ajoutée est recollée en fin de la dernière ligne existante (même ordre d'exécution, en fin de
    module) → 143 lignes. Preuve « même sortie » : build factice (6 variables à faux) de la pose n pure et de la branche :
    **dist identique à l'octet, 191 fichiers**. Bancs qui lisent useC2Quellen.js, verts avant et après (UTC et Berlin) :
    q2-chat-problem-1213 6, chat-ereignis-1219 8, 6-traeger-ohne-recht-file 5, a-stunden-ohne-lv 6, manque-312-282 11,
    app2-c2-montage 7, c2-quellen 14.
  - `03-banc-chiffres-einsatz-f16.patch` (banc du compte 1, hors zone interdite, PROUVÉ) : les compléments F16/F29 nommés dans
    la comparaison de `useC2Quellen.js`. Pose n pure 2 failed → pose n + branche + 02 + 03 : 20/20 (UTC et Berlin) ; pose m + 03
    20/20. Contre-épreuve : 03 sans le recollage → 2 failed (le nombre de lignes compte).

## (2) Gardes d'hôtes sur la pose n pure
- `ma-optionen-1219` : DÉJÀ RECALÉ par C2-CODIERT-GETESTET (`reprise/c2-codiert-getestet-1219` @ 51d65fb3bb, lot I77,
  compte 2) — vérifié : pose n pure 1 failed → 51d65fb3bb 11/11 (UTC et Berlin). Non refait. `reprise/c2-bancs-uniques-1219`
  (I90) n'existe pas encore sur le dépôt.
- `terrain-1218` ⑤ « hôtes » : même cause que B/C (R7-FIX, compte 1 : App.jsx comparé à l'octet à 76c59a76b5). Propriétaire du
  banc : compte 1 (v2/ansicht/terrain, hors zone interdite). `04-banc-terrain-app.patch` (App.jsx via `appOhneErgaenzungen`,
  ligne d'import complétée) PROUVÉ : pose n pure 1 failed → pose n + 04 24/24 ; pose m + 04 24/24 (UTC et Berlin).

## BESOIN COMPTE 1 (I92)
4. Poser `03-banc-chiffres-einsatz-f16.patch` (après 02, avec la branche pour useC2Quellen.js).
5. Poser `04-banc-terrain-app.patch` (avec `_appErgaenzungen.js` de la branche).
