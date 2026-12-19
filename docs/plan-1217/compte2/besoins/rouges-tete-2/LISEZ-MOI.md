# besoins/rouges-tete-2 — lot I128 C2-ROUGES-TETE-2 (compte 2, 19.12.2026)

Branche `reprise/c2-rouges-tete-2-1219`, partie de la pose n @5b7489ad20 ; contrôle final sur la tête @ee81027042.
Chaque banc est lancé seul, `--maxWorkers=1`, en UTC et en Europe/Berlin. Le code de sortie est capturé AVANT toute substitution.

> **Correction de mesure.** Une première passe écrivait `echo "… $(basename $t) EXIT=$?"`. La substitution `$(…)` remet `$?` à 0,
> donc ses « EXIT=0 » ne valaient rien : c'est ainsi que le rouge de c2-maquette-choix m'avait échappé. Tous les chiffres
> ci-dessous viennent de `lauf.sh` (`ec=$?` d'abord), avec le nombre de tests à côté.

| Banc rouge (pose n) | Cause, ligne par ligne | Propriétaire | Suite |
|---|---|---|---|
| faisable-1219 (1) | `v2/ansicht/choix/Choix.jsx:15` et `choixWelt.js:13` importent `szenario/anfrage.js` en dehors de `v2/szenario` (garde « clé AUS = app à l'octet »). | **c2** (C2-ECRAN-CHOIX, lot 26) | Correctif c2 **déjà écrit** (I51), absent de la pose : **cherry-pick** des 3 commits I51 → `d0d755fc59` (7121bcc1ab, conflit d'import résolu dans Choix.jsx), `2c2bdf90f4` (a12d5ca8f6, fiches), `0a21c0db8c` (e0241b4161, banc c2-maquette-choix). Registres `zwilling-fichen-index` et `messung-schalter-manifest --pruefen` : à jour. |
| architektur-16-1-2 (2) | relevés par I124 sur @1127c6eda2 | — | **réglés dans la tête** : 97/97 sur 5b7489ad20 et sur ee81027042, UTC = Berlin |
| chiffres-einsatz-1215 (2) | un seul rouge reproduit (UTC = Berlin) : ⑤ `_paieCode.js`, `/lohn/i` sur « signa**lOhne**Ablauf » | C1 (REPRISE C23) | **déjà réglé** par I123 `besoins/defauts-c1/01-paie-code-casse.patch` — non refait |
| kern.test « jede Datei des Kerns » (1) | l.157 épingle `[index, verdikt, vertrag, zeit]` ; A61 #121 (REPRISE) a ajouté `kern/appFaul.js` (l.8 `import { createElement } from "react"` : **un paquet dans le noyau**) et `kern/appTor.js` | C1 (REPRISE A61) ; `ansicht/ergebnis` est en zone interdite | patch `01` — **insuffisant sur ee81027042**, voir plus bas |

## Preuves — faisable (branche @0a21c0db8c)

| Banc | UTC | Berlin |
|---|---|---|
| faisable-1219 | 20/20 | 20/20 |
| ecran-choix-1219 | 15/15 | 15/15 |
| c2-maquette-choix (chromium) | 5/5 | 5/5 |

Sans `e0241b4161`, c2-maquette-choix est à 1/5 : la carte 7.5 passe par la porte et veut aussi `concept:v2_faisable_1219`.
Aucune garde n'est affaiblie : `anfrage.js` reste interdit partout hors de `v2/szenario`. Une seule exception est nommée
(`choixWelt.js`, par la porte `anfrageTor.js`), et un banc prouve qu'avec la clé AUS la carte vaut `null`.

## 01-kern-appfaul-hors-kern.patch — NON SUFFISANT sur la tête @ee81027042 (à reprendre par C1)

- **Contenu** : `kern/appFaul.js` → `ansicht/appFaul.js`. Les 6 hôtes (`tafel`, `ressourcen`, `stadt`, `pilot`, `stammqualitaet`, `ergebnis`) et le banc app-tor changent d'import. kern.test épingle `appTor.js`.
- `git apply --check` passe sur 5b7489ad20 et sur ee81027042.
- **Mesure sur ee81027042, avant → après** :

  | Banc | Avant | Après |
  |---|---|---|
  | kern.test | 19/20 | **19/20** (encore rouge) |
  | app-tor-a61, architektur, lot6-konvergenz, zeit, keine-paie, pilot-ecran, nachweis-ecran, stadt, zufuhr-a61 | verts | verts |
  | ergebnis-1218 et tafel-1219 | 4/5 et 14/15 | **mêmes rouges** : préexistants sur ee81027042, sans lien avec le patch |

  UTC = Berlin partout.
- **Pourquoi encore rouge** : sur ee81027042, C1 a complété `kern/appTor.js`. Il contient désormais `appSupabase()` (l.20-22, le client de la base). La pureté du noyau (« kein supabase ») le refuse : `appTor.js: expected [Array(1)] to deeply equal []`.
- **Conclusion** : les DEUX fichiers de la porte A61 n'ont pas leur place dans `kern/` :
  - `appFaul.js` importe react ;
  - `appTor.js` porte le client supabase.
- **Correctif à décider par C1** : déplacer `appTor.js` aussi (par exemple sous `v2/anschluss/` ou `src/lib/`). Cela touche :
  - `src/supabase.js` et `components/FaulerBildschirm.jsx` ;
  - la liste de `zeit.test` (l.333-334) ;
  - `v2Zufuhr.js`, `QuellenBand.jsx`, `SignalMarken.jsx`, `V2Krise.jsx` et les bancs A61.
  
  Épingler `appTor.js` dans kern.test sans le déplacer affaiblirait la garde : non proposé.
