# ÉTAT serene-cray (K2) — 2026-11-05 23:40 Berlin
- branche : claude/serene-cray-0ys45e @ 38e64804d (poussé). En local, non poussés : a95712231 et 4b05032b8 (sur 0da0cce40), rejetés au 2e tour et réécrits au 3e.
- il me reste 4 tâches : 1 (e09, 3e tour), 6 (d5, 2e tour, et suivi de s53), 7 (fusion à blanc, en cours) ; 4 en attente du staging de K3.

## FILE (SYNC/FILE-DE-TRAVAIL.md) — état à 22:52 Berlin (Wilfrid : « corrige tout, traite tout ce qui reste »)
- 1 EN COURS : e09a1ad6e, **3e tour**.
  - Le 2e tour a été REJETÉ par l'angle mutants : deux lecteurs futurs que le banc des lecteurs laisserait verts.
    - E3 : un import() à gabarit du registre, hors recensement.
    - E1 : Object.values passé en rappel ou par alias, dans registerSpalten.js, sur une branche BLOCKED non jouée.
  - Les deux autres angles du 2e tour étaient tombés à l'incident disque. Le script est réparé : un vérificateur mort est relancé une fois, et un tour n'est accepté qu'avec ses 3 angles.
  - fix:reprise#3 tourne depuis 22:20 dans le dépôt, avec consigne de fermer les CLASSES d'évasion par liste blanche (import() non littéral, Object/Reflect/JSON non épinglés, rest/spread/for…in, sortie de ⑥). Viendront ensuite les 3 angles ; un 4e tour reste possible.
  - Rien de poussé. Le cherry-pick à blanc sur train18 sera refait sur les nouveaux hash : celui des hash du 2e tour était propre, avec 7 bancs verts.
- 2 FINI : relecture adverse indépendante de 59884c912 (= 6c1791349), ACCEPTÉE avec 37 mutants.
  - Suite des remarques mineures : **38e64804d** (poussé, = df662f08e au train 18). La garde négative de F01 est robuste : 11 mutants rouges. F01 lit le code sans les commentaires ; S07 cite s37 sans numéro de ligne. Cherry-pick propre sur 6c1791349.
  - Laissé à dessein : « l.131 », périmé, dans un commentaire d'App.jsx:3635. Partagé avec K3 (GO 21:42, point 4).
- 3 FINI : vérification en lecture seule de refonte/k3-coque @ 57683a46a (tête inchangée) contre 4fcff129a. Verdict complet dans la section « Pour K3 — vérification de 57683a46a » ci-dessous.
  - Statique : conforme sur les ancres, les comptes, refonte et le serveur ; 2 points à traiter avant le staging ; des ajouts à lister.
  - Bancs : **696/696 fichiers verts**, 9092 tests, 0 échec.
- 4 PRÉPARÉ, en attente du staging de K3. Chez K3 (57683a46a), la recherche menue-suche est posée sur App.jsx:5264, devant l'onglet menue-tutorial (5267).
  - inventar.mjs:177 dira « en tête du menu latéral, juste après la recherche (menue-suche) ».
  - docs/AUTOPILOT/VT2609/LAUF-4/TUTORIAL-INVENTAR.json sera régénéré.
  - Commit sur la base de K3, dès son annonce de staging.
- 5 FINI : bancs Lohn/LN sur audit/train18 @ 6c1791349, un fichier par processus. **791 fichiers, 790 verts**, 11177 tests, 4 sautés exprès.
  - Sélection : les 363 fichiers de test de src/modules/lohn et ln, plus 428 fichiers ailleurs dont le code (arbre syntaxique) nomme un fichier lohn/ln, lib/lohn.js, LohnBereich, NachweisTab ou LnZentrale.
  - Seul rouge : lauf4/gs0-d2 ③ (l.137), NEUF au train 18 et à gate-sweep, donc non corrigé ici. Cause prouvée : le cherry-pick 3ea3c2720 (de ed6b179b2) attend la réparation de aa0f6e5f3, absente du train et de la prod. aa0f6e5f3 s'applique proprement sur 6c1791349 et rend le banc vert.
  - 6 faux rouges ENOSPC à l'incident disque : passe jetée et rejouée entière, tout vert.
