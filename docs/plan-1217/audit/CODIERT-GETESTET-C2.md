# C2-CODIERT-GETESTET (I77) — 19.12.2026 · faire passer les lots du compte 2 de « codiert » à « getestet »

Branche `reprise/c2-codiert-getestet-1219`, depuis la pose n `e1a1bffb40`. Registre lu (lecture seule) :
`docs/v2-1216/REGISTRE-LIVRAISON.md` de la pose n : 60 lots, **41 « codiert »**, aucun « dokumentiert ».

## 1. Pourquoi aucun lot « codiert » ne peut monter par un banc seul
`scripts/v2-registre/registre.mjs:143-150` : l'échelle s'arrête au premier échelon manqué.
`integriert` = **tout** le code du lot dans `--prod` (défaut `origin/reprise/pose-1217-l`) ; `getestet` = au moins un banc du lot
dans `--prod` **et** aucun résultat lu rouge (`--tests`). Les 41 lots « codiert » le sont parce que leur code n'est pas dans la
pose l : **c'est la pose en production qui les fait monter**, pas un banc de plus. Ce qu'on peut fournir : les résultats (`--tests`).

Simulation (copie du script dans le brouillon, sortie jamais écrite au dépôt) avec `--prod = --integration = e1a1bffb40` :
sans `--tests` : 46 « getestet », 11 « aktiviert », 1 « integriert » (audit104, aucun banc), 2 « — ».

## 2. Les lots du compte 2 (code ajouté par COMPTE2) : 17
15 entièrement COMPTE2 + `modell` (13/20 fichiers) + `pilot` (6/7). Lots mixtes (COMPTE2 minoritaire : anschluss, ausfuehrung,
autonomie, dossier, gedaechtnis, personal, propagation, ressourcen, szenario, zeit, ziel) et lots REPRISE seuls : hors champ (compte 1).
54 bancs, chacun seul, `--maxWorkers=1`, UTC ET Europe/Berlin. 49 joués sur `e1a1bffb40` ; les 5 recalés (§3) sur la tête de la branche.

| lot | statut actuel (registre) | preuves (bancs du lot) | avec ces preuves, prod = pose n |
|---|---|---|---|
| ansicht/choix | codiert (bancs en prod 0/1) | 1/1 verts UTC+Berlin | getestet |
| ansicht/inverse | codiert (bancs en prod 0/2) | 2/2 verts UTC+Berlin | getestet |
| ansicht/karte | codiert (bancs en prod 0/2) | 1/2 verts UTC+Berlin | integriert |
| ansicht/maoptionen | codiert (bancs en prod 0/1) | 1/1 verts UTC+Berlin | getestet |
| ansicht/nutzen | codiert (bancs en prod 0/1) | 1/1 verts UTC+Berlin | getestet |
| ansicht/tafel | codiert (bancs en prod 0/2) | 2/2 verts UTC+Berlin | getestet |
| arbeit | codiert (bancs en prod 0/16) | 16/16 verts UTC+Berlin | getestet |
| audit1820 | codiert (bancs en prod 0/1) | 1/1 verts UTC+Berlin | getestet |
| bildschirme | codiert (bancs en prod 0/1) | 1/1 verts UTC+Berlin | getestet |
| kanal | codiert (bancs en prod 0/4) | 4/4 verts UTC+Berlin | getestet |
| messen | codiert (bancs en prod 0/1) | 1/1 verts UTC+Berlin | getestet |
| modell | codiert (bancs en prod 4/13) | 14/14 verts UTC+Berlin | getestet |
| pilot | codiert (bancs en prod 0/4) | 3/4 verts UTC+Berlin | integriert |
| referenzen | codiert (bancs en prod 0/1) | 1/1 verts UTC+Berlin | getestet |
| stammqualitaet | codiert (bancs en prod 0/1) | 1/1 verts UTC+Berlin | getestet |
| vergleich | codiert (bancs en prod 0/1) | 1/1 verts UTC+Berlin | getestet |
| versprechen | codiert (bancs en prod 0/1) | 1/1 verts UTC+Berlin | getestet |

**15 lots candidats « getestet »** (tous leurs bancs verts dans les deux fuseaux), dès que la pose n est en production.

