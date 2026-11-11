# RAPPORT a/l-perf-1111 — A.l-perf : LENTEUR GLOBALE DU DÉMARRAGE (bundle, chunks, imports paresseux, requêtes, cache)

Branche `a/l-perf-1111`. **Train fusionné en premier geste** : `git merge origin/coord/train-ecrans-5`
→ commit de fusion **2b8611932f**, sans conflit (environ 1700 commits de retard rattrapés ;
jamais de rebase). Tout ce qui suit est mesuré SUR CETTE TÊTE, pas sur l'ancienne candidate.
Le train a avancé de 3 commits pendant le travail : refusionné à la fin (**71fed6e8f3**, sans
conflit). Les relevés datent d'avant ces 3 commits ; ils ne touchent aucun de mes fichiers.

Périmètre de ce tour (réduit par A.chef-lib, par économie) : mesure « avant » / « après », et
**seulement les gains qui se prouvent par la mesure**. Ordre tenu : ① rejouer la ligne Mitarbeiter,
② C1 (HUELLE_DAZU), ③ C2 (attribution par module), ④ C4 et C6 (localiser et router).

Local seulement : `vite build` + serveur statique sur 127.0.0.1, Supabase joué par le double
local (PGlite + migrations, monde de la boot-bank, **données inventées**), 0 requête vers
l'extérieur (l'outil compte et casse sur toute sortie « fremd »). L'app du staging et celle de
la prod n'ont pas été ouvertes.

---

## 1. La mesure

