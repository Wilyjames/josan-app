# A61 — coupes par propriétaire, part DOSSIER (A2 + Lot E) : analyse avant la porte

Relevé sur `453bb89053` (pose-1218-n-essai, fusion 112) avec le traceur de QUELLEN
(`src/modules/v2/__tests__/_paieSpur.js`, branche `reprise/quellen-a61-1219`). Ce traceur s'arrête au NOM d'un fichier de paie
et ne l'ouvre jamais. Aucun fichier de paie n'a été ouvert pour cette analyse : les arêtes vers la paie sont citées par leur nom.

Fichiers concernés, tous à DOSSIER :
- `ansicht/entscheidung/EntscheidungAnlegen.jsx` (A2) ;
- `ansicht/ausfuehrung/V2Ausfuehrung.jsx` (Lot E, A44-E) ;
- `ansicht/zweiter/V2Zweiter.jsx` et `zweiterStand.js` (A32, be1e8b1155), montés par `ausfuehrungDazu`.

## 1. Les arêtes, import direct par import direct

Légende :
- **rouge** = l'import atteint la paie (36 fichiers par backendFlag, ou 1 par lohnKontoProfile) ;
- **ok** = l'import est propre.

### EntscheidungAnlegen.jsx

| import | état | chaîne | ce que l'écran en fait VRAIMENT |
|---|---|---|---|
| `supabase.js` (dyn) | rouge | supabase → data/backendFlag → lib/lohnEntscheide1111 | `rpc(name, args)` seul : `{ data, error }` → `{ fehler, code }`. Rien d'autre du client. |
| `lib/rechte.js` | rouge | rechte → lib/lohnKontoProfile (et rechteKatalog → roles → lohnKontoProfile) | `hatRecht("ansicht.entscheidungen") === true` : **un booléen** pour le profil courant. |
| `lib/vernetzung/ausfuehren.js` | rouge | ausfuehren → vernetzung/ereignis → supabase → backendFlag ; et pontHoerer → pont → pont.gen → dokumentation/repository → dokumentation/buecher/lohn.js | `stufeHandeln(a)`, `neinSagen(a, grund, AUFTRAG_PORTEN)` : **deux gestes** de l'exécuteur unique. |
| `zwillingRegler/freigabe1216.js` | **rouge, absent du relevé A61** | freigabe1216 → data/backendFlag → lohnEntscheide1111 (aussi par zwillingRegler/stand.js → backendFlag) | `zwillingBuero()` : **un booléen ou null** (profil du bureau, session MA = non). |
| `lib/vernetzung/gesten.js` | ok | — | `gestenAlle()` |
| `dossier/speicher.js`, `./schalter.js`, `./modell.js`, i18n, premium/Teile | ok | — | — |
| `anschluss/appStand.js`, `anschluss/echt.js` (dyn) | ok | — | la lecture partagée |

### V2Ausfuehrung.jsx

| import | état | chaîne | ce que l'écran en fait VRAIMENT |
|---|---|---|---|
| `supabase.js` (dyn) | rouge | comme ci-dessus | `rpc(name, args)` seul. Il est aussi transmis à `V2Zweiter` (`rpc={ECHTE_DIENSTE.rpc}`). |
| `lib/vernetzung/ausfuehren.js` | rouge | comme ci-dessus | `jaSagen(a, {}, P)`, `neinSagen(a, "", P)`, `rueckgaengigMachen(a, {}, P)`, et `AUFTRAG_PORTEN.lesen({ p_status: ["ausgefuehrt"] })` : **trois gestes et une lecture**. |
| `zwillingRegler/freigabe1216.js` | **rouge** (import posé par A44-E, n°105, après le relevé e19e77461b) | comme ci-dessus | `zwillingBuero` est passé en `buero` seulement si `fix:v2_dossier_garde_1219` est AN. |
| `ansicht/zweiter/V2Zweiter.jsx`, `zweiterStand.js` | rouge | zweiterStand → lib/rechte → lohnKontoProfile ; et zweiterStand → lib/fixProfileSicht1216 → lib/roles → lohnKontoProfile | `zweiterSichtbar({ karte })` = **un booléen** : `hatRecht("ansicht.entscheidungen", profile)` plus les profils du compte. |
| gesten.js (`gesteVon`), speicher.js, ./schalter, ./stand, zweiTabs1218/schalter, zweiTabs1218/rueckRecht, i18n, Teile | ok | — | — |

