# W9-CONTRASTE — les familles « contraste » les plus répandues des 5 audits

**Poste** M3.audit-buero · **lot** `css-contraste` · **branche** `m3/css-contraste-1112`,
neuve depuis `ed6b4c7ad0`, avec `m3/css-postfach-sombre-1112` @`fee73911f7` **fondue**
(merge, jamais rebase) — elle contient déjà la tête hotfix @`bb1434959b`.
**12.11.2026.**

---

## POINT D'ARRÊT — W9 POUR LE 37 (13.11, ~03:10Z) — branche m3/css-contraste-37-1112, depuis le 36 figé ee18deeb2c

- W9 + ① reverté du 36 (f2a5cf3507) pour le rouge navigateur ziele-44-browser (M2.preuves-36, bissection 2d8a6af1cd vert →
  f9de32a9a8 rouge) : « AUS · dispo · lage · 820 px : la cible reste sous 44 px » → expected 0 to be greater than 0.
- CAUSE (lecture) : ① src/styles/refonte/telefonZiel.js. TABLET_GESTE_CSS donne min-height:var(--tap) à tout bouton de .main
  sous (pointer:coarse), et tabletZiel reprenait 2 règles de l'assistant : le lien « Tagesplan öffnen » de la Lage
  (button.sx-link, 32 px) passait à 44 px SANS l'interrupteur smart.ziele_44, qui possède ces cibles (zieleStil.js).
- CORRECTION : ZIELE_44_EIGEN (les 5 cibles de zieleStil.js) exclues par :not(:where(…)) (poids nul) de TABLET_GESTE_CSS et
  filtrées de tabletZiel. zieleStil.js et le banc ziele-44 non touchés. Banc node w9-ziele44-aus.test.js : ROUGE 2/5 → VERT 5/5.
- Branche : revert du revert f2a5cf3507 (styles.js à part), puis les 13 remplacements styles.js un commit chacun
  (21440 lignes), puis la correction. Auteur M3, 0 signature.
- Bancs node du wagon : 252/252 (contraste-modules 6/6 : w9-zone est dans le 36).
- Ensemble exigé par M2 (…9et8), lanceur-piège @fe84f2af50, tentatives sortantes 0 : balayage-62, étape 4 (x31b, hotfix-*,
  diagnose, wortlaut-*, v10.loi*, lib/__tests__, rechte*, design*, banc-ohne-prod), 13 c15, tests changés, lecteurs = 1099 fichiers :
  13640/13644. Rouges : audit-knopf-ohne-grund, wortlaut-532 ⑪, lauf4/sceaux-morts ② — ROUGES aussi sur ee18deeb2c ET a5949920d9
  (rejoués) ; lauf4/liens ⑦ — NEUF (citations de ligne de GlobalSearch/LeitstandBericht), réglé : LIENS-LAUF-4.json refait par son
  instrument, ses 10 lecteurs 140/140.
- Bancs NAVIGATEUR (M2.preuves) : smart-ziele44/ziele-44-browser.test.js (attendu 5/5) ; css-contraste-1112/banc-contraste.nav.test.js.

## POINT D'ARRÊT FINAL — M3.css-finir (12.11, ~21:20Z) — RENDU W9 + ① pour le 36

- Refusion (merge) de la tête du 35 @4a331d3bb6. styles.js : 13 remplacements rejoués un commit chacun (ae8b390811..2cbf8d5fcb), état identique, 21440 lignes.
- Familles 7/8 : verdict M2 (a). dunkel.js inchangé ; le banc attend var(--flaeche) en sombre ; contrôle 4,5:1 entier ; mutation → rouge.
- Bancs node : contraste + 403-405 + klassen-existieren + p2.phasec-premium + v10.loi : 119/121 ; les 2 rouges = contraste-modules familles 5/6,
  fichiers de la zone LN (FAUTE css-finir-1, posée par M3.ln-ordre). Avec ce patch appliqué localement : contraste-modules 6/6.
- Voisins (606 bancs, avant le verdict (a)) : 8065/8070 ; les 5 rouges = 7/8 (réglés), 5/6 (zone LN), lauf4/un-trou ④ (réglé par le 35 @4a331d3bb6).
- Famille 3 « offen » re-mesurée : 5,85:1 clair, 8,37:1 sombre — faux positif.
- Prochaine étape : aucune côté wagon ; le train doit prendre AUSSI le patch LN de ln-ordre.