Outil : `scripts/l-perf/demarrage-mesure.mjs`, rejoué à l'identique avant et après chaque
correction. Modèle : médiane de 3 courses, RTT 150 ms, 1,5 Mo/s, 6 connexions, 390 = CPU ×4,
contexte froid, sans Service Worker.
Relevés complets (bruts, versés sur la branche) : `scripts/l-perf/mesures/`
— `avant-2b8611932f.{txt,json}` · `apres-c1.{txt,json}` · `apres-c1b.{txt,json}`
· `apres-c4.{txt,json}` · `apres-c1c.{txt,json}` (l'état de la branche).

### ① La ligne Mitarbeiter « avant » : REJOUÉE (elle manquait)
Le sélecteur « utilisable » ignorait `nav.mx-tabbar` ; corrigé mais jamais rejoué. Rejoué ici sur
la tête fusionnée : **masque 1147 ms, utilisable 4834 ms, 22 statiques, 2197 Ko gz de JS,
16 requêtes Supabase, 0 en double**. Les chiffres entre parenthèses de l'ancien rapport
(42 statiques, 45 requêtes, 5 doubles) étaient un artefact de l'outil : ils comptaient la
fenêtre de préchargement au repos. **Ils ne valent rien et sont retirés.**

### Avant / après, par profil (médiane de 3)

| cas | larg. | masque | login→utilisable | **utilisable** | statiques | **JS Ko gz** | req. SB | doubles SB |
|---|---|---|---|---|---|---|---|---|
| connexion | 1440 | 1148 → 1094 | – | repos 3671 → **3687** | 18 → 18 | 2126 → **2137** | 0 | 0 |
| connexion | 390 | 1157 → 1110 | – | repos 4078 → **3994** | 18 → 18 | 2126 → **2137** | 0 | 0 |
| mitarbeiter | 390 | 1147 → 1101 | 3454 → 3555 | 4834 → **4895** | 22 → 22 | 2197 → **2208** | 16 | 0 |
| einsatzleiter | 1440 | 1111 → 1075 | 2325 → 2030 | 4609 → **4482** | 27 → **24** | 2533 → **2144** | 31 → 27 | 1 → **0** |
| lohn | 1440 | 1136 → 1082 | 2630 → 2138 | 4930 → **4576** | 28 → **25** | 2567 → **2177** | 28 → 26 | 0 |

**Ce qui est reproductible, et ce qui ne l'est pas.** Les octets et les listes de requêtes sont
stables d'une course à l'autre : −389 Ko gz (Einsatzleitung) et −390 Ko gz (Lohn) de JS avant
« utilisable », 3 fichiers de moins, +11 Ko gz pour tous. Les TEMPS, eux, bougent de ±200 ms
d'une course de 3 à l'autre : sur mes quatre courses, `utilisable` vaut 4266 / 4324 / 4354 / 4482
pour l'Einsatzleitung (4609 avant) et 4098 / 4392 / 4486 / 4576 pour la Lohn (4930 avant).
Je donne donc la dernière course comme chiffre, et le gain en octets comme preuve.
**Pour le Mitarbeiter et l'écran de connexion, il n'y a AUCUN gain : ils paient +11 Ko gz**
(C1c, assumé et expliqué au §2) ; leurs temps restent dans le bruit.

---

## 2. Défauts trouvés et CORRIGÉS (chacun avec son banc rouge avant / vert après)

### C1 — `geteilt-spaet` (380 Ko gz) partait avant « utilisable » · CORRIGÉ
La coque d'App rend `ZentraleBand` (App.jsx:5683) et `DispoTeamLeiste` (App.jsx:5719) **hors de
tout `view===…`** : deux écrans paresseux montés **sans geste**. Leurs chunks importaient
statiquement `geteilt-spaet` (380 Ko gz, dont 11 % seulement exécuté) et `vendor` (20 Ko gz) :
une vague de plus à ~4,1 s, pour les profils de la Disposition et la Lohn.
**Corrigé hors d'App.jsx** : leur enveloppe statique entre dans la Hülle du démarrage —
`HUELLE_DAZU`, `scripts/lib/chunk-plan.mjs`. Aucune ligne d'App.jsx n'est touchée.
Mesuré : Einsatzleitung 2533 → 2133 Ko gz, 27 → 23 statiques (`apres-c1.txt`, `apres-c1b.txt`).

### C1b — le préchargement du Leitstand Kraftstoff entrait dans le démarrage · CORRIGÉ
`src/lib/kraftstoffVorladen.js` promet depuis le 28.10 « im Leerlauf **nach bedienbar** ». Ce
n'était pas tenu : App.jsx:4352 passe une **frist de 4 s** à `requestIdleCallback`, qui appelle
alors sans le moindre instant de repos. Relevé Lohn : le chunk partait à 4400 ms, l'écran n'était
utilisable qu'à 4486 ms. Corrigé **dans mes fichiers seuls** : `nachDemStart`
(`src/lib/imLeerlauf.js`, neuf) attend la fin du chargement du document puis un **vrai** repos,
sans jamais forcer. Sans repos, pas de préchargement : l'écran se charge à l'ouverture, comme
avant la H7 — un préchargement qui retarde le démarrage coûte plus qu'il ne rend.

### C1c — et le préchargé tirait quand même 400 Ko gz · CORRIGÉ
**La mesure a montré que C1b ne suffisait pas** : quand le vrai repos arrive AVANT « utilisable »
(2 courses sur 4), le chunk `KraftstoffLeitstand` (34 Ko gz) tirait encore `geteilt-spaet` +
`vendor`, qu'il importe statiquement. La règle de C1 vaut donc aussi pour ce que le démarrage
**précharge de lui-même** : `KraftstoffLeitstand` entre dans `HUELLE_DAZU`.
**Coût mesuré, assumé** : `geteilt` 1125 → 1136 Ko gz — **+11 Ko gz sur CHAQUE démarrage**,
Mitarbeiter et écran de connexion compris, qui n'en retirent rien. `geteilt-spaet` 379 → 368.
**Gain mesuré** : le chunk préchargé n'importe plus `geteilt-spaet` ; Lohn 2567 → 2177 Ko gz avant
« utilisable », 28 → 25 statiques, et c'est vrai à chaque course, plus seulement quand la course
est gagnée. ≈ 11 Ko gz contre ≈ 400 Ko gz.
**TRANCHÉ par A.chef-lib (11.11, 18:44Z), après lecture du RENDU partiel où je lui ai posé le
choix : ON GARDE C1c, pas de revert.** Le compromis n'est donc plus à rouvrir. Le découpage par
rôle (PR-ma-l-01) reste la façon d'avoir les deux : il est au point d'arrêt, pas en remplacement.

### C4 — `index.html` demandé DEUX fois au démarrage · LOCALISÉ, DANS MON FICHIER, CORRIGÉ
L'outil garde maintenant **l'URL demandée** à côté du fichier servi (sans quoi le relevé disait
« index.html » deux fois sans dire qui l'avait demandée). Réponse : `fetch("/index.html?frisch=…")`
de `src/lib/versionsWache.js`, lancé **en s'installant** depuis `src/main.jsx:172` (mon fichier),
à ~648 ms — pendant qu'App (436 Ko gz), geteilt (1126) et stil (299) occupent la ligne.
Corrigé : main.jsx installe la veille à travers `nachDemLaden`. Rien n'est retiré — seul l'instant
du **premier** contrôle change ; l'intervalle et le contrôle au retour de visibilité sont intacts.
**Correction de ma propre correction** : j'avais d'abord utilisé `nachDemStart`, qui ne force
rien — une page jamais au repos n'aurait alors plus eu de veille du tout. Deux règles distinctes
vivent donc dans `src/lib/imLeerlauf.js` : `nachDemStart` (jamais forcé) pour un **préchargement**,
`nachDemLaden` (après « load », puis `imLeerlauf` **avec** sa frist) pour une **veille**, qui est
une sécurité et ne doit jamais être perdue.
**Effet mesuré, dit honnêtement** : la requête quitte la première vague (648 ms → 711 / 1122 /
1248 ms selon la course), mais **son effet sur « utilisable » est dans le bruit**. Je ne revendique
aucun gain de temps pour C4 ; ce qui est prouvé, c'est le déplacement de la requête.

### C6 — doubles Supabase · PAS DE FAUTE À ROUTER : il n'y en a plus
Sur la tête fusionnée, **0 requête Supabase en double dans les 5 cas** (`statisch_doppelt` et
`supabase_doppelt` des relevés). Les doubles de l'ancien rapport (`chat:konv:*` ×3, ×2,
`rpc/dokumente_ketten_lesen` ×2, `plan:index` ×2) venaient de la course Mitarbeiter invalide
(§1 ①), qui comptait la fenêtre de repos. L'unique double restant « avant » (Einsatzleitung, 1)
a disparu. **Rien n'est routé : il n'y a rien à router.** Les doubles de STATIQUES qui restaient
sont `index.html` (C4, corrigé) et `favicon.png` ×2 — 8 Ko, après le masque, non localisé.

### P100-06 seconde moitié — `chunkFehler.js#chunkFehlerArt` · CORRIGÉ (reçue du bus)
Reçue de M2.v18 (`f07g`) et de A.l-horsligne (`pn73`). Hors ligne, un écran pas encore en cache
échoue comme un écran périmé, et l'app disait « Neue Version verfügbar » au lieu du réseau
manquant. Ajouté dans `src/lib/chunkFehler.js` (mon fichier) : règle **pure**
`chunkFehlerArt(fehler, { online })` → `"offline"` | `"veraltet"` | `"fehler"`.
Le banc de M2.v18 a été **pris tel quel, non modifié**. La part `FaulerBildschirm.jsx:114-126`
n'est pas à moi et est **déjà corrigée** sur la tête du train : rien à router.

### L'outil, par la même occasion
- `--karte` : build avec sourcemap, et les caractères **non exécutés** de chaque chunk rendus à
  leur **module source** (C2, §3). Les temps d'une course `--karte` ne se comparent pas à ceux
  d'une course normale : c'est une course d'attribution, pas une mesure avant/après.
- La borne du cache (`k4-asset-grenze`) comptait les `*.map`, que le navigateur ne demande
  jamais : 254 fichiers dont 121 que personne ne sert cassaient le build de la course `--karte`.
  Elles ne comptent plus. **La borne n'est pas montée** : elle reste `MAX_ASSETS = 140`, lue dans
  `public/sw.js`, et un fichier *servi* de plus casse toujours le build (banc ②, ③).

---

## 3. C2 — attribution par module (sourcemap) : FAIT, et routé

Couverture à « utilisable » : **39 % du JS chargé est exécuté** (4742 Ko bruts chargés sans
servir, profil Lohn) — `geteilt` 17 % de 3562 Ko, `App` 17 % de 1414 Ko, `vendor-start` 32 %,
`index` 57 %. (`geteilt-spaet`, 11 % exécuté, ne part plus du tout : C1/C1c.)
Relevé : `scripts/l-perf/mesures/karte-lohn-6b7a5655a9.{txt,json}`
(`--karte --profils lohn:1440 --laeufe 1`, code 0).

**Le code mort du démarrage, rendu à son module** (Ko bruts non exécutés / chargés) :
- dans `geteilt`, les **couches de données** des modules — kraftstoff/repository 80/82 ·
  verwaltung/repository 79/82 · material/repository 73/74 · lib/baustelleCascade 49/53 ·
  unterkunft/repository 46/47 · einsatzsteuerung/logic 46/53 · notifications/repository 44/46 ·
  material/logic 41/44 · fuhrpark/repository 40/41 · fahrgemeinschaft/repository 38/39 ·
  koordination/repository 37/37 · lib/dokument/ablage 36/38 · (suite dans le relevé) ;
- dans `App` : App.jsx lui-même 675/717, puis des **écrans importés statiquement** —
  maDesign2/plan/Plan 35/39 · ma-design/MaHeute 27/27 · lib/demoData 18/18 ·
  maDesign2/stunden/Stunden 17/18 · SchichtDetail 16/16 · NachweisPanel 15/15 ·
  NotificationCenter 11/11 · TutorialSpieler 11/11 · SeitenFuehrung 10/10 · OfflineLeiste 10/11.

**La cause est dans App.jsx, et App.jsx n'est pas à moi.** Le cas le plus net : un **semeur de
démo** y tire tout un repository — `App.jsx:437 import { seedeDemoDateien } from
"../modules/dateien/repository.js";`, idem :516 (unterkunft), :446 (verwaltung), :418
(kraftstoff), :427 (ln), :436 (chat), :388 (notifications). Pour kraftstoff + verwaltung +
material + unterkunft + notifications seuls : ~331 Ko bruts dans `geteilt`, dont ~322 jamais
exécutés au démarrage.
→ **RENDU « FAUTE perf L-PERF-C2 » envoyé à A.u-app2** sur le bus
(`20261111T180016Z-A_l-perf-A_u-app2-qofy`), avec les lignes, le texte exact, la correction
proposée (semeurs de démo à la demande, écrans en `faul()`), et la commande du relevé rejouable.
Rien à faire de mon côté quand ce sera corrigé : `chunk-plan.mjs` recalcule la Hülle depuis le
graphe, un module qui sort de la Hülle sort de `geteilt` tout seul au build suivant.
Je ne joins **aucun banc `.rouge`** : il n'y en a pas d'honnête pour un seuil d'octets sans monter
une borne, et je n'en monte pas. La preuve est le relevé, rejouable à l'identique.

---

## 4. Défauts trouvés et NON corrigés / routés

| n° | constat (mesuré) | chez qui |
|---|---|---|
| C3 | l'écran de connexion télécharge 2137 Ko gz (App + geteilt + stil préchargés pendant la saisie : voulu, AuthGate) ; masque à ~1,1 s alors qu'`index` + `vendor-start` sont arrivés à ~0,55 s — les ~0,5 s entre les deux ne sont pas expliquées | à moi, non fait (hors périmètre réduit) |
| C5 | connexion à 390 : `rail-bg.mp4` (1768 Ko) part pendant le démarrage | AuthGate : **pas mon fichier** → à router |
| — | `favicon.png` demandé deux fois (8 Ko, après le masque) ; appelant non localisé | non attribué |
| PR-off-l-02 | `geteilt` importe l'entrée `index-<empreinte>.js` : un écran de 3 Ko changé renomme 103/133 fichiers (7,4 Mo retéléchargés par téléphone à chaque train) | **mes fichiers** (vite.config.js, chunk-plan.mjs), non fait : refait le découpage, demande son propre avant/après et le banc `off-l-maj.mjs` de M2.p-off-l |
| PR-ma-l-01 | MA : 2208 Ko gz avant le Plan (budget 600) ; `MaSchlank.jsx:33` tire App.jsx entier | chunk-plan **à moi** (non fait) ; `MaSchlank.jsx` **pas à moi** |
| PR-ma-l-03 | `faulVorladen.js` : au repos, le MA télécharge 14 écrans Dispo/Büro (514 Ko gz) | `faulVorladen.js` **à moi** (non fait : demande une course `VITE_MA_SCHLANK=an`) ; `AuthGate.jsx:610` **pas à moi** |
| V-29 | `maStartVorladen.js` : Profil « Wird geladen … » ~1 s | **à moi**, non fait |
| PR-ma-l-07 | MA à chaud 3,1 s, TBT 678 ms | **non mesuré** par mon outil (il mesure à froid, sans SW) : ni confirmé ni contredit |
| PR-gf-l-02 | `FaulerBildschirm.jsx:158-171` : +300 ms fixes après l'arrivée du fichier | **pas mon fichier** → M1.c-components |
| PR-off-l-04 | `public/sw.js:88` : `/boot-wache.js` absent de `KERN` alors qu'index.html le charge d'office | **pas mon fichier** → A.chef-lib tranche (le SW n'a pas de propriétaire nommé dans AGENTS §4) |
| PR-verw-l-04 | Fuhrpark/Kraftstoff relisent `state:dokumente` (8 Mo) au démarrage | `src/modules/**` → **pas mes fichiers** |
| C7 | sans SW et en `no-store`, le préchargement au repos re-télécharge index/vendor-start/stil/geteilt : artefact du banc, pas de l'app | à neutraliser dans l'outil |

**Tranché sans Wilfrid** (PROTOCOLE §5) : `scripts/lib/chunk-plan.mjs` n'a **aucun propriétaire
nommé dans AGENTS-1111 §4** (le §4 couvre `src/lib/**`, pas `scripts/lib/**`). Son seul
consommateur hors bancs est `vite.config.js`, qui est mon fichier, et mon poste est, mot pour mot,
« bundle, **découpage en chunks**, imports paresseux… » (AGENTS §1). Je l'écris donc, et je l'écris
ici. Aucune FAUTE n'est envoyée : il n'y a personne à qui l'envoyer, et attendre bloquerait le poste.

---

## 5. Migrations
**Aucune.** Rien de ce tour ne touche la base. Aucun numéro demandé, aucun interrupteur
(rien ne réduit un droit, rien ne change un calcul de paie).

## 6. Bancs (liste + codes nus)

| banc | avant (worktree détaché @2b8611932f) | après (tête de la branche) |
|---|---|---|
| `src/__tests__/l-perf-1111/c1-huelle-ohne-geteilt-spaet.test.js` (neuf) | **1** — 4 rouges / 4 | **0** — 4 verts |
| `src/__tests__/l-perf-1111/c1b-kraftstoff-nach-bedienbar.test.js` (neuf) | **1** — 2 rouges / 3 | **0** — 3 verts |
| `src/__tests__/l-perf-1111/c4-nach-dem-start.test.js` (neuf) | **1** — 4 rouges / 4 | **0** — 4 verts |
| `src/__tests__/l-perf-1111/c2-asset-grenze-ohne-karten.test.js` (neuf) | **1** — 2 rouges / 3 | **0** — 3 verts |
| `src/__tests__/l-perf-1111/c2-nach-modul.test.js` (neuf, règle de comptage pure) | — | **0** — 3 verts |
| `p100-offline-neu-laden-verliert-app-nicht.rouge.test.js` (de `origin/a/parcours-100-1111` @c76cecc127, **pris tel quel, non modifié**) | **1** — 1 rouge / 3 | **0** — 3 verts |
| `src/__tests__/k4-chunk-plan.test.js` + `r35-chunk-gruppen.test.js` (existants) | — | **0** — 6 verts |
| `src/__tests__/r355-kraftstoff-vorladen.test.js` + `r355-app-vorladen-maske.test.js` (existants) | — | **0** |
| `npm run build` | — | **0** |
| `scripts/l-perf/demarrage-mesure.mjs` (les 5 cas, ×4 courses) | — | **0** |

Aucune borne de banc n'a été montée. Aucun banc n'a été modifié pour verdir.

**Série large : LANCÉE, PAS FINIE.** `npx vitest run` (toute la suite) sur la tête fusionnée, puis
**interrompue par moi** sur l'ordre de pause de A.chef-lib (« PAUSE, priorité zéro erreur en
prod », 18:07Z) : code **143** = SIGTERM, donc **pas un verdict**. Elle avait tourné ~40 min et
montré **43 fichiers rouges**, aucun dans `src/__tests__/l-perf-1111/` ni dans mes fichiers.
Sortie gardée : `scripts/l-perf/mesures/serie-large-interrompue-4237d48135.txt`.
**Cinq de ces rouges sont VÉRIFIÉS PRÉEXISTANTS** sur `origin/coord/train-ecrans-5` @ce9a01c266
(worktree détaché, mêmes fichiers, mêmes tests rouges, code 1) :
`audit-schirm-rendu.test.js` (2 rouges, « kraftstoff/KraftstoffAusgabeRueckgabe se peint sans
poison » et « aucun écran ne montre de poison… »), `lauf4/kontrollen.test.js`,
`lauf4/sceaux-morts-aucun-de-plus.test.js`, `modules/todo/__tests__/mod-todo-1111.test.jsx`,
`lib/__tests__/n339-die-tote-sitzung-log-weiter.test.js`.
Les 38 autres (surtout PGlite / RLS / droits) **ne sont pas vérifiés** : je ne les attribue à
personne. Ce qui EST établi : mes bancs et ceux de mes fichiers sont verts, joués seuls
(7 fichiers / 23 tests, code 0), et mes modifications ne touchent que le découpage du build
(temps de build) et l'instant de deux travaux optionnels.

## 7. Bus
Boîte `A.l-perf` **vidée** : 14 messages lus, tous acquittés avec leur routage ou leur état
(`x6a9`, `pn73`, `f07g`, `2ply`, `eu4c`, `0fvj`, `g4j0`, `hrah`, `itrn`, `8j7h`, `mu0i`, `w2lx`,
`ykuq`, `x0bl`). Le `x6a9` est acquitté « routée à M1.c-components » **et** avec le fait mesuré
que la part FaulerBildschirm est déjà corrigée sur la tête du train, donc qu'il n'y a rien à
router de plus ; sa part `chunkFehler.js` est faite.

## POINT D'ARRÊT
**EN PAUSE** sur l'ordre de A.chef-lib (18:07Z : « PAUSE, priorité zéro erreur en prod. Pousse ce
qui est fait (C1, C4), avec ton RAPPORT et un RENDU partiel […] Puis POINT D'ARRÊT "en pause,
reste C2, C6", et arrête-toi. Je te réveillerai. »). Tout est poussé, tête **4237d48135**.
**Précision à son ordre, de fait** : son message a attendu 32 min avant de m'arriver ; entre
temps **C2 et C6 étaient faits**. C2 est attribué par module et **routé à A.u-app2** (bus
`…-A_l-perf-A_u-app2-qofy`), C6 est **mesuré à zéro double dans les 5 cas, donc sans rien à
router**. Il ne reste donc pas « C2, C6 » : il reste la liste ci-dessous.
Les quatre pas de l'ordre initial sont faits (① ligne Mitarbeiter rejouée,
② C1 avec banc de structure et mesure, ③ C2 attribué et routé à A.u-app2, ④ C4 localisé —
dans mon fichier — et corrigé, C6 mesuré à zéro donc rien à router ; message `x6a9` acquitté et
sa part `chunkFehler.js` faite). RENDU partiel envoyé à A.chef-lib.

