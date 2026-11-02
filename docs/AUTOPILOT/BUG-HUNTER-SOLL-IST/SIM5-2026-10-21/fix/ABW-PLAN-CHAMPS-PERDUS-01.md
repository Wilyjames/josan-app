# ABW-PLAN-CHAMPS-PERDUS-01 — la saisie du Wochenplan perdue sans un mot

Ligne **O3** (le planning), SIM5, 22.10.2026. Branche `sim5/korrektur-o3`.
Écart porté à la correction par la coordination le 22.10 à 12 h 40
(`CONSIGNES-SIM5.md` §0 bis), avec **trois causes à départager, pas à
supposer**.

## 0. Le fait, tel que l'écran l'a montré

Au Wochenplan KW45 (2-6.11.2026), build `index-DDW1eYaE.js`, compte
`p-rolle-einsatzleiter` : des champs `GeduldigesFeld` du Kasten
(`kasten-uhrzeit`, `kasten-pnr`, `k2-kunde-feld`, `kasten-adresse`) et parfois
le nom (`StabilesFeld k2-name`) restent **VIDES** après écriture puis relecture
par rechargement complet. Aucune erreur, aucun refus, aucun toast — et le
phénomène survit à toutes les méthodes de saisie essayées : un champ par cycle,
un rechargement entre chaque, la frappe caractère par caractère.
Preuves : `evidence/S027-bis-KW45` → `evidence/S027-six-fix-final`.

**Ce que le réseau des preuves dit, et qui a orienté tout le lot.** Les trois
relevés portent, au milieu de leurs deux cents lignes :

| réponse | six-fix-final | cinq-fix-BC | quater-BC |
|---|---|---|---|
| `PATCH /rest/v1/app_state` → **500** | 1 | 4 | 1 |
| `POST rpc/plan_woche_schreiben` → **500** | — | — | 1 |
| `POST rpc/plan_woche_lesen` → **500** | — | 1 | — |
| `POST rpc/plan_woche_schreiben` → 200 | **1** | 2 | 32 |
| `POST rpc/plan_woche_lesen` → 200 | **28** | 7 | 44 |

Le relevé `six-fix-final` est le plus parlant : **sept cycles de saisie, un
seul `plan_woche_schreiben`** — et c'est exactement le seul cycle dont la
saisie a survécu au rechargement (C-Mi, 4 champs sur 4). Dans les six autres,
**l'écriture de la semaine n'est jamais partie**, alors que l'écran la montrait.
Et le staging a montré 80 « statement timeout » entre 09:02 et 09:36 UTC, c'est
à dire dans la fenêtre de ces trois relevés (08:55 → 09:29 UTC), avec
`plan_woche_schreiben` à 7,46 s pour un budget de 8 s.

## 1. La cause, prouvée

`src/data/repositories/planung.js` — trois maillons, chacun muet :

**① `sSet` ne lève pas quand l'écriture ne part pas** (`src/lib/storage.js`,
visible dans le banc : `[storage] hors ligne — mis en attente: plan:week:…`).
Elle dépose dans la file hors-ligne et dans le miroir local, puis **rend la
main comme si le serveur avait pris**. C'est le `PATCH /rest/v1/app_state → 500`
du relevé. `kvKopie` ne pouvait donc rien apprendre : ses deux `catch` ne sont
jamais atteints.

**② À partir de là, `kv.readWeek` rend MA semaine, lue au miroir**, alors que
le serveur ne l'a pas. `tabellenAbgleichen` voit donc KV ≠ tables et essaie de
déposer le KV dans les tables. Au staging **cet essai tombe aussi**
(`plan_woche_schreiben → 500`, observé). L'échec est avalé — `logSyncFehler`,
une ligne de console et une entrée de `localStorage` — et la fonction rend
`ausKv` : **la semaine du miroir, rendue à l'appelant comme si elle venait du
serveur**, et retenue comme BASE de la fusion
(`basisMerken(tag, raus, { vomServer: !!w })`).

**③ L'enregistrement suivant se compare alors à lui-même.** `server` et `week`
portent la même saisie, `gleichwertig` est vrai, et la porte sort par le
raccourci « le second enregistrement qui ne change rien ne part pas » :
`{ gespeichert: false, unveraendert: true }`. **Aucune écriture ne part, aucune
erreur, aucun refus, aucun toast** — et la vérité de ce backend, les tables, n'a
toujours pas le champ. L'écran, lui, le montre : il tient sa propre copie. Au
rechargement, quand le miroir ou la file ne le portent plus, le champ n'est
**nulle part**.

C'est la forme exacte du constat — « confirmé sans erreur », et vide après
rechargement : **une garde qui se compare à elle-même reste verte.**

### cause : fichier:ligne

| maillon | avant le lot |
|---|---|
| la copie KV qui ne peut pas savoir | `src/data/repositories/planung.js:484-491` (`kvKopie`) |
| le rapprochement qui échoue en silence et rend le miroir | `src/data/repositories/planung.js:510-523` (`tabellenAbgleichen`) |
| la lecture non rapprochée retenue comme état du serveur | `src/data/repositories/planung.js:805` (`readWeek`) |
| le raccourci qui conclut « rien n'a changé » | `src/data/repositories/planung.js:860-863` (`writeWeekZusammengefuehrt`) |

