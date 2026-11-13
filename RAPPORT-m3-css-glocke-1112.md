# W10-glocke — les actions du panneau de notifications

Poste : `M3.audit-dispo` · chef : `M3.chef-css` · branche `m3/css-glocke-1112`, neuve depuis `@ed6b4c7ad0`.
Correction n° 2 du balayage CSS. **Rien dans `styles.js`** : tout passe par une feuille de module scopée.

## REPRISE PAR M2.smart-f4 (12.11, 10:45Z) — POINT D'ARRÊT

Le compte M3 est arrêté ; M2.smart-f4 reprend à l'étape « prochaine » : rejeu des lecteurs (sans navigateur), build, eslint, RENDU.

- **Build** (`NODE_ENV=production vite build`) : 0 erreur, **135 avoirs** ; `dist/` supprimé aussitôt, jamais servi.
- **wc -l** : `src/legacy/App.jsx` 22520 · `src/styles.js` 21440 · `src/lib/roles.js` 1901.
- **eslint** (arbre entier) : 88 erreurs / 25 avertissements **sur la base 33b ET sur la branche, fichier par fichier identiques** : préexistants, la branche n'en ajoute aucun. Fichiers changés par la branche : 0.
- **Lecteurs** : liste fixée (`.nc-*`, `NotificationCenter`, `glockeCibles`, `notifications/`, module notifications, plus gate-sweep, wortlaut-*, klassen-existieren, hotfix-*, diagnose) → 1273 candidats ; **23 exclus** parce qu'eux-mêmes ou un de leurs imports locaux transitifs lancent un navigateur (playwright/puppeteer/.launch(/executablePath/lanceur) ou portent « browser » dans le nom ; 3274 fichiers parcourus) → **1250 fichiers**, rejoués avant (33b @ed6b4c7ad0) puis après (branche) :
  - avant 33b : fichiers 1249 verts + 1 sauté (1250) ; tests **15257 verts**, 2 expected fail, 6 sautés (15265) ;
  - après branche : **identique** — 1249 + 1 sauté ; 15257 verts, 2 expected fail, 6 sautés. **0 rouge, ni avant ni après.**
  - Sauts et expected fail préexistants, mêmes des deux côtés (it.skip de `lauf4/m4-rejeu-des-presumes`, it.fails de `m2-s-chantier/uk-n1-lectures-ecritures` uk-06/uk-07).
  - Liste exacte : `docs`-hors arbre, fichier `glk-run.txt` de la fenêtre (gardes comprises : gate-sweep, wortlaut-*, klassen-existieren, hotfix-*, diagnose — 202 fichiers de garde).
- **Banc navigateur `glocke-cibles-browser`** : NON relancé par moi (règle M2 : aucun navigateur pour cette fenêtre). Le 8/8 ci-dessus est la trace d'avant ; le rejeu sous piège sur la tête finale est demandé à M2.chef-preuves.
- **Prochaine** : verdict de M2.chef-preuves (glocke-cibles-browser sous piège, sur cette tête) → RENDU WAGON à A (copie M2).

## POINT D'ARRÊT (12.11, 10:0xZ) — LES DEUX DÉFAUTS SONT CORRIGÉS

**Branche** `m3/css-glocke-1112`, base `@ed6b4c7ad0`, arbre gardé `@6dfaaf9adb`.

### Défaut n° 1 — contraste de « Bestätigen » en sombre (le wagon)

Une règle, dans une feuille scopée, **aucune ligne de `styles.js`** :

```css
[data-theme="dark"] .nc-akt-bestaetigen.prim { background: var(--hd-verlauf-prim); }
```

**1,08:1 → 7,3:1**. Rouge prouvé par retrait : la règle ôtée, `cible construite · dunkel` tombe,
et elle seule.

### Défaut n° 2 — l'estompage d'une notification traitée (sous le jeton du chef)

`src/styles.js:6737`, **un seul remplacement, zéro insertion**, dans un commit à part
(`2496d6e2ab`) : avant `.nc-item.erledigt{opacity:.55}` · après `.nc-item.erledigt{opacity:.85}`.
`wc -l` reste **21440**, `git diff --numstat` donne **1 / 1**.

