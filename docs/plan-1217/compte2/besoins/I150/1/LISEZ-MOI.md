# 1 — kern.test « jede Datei des Kerns » (19/20 → 20/20)

**Cause** sur 492ef8c0d9, relevée par `reinheit` :
- `kern/appTor.js` donne « nennt supabase » : il contient `appSupabase()` et la clé `supabase`, sans aucun import ;
- `kern/appFaul.js` donne « Paket react ».

La porte A61 (QUELLEN #121, DOSSIER) n'appartient pas au noyau. Le patch 01 de `besoins/rouges-tete-2`, qui ne déplaçait que appFaul, ne suffit plus.

**App.jsx n'importe aucun des deux fichiers** (`git grep`). Aucun fichier de renvoi n'est donc nécessaire, et App.jsx reste à 0 ligne.

## (a) — RECOMMANDÉ — `01a-kern-porte-vers-src-app-tor.patch`

`git mv src/modules/v2/kern/app{Tor,Faul}.js → src/app-tor/`. Seuls les spécificateurs d'import et les mentions de chemin changent ; aucun code ne change.

**Importeurs mis à jour** (tous ceux du `git grep`) :
- l'app (déposants) : `src/supabase.js`, `components/FaulerBildschirm.jsx`, `lib/rechte.js`, `lib/fixProfileSicht1216.js`, `lib/vernetzung/ausfuehren.js` (zone vernetzung : une ligne d'import), `lib/v2Zufuhr.js` (commentaire seulement) ;
- la V2 : `anschluss/QuellenBand.jsx`, `anschluss/SignalMarken.jsx`, `ansicht/V2Krise.jsx`, `ansicht/ausfuehrung/V2Ausfuehrung.jsx`, `ansicht/entscheidung/EntscheidungAnlegen.jsx`, `ansicht/pilot/V2Pilot.jsx`, `ansicht/zwilling/ReelModi.jsx` ;
- les 7 hôtes `appFaul` : `ergebnisHost` (zone interdite : une ligne d'import), `fristenHost`, `pilotHost`, `nachweisHost`, `stadtHost`, `stammHost`, `tafelHost`.

**Les gardes sont resserrées, aucune n'est affaiblie.** Les déposants n'importent plus RIEN de v2 :
- `zeit.test` V2_HOSTS : les 5 entrées `kern/appTor.js` sont retirées ;
- `lot6-konvergenz-1218` : les 4 entrées PUR_NAMENTLICH « kern » et le filtre DEPOSANTS→`/v2/kern/` sont retirés. Le banc exige maintenant :
  - chaque déposant a 0 ligne v2 et exactement un `from ".../app-tor/appTor.js"` (ausfuehren.js est ajouté) ;
  - `appFaul.js` n'importe que `react` et `./appTor.js` ;
  - la porte n'importe rien.

**keine-paie.test.js** passe de 460 à 458 tests : il crée un test par `.js` sous v2/, et les deux fichiers en sortent. Leur contrôle de paie reste fait, par chemin exact, dans `app-tor-a61-1219` ① (`paieSpur` sur `src/app-tor/appTor.js` et `appFaul.js`, 5/5).

**Bancs (configuration finale, 86 bancs × UTC/Berlin)** :

| Banc | Tests | Résultat |
|---|---|---|
| kern | 20 | vert |
| architektur-16-1-2 | 97 | vert |
| lot6-konvergenz | 10 | vert |
| zeit | 33 | vert |
| app-tor-a61 | 5 | vert |
| keine-paie | 458 | vert |
| zufuhr-a61, a61-porte-dossier, pilot-* (profil, ecran, karte-neu, a31, p3), maquettes nutzen/pilot, zwilling-403, krise-selbst, hôtes stadt/nachweis/stamm/fristen | — | verts |

Les rouges restants sont tous identiques sur la tête nue (voir le LISEZ-MOI parent). Le patch s'applique sur la tête, et sur 7077bda172 (keine-paie-jsx 80 + 5 it.fails, vert).

**`01b-montages-chemins-app-tor-apres-3.patch`** : à appliquer seulement si `3/01` est posé. Deux entrées de la liste nommée citent la ligne exacte `import { appTorTeil } from "../kern/appTor.js"` (QuellenBand A61 85e604e10d, V2Krise C·C b9dfe05d60). L'addendum les fait suivre vers `../../../app-tor/appTor.js`.

## (b) — exemption, déconseillée — `02-forme-b-exemption-nommee.patch`

Le banc kern.test seul est modifié :
- `AUSNAHMEN` nomme `appTor.js` et `appFaul.js` par chemin exact, chacun avec son verdict exact ;
- toute autre impureté reste rouge ;
- aucun fichier du noyau ne doit les atteindre.

Contre-épreuve : un `import "react"` ajouté à appTor.js rend le banc rouge (19/20). Résultat : 20/20, UTC = Berlin.
