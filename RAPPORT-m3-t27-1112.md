# T27 — Statuts en clair (fini « in_pruefung ») · M3.t27

Branche `m3/t27-1112`, base la prod `@bcf6e6d236` (`coord/train-ecrans-5`).
Garde `@6dfaaf9adb` présente dans l'arbre (`git merge-base --is-ancestor` → GARDE-OK).
Aucun navigateur n'a été lancé. Aucune migration, aucun interrupteur.

## Ce qui était faux, et comment on l'a MESURÉ

`tt()` est l'identité depuis le 26.10 (la maison ne parle plus qu'allemand,
`src/i18n.js:17`). Donc `tt(a.status)` rend le **mot-machine**.

Mesure, en RENDU (pas en lecture de code), écran du congé de la Verwaltung
(`VerwaltungBereich.jsx` → `UrlaubTab`), cinq demandes inventées :

```
🏖 01.12.26 – 03.12.26 in_pruefung ( kein Formular beigefügt )
🏖 07.12.26 – 08.12.26 rueckfrage  ( kein Formular beigefügt )
🏖 21.12.26 – 22.12.26 kollege     ( kein Formular beigefügt )
```

## Ce qui est livré

### 1. LA table unique — `src/modules/gemeinsam/statusWort.js` (neuf)

- `STATUS_WORT` : 87 mots-machine → le mot allemand. Rangée dans `gemeinsam/`
  parce que les statuts traversent les modules ; **pas** dans `src/lib`
  (compte A), et aucune ligne de `src/lib` n'a été touchée.
- `statusWort(k)` : le mot ; une clé inconnue revient **telle quelle** — on ne
  déguise jamais un état qu'on ne connaît pas (n°219).
- `istRohschluessel(t)` : le détecteur. Deux formes seulement —
  **le serpent** (`in_pruefung`, `papier_zu_pruefen` : vrai même pour une clé
  jamais vue) et **l'umlaut replié en ASCII** (`geprueft`, `verfuegbar`,
  `bestaetigt`), pris dans une liste NOMMÉE, jamais deviné : `neue`, `Steuer`,
  `Gruppe` sont de l'allemand juste et ne rougissent pas.
- `rohSchluesselImRendu(rendu)` : les mots-machine **lus** dans un rendu.
  Les balises partent avec tous leurs attributs : `class="st-chip in_pruefung"`
  et `data-anker=…` ont le droit de porter la clé — un écran, non.

### 2. L'écran corrigé (à moi)

| fichier:ligne | avant | après |
|---|---|---|
| `src/modules/verwaltung/components/VerwaltungBereich.jsx:2020` | `{tt(a.status)}` | `{statusWort(a.status)}` |

Import collé à une ligne existante : le fichier reste à **3113 lignes**
(`wc -l`), comme sur la prod — il est gardé par
`verwaltung/__tests__/t6p-papierkorb-rueckholung-nennt-konflikte.test.js` ⑥.

### 3. La FAUTE envoyée à A (App.jsx, compte A)

`FAUTE T27-1` — `src/legacy/App.jsx:21556`, la pastille de l'Antrag du
Mitarbeiter. Un seul des six états avait été rattrapé à la main
(`rueckfrage` → `Rückfrage`, décision 15 du 05.09) ; les cinq autres sortent
tels quels sur SA propre demande.

- patch : `docs/m3/t27-1112/FAUTE-T27-1.patch` — **remplacements seuls**,
  App.jsx reste à **22520 lignes**.
- banc : `docs/m3/t27-1112/FAUTE-T27-1-banc.test.jsx.txt` — en `.txt` parce
  qu'il est rouge sans le patch (la branche reste à 0 rouge). Joué en local,
  patch appliqué hors commit : **vert 3/3** ; patch retiré : **rouge 1/3**
  (`expected … to contain '{statusWort(a.status)}'`).

### 4. Le banc — `src/modules/gemeinsam/__tests__/t27-keine-rohschluessel-am-schirm.test.jsx`

Il **lit le rendu**, pas le source : le dépôt n'a ni jsdom ni
@testing-library, on monte donc le composant avec le petit moteur de hooks de
la maison (`anforderungen/__tests__/miniHooks.js`), on joue les effets, et on
passe le TEXTE rendu au détecteur. Un banc qui grepperait le code serait vert
avec un `tt()` déplacé d'une ligne.

8 bancs : ① le détecteur (ce qui est une clé, ce qui n'en est pas, attributs
ignorés) · ② l'écran du congé, les cinq états-machine · ③ une seule table qui
sait tout ce que les quatre autres savent.

**Rouge sans le correctif** (le rendu contenait `in_pruefung rueckfrage
kollege beantragt`), **vert avec** : 8/8.

## Ce que le concept annonçait et qui est DÉJÀ propre sur la prod (preuve à A)

Trois des cinq lignes citées par le concept ne montrent **pas** de clé brute ;
le constat est mesuré, pas supposé :

| cité | mesure |
|---|---|
| `AbwesenheitenView.jsx:38` | `z.status` vient de `periodenStatus` — `aktiv`, `vorbei`, `kommend`, `unbekannt`. Pas de clé machine. |
| `DokumentAnsicht.jsx:997` | `d.zustand` ∈ `DOKUMENT_ZUSTAENDE` (`lib/dokument/objekt.js:96`) : « Entwurf », « zu ergänzen », « gesendet »… déjà allemand. |
| `DokumentAnsicht.jsx:223` | `DIM_FARBE` n'est qu'une table de COULEURS ; l'écran rend `dimensionen[k].satz` (`DIMENSION_SATZ`), une phrase allemande. |