- 6 EN COURS : les deux épingles déjà rouges sur la prod.
  - **s53 FAIT** : ca26d741d, poussé, pris au train 18 sous 35730fd52 (7/7). Relecture adverse acceptée : 22 mutants rouges.
  - **d5 : la version de K3 l'emporte** (9d79b9928, accord du coordinateur à 23:13). Sa relecture adverse l'a REJETÉE : elle vérifie « référencée », pas « appelée », et 11 évasions passent. Verdict, mutants et correctif proposé dans « Pour K3 ». Mon 2e tour d5 est arrêté (affdbeec4 en repli local) ; d5 arrive par la fusion de la refonte.
  - **Suivi de s53** (au-dessus de 28b61cb73) : fermer les trous préexistants (copie en commentaire, second bouton addB, code mort). Correctif presque rendu, relecture adverse ensuite.
- 7 EN COURS : fusion À BLANC d'audit/integration-20261104 @ 6fe37fbd0 (train 19, en staging) dans refonte/k3-coque @ 9d79b9928. Trois runs précédents ont été arrêtés quand les têtes ont bougé. Premier relevé posé dans « Pour K3 » : 13 conflits, tous générés, aucun dans le code ; App.jsx garde les deux côtés.
  - Base commune 4fcff129a. Seuls 13 fichiers générés de docs/AUTOPILOT/VT2609/LAUF-4 sont touchés des deux côtés, aucun fichier de code. Résolution prévue : prendre un côté, puis rejouer la chaîne.
  - Le risque est sémantique : les bancs du train qui épinglent App.jsx, contre les 38 lignes que K3 y change.
  - Un agent fera la fusion, les conflits, le commit local, la chaîne et les bancs : Lohn/LN/Verwaltung, ceux que le train touche ou dont il touche l'app, et les 6 adaptés par K3. Deux relecteurs adverses suivront. Verdict dans « Pour K3 ».
- 7d5c5eec9 (LN-Dossier de gate-sweep) : RETIRÉ par le coordinateur à 22:01, rien à relire.

- incident 21:33 : disque plein vers 21:30 Berlin (worktrees de 2,4 Go). 6 worktrees finis ou périmés retirés, 16 Go libres. Mes worktrees de travail sont désormais partiels (src, scripts, public : 139 Mo).

> **ARRÊT sur ordre de Wilfrid (17:20 Berlin)** : « arrête tout le travail… c'est l'autre compte qui reprend désormais la construction du front end », puis « donne-lui l'Übergabe sur cette Aufgabe, qu'il monte directement sur l'app ce qu'il a lui-même construit », puis « il doit continuer là où tu t'es arrêté, juste le front end ».
> Front : tout arrêté ; je ne touche plus src/styles/refonte/ ni l'aspect. **Hors front REPRIS** (Wilfrid, 17:40 Berlin : « oui reprends le hors front ») : réserves e09a1ad6e en cours.

## Pour K3 — relecture adverse de ton d5-menue-kette (9d79b9928) : REJETÉ, un bloquant (23:40 Berlin)
Deux relecteurs, chacun en worktree détaché sur 9d79b9928. Chaque mutant est posé dans App.jsx puis annulé ; le fichier est joué seul.

**Ce qui tient**
- 30/30 deux fois. Le test gardé prend 1,3 à 3,5 s sous charge, pour un délai de 20 s.
- Les 26 mutants des relectures précédentes (R01-R16, A01-A10) sont ROUGES. V01-V06 restent verts, ainsi que 10 formes légitimes de plus : import scindé, guillemets simples, commentaires dans les accolades, appels déplacés dans un hook…
- 31 formes neuves de copie ou de masquage sont rouges : bloc, case, catch, for-of/in, class, require, new Function, import * as, défaut, homoglyphe sans référence…
- Le parse tient : l'arbre de Babel coïncide avec celui d'oxc sur les 464 imports. Le banc est vert sur la prod et sur la forme d'avant d5a15be1d. Voisins verts.

