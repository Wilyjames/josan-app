# BESOIN COMPTE 1 · paie-jsx — couper les chaînes des écrans V2 (.jsx) vers la paie

Écrit par C2-PAIE-JSX (compte 2, lot interne I40), le 19.12.2026. Rapport complet : `docs/plan-1217/audit/PAIE-JSX.md`.
Base de preuve : `reprise/c2-paie-jsx-1219` (issue de `origin/reprise/c2-integration-1219` @ 3fe2e0148c). Chaque patch passe
`git apply --check` sur cette branche, et les patchs 1 et 2 s'appliquent ensemble.
Aucun fichier de paie n'est ouvert ni modifié. Aucune garde n'est relâchée. `kern/__tests__/reinheit.js` n'est pas touché.

Le banc qui suit tout cela : `src/modules/v2/__tests__/keine-paie-jsx-1219.test.js` (aide `_reinheitJsx.js`). Il contient :
- une garde : chaque sortie est connue et rangée dans un tuyau ;
- A : aucune sortie posée par un fichier du compte 2 ;
- B : un `it.fails` par tuyau du compte 1, avec le nombre d'écrans qu'il entraîne.

## Ordre d'application, classé par écrans .jsx libérés

| ordre | patch | coupe | écrans libérés | fichiers du compte 1 touchés |
|---|---|---|---|---|
| 1 | `1-c2-sorties-faul-supabase.patch` | les 6 dernières sorties du compte 2 (5 hôtes → FaulerBildschirm, ReelModi → supabase.js) | **11** cas A (toutes les sorties c2) | `src/components/FaulerBildschirm.jsx` +1 ligne en fin, `src/supabase.js` +1 ligne en fin, 2 ports nouveaux dans `src/lib` |
| — | (tuyaux racines T2 et T3) | pas de voisin pur possible : voir §3 | T2 : 20, T3 : 8 | — |
| 2 | `2-lage-port-T4.patch` | T4 leitstandPremium/modell → woche.js | T4 : **2** (V2LageKopf, V2LageVoll) | `leitstandPremium/modell.js` +1 ligne en fin, `src/lib/lageRechnenPort.js` nouveau |
| 9 | `9-keine-paie-jsx-DERNIER.patch` | étend `keine-paie.test.js` aux `.jsx` | — | — |

« Écrans libérés » = écrans d'où disparaît la sortie du tuyau. Aucun écran ne devient TOUT À FAIT propre tant que T1
(QuellenBand, 47 écrans) et le tronc (T2, T3) restent ouverts.

