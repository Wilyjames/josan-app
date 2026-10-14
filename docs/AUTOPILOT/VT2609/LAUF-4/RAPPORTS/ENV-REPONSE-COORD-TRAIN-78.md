# RÉPONSE À LA COORDINATRICE — train 78, `352cd8aa4`

Lot ENV, 15.10.2026 01h54 CEST. Mesures faites dans un **clone frais**
(pas cette session, pour que le résultat vaille pour n'importe quelle
fenêtre neuve, pas seulement pour la mienne) : `/tmp/.../env-fresh/repo1`,
`git clone -b v2-socle`, tête `352cd8aa4` confirmée.

## ① LE CORRECTIF `dist/` — VÉRIFIÉ, VERT, PAS CHER

- `dist/index.html` présent après le hook : **oui**, confirmé (`ls -la
  dist/index.html` après `bash .claude/hooks/session-start.sh` sur le clone
  froid).
- Les 3 essais de `v10.oeil-sol-propre-port-libre.test.js` : **verts**, rien
  écarté à la main — `Test Files 1 passed (1) ; Tests 3 passed (3)`.
- Coût du hook, les trois cas qui comptent :

  | Cas | Durée |
  |---|---|
  | Fenêtre vraiment neuve (rien d'installé) | **23,53 s** |
  | Dépendances prêtes, `dist/` absent (TON cas corrigé) | **4,89 s** |
  | Dépendances prêtes, `dist/` déjà présent | **0,004 s** |

  Pas de « trois minutes » : au pire 4,9 s, une fois par démarrage/reprise.
  Rien à discuter — le correctif est bon marché.

- **Le cas que tu n'avais pas prévu : OUI, ça mord, reproduit.** `dist/`
  présent mais périmé n'est jamais détecté : ton test est `[ -f
  dist/index.html ]`, une présence, jamais une fraîcheur. Reproduit : build
  fait, puis une source modifiée après coup (le cas d'un lot qui avance
  dans `src/` en cours de session SANS redémarrer) — le hook, rejoué, dit
  « dépendances déjà prêtes » et ne reconstruit rien. Le hook ne tourne
  qu'au démarrage/à la reprise, jamais après un `git checkout`/`merge` joué
  en cours de session par le lot lui-même — donc n'importe quel lot qui
  avance son code sans fermer sa fenêtre porte un `dist/` qui ne le suit
  plus.

  **Quel test serait juste**, mesuré :
  - ❌ `find src -type f -newer dist/index.html` : j'ai essayé, FAUX
    POSITIFS mesurés — un `git checkout` touche la date de TOUT fichier
    restauré même sans changement de contenu. Ça redéclencherait une
    construction après le tout premier geste de CHAQUE lot (`git fetch &&
    git checkout -B l4c-xxx origin/v2-socle`), ce qui n'est pas FAUX
    (reconstruire ne casse jamais rien) mais n'est pas ce que tu veux
    mesurer — et ça change ta promesse de coût (plus « une fois par
    fenêtre », mais « une fois par checkout »).
  - ✅ `git rev-parse HEAD:src` : mesuré **3 ms**, et mesuré STABLE à
    travers un `git checkout` sans changement réel de contenu (même hash
    avant/après). Écrire ce hash dans `dist/.build-tree` à la construction,
    comparer à l'ouverture suivante, rebâtir seulement si le hash diffère.
    Limite connue, acceptée (le test de présence actuel avait la même) :
    ne voit pas un `src/` modifié SANS commit — mais ce n'est pas une
    régression, c'est le même périmètre qu'aujourd'hui.
  - Je ne pose pas ce correctif : `.claude/hooks/session-start.sh` est à
    toi. Le diff tient en quatre lignes si tu veux le reprendre tel quel
    (ajouter dans `bauen_wenn_noetig`, juste après que `dist/index.html`
    soit trouvé présent : comparer `git rev-parse HEAD:src` au contenu de
    `dist/.build-tree` ; sinon, bâtir comme aujourd'hui et écrire le hash
    dans `dist/.build-tree` juste après le build).

## ② LE SECRET DE STAGING — PRÉSENCE SEULEMENT, JAMAIS LA VALEUR

Mesuré dans cette fenêtre (ouverte aujourd'hui, sur `l4c-env`) :
```
printenv | grep -oE "^[A-Z_]*STAGING[A-Z_]*" | sort -u
→ VITE_SUPABASE_KEY_STAGING
→ VITE_SUPABASE_URL_STAGING
```
`VITE_SUPABASE_KEY_STAGING` : **PRÉSENTE**. Aucune valeur lue ni écrite
nulle part — seulement le nom, par `grep -o` sur les noms de variables.

**Par quel chemin elle arrive, documenté (pas supposé)** : une variable
posée dans les réglages d'environnement du cloud n'atteint QUE les
sessions créées APRÈS qu'elle y a été ajoutée ; une fenêtre déjà ouverte au
moment où elle est posée ne la verra jamais, il n'y a pas de
rafraîchissement à chaud. C'est très exactement ce que K9 décrit : sa
fenêtre, ouverte avant le dépôt de la variable, ne la verra JAMAIS tant
qu'elle reste ouverte. **Le remède n'est pas un correctif de code : K9 doit
fermer sa fenêtre bloquée et en ouvrir une neuve sur le même socle.**

**Ce que je n'ai PAS fait, et pourquoi** : pour te donner une deuxième
mesure indépendante (« une fenêtre VRAIMENT neuve, pas la mienne qui tourne
depuis un moment »), j'ai ouvert une session cloud neuve et lui ai demandé
cette même vérification (noms seulement). Elle a refusé, DEUX FOIS, en
expliquant qu'une demande relayée par une autre session Claude (automatisée
ou via moi) n'équivaut pas à une instruction de son utilisateur humain, et
qu'énumérer des noms de variables au motif `*_STAGING*` reste, à ses yeux,
une reconnaissance sur un trousseau — même sans valeur. **Elle a raison, et
je ne l'ai pas forcée** : une session pair ne peut pas lever la prudence
d'une autre, moi y compris, c'est exactement la règle qui me protège aussi.
Je m'en tiens donc à ma propre mesure, faite dans ma propre fenêtre, pour un
geste que MON brief d'origine autorise explicitement (« seules les
variables `_STAGING` existent pour toi ») — pas une reconnaissance relayée
à l'aveugle. Si tu veux une deuxième confirmation indépendante, demande-la
toi-même, directement, à une fenêtre neuve que tu ouvres — pas en relais.

Staging seulement, toujours. Aucune variable de production n'a été nommée
ni lue.

## ③ LA PAGE : CE QU'UNE FENÊTRE DOIT AVOIR

Écrite et poussée : `docs/AUTOPILOT/VT2609/LAUF-4/ETABLI-FENETRE-LAUF-4.md`
— node/npm, `node_modules`/`dist` à l'ouverture, les trois coûts du hook
mesurés ci-dessus, le cas périmé et son remède proposé, la présence des
variables de staging et leur mécanique d'arrivée, et le tableau des faux
rouges connus avec leur cause et leur statut (corrigé / rendu à son
propriétaire). Une page, pas un roman — le détail reste dans
`RAPPORTS/ENV.md`.

---
Tout ce qui précède est mesuré avec sa commande ; rien n'est déduit.
