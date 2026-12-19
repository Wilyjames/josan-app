# besoins/I146b — C2-FAUX-VERT-A61 (compte 2, 19.12.2026) : BESOIN COMPTE 1

## chromium-garde.patch — la garde commune A61 dans `src/__tests__/mod-gemeinsam-1111/_chromium.js`

`_chromium.js` appartient au compte 1 : ses derniers commits sont REPRISE, dont `b8cee05d40`. Le patch ne l'applique donc
pas ici. Base du patch : `reprise/pose-1218-n-essai` @ `9cceb27ef3`, `git apply --check` OK.

**Le problème.** Depuis A61, les écrans V2 montés par `kern/appFaul.js` (tafel, nachweis, stadt, pilot, stammqualitaet,
fristen, ergebnis) cherchent `faul` et `h` dans `kern/appTor.js`. EntscheidungAnlegen et V2Ausfuehrung y cherchent
`hatRecht`, V2Pilot y cherche `meineProfile`. Ce sont des modules de l'app qui les déposent : `FaulerBildschirm.jsx`,
`rechte.js` et `fixProfileSicht1216.js`. Si une scène `buendeln` ne charge pas ces modules, la porte reste vide :
l'écran rend `null` et le banc passe au VERT À TORT.

**Ce que fait le patch** (sur le banc seulement ; l'app n'est pas touchée) :

1. `a61Wache` est un greffon rolldown ajouté à `einSkript`, donc à `buendeln` et à tous les harnais qui passent par
   `einSkript`. Il instrumente `appTor.js` DANS LE SCRIPT ASSEMBLÉ. À la première lecture vide de `faul`, `h`, `hatRecht`
   ou `meineProfile`, il écrit `console.error("[A61] porte vide : <clé>")` et ajoute la clé à `window.__a61Leer`.
   Si `appTorTeil` change de texte, le greffon lève une erreur : la garde ne peut pas se taire sans bruit.
2. `a61Bewachen(browser)` est appelé par `chromiumOeffnen()`. Il écoute chaque page de ce navigateur et réagit ainsi :
   - le message va dans `page.fehler`, quand la page en a un ;
   - `ctx.close()` et `browser.close()` échouent et donnent la liste des clés vides.

   Un banc dont la porte est vide rougit donc sans changer une ligne de son texte. Cela vaut aussi pour un banc qui ne
   vérifie pas `page.fehler` : son `afterAll(browser.close)` échoue.
3. Pour une contre-épreuve voulue, la scène pose `window.__a61LeerErlaubt = true` avant le script, et la garde se tait.
4. `?worker&url` : la forme existante `\?(url|raw|worker|inline)(&|$)` couvre déjà « ?worker&url ». Le banc ④ le
   prouve, et aucun changement n'a été nécessaire.

**Remède dans une scène qui rougit** (comme `49fa1c7e93` / I149 `b0c9bbfc60`) :

    import * as __torFaul from "src/components/FaulerBildschirm.jsx"; import * as __torRechte from "src/lib/rechte.js";
    import * as __torProfile from "src/lib/fixProfileSicht1216.js";
    import { appTorSetzen as __torSetzen, appTorTeil as __torTeil } from "src/modules/v2/kern/appTor.js"; import { createElement as __torH } from "react";
    __torSetzen({ faul: __torFaul.default, h: __torH, hatRecht: __torRechte.hatRecht, meineProfile: __torProfile.meineProfile });
    window.__porteLeer = () => ["faul", "h", "hatRecht", "meineProfile"].filter((k) => typeof __torTeil(k) !== "function");

puis, dans le test : `expect(await page.evaluate(() => window.__porteLeer())).toEqual([])` et « écran monté non vide ».

**Banc du patch** : `src/__tests__/mod-gemeinsam-1111/a61-garde-1219.test.js`. Dans l'arbre patché, UTC et Berlin :
**6/6**, chaque fichier seul, `--maxWorkers=1`.

| | scène | attendu | obtenu |
|---|---|---|---|
| ① contre-épreuve | SANS FaulerBildschirm (appFaul + petit écran) | `__a61Leer` = [faul, h], écran vide, `page.fehler` porte les deux messages, `ctx.close()` **rejette** | ✔ |
| ① bis | sans rechte.js ni fixProfileSicht1216.js | `appHatRecht` = false, `appMeineProfile` = [] (fermé), `ctx.close()` **rejette** sur hatRecht ; meineProfile | ✔ |
| ② remède | porte remplie explicitement | aucune lecture vide, écran « montiert » non vide, `ctx.close()` passe | ✔ |
| ③ contre-épreuve voulue | `window.__a61LeerErlaubt = true` | la garde se tait (écran vide : le faux vert d'avant) | ✔ |
| ④ ?worker&url | `import w from "./x.js?worker&url"` | module vide, assemblage sans `__buendelFehler` | ✔ |
| ⑤ app intacte | `kern/appTor.js` du dépôt | porte vide → null / false / [] sans console ; aucune instrumentation dans le fichier | ✔ |

**Contre-épreuve sur un vrai banc.** La scène est `c2-maquette-pilot.test.jsx` dans son état de la tête, à laquelle on a
retiré seulement `import * as __torFaul from "src/components/FaulerBildschirm.jsx"`. On joue le test « profil Disposition :
l'écran n'existe pas » (`-t`) :
- **sans** la garde, il est VERT en UTC et en Berlin : l'écran est absent parce que la porte est vide, pas parce que la règle
  de profil le cache. C'est exactement le faux vert ;
- **avec** la garde, il est ROUGE en UTC et en Berlin, avec « [A61] ctx.close : porte A61 vide dans la scène (écran monté
  vide, faux vert) ».

**Non-régression avec la garde** (UTC et Berlin, chaque fichier seul) : zwilling-suite-1218-chromium 5/5,
c2-maquette-tafel 5/5, hf-lesbar klick-rest-1215 16/16, zwilling-graphe-1219 4/4.

**Effet sur les bancs existants.** Une sonde équivalente a été passée sur les 112 bancs que la fermeture d'imports relie à un
consommateur de la porte, ou que le BILAN a retirés (annexe D). La garde rougirait exactement les bancs où cette sonde a vu
une lecture vide. Il n'y en a AUCUN sur `9cceb27ef3` (voir `docs/plan-1217/compte2/audit/FAUX-VERT-A61.md`). Le patch ne
rougit donc aucun banc aujourd'hui ; il empêche un faux vert DEMAIN.

**Limite.** Les bancs « serveur vite » (une page .html servie par `createServer`) ne passent pas par `einSkript`, donc la
garde ne les couvre pas. Leur page charge l'app ou ses modules, ce qui remplit la porte (la sonde a vu des dépôts sur chacun
d'eux). Aucun d'eux n'a lu une porte vide.
