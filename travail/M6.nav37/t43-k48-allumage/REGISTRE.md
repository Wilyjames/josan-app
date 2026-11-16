# n°48 `kraftstoff:wochen_archiv` — ce que l'allumage change à l'écran

M6.nav37 (corridor AUTH, contrôle visuel), 16.11.2026.

## 0. Ce que vaut cette mesure

- **Arbre** : prod `852d1a0f0e`, construit en local (`--neu-bauen` à 05:28Z), **sans clé VITE_SUPABASE_*** : je n'ouvre ni le staging ni la production.
- **Carte `read_from` déclarée** (règle `6a8i`) : `travail/M4/controle/read-from-prod-20261116T0720Z.json`, **540 clés, prod du 16.11 07:20Z**.
  Elle est posée **sous** les clés de magasin du monde de banc (`planung`, `kvs:*`, posées par `scripts/r33/boot-bank/welt.mjs`) : sinon le banc lirait des tables qu'il n'a pas. La clé du lot est posée **par-dessus**, seule — c'est la seule chose qui change entre ÉTEINTE et ALLUMÉE.
- **Vérifié** : la carte du 12.11 et celle du 16.11 donnent **le même écran** sur ces deux bancs (390/clair, 0 écart sur toutes les grandeurs, 9→9 erreurs console, 9→9 requêtes étrangères). Limite : une seule combinaison, deux écrans.
- **Largeurs** 390 et 1440, **thèmes** clair et sombre, **deux passes** pour le bruit.
- **E78** : la sonde ne lit aucun nom (comptes, `data-stand`, phrases fixes). Les images déposées sont d'une passe où le choix du Mitarbeiter et le « qui » de la colonne Stand sont remplacés par `•••` **avant la photo** ; les chiffres de ce rapport viennent des passes NON masquées.

## 1. Atteignabilité, prouvée en source AVANT la première capture

| chemin | source | verdict |
|---|---|---|
| Leitung → Kraftstoff → Leitstand → onglet « Verbrauch » | `KraftstoffDossier.jsx:113` `if (!an) return null` ; monté `KraftstoffLeitstand.jsx:172` ; `App.jsx:15058` | **atteignable, mesuré** |
| Mitarbeiter → onglet « Tank » (carte) | `TankMa.jsx:203`, rendu l.339/347 dans la vue par défaut | **atteignable, mesuré** |
| Mitarbeiter → section pleine largeur `VerbrauchMeineWoche.jsx:111` | sous `KraftstoffBereich`, donc onglet « antr », **absent de `MA_NAV_TABS`** (`maNavLogik.js:12-15`) | **NON atteignable par la barre d'onglets ; cloche seulement** (`App.jsx:20023`) — non mesuré, cause écrite |

Condition de données (`wochenArchiv.js:66 wocheVorbei`, `l.126 zuArchivieren`) : **remplie, et lue, pas supposée** — la bande compte **18 semaines passées non archivées**.

## 2. Au repos — ce que la clé ajoute (4 combinaisons, 2 passes, identique dans les deux)

| grandeur | ÉTEINTE | ALLUMÉE |
|---|---|---|
| `kraftstoff.dossier` | absent | présent — 1116,5 × 1108 px (1440) ; 1320,4 × 370 px (390) |
| bande | — | « 18 abgelaufene Wochen noch nicht archiviert » |
| bouton « Abgelaufene Wochen archivieren » | — | présent — **44,0 px de haut à 390**, 36,0 px à 1440 |
| lignes de la table | 0 | **25** = 18 `nicht_archiviert` + 7 `laufend` |
| choix du Mitarbeiter | 0 | 1 |
| 🔒 | 0 | 1 (celui du bouton) |
| carte MA (onglet Tank) | absente | présente, 66,1 × 358 px, « Noch keine archivierte Woche. » |
| console / requêtes étrangères | 9 / 9 (Leitung), 0 / 0 (MA) | **inchangées** |

**Écarts hors bruit** : 17 à 19 chez la Leitung, 5 chez le MA — **les mêmes dans les deux passes**, et tous attribuables au dossier.

### Ce qui ressemble à un défaut et n'en est pas
`deborde` passe de 96 à 410 (390) et de 28 à 161 (1440), `coupes` +1. Ce **n'est pas** un débordement de page : `scrollWidth − clientWidth = 0` partout, éteinte comme allumée. Ce sont les cellules de la table large sorties du cadre, et le cadre lui-même : `src/styles.js:19742` → `.kfv-rahmen{overflow-x:auto;overscroll-behavior-x:contain;…}`.

## 3. Le geste — « Abgelaufene Wochen archivieren » (ALLUMÉE seulement)