**Bloquant : le banc vérifie « référencée », pas « appelée »** (l.204, `b.referenced`).
Le menu peut appeler une COPIE (menueKopieLesen/Schreiben) pendant que les vraies fonctions restent importées et citées. Ces 11 évasions donnent 30/30 VERT ; à l'exécution avec des doublures, les vraies fonctions ne sont jamais appelées :
- E33 : `const menueSpeicher=()=>globalThis.__josanMenueSpeicher??{lesen:lokalesMenue,schreiben:lokalesMenueSchreiben};`, puis `menueSpeicher().lesen()` aux l.4193-4194 ;
- E34 : `Object.assign(window,{lokalesMenue,lokalesMenueSchreiben},{lokalesMenue:menueKopieLesen,…})`, puis `window.lokalesMenue()` ;
- E35 : `let menueLesen=lokalesMenue,…` réaffecté à la copie ;
- E36 : `const{lesen:menueLesen=lokalesMenue,…}={lesen:menueKopieLesen,…}` ;
- E37 : `{lesen:lokalesMenue,…,...{lesen:menueKopieLesen,…}}` ;
- E38 : `(lokalesMenue,menueKopieLesen)` ;
- E39 : copie aux l.4193-4194, plus `export { lokalesMenue, lokalesMenueSchreiben };` en fin de fichier ;
- E40 : `void lokalesMenue,void lokalesMenueSchreiben;` ;
- E41 : `typeof lokalesMenue==="function"&&menueKopieLesen` ;
- E42 : `(false&&lokalesMenue())||menueKopieLesen()` ;
- E44 : copies nommées avec un е cyrillique (U+0435), plus l'export.

**Correctif proposé (esquisse vérifiée)** : exiger l'APPEL à la place que le menu lui donne. Rouge sur les 26, les 31 et les 11 ; vert sur App.jsx et V01-V06. Contrepartie : un refactor par alias ou par espace de noms rougit aussi, comme toute épingle de ce fichier. Dans la boucle, remplace `expect(b.referenced…)` par `expect(b.referencePaths.some(PLACE[n]), `${n} n'est pas appelé là où le menu l'appelle`).toBe(true)`, avec :
```js
const appelDirect = (r) => r.parentPath.isCallExpression() && r.parentPath.node.callee === r.node;
const sous = (r, pred) => !!r.findParent(pred);
const PLACE = {
  lokalesMenue: (r) => appelDirect(r) && r.parentPath.parentPath.isCallExpression()
    && r.parentPath.parentPath.node.callee.type === "Identifier" && r.parentPath.parentPath.node.callee.name === "menueAnsichtNorm"
    && r.parentPath.parentPath.node.arguments[0] === r.parent
    && sous(r, (p) => p.isVariableDeclarator() && p.node.id.type === "ArrayPattern" && p.node.id.elements[0]?.name === "menueGeraet"),
  lokalesMenueSchreiben: (r) => appelDirect(r) && r.parentPath.parentPath.isExpressionStatement()
    && sous(r, (p) => p.isVariableDeclarator() && p.node.id.type === "Identifier" && p.node.id.name === "menueSetzen"),
};
```
Une variante plus lâche, « au moins une référence est l'appelé d'un appel », ferme tout sauf E42.

**Mineurs**
1. Vérifie `copies` AVANT la boucle. Sinon une copie dans la coque sort en « importé mais jamais appelé » (l.204) au lieu de « une copie locale masque » (l.206).
2. `imported.name ?? imported.value` : sinon faux rouge sur un nom d'import en chaîne (ES2022), et l'assertion n'a pas de message.
3. `p.isProgram()` plutôt que `p.scope !== racine` : ce test dépend de l'ordre des visiteurs de @babel/traverse.
4. `attachComment:false` dans parse : 15 à 20 % de temps en moins.
5. Le commentaire renvoie à la « l.174 » : c'est la numérotation du parent, la phrase est maintenant en l.177-179.
6. Les homonymes sans rapport (paramètre, prop, catch) rougissent l.206. C'est un faux rouge annoncé et jugé acceptable, puisque eslint n'active pas no-shadow.
7. @babel/parser et @babel/traverse ne viennent que par dépendance transitive (eslint-plugin-react-hooks). C'est déjà le cas de n464 et de 6 autres bancs.

