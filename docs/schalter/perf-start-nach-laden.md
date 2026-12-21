# `perf:start_nach_laden` — Interrupteur `read_from["perf:start_nach_laden"]` — H4 (fenêtre PERF, train 41, 14.11.2026)

Code : `src/lib/imLeerlauf.js` (`PERF_START_SCHALTER`, `perfStartLeserSetzen`, `perfStartAn`, `nachDemStart`, `nachDemLaden`) ; `src/lib/kraftstoffVorladen.js` ; `src/main.jsx`.
Bancs : `src/__tests__/perf-h4-1114/h4-interrupteur-aus.test.js` (AUS, et témoin EIN) ; `src/__tests__/l-perf-1111/c1b-kraftstoff-nach-bedienbar.test.js` et `c4-nach-dem-start.test.js` (EIN, repris de A.l-perf @3fadf21efd).
Aucune migration. Côté client seulement.

## Ce que c'est
Deux travaux optionnels partaient AU MILIEU du démarrage, mesuré sur le profil Lohn (`scripts/l-perf/mesures`, 1440, RTT 150 ms, 1,5 Mo/s, CPU froid) :

* le préchargement du Leitstand Kraftstoff partait à 4400 ms alors que l'écran n'était utilisable qu'à 4486 ms. `App.jsx:4352` passe une frist de 4 s à `requestIdleCallback`, qui force l'appel sans le moindre repos — la promesse « nach bedienbar » de l'en-tête de `kraftstoffVorladen.js` n'était donc pas tenue. Et le chunk ne vient pas seul : il importe statiquement `geteilt-spaet` (380 Ko gz) et `vendor` (20 Ko gz) ;
* la veille de version contrôlait en s'installant : un `fetch("/index.html?frisch=…")` de plus, à ~640 ms, pendant qu'App (436 Ko gz), geteilt (1126) et stil (299) occupent la ligne. C'est le second `index.html` du relevé.

## AUS (défaut)
Le démarrage d'avant, mot pour mot. Le préchargement part sur une microtâche ; la veille de version s'installe en partant. Aucun `load`, aucun `requestIdleCallback` de plus.

## EIN
* Préchargement Kraftstoff : il attend la fin du chargement du document (`load`), puis un VRAI repos (`requestIdleCallback` SANS frist). Si le repos ne vient jamais, le préchargement n'a pas lieu : l'écran se charge à l'ouverture, comme avant la H7. C'est voulu — un préchargement qui retarde le démarrage coûte plus qu'il ne rend.
* Veille de version : premier contrôle après le chargement, au premier creux, mais À COUP SÛR (`nachDemLaden` garde la frist d'`imLeerlauf`). Une veille est une sécurité, pas une optimisation : elle ne doit jamais être perdue. Rien n'est retiré ; seul l'instant du PREMIER contrôle change. L'intervalle et le contrôle au retour de visibilité sont inchangés.

## Qui perd quoi
Personne ne perd de droit ni d'écran. Sous EIN, sur une page qui n'a jamais un instant de repos, le Leitstand Kraftstoff n'est plus préchargé : il s'ouvre alors en chargeant son chunk, comme avant le 28.10.

## Basculer
Il faut DEUX gestes, et aucun n'est fait par ce train :
1. poser le lecteur — une ligne dans `src/data/backendFlag.js` (couloir LIGNES) : `import { perfStartLeserSetzen } from "../lib/imLeerlauf.js"; perfStartLeserSetzen((d) => schalterAn(d) === true);`
2. en base : `… value || '{"perf:start_nach_laden":"an"}'::jsonb …` ; retour : `value - 'perf:start_nach_laden'`.

Pourquoi un lecteur posé et non un import : `imLeerlauf.js` est lu au démarrage, avant que la carte `read_from` du serveur soit là, et `data/backendFlag.js` tire le magasin, le client Supabase et react-query. Même forme que `src/lib/schalterKarte.js`. Sans lecteur posé, ou si le lecteur échoue : AUS.

Aucun texte neuf, aucun écran neuf.