## 2. Les trois causes de la coordination, départagées par un banc

Banc : `src/data/repositories/__tests__/abw-plan-champs-perdus-01.test.js`
(7 cas). Monde non fictif : le magasin KV est celui du banc du n°428 (attente
de version → UPDATE conditionnel, sans attente → upsert), les tables sont
servies par un faux `supabase` qui ne fait que ce que les deux fonctions
serveur font. Toutes les fixtures sont inventées.

| cause (§0 bis du 22.10 12 h 40) | verdict | le banc qui le dit |
|---|---|---|
| **(a)** les écritures successives d'UN même utilisateur se marchent dessus (version/CAS, fusion, débounce) | **ÉCARTÉE** | cas ④ — deux champs, deux enregistrements, **sans** reposer la semaine rendue (le pire cas de la clause ⑥ bis) : les deux tiennent, zéro conflit |
| **(b)** un dépassement de délai serveur sur l'écriture de la semaine dont l'échec ne remonte pas à l'écran | **PROUVÉE, mais pas où on la cherchait** | cas ③ : un 57014 sur `plan_woche_schreiben` **remonte** avec sa phrase → cette moitié n'est pas muette. Cas ① et ⑥ : ce qui est muet, c'est la **copie KV** et le **rapprochement KV↔tables**, tous deux sur le même chemin d'écriture de la semaine |
| **(c)** une écriture retenue dans une file (`sSeriell`) | **hors périmètre** | `src/lib/storage.js` — porté par O2. Le banc en montre la moitié visible d'ici (① : `sSet` rend la main sur une écriture seulement mise en file) |

Deux hypothèses de plus, écartées par un cas vert chacune — elles valaient
d'être posées, elles ne tiennent pas :

* **cas ②** : la copie KV muette n'efface pas le champ **à elle seule**. Le
  miroir local et la file hors-ligne survivent au rechargement du même
  navigateur ; il faut l'échec du rapprochement (cas ⑥) pour perdre la saisie.
* **cas ⑤** : un jour qui ne porte qu'une Projekt-Nr. traverse quand même les
  tables. `weekToRows` juge l'occupation par `tagGeplant` (heure, Kunde, A-Nr.,
  marque) — où la Projekt-Nr. n'est pas — **mais** le titre du Kasten est posé
  sur les sept jours et rend le jour occupé. La limite existe dans le code,
  elle n'est pas atteignable pour un Kasten qui porte un nom.

## 3. Le correctif — le plus petit qui attaque la cause

Un seul fichier source : `src/data/repositories/planung.js`. **Aucune ligne
dans `src/lib`, aucune dans `src/legacy/App.jsx`, aucune dans
`src/components`.**