De même, `FgVorschlaege.jsx:434` (`Bestätigt` / `Problem`) et
`MaterialVerfolgung.jsx:879` (`im Lager`, `vollständig angenommen`…) rendent
de l'allemand : vérifiés, non touchés.

Le chiffre « 32 endroits » du concept compte les endroits qui affichent un
statut ; la plupart passent déjà par une table de leur module. Les endroits
qui montrent vraiment la clé brute sont **deux** : `App.jsx:21556` et
`VerwaltungBereich.jsx:2020`. Les quatre tables concurrentes
(`antraege/timeline.js`, `chat/gesendetAnsicht.js`,
`dispoteam/komm/kommRubriken.js`, `components/MaSearch.jsx`) ne sont PAS
réécrites — aucun mot d'écran ne bouge chez elles —, mais le banc ③ exige que
la table unique connaisse chacune de leurs clés : un état neuf ne pourra plus
atteindre un écran sans son mot.

## Interrupteur

**Aucun.** Rien ne change de comportement : une pastille qui montrait
`in_pruefung` montre `In Prüfung`. Aucun droit, aucun calcul, aucune paie.
C'est le concept qui le veut (« fini in_pruefung ») ; si A en veut un, il se
pose sur `statusWort` en une ligne.

## Bancs joués

| banc | compte |
|---|---|
| `src/modules/gemeinsam/__tests__/t27-keine-rohschluessel-am-schirm.test.jsx` | 8/8 ✓ |
| lecteurs de `VerwaltungBereich` (119 fichiers, `grep -rl` dans `src/` + `scripts/`) | 119/119 fichiers, **1267/1267** ✓ |
| `docs/m3/t27-1112/FAUTE-T27-1-banc.test.jsx.txt` (hors branche) | 3/3 avec le patch · 1 rouge sans |

Aucun skip, aucun `.todo`, aucune assertion retirée, aucune borne montée,
aucun délai allongé. Aucun rouge préexistant rencontré.

## POINT D'ARRÊT (à jour 08:03Z — passation à M2)

**Branche** `m3/t27-1112` @ `235014057a`, poussée. 4 devant / 0 derrière la prod
(`origin/coord/train-ecrans-5` @ `ed6b4c7ad0`, fusionnée par merge).
`git merge-tree --write-tree` : propre.

**Fait (commits)**
1. `T27 : une table unique statut → mot allemand (gemeinsam/statusWort.js)…`
2. `T27 : le congé de la Verwaltung nomme l'état (UrlaubTab) ; banc de rendu…`
3. `T27 : banc gardien … + RAPPORT`
4. merge de la tête du train (express 33b `@ed6b4c7ad0`).
5. `T27 : POINT D'ARRET au format de la passation`
6. `T27 : inventaire des endroits examines … et repere docs/m3-t27-1112`

**En cours** : rien. Le lot est livré, rien n'est à moitié fait, l'arbre de
travail est propre (`git status --porcelain` vide).

**Bancs (codes nus)**
- `src/modules/gemeinsam/__tests__/t27-keine-rohschluessel-am-schirm.test.jsx` → **0** (8/8 verts)
- 119 lecteurs de `VerwaltungBereich` → **0** (1270/1270 verts), rejoués APRÈS le merge
- `docs/m3/t27-1112/FAUTE-T27-1-banc.test.jsx.txt` (hors branche, voyage avec la FAUTE) → **0** avec le patch, **1** sans

Commande exacte pour tout rejouer :
```
env -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION \
    -u VITE_SUPABASE_URL_STAGING -u VITE_SUPABASE_KEY_STAGING \
  npx vitest run $(grep -rl "VerwaltungBereich" --include=*.test.* src/ scripts/ | tr '\n' ' ') \
  src/modules/gemeinsam/__tests__/t27-keine-rohschluessel-am-schirm.test.jsx
```

**Messages bus en attente de réponse**
- `20261112T080115Z-M3_t27-M3_chef-perf-ot8p` — RENDU T27 (au chef)
- `20261112T080146Z-M3_t27-A-ytcm` — **FAUTE T27-1** chez A (App.jsx:21556) : ouverte, attend A
- `20261112T080152Z-M3_t27-A-tjtn` — PREUVE T27 chez A : ouverte
- `20261112T080200Z-M3_t27-M3_chef-perf-49gp` — copie de la FAUTE au chef

**Prochaine étape, si on la veut** (elle n'est PAS commencée, et elle demande
un accord parce qu'elle change des mots d'écran) : faire passer les quatre
tables concurrentes à `statusWort` —
`src/modules/antraege/timeline.js`, `src/modules/chat/gesendetAnsicht.js`,
`src/modules/dispoteam/komm/kommRubriken.js`, `src/components/MaSearch.jsx`.
Effet visible : « in Prüfung » → « In Prüfung » dans la recherche MA,
« offen » → « Eingereicht » dans les rubriques du Dispo-Team. C'est un choix
de mots, pas une faute.

**Fichiers pris** (aucun doublon trouvé sur les branches `a/*`, `m1/*`, `m2/*` ni
sur le bus) : `src/modules/gemeinsam/statusWort.js` (neuf),
`src/modules/gemeinsam/__tests__/t27-keine-rohschluessel-am-schirm.test.jsx` (neuf),
`src/modules/verwaltung/components/VerwaltungBereich.jsx` (2 lignes remplacées).
`src/modules/smart/**` appartient à M2 : non touché.
Pièces hors dépôt recopiées dans `docs/m3/t27-1112/` (patch, banc, inventaire) ;
`docs/m3-t27-1112/LISEZ-MOI.md` y renvoie.

**Reprendre par** : `git checkout m3/t27-1112` (@235014057a), lire ce
POINT D'ARRÊT, puis attendre le VERDICT de A sur la FAUTE T27-1 ; rien
d'autre n'est en suspens.