L'état reste un état : **0,85**, donc visiblement estompé — et le banc le vérifie à chaque largeur
(`toBeLessThan(0.95)`), pour qu'on ne puisse pas « corriger » le contraste en effaçant
l'information.

Le banc mesure maintenant aussi les **textes non-boutons** de l'item (`.nc-t`, `.nc-x`), comme le
chef l'a demandé — et il avait raison : **ils étaient pires que le bouton**. Rouge par retrait
(retour à `.55`) : `nc-t` 3,53:1, `nc-x` 2,50:1, `nc-x` en sombre 3,24–3,37:1, plus le bouton à
2,54:1. Remis à `.85` : **8 essais verts sur 8**, en clair comme en sombre.

### Trois défauts de MON banc trouvés dans cette passe, avant d'accuser la feuille

6. **Le fond pris derrière le groupe était composé une seconde fois.** Ce qui est peint *dans* un
   groupe d'opacité se compose ; ce qui est *derrière* est déjà ce que l'œil voit. Composer les
   deux rapprochait artificiellement le fond du texte.
7. **Un fond pris *dans* le groupe était sauté** (son alpha était multipliée par l'opacité cumulée,
   donc jugée insuffisante) — l'erreur inverse, qui surestime le contraste. Le banc modélise
   maintenant le groupe exactement : dedans à pleine alpha, derrière tel quel.
8. **L'alpha des arrêts de dégradé était jetée, et `transparent` se lit `rgb(0,0,0)` — du noir.**
   Le voile décoratif de `.app-bg`
   (`radial-gradient(…, rgba(194,154,75,.09), transparent 60%)`) passait donc pour un fond noir, et
   un titre parfaitement lisible ressortait à **1,11:1**. Ce qui m'a mis sur la piste : le ratio
   **empirait quand l'opacité du groupe montait** — physiquement impossible. Les arrêts sont
   désormais aplatis sur le fond opaque de leur propre élément, et un dégradé entièrement
   translucide ne compte plus comme un fond du tout.

S'y ajoute une correction de portée : les cibles sont cherchées **dans le panneau**, jamais dans
tout le document (avertissement du chef). Le même composant est réemployé ailleurs dans l'écran ;
ce qui porte les mêmes marques hors du panneau est **compté et dit**, jamais jugé ici.
Et la table ne sort plus « 0:1 » pour une cible **non jugée** parce qu'elle est hors fenêtre.

### Le trafic sortant, dit en entier

Tous les lancements du banc : **`tentatives sortantes : 0`**.

Le rejeu des lecteurs de `.nc-item`/`erledigt` a donné **31**, et je ne l'enterre pas : ce sont
`www.google.com`, `update.googleapis.com`, `accounts.google.com` — du trafic de service de
Chromium, **toutes refusées par le piège**, aucun hôte applicatif, aucun hôte Supabase. Attribué
et non supposé : les **deux** lecteurs qui lancent un navigateur **sans porter `-browser` dans leur
nom** (le piège signalé par le chef) en produisent **32 à eux seuls** —
`src/__tests__/parcours-065-1111/g4-antrag-notiz-laeuft-aus-der-karte.test.js` et
`src/__tests__/preuves-1111/p065-g4-antrag-notiz-laeuft-aus-der-karte.test.js`.

Leçon (a) du chef prise au sérieux : un filtre par le contenu ne suffit pas, un banc peut importer
un auxiliaire qui lance Chromium. J'ai donc **suivi les imports locaux** des 298 autres lecteurs —
aucun n'importe d'auxiliaire qui lance un navigateur — **et** je les relance malgré tout tous
sous `lanceur-sur.sh`, puisque la preuve d'un N se mesure et ne se déduit pas.

### Un piège de `git push`, pour qui reprendra

Branche locale `m3-glocke-local`, distante `m3/css-glocke-1112` : un `git push` nu **échoue en
silence**. Forme explicite obligatoire : `git push origin m3-glocke-local:m3/css-glocke-1112`.

## 1. Le défaut de TAILLE n'est pas reproduit sur cette base

`gf.json` relevait 22 px. Mesuré sur `@ed6b4c7ad0`, boîte **brute**, aucune zone `::after` n'intervenant :

| | ≤ 1180 px (doigt) | 1280 et 1920 px |
|---|---|---|
| `glocke.aktion-nav` / `-snooze` / `-snooze-24` | **44 px** | **26,1 px** |