## 1-c2-sorties-faul-supabase.patch : à appliquer maintenant
Le compte 2 ne peut pas couper seul les 6 dernières sorties : l'inscription doit vivre dans un fichier du compte 1. Le patch
reprend le modèle qui existe déjà avec `lib/akteurKarte.js`, où verlauf.js pose son lecteur.
- `src/lib/faulKarte.js` (nouveau, n'importe que react) : son `faul(lade, { still })` délègue au vrai `faul`, appelé au premier
  rendu puis gardé. `FaulerBildschirm.jsx` s'y inscrit par 1 ligne en fin de fichier. Non inscrit : rien n'est rendu.
- `src/lib/supabaseKarte.js` (nouveau, sans import) : `supabaseHolen()` rend `{ supabase }`, la même forme que
  `await import("…/supabase.js")`. `src/supabase.js` s'y inscrit par 1 ligne en DERNIÈRE position (aucune ligne citée ne bouge).
- Hôtes c2 `fristenHost`, `nachweisHost`, `stammHost`, `tafelHost` et `pilotHost` : seule la ligne d'import change.
  `ReelModi.jsx` : l'import est ajouté sur une ligne existante, et `await supabaseHolen()` remplace `await import(supabase.js)`.
- Bancs c2 ajustés :
  - `zwilling-403-c2-1219` accepte les deux formes ;
  - l'aide `_c2-maquette-gemeinsam.js#vorbereiten` charge le filet comme `main.jsx:57`, par un import NOMMÉ. Un import nu est
    retiré du paquet par le tree-shaking, et l'inscription ne se fait plus : piège vérifié par une sonde Chromium ;
  - `keine-paie-jsx-1219` : `A_OFFEN` vidé, donc les 11 cas passent en `it`.
- Preuves (UTC et Europe/Berlin, chaque fichier seul) :
  - `src/lib/__tests__/faul-karte-gleich-1219.test.jsx` 10/10 : même HTML que FaulerBildschirm#faul, préchargé ou non, pour
    `still` à true, false ou absent ; même module ; non inscrit → rien ;
  - `src/lib/__tests__/supabase-karte-gleich-1219.test.js` 5/5 ;
  - `keine-paie-jsx-1219` : 59 passed, 6 expected fail ;
  - la série des bancs des hôtes et des écrans montés (Chromium et maquettes compris) : voir le rapport, §7.

## 2-lage-port-T4.patch : à appliquer maintenant
V2LageKopf.jsx:12 et V2LageVoll.jsx:12 importent `leitstandRechnen` de `src/lib/lageRechnenPort.js` (pur), où `modell.js`
s'inscrit par 1 ligne en fin de fichier. Le calcul ne change pas d'un caractère.
- Leitstand.jsx n'est PAS touché : il est gardé « à l'octet » par ecrans-echt-1218, lage-voll-1218 et terrain-1218.
- `montages-c2-1219:113` : la limite de lignes changées passe de 4 à 5 pour V2LageKopf seulement (la ligne 12, qui doit rester
  une ligne `import`).
- Banc `lage-rechnen-gleich-1219` 5/5, en UTC et en Berlin : empreintes HTML relevées sur 3fe2e0148c (avant), avec les données
  réelles `kette-im-leitstand-1214.welt`, retrouvées à l'identique après. Un cas témoin vérifie que les chiffres comptent.
- `tafel-1219` (« V2LageKopf : seules deux lignes ») est déjà rouge sur la base, avec 5 lignes changées ; il en compte 6 après.
  À reprendre par son lot.

## 3. Les tuyaux racines T2 et T3 : décrits, pas de patch
Dans les deux cas, c'est un fichier commun qui INSCRIT quelque chose dans la paie, ou qui l'appelle. Un voisin pur devrait
recopier du code de paie, qu'on ne lit pas. La coupe demande une décision du compte 1, avec le droit de toucher à la paie :
- **T2 · `src/data/backendFlag.js:413`** :
  `import { lohnEntscheideQuelle } from "../lib/lohnEntscheide1111.js"; lohnEntscheideQuelle(schalterAn);` puis
  `import { lohnGruppeQuelleSetzen } from "../modules/lohn/lohnGruppeQuelle.js"; lohnGruppeQuelleSetzen(schalterAn);`.
  backendFlag POUSSE son lecteur de clés dans deux fichiers de paie. Coupe proposée : les fichiers de paie lisent les clés par
  `lib/schalterKarte.js`, déjà posé par backendFlag (`schalterLeserSetzen`), comme le reste de l'app. Ou bien ces deux lignes
  vont dans un fichier d'inscription chargé par `main.jsx`. Cela touche la paie, ou ses bancs : compte 1 seulement.
  Tout `supabase.js` passe par là (import dynamique de backendFlag) : 20 écrans.
- **T3 · `src/lib/roles.js:1`** (`import { kontoProfile } from "./lohnKontoProfile.js"`), utilisé à un seul endroit,
  `roles.js:1848`, `darfSchreiben` : `bereich === "lohn" ? kontoProfile(drole).some(…) : …`. Coupe proposée : un port
  `lib/kontoProfilKarte.js` (sans import) que `lohnKontoProfile.js` remplit à son chargement, sur le modèle d'akteurKarte.
  Ce qui touche un fichier de paie : compte 1 seulement. Effet : FaulerBildschirm, verlauf, fixProfileSicht1216, rechteKatalog,
  fehlerKlartext et unterkunft/entscheidung n'atteignent plus la paie en import statique. 8 écrans directement, et tout le tronc.

Autres tuyaux du compte 1 (banc B) : T1 `QuellenBand.jsx:26` (import dynamique) → `fahrgemeinschaft|material|fuhrpark/logic.js`
→ `woche.js` (47 écrans), T5 AppZwilling, bestaetigung et autres → woche.js (3), T7 planungsAssistent → `lib/lohn.js` (2).

## 9-keine-paie-jsx-DERNIER.patch : la DERNIÈRE étape
Il étend `keine-paie.test.js` aux `.jsx`, par `paieKette` de `_reinheitJsx.js` (la paie n'est jamais ouverte, et reinheit.js
n'est pas touché). À appliquer SEULEMENT quand `keine-paie-jsx-1219` n'a plus aucun `it.fails`. Aujourd'hui il donne 49
rouges : exactement les écrans qui ont encore une sortie.