**Reprendre ici, dans cet ordre, au réveil** (tout est mesuré et chiffré au §4) :
0. **PREMIER GESTE, imposé par A.chef-lib (18:44Z) : refusionner le train**
   (`git merge origin/coord/train-ecrans-5`, jamais de rebase — 505 commits de retard au moment
   de la pause, `merge-tree` propre) **puis rejouer** : bancs ciblés, puis la série large jusqu'au
   bout (elle a été coupée à 143), et comparer les rouges au train — seuls 5 des 43 sont vérifiés
   préexistants.
1. **PR-off-l-02** (mes fichiers) — sortir d'`index` le partagé qu'importent les écrans, pour
   qu'aucun chunk n'importe l'entrée : un écran de 3 Ko changé ne doit plus renommer 103/133
   fichiers. Borne et banc donnés par M2.p-off-l : `scripts/profils-1111/off-l-maj.mjs --b-bauen`
   (code 1 aujourd'hui, borne ≤ 3 fichiers renommés). C'est le plus gros reste.
2. **PR-ma-l-01** (chunk-plan, à moi) — un découpage propre au MA : la Hülle du MA séparée de
   celle de la Dispo. Donnerait aussi les +11 Ko gz de C1c au MA, qui n'en retire rien aujourd'hui.
   Juge : `scripts/profils-1111/ma-l-seuils.mjs` (budget 600 Ko gz, 2208 aujourd'hui).
3. **PR-ma-l-03** (`faulVorladen.js`, à moi) — `FAUL_ZIELE` par rôle (le MA précharge 14 écrans
   Dispo/Büro, 514 Ko gz). L'appel avec le rôle doit venir d'`AuthGate.jsx:610`, qui n'est pas à
   moi : soit son propriétaire le passe, soit `faulVorladen` lit le rôle qu'on lui donne.
   Demande une course `VITE_MA_SCHLANK=an`, non jouée ici.
4. **V-29** (`maStartVorladen.js`, à moi) — le « Wird geladen … » ~1 s du Profil.
5. **C3** — les ~0,5 s entre l'arrivée d'`index` + `vendor-start` (~0,55 s) et le masque (~1,1 s),
   dans les 5 cas : cause non cherchée.
6. **C7** (outil) — neutraliser ou mesurer avec SW le préchargement au repos, qui re-télécharge
   index/vendor-start/stil/geteilt en `no-store`.
7. À router si quelqu'un les reprend : **C5** (`rail-bg.mp4`, 1768 Ko, AuthGate), le second
   `favicon.png`, **PR-off-l-04** (`public/sw.js`), **PR-verw-l-04** (`src/modules/**`).