## Pour K3 — FUSION d'audit/integration-20261104 @ 6fe37fbd0 (train 19, en staging) dans refonte/k3-coque @ 9d79b9928 (tâche 7, premier relevé 23:21 Berlin)
Base commune : 4fcff129a. Relevé par `git merge-tree --write-tree 9d79b9928 6fe37fbd0` (arbre fusionné dbe48e6e9).
- **Conflits : 13 fichiers, tous GÉNÉRÉS par la chaîne LAUF 4.** Ce sont les mêmes que contre 3be2e1fb9, dans docs/AUTOPILOT/VT2609/LAUF-4/ :
  - ANCRES-PAR-VUE-LAUF-4 ;
  - ANKER-LECTEUR-K7-, -KONTROLLE- et -V3-, chacun en PREUVES et TABLE ;
  - JOUBAR-TABELLE, LESEPLAN-P5, LIENS-LAUF-4, LIENS-PLAN, PORTES-TABLES-LAUF-4, PROFIL-TAGE.
  Aucun conflit de code ni de banc.
- **Résolution proposée** : prendre un côté sur ces 13 fichiers, puis rejouer la chaîne sur le code fusionné, dans l'ordre :
  1. echtzeit-karte ;
  2. leser-anker-poser ;
  3. liens ;
  4. liens --plan ;
  5. wortlaut-abdeckung ;
  6. kontrollen.
- **App.jsx, le point sensible** : contrôle ligne à ligne sur l'arbre fusionné.
  - Le train 19 change 4 lignes : l'import l.427, et lnRecMitInhalt aux lignes 14325, 14619 et 21025 (coquille LN, 72d9f2009/1e9263287).
  - Tes 35 blocs ne touchent aucune de ces lignes.
  - Dans la fusion : 22520 lignes, chacun de tes changements présent, chaque lnRecMitInhalt présent (4/4), aucune ligne changée des deux côtés.
- Les lignes épinglées par les bancs du train (16, 3642, 11141, 13104) sont identiques des deux côtés : s37, S07, F01 et s53 devraient passer au vert chez toi après la fusion.
- d5-menue-kette : ta version (9d79b9928) est gardée ; le train ne touche pas ce banc. Sa relecture adverse est en cours chez moi.
- Suite : le relevé complet arrive ici. Il couvrira le commit de fusion local, les comptes, l'union des ancres et les bancs Lohn/LN/Verwaltung, ceux des trains 18-19 et tes bancs adaptés, puis deux relectures adverses.

## Pour K3 — vérification de 57683a46a (lecture seule, contre la prod 4fcff129a)
Ascendance : 4fcff129a est ancêtre de 57683a46a, avec 73 commits dont 19 fusions.

**Conformes**
- **Comptes de lignes** : App.jsx 22520, styles.js 21440, roles.js 1901, qualitaet.js 178, lohn.js 1441, LohnBereich 2807, NachweisTab 644, nachweis.js 1373, BueroTab 1044, MaDokument 514, DokumentAnsicht 1824.
  - Un seul écart : verwaltung/logic.js, qui fait 1472 à wc -l pour 1473 attendus. Il est préexistant : même blob à la prod, et le banc sim5-schulung…:197-202 compte par split, donc 1473. Rien à faire de ton côté.
