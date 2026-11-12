# LAUF 4 · lot M3 · LE SOMBRE ET LE RESPONSIVE — l'ampleur, mesurée

Ordre de le propriétaire du 12.10 : « tt ce qui se fait doit etre responsive et adapter a tt type d ecran » et « le dark mode qui doit etre corriger et optimiser pour tt lapplication ».

**Échantillon mesuré** : 8 vues (einsatzleiter), **4 largeurs × 2 thèmes**, volets ouverts — 108 mesures, aucune écriture. Le thème se pose sans rien écrire : l'app lit son réglage dans `localStorage` (`josan:anzeige`, `src/lib/geraete-schluessel.js:27`), jamais en base. Chaque ligne porte le thème **demandé** et le thème **posé** ; l'auditeur crie si les deux diffèrent, et il ne l'a jamais fait.

## LE BALAYAGE EST CLOS — les chiffres définitifs

**875 mesures** sur **76 écrans** (les 68 vues de l'inventaire plus les P5 atteignables), aux quatre largeurs : **338 en clair, 338 en sombre**, et 199 lignes « sans thème » qui sont les mesures de mise en page d'avant ce chantier (elles ne sont comptées ni en clair ni en sombre). 466 mesures avec défaut, 377 OK, 32 hors menu. Aucune écriture.

**3 541 lignes brutes → 188 défauts distincts** + 37 constats INFO + 51 d'un autre ordre.

| | nombre |
|---|---|
| contraste sous WCAG AA | **184** |
| texte tronqué | 3 |
| console | 1 |
| **propres au SOMBRE** | **52** |
| propres au clair | 127 |
| dans les deux thèmes | 8 |
| par gravité | 78 francs (< 3) · 74 nets · 32 limites |
| **illisibles (ratio < 1,6)** | **18, dont 17 au sombre seul** |
| portant leur entrée dans `styles.js` | **105** |

**Dix-huit éléments sont illisibles, pas « peu lisibles ».** Un ratio de 1 veut dire que le texte a *exactement* la couleur de son fond. Dix-sept des dix-huit ne le sont **qu'en sombre**. Les pires : `button.on` (« 📅 Kalender ») à **1,00** avec huit déclarations concurrentes, `span.mp-l` (« November 2026 ») à 1,17 avec une seule, `div.antrag-d` (« Krank 2026-09-26 ») à 1,34 sur 36 occurrences.

**Un fait que je n'attendais pas, et qui mérite votre arbitrage : le thème CLAIR porte plus de défauts que le sombre** — 127 contre 52. L'ordre du 12.10 mettait le poids sur le sombre, et c'est justifié pour la gravité (17 des 18 illisibles y sont), mais pas pour le nombre. Mon explication, à vérifier par M6 : le sombre a été travaillé, donc il a des règles `[data-theme=dark]` qui rattrapent des tons que le clair laisse tels quels. Les 32 « limites » (à moins de 5 % du seuil) sont presque toutes en clair.

## Les trois causes du sombre, nommées — et elles ne se corrigent pas pareil

**(a) Une couleur en dur qui gagne, sans variante sombre.** `src/styles.js:419` pose `.sec-sub{color:var(--tx-muted)}`, puis **`styles.js:2041` repose `.sec-sub{color:#5F656F}`** — déclarée après, elle gagne (le piège que M6 a nommé sur `.ja-pille`), et aucune règle `[data-theme=dark]` ne la reprend. En sombre, ce gris reste : **ratio 2.72**.

**(b) Une couleur figée au build par une constante JS.** `styles.js:919` pose `.mp-l{color:${C.ink}}`, et `C.ink` vaut `"#1A2738"` (`styles.js:8`) — une constante JavaScript, pas une variable CSS. Elle ne peut donc pas changer avec le thème : en sombre, du presque-noir sur fond sombre. **« November 2026 » sort à ratio 1.17** — le pire de l'échantillon, à la limite de l'invisible.

**(c) Une variante sombre présente, mais trop pâle.** `styles.js:1545` : `[data-theme=dark] .fns, .muted, .mc-k, .mc-kollegen{color:#8D99A8}`. La règle existe et elle est faite exprès ; son ton est seulement trop faible sur le fond sombre : **ratio 2.72**. Celle-là se règle en changeant une valeur, pas en ajoutant une règle.

Les trois sont dans `styles.js`, donc corrigeables **là où la règle est fausse**, sans recouvrement.

## Ce que l'instrument garantit, et ce qu'il ne juge pas

`controle-mesure.mjs` fabrique **douze défauts** dans une vraie page et exige que la mesure les voie, puis repose **six pièges** et exige qu'elle se taise : **12 VU, 6 MUET**, rejoué après chaque changement. Le contraste est le ratio WCAG AA calculé contre le fond **effectif**, remonté jusqu'au premier ancêtre opaque ; le seuil suit la taille et la graisse (4,5 ; 3 pour un gros texte).

**Deux essais ont raté au premier jet, et c'est ce qui a corrigé l'instrument** : mon plafond de douze coupait dans l'ordre du DOM, donc il gardait les premiers et non les pires — `/plan` en clair porte déjà 20 contrastes sous le seuil, et l'essai fabriqué n'entrait plus dans la liste. On collecte désormais tout, on trie par gravité, on garde les douze pires **et** on dit le compte entier.

**L'indécidable est compté, jamais déclaré vert** : un texte sur image de fond ou sur fond semi-transparent n'a pas de contraste calculable. `/plan` en porte **70**. Ils ne sont ni verts ni rouges, et la ligne dit pourquoi.

## Les couleurs en dur hors variables (étape 3 de l'ordre)

Relevées même sans défaut visible : **804 fichiers lus, 27 en portent, 216 occurrences**. Triées plutôt que livrées en bloc — **176 à l'écran** (classe B), **40 mises à part** (INFO) avec leur motif : un QR doit rester noir sur blanc, un gabarit de document qui sort de l'app n'a pas de thème, un fichier de libellés porte du texte et non du style. Les deux plus chargés : `src/AuthGate.jsx` (75) et `src/legacy/App.jsx` (67). Détail : `BEFUNDE-M3-FARBEN-HART.jsonl`.

## Deux écarts avec la consigne, dits franchement

**Les outils cités ne sont pas les miens.** `avantApres`, `ueberAlleBreiten`, l'« ancre figée », le résolveur de cascade : vérifié, ils n'existent pas chez moi. Ce sont ceux de **M6** — qui m'avait demandé mes sélecteurs *pour* son résolveur. L'exclusion des éléments lecteur d'écran, elle, est bien à moi : écrite le 12.10 sur sa remarque.

**Mon paquet 1 n'a rien corrigé, et c'était la règle.** Mes rapports portent « M3 ne corrige pas : l'audit et la correction sont deux mains », ce que la coordination avait validé (« M6 corrige module par module sur ta liste »). Je n'ai donc ni banc de cascade ni expérience de la réécriture de règles. La mesure, elle, est mon métier et elle avance. **Pour la correction, il faut trancher** : soit M6 corrige sur cette liste comme jusqu'ici, soit ce rôle me passe — et alors je demanderai son banc de cascade à M6 plutôt que d'en improviser un.
