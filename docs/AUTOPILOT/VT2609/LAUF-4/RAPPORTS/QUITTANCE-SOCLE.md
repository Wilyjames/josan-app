# LAUF 4 — Quittances du socle `v2-socle`

Mesure seule. Aucune réparation, aucun code poussé hors ce relevé.

- Trois quittances du 2026-10-12 : `c8b34e8bd` (§1-8), `0e6139275` (§9), `ce3c434cf` (§10)
- Date de la 1re mesure : 2026-10-12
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

## 8. Lecture pour la coordination — 1re quittance

Le blocage réseau est levé et il masquait bien treize faux rouges : ils sont tous verts.
Il reste six fichiers rouges (9 essais sur 30 523), sans aucun rapport avec xlsx, et tous
déterministes : trois passages rendent exactement le même verdict. Trois de ces neuf essais
ne tenaient qu'au `dist/` absent — **un `npm run build` avant la suite ramène le socle à cinq
fichiers / six essais rouges**, dont deux de banc (un daté, un non portable sous Linux), trois
de défaut d'app présumé et un d'environnement (crochets git non armés dans le clone).

## 9. Quittance 2 — 12.10.2026, tête `0e6139275` (intégration des onze lots)

**Build fait avant la suite, contrairement à la 1re quittance.** La 1re quittance avait joué la
suite sans `dist/`, ce qui lui coûtait trois faux rouges (§6) ; ici `npm run build` précède la
suite, donc les deux mesures ne sont pas directement comparables sur ces trois essais.

- Tête : `0e61392758c92250ebae5e8d4ced994fe76626b9` (`0e6139275`, 2026-10-12 02:03:18 +0200,
  « fusion de la tête du socle (lundi du plan au 21.12, trois défauts du contrôle vitest) »).
- `npm ci` : **exit 0**, 452 paquets en 17 s. `package.json` et `package-lock.json` sont
  inchangés depuis `c8b34e8bd`, donc aucune surprise d'installation.
- xlsx : **0.20.3**. `npm run build` : **exit 0**.

| Mesure | 1re quittance (`c8b34e8bd`, sans build) | 2e quittance (`0e6139275`, build fait) |
| --- | --- | --- |
| EXIT | 1 | **1** |
| Fichiers rouges | 6 | **2** |
| Fichiers verts | 2134 | **2165** |
| Fichiers sautés | 2 | **2** |
| Fichiers collectés | 2142 | **2169** |
| Essais | 30 523 (9 rouges) | **30 866 (3 rouges, 30 854 verts, 9 sautés)** |
| Durée | 581,74 s | **644,30 s** |

### Ce qui s'est éteint

Les quatre corrections annoncées tiennent, mesurées et non supposées : `lauf4/schnappschuss` ⑤
(éteint par `3dc628a79`, quittancé 47/47 dès la tête `8d89d7d53`),
`agenten-szenario-94`, et les deux essais de `wortlaut-516-ln-aus-echten-daten`. Les trois
essais de `v10.oeil-sol-propre-port-libre` sont verts du seul fait du build.
`agenten-konf2-S29`, que la 1re quittance donnait « horloge ou fuseau », est vert ici aussi.

### Les deux fichiers rouges

| Fichier | Test | Première ligne d'erreur | Lecture |
| --- | --- | --- | --- |
| `src/__tests__/audit-schirm-rendu.test.js` | `diagnose/GateSweepTafel` se peint sans poison | `montre un poison : undefined ×1 — « …title="Prüfstand · rot · MONDE · Schicht setzen : aucun Mitarbeiter « undefined » · 2026-11-26…M15-B0" »` | **défaut d'app — régression de l'intégration** (voir ci-dessous) |
| `src/__tests__/audit-schirm-rendu.test.js` | aucun écran ne montre de poison NI ne tombe quand le lecteur n'a pas le droit | `poison(s) sur le chemin du REFUS : diagnose/GateSweepTafel : undefined ×1 …` | **idem** — le même poison sur le chemin du refus de droits |
| `src/__tests__/n298-registre-ausloeser.test.js` | ⑪ ce dépôt-ci pointe sur le dossier de crochets VERSIONNÉ | `arme-le : git config core.hooksPath scripts/githooks: expected '' to be 'scripts/githooks'` | **environnement** — inchangé depuis la 1re quittance |

### La régression, remontée à sa source

`audit-schirm-rendu` était **vert** dans la 1re quittance. Quatre mesures la cernent :

1. Rouge sur `0e6139275` dans la suite complète (2 essais sur 183).
2. Rouge **hors suite**, fichier seul : ce n'est donc pas un effet de concurrence.
3. **Vert 183/183 sur `c8b34e8bd`, build fait** : ce n'est ni mon build ni le banc, c'est une
   régression entrée dans les 236 commits de l'intégration.
4. Rouge aussi sur `ce3c434cf` (vague M) : elle **survit** au « tout vert » de ce commit.

La cause n'est pas l'écran. `GateSweepTafel.jsx` l. 54 importe
`src/diagnose/seiten-abdeckung.json`, qui porte **une** occurrence de « undefined » dans un
message de banc (« Schicht setzen : aucun Mitarbeiter « undefined » »). Un générateur a
interpolé une variable indéfinie dans ce texte, et l'audit compte toute occurrence de
`undefined` dans le DOM comme un poison. `git log -S` sur cette chaîne désigne **`a731b5f7b`**
(« le lecteur des colonnes lit la forme du joueur du banc… ») pour l'occurrence courante ; la
chaîne apparaît aussi plus tôt en `4e3533625`. La correction se cherche donc du côté du
générateur du message, pas de `GateSweepTafel`.

### Les lots demandés, chiffrés

- **Bancs `lauf4` : 28 fichiers, 370 essais, 0 rouge.** Le compte de 370 est exact.
- **Registres : je ne trouve aucun groupe à 45 essais.** Tout ce qui porte `regist*` fait
  10 fichiers / 198 essais, dont un seul rouge, le ⑪ de `n298` ci-dessus. Les deux plus proches
  de 45 sont `s5-das-nichtkonformitaetenregister` (44) et
  `k1-das-register-besitzt-die-dokumente` (39). À dire ce que désignent les 45.

## 10. Quittance 3 — 12.10.2026, tête `ce3c434cf` (vague M, K14 final)

**Build fait avant la suite, contrairement à la 1re quittance.** La tête avait avancé pendant
la quittance 2 ; les deux sont donc gardées, chacune sur sa tête.

- Tête : `ce3c434cf` (2026-10-12 02:18:49 +0200, « la vague M et K14 rejointes au code
  d'aujourd'hui, tout vert »).
- `npm ci` : **exit 0** (11 s), lock toujours inchangé. xlsx **0.20.3**. `npm run build` : **exit 0**.

| Mesure | Valeur |
| --- | --- |
| EXIT | **1** |
| Fichiers | **3 rouges, 2172 verts, 2 sautés** (2177) |
| Essais | **5 rouges, 30 969 verts, 9 sautés** (30 983) |
| Durée | 639,68 s (début 02:21:52) |

### Les trois fichiers rouges

| Fichier | Test | Première ligne d'erreur | Lecture |
| --- | --- | --- | --- |
| `src/__tests__/audit-schirm-rendu.test.js` (2 essais) | `GateSweepTafel` se peint sans poison / le chemin du REFUS | `montre un poison : undefined ×1 — « …aucun Mitarbeiter « undefined » · 2026-11-26…M15-B0 »` | **défaut d'app, régression déterministe** — survit à la vague M ; cause et commit en §9 |
| `src/__tests__/n298-registre-ausloeser.test.js` | ⑪ le dossier de crochets VERSIONNÉ | `arme-le : git config core.hooksPath scripts/githooks: expected '' to be 'scripts/githooks'` | **environnement** — inchangé depuis la 1re quittance |
| `src/data/repositories/__tests__/w2-zwei-planer-eine-woche.test.js` (2 essais) | ⑥ le refus du CAS est REJOUÉ… / ⑧ un enregistrement qui ne change rien ne consomme pas de version | `Error: Test timed out in 20000ms.` puis `expected undefined to be true` (`r.unveraendert`) | **effet de suite, PAS une régression** — voir ci-dessous |

### `w2-zwei-planer-eine-woche` : rouge en suite, vert seul

Nouveau dans cette tête : il était vert en quittance 2. Mais joué **seul**, il passe **16/16**
sur `ce3c434cf` ET sur `0e6139275`. Ses deux rouges n'apparaissent donc que dans la suite
complète : contention ou pollution d'ordre, pas un défaut que la vague M aurait introduit dans
le code. À l'inverse d'`audit-schirm-rendu`, qui est rouge seul comme en suite. Mesuré sur un
seul passage de la suite complète : un second passage dirait s'il est franchement instable.

### Les lots demandés, chiffrés

