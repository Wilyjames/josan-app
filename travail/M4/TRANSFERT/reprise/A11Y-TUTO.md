# REPRISE — couloir A11Y-TUTO (compte M4 → M6)

Écrit le 14.11.2026 à 17:21Z (`date -u`). Construit sur les LIGNES DU REGISTRE, pas de mémoire : chaque item ci-dessous cite la ligne qui le définit. Couloir : les composants de dialogue hors App.jsx, `src/modules/gemeinsam/barrierefrei.js`, `src/lib/tutorial/*`, plus le couloir C-CSS repris le 14.11 à 09:59Z.

## 1. Les items, ligne par ligne

### J1 — `travail/M4/plan/PLAN-2-DROITS-SERVEUR.md` l.155
« T31 : fenêtres et boutons "fermer" utilisables au clavier et au lecteur d'écran » (train 41).
**RENDU** — branche `m4/t41-a11y-1114` **@da3aeb8841** (J1 ① @49aa948d99, ② @0805d9f9fc).
Contenu : `src/lib/dialogFokus.js` neuf (`fokussierbare`, `dialogFokus`, `dialogTab`, `dialogA11y`), porté par `barrierefreiAn()` (`ui:barrierefrei`, AUS = `{}` donc HTML d'aujourd'hui) ; 26 remplacements purs dans 11 composants (Bestaetigen, GlobalSearch, MaSearch, BaustellenPostfach, DokumentPruefDialog, DokumentWaehler, FahrzeugProtokollSheet, FuhrparkBereich, MaterialAktionSheet, MaterialMaBereich, MaterialScan) ; banc `src/lib/__tests__/t31-dialog-fokus.test.js` réécrit, 10 verts.
Les 9 lignes App.jsx sont au dépôt `travail/M4/lignes/T41/J1.txt` (13, 3208, 3610, 12229, 12238, 13932, 16071, 20457, 20459) et sont POSÉES dans le candidat 41 par `d9c0e7cda9`.
**Prochaine étape** : rien de ma part. Le banc porte une liste `EN_ATTENTE` de 8 emplacements qui attendent leurs lignes à jeton — `DatencenterView.jsx` 842/846/887/891 et `MaPlan.jsx` 762/763/778/780 — avec une assertion qui interdit à cette liste de grandir ou de nommer un autre fichier. Quand ces lignes seront posées, retirer les entrées correspondantes.

### J3 — PLAN-2 l.157 ; registre `TRAIN-40.txt` l.51 (P3 P35) et l.42 (P3 P26)
« Cibles : fil d'Ariane 17,8 → 24 px ; champs et petits gestes du bureau à 44 px » (train 40).
**RENDU** — **@21876073a5**, sur `m4/t40-a11y-1114` **@785a192d4a** (avec P36).
**DOUBLON SIGNALÉ ET CONFIRMÉ** : J3 = P26 + P35 du couloir C-CSS. Un seul écrivain, le même.

### J4 — PLAN-2 l.158 ; registre `TRAIN-42.txt` l.72 (P3 P104)
« Panneau "Alles zur Schicht" : focus dans le dialog et rendu au bouton ; fermeture par Échap et par le fond » (train 42).
**RENDU** — J4 **@7f88371b03**, P104 **@f6d2006247**, sur `m4/t42-a11y-1114` **@951e0e35b0**.
`src/modules/maHeute/components/HeuteKarten.jsx` : 158 lignes avant comme après ; réemploi de `sheetOeffnen` (`src/modules/ma-design/sheetFokus.js`, NON modifié) ; banc neuf `maHeute/__tests__/j4-alles-zur-schicht-a11y.test.jsx`, 6 verts (AUS sans tabindex, EIN tabindex -1, Échap et fond prouvés sur la source).
**DOUBLON SIGNALÉ** : J4 = la part « panneau (focus, Échap) » de P104.

### J5 — registre `TRAIN-40.txt` l.32 (P2 J5)
« Tutoriel : les 13 chapitres qui pointaient vers un élément absent sont corrigés » (train 40).
**NON FAIT — AUCUN COMMIT DE MOI.** C'est le seul item de mon couloir que je n'ai pas ouvert : les trains 40-42 ont été pris par les rouges et les épingles. Rien n'est à défaire, rien n'est en cours.
**Prochaine étape pour la reprise** : partir de `m3/tutorial-13-39-1113 @58fdd91534` (source citée par PLAN-2 l.159, qui remplace `a/mod-tutorial-1111 @aa7ba1d191`, WIP), couloir `src/lib/tutorial/kapitel/*` + `modules/tutorial`. Vérifier d'abord si le gel 39 ou un train suivant l'a déjà absorbé : je ne l'ai pas vérifié.