## POINT D'ARRÊT — M3.css-finir (12.11, soir, pour le train 36)

1. **Le 35 a sorti W9.** Le revert `8a49358832` de ① css-403-405 (train 35, 21:07) retirait aussi tout W9 (① le contenait).
   Branche refusionnée (ff) sur la tête figée du 35 `a/train35-1112` @3980e182c8 (contient c502a3e5b3), puis **revert du revert**
   (@d899b1a0ed), SANS `BaustellenPostfach.jsx` ni `RechnungAbgleich.jsx` (zone LN → FAUTE css-finir-1, …1jdf, patch collé) et
   sans `WORTLAUT-ABDECKUNG.md` (fichier d'instrument, tête du 35 gardée ; v10.loi + wortlaut-270 : 22/22 verts).
   styles.js : 21440 lignes tenues (13 remplacements remis en un seul commit de revert).
2. **Rouge** (contraste-feuille + contraste-modules + 403-405 + klassen-existieren + p2.phasec-premium) : **4 / 113**.
   - familles 7 et 8 : fond sombre `.lnp`/`.lnwb` = `var(--flaeche)` posé par le hotfix sombre de M2 (`src/styles/dunkel.js:69`, `:76`),
     le banc attend `var(--grund)`. Calcul sur les jetons : sombre --tinte/--flaeche 13,21:1, --tx-muted 6,34:1 (les deux fonds passent).
     **Question à M2 (…syb4), rien corrigé avant sa réponse.**
   - familles 5 et 6 : les deux fichiers de la zone LN (FAUTE).
3. **Famille 3 (« offen ») RE-MESURÉE au repos** : `.rf-komm-wa .wax-tagst.st-offen` (refonte/kommunikation.js:176), opacité 1,
   fond opaque peint sur la pastille : clair #6F5926/#F8EFD8 **5,85:1**, sombre #D4BC85/#2E2213 **8,37:1**. Faux positif, non corrigé.
4. **En cours** : voisins (606 bancs lecteurs de styles.js/refonte/composants touchés, filtrés) :
   `vitest run $(cat voisins-propres.txt)` sous env -u complet.
5. **Prochaine étape** : réponse M2 → correction (a ou b) → banc vert → RENDU WAGON (36).
6. **Bancs navigateur à jouer au 36** (fenêtre de preuves) : `src/__tests__/css-contraste-1112/banc-contraste.mjs`, familles 1-15, clair et sombre.

---

## POINT D'ARRÊT — REPRISE PAR M2.smart-f3 (12.11.2026, 10:40Z)

M3.audit-buero est arrêtée (fin d'usage du compte M3). M2.smart-f3 reprend ce lot sur ordre de M2.
Commits en `M3` (règle de la reprise). Le JETON `src/styles.js` est prêté par M2 à M2.smart-f3 :
remplacements seulement, 21440 lignes tenues, un commit par remplacement.

1. **Prod 41e9dfc9f7 fusionnée** (merge, 0 derrière). Le hotfix postfach @bb1434959b est dans la
   branche et PAS en prod : il part avec ce wagon.
2. **styles.js** : à 10:20Z je l'avais sorti de la branche vers un PATCH (commit a1c37118a3), avant
   l'ordre du jeton. Les 7 remplacements sont REPOSÉS, un commit chacun (l.2804, 7298, 8480, 8493,
   11634, 11677, 11756). Le PATCH est retiré. Le cliquet DESIGN-PREMIUM est à 1 595.
3. **Famille 11 ajoutée et corrigée** (tri 403/405 de M2.reste-non-fait, A.5) : `.ef-info`,
   `styles.js:10155`, `C.slate` figé → `var(--tx-muted)` (3,05:1 relevé en sombre).
4. **Banc STATIQUE sans navigateur** (neuf) : `contraste-modules.test.js` (familles 5, 6) et
   `contraste-feuille.test.js` (familles 2, 4, 7, 8, 9, 10, 11). Seuil 4,5:1, clair ET sombre, couples
   résolus depuis les jetons de la feuille. **Rouge 13/13 sur la prod 41e9dfc9f7, vert 13/13 ici.**
   Il ne remplace pas la mesure peinte : il juge les couples déclarés.
5. **Familles 12 à 15** (tri 403/405, A.1, A.2, A.3) : ajoutées au banc navigateur `banc-contraste.mjs`,
   **non corrigées**. Leurs porteurs sont dans `src/styles/**` (modulPremium, zentraleV2, refonte/szene,
   lnModul) : ils passeront en PATCH, après la RE-MESURE. A.4 = famille 4 (faite).
6. **Mesure navigateur** : DEMANDE à M2.chef-preuves (…84ky, 10:30Z) — 15 familles après, et 11-15 avant,
   sous le lanceur-piège, avec `scripts/m3-css` de m3/css-balayage-1111 @71fc3d0079. Aucun navigateur
   lancé par M2.smart-f3.
7. **PATCH 403/405 B posé sous le jeton** (M2.reste-non-fait, …sb93) : `.wm-tag-knopf` (styles.js:14977)
   et `.wm-tag-knopf.we` (:14980), blancs figés en sombre sur /plan → jetons de thème. Son banc
   `m2-css-403-405/b-wm-tag-knopf-dunkel` : 2 rouges / 4 → 4/4.
8. **Voisins (10:47Z)**, grep transitif = 0, navigateur et builds exclus, aucun dist :
   - lecteurs des composants touchés (328 fichiers ; 14 exclus) : prod 5020 verts / 1 rouge → branche
     5036 / 2. Le rouge neuf (`p2.phasec-premium`, plafond « couleurs en dur » 1597 tenu aussi par ce
     banc) est réglé : le plafond descend à 1595. Le rouge restant, `lauf4/sceaux-morts` ②, existe
     sur la prod à l'identique (pas à ce lot, fichiers interdits).
   - lecteurs de styles.js (229 fichiers ; 58 exclus) : 1re passe 2727/0 → 2726/1 (`v10.loi` ③c :
     WORTLAUT-ABDECKUNG à régénérer, à cause de la citation de la clause 270 dans le hotfix postfach) ;
     réglé par la commande unique du banc. 2e passe, après le PATCH .wm-tag-knopf : 3455/0 → 3472/0.
9. **Mesure navigateur reçue** (M2.chef-preuves, …0dob, 11:04Z, N = 0 aux deux passes) :
   - APRÈS @eeed9b77c6 : verts f1-f7, f9, f10, f11, f15 ; f8 non rencontrée ; ROUGES f12 (1,63:1), f13 (1,53:1), f14 (2,99:1).
   - AVANT sur la prod : f11 3,05 ; f12 1,63 ; f13 1,53 ; f14 2,99 ; f15 2,71:1.
10. **Famille 13 corrigée** : `src/styles/refonte/ln.js:294`. La pastille de l'onglet LN actif lisait `var(--rf-nacht)`,
    qui n'est pas définie dans la portée LN ; elle passe à `var(--akzent-tinte)` (7,3:1 en clair, 9,29:1 en sombre).
11. **Famille 14 corrigée** : `styles.js:2888`, `.ln-card-tag`, `C.slate` figé → `var(--tx-muted)`.
12. **Famille 12 = FAUX POSITIF**, établi par le calcul. Rien n'est corrigé dans la feuille ; la sonde, elle, est corrigée :
    - à 768 et 1280 px, le fond de la tuile active est `var(--navy)`, un DÉGRADÉ (#101722 → #233350). La sonde ne lisait
      que background-color (transparent) et remontait au papier. #B9C2D0 sur ce dégradé : 7,04 à 10,01:1 ;
    - sous 640 px, le sous-titre est caché visuellement (`ln.js:296`, clip-path inset(50%)).
    `banc-contraste.mjs` ne compte plus le texte caché et lit les couleurs d'arrêt d'un dégradé (pire ratio retenu).
13. **Posés aussi sous le jeton** (PATCH reçus) :
    - W12-var (M2.fautes-app, auteur M3 @10b17f0020) : styles.js l.4883, 13619, 18249, 18280, 18295 ; plus
      `src/modules/smart/verbunden.css.txt` et `src/styles/maPremium.js:126` (4 variables jamais définies). Banc
      `variables-definies.test.js` : 5 rouges → 5 verts.
    - barre de recherche (M2.t-urgent ①) : styles.js l.538 et 541, `min-height:44px`. Banc `cible-recherche.test.js` : 2 → 2 verts.
    - t-urgent ② (✓/— du Postfach) : déjà corrigé ici (lot postfach-sombre), mesuré vert (f15).
14. **Voisins** (240 fichiers ; 59 exclus pour navigateur ou build) : 3608/0 sur la prod → 3629/0 ici ; 3629/0 encore après la
    fusion de la prod @ed7fbec01e (13:00Z, 0 derrière, PROPRE).
15. **RENDU WAGON 35 envoyé** (12:56Z) à A.chef-train (…n2sw), copie M2 (…h1h3), tête @c04216b0be. La 2e passe navigateur de
    chef-preuves (…q1hr) n'est pas encore rendue ; elle est annoncée comme telle dans le RENDU.
16. **Hors de ce wagon** : `team.kopf.zahl` à 2,04:1 en sombre (/showroom ; porteur `dispoteam/komm/kommRahmen.css:209`) ;
    `.wm-tage-leiste` au fond figé (styles.js:14977).
17. **Jeton styles.js** : W9 est fini. Sur ordre de M2, je garde le jeton pour les PATCH styles.js de reste-non-fait, puis je le
    rends à A.chef-uniques.

---

## POINT D'ARRÊT (lot terminé, banc vert)

1. **Banc VERT sur les 8 familles.** 4 largeurs × 2 thèmes par famille.
2. **Trois familles corrigées dans la feuille** (`styles.js`, remplacements
   seulement, 21440 lignes inchangées, un commit par famille avec fichier:ligne) :
   2, 4, 7 — cinq remplacements en tout.
3. **Deux familles corrigées en composant** : 5 (trois porteurs) et 6 (trois
   porteurs). `App.jsx`, `src/lib/roles.js`, `src/lib/tutorial/**` : non touchés.
4. **Une famille écartée** : la 3 est un **faux positif** de l'audit, mesuré tel.
5. **Une famille ajoutée** hors liste : la 8 (`.lnwb`), trouvée par ressemblance
   avec la 7 — corrigée, **mais non mesurée**, et dit comme tel.
6. **Une erreur de ma part, corrigée** : voir « Ce que j'ai annoncé à tort ».

---

## Ce que j'ai annoncé à tort, et ce qui reste vrai

J'ai écrit à chef-css que **les familles 3 et 7** étaient des faux positifs de
l'audit, et j'en avais tiré une conclusion large : « la sonde d'audit résout mal
le fond, une partie des 444 cas de contraste est à re-mesurer ».

**Pour la famille 7, c'était faux, et la faute était chez moi.** Mon banc
cherchait l'onglet « Postfach » parmi *tous* les boutons du document et attrapait
une entrée du **menu latéral** dont le libellé contient ce mot. Il ne changeait
donc jamais d'onglet, et mesurait l'onglet par défaut. Recherche restreinte au
contenu : la famille 7 sort à **1,1:1**, exactement le chiffre de l'audit. Les
familles 4 et 6, que j'avais classées « cible non atteinte », étaient le même
défaut de navigation.

**Ce qui reste vrai, et seulement cela** : la famille 3 est bien un faux positif.
24 nœuds vus, aucun onglet à changer, mesure **5,56:1** en clair et **6,74:1** en
sombre là où l'audit annonce 2,76 et 3,7. Le couple de couleurs cité est le bon ;
c'est le ratio qui ne suit pas.

**La cause probable, trouvée par chef-css dans la sonde** (`scripts/m3-css/messen.js`,
l. 182-209) : le ratio est calculé avec l'**opacité cumulée des ancêtres**, tandis
que le relevé imprime la couleur brute. Un élément mesuré **pendant un fondu
d'entrée** sort donc trop bas, avec un couple de couleurs qui a l'air juste. Mon
banc mesure au repos, ce qui explique l'écart. C'est une cause probable, établie
sur ce seul cas : je ne la généralise pas.

**Et une explication qu'il faut écarter**, parce que je l'ai avancée et qu'elle
est fausse : « le fond est lu en remontant les parents du DOM au lieu de la pile
peinte ». Elle avait été construite pour expliquer la famille 7 — or la famille 7
n'était pas un faux positif, c'était ma navigation. **Aucun cas réel ne la
soutient**, et chef-css l'a retirée. Je note ici, pour être exact, que je lui
avais annoncé avoir déjà inscrit cette explication dans ce RAPPORT : c'était faux,
elle n'y était jamais entrée.

**Ce qui tombe** : la conclusion générale. Elle venait de la famille 7, donc de
mon erreur, pas de l'audit.

---

## Les huit familles, mesurées

| n | famille | nœuds | avant | après | verdict |
|---|---|---|---|---|---|
| 1 | marque LN/RE | 48 | 2,50 / 2,71:1 | au-dessus du seuil | corrigée (lot `postfach-sombre`, fondu ici) |
| 2 | date d'un élément kf | 56 | **2,64:1** | au-dessus du seuil | `styles.js:2804`, 1 remplacement |
| 3 | pastille « offen » | 24 | 5,56 / 6,74:1 | inchangée | **faux positif** — noté, pas corrigé |
| 4 | tiret « vide » de présence | 232 | **2,64:1** | au-dessus du seuil | `styles.js:8480` et `8493`, 2 remplacements |
| 5 | chiffre de tuile | 56 | **2,36** puis **2,29:1** | au-dessus du seuil | 3 composants |
| 6 | pastille d'icône de modale | 8 | **2,36:1** sur le « ? » | au-dessus du seuil | 3 composants ; les émojis étaient des faux positifs |
| 7 | chiffres du postfach LN | 88 | **1,1:1** | au-dessus du seuil | `styles.js:11677`, 1 remplacement |
| 8 | préparation LNW | **0** | — | — | corrigée **sans mesure** — voir plus bas |

### Famille 5 — un quatrième porteur que ce lot ne touche pas

Les trois porteurs corrigés sont `KpiKachel.jsx`, `RechnungAbgleich.jsx` et
`LeitstandBericht.jsx` : tous posaient la teinte du chiffre **en ligne** depuis la
palette claire. La feuille de la refonte dit pourtant déjà
`.kpi .kv{color:var(--tinte)}` — c'est le style en ligne qui l'empêchait de
s'appliquer. La teinte n'est pas perdue : elle reste sur la barre `.ka`, à côté.

Le **quatrième** est `App.jsx:920`, **hors de portée de ce lot**. Il passe par
`kvFarbe()`, qui construit un `light-dark(…)` — donc en principe correct. Si
l'audit l'a tout de même relevé, c'est que `light-dark()` ne bascule pas dans
cette application, et cela vaut un lot à soi : une variable qui ne bascule pas
touche bien plus que des tuiles.

### Famille 6 — un défaut réel dans un tas de faux positifs

Les 8 nœuds rencontrés portent tous un **émoji**. Un émoji est un glyphe en
couleur : `color` ne l'atteint pas, et mesurer son « contraste de texte » n'a pas
de sens. Le banc les écarte en le disant.

Mais le cas réel existe : `Bestaetigen.jsx` rend un **« ? » littéral**, blanc sur
l'or `#C9A44C` — **2,36:1**, vérifié à la main (la seule des valeurs héritées que
mon propre calcul confirme au centième). Corrigé aux trois endroits : chaque aplat
prend l'encre que la maison lui destine, `--st-voll-tx` pour un statut plein
(documenté 6,88:1 en clair, 7,83:1 en sombre), `--akzent-tinte` pour l'or (7,26:1).

### Famille 8 — corrigée sans avoir pu être mesurée

`.lnwb` (`styles.js:11634`) portait la déclaration **identique au caractère près**
à `.lnp` : `background:${C.paper}` et `border:${C.line}`, figés en clair, sans
variante sombre. Je l'ai corrigée au même titre, et **je n'ai pas pu la mesurer** :
l'onglet s'ouvre, mais les données de démonstration n'affichent aucun nœud `.lnwb`.

Ce n'est pas un pari pour autant, et c'est vérifiable : **`--grund` vaut
`${C.paper}` et `--linie` vaut `${C.line}` en thème clair**. Le rendu clair est
donc inchangé **par construction**, et seul le sombre peut changer — en mieux.
Le banc nomme cette famille « non rencontrée » plutôt que d'exiger un rouge
qu'aucun correctif ne pourrait lever.

### Cinq lecteurs qui lancent un navigateur

Sur les **377** fichiers de lecture qui citent les composants touchés, **cinq**
appellent `chromium.launch` avec `executablePath` :
`p053-doppeltipp-frage-durchschlag`, `p030-5-lupe-doppeltipp-telefon`,
`p053-3-doppeltipp-frage-durchschlag`, `pr-tl-c-01-ist-feld-veraltet`,
`pr-tl-c-02-03-praesenz-zeit`. Les jouer dans une liste « sans navigateur » aurait
ouvert un navigateur **hors** `lanceur-sur.sh` — l'infraction exacte que la règle
durcie interdit. Ils sont exclus ; les **372** autres sont joués. Les deux listes
sont écrites dans des fichiers, pas seulement affichées : vitest avale la console
d'un test vert.

---

## Ce que les cinq audits disent, et ce que j'en retiens

| n | sélecteur | cas | écran (chemin) | ce que l'audit mesure | lecture |
|---|---|---|---|---|---|
| 1 | `td.r > span` | 1191 | buero · postfach | 2,34:1 | **fait** — mesuré 2,50 et 2,71 |
| 2 | `.kf-item-h > .kf-item-d` | 641 | admin · `/ueberwachung` | `#9AA0A8` sur blanc, 2,64:1 | crédible : `styles.js:2804` pose `C.slate2`, **sans variante sombre** |
| 3 | `.wax-tagz > .wax-tagst.st-offen` | 300 | admin · `/wa/kw46-2026` | 2,76:1 / 3,7:1 | **douteux** : je recalcule 5,56 et 6,74 |
| 4 | `.pk-z.pk-real > .fns.pk-leer` | 188 | admin · `/ln` › Präsenz | `#9AA0A8` sur blanc 2,64:1 ; `#6C7889` sur `#151B24` 3,86:1 | crédible ; une variante sombre existe déjà mais reste faible |
| 5 | `.kpi-row > .kv` | 160 | admin · `/ln` › Rechnungen | `#7A5A12` et `#2A6B45` **sur fond sombre** `#1B222D`, 2,5:1 | crédible : même maladie que la famille 1, palette claire en ligne (`KpiKachel.jsx`) |
| 6 | `.modal-h > .antrag-ic` | 238 | admin · modales | blanc sur `#C9A44C`, 2,36:1 | **à scinder** : « ? » est du texte, 🔑 et 🔎 sont des émojis en couleur — `color` ne les peint pas |
| 7 | `.lnp-zahlen > .lnp-zahl > b` | 166 | admin · `/ln` › Postfach, **sombre seulement** | `#E4EAF2` sur `#F6F4EE`, 1,1:1 | crédible et grave : une encre de thème SOMBRE sur un fond CLAIR figé |

Le porteur annoncé par l'audit est « probable » : il cite souvent `App.jsx` et
`src/lib/tutorial/**`, qui sont hors de portée de ce lot. Le vrai porteur est
cherché en source et confirmé au banc avant chaque correctif.

## Deux remarques de méthode

**Un faux positif se note, il ne se corrige pas.** La famille 6 en contient
probablement : un émoji est un glyphe en couleur, la propriété `color` ne
l'atteint pas. Mesurer un « contraste de texte » sur 🔑 n'a pas de sens.

**Les chiffres d'un autre banc ne se reprennent pas sans contrôle.** L'écart
constaté sur la famille 3 (2,76 annoncé, 5,56 calculé) suffit à imposer la règle
pour toutes : ce RAPPORT ne donnera que des ratios mesurés par mon propre banc,
et dira à chaque fois ce que l'audit annonçait.


---

## Ce que le banc mesure vraiment (premier passage, ROUGE : 12 fautes)

| n | famille | nœuds vus | pire ratio **mesuré** | l'audit annonçait | verdict |
|---|---|---|---|---|---|
| 1 | marque LN/RE | 48 | **aucun sous le seuil** | 2,34:1 | **corrigée** (lot `postfach-sombre`, fondu ici) |
| 2 | date d'un élément kf | 56 | **2,64:1** | 2,64:1 | **défaut réel** — à corriger |
| 3 | pastille « offen » | 24 | **aucun** (5,56:1 clair, 6,74:1 sombre) | 2,76:1 / 3,7:1 | **FAUX POSITIF** |
| 4 | tiret « vide » de présence | **0** | — | 2,64:1 / 3,86:1 | cible non atteinte — à instruire |
| 5 | chiffre de tuile | 56 | **2,36:1** | 2,5:1 | **défaut réel** — à corriger |
| 6 | pastille d'icône de modale | **0** | — | 2,36:1 | cible non atteinte — à instruire |
| 7 | chiffres du postfach LN | 88 | **aucun** (13,21:1 en sombre) | 1,1:1 | **FAUX POSITIF** |

### Pourquoi les familles 3 et 7 tombent — et pourquoi ça compte au-delà de ce lot

Ce ne sont pas des cibles manquées : le banc a vu 24 et 88 nœuds. Ce sont deux
erreurs de **mesure**, et pas de la même nature.

**Famille 3 — l'arithmétique.** L'audit cite le bon couple de couleurs,
`rgb(122,90,18)` sur `rgb(248,239,216)`, et l'annonce à **2,76:1**. Ce couple
donne **5,56:1**, à la main comme au banc. En sombre : `rgb(217,160,91)` sur
`rgb(46,34,19)` annoncé 3,7:1, mesuré **6,74:1**. Les deux sont **au-dessus** du
seuil. La pastille « offen » n'a jamais été en défaut.

**Famille 7 — le fond résolu.** L'audit annonce `rgb(228,234,242)` sur
`rgb(246,244,238)`, soit 1,1:1 : une encre de thème **sombre** sur un fond
**clair**. Ce fond-là n'existe pas à l'écran. Le banc mesure la même encre sur
`rgb(27,34,45)`, le vrai fond peint : **13,21:1**.

Le second cas mérite l'attention des cinq postes : **c'est exactement le défaut
que j'ai trouvé dans mon propre banc** du lot `postfach-sombre` — remonter les
ancêtres et s'arrêter sur le mauvais, ou comparer un fond à lui-même. Il rendait
`1,00:1` chez moi, il rend `1,1:1` ici. Si la sonde d'audit partage ce défaut, une
partie des cas « contraste » des cinq audits est à re-mesurer avant d'être
corrigée — et surtout : **corriger sur la foi de ces chiffres aurait repeint des
écrans qui allaient bien.**


---

## Les trois rouges des lecteurs, instruits un par un

Sur les 372 lecteurs sans navigateur : **369 verts, 3 rouges**. Aucun des trois
n'est resté sans explication.

**① `p0.design-premium` — à moi, corrigé.** « couleurs en dur : le document
annonce 1597, la feuille en porte 1596 ». C'est un **cliquet** : mes
remplacements ont retiré une couleur en dur de la feuille (`#6C7889`), et le
document doit suivre. `docs/DESIGN-PREMIUM.md` passe à **1 596**. Le banc rejoué :
**63 cas, 63 verts**.

**② `lauf4/sceaux-morts-aucun-de-plus` — PAS à moi, prouvé.** Un sceau mort
(`BEWEIS-2026-11-26.jsonl:3229`). Mon lot ne touche **aucun** fichier que ce banc
lit — ni BEWEIS, ni Drehbuch, ni `docs/TRAIN6/` — et la règle m'interdit d'y
toucher. Vérifié plutôt que supposé : rejoué sur la base `ed6b4c7ad0` dans un
arbre de travail séparé, **il y est rouge avec le message identique**.

**③ `p084-01-doppeltipp-frage-browser` — ni rouge, ni à moi.** Il n'a pas échoué
sur une mesure : son `npx vite build` est tombé pendant que 372 fichiers jouaient
en parallèle. Son test a été **sauté**, donc aucun navigateur n'a été ouvert.
Rejoué seul, sous `lanceur-sur.sh`, **sur ma branche** : **1 test, 1 vert**.
Ce n'est donc pas une régression mais une contention de ressources.

### Deux choses apprises en l'instruisant, qui valent pour les cinq postes

**Un filtre par le contenu du fichier ne suffit pas.** J'avais écarté les
lecteurs qui citent `playwright` ou `chromium`. `p084-01-…-browser` a traversé le
filtre : il importe `CHROME` depuis `./harnisch.mjs`, et c'est l'**auxiliaire**
qui lance le navigateur. **Il faut suivre les imports, pas seulement lire le
fichier.** Son nom le disait pourtant : il finit par `-browser.test.js`.

**« tentatives sortantes » ne compte pas que l'application.** Rejoué sous le
lanceur-piège, ce banc rend **N = 21**. Les 21 sont des services propres à
Chromium — `www.google.com`, `content-autofill.googleapis.com`,
`accounts.google.com`, `update.googleapis.com`, `android.clients.google.com` —
et **aucune** ne vise Supabase ni ne porte de donnée de l'application. Mes
instruments rendent N = 0 parce qu'ils passent par l'abri commun
(`abriter()`), qui les coupe ; un navigateur lancé sans lui en émet une vingtaine.
Un N non nul n'est donc pas forcément une fuite : il faut lire le journal, qui ne
retient que les hôtes.


---

## Les deux cibles ajoutées par chef-css (09:05Z)

Je les avais relevées « hors lot » dans `postfach-sombre` : elles ne venaient pas
d'un style en ligne de ce composant-là mais de la **feuille**. Chef-css les a
versées ici.

| n | cible | ligne | avant (sombre) | après (sombre) |
|---|---|---|---|---|
| 9 | `[data-anker="ln-postfach.aufgabe"]` | `styles.js:11756` | **2,76:1** | **6,34:1** |
| 10 | `.ca-btn.ca-wa` (pastille WhatsApp) | `styles.js:7298` | **2,50:1** | **8,97:1** |

**La teinte de marque est gardée**, comme demandé. `.ca-wa` passait
`background:${C.green};color:#fff` — ses voisines `.ca-tel` et `.ca-mail` ont une
variante sombre, **pas elle**. La règle devient
`background:var(--st-ok);color:var(--st-voll-tx)`. En thème clair, `--st-ok` vaut
`${C.green}` et `--st-voll-tx` vaut `${C.card}` : **le rendu clair est inchangé au
caractère près** (mesuré : 6,39:1 avant comme après, même `rgb(42,107,69)`). En
sombre, la pastille prend le vert clair de la maison sur une encre foncée — même
famille de teinte, force lisible, exactement la mécanique de `--akzent-tx`.

## La question sur `App.jsx:920` : mesurée, pas débattue

Chef-css demandait si le `light-dark()` de `kvFarbe()` **bascule** en sombre.
Le banc pose un nœud sonde avec `color: light-dark(rgb(1,2,3), rgb(250,251,252))`
et lit ce que le navigateur en fait :

| thème | `CSS.supports` | `color-scheme` de la racine | couleur résolue | bascule |
|---|---|---|---|---|
| clair | oui | `normal` | `rgb(1, 2, 3)` | — |
| sombre | oui | `dark` | `rgb(250, 251, 252)` | **oui** |

**`light-dark()` bascule bien.** `App.jsx:920` n'a donc pas le défaut de la
famille 5, et **ne demande pas de lot**. Si l'audit a cité `App.jsx` comme porteur
de cette famille, c'est qu'il nommait les deux candidats possibles : le vrai
porteur était `KpiKachel.jsx`, qui n'utilise pas `kvFarbe()` mais `lesbar()` —
lequel rend une couleur lisible **sur du clair**, sans rien savoir du thème.

## Pourquoi cette branche contient quand même `postfach-sombre`

Chef-css a demandé (09:06Z) de **ne pas** fondre `@fee73911f7`, sauf si un
correctif devait toucher `BaustellenPostfach.jsx` — « alors seulement, fonds-la et
dis-le ». C'est le cas : la **famille 6** corrige la pastille d'icône de modale à
trois endroits, dont `BaustellenPostfach.jsx`. Sans la fusion, ce lot aurait
modifié une version du fichier antérieure au hotfix, et les deux wagons seraient
entrés en conflit au train. La fusion est donc faite au titre de la condition
posée, et c'est dit ici comme demandé.

## `eslint` : 0 sur les fichiers touchés

`src/components/OfflineLeiste.jsx` porte deux rouges `eslint`
(`react-hooks/set-state-in-effect` et `react-refresh/only-export-components`).
**Ce fichier n'est pas de ce lot** — ils apparaissent si l'on passe `eslint` sur
tout `src/components/`, et ils sont antérieurs. Sur les quatorze fichiers que ce
lot touche : **0**.