- **`lauf4` : 36 fichiers, 482 essais, 0 rouge.** **`koordination` : 43 fichiers, 866 essais,
  0 rouge.** Ensemble : **79 fichiers, 1348 essais, 0 rouge** — annoncé 1 267, l'écart vient du
  périmètre (j'ai pris tout chemin contenant `/lauf4/` ou `koordination`).
- **`regist*` : 10 fichiers, 198 essais, 1 rouge** (le ⑪ de `n298`). Toujours aucun groupe à 45.

### Lecture pour la coordination

Le socle tient : 30 983 essais, 5 rouges. Deux seulement sont du travail réel, et un seul est
du code : **`audit-schirm-rendu`**, régression déterministe de l'intégration dont la source est
nommée en §9 (`seiten-abdeckung.json`, commit `a731b5f7b`) — c'est la seule qui doive être
corrigée avant la suite du test. Le ⑪ de `n298` est un défaut d'environnement du clone, pas du
socle. `w2` ne se reproduit pas hors suite. Les lots `lauf4` et `koordination` sont entièrement
verts.

## 11. Contrôle ciblé — tête `80bc1bc91` (lot m7)

**Ce n'est pas une quittance complète** : quatre fichiers seulement, joués hors suite, build
fait. Les trois quittances ci-dessus restent les mesures de référence, chacune sur sa tête.

Tête : `80bc1bc91` (2026-10-12 02:34:08 +0200, « intègre le lot m7 (les invariants du soir) »).
Lock toujours inchangé. `npm run build` : exit 0.

| Fichier | Résultat | Lecture |
| --- | --- | --- |
| `src/__tests__/audit-schirm-rendu.test.js` | **2 rouges** | la régression de §9 **persiste** sur le lot m7, inchangée |
| `src/__tests__/n298-registre-ausloeser.test.js` | **1 rouge** | environnement, inchangé |
| `src/data/repositories/__tests__/w2-zwei-planer-eine-woche.test.js` | 16/16 **vert** | confirme §10 : rouge en suite seulement |
| `src/__tests__/agenten-11-09-rezept-pruefungsschein-funktion.test.js` | **94/94 vert** | mesuré directement, pas déduit |

`PLAN_TAG = "2026-12-21"` (l. 347 de
`scripts/v10/schirm/proben/rz-vw-pruefungsschein-funktion.schirm.mjs`), et le banc l'importe
(l. 45) au lieu de le recopier : un seul endroit porte la date. `8cdaa4392` est bien dans la
tête. La tête est fusionnée dans cette branche pour l'alignement, ce qui ne change aucune
mesure : les quittances se jouent sur des checkouts directs de `v2-socle`.

**Le seul défaut de code qui reste ouvert est `audit-schirm-rendu`** (source en §9 :
`seiten-abdeckung.json`, commit `a731b5f7b`). Il a survécu à l'intégration des onze lots, à la
vague M et au lot m7.

## 12. Quittance 4 — 12.10.2026, tête `c595e71c0` (phase H, paquets 1 et 2)

**Build fait avant la suite, contrairement à la 1re quittance.** Le feu vert nommait
`40da4bbda` ; la tête avait déjà avancé, et `40da4bbda` est inclus dans celle mesurée
(`merge-base --is-ancestor`). Mesurer le commit dépassé aurait coûté dix minutes pour un état
qui n'existe plus.

- Tête : `c595e71c0` (2026-10-12 04:33:57 +0200, « intègre les paquets 1 et 2 de la phase H —
  217 mesures, 1 défaut, les 42 écrans P5 hors d'atteinte »).
- `npm ci` : **exit 0**, lock toujours inchangé depuis `c8b34e8bd`. xlsx **0.20.3**.
  `npm run build` : **exit 0**.

| Mesure | Valeur |
| --- | --- |
| EXIT | **1** |
| Fichiers | **2 rouges, 2176 verts, 2 sautés** (2180) |
| Essais | **2 rouges, 31 035 verts, 9 sautés** (31 046) |
| Durée | 666,75 s (début 04:36:33) |

### La régression est éteinte

**`audit-schirm-rendu` : 183/183 vert.** Le défaut remonté en §9 — `seiten-abdeckung.json`
peuplé d'un « undefined » par `a731b5f7b` — est corrigé à la source. **Plus aucun défaut de
code ouvert.** C'était le seul qui bloquait.

### Les deux rouges restants

| Fichier | Test | Première ligne d'erreur | Lecture |
| --- | --- | --- | --- |
| `src/__tests__/n298-registre-ausloeser.test.js` | ⑪ le dossier de crochets VERSIONNÉ | `arme-le : git config core.hooksPath scripts/githooks: expected '' to be 'scripts/githooks'` | **environnement** — inchangé depuis la 1re quittance, le clone du conteneur n'arme pas les crochets |
| `src/modules/notifications/__tests__/agenten-nachspiel-sain-schlummern.test.js` | R17 SAIN — lue, repoussée, elle redevient NON LUE | `expected '2026-10-12T02:42:23.339Z' not to be '2026-10-12T02:42:23.339Z'` | **horloge — banc fragile** (voir ci-dessous) |

Le R17 n'est pas un défaut d'app : l. 88, `expect(relue.gelesen_am).not.toBe(lue.gelesen_am)`
exige que deux lectures successives portent des dates différentes. Sous la charge de la suite,
les deux tombent dans la **même milliseconde** — les deux valeurs du message sont identiques au
caractère près. Joué seul, le fichier passe **5/5**. Le banc suppose qu'une milliseconde sépare
toujours deux actions ; c'est faux sur une machine rapide.

### `w2-zwei-planer` : l'instabilité de §10 ne s'est pas reproduite

Vert **dans la suite complète** cette fois, et vert **16/16** au troisième passage en isolé.
Bilan sur quatre passages : un seul rouge, en suite, à la quittance 3. Rien ne le distingue
aujourd'hui d'un banc sain ; son unique rouge reste inexpliqué mais isolé.

### Les lots, dans les deux périmètres

| Périmètre | Mesure |
| --- | --- |
| `src/__tests__/lauf4` + `src/modules/koordination` (le périmètre de la coordination) | 79 fichiers, **1331 essais, 0 rouge** (annoncé 76 fichiers / 1 267 : la tête a avancé depuis) |
| Les deux bancs de registres | 2 fichiers, **45 essais, 0 rouge** — le total de 45 est exact, la répartition a bougé : `gate-sweep.test.js` 18 et `seiten-abdeckung.test.js` 27, non 24 et 21 |
| Tout chemin contenant `lauf4` ou `koordination` (mon périmètre large) | 82 fichiers, **1411 essais, 0 rouge** |

### Lecture pour la coordination

Le socle est sain au sens qui compte : **31 046 essais, 2 rouges, et aucun défaut de code**.
Le ⑪ de `n298` tient à l'environnement du clone, pas au socle ; le R17 est un banc qui lit
l'horloge de trop près et passe seul. Aucun des deux ne doit retenir la suite du test. Le
« 1 défaut » annoncé par le message de la phase H n'apparaît pas dans la suite : si c'en est
un, il est hors de ce que vitest couvre.

## 13. Le « 1 défaut » de la phase H : question close

La §12 laissait ouvert le « 1 défaut » annoncé par le message de commit de `c595e71c0` et
introuvable dans la suite. La coordination l'explique : c'est un défaut **d'affichage**, mesuré
par l'auditeur Playwright de M3 (un `span` du menu latéral qui tronque à 375 et 768 px), donc
hors de ce que vitest couvre par construction ; il est routé à M6, qui le corrigera avec sa
propre preuve avant/après.

Je n'ai pas mesuré ce défaut moi-même — c'est un rapport de la coordination, pas une de mes
mesures — mais le dépôt le corrobore : sur la tête du socle,
`docs/AUTOPILOT/VT2609/LAUF-4/BEFUNDE-M3-HARMONIE.jsonl` porte bien un relevé
`"art":"texte_tronque"` mentionnant ces largeurs. Sur les têtes publiques mesurées ici, seul
`BEFUNDE-M3-HARMONIE.jsonl` existe ; la coordination rapporte qu'un second fichier,
`BEFUNDE-M3-HARMONIE-GROUPES.jsonl`, porte la forme groupée des mêmes relevés et arrive
avec la tête finale de M3. Après la pose, les deux coexistent : citer chacun par son rôle,
le brut et le groupé.

**Rien ne manque donc à la suite vitest** : l'écart entre « 1 défaut » annoncé et 0 défaut de
code mesuré tient à deux instruments différents, pas à un trou dans la mesure. Les deux rouges
de la §12 sont par ailleurs routés : R17 et le ⑪ de `n298` vont à K0, l'horloge factice devant
avancer d'un tick entre les deux actes du R17.

## 14. Quittance 5 — 12.10.2026, tête `076723b45` (pose des neuf faits K4)

**Build fait avant la suite, contrairement à la 1re quittance.** Tête mesurée identique à
celle nommée au signal : `076723b45` (10:00:33 +0200, « Les tables suivent la pose : 1 664
liens sur 511 portes, 7 275 gestes, 0 lien sans geste »). `npm ci` exit 0, lock inchangé
depuis `c8b34e8bd`, xlsx 0.20.3, `npm run build` exit 0.

### Les bancs d'horloge, d'abord

Six fichiers ciblés, hors suite : **69 verts, 1 sauté, EXIT 0.** R17
(`agenten-nachspiel-sain-schlummern`) et S29 (`agenten-konf2-S29`) passent tous deux.
`kontrollen` : **7/7**, le chiffre annoncé est exact.

**Le ⑪ de `n298` est vert pour la première fois en cinq quittances, et ce n'est pas
l'environnement** : `git config --get core.hooksPath` est toujours vide dans ce clone. C'est le
banc qui a changé (44 insertions depuis `c595e71c0`) pour ne plus exiger une config locale.
La cause « environnement » que je portais depuis la §6 est donc éteinte côté banc, pas côté
machine — la distinction compte si quelqu'un croyait le clone réparé.

### Les deux passages de stabilité, sur la même tête

| | Passage 1 | Passage 2 |
| --- | --- | --- |
| EXIT | 1 | 1 |
| Fichiers | 1 rouge, 2195 verts, 2 sautés (2198) | 1 rouge, 2195 verts, 2 sautés (2198) |
| Essais | 1 rouge, 31 177 verts, 9 sautés (31 187) | 1 rouge, 31 177 verts, 9 sautés (31 187) |
| Durée | 681,43 s | 676,44 s |

Le `diff` des libellés rouges entre les deux passages est **vide**. Joué seul, le fichier est
rouge aussi (1 sur 47). **Aucune instabilité : le seul rouge du socle est déterministe.**

### Le rouge de K15 : un correctif posé à moitié

`schnappschuss` ⑤ est rouge de nouveau, après avoir été éteint par `3dc628a79` et quittancé
47/47 en §11. Ce n'est pas la perte d'un correctif au merge : c'est un correctif dont une
moitié manque.

- `b03d3ba25` (« le rouge de K15 corrigé, un banc qui supposait Windows ») a touché **le banc
  seul** : `src/__tests__/lauf4/schnappschuss.test.js` (+11 lignes) et un rapport. La garde
  `scripts/v10/lauf4/schnappschuss.mjs` n'y figure pas.
- Le banc exige désormais `imDepot("C:/Users/wilfr/…")` → `false` (l. 156) et
  `imDepot("D:\Temp\…")` → `false` (l. 157), au nom d'« une lettre de lecteur n'est jamais
  dans un dépôt qui n'en a pas ».
- La garde ne porte pas cette règle. `imDepot` (l. 664-667) fait un `resolve` puis compare au
  préfixe de la racine, sans rien savoir des lettres de lecteur. Aucun commit n'en a jamais
  posé une : `git log -S 'Laufwerk'` et `-G '^[A-Za-z]:'` sur ce fichier ne rendent rien.
- Mesuré, pas supposé : sous Linux, `resolve("C:/Users/wilfr/…")` rend
  `/home/user/josan-app/c:/users/wilfr/…`, donc un chemin **dans** le dépôt, et `imDepot` rend
  `true`. Idem pour `D:\Temp` : la l. 157 échouerait aussi, vitest s'arrête à la 156.
- Le commentaire du banc cite « la règle que K0 a posée dans la garde
  (schnappschuss.mjs:670) ». La ligne 670 contient `export function schreiben(…)`.

Le banc a donc été écrit en avance sur une garde qui n'a pas changé. Deux issues possibles,
au choix de K0 : poser dans `imDepot` le rejet d'un chemin qui commence par une lettre de
lecteur (`/^[A-Za-z]:/`), ce que le banc réclame et qui durcit la garde pour de bon ; ou
retirer du banc une exigence que la garde ne tient pas. La première est celle que le
commentaire annonce.

### Les lots

- `src/__tests__/lauf4` + `src/modules/koordination` : 88 fichiers, **1420 essais, 1 rouge**,
  identique aux deux passages.
- `src/__tests__/lauf4` seul : 48 fichiers, **634 essais, 1 rouge**. L'annonce « suite lauf4
  complète 652/652 » ne se vérifie pas ici sur deux points : je compte 634 essais et non 652
  (périmètre), et surtout **le seul rouge du socle est dans `lauf4`** — `lauf4` n'est donc pas
  tout vert.

### Lecture pour la coordination

31 187 essais, **un seul rouge**, déterministe, et c'est un correctif à finir plutôt qu'un
défaut à chercher : la garde doit recevoir la règle que son banc réclame déjà. Tout le reste
est vert, les bancs d'horloge compris. Les 8 contrôles W1/I1/R1 au stand ROT et les
`BEWEIS-BANC-*.jsonl` périmés de 47 gestes n'ont produit aucun rouge, conformément à l'avis
reçu.

## 15. Quittance 6 — 12.10.2026, tête `77c7f4acf` : **le socle est vert**

**Build fait avant la suite, contrairement à la 1re quittance.** Tête réelle identique à celle
nommée au signal : `77c7f4acf` (13:23:37 +0200, « Le jour de contrôle 28.11 rendu au
générateur : ma main n'avait rien à y faire »). `npm ci` exit 0, lock inchangé depuis
`c8b34e8bd` sur les six quittances, xlsx 0.20.3, `npm run build` exit 0.

### Un seul passage, comme fixé après la 5e

| Mesure | Valeur |
| --- | --- |
| EXIT | **0** |
| Fichiers | **0 rouge, 2215 verts, 2 sautés** (2217) |
| Essais | **0 rouge, 31 291 verts, 9 sautés** (31 300) |
| Durée | 1090,51 s (début 13:26:57) |

**Aucun fichier rouge, aucun essai rouge.** C'est la première des six quittances à rendre
EXIT 0.

### Les bancs d'horloge et K15, d'abord

Six fichiers ciblés, hors suite : **102 verts, 1 sauté, EXIT 0**. R17, S29, `n298` ⑪, `w2`,
`kontrollen` et `schnappschuss` passent tous.

Le correctif de K15 est celui que la §14 appelait, et il est vérifié dans le code, pas sur
parole : `imDepot` (l. 664 et suivantes) teste désormais `/^[A-Za-z]:[\\/]/` et replie le
chemin avec `normalize` au lieu de `resolve` — `normalize` ne recolle pas au dossier courant,
c'est tout l'écart. Mesuré en appelant la garde sous Linux :
`C:/Users/wilfr/…` → `false`, `D:\Temp\…` → `false`, `docs/AUTOPILOT/…` → `true`. La garde est
durcie, pas contournée : c'est la première des deux issues proposées en §14.

### Les lots

| Périmètre | Mesure |
| --- | --- |
| `src/__tests__/lauf4` | 65 fichiers, **728 essais, 0 rouge** (annoncé 746 : périmètre ou tête, l'écart est de 18 essais et aucun n'est rouge) |
| `src/__tests__/lauf4` + `src/modules/koordination` | 105 fichiers, **1514 essais, 0 rouge** |
| Les deux bancs de registres | 2 fichiers, **46 essais, 0 rouge** (45 à la 5e : un essai de plus) |

### Lecture pour la coordination

Le socle est vert : **31 300 essais, aucun rouge, EXIT 0**. Les deux causes qui ont traversé
les cinq premières quittances sont éteintes et je sais laquelle par quoi : `audit-schirm-rendu`
par la correction de `seiten-abdeckung.json`, le ⑪ de `n298` par la réécriture de son banc (le
clone, lui, n'a toujours pas de `core.hooksPath`), `schnappschuss` ⑤ par la règle de lettre de
lecteur dans la garde. Un seul passage a été joué, comme demandé : il ne peut donc pas écarter
un rouge intermittent qui ne serait pas sorti cette fois. Sur cette tête, rien ne le suggère.

## 16. Mesure 7 — 12.10.2026 : **le socle n'est plus vert**, le registre est en retard

Mesure faite sans signal de la coordination, sur demande de le propriétaire, parce que le vert de la
§15 ne couvrait plus la tête : trois commits étaient tombés depuis `77c7f4acf`.

### Suite complète sur `060aeea00` (tête au hotfix `bestaetigung`)

| Mesure | Valeur |
| --- | --- |
| EXIT | **1** |
| Fichiers | 2 rouges, 2214 verts, 2 sautés (2218) |
| Essais | 6 rouges, 31 292 verts, 9 sautés (31 307) |
| Durée | 1048,29 s |

Rouges : `src/__tests__/lauf4/kontrollen.test.js` (3) et `src/__tests__/lauf4/liens.test.js` (3).

### La cause : une porte ajoutée sans régénérer le registre

`da9b21f70` (« Bestaetigungen : ce que l'Einsatzleitung décide quitte la liste… ») a ajouté du
code au module `bestaetigung` — dont des portes `rueckRepository.*` (`zuruecknehmen`,
`erfassen`, `erinnern`, `fallErledigt`, `validieren`) — **sans toucher un seul fichier de
`src/diagnose/`**. La table passe donc à **512 portes là où le registre en déclare 511**, et le
banc nomme lui-même le remède : « registre en retard sur le code : relancer
`node scripts/v10/lauf4/liens.mjs` ». Aucun des 35 commits suivants n'a régénéré le registre.

### Ce que l'arbre propre change — et corrige dans mon propre chiffre

Un `gate-sweep.json` réécrit par un run antérieur traînait dans mon arbre. Remesuré sur un
arbre **identique à la tête** (`git checkout -- .` vérifié par `git status`) :

| État de l'arbre | `liens` | `kontrollen` |
| --- | --- | --- |
| Propre, hors suite | **3 rouges** (④, ⑦, ⑨) | **vert** |
| `gate-sweep.json` réécrit, hors suite | 3 rouges | 3 rouges |
| En suite complète (§16 ci-dessus) | 3 rouges | 3 rouges |

**Le rouge certain est donc `liens.test.js` ×3**, pas six. Les trois de `kontrollen` n'apparaissent
que lorsque `gate-sweep.json` a été réécrit — par un run antérieur, ou par la suite elle-même,
qui régénère ce fichier en tournant. Je ne certifie pas son comportement en suite depuis un
arbre propre : il faudrait un passage dédié, et il n'en vaut pas la peine avant la
régénération, qui remettra tout en jeu.

### Lecture pour la coordination

Le socle n'est pas vert sur la tête vivante, et ce n'est pas un défaut d'app : c'est une
régénération manquante, dont l'outil est nommé dans le message d'erreur. Le vert de la §15
tenait sur `77c7f4acf` et ne dit rien des têtes d'après : à `2688b6737` (14:59), les trois
rouges de `liens` sont toujours là, vérifiés sur arbre propre.

## 17. Contrôle du remède — tête `dda07d6b4`, arbre propre

**Pas une quittance** : deux bancs ciblés, hors suite, sur un arbre vérifié identique à la tête
(`git status` vide avant le run, selon la leçon de la §16).

Tête : `dda07d6b4` (15:28:51, « Le banc des liens suit le registre : 512 portes, la raison datée
au commentaire »), qui contient la régénération `3cca2c4f5`.

| Banc | Avant la régénération (§16) | Sur `dda07d6b4` |
| --- | --- | --- |
| `liens.test.js` | 3 rouges | **vert** |
| `kontrollen.test.js` | vert | **3 rouges** (①, ③, ⑦) |

Le remède a donc fait son office sur les liens, et le rouge restant est exactement le dernier
rouge annoncé par la coordination : le message porte encore `expected 512 to be 511` et nomme
`zuruecknehmen`. Le registre des liens déclare désormais 512 portes tandis que le Gate Sweep en
attend 511 — **les deux tables doivent avancer ensemble**, et c'est le fait FAKTEN de la 512e
porte qui manque, déjà commissionné à la fenêtre qui l'a écrite.

Les rôles se sont donc inversés entre les deux bancs d'une tête à l'autre, ce qui n'a rien
d'un défaut d'app : chaque banc mesure l'accord entre le code et *sa* table, et les deux tables
ne sont pas encore au même point.

## 18. Contrôle avant signal — tête `6238f9caf` : **deux rouges, pas un**

**Pas une quittance** : sept bancs ciblés puis chacun des rouges rejoué SEUL, sur un arbre
vérifié propre (`git status` à 0 avant chaque run). La coordination annonçait « kontrollen 7/7
vert, liens 9/9 vert, exactement un rouge au balayage ». Deux de ces trois affirmations tiennent.

| Banc | Annoncé | Mesuré (seul, arbre propre) |
| --- | --- | --- |
| `liens.test.js` | 9/9 vert | **vert** ✓ |
| `gate-sweep.test.js` | le seul rouge | **1 rouge** sur 18 ✓ — `BEWEIS-BANC-2026-12-16.jsonl:47`, la preuve de K2 |
| `kontrollen.test.js` | **7/7 vert** | **1 rouge** sur 7 (①) ✗ |

Ce n'est pas l'interférence d'arbre de la §16 : `kontrollen` est rouge joué seul, arbre propre.

### Le second rouge, et pourquoi le rejeu de K2 ne l'éteindra pas

`kontrollen` ① (« les fichiers de jour sont exactement ce que le générateur rend ») échoue sur
le jour **2026-11-26**, et l'écart est d'un numéro de ligne :

- le fichier de jour porte `…gate-sweep.json#rueckRepository.abwesenheitAbgleichen
  (src/modules/bestaetigung/repository.js:724)` ;
- le générateur rend aujourd'hui la même porte à **`repository.js:736`**.

`da9b21f70` a ajouté 37 lignes à `src/modules/bestaetigung/repository.js` : tout ce qui suit a
glissé de douze lignes, et le jour 26.11 n'a pas été régénéré depuis. Le remède n'est donc pas
le rejeu du 16.12 par K2 — celui-ci rafraîchira la preuve de `gate-sweep`, pas ce jour-ci. Il
faut régénérer le jour 2026-11-26.

Les deux rouges sont de la même famille — un artefact écrit qui a pris du retard sur le code —
mais ils vivent dans deux fichiers différents et demandent deux gestes différents. Un signal
envoyé en ne comptant que celui de K2 donnerait une tête encore rouge à juger.

## 19. La §18 est close — tête `71e897202`, un seul rouge

Contrôle indépendant du correctif, chaque banc joué **seul** sur arbre vérifié propre
(`git status` à 0). Tête : `71e897202` (16:00:42, « Le registre du balayage suit les 37 lignes
du lot Bestaetigungen (724 → 736) »).

| Banc | Mesuré |
| --- | --- |
| `kontrollen.test.js` | **7/7 vert** — le second rouge de la §18 est éteint |
| `liens.test.js` | **9/9 vert** |
| `seiten-abdeckung.test.js` | **28/28 vert** |
| `gate-sweep.test.js` | **1 rouge** sur 18 — la preuve de K2, seul rouge restant |

Le compte annoncé par la coordination est donc exact à nouveau : **un seul rouge**, celui de
`BEWEIS-BANC-2026-12-16.jsonl`, dont le rejeu est commandé. La règle adoptée après la troisième
occurrence du motif — toute fonte qui touche `src/` régénère registre, jours et liens dans le
même geste, avant le push — est écrite dans le commit du socle.

## 20. Quittance 7 — 12.10.2026, tête `04c24e2f4` : **la pose a introduit 8 rouges**

Build fait avant chaque passage. Tête réelle identique à celle nommée : `04c24e2f4` (20:14:12,
« Le lot 8 au socle avec les tables du même geste »).

`package.json` bouge pour la première fois en sept quittances : il gagne
`"prepare": "node scripts/githooks-arm.mjs"`, le lock restant inchangé. Effet vérifié et non
déduit : `git config --get core.hooksPath` rend désormais `scripts/githooks`. Le point porté
depuis la §6 — le ⑪ vert par son banc, pas par un clone réparé — est **traité à la racine** :
le clone s'arme lui-même à l'installation.

### Deux passages, arbre vérifié propre avant chacun

| Mesure | Passage 1 | Passage 2 |
| --- | --- | --- |
| Arbre avant | 0 modif | 0 modif |
| EXIT | 1 | 1 |
| Fichiers | 6 rouges, 2234 verts, 3 sautés (2243) | idem |
| Essais | 8 rouges, 31 447 verts, 9 sautés (31 464) | idem |
| Durée | 677,59 s | 672,51 s |

`diff` des libellés rouges entre les deux passages : **vide**. Les 8 rouges sont déterministes.

Les 9 bancs ciblés joués d'abord (horloge + artefacts + `schnappschuss`) sont **tous verts**,
159 essais : le rejeu de K2 a bien éteint le rouge du balayage.

### Ce sont des régressions, pas un héritage

Les six fichiers étaient **tous verts à la quittance 6** (`77c7f4acf`, EXIT 0, 0 rouge sur
2217 fichiers), vérifié dans le rapport JSON de cette mesure. Les 8 rouges sont donc entrés
entre `77c7f4acf` et `04c24e2f4`. La vérification ciblée de la coordination (5 bancs, 88/88)
ne pouvait structurellement pas les voir : aucun des six n'en fait partie.

### Les quatre familles

| Fichier · essai | Première ligne d'erreur | Famille |
| --- | --- | --- |
| `lauf4/ecran-leseplan` ④ | `{ tage: 14, passagen: 1174 } ≠ { tage: 14, passagen: 1176 }` | littéral de compte non recalé |
| `lauf4/ecran-schirmnamen` ④ | `expected 14550 to be 14328` | littéral de compte non recalé |
| `lauf4/ecran-schirmnamen` ⑤ | `expected 715 to be 728` | littéral de compte non recalé |
| `lauf4/invarianten-register` | `expected [ …(2) ] to deeply equal []` — « là où une ancre est posée, la ligne citée porte encore ce qu'elle promet » | **ancre de ligne périmée** |
| `lauf4/woche3` ⑨ | `expected [ …(5) ] to deeply equal []` — « chaque porte nommée existe dans le code, à la ligne dite (torOrt) » | **ancre de ligne périmée** |
| `modules/ln/wortlaut-266-postfach-rendu` | `une couleur est écrite en dur: [ '#1B222D', '#28323F', '#A4AFBE' ]` | charte 4B |
| `modules/ln/wortlaut-266-postfach-rendu` | `ces règles ne servent plus personne: [ 'lnp-' ]` | charte 4B |
| `vt2609/welt/vt2609-welt` | `geste d'argent nouveau dans 2026-12-14.woche3.json : 2026-12-14\|einsatzleiter\|plan-endgueltig\|B08-KW01-2027#woche3 (planungRepository.writeWeek)` | **décision du 12.10 contredite** |

### Lecture pour la coordination

Trois familles sur quatre sont des artefacts en retard sur le code : trois littéraux de compte
et deux ancres de ligne. **Le motif des ancres revient pour la quatrième fois aujourd'hui** —
les 135 citations recalibrées n'ont couvert ni `invarianten-register` ni `woche3` ⑨. La règle
adoptée après la §18 (registre, jours et liens dans le même geste) doit s'étendre à ces deux
registres-là, sinon le motif reviendra une cinquième fois.

Les deux autres familles ne sont pas des artefacts. La charte 4B du module `ln` porte trois
couleurs en dur et des règles `lnp-` mortes. Et le dernier rouge n'est pas un retard mais une
**règle de fond violée** : le banc vérifie qu'aucun geste d'argent nouveau de K7 ne contredit
le sol, et il en trouve un, `B08-KW01-2027` au 14.12 par `planungRepository.writeWeek`. Celui-là
mérite un œil avant la suite du test, parce qu'il touche une décision prise, pas un compte.

## 21. Quittance 8 — 12.10.2026, tête `d7e24444e` : **un seul rouge, et c'est une décision**

Build fait avant la suite ; un seul passage, comme fixé après la 7e. Arbre vérifié à 0 modif
avant le passage. Tête réelle identique à celle nommée : `d7e24444e` (20:57:21). `npm ci`
exit 0, `package.json` et le lock inchangés depuis `04c24e2f4`.

| Mesure | Valeur |
| --- | --- |
| EXIT | **1** |
| Fichiers | **1 rouge, 2239 verts, 3 sautés** (2243) |
| Essais | **1 rouge, 31 454 verts, 9 sautés** (31 464) |
| Durée | 684,00 s |

### Les sept réparations tiennent

Contrôle ciblé des six fichiers de la §20, joué avant la suite : **5 verts sur 6, 107 essais
verts sur 108**. Les trois littéraux du Drehbuch, les deux ancres de ligne et les deux fautes
de charte sont éteints. De 8 rouges à 1 — et le passage complet confirme qu'il n'y en a pas
d'autre ailleurs : **l'unique rouge du socle est celui de la famille 4**.

### Le rouge qui reste n'est pas un défaut : c'est une question posée à le propriétaire

`vt2609-welt` l. 564 compare les gestes d'argent des sept fichiers de K7 à
`ORAKEL.k7Konflikt.gesten`, la liste mesurée le jour de la décision. Le banc porte la décision
en clair :

> 12.10.2026 · LAUF 4 — le propriétaire a tranché : mon sol fait foi, K7 déplace ses gestes d'argent
> hors de la fenêtre. […] DEUX états sont justes, et les deux sont verts : les gestes connus
> sont encore là (K7 n'a pas bougé), ou il n'y en a plus (il a bougé). Rouge seulement si un
> geste d'argent NOUVEAU paraît : le banc le nomme alors par son id et son fichier, et c'est le
> seul signal qui doit réveiller quelqu'un.

Le geste nouveau est `2026-12-14|einsatzleiter|plan-endgueltig|B08-KW01-2027#woche3`, dans
`2026-12-14.woche3.json`, posé par `planungRepository.writeWeek` pour le chantier B08.

Le banc fonctionne donc exactement comme prévu : il a réveillé quelqu'un. La question n'est pas
« comment réparer » mais **« ce geste doit-il entrer dans l'oracle ? »** — si oui, `k7Konflikt`
est re-dérivé et le banc reverdit ; si non, K7 retire le geste. L'analyse de la coordination est
que le geste suit le calendrier du sol (`WOCHE3.auftrag.planung` au 14.12, B08 travaillé en
2027). Ce n'est pas une mesure que je peux trancher : c'est une décision, et elle est portée à
le propriétaire.

### Lecture pour la coordination

Le socle est sain à une décision près : **31 454 essais verts, un seul rouge, nommé, attendu et
sans autre occurrence dans la suite complète**. Rien d'autre ne retient le test.

## 22. Famille 4 close — tête `0a8d30c99` : le socle est sain

Mesure ciblée, comme proposé en §21 : inutile de rejouer 31 464 essais pour un oracle
re-dérivé. Arbre vérifié propre, build fait. Tête réelle identique à celle nommée :
`0a8d30c99` (21:19:36, « La décision de le propriétaire appliquée : le geste d'argent de K7 entre à
l'oracle, et les portes 5 et 6 tranchées »). `npm ci` exit 0.

Périmètre élargi au-delà du seul banc de la famille 4 : **les sept lecteurs de l'oracle**, pour
couvrir la re-dérivation et le champ non déterministe signalé.

| Banc | Résultat |
| --- | --- |
| `vt2609/welt/vt2609-welt` | **vert** — la famille 4 est éteinte |
| `vt10f/welt/vt10f-welt`, `vt10f/g2/vt10f-lohn-oracle`, `vt10f/g3/…-rentabilitaet` | vert |
| `lauf4/banc-vergleich`, `seiten-abdeckung` | vert |
| `vt10f/welt/_orakel-ableiten` | sauté (voir ci-dessous) |

**6 fichiers verts, 1 sauté ; 164 essais verts, 2 sautés ; EXIT 0.**

### Le champ non déterministe ne peut pas rougir le socle

Le constat de la coordination — un champ `kfz` de jalon dont l'uuid change à chaque dérivation —
est réel mais **confiné à l'outil**. `_orakel-ableiten.test.js` ne s'exécute que sous
`ORAKEL_ABLEITEN=ausgleich` ou `=orakel` : c'est l'outil de dérivation, pas un banc de jugement,
et il est sauté dans toute exécution ordinaire de la suite. Aucun banc qui juge le socle ne
compare ce champ par valeur. Le bruit mérite d'être éteint chez K3, comme décidé, mais il ne
menace aucune quittance — je l'ai établi en lisant la garde du banc plutôt qu'en dérivant
l'oracle, pour ne pas écrire dans l'arbre que je mesure.

### Portée de ce vert, et ce qu'il ne dit pas

Ce vert porte sur le **périmètre de la re-dérivation**, non sur la tête entière : le dernier
jugement complet du socle est la §21 (`d7e24444e`, un seul rouge, précisément celui qui vient
d'être éteint). Par composition, le socle est sain — mais si quelque chose d'autre a changé dans
`src/` entre `d7e24444e` et `0a8d30c99`, ce vert ne le couvre pas. La coordination annonce que
la tête ne porte sinon que des documents (signature de la porte 6, décisions de la porte 5),
hors du périmètre de jugement de vitest.

### Lecture pour la coordination

La décision de le propriétaire est appliquée et mesurée : **le socle est sain sans réserve connue**.
Des 6 fichiers et 9 essais rouges de la 1re quittance, il ne reste rien. Huit quittances, une
carte des rouges et cinq contrôles ciblés y ont mené, sans qu'une seule ligne de code soit
touchée depuis ce poste.

## 23. Quittance 9 — tête `bb9451c96` : **la composition aurait signé un socle qui porte une régression**

Passage complet unique, demandé pour obtenir un vert **sans composition**. Arbre vérifié à
0 modif, build fait, `npm ci` exit 0. Tête réelle `bb9451c96` (21:24:59), dont le diff depuis
`0a8d30c99` ne touche **qu'un seul fichier** : ce relevé lui-même (152 insertions), vérifié
avant la mesure.

| Mesure | Valeur |
| --- | --- |
| EXIT | **1** |
| Fichiers | **1 rouge, 2239 verts, 3 sautés** (2243) |
| Essais | **1 rouge, 31 454 verts, 9 sautés** (31 464) |
| Durée | 703,15 s |

### Le rouge est nouveau, et il ne serait jamais apparu sans ce passage

`src/__tests__/lauf4/konversion-1-7.test.js` ⑥ — « le compte qui joue est celui du profil ;
chaque lecteur lit par une ancre que l'app écrit » — rend **61 écarts** là où le banc en attend
zéro. Les gestes de la Geschäftsführung portent le compte de rôle au lieu du compte du profil :

```
2026-11-26|gf|digest-lesen|morgen#v3 : p-rolle-chefin
2026-11-26|gf|ziele-setzen|20#v3 : p-rolle-chefin
2026-11-26|gf|vorschuss-entscheiden|M01#v3 : p-rolle-chefin
… 61 au total
```

Ce fichier était **vert aux quittances 6, 7 et 8**, vérifié dans leurs rapports JSON. Bisect sur
trois têtes, le banc joué seul sur arbre propre à chaque fois :

| Tête | Résultat |
| --- | --- |
| `d7e24444e` (quittance 8) | **8/8 vert** |
| `22a357bb5` (renommage `p-rolle-gf` → `p-rolle-chefin`) | **1 rouge** — l'introducteur |
| `0a8d30c99` (re-dérivation de l'oracle, portes 5 et 6) | 1 rouge (hérité) |
| `bb9451c96` (= `0a8d30c99` + ce document) | **1 rouge** |

**CORRIGÉ APRÈS COUP (voir §24) : l'introducteur est `22a357bb5`, pas `0a8d30c99`.** Mon bisect
d'origine n'avait testé que les deux bouts et attribuait la cause au commit d'arrivée ; la
coordination a nommé le vrai commit, et je l'ai mesuré : `22a357bb5^` rend 8/8 vert,
`22a357bb5` rend 1 rouge. Ce n'est pas ce document non plus. Le rouge est déterministe : reproduit hors suite, sur arbre
propre, sur deux têtes.

### Pourquoi la §22 ne pouvait pas le voir, et pourquoi sa réserve comptait

La §22 mesurait le périmètre de la re-dérivation — les sept lecteurs de l'oracle — et les
donnait tous verts, ce qu'ils sont toujours. `konversion-1-7` n'en fait pas partie : il lit les
jours, que le renommage de `22a357bb5` a réécrits (la dérivation de l'oracle n'écrit pas les
jours v3). La §22 disait « ce vert porte sur le périmètre
de la re-dérivation, non sur la tête entière » et refusait de signer la composition. **C'était
la bonne prudence** : la composition aurait déclaré sain un socle qui porte 61 écarts de compte.

Onze minutes de suite complète ont donc acheté exactement ce qu'elles devaient acheter.

### Lecture pour la coordination

Le socle n'est pas vert sur sa tête. Un seul rouge, déterministe, nommé, localisé à
`22a357bb5` : le renommage de `p-rolle-gf` en `p-rolle-chefin` dans les jours du 26.11 au 02.12
(68 occurrences, porte 4 de F) a laissé la loi du banc de K5 derrière lui. Ce n'est pas un
artefact de ligne ni un littéral : c'est le contenu des jours. Rien d'autre ne retient le test.

## 24. Correction de la §23 : l'introducteur, et la limite de mon bisect

La §23 attribuait la régression de `konversion-1-7` à `0a8d30c99` et à la re-dérivation de
l'oracle. **Les deux sont faux, et la §23 est corrigée en conséquence.** La coordination a nommé
le vrai commit ; je l'ai mesuré avant de l'inscrire, banc joué seul sur arbre propre :

| Tête | `konversion-1-7` |
| --- | --- |
| `22a357bb5^` (= `d7e24444e`) | **8/8 vert** |
| `22a357bb5` — « Portes de F : le fantôme `p-rolle-gf` renommé chefin » | **1 rouge** |

`git log -S 'p-rolle-chefin' d7e24444e..0a8d30c99` ne désigne que ce commit. L'introducteur est
donc `22a357bb5` : le renommage de `p-rolle-gf` en `p-rolle-chefin` dans les jours du 26.11 au
02.12 (68 occurrences, porte 4 de F), sans mise à jour de la loi du banc de K5. La dérivation de
l'oracle n'écrit pas les jours v3 et n'y est pour rien ; `k7Konflikt` et le champ `kfz` restent
les seuls faits de K3 dans cette histoire.

**Ma faute de méthode, nommée pour qu'elle ne se répète pas** : un bisect sur deux têtes établit
qu'une régression est entrée *dans un intervalle*, jamais qu'un commit précis l'a introduite. Il
y avait des commits entre `d7e24444e` et `0a8d30c99`, et je n'en ai testé aucun avant d'écrire
« `0a8d30c99` a donc introduit ». Le verdict mesuré était juste — le socle portait bien 61 écarts
— mais l'imputation ne l'était pas, et elle aurait envoyé K3 chercher dans une dérivation
innocente.

Ce qui tient sans réserve : le rouge était réel, déterministe, et la composition de la §22
l'aurait caché.

## 25. Quittance 10 — tête `cddcb027d` : un rouge réparé, un rouge nouveau

Passage complet unique, arbre vérifié à 0 modif, build fait, `npm ci` exit 0, lock inchangé.
Tête réelle `cddcb027d` (21:39:34, « Porte 5, section 5 : les 95 fiches FIT »).

| Mesure | Valeur |
| --- | --- |
| EXIT | **1** |
| Fichiers | **1 rouge, 2241 verts, 3 sautés** (2245) |
| Essais | **1 rouge, 31 473 verts, 9 sautés** (31 483) |
| Durée | 687,37 s |

`konversion-1-7` est **réparé** : le correctif `24835ed67` (la loi du banc apprend que le profil
`gf` joue sous `p-rolle-chefin`) tient, le fichier ne figure plus parmi les rouges.

### Le rouge nouveau : une couleur hors thème

`src/modules/koordination/__tests__/d1-entscheidungsfeld-21-09-ac23.test.jsx` ④ — « le sombre
est complet, et aucune couleur n'est écrite hors du thème » :

```
couleurs en dur dans le bloc D1 : #13233A, #8A5119, #D9A05B
```

Ce banc était **vert à la quittance 9** (21 essais, 0 rouge), vérifié dans son rapport JSON.

### Imputation, cette fois mesurée commit par commit

`git log -S` sur chacune des trois couleurs désigne un seul commit, `d0f57782e` (« Phase D ·
`.pet` et `.ef-offen`, et de 14 groupes sous le seuil il en reste 4 »), et elles vivent dans
`src/styles.js`. Confirmé par mesure, banc joué seul sur arbre propre :

| Tête | `d1-entscheidungsfeld` |
| --- | --- |
| `d0f57782e^` (= `6195ae73e`) | **21/21 vert** |
| `d0f57782e` — Phase D de M6 | **1 rouge** |
| `e8854f83e` — le merge de M6 au socle | **1 rouge** |

L'introducteur est donc `d0f57782e`, dans la phase D de l'harmonie de M6, entré au socle par le
merge `e8854f83e`. Trois couleurs ont été écrites en dur dans `src/styles.js` au lieu de passer
par les jetons du thème. Même famille que les deux rouges de charte de la §20 (`wortlaut-266`),
réparés en disant la prose sans porter de valeurs : ici les valeurs sont dans le code, pas dans
un commentaire.

### Lecture pour la coordination

Un seul rouge sur 31 483 essais, déterministe, localisé au commit près et à la ligne près. Ce
n'est pas un artefact en retard : c'est du code qui contourne le thème. À M6, qui tient
l'harmonie. Tout le reste est vert, `konversion-1-7` compris.

## 26. Pourquoi une suite complète, et non un ciblé : les deux cas mesurés

Les deux dernières têtes ont chacune révélé un rouge **nouveau** qu'une mesure ciblée n'aurait
pas vu. Les voici avec leur introducteur mesuré commit par commit, parce qu'une justification
qui ne vit que dans une mémoire ne décide rien la fois suivante.

### Cas 1 — `konversion-1-7` ⑥, tête `bb9451c96` (§23, imputation corrigée en §24)

- **Le ciblé avait dit vert.** La §22 avait mesuré le périmètre annoncé — les sept lecteurs de
  l'oracle, après une re-dérivation — et les sept étaient verts. Ils le sont restés.
- **La suite complète a trouvé 61 écarts** : les gestes `gf` portaient le compte de rôle
  `p-rolle-chefin` là où le banc exige le compte du profil.
- **Introducteur mesuré** : `22a357bb5` (`22a357bb5^` rend 8/8 vert, `22a357bb5` rend 1 rouge),
  le renommage `p-rolle-gf` → `p-rolle-chefin` dans les jours du 26.11 au 02.12, sans mise à
  jour de la loi du banc de K5.
- **Ce que le ciblé a manqué, et pourquoi** : mon périmètre avait été choisi d'après le
  changement qu'on m'avait annoncé (la re-dérivation de l'oracle). Le vrai changement était
  ailleurs, dans un autre commit du même intervalle, et touchait les **jours** — que
  `konversion-1-7` lit et qu'aucun lecteur de l'oracle ne lit. Un ciblé mesure le changement
  qu'on croit avoir eu lieu.

### Cas 2 — `d1-entscheidungsfeld` ④, tête `cddcb027d` (§25)

- **Le ciblé naturel aurait porté ailleurs** : sur `konversion-1-7`, le rouge qu'on venait de
  réparer, et sur les bancs du registre. `d1-entscheidungsfeld` vit dans
  `src/modules/koordination`, qu'aucune annonce ne désignait.
- **La suite complète a trouvé trois couleurs en dur** — `#13233A`, `#8A5119`, `#D9A05B` — dans
  `src/styles.js`.
- **Introducteur mesuré** : `d0f57782e` (`d0f57782e^` rend 21/21 vert, `d0f57782e` rend 1 rouge,
  et le merge `e8854f83e` le transporte sans l'écrire), phase D de l'harmonie de M6.
- **Ce que le ciblé a manqué, et pourquoi** : la faute était dans `src/styles.js`, un fichier
  **transverse**. Un changement transverse peut rougir n'importe quel banc de rendu, donc aucun
  périmètre ciblé ne le borne — sauf à cibler toute l'app, c'est-à-dire la suite complète.

### La leçon commune

Dans les deux cas, le rouge est entré par un commit qui n'était **pas** celui que l'annonce
mettait en avant, et dans un artefact (les jours) ou un fichier transverse (`styles.js`) que le
périmètre ciblé ne couvrait pas. **Un ciblé mesure l'intention du poseur ; une suite complète
mesure l'arbre.** Pour un train de 262 commits, l'écart entre les deux est exactement ce qu'on
cherche : onze minutes contre un rouge qui passe au rapport final.

## 27. Quittance 11 — tête `1f287c523` (train 5), 13.10.2026 01:36

Tête vérifiée et non supposée avant le lancement : `git rev-parse origin/v2-socle` →
`1f287c523`, `git rev-list --count 1f287c523..origin/v2-socle` → **0**. Tête du train 5,
« l'oracle de K3 (trois étages, contre-preuve du verrou) », 01:30:30 +0200. `npm ci` exit 0,
lock inchangé, build fait, `git status` à **0 modif** au départ. Un seul passage, départ 01:36:13.

| Mesure | Valeur |
| --- | --- |
| EXIT | **1** |
| Fichiers | **1 rouge, 2245 verts, 3 sautés** (2249) |
| Essais | **1 rouge, 31 537 verts, 9 sautés** (31 547) |
| Durée | 774,61 s |

**Cette mesure vaut pour ce hash et à cette heure.** Si un train est passé pendant la course, je
ne relance pas et je ne rattrape pas : c'est à la coordination de croiser avec la tête du moment.

### Mon recompte, avec son périmètre et son hash

`src/__tests__/lauf4` sur `1f287c523` : **80 fichiers, 853 essais** — 852 verts, **0 rouge**,
1 sauté.

C'est mon compte, pas 822, et il ne contredit pas le recompte de PLAN_TAG sur `439002bca` :
deux comptes datés sur deux têtes différentes ne se contredisent pas. Mes relevés antérieurs sur
le même périmètre, pour la pente : 634 essais (`c595e71c0`), 728 (`77c7f4acf`), 853 ici. **Aucun
compteur figé n'a été touché** — je n'écris dans aucun banc.

Le rouge n'est **pas** dans ce périmètre : il est dans `src/__tests__/gate-sweep.test.js`, à la
racine de `src/__tests__`, pas sous `lauf4/`.

### Le rouge, avec son motif, sa reproduction et son introducteur mesuré

**Motif** — `gate-sweep` « aucune preuve du LAUF 4 ne nomme une porte ou un contrôle inconnus :
rien ne se perd en silence » trouve trois preuves qui nomment **deux portes absentes du
registre** :

```
BEWEIS-BANC-2026-11-29.jsonl:315  porte inconnue « logEreignis (src/lib/verlauf.js) »
BEWEIS-BANC-2026-11-30.jsonl:605  porte inconnue « logEreignis (src/lib/verlauf.js) »
BEWEIS-BANC-2026-11-30.jsonl:78   porte inconnue « antrag.auNachreichen »
```

**Reproduction** — rouge **joué seul sur arbre propre** (`git status` à 0 avant le run) : 1 sur
18. Ce n'est donc pas l'interférence d'arbre de la §16, à laquelle ce banc est pourtant sensible.

**Introducteur mesuré commit par commit**, banc joué seul, arbre restauré avant chaque run :

| Tête | `gate-sweep` |
| --- | --- |
| `cddcb027d` (quittance 10) | **18/18 vert** (rapport JSON) |
| `ae853e66d` — K2, onze adaptateurs de plus | **18/18 vert** |
| `efc3954e4^` (= `6920b5320`) | **18/18 vert** |
| `efc3954e4` — K2, « deux outils qui se contredisaient, et la citation d'oracle lue à son chemin » | **1 rouge** |

L'introducteur est `efc3954e4`, et `git log -S 'antrag.auNachreichen'` le désigne aussi pour
l'entrée de cette porte dans les preuves. Le commit K2 précédent, `ae853e66d`, est vert : il a
touché les mêmes fichiers de preuve sans casser le banc.

**Lecture** : les preuves rejouées par `efc3954e4` nomment deux portes que le registre ne connaît
pas — `logEreignis` de `src/lib/verlauf.js` et `antrag.auNachreichen`. Même famille que les rouges
d'artefact du 12.10 : une preuve et un registre qui ne sont pas au même point. À K2, qui tient les
preuves, et à qui tient le registre si ces portes doivent y entrer. Ce n'est pas une régression
d'app : 31 537 essais verts, tout le reste du socle est sain.

## 28. Quittance 12 — tête `cfb3b3788` (train 8), 13.10.2026 01:55 : **dix fichiers rouges**

Tête vérifiée exacte avant lancement, `npm ci` exit 0, build fait, `git status` à **0 modif** au
départ. Un passage, départ 01:55:27, 778,56 s. Un train (le 9) est passé **sous** la course à
02:05 : cette quittance vaut pour `cfb3b3788` et à cette heure, je ne rattrape pas.

| Mesure | Valeur |
| --- | --- |
| EXIT | **1** |
| Fichiers | **10 rouges, 2240 verts, 3 sautés** (2253) |
| Essais | **16 rouges, 31 572 verts, 9 sautés** (31 597) |
| Durée | 778,56 s |

Mon recompte, périmètre et hash : `src/__tests__/lauf4` sur `cfb3b3788` → **82 fichiers,
890 essais**, 876 verts, **13 rouges**, 1 sauté. Pente du périmètre : 634 (`c595e71c0`),
728 (`77c7f4acf`), 853 (`1f287c523`), 890 ici. Aucun compteur figé touché.

### Les seize rouges, par famille

| Famille | Essais | Motif mesuré |
| --- | --- | --- |
| **Compteurs : le banc attend l'ancien chiffre** | 4 | `ecran-schirmnamen` ④ `expected 17626 to be 14625` ; ⑤ `expected 3 to be 715` ; `liens` ③ `expected 767 to be 765` ; `liens` ⑦ `expected 766 to be 765` |
| **Jours contre générateur / schéma** | 6 | `kontrollen` ① le jour 2026-11-26 diffère de ce que rend le générateur ; `konversion-8-14` ② sur les jours 03, 04, 06, 07 et 08.12 (« ids #v3, comptes, portes, contrôles, éléments, monde, nach ») |
| **Ancres de ligne** | 1 | `woche3` ⑨ « chaque porte nommée existe dans le code, à la ligne dite (torOrt) » |
| **Écrans : le JSX a changé, le banc attend l'ancien** | 2 | `zweitfunktion` ⑪ le `<select className="k2-in cell">` attendu est absent ; `w5-die-zelle` ① l'ancre `k2-gemeldet` ne se trouve plus |
| **Littéral d'écrans** | 1 | `ecran-p5` ① `expected 53 to be 52` |
| **Constats consignés** | 1 | `heritage` ⑤ `BEFUNDE.jsonl` : 112 lignes là où le banc en attend 114 |
| **Dette connue** | 1 | `gate-sweep` — troisième tête, voir ci-dessous |

### Ce que ces chiffres disent de la pose des compteurs

Les compteurs annoncés comme « recalibrés au recompte indépendant » pour le train 9 — **17 626
noms** et **fonctions 767** — sont exactement les valeurs que la mesure trouve **côté code** sur
le train 8, tandis que les bancs attendent encore **14 625** et **765**. Le recalibrage a donc
atteint les données avant les bancs : même famille que les rouges d'artefact du 12.10, une
valeur et sa loi qui ne sont pas au même point.

Et la paire **767 / 766** que j'avais signalée comme suspecte (numérateur plus grand que son
dénominateur) se retrouve ici mesurée des deux côtés : `liens` ③ rend 767 et `liens` ⑦ rend 766,
tous deux contre 765 attendu. Ce n'était donc pas une coquille d'annonce mais un décalage réel.

### `gate-sweep` : troisième tête

Rouge sur `1f287c523` (§27), sur `cfb3b3788` joué seul, et de nouveau ici en suite complète. Les
trois entrées tiennent, et **le banc a appris à les distinguer** entre les deux têtes : les deux
`logEreignis (src/lib/verlauf.js)` sont désormais qualifiées « ce n'est pas un nom de porte (un
nom s'écrit `repository.methode`) » — une citation mal formée, ce que la coordination avait
trouvé indépendamment par `PLAN_TAG` — tandis que `antrag.auNachreichen` reste « porte inconnue ».
Les lignes ont glissé de 315→316 et 605→606, la troisième reste à 78 : les preuves ont été
rejouées sans que la cause change.

### Lecture

Le train 8 n'est pas vert : 16 essais rouges contre 1 sur le train 5. Aucun n'est une régression
d'app au sens d'un comportement cassé — ce sont des lois de bancs et des artefacts qui n'ont pas
suivi une pose de compteurs et de jours. Le train 9 (`b0dacaaae`) était déjà poussé quand cette
mesure s'est terminée et annonce précisément ces compteurs : la quittance suivante dira lesquels
il éteint. Je n'impute pas les seize commit par commit avant de le savoir : ce serait du travail
perdu si le train suivant les a déjà réglés.

## 29. Quittance 13 — tête `b0dacaaae` (train 9) : la famille des compteurs est fermée

Tête vérifiée exacte avant lancement (`rev-list --count` → 0). `EXIT_CI=0` et `EXIT_BUILD=0`
**lus sur la commande, sans redirection ni tube** — règle d'atelier de la coordination, après
trois pièges de tube dans la journée chez d'autres fenêtres et un chez moi. Arbre à 0 modif au
départ, un passage, 787,03 s.

| Mesure | Train 8 (`cfb3b3788`) | Train 9 (`b0dacaaae`) |
| --- | --- | --- |
| EXIT | 1 | **1** |
| Fichiers rouges | 10 | **9** |
| Essais rouges | 16 | **13** |
| Essais verts | 31 572 | **31 575** (9 sautés, 31 597 au total) |
| `src/__tests__/lauf4` | 890 essais, 13 rouges | **890 essais, 10 rouges** |

### Quatre éteints, un nouveau — le détail nominatif

**Éteints par le train 9 (4), et c'est exactement la famille des compteurs** :
`ecran-schirmnamen` ④ et ⑤, `liens` ③ et ⑦. Vérifié aussi hors suite : `ecran-schirmnamen`
rend 5/5 et `liens` 9/9 sur cette tête. La prédiction de la coordination se confirme, et le
fait de procédé de la §28 tient : au train 8 les données portaient déjà 17 626 et 767 quand les
bancs attendaient 14 625 et 765 ; au train 9 les deux sont au même point.

**Tiennent (8)** : `gate-sweep` (4e tête), `zweitfunktion` ⑪, `ecran-p5` ①, `heritage` ⑤,
`kontrollen` ①, `konversion-8-14` ② sur les jours 03, 04, 06, 07 et 08.12, `woche3` ⑨,
`w5-die-zelle` ①.

**Nouveau (1)** — `lauf4/joubar.test.js` ④ « le fichier écrit est le relevé du jour (le tableau
se régénère, il ne se fige pas) » :

- **Motif** : « tableau en retard sur le Drehbuch ou sur le code : relancer
  `node scripts/v10/lauf4/joubar.mjs` » — le banc nomme son remède, comme `liens.mjs` à la §16.
- **Reproduction** : rouge joué seul sur arbre propre, 1 sur 6.
- **Imputation, et sa limite dite** : vert au train 8 (6 essais, 0 rouge, rapport JSON), donc
  entré dans les **18 commits** de `cfb3b3788..b0dacaaae`. Fait mesuré qui oriente : **aucun de
  ces 18 commits ne touche `JOUBAR-TABELLE.json` ni `joubar.mjs`**. Ce n'est donc pas la table
  qui a bougé, c'est le Drehbuch ou le code **sous** elle. Je ne nomme pas un commit sans
  l'avoir mesuré — la faute de la §24 — et je peux bisecter les 18 si la coordination veut le
  nom ; le remède, lui, ne dépend pas du nom.
- **Cinquième occurrence du motif** « artefact non régénéré dans le même geste », après le
  registre des liens, le Gate Sweep, le jour 26.11 et les jours v3. La règle adoptée après la
  §18 devrait couvrir `JOUBAR-TABELLE` aussi.

### Lecture

Le train 9 va dans le bon sens : 16 → 13 essais rouges, et la seule famille qu'il visait est
éteinte. Aucun des 13 n'est un comportement d'app cassé : ce sont des lois de bancs et des
artefacts en retard. Deux ne se fermeront pas d'eux-mêmes et sont au tableau de la coordination
(`heritage` ⑤, deux constats manquants au registre ; les deux rouges d'écran, qui rebougeront à
chaque pose d'ancres de K16 tant que ces bancs s'ancrent à un texte recopié et non au composant).

## 30. Seconde mesure, distincte de la suite — le plan de couverture sur `b0dacaaae`

**Ce ne sont pas des chiffres de ma suite de tests.** Instrument :
`scripts/v10/lauf4/deckung-plan.mjs`, joué sur `b0dacaaae`. Chaque chiffre porte son mot et son
dénominateur, selon le vocabulaire tranché : **JOUÉ** = le banc a joué le geste ; **JOUABLE** =
jouable au banc ET à l'écran.

- **Gestes lus : 7 279**, répartis en `deckung` 822, `kontrolle` 3 172, `v3` 2 675, `woche3` 423,
  `stoerung` 177, `regression` 10.
- **JOUABLE (banc ET écran) : 5 590 sur 7 279 gestes.** Le reste : 1 193 gestes jouables au banc
  seulement, 120 à l'écran seulement, 376 d'aucun côté.
- Sur les **éléments** à couvrir, dénominateur différent et qu'il ne faut pas mélanger aux
  gestes : **11 151 éléments à couvrir**, dont **7 510 JOUABLES** (banc et écran), **8 201 JOUÉS
  au banc**, 7 578 à l'écran, et **3 416 trous**. Les trous se concentrent sur `lien`
  (1 670 sur 1 670, aucun couvert), `kontrolle` (759 sur 5 643), `klausel` (171 sur 260),
  `funktion` (175 sur 765) et `komponente` (156 sur 277).
- Hors couverture mais relevé par l'outil : 225 exclusions signées, 1 sans effet ;
  1 592 renvois de gestes vers un élément inconnu ; 38 portes nommées par des gestes et absentes
  du Gate Sweep, dans 417 gestes — que l'outil qualifie lui-même de « constat pour le registre,
  pas un trou ».

### Deux avertissements de méthode sur cet instrument

1. **Il écrit, même sans `--rapport`.** Sa propre documentation (l. 106) présente `--rapport`
   comme le mode qui « écrit le plan » ; en fait l'exécution nue a modifié
   `docs/AUTOPILOT/VT2609/LAUF-4/DECKUNG-PLAN-LAUF-4.json`. J'ai restauré l'arbre aussitôt
   (`git status` revérifié à 0). La seule différence de `--rapport` est le **code de sortie**. Il
   n'existe donc pas de « lecture seule » avec cet outil tel quel : qui le joue doit restaurer.
2. **Son code de sortie 1 n'est pas un échec.** L'outil l'écrit lui-même (l. 812) : « 1 tant que
   le plan est ouvert, sauf en `--rapport` », et sa dernière ligne le répète. Lu sans savoir
   cela, c'est un faux négatif — la famille du faux 1 que la coordination a rencontré à son
   contrôle d'après-pose.

### Ce que cette mesure ne dit pas

Elle **ne reproduit pas** le thermomètre « 2 857 sur 7 278 ». Le dénominateur concorde à une
unité près (7 279 gestes lus ici), mais aucun numérateur de cet instrument ne vaut 2 857 : le
JOUABLE des gestes est 5 590. Le 2 857 vient vraisemblablement du tableau CET, qui compte les
gestes rendus jouables par ses gabarits (sa ligne du 13.10 annonce 2 732 après son paquet 4), et
non du plan de couverture. **Deux instruments, deux numérateurs : je donne celui que j'ai mesuré
et je ne reprends pas l'autre.**

Observation à vérifier par qui tient les comptes, donnée comme hypothèse et non comme fait : le
plan rend **`deckung` 822** comme l'une de ses six catégories de gestes. Le « 822 » qui circulait
comme un nombre de **tests** pourrait être ce compte de **gestes** — mon recompte de tests sur le
périmètre `src/__tests__/lauf4` est 890 essais sur cette tête, et 853 sur `1f287c523`.

## 31. La carte des instruments et de leurs numérateurs

Deux chiffres justes qui portent le même nom sont pires qu'un chiffre faux, parce que personne
ne les corrige. Voici donc, instrument par instrument, ce que chacun compte — et la distinction
qui fait la valeur de cette carte : **ce que j'ai mesuré moi-même**, ce que j'ai seulement **lu**,
et ce que je **n'ai pas joué**.

### A. Ce que j'ai mesuré

| | `npx vitest run` | `scripts/v10/lauf4/deckung-plan.mjs` |
| --- | --- | --- |
| **Compte exactement** | des **essais de test** (`it`/`test`), fichier par fichier | des **gestes** du Drehbuch, et séparément des **éléments** à couvrir |
| **Dénominateur** | les essais collectés : **31 597** sur `b0dacaaae` | **deux**, à ne jamais mélanger : **7 279 gestes lus** et **11 151 éléments à couvrir** |
| **Numérateur (tête nommée)** | 31 575 verts, 13 rouges, 9 sautés sur `b0dacaaae` | gestes **JOUABLES 5 590 / 7 279** ; éléments **JOUABLES 7 510 / 11 151**, **JOUÉS au banc 8 201 / 11 151**, trous **3 416** |
| **Ne compte pas** | la couverture, les gestes, les écrans, les gabarits | les tests, et les gabarits posés par une fenêtre |
| **Écrit-il ?** | **OUI** — réécrit des instantanés versionnés : `src/diagnose/seiten-abdeckung.json`, `gate-sweep.json`, `flex-zeilen.json`, `docs/.../WORTLAUT-ABDECKUNG.md`, `WELT-DUMP.json`, `k3-datencenter-messung.json` | **OUI, même sans `--rapport`** : réécrit `docs/.../DECKUNG-PLAN-LAUF-4.json`, contrairement à sa documentation (l. 106) |
| **Code de sortie fiable ?** | **Oui** : 0 tout vert, 1 au moindre rouge | **NON tel qu'on le croit** : **1 = « plan ouvert »**, pas un échec (l. 812). `--rapport` ne change que le code, pas l'écriture |
| **Piège mesuré** | ses propres écritures changent le verdict de `gate-sweep` et `kontrollen` au passage suivant : d'où l'arbre vérifié à 0 modif avant chaque mesure (§16, §18) | qui le joue doit restaurer l'arbre derrière lui |

**Mon recompte par périmètre** n'est pas un troisième instrument : c'est le rapport JSON de
vitest (`--reporter=json`) agrégé par chemin. Sur `src/__tests__/lauf4` : 634 essais
(`c595e71c0`), 728 (`77c7f4acf`), 853 (`1f287c523`), 890 (`cfb3b3788` et `b0dacaaae`).

### B. Ce que j'ai lu sans le jouer

- `docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/CET.md` — relevé d'une fenêtre, pas un exécutable. Sa
  ligne du 13.10 annonce **2 732 gestes jouables** après son paquet 4 (2 688 avant le paquet 1),
  et 304 portes relevées sur 516. Ce numérateur compte les gestes rendus jouables **par les
  gabarits de cette fenêtre** : ce n'est ni le JOUABLE du plan, ni un compte de tests.
- `docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/K11.md` — relevé d'une autre fenêtre : **7 278 gestes**
  au plan rejoué, à une unité du dénominateur que j'ai mesuré (7 279).

### C. Ce que je n'ai pas joué, et que je ne chiffre donc pas

- `scripts/v10/lauf4/joubar.mjs` — nommé par son propre banc comme le remède de `joubar` ④
  (« relancer »), régénère `JOUBAR-TABELLE.json`. Non joué : je ne pose pas.
- `scripts/v10/lauf4/liens.mjs` — nommé de même par `liens` à la §16. Non joué.
- **Le thermomètre « 3 360 sur 7 279 »** : son instrument est **`joubar.mjs`**, et sa phrase de
  sortie porte le hash — « jouables 3360/7279, socle `02f4b52a9` ». Aucun de mes deux instruments
  ne rend cette valeur (ni 5 590, ni 7 510, ni 8 201, ni 3 416), parce que `joubar` n'en fait pas
  partie : je l'ai classé « pas joué », l'outil écrivant sa table et moi ne posant pas.
  **Correction d'une formulation trop large de ma part** : « non rejoué par la vérification »
  n'est pas « sans instrument ». Ce chiffre a un instrument, un dénominateur et un hash ; ce qui
  lui manquait est un **rejeu par un non-poseur**, dépêché à F2 dans un arbre séparé. Et j'ai
  depuis mesuré une deuxième valeur du même instrument, citée par `2363c56cb` : « 3153/7279,
  socle `b0dacaaae` ». Le thermomètre de `joubar` monte donc de 3 153 à 3 360 entre ces deux
  têtes : deux valeurs datées, pas une contradiction.

### D. Les trois numérateurs qui portent le même nom

| Numérateur | Dénominateur | Instrument | Ce qu'il veut dire |
| --- | --- | --- | --- |
| **5 590** | 7 279 gestes | `deckung-plan.mjs`, mesuré par moi sur `b0dacaaae` | gestes **JOUABLES** : au banc ET à l'écran |
| **2 732** | — (sa fenêtre) | `TABLEAU/CET.md`, lu | gestes rendus jouables **par les gabarits de CET** |
| **3 360** | 7 279 | `joubar.mjs`, **non rejoué par moi** (il écrit sa table) | gestes **JOUABLES** selon `joubar`, sur `02f4b52a9` ; 3 153 sur `b0dacaaae` |

Les trois lignes ont donc un instrument, et la consigne de le nommer **dans la phrase** du
thermomètre, comme on nomme un hash, suffit à lever la confusion : trois instruments comptent
trois choses différentes sous le même mot. Ce qui reste à faire pour la troisième n'est pas de la
nommer mais de la **rejouer hors du poseur**, parce qu'un chiffre publié par qui le produit n'a
pas la même valeur qu'un chiffre vérifié par qui ne le produit pas.

**Un fait de méthode qui vaut pour toute cette carte** : un instrument qui modifie ce qu'il
mesure n'est pas neutre. Deux de mes trois instruments salissent l'arbre qu'ils mesurent —
`vitest` par ses six instantanés, `deckung-plan` par sa table même sans `--rapport` — et aucun
des deux ne le dit dans sa documentation. C'est la raison profonde de la règle de l'arbre
vérifié à zéro modification, et non une précaution de confort.

## 32. Quittance 14 — tête `d4f38cb86` (train 12) : quatre fermetures, trois natures

**La tête nommée au signal n'était plus la tête.** `02f4b52a9` (train 11) avait 41 commits
derrière lui quand j'ai vérifié ; j'ai donc mesuré `d4f38cb86` (train 12, 02:34:20), vérifié tête
exacte (`rev-list --count` → 0) et contenant le train 11
(`merge-base --is-ancestor 02f4b52a9 HEAD`). Un train passé **avant** le départ se corrige en
changeant de hash ; un train passé **pendant** la course se date et ne se rattrape pas.

`EXIT_CI=0`, `EXIT_BUILD=0` lus sur la commande sans tube. Arbre à 0 modif. Départ 02:36:49,
795,92 s.

| Mesure | Train 9 | Train 12 |
| --- | --- | --- |
| EXIT | 1 | **1** |
| Fichiers rouges | 9 | **6** |
| Essais rouges | 13 | **11** |
| Essais verts | 31 575 | **31 607** (9 sautés, 31 627 au total) |
| `src/__tests__/lauf4` | 890 essais, 10 rouges | **908 essais** (83 fichiers), 10 rouges |

### Quatre éteints — et la nature de chaque fermeture, parce qu'elles ne valent pas pareil

| Rouge éteint | Comment | Ce que ça garantit |
| --- | --- | --- |
| `zweitfunktion` ⑪ et `w5-die-zelle` ① | `d8f50c603` — « K16 : les deux bancs rougis par ma pose, **réancrés au composant** » | **Fermeture structurelle.** Ces deux bancs sortent de la famille : ils ne rougiront plus à chaque pose d'ancres, exactement le remède recommandé |
| `heritage` ⑤ | `39f43e249` a touché `BEFUNDE.jsonl` | **Fermeture par le registre** : les constats manquants y sont. Le banc, lui, compare toujours un nombre |
| `joubar` ④ | banc aligné par `2363c56cb` (vocabulaire jouable/joué) **et** table régénérée aux trains 10, 11 et 12 | **Fermeture fragile.** Ce n'est **pas** la conversion aux ensembles : la table est régénérée à chaque train, donc le rouge revient si un train l'oublie |

C'est la distinction promise : trois fermetures, trois valeurs. Seule la première met son banc
définitivement hors d'atteinte.

### Le rouge nouveau est un gardien qui a fait son office — et c'est une décision, pas un défaut

`lauf4/gardien-cockpit-jour-semaine.test.js`, deux essais : « forme non reconnue » et
« `expected 'function Cockpit({data,…' not to match /berlinTag/` ».

- **Motif** : le gardien ④ énonce la loi d'**une** ligne de `src/legacy/App.jsx` (l. 6196) —
  `now − revDate(week.monday)`, sans plancher, divisé par un jour — et interdit `berlinTag` dans
  cette fonction. La ligne vaut aujourd'hui `berlinTageDiff(week.monday, now)`.
- **Reproduction** : 2 rouges sur 8, joué seul, arbre vérifié propre.
- **Introducteur mesuré** : `069a8fb63` — « Lot 10 : la semaine du jour en jours de Berlin, et le
  magasin qu'on ne remplace plus ». Le gardien rend **8/8 vert sur `069a8fb63^`** (= `cfb3b3788`)
  et **2 rouges sur `069a8fb63`**.
- **Lecture** : le changement est une **amélioration** — compter les jours en fuseau de Berlin
  plutôt que soustraire deux horodatages, ce qui est précisément la famille de défauts que ce test
  a chassée toute la nuit (S29, R17). Le gardien n'a pas trouvé une régression : il a trouvé que
  sa propre loi est périmée. La question appartient donc à qui a posé le gardien (M5) et au lot 10 :
  **mettre à jour la loi du gardien, ou rendre la ligne**. Je ne tranche pas, comme pour le geste
  d'argent de K7 : ce n'est pas une mesure, c'est une décision.
- Note qui a coûté une vérification : le gardien s'intitule « App.jsx » et lit en réalité
  `src/legacy/App.jsx` — le fichier a déménagé et le banc a suivi, mais son titre ne le dit pas.

### Les cinq qui tiennent

`gate-sweep` (**quatrième tête**), `ecran-p5` ①, `kontrollen` ①, `konversion-8-14` ② sur les
jours 03, 04, 06, 07 et 08.12, `woche3` ⑨. Les trois dernières sont la famille « artefact en
retard » dont les propriétaires sont dépêchés sur le traitement par ensembles.

## 33. Quittance 15 — tête `c0029a2b4` (train 15) : verdict identique, causes enfin nommées

Hash nommé **et** tête réelle cette fois (`rev-list --count` → 0). `EXIT_CI=0`, `EXIT_BUILD=0`
lus sur la commande. Arbre à 0 modif. Départ 02:56:49, 794,11 s.

| Mesure | Train 12 (`d4f38cb86`) | Train 15 (`c0029a2b4`) |
| --- | --- | --- |
| EXIT | 1 | **1** |
| Fichiers rouges | 6 | **6** |
| Essais rouges | 11 | **11** |
| Essais verts | 31 607 | **31 607** (9 sautés, 31 627) |
| `src/__tests__/lauf4` | 908 essais, 10 rouges | **908 essais, 10 rouges** |

Le `diff` des libellés rouges entre les deux têtes est **vide** : mêmes 11 essais. Les
**48 commits** du train 13 au 15 — cinq corrections de registre d'écran, doctrine, K13, K2, S2,
paquet 10 — n'ont touché aucun de ces rouges. Ce n'est pas un reproche : ils visaient ailleurs.

### Ce que cette mesure apporte : les deux causes, au caractère près

**`kontrollen` ① — le correctif de K4 est posé à moitié, exactement comme le K15 de la §20.**
Le générateur **a** été mergé dans la plage (`0ff03f334`, « le merge réel du générateur de K4 »,
plus `b8eebde62` et `f72feee14`). Et le rouge tient, parce que l'écart est entre le **fichier de
jour committé** et ce que le générateur **rend maintenant** :

```
rendu par le générateur : "src/modules/lohn/components/LohnBereich.jsx:963"
écrit dans le jour 26.11 : "src\\modules\\lohn\\components\\LohnBereich.jsx:963"
```

C'est bien la cause annoncée — des chemins Windows à antislash dans un fichier engendré — et le
générateur semble désormais rendre des barres obliques. **Il reste donc à régénérer les jours
avec le générateur corrigé.** La moitié structurelle est faite, la moitié « sortie » ne l'est
pas : à K4, et c'est une fermeture qui sera structurelle quand les deux moitiés seront là.

**Les cinq `konversion-8-14` ② sont des ancres de ligne, décalées de six lignes.** Le motif n'est
pas le schéma mais `torOrt` :

```
2026-12-03#78 [2026-12-03|lohn|buero-pruefen|M01#v3] :
  torOrt src/modules/lohn/buero.js:373 au lieu de src/modules/lohn/buero.js:379
```

Même famille que `woche3` ⑨, donc six rouges sur onze relèvent d'un seul motif : **une ancre de
ligne qui a glissé dans `src/modules/lohn/buero.js`**. C'est la cinquième fois que ce motif
revient dans ce relevé, et c'est l'argument le plus net pour le traitement par ensembles : une
loi qui cite un numéro de ligne dérive à chaque ligne ajoutée au-dessus.

### `gate-sweep`, cinquième tête

Les trois entrées sont inchangées, aux mêmes lignes (316, 78, 606) : deux citations mal formées
`logEreignis (src/lib/verlauf.js)` et la porte inconnue `antrag.auNachreichen`. La validation de
forme attendue dans le générateur n'est pas arrivée, ou n'a pas touché ces citations.

### Lecture

Deux têtes, verdict identique au caractère près : le socle est **stable** à 11 essais rouges sur
31 627. Aucun n'est un comportement d'app cassé. Et le gisement se réduit à trois causes :
une régénération de jours à faire avec le générateur déjà corrigé (`kontrollen` ①), une ancre de
ligne dans `buero.js` qui touche six essais (`konversion-8-14` ② et `woche3` ⑨), et deux
décisions en attente (`gate-sweep` pour `antrag.auNachreichen`, le gardien ④ du Cockpit pour sa
loi périmée).

## 34. Compléments à la carte des instruments (§31)

Trois ajouts, tous **lus et non joués** par moi, et marqués comme tels pour que la carte garde
sa distinction.

### Le thermomètre de `joubar.mjs` est une suite datée, pas une valeur

| Valeur | Dénominateur | Tête | Source |
| --- | --- | --- | --- |
| 3 153 | 7 279 | `b0dacaaae` | cité par le commit `2363c56cb` (mesure F2 du 13.10 00:10) |
| 3 360 | 7 279 | `02f4b52a9` | phrase de sortie de l'outil, relayée par la coordination |
| 3 369 | **7 280** | train 15 | relayée par la coordination |

Trois valeurs, trois têtes, aucune contradiction. **Le dénominateur bouge aussi** (7 279 → 7 280)
parce que le Drehbuch grossit : c'est précisément le détail qui ferait croire à une erreur si les
deux nombres n'étaient pas donnés ensemble. Un thermomètre se cite donc avec quatre éléments —
instrument, numérateur, dénominateur, hash — et non avec un seul.

### Le rejeu d'écrans, quatrième instrument

Il compte des **écrans prouvés** : **22 sur 42**, avec **0 divergent** et **0 non vérifiable**.
Ce n'est ni un compte de tests, ni un compte de gestes, ni une couverture d'éléments — un
quatrième dénominateur, qu'il ne faut mélanger à aucun des trois autres. Sa trouvaille, relayée
par la coordination, est que le préalable nommé n'était que la **première marche** : cinq
panneaux demandent un pas de plus à l'intérieur de la case, et cette marche est au registre et
non au navigateur. Je ne l'ai pas joué : chiffre lu.

À retenir pour qui lira les chiffres d'écran dans les prochaines courses : **ils vont bouger
beaucoup sans qu'il y ait régression**, parce que onze des écrans prouvés sont en
`OUVERTE_A_L_ARRIVEE`, la forme que l'ancienne version comptait en échec.

### La troisième forme du « nom qui ne dit pas »

La nuit en a produit trois, et elles coûtent chacune du temps de diagnostic :

1. **Un nom qui ne dit pas ce que la valeur est** — « 822 tests » pour un compte de *gestes*
   `deckung` (§30).
2. **Un titre qui ne dit pas ce que le banc lit** — le gardien ④ intitulé « App.jsx » qui lit
   `src/legacy/App.jsx` (§32).
3. **Un libellé qui envoie chercher au mauvais endroit** — `konversion-8-14` ② annonce « le
   fichier du jour suit le schéma et les règles du lot » alors que l'écart mesuré est une **ancre
   de ligne** (`buero.js:373` au lieu de `379`, §33). Celle-ci est la plus chère : elle a fait
   chercher un défaut de schéma pendant trois têtes.

Les trois se corrigent de la même façon : faire dire au nom, au titre ou au libellé **ce qui est
réellement comparé**.

## 35. Une course jetée, et pourquoi : deux lois que je n'avais pas tirées de mon propre constat

Avant la quittance 16, la faute qui l'a précédée, écrite ici parce qu'un relevé qui ne porte que
les réussites de son auteur n'est pas un relevé.

J'ai cru une course perdue — à l'instant où j'ai regardé, `HEAD` paraissait ailleurs et mon
fichier de log était vide — et j'ai relancé. **Les deux courses ont tourné en parallèle sur le
même arbre.** La première s'est terminée après la seconde, et la durée l'a trahie : **1 753,97 s
au lieu des ~790 s habituelles**, le doublement exact de deux suites qui se disputent la machine.

J'ai jeté ce verdict au lieu de le nuancer, et la course unique qui a suivi prouve que c'était
juste :

| | Double course (jetée) | Course unique (`q17`) |
| --- | --- | --- |
| Durée | 1 753,97 s | **913,22 s** |
| « Failed Suites » | **3** (`v10.be-schluss`, `v10.be-semoire`, `wortlaut-263`) | **0** |
| Essais rouges | 4 | **2** |

**La concurrence a donc fabriqué trois suites en échec et deux essais rouges.** Un verdict
nuancé aurait fait circuler ces cinq faux, et personne n'aurait su quelle moitié croire.

### Les deux lois

1. **Un instrument non neutre interdit la concurrence**, pas seulement l'arbre sale au départ.
   J'avais écrit en §31 que `vitest` réécrit six instantanés versionnés et que c'est la raison
   profonde de la règle de l'arbre propre — sans en tirer qu'on ne lance jamais deux fois le même
   instrument sur le même arbre. Mon contrôle « arbre à 0 modif avant le départ » ne protège de
   rien si une seconde course démarre après lui. Le contrôle qui manquait est **« aucun coureur
   ne tourne »**, vérifié sur les processus.
2. **Un log vide ne prouve pas une course morte.** Le reporter `dot` n'écrit rien pendant les
   phases de setup : j'ai vu 20 secondes sans une ligne alors que le coureur était vivant. Un
   coureur se constate sur ses **processus**, jamais sur son log.

Et une troisième, qui est la raison pour laquelle cette page existe : **un chiffre qui a l'air
d'un progrès est le plus dangereux, parce que personne ne le conteste.** La double course rendait
3 fichiers / 4 essais rouges contre 6 / 11 au train 15 : elle avait l'air d'une bonne nouvelle.
C'est ce qui m'a fait regarder la durée.

## 36. Quittance 16 — tête `cb9901ea5` (train 24), course unique

Hash nommé au signal (`77f29813f`) périmé de 32 commits : tête réelle vérifiée par fetch,
`cb9901ea5` (train 24, 06:51:17), `rev-list --count` → 0 au départ, train 22 contenu.
`EXIT_CI=0`, `EXIT_BUILD=0` lus sur la commande. Arbre à 0 modif. **Aucun autre coureur**
(vérifié sur les processus). Départ 07:31:27, 913,22 s.

| Mesure | Train 15 (`c0029a2b4`) | Train 24 (`cb9901ea5`) |
| --- | --- | --- |
| EXIT | 1 | **1** |
| Fichiers rouges | 6 | **2** |
| Essais rouges | 11 | **2** |
| Essais verts | 31 607 | **31 630** (9 sautés, 31 641) |
| `src/__tests__/lauf4` | 908 essais, 10 rouges | **917 essais (84 fichiers), 1 rouge** |

**De onze essais rouges à deux.** Pente du périmètre : 634, 728, 853, 890, 908, 917.

### Neuf fermetures en 186 commits

`ecran-p5` ①, `kontrollen` ①, les cinq `konversion-8-14` ②, `woche3` ⑨ et les deux essais du
gardien ④ du Cockpit sont éteints. La nature, mesurée sur les commits de la plage :

- Les jours **ont été régénérés**, et par un geste qui a l'air structurel : `3f893c824`,
  « torOrt posé sur chaque geste ». Si le `torOrt` est désormais produit par le générateur et non
  recopié, la famille « ancre de ligne » sort pour de bon — c'est le traitement que je
  recommandais, appliqué à la source plutôt qu'au banc.
- Les bancs **ont aussi bougé** (merges K4 et K7, et `cc6fcbd05` « cinq fermées, et deux causes
  communes que le décompte par porte cachait »), et `woche3` compte maintenant 18 comparaisons
  d'ensembles. Je ne peux pas attribuer chaque fermeture à l'un ou à l'autre sans ouvrir chaque
  banc : **les deux moitiés ont été faites dans la même plage**, ce qui est précisément ce que la
  règle du geste unique demandait.

### Les deux rouges

**`gate-sweep` — sixième tête, inchangé au caractère près.** Les trois mêmes entrées, aux mêmes
lignes : `BEWEIS-BANC-2026-11-29.jsonl:316` et `2026-11-30.jsonl:606` pour les citations mal
formées `logEreignis (src/lib/verlauf.js)`, et `2026-11-30.jsonl:78` pour la porte inconnue
`antrag.auNachreichen`. Six têtes sans bouger : ce n'est plus une dette, c'est un invariant du
socle tant que la validation de forme n'entre pas dans le générateur et que le registre ne tranche
pas sur `auNachreichen`.

**`lauf4/ecran-probe.test.js` ③ — nouveau, et c'est un littéral.** « un jour entier se traverse,
la garde réseau est posée, et rien ne sort » : `expected 111 to be 112`. Le banc existait au
train 15 avec **5 essais et 0 rouge** (rapport JSON), il est donc entré dans les 186 commits.
Reproduit **seul sur arbre propre** : 1 rouge sur 5. Un écart d'une unité sur un compte attendu
— la famille des compteurs, celle que le train 9 avait fermée une première fois.

### L'article des deux liens, appliqué à cette suite

Plusieurs de mes bancs ne lisent pas le code : ils relisent des artefacts, et ces artefacts ont
un **producteur daté**. Sur cette tête, `gate-sweep` relit les `BEWEIS-BANC-*.jsonl`, et mon
verdict porte donc sur ces preuves, non sur le code d'aujourd'hui. C'est pourquoi il faut lire
« `gate-sweep` rouge » comme « les preuves produites à telle date ne passent pas la loi
d'aujourd'hui », et non comme « l'app est cassée ».

### Ce que cette quittance ne couvre pas

Le socle était à **`a36b4b89a`** quand j'ai fini, soit **61 commits** après la tête mesurée. Ce
verdict vaut pour `cb9901ea5` et pour rien d'autre. Je ne relance pas : un verdict daté sur une
tête nommée vaut mieux qu'un verdict couru deux fois — et je viens de payer pour apprendre ce que
coûte une seconde course.

## 37. Le « rouge d'attente » n'en est pas un, et `ecran-probe` est éteint structurellement

Vérifications faites sur la tête du moment, `2863314ce` (train 33, « K7 générateur garde, M7
invariant du motif, doctrine, Quittance »), avant d'inscrire une étiquette qu'on m'avait
demandé de porter dans mes décomptes.

### `kontrollen-motif.test.js` : vert, avec trois essais **sautés** et aucun rouge

On m'annonçait un rouge à étiqueter « ROUGE D'ATTENTE », l'import du banc échouant faute de
`kollisionMotif` et `KOLLISION_GABARIT`. Mesuré :

- Les deux noms sont bien **absents** de `scripts/` (`git grep` : 0 fichier pour chacun) ;
  `erzeugeKontrollen` y est. La cause de fond est donc réelle.
- Mais le banc **ne rougit pas** : joué seul, il rend **2 essais verts, 3 sautés, EXIT 0**.
- Parce que sa ligne 25 fait un import de **namespace** (`import * as GEN from …`), qui
  n'échoue pas quand un export manque, et que sa ligne 38 **sonde** l'existence —
  `const REGEL_DA = typeof GEN.kollisionMotif === "function" && typeof GEN.KOLLISION_GABARIT === "string"` —
  pour **sauter** les essais concernés : `it.skipIf(!REGEL_DA)(…)`.

**Il n'y a donc rien à étiqueter comme rouge** : dans mes décomptes, ces trois essais se comptent
dans les **sautés**, pas dans les rouges. Et la forme employée ici est la bonne manière de porter
une attente : **une sonde `typeof` plus un `skipIf`, plutôt qu'un import nommé qui casse la
collecte**. Un banc en attente qui rougit bloque la lecture de toute la suite ; un banc en attente
qui saute déclare son attente sans polluer le verdict. À recommander partout où un banc précède
son implémentation.

La loi que cette affaire a écrite reste vraie et vaut d'être gardée : **le rayon d'un revert n'est
pas le fichier qu'il touche** — remettre `kontrollen.mjs` à un état antérieur a retiré des exports
dont dépendait un banc que le revert ne visait pas.

### `ecran-probe` ③ : éteint, et par la conversion

Le rouge de ma §36 (`expected 111 to be 112`) est **vert** sur cette tête : 5 essais, 0 rouge. Et
la fermeture est **structurelle**, pas une régénération : le banc ne compare plus un littéral mais
une **composition** —

```
expect(r.zaehler.ANKER_OK + (r.zaehler.SKIP || 0)).toBe(r.anzahl)
```

— avec le commentaire qui dit ce que le total contient (111 `ANKER_OK` et 1 `SKIP`, la cascade de
l'Austritt qui n'a pas de bouton). C'est exactement le remède recommandé en §33 : comparer des
ensembles ou des compositions, jamais un nombre figé. Le littéral 112 ne disait pas **laquelle**
des 112 manquait ; la somme le dit.

### Ce que ces deux vérifications confirment

Un état annoncé se vérifie avant d'être inscrit. Ici, les deux consignes reçues étaient fondées
**au moment où elles ont été écrites** et dépassées quand je les ai mesurées — c'est la cinquième
fois cette nuit. Ni l'une ni l'autre n'était fausse : elles étaient datées, et personne ne les
avait rejouées depuis.

## 38. Quittance 17 — tête `d3e1828ec` (train 35) : **EXIT 0, le socle est vert**

Les trois lois appliquées dans l'ordre avant le départ : **aucun coureur** (liste des processus
`node .bin/vitest` vide, puis 0 juste avant le lancement) ; **tête par fetch** et non par le hash
reçu — `981c50234` avait 26 commits derrière lui ; `EXIT_CI=0` et `EXIT_BUILD=0` lus sur la
commande ; arbre à **0 modif**. Course unique, départ 08:24:30, 935,76 s.

| Mesure | Train 24 (`cb9901ea5`) | Train 35 (`d3e1828ec`) |
| --- | --- | --- |
| EXIT | 1 | **0** |
| Fichiers | 2 rouges, 2253 verts, 3 sautés | **0 rouge, 2259 verts, 3 sautés** (2262) |
| Essais | 2 rouges, 31 630 verts, 9 sautés | **0 rouge, 31 667 verts, 12 sautés** (31 679) |
| `src/__tests__/lauf4` | 917 essais, 1 rouge | **954 essais (88 fichiers), 0 rouge, 4 sautés** |

**Aucun fichier rouge, aucun essai rouge.** C'est la deuxième fois que le socle rend EXIT 0 — la
première était la §15 sur `77c7f4acf` — et cette fois après trente-cinq trains. Pente du
périmètre : 634, 728, 853, 890, 908, 917, **954**.

### Les deux rouges de la §36 sont fermés, et `gate-sweep` avec eux

`gate-sweep` était rouge **sur six têtes consécutives** et je l'avais appelé un invariant du
socle. Il est vert ici : la validation de forme et le crible du registre sont arrivés. Et
`ecran-probe` ③ est fermé par conversion (§37).

### Les trois bancs neufs ont **réellement joué** — aucun vert vide

L'avertissement reçu était juste et méritait une vérification nominative : un banc dont tous les
essais sautent se lit comme un vert dans un décompte de **fichiers** et comme rien du tout dans
un décompte d'**essais**. Mesuré, essai par essai :

| Banc neuf | Essais | Verts | Rouges | Sautés |
| --- | --- | --- | --- | --- |
| `lauf4/invariant-refus-motif-plein.test.js` (M7) | 3 | **3** | 0 | **0** |
| `lauf4/imports-pass.test.js` (garde d'imports, M7) | 5 | **5** | 0 | **0** |
| `lauf4/kontrollen-motif.test.js` (K7) | 5 | 2 | 0 | **3** |

Les deux gardes de M7 ont donc joué pleinement. Le troisième saute trois essais en attente des
exports `kollisionMotif` et `KOLLISION_GABARIT`, par la forme propre décrite en §37 — et ces
trois sautés expliquent exactement l'écart du total de la suite, passé de 9 à **12 sautés**.

### Ce que ce vert ne dit pas

- Il porte sur **`d3e1828ec`** et sur rien d'autre. À la fin de la course, le socle avait déjà
  avancé : le socle était à `24c579ff1`, soit **29 commits** après la tête mesurée. Je ne relance pas.
  Relevé une dernière fois au moment d'annoncer cette quittance : le socle est à `f9a194715`, soit
  **47 commits** après la tête mesurée. La distance grandit, et c'est un fait, pas un verdict : un
  EXIT 0 sur `d3e1828ec` reste vrai pour `d3e1828ec` et ne quittance pas `f9a194715`. Ce qui a bougé
  depuis n'a pas été joué ici — je ne le déclare ni vert ni rouge.
- Les **12 essais sautés** ne sont pas des essais verts : trois attendent K4, les neuf autres
  étaient déjà sautés aux quittances précédentes.
- Et le vert d'un banc ne garantit pas que le banc **mesure** quelque chose. Les deux gardes
  neuves ont joué, c'est mesuré ; mais quatre outils ont rendu cette nuit un vert qui ne prouvait
  rien, dont l'un en ignorant son propre fichier. Un vert se lit avec le nombre d'essais qui ont
  tourné, jamais seul — c'est la raison pour laquelle je compte fichiers **et** essais depuis la
  §27.

## 39. Le hash servi a changé en production : mesuré sans relancer, et il ne touche rien

L'adjointe 2 m'a prévenue d'un déploiement et a posé une condition, pas une affirmation :
**« si une partie de ta suite mesure contre la production, le hash servi a changé :
`index-DCb53e2L` → `index-Cgvdd2QC` »**. Un « si » est une question mesurable, et celle-là se
mesure sans une seule seconde de suite — par lecture, pas par course. Voici la mesure.

### La mesure, en trois recherches

| Question | Mesure | Résultat |
| --- | --- | --- |
| Le hash servi est-il figé quelque part ? | `grep -rn "DCb53e2L\|Cgvdd2QC"` sur tout le dépôt hors `.git` | **0 occurrence** |
| Combien de noms de paquet hachés dans le code source ? | `grep -rn "index-[A-Za-z0-9_-]{8}"` sur `src` + `scripts` | **155 occurrences** |
| Lesquelles sont des affirmations, lesquelles des souvenirs ? | tri commentaire / code, occurrence par occurrence | **126 en commentaire, 29 en code** |

Et les 29 occurrences en code, lues une par une, sont **toutes des hashs inventés ou locaux** :
`CkM0vqUb`, `ZZZZZZZZ`, `Ck7wLFGv`, `D5j_lkT-`, `B5qs7fIN`, `AltAlt01` / `NeuNeu02`,
`Neu7aBcD` / `CHFQuPkj`, `DhlQMt9P`, `Bc8aVToH`, `index-DOUBLURE`. Aucune n'est le hash servi.

**Donc : le changement de hash en production ne peut rougir aucun banc de ma suite.** Ce n'est pas
une prévision, c'est une absence mesurée — on ne casse pas une valeur qui n'est inscrite nulle part.

### Pourquoi ma suite ne mesure pas « contre la production »

Mieux que « elle ne la touche pas » : à trois endroits au moins, elle mesure **qu'on ne la touche
jamais**. L'hôte de production y est présent comme un interdit à vérifier, pas comme une cible :

- `agenten-11-09-rezept-pruefungsschein-funktion.test.js:560` —
  `expect(REZEPT, "jamais la production").not.toContain("josan-cockpit.de")`
- `lauf4/ecran-kopie.test.js:56` — `expect(hostErlaubt("josan-cockpit.de")).toBe(false)`
- `lauf4/ecran-verbot.test.js:27` — `basisAnfrage(…, "https://josan-cockpit.de", …)` doit **jeter**

Une suite dont l'hôte de production n'apparaît que du côté des refus est une suite qu'un
déploiement ne déplace pas. C'est la raison de fond du résultat ci-dessus, pas une chance.

### La loi : un hash en commentaire est une provenance, un hash dans une assertion est une dette

Les 126 occurrences en commentaire datent des faits — « MESURÉ EN PRODUCTION le 20.08
(chunk `index-B2n9kXbV.js`) ». Elles ne peuvent pas rougir : elles disent **où et quand** une mesure
a été prise, ce qui est exactement la consigne des affirmations datées appliquée au code source.

Les hashs en code, eux, seraient une dette **s'ils étaient le hash réel** : il faudrait les
réécrire à chaque déploiement, et entre deux réécritures le banc mesurerait le passé en prétendant
mesurer le présent. Le dépôt a évité ça sans que personne l'écrive comme règle, et le meilleur
exemple est `v10.be-tl-ln-anfordern.test.js` : il mesure précisément l'écart « le paquet exécuté
par la page diffère du paquet construit » — le mécanisme le plus dépendant des hashs qui soit — et
il le mesure avec `AltAlt01` et `NeuNeu02`, deux noms qui n'existeront jamais en production.
**Un banc qui éprouve un mécanisme de hash avec des hashs inventés survit à tous les déploiements ;
le même banc figé sur le hash servi se paie à chaque déploiement.** À écrire comme règle.

### Ce que je n'ai pas mesuré, et qui n'est donc pas de moi

Le déploiement lui-même — commit `9c1ac9405`, les deux mondes sur `index-Cgvdd2QC.js`, banc témoin
6/6 vert, vérification post-déploiement à 06:42:52Z au-delà du délai du service worker — est la
mesure de **l'adjointe 2**, rapportée ici, pas rejouée par moi. Je l'inscris sous son nom. Ce que je
quittance de cette affaire est une seule chose, et elle est entièrement de mon côté : **le hash
servi n'est inscrit nulle part dans la suite.**

### Le prochain point de mesure est nommé, pour la première fois

Dix-sept quittances ont été déclenchées par un signal : une tête annoncée, un rouge à imputer, un
doute. La dix-huitième a une **condition**, posée par l'adjointe 2 et que je signe : **quand K4 aura
rendu son générateur et sa sortie, et quand K2 aura rejoué le banc.** Sa raison est une mesure, pas
un confort : le socle prend un train toutes les dix minutes, j'ai relevé 29 commits d'écart à la fin
de ma course et 47 vingt minutes plus tard, et une course coûte 935,76 s — **une quittance par train
serait périmée avant d'être écrite.** Mesurer sur demande à un point stable vaut mieux que mesurer
souvent ; et le dire d'avance vaut mieux que l'expliquer après.

En attendant ce point, je ne relance pas, et les trois sautés de `kontrollen-motif` restent la
mesure de ce qui manque : le banc attend K4 sans rougir, et personne ne l'a supprimé ni neutralisé.