### C-CSS P26 — registre `TRAIN-40.txt` l.42
« HOTFIX-ECRANS bureau lot 3 : champs et petits gestes à 44 px » (train 40, colonne clé « — » : correction voulue, sans interrupteur).
**RENDU** — rouge n°1 **@edd793c20d**, branche `m4/t40-a11y-ziele44-1114`. Une seule ligne : `.sx-link` retiré de la règle de `src/styles/bueroEcrans.js` l.55, avec le commentaire qui dit pourquoi (ce lien appartient déjà à la clé `smart.ziele_44`).
Accepté par M4 le 14.11 à 15:31Z, **sous condition** : contrôle visuel des 7 autres cibles de P26 (390 et 1440 px, clair et sombre, 0 défaut) avant le gel du 40, par la fenêtre qui mesure les écrans. Ce contrôle n'est pas à moi et n'est pas fait à ma connaissance.

### C-CSS P31 — registre `TRAIN-40.txt` l.47
« Sonde "15 fils × 390/820/1440 sans débordement" ».
**ABSENT du candidat 40** (@ea65521fc4), mesuré en lecture seule le 14.11 à 17:15Z : « 15 fils » et « 390/820/1440 » n'apparaissent que dans des `RAPPORT-*.md` à la racine ; aucun banc, aucun script, aucune sonde dans `src/`. Jamais écrit par moi. Sans porteur nommé.

### C-CSS P35 — registre `TRAIN-40.txt` l.51
« Fil d'Ariane plus facile à la souris (17,8 → 24 px) ».
**RENDU** dans J3. `src/modules/navigation/NavFaden.jsx` : SEULE la ligne 13 est remplacée (ajout de `import "./navFadenCibles.css";`). Les lignes 20-31 de la branche source ont été volontairement NON reprises : elles sont plus vieilles que le gel.

### C-CSS P36 — registre `TRAIN-40.txt` l.52
« "Gemeldet als" à 390 px : équipe du Kasten en 2 colonnes, `.nwahl-refus` borné ».
**RENDU** — **@785a192d4a**. `src/styles/refonte/dispo.js` : +13 lignes, `@media screen and (max-width:420px)`, `.k2-team` en 2 colonnes.
Une ligne de `styles.js` va avec : dépôt `travail/M4/lignes/T40/P36.txt` (l.14305). **La fiche du lot disait que cette ligne était « identique au gel » : c'est FAUX**, je l'ai mesuré et signalé — d'où le dépôt.