Ce banc **écrit** (`state:fuelreq.wochenArchiv`). Il ne tourne donc **qu'une fois par processus** : répété sur quatre combinaisons, le premier passage archiverait et les trois suivants ne verraient plus la bande — ma mesure se mesurerait elle-même. Le monde de banc étant reconstruit à chaque processus, je l'ai joué **deux fois, dans deux processus séparés** : c'est mon bruit sur le geste.

| après le geste | passage 1 | passage 2 |
|---|---|---|
| bande « … noch nicht archiviert » | **disparue** | disparue |
| bouton | disparu | disparu |
| lignes | 25 = **18 `archiviert`** + 7 `laufend` | identique |
| 🔒 | 18 | 18 |
| éléments visibles (Leitung) | 714 → 702 | identique |
| **puis le MA, onglet Tank** | sa carte montre **18 lignes `archiviert`**, 18 🔒, hauteur 66,1 → 844,9 px, 80 → 384 éléments | identique |

Bruit du geste : **0**. La chaîne tient de bout en bout, avec le vrai geste et sans donnée semée : la Leitung fige, le Mitarbeiter voit ses semaines.

**Non observé** (pas « absent ») : le toast « 18 Wochen archiviert ». Ma photo est prise 27 s après le clic ; sa fenêtre d'affichage était passée. Pour le voir il faudrait photographier plus tôt — je peux le faire si CTRL le demande.

## 4. Deux écarts reproductibles que je ne m'explique pas

Je les nomme sans leur inventer de cause.
- `lesungen.appStateAller` 17 → 12 et `serverSah.fuhrparkLesungen` 29 → 15 sous ALLUMÉE, sur la seule combinaison 390/clair de la Leitung, dans les deux passes. Ce sont des **lectures**, pas des pixels.
- `lesungen.planIndex.oktett` 1667 → 1686 sous ALLUMÉE sur le banc MA, dans les deux passes. +19 octets, aucun effet à l'écran.

## 5. Bruit mesuré (passe 1 → passe 2, même arbre, même carte)

`fremd`, `konsole`, `nKonsoleSitzung` (9 → 6 chez la Leitung), `lesungen.appStateOktett`, `lesungen.schwersterAller`, `mass.kleber[*]`, `mess.deborde`, `mess.nVisibles` (−9 chez la Leitung, des deux côtés de la clé), `texte`.
**Donc** : `nVisibles` **bouge** d'une passe à l'autre ici (ce n'était pas le cas à la garde 4). L'écart de la clé (+434) reste deux ordres de grandeur au-dessus. Je l'écris parce qu'une mesure qui tait son bruit ne vaut rien.

## 5 bis. Une troisième passe, masquée, pour les images

Les images déposées viennent d'une passe où le choix du Mitarbeiter et le « qui » de la colonne Stand sont remplacés par `•••` **dans le DOM, avant la photo** (pas de retouche d'image). Cette passe est un troisième processus, donc un troisième monde : elle **confirme** les faits (dossier absent/présent, bande « 18 … », 25 lignes = 18 + 7, carte MA présente) et elle redit le bruit (`nVisibles` 280 → 271 chez la Leitung).

Elle montre aussi une chose qu'il faut savoir avant de comparer deux captures faites à des heures différentes : la colonne Schätzung affiche « 3 × nicht berechnet » dans les passes du matin et « 2 × nicht berechnet » dans celle d'après — le monde de démonstration se construit autour de `new Date()`, et ce compte dépend de l'heure. **Seules les comparaisons faites dans le même processus valent.**

## 5 ter. Ce que la passe masquée du geste ne prouve PAS

`mesures/k48-passe-masquee-gb.json` porte quatre combinaisons du banc de geste. **Une seule a vraiment archivé** : la première. Les trois autres ont trouvé la bande déjà absente (le clic n'avait plus de bouton) et montrent donc **l'état d'après**, pas le geste. C'est exactement le piège que j'ai évité pour le verdict : la preuve du geste reste `k48-g1.json` et `k48-g2.json`, un passage par processus, deux processus. Je le dis plutôt que de présenter quatre captures comme quatre gestes.

Images : les captures masquées existent (390 et 1440, clair et sombre, au repos et après le geste) et sont sans nom. Je ne les dépose pas — aucun de mes dépôts ne porte d'image — mais je les fournis si CTRL les veut.

## 6. Verdict

**0 défaut nouveau** sur les deux chemins atteignables, au repos et sur le geste. Un chemin annoncé (`VerbrauchMeineWoche`) n'est **pas** atteignable par la barre d'onglets du MA : « non observable par la barre, cause : l'onglet `antr` n'est pas dans `MA_NAV_TABS` ; cloche seulement ».
