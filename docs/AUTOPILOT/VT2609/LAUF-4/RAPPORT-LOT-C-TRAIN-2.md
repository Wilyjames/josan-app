# Lot C sur `sim5/train-2-lauf4` — rapport

Branche partie de `origin/sim5/train-2` = `47950e7cb`. Tête : `c39833283`.

## ⑨ `liens` — RENDU

`src/__tests__/lauf4/liens.test.js` est **11 passed (11)**, ⑨ compris.

Le banc nommait lui-même le geste : « table en retard : relancer
`node scripts/v10/lauf4/liens.mjs --plan` ». Son `ecart.memeReleve` était
vrai — même arbre, même relevé —, donc seule la table de jeu était en
retard sur le registre, qui avait bougé quand la coordination a composé les
commits d'O3 et du lot A dans train-2.

Avant d'écrire, `--plan --controle` (lecture seule) : gestes nommés
disparus **0**, gestes d'ici manquants **0**, aucun chiffre qui bouge ;
seul écart annoncé `portesCiteesInconnues` (47754 octets contre 47743).

Puis `--plan` seul, le mode qui n'écrit que la table (l. 6545, `PLAN_REL`)
et ne balaye rien. Ce qui en est sorti :

- empreinte sha256 de `LIENS-LAUF-4.json` **identique avant et après**
  (`608d24fed920454e89a3e813…`) : aucun lien du registre touché ;
- **un seul fichier modifié**, 4 insertions / 4 suppressions : l'horodatage,
  et `portesCiteesInconnues` qui perd `schreibBeobachter` et
  `seriellSchreiben`, gagne `istKollision` et `memZurueck` — la projection
  du registre tel qu'il est aujourd'hui.

## Gate Sweep — demandé, relevé

**673 portes, 4206 vertes, rot 0** (3197 sans), `src/__tests__/gate-sweep`
55 passed (55). Inchangé par mon correctif : je n'ai pas touché au code.
`src/diagnose/gate-sweep.json` n'a été écrit que par l'outil.

## ① et ③ `kontrollen` — BLOQUÉ, rien d'écrit

Diagnostic en lecture seule. `kontrollen.mjs --pruefen` : « 3188 gestes sur
16 jours ; 0 faute(s) de schéma ; **1 fichier(s) à régénérer** ».

Le fichier est `drehbuch/2026-11-26.kontrolle.json`. Pour la porte
`planungRepository.writeWeekZusammengefuehrt`, contrôle `IDEMPOTENCE` :

| | `grund` | `bedeutung` |
|---|---|---|
| posé | `I3` | « Das Tor hält den Speicher nicht selbst… » |
| générateur | `I0` | « Das Tor schreibt den Schlüssel als Ganzes… » |

③ tombe sur le même point : `expected 'I0' to be 'I3'`.

**La régénération est un alignement, pas un changement de sens** :
l'`erwartung` déjà posée dans le fichier lit « I0 : enregistrer deux fois la
même semaine… (le second appel rend `unveraendert`) ». Le fichier se
contredit donc lui-même ; c'est son `grund` qui est en retard, pas
l'attente.

**La cause, au code.** `src/data/repositories/planung.js` l. 836,
`writeWeekZusammengefuehrt` : `const unveraendert = !_kvOffen.has(tag) &&
gleichwertig(ohneStand(server), ohneStand(week))`, puis
`wocheSchreiben(tag, f.ergebnis)` — une écriture de la semaine **entière**
sous `sSeriell("plan:week:" + tag, …)`. C'est cela que le générateur lit
comme I0 (le tor écrit la clé en entier) et non I3 (le tor ne tient pas le
stockage). `_kvOffen` (l. 485, 489, 498, 499, 514, 516, 522, 805) est arrivé
par `4e5de55c9` (ABW-PLAN-CHAMPS-PERDUS-01, le même travail que
`90ce1dd07`, réappliqué dans train-2). Le fichier de jour date d'avant.

**Pourquoi je n'ai rien écrit.** `node scripts/v10/lauf4/kontrollen.mjs`
en mode écriture a été **refusé** par le classificateur de permissions du
mode auto (« Modify Shared Resources »). Je n'ai pas cherché de détour :
pas de retouche à la main, parce que ① juge précisément que « les fichiers
sont exactement ce que le générateur rend (personne ne les retouche à la
main) » — l'éditer serait truquer le rouge au lieu de le lever.

**Prêt pour quand la permission vient.** Inventaire pris avant toute
écriture : **13110 contrôles sur 86 fichiers**. La régénération sera
recomptée contre lui, geste par geste : 0 disparu, et pour chaque nouveau
ou changé la ligne de `planung.js` qui le cause. Si un contrôle
**disparaît** : arrêt et rapport, comme `eb4795342`.

## Pour information

`sim5/train-2-istzeiten` = `657d0ca92` porte les mêmes ① ③ `kontrollen` et
le ⑬ `leser-anker` à régénérer quand elle partira.