## 2. Ce dont les écrans ont VRAIMENT besoin : une porte de 8 fonctions

Aucun des deux écrans n'a besoin des modules eux-mêmes, seulement des réponses suivantes :

```
rpc(name, args)          → { data, error }        // supabase.rpc, rien d'autre
recht(name)              → true | false           // hatRecht(name) du profil courant
buero()                  → true | false | null    // zwillingBuero()
zweiterSichtbar(karte)   → true | false           // ou recht + profile, si QUELLEN préfère des primitives
stufeHandeln(a)          → résultat de l'exécuteur
jaSagen(a) / neinSagen(a, grund) / rueckgaengigMachen(a)   // AUFTRAG_PORTEN déjà lié dans la porte
auftraegeLesen(filtre)   → liste | null           // AUFTRAG_PORTEN.lesen
```

`ECHTE_DIENSTE` existe déjà dans les deux écrans, et les bancs injectent leurs propres services de même forme. La coupe consiste
donc à remplacer les imports rouges par `import { appTor } from "../../kern/appTor.js"` et à remplir `ECHTE_DIENSTE` depuis la
porte. Le rendu, les gardes et les textes ne changent pas.

## 3. Ce que la porte doit garantir pour que clé AUS = octet

- **Porte non posée** (tôt au démarrage, ou dans un banc) : chaque fonction répond comme aujourd'hui en cas d'échec.
  - `rpc` → `{ fehler: true, code: "" }` ;
  - `recht` → false, `buero` → null ;
  - les gestes → `{ lief: false }`.
  - Aujourd'hui, `entscheidungDazu` rend `null` si `recht` lève une exception : ce comportement reste.
- **Toutes les clés AUS** :
  - `anlegenAn` / `v2AusfuehrungAn` rendent `null` avant tout appel ;
  - `gardeBuero` rend `undefined` (la règle F50 seule).
  - La porte n'est pas lue avant que la clé soit vérifiée : le banc doit le montrer avec une porte qui lève à chaque appel.
- **Qui pose la porte** : un fichier HORS V2, déjà chargé au démarrage, et PAS un fichier épinglé (App.jsx exclu). C'est la
  question ouverte pour QUELLEN.

## 4. Cliquet : couper les trois arêtes demandées ne suffit pas

Si l'on coupe seulement `supabase`, `rechte` et `ausfuehren`, les deux .jsx **restent rouges** :
- EntscheidungAnlegen garde `freigabe1216` ;
- V2Ausfuehrung garde `freigabe1216` et `V2Zweiter` / `zweiterStand`.

Ils ne quitteraient donc pas `ROUGE_JSX_19_12`. Pour que le cliquet rétrécisse, il faut aussi couper :
- **(a) `freigabe1216.js`**, par la porte (`buero`). Ou bien en rendant `freigabe1216` lui-même propre : remplacer
  `schalterAn` de `data/backendFlag` par le lecteur pur `lib/schalterKarte` (0 paie), et faire de même pour
  `zwillingRegler/stand.js`. Mais `freigabe1216` et `stand.js` appartiennent à zwillingRegler, pas à DOSSIER : c'est le choix de COORD.
- **(b) `zweiterStand.js`** (A32, DOSSIER) : `recht` et le profil par la porte. Cela soigne aussi le seul `.js` rouge de V2
  (règle dure de keine-paie) et `V2Zweiter.jsx`.

Avec (a) et (b), quatre fichiers sortent de la liste : `EntscheidungAnlegen.jsx`, `V2Ausfuehrung.jsx`, `V2Zweiter.jsx` et
`zweiterStand.js`.

## 5. Ordre proposé, après livraison de `kern/appTor.js`

1. Écrire les bancs d'abord. Ils prouvent :
   - clés AUS : porte jamais lue, le DOM est le même qu'avant ;
   - porte absente : rendu identique à « échec réseau » ;
   - mêmes appels, dans le même ordre, avec les mêmes arguments.
2. EntscheidungAnlegen, puis V2Ausfuehrung et zweiter.
3. Retirer les 3 ou 4 entrées de `ROUGE_JSX_19_12`. C'est le cliquet qui l'exige : une entrée guérie fait échouer le banc.
4. Bancs `a2`, `a44`, `ausfuehrung-e`, `speicher-r6`, `stufe-v1`, `zeit`, `keine-paie`, en UTC et en Europe/Berlin ; build factice.
