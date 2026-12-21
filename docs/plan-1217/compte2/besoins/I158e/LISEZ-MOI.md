# besoins/I158e — les ROUGE du bilan (a3ae32a77e), rejoués sur la tête 017f8de89a

Base : `reprise/pose-1218-n-essai` @ **017f8de89a**. Branche : `reprise/c2-seul-rouges-8-1219` (commits COMPTE2).
Sur les 35 ROUGE du bilan, j'ai retiré celles déjà prises par d'autres fenêtres : §2-7 (I149e), §13-19 (I158c), §9.2, 11.2, E, H, R
(I161), §5.5 et 7.7 (I164). Il en reste 12 : §8.1 8.2 9.1 9.3 9.4 9.5 9.6 10.2 10.3 10.5 10.6 12.3.

## Rejeu des bancs rouges de ces 12 exigences (TZ=UTC, fichier seul, --maxWorkers=1)
Verts sur la tête : inverse-reel-1219 20/20, zwilling-suite-1218-chromium 5/5, rahmen-audit08-1219 10/10, c2-maquette-nachweis 5/5,
sprache-1219 10/10, c2-maquette-tafel 5/5, pilot-173-174 17/17, ma-optionen-1219 11/11, audit12-1219 16/16.
Encore rouges : **aus-octet-global-1219 5/10** (fenêtre I148d), **ergebnis-1218 4/5** (patch 01 ci-dessous), et liste-karte-1219
8/9 (corrigé par I158d, branche `reprise/c2-seul-liste-karte-1219` @ cd916448cb, pas encore sur la tête).

## 01-ergebnis-1218-banc-hotfix7-nomme.patch (zone interdite v2/ansicht/ergebnis)
- **Cause** : **3d928b362c** (REPRISE, HOTFIX7) a créé le banc `v2/anschluss/__tests__/kopie-stand-null-1219.test.jsx`, qui importe
  l'écran Ergebnis. La liste fermée des importeurs de `ergebnis-1218.test.jsx:39-40` ne le nomme pas (5 importeurs au lieu de 4).
- **Correctif** : ce banc est ajouté par son nom exact, comme les 4 autres bancs déjà listés. L'hôte de l'app reste unique
  (V2Zwilling.jsx) et tout autre importeur reste rouge.
- **Bancs** : ergebnis-1218 4/5 → **5/5** en UTC et à Berlin. `git apply --check` OK sur 017f8de89a.
- **Contre-épreuve** : un fichier `src/__tests__/zz-ce-ergebnis.test.js` qui importe `V2Ergebniskontrolle.jsx` rend le banc ROUGE
  (fichier supprimé ensuite).
- Ce patch rend §9.4, §9.6 et §10.5 sans banc rouge (ergebnis-1218 était leur seul rouge restant).

## Constats
- §12.3 : « Meine Signale » V2 (`signaleTor.js v2MeineSignale`) rend une liste vide quand rien n'est lu. Rien n'est inventé, mais la
  liste vide ne dit pas « nicht gelesen ». C1 doit choisir : l'accepter, ou poser une clé nouvelle pour « Signale: nicht gelesen ».
- §9.1 et §9.3 : leur seul rouge est aus-octet-global-1219. Sur 017f8de89a, 48 scènes ont une empreinte différente de la référence
  (Büro · lage · 390 · hell …). Ce banc est à I148d : je n'y touche pas.
