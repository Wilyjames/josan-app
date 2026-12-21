# C2-BUEHNE-KERN (I158h, 19.12.2026) — des bancs c2 sans la paie

Le problème : `src/__tests__/c2-echt-r-serie-1219/_buehne.jsx` monte les écrans V2. En l'important, un banc charge la paie :
`components/FaulerBildschirm.jsx` → fehlerKlartext → rechteKatalog → `lib/roles.js` → `lib/lohnKontoProfile.js`, puis
`lib/lohnEntscheide1111.js` ; et aussi `lib/woche.js`, `lib/lohn.js`. Depuis la règle C1 07:44Z, un banc qui lit la paie est refusé
(preuve : `scripts/paie-garde.wache.mjs`, sur reprise/c-paie-scripts-1219).

## La solution commune : `_buehneKern.js`

`src/__tests__/c2-echt-r-serie-1219/_buehneKern.js` contient les aides **pures** de `_buehne.jsx`, sans aucun import de l'app.
Ses seuls imports sont `node:fs` et `node:path` :

| Export | Ce que c'est |
|---|---|
| `ECHT` | `"concept:v2_echte_daten_1217"` |
| `KOPIE_SPUR` | les marques de la Kopie |
| `text(html)` | le texte lisible d'un HTML rendu |
| `kopieMarken(html)` | les marques de Kopie présentes |
| `a61AusText(wurzel?)` | la porte A61 lue **sur le texte** de `components/FaulerBildschirm.jsx` → `{ A61: { faul }, faulImTor }`, même verdict « function » que `_buehne.jsx` |

`ECHT`, `KOPIE_SPUR`, `text` et `kopieMarken` sont une copie exacte du texte de `_buehne.jsx`. Le banc
`_buehneKern.test.js` le vérifie bloc par bloc ; il rougit dès qu'une des deux copies change.

`_buehne.jsx` (fichier c2, f371384751) reste **tel quel** : ses importeurs ne changent pas.

Preuve : `_buehneKern.test.js`, 9/9 en UTC et en Berlin, sous wache → `[wache] 266 lectures, 0 paie`.

```js
import { text, kopieMarken, KOPIE_SPUR, ECHT, a61AusText } from "../c2-echt-r-serie-1219/_buehneKern.js";
const { A61, faulImTor } = a61AusText();
```

## Quand prendre quoi

1. **Le banc rend lui-même son composant** (`renderToStaticMarkup(h(MonEcran, { r }))`) et n'a besoin que de lire le HTML et de
   chercher la Kopie : prends `_buehneKern.js`. N'importe ni `_buehne.jsx` ni `anschluss/__tests__/_rechte.js`.
   - Pour un profil : si le lecteur juge par `rechtOderListe1219(recht, profil, liste)`, il suffit de ne pas mettre
     `fix:rollen_recht_1219` dans la carte du banc. Le droit se juge alors par `liste.includes(profil)` (lib/rollenRecht1219.js:22),
     sans table ni `alsProfil`.
   - Exemples : I158g, `c2-r25-r44-echt-1219/echt-r25-bezahlt-1219.test.jsx` et `c2-i161d-1219/echt-r57-tausch-1219.test.jsx`.
2. **Le banc doit monter les écrans de `_buehne.jsx`** (`zeigen`, `SCHIRME`, `karte`, Lage, Vergleich, Krise…) ou importer
   `lib/rechte.js`, `lib/roles.js` ou `components/FaulerBildschirm.jsx` : `_buehneKern.js` ne suffit pas. Prends la voie d'I148 :
   un `vi.mock` de chaque module de paie atteint, avec les **noms d'export relevés chez les importeurs** (jamais en ouvrant le
   fichier de paie). Noms relevés le 19.12.2026 sur b11f5dfc1a, par `git grep` avec les pathspecs PAIE_AUSSCHLUSS :

   ```js
   vi.mock("../../lib/lohnKontoProfile.js", () => ({          // rechte.js:15, roles.js:1
     kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));
   vi.mock("../../lib/lohnEntscheide1111.js", () => ({        // backendFlag.js:413, lnAbgleich.js:28, lnOptimierung.js:38,
     lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "",  //   zeitbefund/istDurchfuehrung.js:13, istSchritte.js:14, zeiterfassung.js:28
     lohnEntscheideQuelle: () => {} }));
   vi.mock("../../modules/lohn/lohnGruppeQuelle.js", () => ({ // backendFlag.js:413
     lohnGruppeQuelleSetzen: () => {} }));
   ```

   - Le chemin de `vi.mock` est relatif **au banc** : adapte `../../` à son dossier.
   - Un `vi.mock` avec fabrique ne lit pas le fichier réel. Le surveillant le prouve : lance toujours le banc sous wache.
     Si un autre fichier de paie apparaît (`garde de paie : lecture refusée (X)`), relève ses noms d'export chez ses importeurs
     (git grep avec PAIE_AUSSCHLUSS) et ajoute son `vi.mock`. N'ouvre jamais X.
   - Essayé le 19.12 à 08:2xZ sur b11f5dfc1a, sous wache. `import { A61, faulImTor } from "./_buehne.jsx"` avec ces trois mocks
     donne 1/1, `[wache] 629 lectures, 0 paie`. Sans le mock de `lohnGruppeQuelle.js` : `garde de paie : lecture refusée
     (lohnGruppeQuelle.js)`. Avec le seul mock de `lohnKontoProfile.js` (I158g) : refus sur `lohnEntscheide1111.js`. Il faut les trois.
3. **Un `git grep` dans un banc** prend toujours les pathspecs `PAIE_AUSSCHLUSS` complets, en copie exacte de
   `docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs:15`, jamais le seul `:!*lohn*`. Un parcours de `src/` teste le nom
   (`PAIE_NAME`, même fichier, l.18) **avant** `readFileSync`.

## Le contrôle à lancer avant chaque PRÊT

```sh
W=$SCRATCH/wache; mkdir -p $W
git show 6389f71fe3:scripts/paie-garde.mjs > $W/paie-garde.mjs
git show 6389f71fe3:scripts/paie-garde.wache.mjs > $W/paie-garde.wache.mjs
for tz in UTC Europe/Berlin; do TZ=$tz node --import $W/paie-garde.wache.mjs node_modules/.bin/vitest run <banc> --maxWorkers=1; done
```

Cite dans le PRÊT la ligne `[wache] N lectures, 0 paie` de chaque banc, en UTC et en Berlin.
