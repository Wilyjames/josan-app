# Chantier D, triage de ma part (K14, App.jsx)

Ordre de le propriétaire du 12.10 relayé par la coordination : « corrige les tous, que rien ne reste ». Ma part exclusive : les groupes de BEFUNDE-M3-HARMONIE-GROUPES.jsonl (277 lignes) dont la cause vit dans src/legacy/App.jsx. Hors styles.js (M6) et src/modules/** (M4).

## Filtre du fichier

Sur 277 lignes, seuls deux art sont plausiblement miens : texte_tronque (3) et couleur_en_dur_en_ligne (36), soit 39 candidats. Exclus d'emblée : contraste_faible (184, annoté pour_m6 par M3 lui même, résolution de cascade), et les autres art qui touchent le harnais de test ou le back end, sans rapport avec App.jsx.

## Correction sur ce rapport même : idx0 n'est pas à moi, déjà fermé

texte_tronque, 656 occurrences, idx0, MaViewSwitch (App.jsx:3602). J'avais d'abord posé title={m.name} sur le span, en écho à korrektur_proposee de M3. Avant de committer, la lecture de src/__tests__/lauf4/harmonie-coque-menu.test.js (déjà sur le socle, fusionné chez moi avec origin/v2-socle) montre que CE défaut précis est déjà fermé, par une règle CSS plus spécifique posée dans styles.js:3284 (.side-nav .mvs-grp .side-grp-items button:not(.side-grp-h)>span), et documente EXPLICITEMENT avoir écarté la piste title={m.name} (pas de survol au doigt) au profit du recouvrement CSS. Le banc S37 (src/lib/__tests__/agenten-konf2-s37-die-tuer-des-mitarbeiter-portals.test.js:145) épingle même le <span>{m.name}</span> AU CARACTÈRE PRÈS : mon edit le faisait rougir. J'ai annulé mon edit, revérifié les deux bancs (32/32 verts). idx0 est donc une entrée PÉRIMÉE du relevé de M3 (capturé avant ce correctif) : rien à faire, et si ça l'était, ce serait styles.js, pas App.jsx. Retiré de ma part.

## Ma part confirmée, par taille décroissante

couleur_en_dur_en_ligne, famille Kpi, 328 occurrences réparties sur douze lignes (idx190 à 203, 212, 213). Kpi (App.jsx:913) pose `style={{background:c}}` ou `{{color:c}}` avec c reçu en prop ; à l'appel, App.jsx passe souvent un C.xxx (styles.js) directement, qui a déjà son jeton CSS theme aware : C.prim→var(--akzent), C.ink→var(--tinte), C.green→var(--st-ok), C.amber→var(--st-warn), C.red→var(--st-gefahr), C.slate→var(--st-neutral). Les vues Cockpit, MonatView (fonctions App.jsx natives) et Bilanz (App.jsx native) sont intégralement miennes : idx193, 194 (cockpit/monat, 64+64), idx196, 197 (bilanz, 32+32), idx212, 213 (cockpit, 8+8). idx190 (120 occ, vues diagnose+finanzen+postfach) et idx191 (80 occ, vues diagnose+durchfuehrung+finanzen) sont PARTAGÉES : seule la part « finanzen » (FinanzenView, App.jsx) m'appartient, diagnose/postfach/durchfuehrung rendent depuis des modules qui dupliquent leur propre Kpi (DiagnoseView.jsx, BaustellenPostfach.jsx, DurchfuehrungBoard.jsx). Je ne corrige que mes appels.

couleur_en_dur_en_ligne, famille geld-banner/fns (plan, DispoFalte), 76 occurrences (idx204, 206, 207, 208, 221, 222, 223, 224). DispoFalte est importé d'un module (einsatzsteuerung/DispoFalten.jsx), mais c'est un simple tiroir : le contenu geld-banner et ses span.fns sont écrits en JSX directement dans App.jsx (lignes 10931 à 11160), vérifié par grep, le module ne porte aucune de ces classes. C.slate par référence déjà propre pour l'essentiel ; une ligne (App.jsx:10933) pose un hex nu #8894A2 jamais tokenisé, déjà nommé bug par un commentaire du même fichier (App.jsx:3115) pour un autre endroit déjà corrigé en 05.09 (l'écran « Lädt … », passé depuis à la classe .laedt). J'avais proposé var(--tx-muted) ; la coordination a d'abord accordé, puis tranché l'inverse une fois ma propre règle du témoin contraire rapprochée du cas (#8894A2 ne duplique AUCUN C.xxx nommé) : reste en l'état, non touché.

couleur_en_dur_en_ligne, famille antrag (Antraege, App.jsx:12704), 40 occurrences (idx210, 215, 216). ANTRAG_META (App.jsx:12689) pose déjà c:C.blue/C.red/C.lilac/C.amber/C.green, pas des hex dupliqués mais des références au même C que styles.js : blue, red, amber, green ont un jeton (var(--st-info/--st-gefahr/--st-warn/--st-ok)), lilac n'en a aucun et reste une couleur de catégorie motivée (gespraech), non touchée.

couleur_en_dur_en_ligne, SpeicherView/Stammdaten, bouton rouge d'effacement, 16 occurrences (idx211). App.jsx:14509 (« 🗑 Alle empfangenen Uploads löschen », vues speicher/stamm) et App.jsx:17107, deux boutons `style={{color:C.red}}`, référence déjà propre, rien à tokeniser : tranché par M4. Sa note, consignée ici : si le contraste de C.red sur un fond sombre s'avérait mauvais un jour, ce serait un choix de TEINTE à refaire (la famille des valeurs, chez M6), pas une tokenisation chez moi.

couleur_en_dur_en_ligne, KontoView, 8 occurrences (idx217). App.jsx:17529, `style={{color:C.slate,...}}`, référence déjà propre.

couleur_en_dur_en_ligne, bst-days, 8 occurrences (idx218). Le `Neg` de FinanzenView (App.jsx:16761), `style={{color:v>=0?C.green:C.red}}`, référence déjà propre ; aucune classe existante ne couvre ce motif signe +/− comme .wchip le couvrait pour les pastilles (vérifié, pas supposé).

Total ma part nette (hors idx0 retiré, hors parts partagées à recouper au fil des commits) : environ 452 occurrences sur onze groupes distincts.

## Confirmé hors ma part

idx192, 198, 199, 200, 202, 203 (Kpi, vues datencenter/matverfolgung/durchfuehrung/ln) : modules (DatencenterView.jsx, MaterialVerfolgung.jsx, DurchfuehrungBoard.jsx, LnManagementView.jsx), chacun avec sa propre copie de Kpi. idx195 (postfach) : BaustellenPostfach.jsx, module. idx219 (kf-chip, diagnose) : DiagnoseView.jsx, module, vérifié par le data-anker dg.pruefungen qui n'existe que là. idx205, 220 (#geo-lauf) : GeoLauf.jsx, module, aucune occurrence du sélecteur dans App.jsx. idx123, 126 (texte_tronque, datum-anzeige/datum-feld) : src/components/DatumFeld.jsx, composant partagé, ni App.jsx ni modules.

idx209, 214 (msg-toolbar/tchip, mi-dot) : le marqueur est bien du JSX d'App.jsx, mais la couleur vient de TOPIC_C (src/lib/roles.js:1008), une palette à six teintes par sujet de message, sans rapport avec les jetons de styles.js (une seule coïncidence, material=lilac). Une vraie couleur de donnée, par sa source hors de mon fichier : je la laisse non corrigée, à moins que la coordination préfère que je la motive quand même puisque l'appel vit chez moi.

idx189 (628 occ, le bandeau « ⚠ STAGING · TEST », position fixed bas droit) : ni App.jsx ni un module, ni styles.js. Construit en DOM brut dans src/main.jsx:28-44, hors React. Sa couleur rgba(138,81,25,.88) est exactement C.amber en rgba. Ni M4 ni M6 ni moi : à assigner.

## Relecture décisive, avant de committer quoi que ce soit

M3-SOMBRE-RESPONSIVE.md le dit en toutes lettres : « 3 541 lignes brutes → 188 défauts distincts + 37 constats INFO + 51 d'un autre ordre », et le tableau des 188 se lit contraste sous WCAG AA (184) plus texte tronqué (3) plus console (1). couleur_en_dur_en_ligne (36, klasse INFO partout dans mes douze groupes, vérifié champ par champ) correspond aux 37 constats INFO, PAS aux 188 défauts que l'ordre de le propriétaire vise. Et sur la famille texte_tronque (les 3 du tableau, idx0/123/126), aucune n'est à moi : idx0 est déjà fermée (styles.js), idx123 et idx126 sont DatumFeld.jsx, un composant partagé.

Et le précédent du jour même tranche la question que je m'étais posée pour la famille Kpi : src/modules/einsatzsteuerung/__tests__/harmonie-m3-jeton-au-lieu-du-hex.test.jsx (déjà sur le socle) montre que le remède établi pour couleur_en_dur_en_ligne n'est pas de rendre la couleur theme aware (var(--jeton)), c'est de retirer un HEX LITTÉRAL DUPLIQUÉ au profit de la référence C.xxx déjà existante, en laissant le rendu inchangé à l'écran (« l'écran ne change pas, la source le dit autrement »). Vérifié ligne par ligne : tous mes appels confirmés (Kpi, ANTRAG_META, DispoFalte, SpeicherView/Stammdaten, KontoView) utilisent DÉJÀ C.prim/C.red/C.amber/C.green/C.blue/C.ink/C.slate par référence, jamais un hex retapé. Rien à retirer. Le seul hex littéral que j'ai trouvé, App.jsx:10933 (#8894A2), ne duplique AUCUN C.xxx nommé : par la règle du même banc (« témoin contraire : proches mais pas égales, restent en dur, ce n'est pas un oubli »), il reste aussi en l'état.

Conclusion de cette relecture, avant l'exception trouvée ensuite : ma part, sous la doctrine déjà posée aujourd'hui, est quasi vide par simple référence C.xxx déjà propre.

## L'exception trouvée en lisant le code, pas le relevé : la famille wchip

Le relevé de M3 ne cite qu'une ligne (idx201, bst-card/bst-h/wchip, FinanzenView), mais sa VRAIE forme, lue directement dans App.jsx, n'est pas une référence C.xxx : `style={{background:"#E9F3EA",color:C.green}}`, un hex NU, jamais nommé dans C. Onze appels portent ce même hex nu (ou son jumeau bleu `"#E7EEF6"`) dans LNView.stChip, FinanzenView et MaPlan. Et le fichier porte déjà, depuis le 05.09.2026 (App.jsx:6322-6325), le remède nommé pour CE défaut exact au même endroit : « ce jeton portait son vert EN LIGNE... donc aucun pendant sombre... .wchip green est le jeton vert de la maison, et il a ses deux thèmes. » Deux endroits du fichier (MaPlan:20486/20488) portaient même déjà la moitié du geste. Corrigé (les onze appels passent à `className="wchip <couleur>"`, classes déjà theme aware dans styles.js), banc dédié à 5 cas, committé et poussé (cb3217afa) sur lauf4-harmonie-app.

## Arbitrage reçu de la coordination, et motivations INFO closes

① Famille Kpi (idx190, 191, 193, 194, 196, 197, 212, 213) : mes appels sont au jeton C.xxx par référence, pas un hex dupliqué. Même règle que celle déjà rendue à M4 sur les Kpi des modules : couleur de donnée motivée, classe INFO, zéro code. Je ne corrige que mes propres appels (FinanzenView pour idx190/191) et ils se motivent comme les autres.

② Famille geld-banner/fns (idx204, 206, 207, 208, 221, 222, 223, 224), famille antrag/ANTRAG_META (idx210, 215, 216), SpeicherView/Stammdaten (idx211), KontoView (idx217), bst-days (idx218) : même motivation, référence C.xxx déjà propre, classe INFO, zéro code.

③ App.jsx:10933 (#8894A2) : reste en l'état. Tranché en deux temps par la coordination, d'abord accordé sur ma première lecture, puis refusé une fois ma propre règle du témoin contraire (une couleur proche mais pas égale à un jeton nommé reste en dur, ce n'est pas un oubli) rapprochée du cas : #8894A2 ne duplique AUCUN C.xxx nommé. Non touché.

④ idx209, 214 (TOPIC_C, src/lib/roles.js:1008) : couleur de DONNÉE par construction, une palette à six teintes par sujet de message, zéro code chez moi. Instruit, pas corrigé.

Le fond n'est pas celui que la règle déclare en premier, c'est celui que la cascade rend vraiment : résolu avec l'instrument de la maison (`src/__tests__/_kaskade.js`, le même moteur postcss que M6, jamais une lecture au grep), en remontant la pile d'ancêtres de `.tchip i` (App.jsx:13280, html > main.content > div > div.msg-toolbar.no-print > button.tchip > i) et de `.mi-dot` (App.jsx:13334, ... > button.msgs-item > span.mi-meta > i.mi-dot) jusqu'au premier fond opaque. Les deux rendent le même résultat, au même niveau (le bouton lui-même, rien en dessous n'est transparent) : `.tchip`/`.msgs-item` non sélectionnés gagnent avec #fff en clair, et `[data-theme=dark] .tchip`/`[data-theme=dark] .msgs-item` avec #1B222D en sombre. Le ratio WCAG 1.4.11 (non-text, seuil 3:1, pas 4,5:1 : ce sont des points de couleur, pas du texte), luminance relative calculée sur ces deux fonds résolus :

| teinte | hex | clair sur #fff (résolu) | sombre sur #1B222D (résolu) | voisine la plus proche (écart de teinte) |
|---|---|---|---|---|
| allgemein | #31598A | 7,18:1 | 2,23:1 (sous le seuil) | material, 56° |
| problem | #8B1E1E | 9,12:1 | 1,75:1 (sous le seuil) | kraftstoff, 25° ; puis lohn, 42° |
| lohn | #8F7434 | 4,45:1 | 3,59:1 | kraftstoff, 17° |
| kraftstoff | #B45A1B | 4,75:1 | 3,36:1 | lohn, 17° |
| material | #5B3E7A | 8,70:1 | 1,84:1 (sous le seuil) | allgemein, 56° |
| ln | #2F6B33 | 6,42:1 | 2,49:1 (sous le seuil) | allgemein, 89° (la moins exposée des six) |

Quatre des six (allgemein, problem, material, ln) ratent le seuil non-text en sombre sur leur fond résolu ; lohn et kraftstoff passent de peu. Le clair est intact partout. La colonne des voisines vient de la teinte HSL de chaque hex (écart d'angle, le canal qui sépare des catégories mieux que la clarté) : lohn et kraftstoff sont le couple le plus proche de toute la palette (17°, à peine 3 points de clarté d'écart), et problem tombe dans le même quart chaud (0° à 42°) que les deux. Si M6 éclaircit allgemein ou material pour passer le seuil en sombre, l'une ne doit pas glisser vers l'autre (56° d'écart aujourd'hui, leur clarté est déjà quasi égale) ; si problem est éclairci, il ne doit glisser ni vers kraftstoff ni vers lohn. ln est la teinte la plus isolée (89° de sa plus proche voisine) : le moins de contrainte de voisinage pour sa correction. L'arbitrage de SENS (ces six catégories doivent rester mutuellement reconnaissables à l'écran, pas seulement chacune lisible sur son fond) revient à le propriétaire, sur cette table.

## Addendum TOPIC_C : les fonds SÉLECTIONNÉS, même format, pour que M6 pose les valeurs en une fois

Demandé par la coordination : le cas du quotidien est justement l'élément qu'on vient de choisir (`.tchip.on` dans le filtre, `.msgs-item.on` le fil ouvert dans la liste), donc son fond compte autant que le fond par défaut. Même méthode, même instrument (`_kaskade.js`), zéro code.

`.tchip.on` résout à une couleur opaque directement dans les deux thèmes (pas de translucidité) : #1A2738 (C.ink) en clair, #B0893C (C.prim) en sombre. `.msgs-item.on` est opaque en clair (#F4EBD6, C.primPale) mais SA PROPRE règle sombre pose `rgba(194,154,75,.14)`, translucide : le résolveur remonte alors à l'ancêtre qui peint (`.msgs-list`, #1B222D) et compose les deux, ce qui rend #323331, un gris-charbon presque confondu avec le fond de la page (14 % d'opacité seulement).

| teinte | hex | tchip.on clair (#1A2738) | tchip.on sombre (#B0893C) | msgs-item.on clair (#F4EBD6) | msgs-item.on sombre (#323331, composé) |
|---|---|---|---|---|---|
| allgemein | #31598A | 2,10:1 (sous le seuil) | 2,22:1 (sous le seuil) | 6,05:1 | 1,77:1 (sous le seuil) |
| problem | #8B1E1E | 1,65:1 (sous le seuil) | 2,82:1 (sous le seuil) | 7,69:1 | 1,39:1 (sous le seuil) |
| lohn | #8F7434 | 3,39:1 | 1,38:1 (sous le seuil) | 3,75:1 | 2,85:1 (sous le seuil) |
| kraftstoff | #B45A1B | 3,18:1 | 1,47:1 (sous le seuil) | 4,01:1 | 2,67:1 (sous le seuil) |
| material | #5B3E7A | 1,74:1 (sous le seuil) | 2,69:1 (sous le seuil) | 7,33:1 | 1,46:1 (sous le seuil) |
| ln | #2F6B33 | 2,35:1 (sous le seuil) | 1,98:1 (sous le seuil) | 5,41:1 | 1,98:1 (sous le seuil) |

Trois des quatre fonds sélectionnés sont en échec large : tchip.on sombre et msgs-item.on sombre ratent les SIX teintes (rien ne passe, lohn s'en approche le plus à 2,85:1), tchip.on clair rate les quatre mêmes qu'au repos (allgemein, problem, material, ln) et msgs-item.on clair, lui, passe les six sans exception (le fond pâle C.primPale porte assez de clarté pour tout le monde). Le non-sélectionné n'était donc que la moitié du problème : le sombre sélectionné est pire, pas pareil.

Les voisines par teinte restent celles de la première table (une propriété de la palette elle-même, indépendante du fond : lohn/kraftstoff à 17°, problem dans leur quart chaud, allgemein/material à 56° de clarté quasi égale, ln isolée à 89°). Toute valeur neuve que M6 pose pour un des quatre fonds sombres (où presque rien ne passe) doit donc satisfaire les QUATRE fonds à la fois pour chaque teinte, ou sinon donner à chaque teinte une déclaration PAR fond (ce que la feuille sait déjà faire, le `--tc` custom property du tchip s'y prêterait), et respecter ces mêmes voisinages dans les deux cas. Zéro code ; roles.js et styles.js non touchés.

## Addendum TOPIC_C, deuxième reprise : les cinq emplacements, et le verdict fond ou pont

Deux demandes de M6, relayées par la coordination. Les deux tables précédentes n'en couvraient que deux (`.tchip i`, `.mi-dot`) sur cinq : `src/legacy/App.jsx:13279, 13280, 13334, 13361, 20882`.

Les trois manquants. 13279 pose déjà `style={{"--tc":TOPIC_C[t]}}` sur le bouton `.tchip` lui-même, à côté du point qui, lui, est couvert depuis la première table. Vérifié : `--tc` n'apparaît NULLE PART dans styles.js (zéro occurrence), une variable morte, un pont commencé et jamais fini côté feuille. 13361 (MsgsView, le fil Dispo) et 20882 (MaPlan, le fil Mitarbeiter) sont le MÊME motif, `<i className="topic-chip" style={{background:TOPIC_C[msgTopic(m)]}}>{TOPICS[...]}</i>` : ici TOPIC_C n'est pas un point, c'est le FOND d'une étiquette qui porte son propre texte. `.topic-chip` (styles.js:1134) pose `color:#fff`, une seule déclaration, aucune reprise sombre, et le fond EST TOPIC_C[t] lui-même (pas de cascade à remonter, le chip peint sa propre couleur). Le seuil applicable est donc le TEXTE (4,5:1, pas 3:1, ces trois lettres ne sont pas un point) :

| teinte | hex | texte blanc sur son propre fond, les deux thèmes (aucune dépendance au thème ici) |
|---|---|---|
| allgemein | #31598A | 7,18:1 |
| problem | #8B1E1E | 9,12:1 |
| lohn | #8F7434 | 4,45:1 |
| kraftstoff | #B45A1B | 4,75:1 |
| material | #5B3E7A | 8,70:1 |
| ln | #2F6B33 | 6,42:1 |

Les six passent, dans les deux thèmes, sans exception : .topic-chip porte sa propre couleur et n'a jamais besoin du fond d'un ancêtre ni d'une reprise sombre. Rien à instruire ici, les cinq emplacements sont désormais couverts.

Le verdict demandé, fond menteur ou pont validé. Les deux diagnostics coexistent, chacun à son endroit, et la preuve est dans la FORME de l'échec, pas son ampleur :

`.tchip.on` (le chip sélectionné) rate les QUATRE MÊMES teintes (allgemein, problem, material, ln) dans LES DEUX THÈMES : 2,10 et 2,22 ; 1,65 et 2,82 ; 1,74 et 2,69 ; 2,35 et 1,98. Un défaut qui rate pareil en clair ET en sombre n'est pas un défaut de THÈME, c'est un défaut de FOND : C.ink et C.prim sont de mauvais fonds pour un point d'accent, dans n'importe quel thème. C'est le motif « fond menteur » exactement comme dit : la correction porte sur le fond de l'état sélectionné du chip, pas sur les six teintes.

`.tchip i` et `.mi-dot` au repos, et `.msgs-item.on` sélectionné, montrent la forme INVERSE : le clair passe (au repos, les six, largement ; `.msgs-item.on`, les six aussi, 3,75 à 7,69) et SEUL le sombre rate (quatre teintes au repos, les six sur `.msgs-item.on`). Un défaut qui ne rate QUE d'un côté est un défaut de THÈME : la valeur manque sa variante sombre, elle ne ment pas sur le fond. C'est le motif du PONT, et il est à moitié posé : `--tc` existe déjà sur `.tchip` (13279), prêt à porter une dérivation `color-mix()` côté feuille pour ce point et pour `.mi-dot` s'il reçoit la même variable. `.msgs-item.on` sombre reste un cas à part à armer pareillement (son fond composé, #323331, est translucide et spécifique à cet endroit : la variable qui porterait sa teinte devrait être posée au même geste que `--tc`, sur le même élément qui choisit la couleur).

Donc, net : PAS un seul monde pour les cinq emplacements. Le chip sélectionné (`.tchip.on`) demande une correction de FOND, chez M6, sans toucher aux six teintes. Les points au repos et le fil ouvert sélectionné demandent le PONT (`--tc` ou son équivalent, posé en JS sans logique de thème, dérivé en sombre par `color-mix()` côté feuille), M3 mesurant le pourcentage une fois la formule choisie. `.topic-chip` ne demande rien. Zéro code posé par moi dans ce dossier ; roles.js et styles.js non touchés.

⑤ idx189 (bandeau STAGING, src/main.jsx, 628 occ) : attribué à M4, non touché.

⑥ idx0 (MaViewSwitch, side-nav/mvs-grp, 656 occ) : entrée périmée du relevé, déjà fermée ailleurs (styles.js:3284), reste non touchée.

## Clôture

Ma part du chantier D est close à cb3217afa : un seul groupe corrigé (wchip), tout le reste motivé en classe INFO sans code, par la même règle qui a fermé le groupe wchip (hex nu dupliqué se retire, référence déjà propre se motive).