## 3. Rouges trouvés et traités
Cinq bancs du compte 2 étaient rouges sur la pose n : ils figeaient un hôte à une base d'avant, et d'autres lots de la pose n ont
complété les mêmes fichiers (la base ne valait plus), ou ils attendaient un BESOIN COMPTE 1 désormais appliqué. Recalés sans
retirer d'assertion de fond :
- `vergleich-r11-1219` : un banc (`pilot-profil-1219.test.js`) importait le module → les `__tests__` ne sont pas l'app ; le motif voit
  en plus l'import nu et l'import dynamique (la mutation `vgl-app-importe` était VERTE avec le motif d'hier).
- `pilot-173-174` ② : le signal `v2_pilot_anhalten` est maintenant au plan (BESOIN appliqué par le compte 1, da6937693e) → le banc
  vérifie sa présence unique et sa forme (= `SIGNAL_ANHALTEN` : typ, nom, profil, canal, moment, frist, clé).
- `liste-karte-1219` : clé AUS = rendu de l'hôte d'aujourd'hui **sans nos quatre compléments** (retirés à la chaîne près), au lieu du
  fichier figé de d5ad28b54b ; + garde « aucune trace, autant de lignes, 4 lignes ».
- `tafel-1219`, `ma-optionen-1219` : même méthode (hôte sans nos deux compléments) ; MaHeute.jsx et App.jsx « sans trace du lot »
  (ils ont changé par d'autres lots depuis 21031e1076).
Mutations : `scripts/c2-mutation/liste-codiert-getestet-1219.mjs`, 9/9 ROUGES en UTC et en Berlin.

## 4. Restent rouges → manques
- `ansicht/karte` · `liste-karte-1219-chromium` (4/4 rouges) : le bundle de la page plante (`init_logic$17 is not a function`, ordre
  d'initialisation d'un cycle d'imports, bundle de 14 Mo par `data/backendFlag.js`) → `window.__zeigen` absent. Même défaut sur le banc
  du compte 1 `lage/__tests__/lage-voll-1218-chromium` (8/8 rouges) : défaut de la pose n, hors de nos fichiers → **BESOIN COMPTE 1**.
- `pilot` · `pilot-173-174` ① « liste exacte » : le plan pilote (`v2/pilot/plan.js`, 49 clés) devait couvrir chaque fiche
  `concept-v2-*.md` ; la pose n en porte 100 (des deux comptes). Ajouter 51 clés au plan = une décision (quelles clés le pilote
  pilote-t-il ?), pas une correction de banc → **à trancher** (C1 : le pilote couvre-t-il les clés du compte 1 ? sinon : la règle
  devient « les fiches du compte 2 »).

## 5. Registre
Le registre n'est pas modifié (généré). Le script prend une source qu'on fournit : `--tests` → patch de preuves dans
`docs/plan-1217/compte2/besoins/registre/` (`tests-c2-utc.txt`, `tests-c2-berlin.txt`, LISEZ-MOI).

## Détail des bancs

**ansicht/choix**

- `src/modules/v2/ansicht/choix/__tests__/ecran-choix-1219.test.jsx` — UTC Tests 14 passed (14) · Berlin Tests 14 passed (14)

**ansicht/inverse**

- `src/modules/v2/ansicht/inverse/__tests__/strategie-gf-1219.test.jsx` — UTC Tests 12 passed (12) · Berlin Tests 12 passed (12)
- `src/modules/v2/ansicht/inverse/__tests__/strategie-profile-1219.test.jsx` — UTC Tests 4 passed (4) · Berlin Tests 4 passed (4)

**ansicht/karte**

- `src/modules/v2/ansicht/karte/__tests__/liste-karte-1219-chromium.test.js` — UTC Tests 4 failed (4) · Berlin Tests 4 failed (4)
- `src/modules/v2/ansicht/karte/__tests__/liste-karte-1219.test.jsx` — UTC Tests 10 passed (10) · Berlin Tests 10 passed (10)

**ansicht/maoptionen**

- `src/modules/v2/ansicht/maoptionen/__tests__/ma-optionen-1219.test.jsx` — UTC Tests 11 passed (11) · Berlin Tests 11 passed (11)

**ansicht/nutzen**

- `src/modules/v2/ansicht/nutzen/__tests__/ecran-nutzen-1219.test.jsx` — UTC Tests 14 passed (14) · Berlin Tests 14 passed (14)

**ansicht/tafel**

- `src/modules/v2/ansicht/tafel/__tests__/tafel-1219.test.jsx` — UTC Tests 15 passed (15) · Berlin Tests 15 passed (15)
- `src/modules/v2/ansicht/tafel/__tests__/tafel-frische-1219.test.jsx` — UTC Tests 6 passed (6) · Berlin Tests 6 passed (6)

**arbeit**

- `src/modules/v2/arbeit/__tests__/profil-buchhaltung.test.js` — UTC Tests 6 passed (6) · Berlin Tests 6 passed (6)
- `src/modules/v2/arbeit/__tests__/profil-chefin.test.js` — UTC Tests 5 passed (5) · Berlin Tests 5 passed (5)
- `src/modules/v2/arbeit/__tests__/profil-einsatzleiter.test.js` — UTC Tests 5 passed (5) · Berlin Tests 5 passed (5)
- `src/modules/v2/arbeit/__tests__/profil-fahrgemeinschaft.test.js` — UTC Tests 5 passed (5) · Berlin Tests 5 passed (5)
- `src/modules/v2/arbeit/__tests__/profil-fuhrpark.test.js` — UTC Tests 5 passed (5) · Berlin Tests 5 passed (5)
- `src/modules/v2/arbeit/__tests__/profil-kraftstoff.test.js` — UTC Tests 5 passed (5) · Berlin Tests 5 passed (5)
- `src/modules/v2/arbeit/__tests__/profil-lnb.test.js` — UTC Tests 5 passed (5) · Berlin Tests 5 passed (5)
- `src/modules/v2/arbeit/__tests__/profil-master.test.js` — UTC Tests 5 passed (5) · Berlin Tests 5 passed (5)
- `src/modules/v2/arbeit/__tests__/profil-material.test.js` — UTC Tests 5 passed (5) · Berlin Tests 5 passed (5)
- `src/modules/v2/arbeit/__tests__/profil-projektmanager.test.js` — UTC Tests 6 passed (6) · Berlin Tests 6 passed (6)
- `src/modules/v2/arbeit/__tests__/profil-qm.test.js` — UTC Tests 5 passed (5) · Berlin Tests 5 passed (5)
- `src/modules/v2/arbeit/__tests__/profil-statistiker.test.js` — UTC Tests 5 passed (5) · Berlin Tests 5 passed (5)
- `src/modules/v2/arbeit/__tests__/profil-teamleiter.test.js` — UTC Tests 5 passed (5) · Berlin Tests 5 passed (5)
- `src/modules/v2/arbeit/__tests__/profil-unterkunft.test.js` — UTC Tests 5 passed (5) · Berlin Tests 5 passed (5)
- `src/modules/v2/arbeit/__tests__/profil-verwaltung.test.js` — UTC Tests 6 passed (6) · Berlin Tests 6 passed (6)
- `src/modules/v2/arbeit/__tests__/schalter-reinheit.test.js` — UTC Tests 7 passed (7) · Berlin Tests 7 passed (7)

**audit1820**

- `src/modules/v2/audit1820/__tests__/audit-18-20.test.js` — UTC Tests 7 passed (7) · Berlin Tests 7 passed (7)

**bildschirme**

- `src/modules/v2/bildschirme/__tests__/bildschirme-1219.test.js` — UTC Tests 12 passed (12) · Berlin Tests 12 passed (12)

**kanal**

- `src/modules/v2/kanal/__tests__/chat-ereignis-1219.test.jsx` — UTC Tests 8 passed (8) · Berlin Tests 8 passed (8)
- `src/modules/v2/kanal/__tests__/chat-ereignis-503600-pglite.test.js` — UTC Tests 8 passed (8) · Berlin Tests 8 passed (8)
- `src/modules/v2/kanal/__tests__/einmal-1219.test.js` — UTC Tests 8 passed (8) · Berlin Tests 8 passed (8)
- `src/modules/v2/kanal/__tests__/zwei-tabs-c2-server-1219-pglite.test.js` — UTC Tests 3 passed | 1 expected fail (4) · Berlin Tests 3 passed | 1 expected fail (4)

**messen**

- `src/modules/v2/messen/__tests__/nutzen-18-6.test.js` — UTC Tests 13 passed (13) · Berlin Tests 13 passed (13)

**modell**

- `src/modules/v2/modell/__tests__/audit06-1219.test.js` — UTC Tests 16 passed (16) · Berlin Tests 16 passed (16)
- `src/modules/v2/modell/__tests__/auftrag-1218.test.js` — UTC Tests 15 passed (15) · Berlin Tests 15 passed (15)
- `src/modules/v2/modell/__tests__/chiffres-1219.test.js` — UTC Tests 22 passed (22) · Berlin Tests 22 passed (22)
- `src/modules/v2/modell/__tests__/ebenen-1219.test.js` — UTC Tests 11 passed (11) · Berlin Tests 11 passed (11)
- `src/modules/v2/modell/__tests__/entscheidung-1218.test.js` — UTC Tests 14 passed (14) · Berlin Tests 14 passed (14)
- `src/modules/v2/modell/__tests__/fuenf-gruende-1219.test.js` — UTC Tests 13 passed (13) · Berlin Tests 13 passed (13)
- `src/modules/v2/modell/__tests__/lv-1218.test.js` — UTC Tests 11 passed (11) · Berlin Tests 11 passed (11)
- `src/modules/v2/modell/__tests__/parcours-concept-4-1-4-2.test.js` — UTC Tests 26 passed (26) · Berlin Tests 26 passed (26)
- `src/modules/v2/modell/__tests__/relecture-ebenen-1219.test.js` — UTC Tests 3 passed (3) · Berlin Tests 3 passed (3)
- `src/modules/v2/modell/__tests__/relecture2-modell-1219.test.js` — UTC Tests 3 passed (3) · Berlin Tests 3 passed (3)
- `src/modules/v2/modell/__tests__/ressourcen-1218.test.js` — UTC Tests 11 passed (11) · Berlin Tests 11 passed (11)
- `src/modules/v2/modell/__tests__/schalter-ebenen-1219.test.js` — UTC Tests 3 passed (3) · Berlin Tests 3 passed (3)
- `src/modules/v2/modell/__tests__/verstehen-1219.test.js` — UTC Tests 17 passed (17) · Berlin Tests 17 passed (17)
- `src/modules/v2/modell/__tests__/voreinstellung-1219.test.js` — UTC Tests 20 passed (20) · Berlin Tests 20 passed (20)

**pilot**

- `src/modules/v2/pilot/__tests__/pilot-1218.test.js` — UTC Tests 16 passed (16) · Berlin Tests 16 passed (16)
- `src/modules/v2/pilot/__tests__/pilot-173-174.test.js` — UTC Tests 1 failed | 16 passed (17) · Berlin Tests 1 failed | 16 passed (17)
- `src/modules/v2/pilot/__tests__/pilot-profil-1219.test.js` — UTC Tests 27 passed (27) · Berlin Tests 27 passed (27)
- `src/modules/v2/pilot/__tests__/population-1219.test.js` — UTC Tests 46 passed (46) · Berlin Tests 46 passed (46)

**referenzen**

- `src/modules/v2/referenzen/__tests__/referenzen20.test.js` — UTC Tests 9 passed (9) · Berlin Tests 9 passed (9)

**stammqualitaet**

- `src/modules/v2/stammqualitaet/__tests__/stammqualitaet-1219.test.jsx` — UTC Tests 18 passed (18) · Berlin Tests 18 passed (18)

**vergleich**

- `src/modules/v2/vergleich/__tests__/vergleich-r11-1219.test.js` — UTC Tests 10 passed (10) · Berlin Tests 10 passed (10)

**versprechen**

- `src/modules/v2/versprechen/__tests__/versprechen-1219.test.js` — UTC Tests 9 passed (9) · Berlin Tests 9 passed (9)