### C-CSS P87 — registre `TRAIN-41.txt` l.117
« Grand écran ≥ 1600/1920/2400 (échelle, Cockpit 8 tuiles) ; tactile (cibles 44 px, Kosten-Inventar empilé, Schicht-Tür 39 px, MA-Welt) » (train 41, C-CSS + jeton).
**RENDU** — branche `m4/t41-a11y-p87-schalter-1114` **@e592a16743** (3 commits : aea85968c1 le portail, 31335f791b la fiche + le poseur, e592a16743 la décision inscrite). La feuille elle-même est aussi sur `m4/t41-a11y-1114` @da3aeb8841 (@da3aeb8841 = P87 d'origine).
Contenu : `src/styles/responsive-gesamt.js` (282 lignes), dont les 51 lignes de sélecteurs sont TOUTES portées par `html[data-r311]`, `@media` et `@container` compris ; clé neuve `ui:responsive_gesamt` avec sa fiche `docs/schalter/ui-responsive-gesamt.md` ; `src/styles/responsiveGesamtSchalter.js` (le seul poseur) et `src/styles/responsiveGesamtStart.js` (l'import à effet de bord). Bancs : `src/__tests__/r311-responsive-gesamt.test.js` 18 verts, `src/__tests__/p87-poseur-r311.test.js` 7 verts.
**AUS = le rendu d'aujourd'hui, prouvé au navigateur** : gabarit du gel seul / gel + feuille sans l'attribut / gel + feuille avec l'attribut, en 1920×1080, 1024×768, 390×844, 320×568 → identique au gel sous AUS sur les quatre tailles, différent avec l'attribut.
**Prochaine étape** : l'assembleur pose TROIS lignes déposées — `T41/P87.txt` (`styles.js` l.7 et l.21439) et `T41/P87-main.txt` (`src/main.jsx` l.59, ancienne prise sur @64bed1b133). Tant qu'elles ne sont pas posées, personne ne pose l'attribut et la feuille dort : c'est l'état voulu. L'allumage de la clé est un geste séparé, avec verrou, après le train 43, et demande le contrôle d'écran listé dans la fiche.
**Tranché, ne pas rouvrir** : la variante « pose synchrone » (clé dans `GEMERKTE_SCHALTER`, lecture par `schalterAnGemerkt`) = **NON au 41** (M4, 16:25Z) ; elle part aux TROUS, à revoir après le 43. Le poseur du 41 est celui à cinq regards.

### C-CSS P88 — registre `TRAIN-41.txt` l.118
« Couleurs : 4 noms de couleurs inexistants remplacés ».
**DÉJÀ EN PROD** — mesuré et signalé. Rien à écrire.

### C-CSS P99 — registre `TRAIN-42.txt` l.67
« CSS Komm jamais écrits : toast ≥ 1440, panneau cloche en paysage, barre du bas à 568×320 et 600×960, icônes… ».
**RENDU** — sur `m4/t42-a11y-1114` **@951e0e35b0** : A @82baf915c7, (a)(a bis)(b) @59fd91e609, (c) @4f2c7bfc86, (d) @bc68980794, puis **le RETRAIT de (c) @951e0e35b0**.
8 lignes de `styles.js` au dépôt `travail/M4/lignes/T42/P99.txt`, plus `src/modules/dispoteam/komm/kommZiele.css` et son banc.
**Deux choses à savoir** : (1) la ligne du plan nomme les mauvais fichiers — le troisième fichier réellement touché est `src/modules/baustellenChat.js`, pas celui qu'elle cite ; (2) **(c) a été RETIRÉE par moi** après mesure : il n'existe aucun créneau de 72 px (`GruppenBild` est 32×32 / 36×36), et ma règle cachait en fait la tuile d'initiales à ≤ 360 px — un changement visible, non mesuré, sans interrupteur. Les deux assertions dont le sujet disparaissait ont été remplacées par une assertion de garde (`not.toContain("span.tg-bild")`), pas supprimées.
**Prochaine étape** : remesure par la fenêtre qui mesure les écrans, une fois les lignes posées — panneau cloche en paysage (667×375 et 844×390, en MA et en Zentrale) et toast ≥ 1440 dès que leur banc peut faire arriver une notification.

### P107 — registre `TRAIN-42.txt` l.75
Donnée prod, hors dépôt. Rien à coder.

## 2. Les bancs « seuls » en cours

### `m4/t41-epingles-app-1114` @36ccc4f3a4 — LIVRÉ, attend un cherry-pick de l'assembleur du 41
Cinq commits, un par banc, **bancs seuls : aucun fichier hors `__tests__`** (vérifié par `git diff --name-only`), 0 assertion retirée, 44 verts pour 6 cas rouges au départ.
1. `5c73dd0ca0` `modules/antraege/__tests__/t2a-e3-antragmodal.test.js` — deux empreintes recalculées (cbafba75a16a6b7e → aeb592c9e23040a6 ; 3781478ee724589d → a78134ee8250d420) ; cause : une SEULE ligne a bougé, App.jsx l.21920, item P3 P57 A posé par `d9c0e7cda9`.
2. `6e12089543` `modules/chat/__tests__/team-ma-t2a.test.jsx` — DEUX signatures, dont une masquée par la première : `MaChat` l.21385 (+ `start=null`) et `MaAntraege` l.21467 (+ `setAntraege=null,zumChat=null`), dépôt T41/P55.txt, même commit.
3. `f10abf07fa` `modules/ln/__tests__/agenten-konf2-S06-der-nachweis-ohne-zeile.test.js` — ancre de fin retrouvée PAR LA FORME + trois gardes ; fenêtre 343 076 → 20 627 caractères.
4. `06b24e19f8` `__tests__/doku-d123/a2-speicher-woche-geteilte-datei.test.js` — ancre suivie dans le module + garde du corps vide + garde anti-doublon.
5. `36ccc4f3a4` `__tests__/n171-belegt-war-kein-gesamt.test.js` (cas ⑥⑦) — ancre suivie + garde de borne droite + garde anti-doublon.
**Si l'assembleur a un conflit sur ces cinq bancs, c'est à ce couloir de le résoudre, sur cette branche rebasée sur la tête qu'il donne.**

### La famille des ancres perdues — le fond du sujet
`bf3d9a1ad9` (« t41 5C-R1 · VERLAUF », bloc App.jsx l.14839-14976) a **sorti `SpeicherView` d'App.jsx** vers `src/modules/dateien/SpeicherView.jsx`. `function SpeicherView(`, `const messen=async()=>{`, `const freigebenWoche=async`, `freigebenAlle`, `lnFreigabeDateien(` et le libellé « Dateien aus anderen Bereichen » n'existent PLUS dans App.jsx. Trois bancs s'y ancraient : corrigés ci-dessus.
**Restent, et ne sont pas à ce couloir** : `v10.ladewache-echter-geste` ⑦ (inventaire épinglé des écouteurs globaux de pointeur, 13 attendus / 14 trouvés ; le nouveau venu est `src/modules/todo/erinnerungsWaechter.js`, apporté par `233dc702bc`) → RAPPELS. `sim5-t6u-cascade-16` ⑨ (épingle de nombre de lignes sur `unterkunft/repository.js` : 2532 attendu, 2643 trouvé ; dérive gel 2531 → cascade 40 `ca3330b8cc` 2598 → `0806d98f5f` 2632 → `43dcda6438` 2642) → M5.C8. `w2-datenschicht` (2 cas) → **DÉJÀ ROUGE AU GEL**, et il touche `echtzeit-karte`, que la consigne interdit de faire entrer dans un lot.
`daten/fileindex-loeschwege` est **VERT** (5/5) : corrigé au 41 par VERLAUF `d1edf3ef73`. Ne pas le confondre avec n171 — je l'ai confondu une fois, voir les pièges.

### `design.klassen-existieren` — diagnostic rendu, rien posé
Rouge du 41 : `.ma-antrag-aktionen` écrite dans `src/modules/abwesenheit/components/MaAntragAktionen.jsx:22`, définie nulle part. Le fichier est créé par `00370fd0c7` (lot ma-a, P57A+P58) et la classe n'est pas définie dans sa branche source non plus. **Mais la règle existe, en ligne déposée et JAMAIS POSÉE** : `travail/M4/lignes/T41/P55-styles.txt`, `styles.js` ligne 2991, dont l'en-tête dit « Rend vert design.klassen-existieren ». Vérifié : la l.2991 du candidat est identique au caractère à l'ANCIEN du dépôt, et l'essai local (effacé, rien commis) rend le banc vert à 4/4 avec r35 toujours à 7. **À poser par l'assembleur, pas par ce couloir** (`styles.js` est à jeton et P55 n'est pas son item).

### `urgence-1410-echtzeit-ohne-ok-und-310-weg` — diagnostic rendu, correctif confié à un autre
`ee5b7dcb3e` (SOCLE, G5) a ajouté `"veraltet"` aux deux ensembles de `src/lib/storage.js` et apporté le banc `qcm/o3-veraltete-offline-eingaben` (21 verts, qui EXIGE `"veraltet"`), sans toucher l'ancien banc qui épingle les ensembles au caractère. **Retirer `"veraltet"` fermerait l'un et ouvrirait l'autre.** L'intention du vieux cas tient toujours : `"sitzung"` est absent de `HALTEGRUENDE` et présent dans `BEKANNTE_GRUENDE`. Recommandation retenue par M4, portée par l'auteur de G5 : rendre l'épingle non littérale (regex) sans retirer d'assertion.

## 3. Les branches, par `git ls-remote origin` (17:21Z)

| branche | sha | contenu |
|---|---|---|
| `m4/t40-a11y-1114` | `785a192d4a` | J3 (= P26 + P35) et P36 |
| `m4/t40-a11y-ziele44-1114` | `edd793c20d` | P26 rouge n°1 (`.sx-link`) |
| `m4/t41-a11y-1114` | `da3aeb8841` | J1 ①②, puis P87 |
| `m4/t41-a11y-p87-schalter-1114` | `e592a16743` | P87 sous interrupteur + fiche + poseur |
| `m4/t42-a11y-1114` | `951e0e35b0` | J4, P104, P99 A/a/a bis/b/d, retrait de (c) |
| `m4/t41-epingles-app-1114` | `36ccc4f3a4` | les 5 bancs d'épingles |

## 4. Les pièges — ce qui coûte une heure si on ne le sait pas

1. **`styles.js` : les lignes 6 et la dernière non vide sont ÉPINGLÉES** par `src/__tests__/r35-tablet-touch-und-satzmatrix.test.js` ⑥ (regex ancrée sur la l.6 ; la dernière ligne non vide doit être exactement `` `+TABLET_CSS+QUALITAET_CSS; ``). D'où les lignes 7 et 21439 pour P87. Et **un import ajouté à la fin de la l.7 se retrouve APRÈS le commentaire `// B-04 v2`, donc commenté** : `ReferenceError` au banc. Il faut l'insérer AVANT le commentaire.
2. **`styles.js` n'a plus 21440 lignes** : le candidat 41 en a 21441. Toujours recompter avant de déposer une ligne par son numéro.
3. **`var(--x)` sans repli est invalide hors du bloc `@media` qui définit `--x`** — toute la déclaration tombe, silencieusement. C'est ce qui rendait mon P99 (d) mort : `--mobbar-raum` n'est défini que sous `max-width:430px`, et un `calc()` qui le lisait sans `var(--mobbar-raum, 0px)` ne faisait rien au-dessus de 430 px.
4. **`schalterAn` lit une carte remplie APRÈS le démarrage** (`src/data/backendFlag.js`, `ladeKonfig` asynchrone, cache de 5 min). À l'instant d'un import, la carte est nulle et TOUTE clé vaut AUS, même allumée. Un poseur qui ne regarde qu'une fois est éteint à chaque démarrage à froid — et son banc est vert, parce qu'un banc pose la carte lui-même (`_readFromFuerBank`). C'est pour cela que le poseur de P87 regarde cinq fois, sans boucle.
5. **Un banc qui découpe App.jsx par `indexOf("…")` sans garde est un piège à vert.** Deux formes : l'ancre manquante rend `-1` et `slice(debut, -1)` étend la fenêtre jusqu'à la FIN DU FICHIER (S06 : ×16,6, les assertions positives peuvent passer sur du code étranger) ; ou l'extracteur rend la CHAÎNE VIDE et toute assertion NÉGATIVE passe gratuitement (a2-speicher). Toujours ajouter la garde, jamais numérique.
6. **Lancer les bancs UN PAR UN avant d'attribuer un rouge.** J'ai attribué les cas ⑥⑦ au mauvais fichier (`fileindex-loeschwege` au lieu de `n171-belegt`) parce que je les avais lancés ensemble ; corrigé de moi-même, mais une consigne était déjà partie dessus.
7. **Toujours vérifier une fiche de lot avant de s'y fier.** Deux se sont révélées fausses à la mesure : P36 (« ligne identique au gel » — elle ne l'était pas) et P87 (les lignes proposées cassaient r35).
8. **Un « P30 » dans un message de commit n'est pas forcément le P30 du registre.** `3ac6044c5e` (« t40 L6+P30 · RAPPELS ») ne touche que `push-dispatch/index.ts` et deux bancs : homonyme. Vérifier le CONTENU, pas le nom.
9. **Les fichiers à jeton** (`src/legacy/App.jsx`, `src/styles.js`, `src/lib/roles.js`, `src/lib/backup.js`) ne se commettent pas : on dépose des REMPLACEMENTS de lignes entières dans `travail/M4/lignes/T4x/<item>.txt`, l'ancienne prise sur la TÊTE COURANTE du candidat visé, jamais sur le gel, jamais une insertion. `echtzeitKarte.js` n'entre dans aucun lot.
10. **Aucune ligne de signature dans un commit** : aucune ligne d'auteur ajoutée en pied de message, aucun identifiant de session, aucun nom de modèle. Les quatre premiers commits de ce couloir, poussés AVANT que la règle n'arrive, en portent encore ; ils ne peuvent pas être corrigés sans réécrire l'histoire, donc **le message d'écrasement de l'assembleur doit les laisser tomber**.
11. **Jamais retirer une assertion pour obtenir du vert.** Quand le sujet d'une assertion disparaît (P99 (c)), on la remplace par une assertion de garde et on le dit.

## FINAL 18:06Z

Gel du couloir A11Y-TUTO. Rien n'est en cours, rien n'attend d'être poussé.
Cette section remplace la table de la §3, relevée à 17:21Z et incomplète.

### Les branches, par `git ls-remote origin` à 18:05Z

| branche | sha | contenu | état |
|---|---|---|---|
| `m4/t40-a11y-1114` | `785a192d4a` | J3 (= P26 + P35) et P36 | livré |
| `m4/t40-a11y-ziele44-1114` | `edd793c20d` | P26 rouge n°1 (`.sx-link`) | livré |
| `m4/t40-j5-garde-1114` | `33d61506ae` | J5 : la garde des 3 chapitres sans ancre | livré, **contrôlé conforme par CTRL, donné à ASM-40** |
| `m4/t40-p31-sonde-1114` | `af93901a4f` | sonde navigateur 15 fils × 390/820/1440 | livré, inscrit à la ferme `NAVIGATEUR-40.txt` |
| `m4/t41-a11y-1114` | `da3aeb8841` | J1 ①②, puis P87 | livré |
| `m4/t41-a11y-p87-schalter-1114` | `e592a16743` | P87 sous interrupteur + fiche + poseur | livré |
| `m4/t41-epingles-app-1114` | `36ccc4f3a4` | les 5 bancs d'épingles | livré, **attend un cherry-pick de l'assembleur du 41** |
| `m4/t42-a11y-1114` | `951e0e35b0` | J4, P104, P99 A/a/a bis/b/d, retrait de (c) | livré |

Les huit sont identiques à `origin` au sha près. Arbre de travail propre, aucun
fichier non suivi, aucun stash, aucun arbre détaché, aucun commit hors d'une
branche poussée (`git log --all --not --remotes=origin` vide).

### Geste en cours et point d'arrêt

Aucun geste en cours. Le dernier geste achevé est la vérification de la ligne
P31 dans `travail/M4/fermes/NAVIGATEUR-40.txt` (ouverte par M4 à 17:51Z).
Point d'arrêt : trois champs sur quatre exacts ; **le quatrième est faux et le mot
est de moi** — la durée annoncée `~6 min` vaut en réalité **133 s** (7 cas verts,
mesuré sonde seule sur conteneur au repos, code de sortie capturé avant le tube).
`~3 min` proposé à M4 pour garder une marge sur machine chargée. **M4 écrit, pas
moi** : au gel la ligne porte encore `~6 min`.

### La note de M6 sur un banc J5 non poussé : périmée

M6 signale un banc J5 « 3 chapitres sans garde » prêt en local et non poussé.
Vérifié, il n'y a rien à pousser : ce banc **est** `m4/t40-j5-garde-1114`
@`33d61506ae`, présent sur `origin`, un seul fichier
(`src/__tests__/tutorial-13-39-1113/treize-chapitres.test.js`, +78 lignes),
**21 verts** relancés au sha poussé à 18:04Z, code de sortie 0. La note date
d'avant le push. Aucun geste pris sur cette note, sinon la vérification.

### Prochaine étape pour qui reprend

Rien d'assigné. Deux choses attendent la main d'un autre, pas la mienne :

1. le cherry-pick des 5 bancs d'épingles par l'assembleur du 41. En cas de
   conflit, il se règle sur `m4/t41-epingles-app-1114` rebasée sur la tête donnée ;
2. la correction du champ durée de la ligne P31, par M4.

### Messages non traités

Aucun. Le dernier reçu est le GEL de M4 (18:03Z), auquel cette section répond.

### Attentes

Aucune de mon côté. L'outil de preuve est déposé dans le bus
(`travail/M4/outils-A11Y-TUTO/`, @39ecd8767), avec son LISEZMOI et le mode
d'emploi de ses trois essais de sabotage.

### Un douzième piège, trouvé au gel

**Un banc chronométré par un tube rend un code de sortie 0 même s'il n'a pas
tourné.** Deux fois de suite : `/usr/bin/time` n'existe pas dans ce conteneur, et
`--reporter=basic` n'existe plus dans vitest 4 (il est cherché comme module et la
commande meurt). Dans les deux cas `… 2>&1 | tail` rendait 0 : le banc paraissait
vert sans avoir démarré. Capturer le code AVANT le tube, ou lire `PIPESTATUS`.