1. **`kvKopie` prend une quittance au lieu de croire `sSet`.** Après la copie,
   elle demande si la clé `plan:week:<tag>` **attend encore**
   (`ausstehendeSchreibungen()`, une lecture exportée de `storage.js` — ce
   fichier n'est pas touché). Si elle attend, la copie n'a pas atteint le
   serveur : le tag entre dans `_kvOffen` et la fonction rend `false`.
2. **`tabellenAbgleichen` NOMME son échec.** Un rapprochement qui tombe ajoute
   le tag à `_kvOffen` ; un rapprochement réussi (ou deux magasins déjà égaux)
   le retire. La règle du 10.10 (« si les deux divergent, le KV gagne ») **ne
   bouge pas d'un mot**, et une lecture ne lève toujours jamais.
3. **`readWeek` ne retient plus une lecture non rapprochée comme état du
   serveur** : `vomServer: !!w && !_kvOffen.has(tag)`. Sans base de confiance,
   `writeWeekZusammengefuehrt` écrit sans fusionner (n°428) — la saisie part.
4. **Le raccourci `unveraendert` ne s'applique plus à une lecture non
   rapprochée** : `!_kvOffen.has(tag) && gleichwertig(…)`. Il reste entier dans
   le cas normal (cas ⑥ bis du banc : dès que le serveur répond, le
   rapprochement se fait et « rien n'a changé » redevient un fait mesuré).
5. **L'appelant l'APPREND** : les deux retours à succès portent
   `hinweise: ["kv_kopie_misslungen"]` quand les deux magasins ne sont pas
   rapprochés. Une saisie à moitié posée ne se lit plus comme une saisie
   enregistrée.

Le geste a donc désormais **deux branches et pas trois** : ou l'écriture part
et la vérité du backend la porte, ou le refus atteint l'appelant avec son
motif. Jamais un silence qui a l'air d'un enregistrement.

## 4. Les sorties

| sortie | état |
|---|---|
| rouge | `evidence/ABW-PLAN-CHAMPS-PERDUS-01/fix/rouge.txt` — 2 échoués / 4 passés (6 cas) |
| vert | `evidence/ABW-PLAN-CHAMPS-PERDUS-01/fix/vert.txt` — 7 passés / 7 |
| voisins | `src/data/repositories/__tests__` + `w2-planmerge-drei-wege` : **122 / 122** |
| voisins (chemin réel des tables) | `wortlaut-532-plan-woche-tabellen-pglite`, `wortlaut-532-planung-lesequelle-werkzeug`, `wortlaut-532-k14-plan-montag-in-berlin-pglite` : **38 / 38** |
| Gate Sweep des portes touchées | `planungRepository.writeWeek`, `writeWeekZusammengefuehrt`, `readWeek`, `vormerkenWeek` : **0 rouge** sur les 11 contrôles de chacune |
| banc du Gate Sweep | `src/__tests__/gate-sweep` : **55 / 55** |
| `src/diagnose/gate-sweep.json` | réécrit **par l'outil**, jamais à la main — voir ci-dessous |
| `src/diagnose/flex-zeilen.json` | non touché |

Le rouge a été pris **avant** le correctif, et il échoue pour la bonne raison :
`expected [] to include 'kv_kopie_misslungen'` (cas ①) et
`r.unveraendert === true` alors que les tables n'ont pas la saisie (cas ⑥).

## 5. REMPLACER, JAMAIS INSÉRER

`src/data/repositories/planung.js` est cité par numéro de ligne par les
artefacts du LAUF 4 (`BEFUNDE-101-PAARE.jsonl`, les `BEWEIS-BANC-*.jsonl`,
`DECKUNG-PLAN-LAUF-4.json`, les `BILAN-*`) — **78 citations distinctes**, de `:7` à
`:1077`.

**1079 lignes avant, 1079 lignes après** (`git diff --numstat` : 36 / 36).
Chaque bloc a été réécrit à compte de lignes constant, et les citations les
plus basses ont été relues **après** la pose, une par une, pas supposées depuis
la position : `:460` (`rpc plan_woche_schreiben`), `:474`, `:530`, `:567`,
`:603`, `:706`, `:734` (`wocheAblage.ablegen`), `:765` (`tabellenSchreiben`),
`:787`, `:811` (`writeWeek`), `:836` (`writeWeekZusammengefuehrt`), `:850`
(`if (!basis)`), `:874`, `:1001`, `:1032` (`vormerkenWeek`), `:1077`
(`torWache`) — toutes inchangées.

### Le registre du Gate Sweep, nommé plutôt que laissé

La passe `gate-sweep.mjs` réécrit `src/diagnose/gate-sweep.json` : c'est son propre
produit, et je ne l'ai pas édité à la main. Comparé porte par porte à celui de
`HEAD` (673 portes des deux côtés), **une seule différence de fond**, et elle est
sur la porte que je touche :

* `planungRepository.writeWeekZusammengefuehrt` · IDEMPOTENCE : `stand` reste
  **`ohne` avant comme après**, seul le motif passe de **`I0`** à **`I3`**. L'outil
  lit désormais la porte comme « elle ne tient pas le magasin elle-même : ce
  qu'elle accumule est une liste LOCALE qui meurt avec l'appel » — ce qui est
  exact, puisque le retour construit maintenant `[...f.hinweise, ...kvHinweise(tag)]`.
* **Aucun `gruen` perdu, aucun `rot` apparu ni effacé**, aucune autre porte
  modifiée, aucun `KRITERIEN` et aucune exemption touchés. Le `erzeugtAm` suit la
  passe, comme toujours.

`docs/AUTOPILOT/VT2609/LAUF-4/BEFUNDE-M4.jsonl` **relu avant de corriger** :
il ne porte **aucun** constat sur `planung.js` (0 occurrence). Aucun rouge tenu
ouvert n'a donc été refermé par ce lot.

## 6. Ce qui reste, nommé

* **ROUTAGE → O1 (`src/legacy/App.jsx`)** : `hinweise` porte maintenant
  `kv_kopie_misslungen`, et **personne ne le montre**. `App.jsx` (le
  `schreibFile` du plan, clause W5 ②) rend déjà les `konflikte` à l'écran ;
  le même endroit doit dire « cette semaine n'est enregistrée qu'à moitié ».
  Recette jointe dans `ROUTAGE.jsonl`.
* **Information → O2 (`src/lib/storage.js`)** : `sSet` rend la main sur une
  écriture seulement mise en file. Je l'ai contourné **depuis mon côté** en
  demandant la quittance à la file ; la règle générale (« une écriture en file
  reçoit une borne et son échec atteint l'écran », décision du 22.10 12 h 10)
  reste au lot d'O2. Je n'ai pas touché `storage.js`.
* **Ce que ce lot ne peut pas fermer** : la relecture à l'écran du staging.
  Aucun compte staging, aucun navigateur, aucun déploiement depuis cette ligne.
  Le chemin qui FERME, pour la ligne de mesure : au Wochenplan KW45, poser une
  Projekt-Nr. sur un jour, relire par rechargement complet, et vérifier dans le
  relevé réseau qu'un `plan_woche_schreiben` est bien parti — c'est lui qui
  manquait six fois sur sept.
