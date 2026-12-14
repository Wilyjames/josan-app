# Lot R · tranche 2 sur 8 : plus aucun rouge (13.12.2026)

Branche `z1/rouge-t2-1213`, partie de `z1/zwilling-fusion-1213` @ f8a23b79e8.
Liste : `git ls-tree -r --name-only 60650ad04d | grep -E '\.test\.(js|jsx|mjs|ts|tsx)$' | grep -v browser | sort | split -n l/8 -d` → `sh_02`, **1305 fichiers**.
Commande : `TZ=<fuseau> npx vitest run <50 fichiers> --exclude '**/*-browser.test.*' --exclude '**/browser/**'`, 27 paquets, d'abord UTC puis Europe/Berlin, l'un après l'autre (jamais en parallèle).

## 1. Rouges trouvés (premières passes)

| fichier | fuseau | test | cause |
|---|---|---|---|
| `src/__tests__/rappels-1114/p72-d1-20-avis-sans-destinataire.test.js` | UTC seulement | beforeAll (5 tests sautés) | « TZ=Europe/Berlin attendu (décalage mesuré 0 min) ». Le joueur du Drehbuch (`scripts/v10/lauf4/banc/spieler.mjs:92`, `zeitzonePruefen`) exige Europe/Berlin : les gestes portent l'heure de Berlin (« 2026-11-26T12:30 »). Le banc ne posait pas le fuseau. Même cause que M9 le 01.12 (rueckweg-im-passage, m4-rejeu-des-presumes). |
| `src/__tests__/ma-erreichbarkeit/lot-d4-kosten-pglite.test.js` | Berlin, 1re passe | « coût borné 350 cellules × 3000 antraege : le filtre en moins de 300 ms » | 356,9 ms sous charge (un autre banc tournait à côté). Rejoué SEUL 4 fois (2 UTC, 2 Berlin) : vert les 4 fois. Délai sous charge, prouvé ; aucune borne touchée. Vert dans les deux passes finales. |
| `src/__tests__/parcours-015-1111/garde-p015.test.js` | les deux | « LE CAS RÉEL : ce banc-ci, lancé sous lanceur-sur.sh … passe la garde » | Garde voulue : ce banc doit tourner sous `scripts/profils-1111/lanceur-sur.sh` (proxy-piège, aucune variable Supabase). Pas une faute du code. |
| `src/__tests__/parcours-015-1111/tl-abwesenheiten-schirm.test.js` | les deux | beforeAll : « [garde p015] REFUS » | Banc navigateur : même garde (lanceur-piège exigé). |
| `src/__tests__/parcours-015-1111/tl-antraege-schirm.test.js` | les deux | beforeAll : « [garde p015] REFUS » | Idem. |
| `src/__tests__/profils-1111/verw-c-sondes.rouge.test.js` | les deux | beforeAll : « pas de dist construit AVANT vitest (SONDES_DIST) » | Garde voulue : sous le piège, avec un dist construit avant vitest (comme la porte `scripts/porte-rendu.mjs` ⑤ le fait). |

Les quatre gardes ne sont **ni sautées ni affaiblies**. Ces bancs ont été joués comme la maison les joue (`scripts/porte-rendu.mjs` ⑤) :
`TZ=<fuseau> SONDES_DIST=$PWD/dist env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY scripts/profils-1111/lanceur-sur.sh node node_modules/vitest/vitest.mjs run <les 4>`
(dist construit par le démarrage de session avec des adresses factices).
Résultat : **UTC 4 fichiers, 30/30 verts, « tentatives sortantes : 0 » ; Berlin 4 fichiers, 30/30 verts, « tentatives sortantes : 0 »**.

## 2. Corrections

| fichier:ligne | correction | sha |
|---|---|---|
| `src/__tests__/rappels-1114/p72-d1-20-avis-sans-destinataire.test.js:26` | `import { berlinZurueck } from "../lauf4/_berlin.js"` en PREMIER : pose Europe/Berlin avant que le joueur ne lise une date (le joueur exige Berlin par conception) | 43dcc65f06 |
| même fichier, `afterAll` (l. 156) | `berlinZurueck()` : le fuseau d'avant le banc est rendu | 43dcc65f06 |

Le banc était faux, pas le code : il dépendait du fuseau de la machine alors que son joueur exige Berlin. Rien de ce qu'il prouve ne change (mêmes 5 clauses). Rejoué seul : 5/5 UTC, 5/5 Berlin. Aucun autre banc ne cite ce fichier (grep). Aucun fichier de `src/` hors bancs, aucune paie, aucune clé, App.jsx intouché.

## 3. Ce qui reste

- **Aucun rouge.**
- Sautés connus, préexistants, non créés par ce lot (signalés, pas touchés) :
  - `src/__tests__/qcm/mska-heute-und-naechste-schicht.test.js` : 2 `it.skip` (« die Schale liest die Karte … », « der NEUE Block … ») — le bloc « Heute » de `MaSchlank.jsx` n'a jamais été posé (écrivain unique M4) ; à reprendre avec la MA-App.
  - `src/__tests__/perf-0511/diagnose-register-projektion-lecteurs.test.jsx` : 1 `it.skip` « connu-limité » (limites documentées de l'outil).
  - Les 7 autres sautés sont les clauses des 4 bancs gardés quand la garde refuse ; sous le piège, ils passent tous (30/30).

## 4. Compteurs finaux (HEAD 43dcc65f06, liste entière)

| passe | fichiers | tests | verts | rouges | sautés |
|---|---|---|---|---|---|
| UTC, commande du lot | 1305 | 8443 | 8432 | 1 (garde p015 « cas réel ») | 10 |
| Berlin, commande du lot | 1305 | 8443 | 8432 | 1 (idem) | 10 |
| UTC, les 4 gardés sous lanceur-sur.sh | 4 | 30 | 30 | 0 | 0 |
| Berlin, les 4 gardés sous lanceur-sur.sh | 4 | 30 | 30 | 0 | 0 |

Donc : 1301 fichiers verts à la commande du lot dans les deux fuseaux, et les 4 fichiers gardés verts dans les deux fuseaux quand ils tournent sous le piège exigé par leur garde.
Premières passes (avant correction) : UTC 8427/8443 verts, 1 rouge + p72 tombé en beforeAll ; Berlin 8431/8443 verts, 1 rouge de délai (lot-d4) + le cas réel p015.
