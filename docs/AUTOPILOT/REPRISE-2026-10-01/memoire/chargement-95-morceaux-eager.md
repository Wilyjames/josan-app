---
name: chargement-95-morceaux-eager
description: "CORRIGÉ le 14.09.2026 : la page de connexion chargeait 95 morceaux (5 405 ko) ; App est désormais chargé à la demande, 4 morceaux et 1 406 ko"
metadata: 
  node_type: memory
  type: project
  originSessionId: 9a22ac69-464d-467f-9e46-793ca2002e71
  modified: 2026-09-13T23:56:41.957Z
---

Mesuré au navigateur sur `josan-cockpit.de`, build `index-D7oI3j0T.js` :
**95 morceaux JavaScript réclamés au démarrage, tous**, soit **5 405 ko à
analyser avant le premier écran** (index seul 2 953 ko, styles 541, i18n 298,
supabase 203).

Le découpage existe mais **rien n'est paresseux**. Pour afficher une page de
connexion, le navigateur charge `rechnungRepository`, `managementRepository`,
`BerichtEingang`, `lohnsaetze`, `nachweis`, `planung`, une vingtaine de
`repository-*` et autant de `logic-*` : les magasins de modules que personne
n'a ouverts. Découper en 95 morceaux qu'on charge tous n'allège rien, cela
ajoute 95 requêtes au même poids.

## CORRIGÉ le 14.09.2026 — commit `dbebfaad`, en ligne sur les deux mondes

La cause : `App.jsx` charge bien ses **écrans** à la demande, mais il importe
**statiquement 56 fichiers de modules** (`repository.js`, `logic.js`, `hooks.js`
d'une vingtaine de métiers). Ces imports entrent dans le graphe de démarrage et
l'outil émet un `modulepreload` pour chacun : **la paresse des écrans était mise
en échec par la gourmandise des couches de données.**

Le remède : `App` n'est plus importé statiquement, ni par `main.jsx` ni par
`AuthGate.jsx`. Personne n'en a besoin avant d'être connecté. On passe par
`faul()` (`src/components/FaulerBildschirm.jsx`), l'aide de la maison, qui pose
la barrière d'erreur — sans elle, un morceau périmé rend un écran blanc muet.

| | avant | après |
|---|---|---|
| balises `modulepreload` | 94 | **3** |
| morceaux au démarrage | 95 | **4** |
| à analyser avant le premier écran | 5 405 ko | **1 406 ko** |

Vérifié au navigateur sur le staging avant la production, puis les deux mondes
par le contenu (`index-BeOVt5Wp.js`). Le morceau `App-DvwNdVSQ.js` (2 321 ko)
est servi à la demande, après connexion.

**Piège rencontré et à retenir :** je n'ai pas pu prouver moi-même le rendu
APRÈS connexion — saisir un mot de passe m'est interdit, et les deux profils
Chrome de campagne avaient perdu leur session (tués de force une trentaine de
fois). C'est le propriétaire qui l'a tranché en se connectant. Prévoir ce trou de
mesure avant de toucher au point d'entrée.

**Why:** c'est la cause structurelle de la lenteur du premier chargement dont
le propriétaire se plaint. Le retrait du tableau des traductions du démarrage
(`73ba7519`, 13.09, 487 ko brotli et 2,5 Mo d'analyse en moins) était réel mais
c'était le petit morceau.

**How to apply:**
- **La réserve avant tout** : la mesure ci-dessus s'est faite en 829 ms avec
  **zéro octet sur le fil**, donc depuis le cache. La cause est mesurée, le
  symptôme ne l'est pas. Refaire cache vidé, et sur l'appareil où la lenteur se
  voit, avant de corriger quoi que ce soit.
- Trancher d'abord : la lenteur est-elle **avant** l'écran de connexion (c'est
  ceci) ou **après** connexion (c'est la récupération des données, autre
  défaut) ?
- Le détail, les chiffres et la seconde affaire de la soirée sont dans
  `docs/AUTOPILOT/VT2609/CHARGEMENT-ET-DEGRADATION-13-09.md` (commit
  `87fad4eb`).
- Voir aussi [[banc-nest-pas-navigateur]] : aucun banc ne mesure un temps de
  premier rendu.
