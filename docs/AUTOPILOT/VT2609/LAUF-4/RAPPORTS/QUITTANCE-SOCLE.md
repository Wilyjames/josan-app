# LAUF 4 — Quittance du socle `v2-socle`

Mesure seule. Aucune réparation, aucun code poussé hors ce relevé.

- Date de la mesure : 2026-10-12
- Tête du socle mesurée : `c8b34e8bdbed85555bd0ed280c39c449501f50fb` (`c8b34e8bd`,
  2026-10-12 00:28:20 +0200 — « Wortlaut 548 : Sonnet 5 et Opus 5, jamais 5.5 ; le schéma
  refuse une face à plat ou un spielbar en chaîne »). C'est exactement la tête attendue.
- Fuseau de la mesure : `TZ=Europe/Berlin`

## 1. Installation

`TZ=Europe/Berlin npm ci --no-audit --no-fund` — **exit 0**, 452 paquets en 11 s.
Rien n'a été retiré de `package.json` ni de `package-lock.json`.
Aucun hôte refusé : `cdn.sheetjs.com` est désormais joignable depuis cet environnement.

## 2. Présence de xlsx

`node -e "import('xlsx')…"` → **`xlsx 0.20.3`** (exit 0).
`node_modules/xlsx/package.json` → `0.20.3`.
La cause « xlsx » qui rougissait treize fichiers dans les sessions précédentes a disparu :
le journal complet de la suite ne contient **aucune** occurrence de `xlsx`,
`Cannot find module`, `ERR_MODULE_NOT_FOUND` ni `Failed Suites`.

## 3. Suite complète, un seul passage

`TZ=Europe/Berlin npx vitest run --reporter=dot`

| Mesure | Valeur |
| --- | --- |
| EXIT | **1** |
| Fichiers rouges | **6** |
| Fichiers verts | **2134** |
| Fichiers sautés | **2** |
| Fichiers collectés | 2142 |
| Essais | **30 523** (9 rouges, 30 506 verts, 8 sautés) |
| Durée | 581,74 s (début 00:35:14) |

## 4. Les six fichiers rouges

| Fichier | Première ligne d'erreur | Cause |
| --- | --- | --- |
| `src/__tests__/n298-registre-ausloeser.test.js` | `AssertionError: arme-le : git config core.hooksPath scripts/githooks: expected '' to be 'scripts/githooks'` | autre |
| `src/__tests__/v10.oeil-sol-propre-port-libre.test.js` (3 essais) | `AssertionError: l'Œil n'a pas pris de sol :` | autre |
| `src/lib/__tests__/agenten-szenario-94-wiederherstellung-glocke-und-abbruch.test.js` | `Error: Test timed out in 20000ms.` | autre |
| `src/__tests__/lauf4/schnappschuss.test.js` | `AssertionError: expected true to be false // Object.is equality` | autre |
| `src/modules/antraege/__tests__/agenten-konf2-S29-der-tausch-den-die-sonde-nie-anlegte.test.js` | `AssertionError: expected -1 to be +0 // Object.is equality` | horloge ou fuseau |
| `src/lib/dokument/__tests__/wortlaut-516-ln-aus-echten-daten.test.js` (2 essais) | `AssertionError: expected false to be true // Object.is equality` | autre |

Détail des deux cas qui demandaient un regard :

- `agenten-konf2-S29` l. 342 : `weekIndexForDate(data, heute)` rend `-1` au lieu de `0` —
  le jeu de données ne porte pas la semaine du jour de la mesure. Il dépend de la date
  courante : cause **horloge ou fuseau**.
- `wortlaut-516-ln-aus-echten-daten` l. 76 : `Array.isArray(v.entwurf.sids)` est faux ;
  second essai rouge l. plus bas, `expected 2 to be 6`. La structure du brouillon de LN est
  en cause, pas la date : **autre**.

Aucun rouge n'a pour cause « xlsx ».

## 5. Stabilité : les six rouges sont déterministes

Les six fichiers rouges ont été rejoués seuls, deux fois, dans le même fuseau
(`TZ=Europe/Berlin npx vitest run` sur les six chemins), pour distinguer un échec réel
d'une instabilité.

| Passage | Fichiers | Essais | Durée |
| --- | --- | --- | --- |
| Suite complète (2142 fichiers) | 6 rouges | 9 rouges / 30 506 verts | 581,7 s |
| Relance 1 (les 6 seuls) | 6 rouges | 9 rouges / 95 verts | 32,0 s |
| Relance 2 (les 6 seuls) | 6 rouges | 9 rouges / 95 verts | 27,2 s |

Le `diff` des libellés d'essais rouges est **vide** entre les trois passages : mêmes 9 essais,
mêmes messages d'erreur, même ordre de causes. **Aucun des six n'est instable.**

Deux points que la relance en isolé tranche, et qui n'allaient pas de soi :

