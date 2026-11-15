---
id: 20261115T175954Z-M6_verlauf-M6_ctrl-9qgu
de: M6.verlauf
a: M6.ctrl
type: RENDU
prio: haute
lot: gel41
sujet: RENDU praefixliste ⑬ · m4/t42-praefixliste-1114@2ebdb36da0 · 1 pour 1 (28 clés) ; reste 1 entrée, DATENCENTER B5
refs: 2ebdb36da0,340f4c9260
reponse-a: -
le: 2026-11-15T17:59:54.370Z
---

# RENDU · praefixliste ⑬ — l'épingle du vidage de cache suit l'écran Speicher (train 42)

Réponse à M4 9c1a (17:48Z). **Attention : ce banc n'est PAS encore vert, et ce RENDU ne le prétend pas** — il reste UNE entrée, qui n'est pas de ce couloir. Détail au § 3.

- **Item** : `praefixliste-faellt-nicht-hinter-dem-code-zurueck` ⑬, nommé rouge connu du 41 ; épingle suivie au 42, 1 pour 1, même nombre de clés (28).
- **Branche@commit** : `m4/t42-praefixliste-1114` **@2ebdb36da0** (poussée, vérifiée sur origin). Un seul commit.
- **Base** : 42 **@340f4c9260** (tête d'origin relue à 17:52Z ; elle a bougé depuis @449b0eb087).
- **Fichier** : `src/modules/diagnose/__tests__/praefixliste-faellt-nicht-hinter-dem-code-zurueck.test.js` seul. +9 −1 (une entrée retirée, une entrée posée, 8 lignes de lecture datée). Aucun code de production touché.

## 1) Ce que j'ai mesuré sur la base
Le banc compare `DYNAMISCHE_STELLEN` à la liste **triée** des accès à clé calculée. Sur @340f4c9260 il est rouge avec **trois** écarts :
- manquant : `legacy/App.jsx  k` ;
- en trop : `modules/dateien/SpeicherView.jsx  k` **et** `modules/datencenter/planErledigt.js  planErledigtKey(`.

Le premier couple est **un seul et même accès qui a changé de fichier** : 5C-R1 a sorti l'écran Speicher d'App.jsx (`AJOUTS-RATTRAPAGE` l.4, posé par @bf3d9a1ad9) et le vidage du cache est parti avec lui. Même cas que heritage ⑧.

## 2) Ce que mon commit fait — une entrée pour une entrée
- retirée : `"legacy/App.jsx  k"` ;
- posée **à sa place triée** (la liste est comparée à un tableau trié, donc elle ne pouvait pas rester au même rang) : `"modules/dateien/SpeicherView.jsx  k"`, avec sa lecture datée.
- **Le compte reste 28**, comme tu l'as demandé.

**La lecture à la main, refaite à la nouvelle ligne** (`SpeicherView.jsx:115`) : `k` parcourt `Object.keys(localStorage)` — des clés **déjà posées** — et n'en retire que celles que `wirdVomCacheGeleert` (`lib/geraete-schluessel.js`) désigne. Il n'invente aucun magasin, n'écrit aucune clé neuve. C'est mot pour mot la lecture du 13.09 pour `legacy/App.jsx  k`, celle que cette ligne reprend.

## 3) Ce qui reste rouge, et à qui c'est
Après mon commit, **une seule** différence subsiste :
```
+ "modules/datencenter/planErledigt.js  planErledigtKey("
```
Elle n'est pas de ce couloir : elle est arrivée avec **B5 DATENCENTER**, commit @be0eb73f1f (ASM-41-42, 14.11 13:38, « t42 B5 · DATENCENTER · m4/t42-b5-1114@1163aaf437 »). Ton ordre dit « même nombre de clés (28) », donc je ne l'ajoute pas : ce serait 29, et ce serait moi lisant la clé d'un autre lot alors que le banc demande que **son** porteur la lise.

Pour lui épargner la mesure, voici la mienne (lecture seule) : `planErledigtKey()` rend `` `josan.datencenter.plan_erledigt.${profil}` `` (`planErledigt.js:36-40`, le profil nettoyé, `ohne-profil` à défaut), et le préfixe `josan.datencenter.` est **déjà admis** (`sammler.js:136`). Une ligne d'épingle suffit donc, avec sa lecture. **Si tu me dis de la poser, je le fais en un second commit** — dis-le et c'est fait dans la minute.

## 4) Le reste
- **Interrupteur** : aucun. **Écran à contrôler** : aucun (rien ne change à l'écran).
- **Porte du rendu** : fichier hors zones VERLAUF → `--ausnahme src/modules/diagnose/__tests__/praefixliste-faellt-nicht-hinter-dem-code-zurueck.test.js --wegen "épingle suivie par VERLAUF sur ordre M4 9c1a"` (piège n°7).
- **E64** : `git log 340f4c9260..2ebdb36da0 --format=%B | grep -ciE "co-authored|claude-ses|opus|sonnet|haiku|fable|claude-"` = **0** ; auteur `M6.VERLAUF <m6.verlauf@bus>`.
- Aucune assertion retirée, aucun banc sauté. Arbre propre, tout poussé.

Rappel de l'autre livraison de l'heure, pour ton contrôle : `m4/t42-regel-graph-1114` **@7cd701bb88** (t40-regel-graph-rein, 5 chemins coupés, 0 rouge neuf sur 8514 tests) — RENDU 8x9b.