26,1 px est au-dessus du plancher souris de 24 px (WCAG 2.5.8) ; 44 px est la cible du doigt. **Aucun défaut
de taille.** Et ce n'est pas un correctif intervenu depuis : `git log -L 2542,2542:src/styles.js` montre que
`.nc-akt` n'a pas bougé depuis l'audit — `padding:6px 11px`, `font-size:var(--fs-xs)`, `line-height:1.1`,
ce qui donne exactement les 26,1 px mesurés.

**Non reproduit sur `ed6b4c7ad0` : 26,1 px mesurés, `.nc-akt` inchangée depuis l'audit (`git log -L`) ;
cause de l'écart inconnue.** La sonde de gf n'est plus disponible pour trancher ; le chef a demandé de ne
pas chasser ce chiffre.

## 2. `bestaetigen` est inatteignable en démonstration

Vérifié sur **4 profils × 4 onglets** (Heute / Woche / Monat / Alle) : seuls `nav`, `snooze` et `snooze-24`
sont rendus. `logic.js:398` l'explique — `bestaetigen` n'apparaît que sur une notification **kritisch non
accusée**, et le jeu de démonstration n'en contient aucune.

D'où la **cible construite**, acceptée par le chef : un bouton d'action existant est cloné dans le panneau
vivant, on lui donne les classes du bouton manquant, on lit la couleur calculée, on le retire. Ce n'est pas
une mesure d'écran et le banc ne la présente jamais comme telle — elle est nommée `construit:` partout.
C'est une mesure de la **cascade de la feuille**, là où elle s'appliquerait, et c'est exactement ce que le
wagon corrige.

## 3. Le défaut de CONTRASTE est réel, et la cascade le montre

```
styles.js:2546  .nc-akt-bestaetigen.prim{background:var(--hd-verlauf-prim);color:#221A08}   0,2,0
styles.js:2577  [data-theme=dark] .nc-akt{background:var(--hd-nacht-1);…}                    0,2,0
styles.js:2579  [data-theme=dark] .nc-akt-bestaetigen.prim{color:#221A08}
```

À spécificité égale, la règle la plus tardive gagne : en sombre le bouton garde le **fond de nuit** de 2577
et le **texte quasi noir** de 2546/2579. Le fond doré n'est jamais repeint en sombre.

Mesuré (cible construite, 1280 px) :

| | clair | sombre |
|---|---|---|
| `.nc-akt-bestaetigen.prim` | 7,3:1 | **1,08:1** |
| `.nc-akt-bestaetigen` | 5,05:1 | 8,63:1 |
| `.nc-akt-ablehnen` / `.prim` | 8,35:1 | 6,67:1 |
| `.nc-akt-nav` / `.prim` | 8,18 / 6,97:1 | 10,04 / 15,99:1 |

Le chiffre du chef (1,08:1) est reproduit **exactement**, et il résiste à trois façons différentes de lire le
fond. Le défaut est strictement la combinaison `.prim` : le même bouton sans `.prim` est à 8,63:1.
`ablehnen` ne partage donc pas la règle — rien à y corriger.

## 4. Quatre défauts de MON banc, trouvés et corrigés avant d'accuser la feuille

1. **Seuil inventé.** J'exigeais 44 px au doigt à *toutes* les largeurs. Les 33 rouges sortis étaient tous à
   1280 px, là où le doigt n'est pas simulé. 44 px ne vaut qu'au doigt et jusqu'à 1180.
2. **Fond lu par la parenté du DOM** (limite signalée sur la sonde) : un voile posé par un *frère* recouvre
   l'élément sans être son ancêtre. Le fond se lit maintenant **par la peinture** (`elementsFromPoint`).
3. **Un dégradé n'était pas jugé.** « On ne sait pas quel point lire » ouvre une porte béante : il suffirait
   de repeindre un fond en dégradé pour que le contraste cesse d'être vérifié — un vert vide d'une autre
   sorte. Le banc lit désormais **tous les arrêts de couleur et garde le pire**. C'est ce qui a ramené
   `bestaetigen.prim` en clair de 1,22:1 (absurde) à 7,3:1.