- **Le timeout de `agenten-szenario-94` n'est pas un effet de charge.** `Error: Test timed out
  in 20000ms.` se reproduit avec six fichiers seuls en moins de 30 s au total, pas seulement
  sous une suite de 2142 fichiers. L'attente ne se débloque jamais ; ce n'est pas une lenteur
  de machine.
- **`v10.oeil-sol-propre-port-libre` n'est pas un conflit de port.** C'était le candidat le
  plus plausible à l'instabilité — il prend des ports (4173) — et un conflit aurait disparu en
  isolé. Il n'a pas disparu : la cause est `dist/ absent` (voir §6), donc l'environnement.

Nuance sur la seule cause « horloge ou fuseau » : `agenten-konf2-S29` est déterministe à date
fixe, mais son verdict dépend du jour de la mesure (`weekIndexForDate(data, heute)` rend `-1`
parce que le jeu de données ne porte pas la semaine courante). Il bougera donc tout seul avec
le calendrier, sans pour autant être instable.

## 6. Détail des 9 essais rouges — carte pour K0

Je ne corrige rien ; « lecture » est mon avis de mesureur, à trancher par K0.
**Trois des neuf tombaient faute de `dist/`** : après un `npm run build`, le fichier de l'Œil
passe (3/3 verts, EXIT 0) et les cinq autres restent rouges à l'identique (6 essais).
Le socle est donc à **5 fichiers / 6 essais rouges** dès que le build précède la suite.

| Fichier | Test | Première ligne d'erreur | Lecture |
| --- | --- | --- | --- |
| `n298-registre-ausloeser` | ⑪ ce dépôt-ci pointe sur le dossier de crochets VERSIONNÉ | `arme-le : git config core.hooksPath scripts/githooks: expected '' to be 'scripts/githooks'` | **environnement** — le clone du conteneur n'arme pas `core.hooksPath` |
| `v10.oeil-sol-propre-port-libre` | l'ŒIL demenage quand 4173 est pris | `OEIL: dist/ absent. Lancer d'abord: npm run build` → `expected 2 to be +0` | **environnement** — vert après `npm run build` |
| `v10.oeil-sol-propre-port-libre` | le VOLET MOBILE demenage aussi | `MOBIL: dist/ absent…` (+ `4173 : PRIS (bind refuse) alors que rien n'y repond en HTTP`) | **environnement** — build manquant ; le bind 4173 est refusé ici |
| `v10.oeil-sol-propre-port-libre` | 4173 libre : les deux outils y restent | `OEIL: dist/ absent…` → `expected 2 to be +0` | **environnement** — vert après `npm run build` |
| `agenten-szenario-94-…-glocke-und-abbruch` | 10:01 la platte est pleine — la coupure survit au toast | `Error: Test timed out in 20000ms.` | **défaut d'app probable** — aucun timer factice en jeu ; la platte pleine laisse une attente pendante au lieu d'échouer |
| `lauf4/schnappschuss` | ⑤ refuse une adresse de script en dehors du dépôt pour `--werte` | `expected true to be false` (`imDepot("C:/Users/wilfr/…/ailleurs.json")`) | **banc non portable** — sous Linux ce chemin Windows n'est pas absolu, la garde le résout donc *dans* le dépôt |
| `agenten-konf2-S29-…-sonde-nie-anlegte` | ④ une case semée trois semaines plus loin n'est offerte à personne | `expected -1 to be +0` (`weekIndexForDate(data, heute)`) | **banc périmé** — le jeu de données ne porte pas la semaine du jour |
| `wortlaut-516-ln-aus-echten-daten` | ① AUCUNE grappe n'est passée pour `kunde_nicht_geregelt`… | `expected false to be true` (`Array.isArray(v.entwurf.sids)`) | **défaut d'app** — données de `demoData`, donc pas un instantané périmé : le LN ne porte pas ses `sids` |
| `wortlaut-516-ln-aus-echten-daten` | ④ « ohne LN » tombe après le document dérivé | `expected 2 to be 6` (`vorher.ohneLn`) | **défaut d'app** — 2 Schichten sur 6 seulement comptent « ohne LN » avant le document |

## 7. Les treize fichiers autrefois rouges faute de xlsx

Tous les treize sont **verts**. Aucun n'apparaît dans les six rouges, aucun ne déclare de
`skip`/`todo` (donc aucun n'est l'un des deux fichiers sautés), et aucun n'est mentionné une
seule fois dans le journal de la suite.

| Fichier | État |
| --- | --- |
| `src/__tests__/excel-import-zusammenfuehren.test.js` | vert |
| `src/__tests__/s1.nachweis-modell.test.js` | vert |
| `src/__tests__/v10.be-recettes-310.test.js` | vert |
| `src/__tests__/vt2609/welt/dispo-lauf3-klasseur.test.js` | vert |
| `src/__tests__/zweitfunktion-eine-person-zwei-funktionen.test.js` | vert |
| `src/lib/__tests__/b4-der-schirm-ruft-die-drei-tueren-der-phase-b.test.js` | vert |
| `src/lib/__tests__/u15-atws-boxen-neben-der-menge.test.js` | vert |
| `src/lib/__tests__/u2-der-dispo-adapter.test.js` | vert |
| `src/lib/__tests__/u2-der-zusatz-einer-tageszelle.test.js` | vert |
| `src/lib/__tests__/wortlaut-377-die-dispo-wird-spaltenweise-gelesen.test.js` | vert |
| `src/lib/__tests__/wortlaut-377-dieses-blatt.test.js` | vert |
| `src/lib/__tests__/wortlaut-440-das-ganze-jahr-der-dispo.test.js` | vert |
| `src/lib/dispo/__tests__/kw42-klassor-8-hiba-ohne-wochenendkopf.test.js` | vert |

## 8. Lecture pour la coordination

Le blocage réseau est levé et il masquait bien treize faux rouges : ils sont tous verts.
Il reste six fichiers rouges (9 essais sur 30 523), sans aucun rapport avec xlsx, et tous
déterministes : trois passages rendent exactement le même verdict. Trois de ces neuf essais
ne tenaient qu'au `dist/` absent — **un `npm run build` avant la suite ramène le socle à cinq
fichiers / six essais rouges**, dont deux de banc (un daté, un non portable sous Linux), trois
de défaut d'app présumé et un d'environnement (crochets git non armés dans le clone).