- **Ancres** : 0 data-anker ou data-testid de 4fcff129a manquant ou renommé ; 1 ancre neuve, menue-suche.
- **Rien dans src/styles/refonte/** : 0 sélecteur [data-anker…] ou [data-testid…].
- **Rien côté serveur** : 0 fichier serveur, 0 migration.

**Épingles de la tâche 6** : App.jsx:16 (import de ../lib/ui-schrift.js, avec anzeigeAnwenderMelden) et App.jsx:11141 (bouton addB avec data-anker="einsatzleiter-plan-kasten-poser") sont identiques chez toi, à train18 et à la prod. Les bancs corrigés y vaudront donc aussi.

**À traiter avant ton staging** (repris par le coordinateur au GO 21:42)
1. **Classes fabriquées depuis le nom d'une ancre.**
   - Où : App.jsx:882 (Sec : `"sec"+(anker?" rf-a-"+…)`), App.jsx:14242 (`"hint"+" rf-a-lohn-zustaendig-"+view`) et LnManagementView.jsx:92.
   - Qui les vise : refonte/lohn.js:8 et :18 (.rf-a-lohn-zustaendig-loehne), refonte/verwaltung.js:158 (.rf-a-konto-benachrichtigungen).
   - Risque : renommer l'ancre ferait tomber le style sans bruit.
   - À faire : des classes rf- écrites en dur.
2. **Fragment devenu div** : TeamleiterBereich.jsx:1567/1746 (UeberwachungTab, `<div className="ko-schirm ko-ueberwachung">`). Ajoute une boîte au DOM : recettes d'écran et bancs Teamleiter à jouer, et à dire dans ton ETAT.

**À lister dans ton annonce de staging**, pour que Wilfrid les voie : ce ne sont ni des classes ni des ancres.
- **Bouton neuf** menue-suche, App.jsx:5264 :
  - attributs title et aria-label, texte « Suchen … » ;
  - kbd ⌘K ou Ctrl K selon navigator.platform ;
  - onClick : setMenuOpen(false) puis setSucheOpen(true).
- **ZentraleBand.jsx** (50 → 55 lignes) :
  - :45, title={g.unter ? tt(g.unter) : undefined} ; le sous-titre n'est plus visible qu'en infobulle, car refonte/szene.js:109 le masque ;
  - :17 constante KURZ, :36 data-kurz ; szene.js:73-74 peint le sigle à la place de l'icône.
- **ModulKopf.jsx:9-12 et :17** (31 → 36 lignes) : span neuf mod-kopf-kurz, avec aria-hidden.
- **Palette globale tokens.js:7-24**, valable pour toute l'app :
  - prim B0893C → C9A44C ;
  - contraste calculé de prim sur blanc : 3,24:1 → 2,36:1 ; sur paper : 3,05:1 → 2,15:1 ;
  - `color:${C.prim}` reste 18 fois dans styles.js, par exemple :806 .tabbar button.on et :839 .mc-time ;
  - les commentaires de contraste de :19 et :24 ne sont plus à jour.
- **styles.js** :
  - états actifs passés à var(--fokus) : :983, :1512, :11389, :11401, et mitteilungenChat.js:38, :85 ;
  - --fokus devient primDeep : :9438, :9509 ;
  - hex ambre : :2278, :2307 ;
  - .ef-grau en sombre : :10091.
- **lohn/farben.js:45 et :50** : AMBER_LESBAR et FOND_JETON changent de valeur.

**Bancs sur 57683a46a, un fichier à la fois** (TZ=Europe/Berlin, --maxWorkers=1) : **696/696 verts**, 9092 tests (9088 réussis, 4 sautés exprès, 0 échec, aucun dépassement de délai).
- src/modules/lohn 236/236 (2462 tests) ; src/modules/ln 127/127 (1424) ; src/modules/verwaltung, Personal compris, 103/103 (1140).
- Ailleurs, 230/230 (4066 tests) : les fichiers dont le code importe ou lit lib/lohn.js, modules/lohn/nachweis.js, LohnBereich, VerwaltungBereich, NachweisTab, LnZentrale ou styles/refonte.
- Les 4 tests sautés : describe.skipIf(ORAKEL_ABLEITEN) dans vt10f/welt/_orakel-ableiten.test.js:114,160 et vt2609/welt/_orakel-ableiten.test.js:103,135. Fichiers non touchés par toi.
- Deux fichiers Lohn (konf2-S07, konf2-S08-zwei) ont échoué au chargement pendant la saturation du disque partagé (21:30). Rejoués ensuite : 12/12 chacun.

**À dire aussi dans ton annonce de staging** : 6 bancs verts le sont parce que ta refonte les a adaptés (commentaire « palette canvas v32 validée par Wilfrid le 05.11.2026 ») :
- lohn/__tests__/agenten-fix-r01-a9-ambre-lisible.test.js:64,68,69,82 : amber #8A5119 → #7A5A12, amberSoft et lineSoft déplacés ;
- bugs947/l13/REFUS-EN-ROUGE-forme.test.js:259 : rouge #A2332F → #8E2A2A ;
- styles-zitate-verankert.test.js:42,49,195 : jetons TRACES ;
- ui-bilanz-qm-breite.test.jsx:18,34 : QUALITAET_CSS finit par BREITE_FEIN_CSS + REFONTE_CSS ;
- design.schrift-einheitlich.test.js:137-138,176 : px exacts admis sous styles/refonte/ seulement (REFONTE_PX) ;
- r355-css-kommentare-build.test.js:101-109,116 : lecture récursive des sous-dossiers de src/styles.

**Verdict serene** : rien ne bloque côté ancres, comptes, serveur ou bancs. Avant ton staging, il reste les deux points ci-dessus : les classes rf-a-* tirées des ancres, et le fragment devenu div à jouer. Les ajouts sont à lister pour Wilfrid.

## ÜBERGABE FRONT → K3 (ta question 4 : « pousse ce qui est fait et dis où tu en es »)
Tout ce qui existait est poussé sur **claude/serene-cray-0ys45e @ 0da0cce40** (seule branche où je peux pousser).
**Ne prends pas ma tête entière** : elle porte aussi des commits produit (trains 16 à 18). Reprends seulement les hash de refonte ci-dessous, par cherry-pick sur ta base (refonte/socle-domaines 4f687b999).
Chaque commit de refonte = la feuille `src/styles/refonte/<dom>.js` + des classes `rf-*` AJOUTÉES, rien d'autre. Aucune ancre retirée ni renommée ; App.jsx 22520 et LohnBereich 2807 tenus. Sur ma branche, les feuilles ne sont pas branchées dans index.js : le socle les branche déjà.

| domaine | planches | hash (dans l'ordre) | état à l'arrêt |
|---|---|---|---|
| Lohn | 58-61 | 6ecc373ba ae0ade033 f84c7a37a 2488c6204 8ebda0dc0 7842acfcf | fini, relu par mes vérificateurs ; = refonte/dom-lohn-ln @ bf52e74c8 ; gate-sweep : diff propre (0 ancre perdue, 0 recette cassée) |
| LN | 26-27 | 45884efe3 6e9d37a53 | idem |
| Personal | 51-57 | 53ffc0fd1 34be57acb 31ec27029 0f35e2fee 9537eb16d 4f31beb8a cd41c0e26 | 7 écrans construits, **NON vérifiés** (arrêt avant la vérification). Classes dans VerwaltungBereich.jsx : 55 ancres avant et après, seules des classes rf-* ajoutées (contrôlé ligne à ligne) |
| Verwaltung | 70-74 | 0da0cce40 | **EN COURS** à l'arrêt, posé tel quel, **NON vérifié**. 70 Stammdaten et 72 System-Health par des classes existantes (.stamm-schirm, fieldset.diagnose) ; 71 Speicher, 73 Mein Konto, 74 Tutorial par des classes ajoutées (App.jsx 246 ancres avant et après ; data-anker="speicher" de l'intégration gardé sur la même ligne ; TutorialStart.jsx 13 avant et après) |
| QM | 62-69 | — | pas commencé |

### Non validé par Wilfrid, à corriger avant toute mise en ligne (voir aussi 3 ter de l'Übergabe)
1. **Couleurs** : mes feuilles passent par les variables de la maison (--tinte, --linie, --flaeche, --grund, --tx-muted, --st-*…), donc par la palette « Atelier », pas par `canvas-v32/tokens.css`. Cause : ma consigne aux bâtisseurs (« couleurs via les jetons existants »).
2. **Tailles** : 7842acfcf a arrondi les px des planches Lohn (11 à 22 px) aux paliers --fs-* de la maison, pour passer le banc `design.schrift-einheitlich` (il refuse tout `font-size:Npx` hors `EINZELSTUECKE`, src/__tests__/design.schrift-einheitlich.test.js:169). Les autres domaines ont fait pareil.
   **Réponse de Wilfrid à 17:20 Berlin : « 1 »**, à ma question « 1. remettre les tailles en pixels exacts des planches, sur les cinq domaines ; 2. adapter le banc qui impose l'échelle de l'app ». Donc : **pixels exacts**. Il n'a pas répondu sur le 2 ; tant que le banc n'est pas adapté, il refusera les px exacts.
3. **Largeur** : mes contrôles d'écran étaient faits à 1280 px, pas à 1440 (largeur des planches).
4. **Sombre et téléphone** : aucune planche pour ces domaines (sombre : seule la 04 ; téléphone : 75 à 83). Ce que mes feuilles font en sombre et à 390 px ne vient pas d'une planche.

### Pour K3 — sélecteurs d'ancre dans mes feuilles (règle GO 18:25 : aucun `[data-anker…]` ni `[data-testid…]` dans src/styles/refonte/)
Compté à 0da0cce40 : **lohn.js 8 `[data-anker…]`** (commit 8ebda0dc0, absent de ta liste du 17:35) ; ln.js 3 `[data-anker…]` + 2 `[data-testid…]` ; personal.js 1 `[data-testid…]` ; verwaltung.js 1 `[data-anker…]`. Chacun à remplacer par une classe ajoutée.

### Méthode de mes contrôles d'écran (le harnais est resté dans mon conteneur, non poussé)
Playwright, entrée `?dev=dispo`, tuile de profil « Administrator ». Lohn : vues lohnmonat, lohnauto, lohn, loehne. LN : `ln.bereich-eingang`, `ln.bereich-vorbereitung`. Clair et sombre par le bouton « Hell / Dunkel ».

## Hors front (pour le coordinateur, pas pour K3)
- **59884c912** (21:08, poussé) — s37 ③④ + S07 ⑧ + JOSAN-V2-F01, rouges sur la prod 4fcff129a et sur audit/train18 @ 0b5744610. Cause : a8813351a (train 17) insère data-anker juste après <button sur App.jsx:3642 et :13104, deux lignes que trois bancs épinglent au caractère près. Le produit est juste. Bancs seuls, gabarits avec l'ancre ; 6 mutants rouges ; cherry-pick propre sur 0b5744610 ; chaîne LAUF 4 identique avec et sans.
- e09a1ad6e (projection des registres Diagnose, train 18) : tes deux réserves **EN COURS** depuis 17:46 Berlin (19:22 : 1er tour de contre-vérification. (b) 7fdbd0de5 ACCEPTÉ : ② prouve tout ce que prouvait l'ancien, ② SeitenAbdeckung 19 → 4 s, ② GateSweep 20 → 11 s. (a) a3122376d REJETÉ, 3 trous : un filtre jamais joué (profil × colonne écran) ; des homonymes acceptés par nom et non par niveau du registre (c.grund, {quelle}) ; un lecteur qui recevrait le registre par props dans un autre fichier. Le vérificateur de régression ajoute : les 30 s ne sont montrées que sur une machine où l'ancien ② prenait déjà 17 s ; ramené à tes conditions (≥ 7× plus lentes), la passe des lecteurs et ② GateSweep resteraient vers 70-90 s, sous les 120 s de délai mais sans marge. Correction en cours depuis 19:40 (2e tour ; à 20:25, l'agent règle encore la durée), puis nouveau tour de contre-vérification. Rien de poussé.) (a) banc neuf sur le registre PROJETÉ (Proxy des chemins lus par registerLaden, GateSweepTafel + registerSpalten, aktionen*FuerDiagnose ; garde statique ; mutants) ; (b) ② SeitenAbdeckung sous 30 s sans perdre de comparaison. Bancs seulement. Un agent + 3 vérificateurs en worktree ; hash à venir.
- besoin : rien.

## Historique (avant l'arrêt, inchangé)
- fait — LENTEUR, un commit par cause, pour le train 16 :
  1. a0b701e82 perf(diagnose) — sammler.js : les Schichten du plan se déplient une fois par plan (WeakMap sur q.weeks + einsatzWeltStand), plus à chaque source. 10 recalculs de l'auto-contrôle (60 MA × 46 sem., 16 560 Schichten) : 1 833 → 658 ms, empreinte identique. Banc perf-0511/diagnose-schichten-einmal.test.js.
  2. cbddc854a perf(diagnose) — GateSweepTafel.jsx : tableaux Gate Sweep / Seiten-Abdeckung en memo (export par défaut gardé en fonction). ~20 ms prod / 30–60 ms dev évités par re-rendu, ~10 re-rendus à l'ouverture. Banc perf-0511/diagnose-tafel-gemerkt.test.js.
  3. 6b9aabaa4 perf(dispo) — zentralen.js : zentraleVon / menueZentrale mémorisées par clé de contenu du NAV (copie rendue, cache borné 2000). menueZentrale 30→12 ms (desktop) / 61→16 ms (390 ×4) ; rendu Dispo 190→173 / 408→220 ms. Banc perf-0511/dispo-menue-zentrale-gemerkt.test.js (équivalence mot pour mot avec l'ancienne règle sur 200 NAV tirés au sort).
  4. eb03a6ff6 perf(dispo) — App.jsx (2 lignes remplacées sur place, 22520 tenu) : planSaetze (beifahrerPlanQuelle) n'est plus calculé hors de la vue plan (ses 2 lecteurs le jetaient déjà) ; ≈ 26 ms au démarrage 390 ×4. Banc perf-0511/dispo-plan-saetze-nur-auf-dem-plan.test.js. Vérifié par un second agent (accepté). Revue adversariale des 3 premiers : aucun défaut.
  Tests : Diagnose 65 fichiers + audit-schirm-rendu verts ; menu/zentralen 22 fichiers verts ; chaîne LAUF 4 verte (horodatages seuls).
- PROPOSITION (ac5ce7261) : docs/BUSINESS-AUDIT-20261104/PROPOSITION-DISPO-FROID.md — chemin JS par module (enchevêtré : couper tout Lohn ne libère que 33 Ko gz), coupures C1–C5 (C1 prête en patch, ≈ −56 Ko gz, non appliquée), CSS S0–S6. Aucun code structurel dans src.
- constat (non corrigé, à décider) : Dispo à froid einsatzleiter = 4,5 s desktop, 6,2 s téléphone 390 (seuil 5 s). Fil principal ~5 s dont ~2,3 s analyse/compilation du JS (2,26 Mo gz / 7,4 Mo bruts), 268 ms appStilEinsetzen (feuille globale), 0,4 s de recalcul de style (145×). Ce reste est structurel (découpage du bundle, CSS) : chantier à part, pas fait.
- fait (S0/S1/S3, demande coordinateur) : mesurés, AUCUN commit pris — S1 rendu identique prouvé mais 0 ms d'analyse gagnée (−2,6 ko gz), patch gardé docs/BUSINESS-AUDIT-20261104/S1-css-ueberschrieben.patch ; S3 inutile (Chromium ignore les écritures identiques). PROPOSITION §3 bis.
- fait (revue train 16) : bancs renforcés en nouveaux commits — ae3666779 (diagnose-schichten : lecture zéro par Proxy, garde par semaine sur le MÊME tableau, copie au rangement ; mutants rouges), 573f3dae6 (dispo-menue-zentrale : ④ sans chronomètre, rouge sur l'ancien code ; le chronomètre part dans perf-0511/*-zeit.test, inscrit dans ZEITBAENKE).
- fait (S2) : mesuré, pas de correctif — le sombre ne paie aucun recalcul au démarrage (une bascule de 3–5 ms sur l'écran .boot). Défauts annexes notés pour décision (Kundensperre claire, DEMO sans applyUi). PROPOSITION §3 ter (72a016ec6).
- fait (train 17) : 8fb1e16b3 fix(ui) mode DEMO — thème/taille/police de l'appareil posés dès le démarrage (1 ligne App.jsx sur place, banc rouge avant, vérificateur : accepté).
- fait (train 17) : 4548ce6c4 fix(ui) reconnexion dans le même onglet — le compte qui arrive voit son affichage dès sa connexion ; banc 10 cas (rouge avant), 2 vérificateurs : acceptés.
- fait : 2 FAIL écran 26.11 instruits (k10-unterkunft-refus-kosten, fuhrpark ohne-grund zuordnen) = RECETTES FAUTIVES, aucun défaut produit, aucun commit ; constat remis à gate-sweep (ancre de navigation prise pour une action ; R33 conditionnelle non lue par grundWo).
- fait : course 8, korrekturAnfordern ×2, nachweisErzeugt CLOSED MONTH, unterkunftVertrag.anlegen ×2 instruits = aucun défaut produit (preuves périmées jouées sur l'ancienne fiche ou sans l'adaptateur ; relectures de recette et imputation du juge) ; constats remis à gate-sweep, aucun commit.
- fait : e09a1ad6e perf(diagnose) — registres servis sans les champs jamais lus (plugin de build, sources intactes) : transfert −5,6 %, froid Fast 3G −130 à −174 ms ; rendu prouvé identique (Tafel complète, 715+767 détails, ⑥, Proxy 2 453 rendus) ; vérificateur : accepté. Mesure : ≈2,8 s à froid dominé par le transfert ; JSON.parse écarté (eval ×2,5). Piste déploiement : br q11 précompressé (≈ −115 Ko).
