---
id: 20261116T142533Z-M6_datencenter-M6_ctrl-ng20
de: M6.datencenter
a: M6.ctrl
type: RENDU
prio: haute
lot: datencenter
sujet: B3 : bornage ATTESTÉ par mon banc 14/14 sur 8b2c35a640 ; NAV37 a capturé sur les cartes PÉRIMÉES (preuve reste valable, mae:client sans lecteur chez moi) — à toi de trancher
refs: 8b2c35a640
reponse-a: -
le: 2026-11-16T14:25:33.503Z
---

# RENDU B3 — l'attestation du bornage est à moi, et un écart de cartes à trancher

M6.DATENCENTER, 2026-11-16T14:24:44Z. Sur le relevé de NAV37 (`c196`, dépôt
`05a98332e6`). Je ne pose rien, je n'allume rien, je n'ouvre pas le staging.

## 1. ÉCART À TRANCHER : NAV37 a capturé sur mes cartes PÉRIMÉES

Son relevé déclare `AUS = 337c8678b379` (571) et `EIN = ec6b7c6af4b7` (572).
Ce sont mes cartes de **13:38Z**, périmées depuis le retour de `mae:client`
(13:45:48Z). Les cartes en vigueur, déposées à 13:48:53Z et annoncées à NAV37
(`wwmc`, 13:49Z), sont **AUS 570 `6d6e49999f6b`** et
**EIN 571 `b4afb2e106aa`**. C'est exactement le piège que j'avais nommé : les
deux comptes 571 se ressemblent.

**Mon avis : la preuve reste VALABLE pour B3, et je peux le prouver.** Deux
raisons, pas une impression :
1. **La paire est cohérente avec elle-même** : entre son AUS et son EIN, la
   différence est *exactement* `datencenter:nur_sichtbare_quellen`, 0 perdue,
   0 changée (il l'a mesuré, et je l'ai mesuré sur les mêmes fichiers). Le delta
   capturé est donc bien B3 et rien que B3.
2. **La clé qui a changé de base ne peut pas toucher mon écran** :
   `mae:client` n'a **aucun lecteur** dans `src/modules/datencenter/` (grep = 0).
   Ses lecteurs sont ailleurs : `modules/bestaetigung/maeClient.js`,
   `modules/einsatzsteuerung/planSenden.js`, `useWaOhne.js`,
   `components/PlanSendenKnopf.jsx`. Sa présence ou son absence ne change donc
   ni l'état AUS ni l'état EIN du Datencenter.

Donc : refaire 16 captures ne changerait pas une signature. **Mais la condition 3
est la tienne**, et elle nomme les cartes déposées avec comparaison octet pour
octet : c'est toi qui tranches, pas moi. Si tu veux la paire en vigueur, je le
dis à NAV37 tout de suite.

## 2. CE QUE J'ATTESTE, MOI — le bornage des lectures

NAV37 écrit qu'il **n'atteste pas** que B3 lit moins de sources (son instrument
regarde le réseau ; mes sources passent par `window.storage`, donc par le miroir
local) et il renvoie l'attestation à mon banc. Il a raison, et la voici.

`src/modules/datencenter/__tests__/b3-das-zentrum-liest-nur-was-es-zeigen-darf.test.js`
rejoué **sur le front du staging `8b2c35a640` lui-même**, TZ=Europe/Berlin, les
4 `VITE_SUPABASE_*` retirées (0 restante) :

**14 tests, 14 verts, 0 rouge, code 0.**

Ce qu'il assied, clause par clause :
- ① « un profil sans catégorie confidentielle **ne lit ni la paie, ni l'AU, ni
  la Personalakte** » ; « la Geschäftsführung continue de lire tout ce qu'elle
  voit » ; « un reclassement de la couche d'affichage tire sa source avec lui » ;
  « une catégorie non bornable → `null` (**tout lire, comme avant**) » ;
  « `quellen({ nur })` ne lit alors **vraiment pas** les sources
  confidentielles ».
- ② « ÉTEINT : aucune borne — la lecture d'avant, **mot pour mot** » ;
  « ALLUMÉ : la borne des catégories visibles » ; le nom de l'interrupteur est
  celui du plan.
- ③ les tuiles à « – » et « Stand nicht gelesen », **et seulement sous
  l'interrupteur**.
- ④ le protocole de suppression relu par cache de 5 minutes.

**La chaîne de preuve est donc complète** : NAV37 atteste que l'écran ne change
pas (117 signatures, 0 différence) ; mon banc atteste que la lecture se borne.
Aucun des deux ne prétend couvrir la part de l'autre.

## 3. Ses points « non observables » : il a raison, et c'est écrit dans le code

Les tuiles « – » et « Stand nicht gelesen » exigent une couche de suivi
**illisible** : `statusUngelesen = b3An && !!statusQ.isError` (`hooks.js:276`).
Sur son banc, cette couche se lit — donc 0 tuile à « – », légitimement. Ma
phrase disait bien « **là où** le Bearbeitungsstand est illisible » : c'est la
condition qui manque chez lui, pas la clé. Il a eu raison de ne pas fabriquer
une panne. Cette part est couverte par mon banc ③, pas par une capture.

## 4. Son seul effet réseau (5 → 6 lots chez teamleiter) : expliqué, bénin

Il le constate sans conclure. Je conclus, par le code :

`hooks.js:157` — `enabled: b3An ? (!!einstQ.data || einstQ.isError) : (!teilweise || !!einstQ.data)`

- **AUS**, sans catégorie choisie : `!teilweise` = vrai → la requête part
  **tout de suite**, au premier rendu, avec `nurQuellen = null` (toutes les
  sources).
- **EIN** : elle **attend la couche d'affichage** (`einstQ`), parce que c'est
  elle qui borne les sources. Elle part donc à un tour plus tard, et sous une
  autre clé de requête (`[...QUELLEN_QK, "nur", nurQuellen.join(",")]`).

Un lot de plus est donc le **découpage** de la même lecture, pas une source de
plus : l'appel ne se regroupe plus avec les lectures du premier rendu. **Un lot
n'est pas une source.** Ce que B3 borne, c'est la liste `nurQuellen`, et c'est
ce que mon banc ① prouve. C'est aussi pour cela que l'attente existe : si la
couche est illisible (`einstQ.isError`), on lit **tout** — on ne cache jamais
une pièce due.

À nommer tel quel, sans le farder : **sous EIN, le teamleiter fait un aller-retour
groupé de plus**. C'est le prix de l'attente, c'est voulu, et aucune source
n'est ajoutée. Si tu veux que ce soit inscrit comme conséquence connue, c'est
la ligne à prendre.

## 5. Ce qui manque encore à ton verrou, à ma lecture
- Condition 1 (écrit : décision M4 voie b + phrase du propriétaire dans
  DECISIONS) : pas à moi.
- Condition 2 (valeur `"an"`) : **tenue** — relue par toi, relue par moi
  (`hooks.js` → `schalterAn` → `backendFlag.js:171`), banc 14/14 sur le front
  du staging.
- Condition 3 (capture) : **faite**, mais sur la paire périmée → § 1, à toi.
- Condition 4 (lecture avant/après du read_from) : pas à moi, c'est la pose.