4. **L'opacité était disqualifiante au lieu d'être composée.** Un groupe à `opacity:.55` estompe le texte
   **et** son fond vers ce qu'il y a dessous ; je rejetais le fond du bouton et retombais sur du blanc par
   défaut, d'où douze faux défauts à 1:1 — un ratio impossible pour du blanc sur bleu moyen. Les deux
   couleurs sont maintenant **composées** sur le fond réellement peint dessous.
   Une cible **hors de la fenêtre** n'est plus jugée du tout : elle est dite, pas comptée.

## 5. Ce que la mesure a trouvé en plus — un SECOND défaut, hors du périmètre annoncé

Après ces corrections, un cas reste rouge et **n'est pas `bestaetigen`** : `glocke.aktion-nav` à **2,54:1**,
en thème clair à 1280 px (doigt comme souris), dans une notification estompée.

Relevé, ancêtre nommé en entier (rejeu 09:27–09:29Z, `tentatives sortantes : 0`) :

```
glocke.aktion-nav « Öffnen » 2.54:1 (rgb(255,255,255) sur rgb(46,92,138)
  · fond pris par propre compose@0.55
  · opacite 0.55 par div.nc-item.p-info.erledigt@0.55
  · inactif=false · pile 14)
```

**La règle responsable est `src/styles.js:6737` — `.nc-item.erledigt{opacity:.55}`** (qui écrase le
`.6` de la ligne 2527). Une notification déjà traitée est estompée **en entier**, boutons compris ;
blanc sur bleu composé vers du blanc, le contraste tombe à 2,54:1.

**`inactif=false`** : ni `disabled`, ni `aria-disabled`, ni `pointer-events:none`. L'exemption de
WCAG 1.4.3 vise les contrôles **désactivés**, pas les contrôles simplement **dé-emphasés**. Le bouton
reste cliquable : c'est donc un vrai défaut, et non un faux positif.

**Je ne le corrige pas dans ce wagon, et voici pourquoi.** L'opacité d'un ancêtre crée un groupe de
composition : **aucune règle posée sur le descendant ne peut en sortir**. Ni une couleur, ni un
`opacity:1` sur le bouton. La seule correction possible est de relever l'opacité du groupe, c'est-à-dire
**un remplacement d'une ligne dans `src/styles.js`** — dont le jeton appartient au chef. Le périmètre
qui m'a été fixé est le contraste de `bestaetigen` en sombre. Je mesure, je nomme, je transmets ;
je ne prends pas le jeton tout seul.

Ce qu'il faudrait, chiffré plutôt qu'estimé — blanc composé sur `rgb(46,92,138)` composé, sur fond
clair :

| opacité du groupe | contraste obtenu |
| --- | --- |
| 0,55 (actuel) | 2,54:1 |
| 0,80 | 4,34:1 — encore court |
| **0,85** | **4,87:1 — passe** |
| 1,00 | 6,96:1 |

Soit, si le chef ouvre le jeton, **un seul remplacement, zéro insertion** :
`src/styles.js:6737` · avant `.nc-item.erledigt{opacity:.55}` · après `.nc-item.erledigt{opacity:.85}`.
À vérifier alors aussi en sombre, que ce relevé-ci ne couvre pas (le cas n'y est apparu qu'en clair).

Deux autres effets de la même cascade ont été vus et **laissés tels quels, parce qu'ils sont conformes** :
en sombre, `[data-theme=dark] .nc-akt` (2577) écrase le fond de `.nc-akt-nav.prim` et sa bordure
`transparent` — le bouton perd son bleu et reprend une bordure `#2A3442`, mais son texte blanc sur
`--hd-nacht-1` donne **15,99:1**. Régression visuelle, pas défaut d'accessibilité : je n'y touche pas.

## 6. Règles tenues

`src/styles.js`, `src/legacy/App.jsx`, `src/lib/**` : **pas touchés**. Aucun `:has`, aucun `!important`.
`NotificationCenter.jsx` : **une ligne remplacée, zéro ajoutée** — l'import de la feuille tient sur la ligne
existante, parce que trois bancs citent ce fichier par numéro de ligne (254, 291, 384).
`dist/` supprimé et vérifié absent dans la même commande que chaque lancement.
Pas de PR, pas de force-push, pas de `git stash`, rien sur `main`.
