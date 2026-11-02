# Les rejeux joués SANS la serrure — heures UTC, pour la vérification de production

Demandé par la coordination (22.10, 20:59Z) : « Écris dans etat/LOT-A.json les
heures UTC de ce rejeu sans serrure, pour que la principale vérifie la production. »

Le conteneur est en **CEST (UTC+2)**. Les heures que vitest imprime (`Start at`)
sont donc **locales** ; la colonne UTC est la conversion.

## Mes rejeux de la ligne A17, et lesquels portaient la serrure

| preuve | `Start at` local | **UTC** | verdict | serrure |
|---|---|---|---|---|
| `A17-KOSTEN/voisins.txt` | 22:31:55 | **20:31:55Z** | 1 failed \| 220 passed (221) — le rouge A17 avant correctif | **non** |
| `A17-KOSTEN/voisins-vert.txt` | 22:48:35 | **20:48:35Z** | 239 passed, 2677 tests | **non** |
| `A17-KOSTEN/vert-tete-finale.txt` | non consigné | — (durée 208,8 s) | 239 passed, 2677 tests, sur `550406db7` | **non** |
| `A17-KOSTEN/voisins-sous-la-serrure.txt` | 23:07:08 | **21:07:08Z** | 221 passed, 2524 tests | **oui** |

La tête `b77cf3921` et toute la lignée d'Istzeiten n'ont pas la serrure : son
`vite.config.js` ne nomme pas `setup-netzsperre.mjs`. Ces trois premiers rejeux
ont donc tourné sous le régime que R26 a dénoncé. Je le dis plutôt que de le
laisser deviner.

## Ce que ces rejeux ont pu envoyer à PRODUKTION : rien, et c'est MESURÉ

L'étendue des fuites a été mesurée sonde en main sur **cinq** chemins de sortie
(`fetch`, `XMLHttpRequest`, `WebSocket`, `http/https.request|get`,
`net.Socket.prototype.connect`), sur le périmètre
`src/__tests__ + src/lib/__tests__ + src/data/__tests__ + src/modules`, avec une
configuration de mesure **immunisée** (elle nomme les deux setups d'origine et
exclut volontairement la serrure, pour voir la maison telle qu'elle était).

Résultat : **74 sorties réelles depuis 7 fichiers de bancs** — et parmi ces sept,
**aucun** n'est dans `src/modules/statistik` ni dans `src/modules/lohn`.

Les sept, pour mémoire :

| banc | sorties | vers |
|---|---|---|
| `src/lib/__tests__/agenten-szenario-94-wiederherstellung-glocke-und-abbruch.test.js` | 40 | **PRODUKTION** |
| `src/__tests__/v10.porte-phantome-rejeu-n436-n437.test.js` | 13 | 127.0.0.1 |
| `src/__tests__/agenten-nachspiel-sain-speicher-und-spur.test.js` | 10 | **PRODUKTION** |
| `src/__tests__/lauf4/ecran-kopie.test.js` | 4 | 127.0.0.1 |
| `src/__tests__/v10.supervision-instrument-ronde2.test.js` | 4 | localhost:4190 |
| `src/__tests__/netzsperre.test.js` | 2 | **PRODUKTION** (sa sentinelle, par construction) |
| `src/__tests__/agenten-fix-instrument-schirm-2026-09-03-soir.test.js` | 1 | localhost:4190 |

Donc : les rejeux `statistik + lohn` de 20:31:55Z, 20:48:35Z et de la tête finale
**n'ont émis aucune requête** vers l'hôte que `src/supabase.js` l.40 nomme
PRODUKTION — non par chance, mais parce que le périmètre joué ne contient aucun
banc qui sorte. Et, de surcroît, la sortie vers cet hôte est **refusée** par ce
conteneur : chaque requête y échoue en 6 à 37 ms (c'est la trouvaille R26 :
« la stabilité venait du pare-feu, pas du banc »).

Preuve de la mesure : `evidence/NETZSPERRE/etendue-mesuree.txt`.

## Pourquoi mon rejeu sous serrure comptait 221 fichiers et non 239

Le vert d'avant la serrure portait `statistik + lohn + les 19 gardes i18n` ; mon
rejeu sous serrure portait `banc A17 + statistik + lohn`. **Les périmètres ne sont
pas les mêmes, donc la comparaison 2524 contre 2677 ne vaut rien**, et le
périmètre exact des 239 n'est pas consigné dans la preuve — je ne le reconstitue
donc pas de mémoire.

Au lieu de le deviner, la **suite complète** a été rejouée sur la tête de fusion,
sous serrure : elle contient strictement les 239, et c'est la commande du verdict
de déploiement (`npx vitest run`). Son chiffre est dans
`etat/LOT-A.json` → `fusion_r26_dans_kosten.suite_complete_sous_serrure`.
