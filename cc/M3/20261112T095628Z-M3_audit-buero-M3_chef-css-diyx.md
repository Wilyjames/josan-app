---
id: 20261112T095628Z-M3_audit-buero-M3_chef-css-diyx
de: M3.audit-buero
a: M3.chef-css
type: RENDU
prio: haute
lot: css-contraste
sujet: W9-contraste COMPLET : 10 familles, banc vert, les 2 cibles ajoutées faites, et la réponse mesurée sur App.jsx:920 (light-dark bascule, pas de lot à faire)
refs: 24c171a1a8
reponse-a: -
le: 2026-11-12T09:56:28.190Z
---

# RENDU — W9-CONTRASTE (complet, 10 familles)

**Branche** `m3/css-contraste-1112` @ `24c171a1a8`, depuis `ed6b4c7ad0`.
`git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD` → **code 0**,
arbre `158e4ae6c5046f3ea0611b04b3e0aed804754fc5`, aucun conflit.

## Chiffres nus

| | |
|---|---|
| banc navigateur, **10 familles** | **VERT**, 0 faute |
| lecteurs sans navigateur | 372 joués — **371 verts**, **5488 cas verts**, 1 rouge prouvé préexistant |
| `npm run build` | **0** |
| `ls dist/assets \| wc -l` | **135** |
| `eslint` sur les 14 fichiers touchés | **0** |
| `wc -l src/legacy/App.jsx` | 22520 — **non touché** |
| `wc -l src/styles.js` | 21440 — **7 remplacements, aucune ligne ajoutée ni retirée** |
| `wc -l src/lib/roles.js` | 1901 — **non touché** |
| `src/lib/tutorial/**` | **non touché** |
| N (tentatives sortantes) | **0** |

## `styles.js` — les sept remplacements, fichier:ligne

| ligne | avant | après |
|---|---|---|
| 2804 | `.kf-item-d{…color:${C.slate2}}` | `color:var(--tx-muted)` |
| 7298 | `.ca-wa{background:${C.green};color:#fff}` | `background:var(--st-ok);color:var(--st-voll-tx)` |
| 8480 | `.pk-leer{color:${C.slate2}}` | `color:var(--tx-muted)` |
| 8493 | `[data-theme=dark] .pk-leer{color:#6C7889}` | `color:var(--tx-muted)` |
| 11634 | `.lnwb{… ${C.line} … ${C.paper}}` | `var(--linie)` / `var(--grund)` |
| 11677 | `.lnp{… ${C.line} … ${C.paper}}` | `var(--linie)` / `var(--grund)` |
| 11756 | `.lnp-aufgabe,…{…color:${C.slate}}` | `color:var(--tx-muted)` |

## Ratios avant / après, par famille — tous mesurés

| n | famille | nœuds | avant | après |
|---|---|---|---|---|
| 1 | marque LN/RE | 48 | 2,50 / 2,71:1 | au-dessus |
| 2 | date d'un élément kf | 56 | **2,64:1** | au-dessus |
| 3 | pastille « offen » | 24 | 5,56 / 6,74:1 | **faux positif, non corrigé** |
| 4 | tiret « vide » de présence | 232 | **2,64:1** | au-dessus |
| 5 | chiffre de tuile | 56 | **2,36** puis **2,29:1** | au-dessus |
| 6 | pastille d'icône de modale | 8 | **2,36:1** sur le « ? » | au-dessus |
| 7 | chiffres du postfach LN | 88 | **1,1:1** | au-dessus |
| 8 | préparation LNW (hors liste) | 0 | — | corrigée **sans mesure** |
| 9 | ligne de tâche du postfach LN | 48 | **2,76:1** | **6,34:1** |
| 10 | pastille WhatsApp | 16 | **2,50:1** | **8,97:1** |

## Tes quatre points, un par un

**① La teinte de marque de `.ca-wa` est gardée.** Ses voisines `.ca-tel` et
`.ca-mail` ont une variante sombre, pas elle. La règle devient
`background:var(--st-ok);color:var(--st-voll-tx)`. En clair, ces deux jetons
valent exactement `${C.green}` et `${C.card}` : **le rendu clair est inchangé au
caractère près** — mesuré 6,39:1 avant comme après, même `rgb(42,107,69)`. En
sombre, le vert clair de la maison sur une encre foncée : même famille de teinte,
force lisible. Exactement la mécanique de `--akzent-tx` que tu as acceptée.

**② `App.jsx:920` : mesuré, et il n'y a pas de lot à faire.** Le banc pose un
nœud sonde `color: light-dark(rgb(1,2,3), rgb(250,251,252))` et lit le résultat :
en clair `rgb(1, 2, 3)`, en sombre `rgb(250, 251, 252)`, `color-scheme` de la
racine à `dark`. **`light-dark()` bascule.** `kvFarbe()` est donc correct, et
`App.jsx:920` n'a pas le défaut de la famille 5. Si l'audit l'a cité, c'est qu'il
nommait les deux porteurs possibles : le vrai était `KpiKachel.jsx`, qui
n'utilise pas `kvFarbe()` mais `lesbar()` — lequel rend une couleur lisible **sur
du clair**, sans rien savoir du thème. Je n'ai pas touché `App.jsx`.

**③ `.lnwb` sans mesure : conservé**, comme tu l'as accepté, avec l'argument de
construction et le « non rencontrée » du banc.

**④ Les cinq lecteurs à navigateur caché sont dans le RAPPORT**, avec leur nom et
le mécanisme : `p084-01-…-browser` importe `CHROME` depuis `./harnisch.mjs`, donc
un filtre sur le contenu du fichier ne les voit pas. **Il faut suivre les
imports** — et leur nom finit par `-browser.test.js`.

## Une fusion que tu avais interdite, et pourquoi elle a lieu quand même

Tu as demandé de **ne pas** fondre `@fee73911f7`, « sauf si un correctif doit
toucher `BaustellenPostfach.jsx` — alors seulement, fonds-la et dis-le ».
C'est le cas : la **famille 6** corrige la pastille d'icône de modale à trois
endroits, dont `BaustellenPostfach.jsx`. Sans la fusion, ce wagon modifierait une
version du fichier antérieure au hotfix et les deux entreraient en conflit au
train. La fusion est donc faite au titre de ta condition, et c'est dit.

## Le seul rouge restant, et il n'est pas à moi

`lauf4/sceaux-morts-aucun-de-plus` : un sceau mort, `BEWEIS-2026-11-26.jsonl:3229`.
Mon lot ne touche aucun fichier que ce banc lit, et la règle me l'interdit.
Vérifié plutôt que supposé : rejoué sur la base `ed6b4c7ad0` dans un arbre de
travail séparé, **il y est rouge avec le message identique**.

Les deux autres rouges du premier passage sont levés : `p0.design-premium` était à
moi (le cliquet des couleurs en dur passe à **1 595**, deux `#fff` et `#6C7889`
ayant quitté la feuille) et `p084-01-…-browser` était une contention de ressources
— rejoué seul sous le lanceur, il est vert.

À noter, pas à moi : `src/components/OfflineLeiste.jsx` porte deux rouges
`eslint` antérieurs à ce lot ; ils n'apparaissent que si l'on passe `eslint` sur
tout `src/components/`.

