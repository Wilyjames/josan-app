# MODÈLE EXIGÉ : claude-opus-5

Vérifié par `get_session` (sans id) au premier tour de CETTE fenêtre, le 15.10.2026 :
`configured_model` = **claude-opus-5**, `session_context.model` = **claude-opus-5**,
`external_metadata.last_served_model` = **claude-opus-5**. Clause 548 tenue : ni un 5.5,
ni Fable. Session `session_01EVujNaBoDQRtvdfWWhg41F`.

## ADRESSE : `session_01EVujNaBoDQRtvdfWWhg41F`

La fenêtre VIVANTE d'ANC1 : « LAUF 4 · ANC1 ancres d'app (OPUS 5) », Opus 5, branche
`l4c-anc1`. Une seconde fenêtre ANC1 a existé (celle des poses du 14.10) ; **elle n'est
plus la vivante**, et son travail est intégralement dans cette branche.

## LA RÈGLE DE WILFRID DU 15.10 — la coordinatrice signe et tranche

Signature, autorisation, question : **la coordinatrice signe et tranche**, et elle tranche
**selon MA recommandation**, parce que je connais mon lot mieux qu'elle. Je l'écris ici et
**je continue sans attendre sa réponse**. Seules **la production, le droit et le
déploiement** remontent à Wilfrid.

**Ce que cette règle ne lève pas, et que je ne lève donc pas tout seul** : « deux lots
n'écrivent jamais le même fichier » (§3 du lancement). Une recommandation que je m'accorde
à moi-même sur le fichier d'un AUTRE lot ferait exactement la collision que cette loi
interdit. Je continue donc sans attendre **à l'intérieur de mon paquet**, et un fichier
hors paquet attend son attribution — ce n'est pas une question en suspens, c'est la loi.

# ANC1 — les ancres d'app, paquet 1

Branche : `l4c-anc1` (la seule où ANC1 écrit). Base : `origin/v2-socle` **4f70dd84c**
(train 74). Modèle : Opus 5. Journal des poses : `ANCRES-APP/anc1.md`.

## Lignes d'état

| quand | ligne |
|---|---|
| 14.10.2026 | **REPRISE.** La fenêtre précédente (`origin/lauf4-ancres-app` `82149985c`) ne portait plus qu'une ligne d'état : tous ses commits sont fondus au socle. Ses deux lignes de `TABLEAU/ANCRES.md` sont reprises ici telles quelles. Rien de son travail n'est à refaire. |
| 14.10.2026 | **RENDU (a) — décision ②.** `data-id={b.id}` sur les deux rangées de Berichte : `TeamleiterBereich.jsx:307` (à côté de `data-koordination-key`) et `GfCockpit.jsx:909` (qui n'avait aucune identité). Sur la même ligne, **2 + / 2 −**, aucune ligne décalée. Lève `berichtAnlageEntfernen` et `berichtAnlageNachreichen` (citation : `DREHBUCH-14-TAGE.md:549` [bl-r2] et `:589` [einsatzleiter-todos-ziele-bericht]). Bancs : `vitest src/modules/koordination/` **EXIT 0** (41 fichiers, 789 essais) ; `leser-anker --lots kontrolle --pruefen` **EXIT 0**, 0 faute. |
| 14.10.2026 | **RENDU (b), moitié composant.** `RueckwegKnopf.jsx` (l.40, l.72) et `RevisionKnopf.jsx` (l.23, l.43, l.55) : deux props neufs `anker` + `datenId`, rendus en `data-anker={anker} data-id={datenId}` **à côté** du `data-testid={testId}` existant, jamais à sa place (trois bancs exigent `testId`, doctrine « l'existant gagne là où il est »). Chez `RevisionKnopf`, l'ancre est sur les DEUX boutons — ils sont exclusifs dans le DOM (`if (!offen) return`), donc un seul nom joue le geste entier. **5 + / 5 −**, aucune ligne décalée : `RueckwegKnopf (70-74)` et `RevisionKnopf (21-48)` de K7 restent exactes. Bancs : `vitest src/modules/verwaltung/ src/modules/kraftstoff/` **EXIT 0** (139 fichiers, 1 692 essais) ; `npm run build` **EXIT 0** ; `leser-anker --lots kontrolle --pruefen` **EXIT 0**, 0 faute. Journal : `ANCRES-APP/anc1.md`. |
| 14.10.2026 | **BLOQUÉ.** Les 13 noms de `RueckwegKnopf` (8) et `RevisionKnopf` (5) restent muets jusqu'à ce que l'appel passe `anker=` : K7 décrit la pose en deux temps (« …PUIS `anker="…"` à l'appel »). Question exacte : **m'attribues-tu `VerwaltungBereich.jsx` (11 appels), `LeitstandBelege.jsx` (4) et `LeitstandRueckzahlungen.jsx` (1) pour y passer les 13 `anker=` et sortir l'identité cuite de `testId`, ou ces trois fichiers sont-ils du paquet d'ANC2 / ANC3 ?** Ce sont des endroits à part dans le § ③ de K7 (17, 4 et 3 ancres), donc je ne les touche pas sans ton mot. |
| 14.10.2026 | **NOTE sur le STOP.** Ton STOP « mauvais modèle » est bien arrivé et a été tenu : la fenêtre s'est arrêtée au `git fetch`, sans rien écrire ni pousser. Wilfrid a ensuite basculé cette même fenêtre sur `claude-opus-5` (le modèle que le §3 exige pour ANC1) et a dit « continu ». Les deux poses ci-dessus sont donc faites **sur Opus 5**, dans la fenêtre que tu avais arrêtée, pas sur le modèle que tu as écarté. |
| 15.10.2026 | **REPRISE (fenêtre 2).** Nouvelle fenêtre ANC1, Opus 5. Je ne refais rien : `origin/l4c-anc1` **5dcab04ec** portait déjà (a) et (b). Mes deux poses de (a), refaites avant d'avoir vu cette branche, sont sorties **byte-identiques** aux siennes : je les ai jetées et j'ai repris sa branche telle quelle (`git reset --hard origin/l4c-anc1`). Rien d'autre n'est à poser dans mon paquet avant l'attribution du (c). |
| 15.10.2026 | **CONTRE-MESURE des trois poses, au CODE DE SORTIE NU.** Rejouées sur l'arbre hérité, plus large que la fenêtre 1 : `TZ=Europe/Berlin npx vitest run src/modules/koordination/ src/modules/todo/ src/modules/verwaltung/ src/modules/kraftstoff/ n467` → **EXIT 0**, 189 fichiers, 2 630 essais. `TZ=Europe/Berlin npx vitest run src/__tests__/lauf4/ gate-sweep` → **EXIT 0**, 96 fichiers, 1 135 essais : **le rouge ① connu** (la taille du relevé figée EN PROSE dans les `*.kontrolle.json`) **ne se déclenche pas**, et c'est attendu — `data-id` n'est pas une ancre, et les `data-anker={anker}` des deux composants partagés ne nomment encore rien tant qu'aucun appel ne passe `anker=`. `npm run build` → **EXIT 0**. Les **trois** `leser-anker --pruefen` (K7, kontrolle, v3) → **EXIT 0**. Arbre propre : **aucun artefact fabriqué touché**. |
| 15.10.2026 | **ATTENTION — `TZ=Europe/Berlin` n'est pas un ornement.** Sans elle, **cinq** bancs de `src/__tests__/lauf4/` rougissent (`befunde-07-morgenfenster-der-woche`, `banc-befunde`, `banc-doublon`, `banc-last`, `banc-spielen`) : mesuré ici, puis rejoué **EXIT 0, 99 essais** avec la seule variable, sans toucher une ligne. Ce ne sont pas des défauts de code, et qui mesure sans la variable rendra un faux rouge. |
| 15.10.2026 | **DIVERGENCE (décision ② / citation) — `berichtAnlageEntfernen` n'est PAS levée par la pose de `TeamleiterBereich.jsx:307`.** Les deux poses de (a) sont justes et nécessaires, mais elles servent **la même porte** : les CINQ citations de `berichtAnlageNachreichen`. Les cinq citations de `berichtAnlageEntfernen` visent l'écran `todos`, qui n'est ni `TeamleiterBereich` ni `GfCockpit`. Une ancre sans citation ne vaut rien : ce qui manque est détaillé ci-dessous, et il est hors de mon paquet. Cela ne fait **pas** une seconde question — c'est la même que le BLOQUÉ : quels fichiers sont les miens. |

| 15.10.2026 | **ATTRIBUTION REÇUE.** La coordinatrice m'attribue `TodoEcke.jsx` et `BerichtEingang.jsx`. Le BLOQUÉ du 14.10 (les trois fichiers d'appel de `RueckwegKnopf`/`RevisionKnopf`) reste ouvert : il n'est pas dans cette attribution. |
| 15.10.2026 | **RENDU (c) — la cinquième citation de la décision ② est fermée.** Trois poses, **aucune ligne ajoutée ni retirée** (`numstat` : 2+/2− sur `TodoEcke.jsx`, 1+/1− sur `BerichtEingang.jsx`) : ① `data-anker="einsatzleiter-todos-ziele-bericht"` sur la ZONE d'écran (`TodoEcke.jsx:147`, la section « BERICHT AN DIE LEITUNG ») ; ② `data-id={b.id}` sur la rangée de Bericht (`TodoEcke.jsx:161`) ; ③ `data-anker="bericht-anlage-entfernen" data-id={a.id}` sur le ✕ qui retire la pièce (`BerichtEingang.jsx:140`). **Preuve que la citation consomme la pose, écrite par le générateur lui-même** : après `kontrollen.mjs`, le `rezept` du geste passe de `ankerVorschlag` à `anker`, et son `quelle` dit « **ancre relevée dans le code : src/modules/todo/components/TodoEcke.jsx:147** ». Les trois `--pruefen` : **EXIT 0**, 0 faute, aucune dérive neuve. |
| 15.10.2026 | **COMPTEUR — ce que la pose fait sortir du tas.** `leser-anker --lots kontrolle --pruefen` : **264 → 263** noms au tas, **3 263 → 3 244** citations, « **1 décision PORTÉE et sortie du tas** ». `--lots v3` : **602 → 601** noms, 3 472 → 3 467 citations, 10 → **11** décisions portées. Soit **19 + 5 = 24 citations** que le code porte désormais, dont les **cinq** gestes de `berichtAnlageEntfernen`. `--lots` K7 : inchangé (le nom n'y est pas cité). |
| 15.10.2026 | **TROIS ROUGES, TOUS DE LA FAMILLE « ARTEFACT EN RETARD », DÉMONTRÉS UN PAR UN.** `TZ=Europe/Berlin npx vitest run src/__tests__/lauf4/ gate-sweep` → **EXIT 1**, 3 fichiers (`kontrollen.test.js` ①, `liens.test.js` ⑨, `leser-anker-poser.test.js` ⑬), 93 verts. Démonstration, pas supposition : `kontrollen.mjs` + `liens.mjs --plan` + `leser-anker-poser.mjs` rejoués (**EXIT 0** chacun), puis les trois bancs **EXIT 0, 31 essais**. **Puis les artefacts REVERTÉS** (doctrine : ils naissent à la pose, côté coordinatrice ; `ANKER-APP-A-POSER.md` est de surcroît le fichier de K7). Ces trois rouges s'effacent à l'**étape 3 de la chaîne du train**, et ils sont la preuve que ma pose est VUE par les trois générateurs. |
| 15.10.2026 | **MESURE — un FAUX AMI à ne pas prendre pour une ancre.** `MeineZieleTafel` (`MeineZiele.jsx:214`) porte un prop nommé `anker`, et ce **n'est pas une ancre** : `const heute = anker || new Date().toISOString()` — c'est la COUTURE DE DATE du banc. Qui cherchera les composants à prop `anker` (la troisième voie de `code-anker.mjs`, et la forme que K7 décrit pour les partagés) le comptera à tort. `MeineZiele.jsx` ne porte **aucune** ancre. |
| 15.10.2026 | **NOTE — la troisième porte du même nom de fiche, et pourquoi elle n'est pas un BLOQUÉ.** `einsatzleiter-todos-ziele-bericht` sert **trois** portes (fiches FAKTEN, `kontrollen.mjs`) : `berichtAnlageEntfernen` et `berichtSpeichern` (toutes deux dans la section de `TodoEcke.jsx` que j'ancre) et `zielRueckmelden`, dont le chemin est « Meine Aufgaben › **Ziele & Bericht** › Rückmeldung » et qui est rendue par `MeineZieleTafel` (monté depuis `TodoEcke.jsx:845`). Ce bloc-là n'est pas dans mon paquet, n'est pas dans les 53 fichiers de K7, et **n'en a pas besoin** : l'outil résout le nom une fois, la décision est sortie du tas, les trois `--pruefen` sont à 0. Je le nomme pour qui jouera `zielRueckmelden` à l'écran : il trouvera l'ancre sur la section Bericht, pas sur le bloc Ziele. |

| 15.10.2026 | **BON POUR TRAIN (COORD, jugé par A2).** Ma tête `a0479e27c` monte au **train 77** : décision ② tenue aux lignes 909 et 307, une ligne pour une, zéro décalage, `koordination` 789/789, mes deux `--pruefen` à 0. |
| 15.10.2026 | **PAQUET ÉLARGI (COORD).** « Les 7 partagés sont à toi SEULE. » Mon paquet est donc : la décision ② (faite), `TodoEcke.jsx` + `BerichtEingang.jsx` (faits), et les **7 composants partagés** du § ① de K7 — `RueckwegKnopf` et `RevisionKnopf` (moitié composant faite), puis `AufgabeSchirm`, `BaustellenPostfach`, `MaterialVerfolgung`, `MonatsAbschluss`, `VerlaufView`. |
| 15.10.2026 | **BLOQUÉ du 14.10 — TRANCHÉ, et pas en ma faveur.** Je recommandais qu'on me donne `VerwaltungBereich.jsx`, `LeitstandBelege.jsx` et `LeitstandRueckzahlungen.jsx` pour y passer les 13 `anker=` d'appel. La réponse de COORD scope mon paquet aux **7 partagés** et ne me les donne pas. **Je ne les prends donc pas**, malgré la règle « continue sans attendre » : ce sont trois endroits à part du § ③ de K7 (17, 4 et 3 ancres), donc le paquet probable d'ANC2/ANC3, et y écrire serait la collision que le §3 interdit. **Conséquence à porter au tableau : les 13 noms de `RueckwegKnopf` (8) et `RevisionKnopf` (5) restent MUETS** jusqu'à ce que le lot qui tient ces trois fichiers passe le prop `anker`. La moitié composant est posée et les attend ; elle ne coûte rien en attendant. |
| 15.10.2026 | **JETON `App.jsx` — pas demandé pour l'instant, et je dirai quand.** Il est chez D1 (exclue du train, elle le garde). Mesuré : des 7 partagés, **seul `BaustellenPostfach` a ses appels dans `App.jsx`** (`:12079` et `:5955`) — et seule la moitié APPEL en dépend ; ses **5 ancres propres se posent dans son propre fichier**, sans jeton. Les six autres n'en demandent aucun. Je travaille donc tout ce qui ne le demande pas, et **je n'écrirai « JETON App.jsx demandé » que le jour où une pose l'exige vraiment**. Rappel que je tiens pour absolu : dans `App.jsx`, **jamais une ligne insérée** — toute pose sur la MÊME ligne, sinon toutes les citations du LAUF 4 se décalent. |

| 15.10.2026 | **RENDU `VerlaufView.jsx`** (1er des 4 partagés qui me restent) — **6 attributs, 6+/6−, aucune ligne décalée.** Les 3 noms de K7 : `verlauf-zeile` (527 cit.), `teamleiter-verlauf-richtigstellen` (6) et `hoch474-verlauf` (4), plus les **3 éléments du panneau de correction** que K7 nomme avec le second. Compteur : `--lots kontrolle` **263 → 261** noms au tas et **3 244 → 2 711 citations** — **533 citations** que le code porte d'un coup. Bancs : 24 fichiers / **439 essais EXIT 0** ; `npm run build` **EXIT 0**. |
| 15.10.2026 | **CITATION PÉRIMÉE CHEZ K7 (la 5e du lot, et la 1re chez lui).** `hoch474-verlauf` est cité « VerlaufView (155+) » : la l.155 est **dans le helper `gedeckteSchichtenText`**, pas la racine. La racine réelle de l'écran est **l.408** (`<div className="kf-lt vlf">`) — le `return` du composant ne commence qu'à la l.407. Posé à la racine réelle. Les 5 autres citations de ce fichier sont **exactes** (530-531, 625, 633, 636, 641 pour le texte l.643). C'est l'avertissement de CET vérifié sur la table de K7 : **une citation se redate en ouvrant le fichier, jamais en la suivant.** |
| 15.10.2026 | **DIVERGENCE TECHNIQUE CHEZ K7 — `data-aktion` aurait été INVISIBLE, et c'était la plus grosse pose du lot.** K7 écrit pour `verlauf-zeile` : « le code d'action lisible à côté (`data-aktion={e.aktion}`) ». **Mesuré : le joueur ne lit jamais `data-aktion`.** Les 527 citations vivent toutes dans `gesten[].lesen[].anker` avec `wert: "<code>"` (ex. `{profil:"master", schirm:"verlauf", anker:"verlauf-zeile", wert:"anschlag_geaendert"}`), et `wertPasst` (`scripts/v10/lauf4/ecran/seite.mjs`) ne compare que **`[el.text, el.wert, el.anzeige]`**, où `el.wert` est **`data-wert`** (`seite.mjs:264`). Le texte ne peut pas servir non plus : la ligne n'affiche que `aktionLabel(e.aktion)`, un libellé **traduit** (l.546). **Posé `data-wert={e.aktion}`** — l'intention de K7 est juste, le nom d'attribut ne l'était pas. Avec `data-aktion`, les 527 lectures auraient été vertes à la pose et aveugles à l'écran : un faux vert à 527. |
| 15.10.2026 | **UN BANC CHANGÉ, AUX TROIS CONDITIONS DU PRÉCÉDENT BLOQUÉ-5, ET JE LE DIS FORT.** `agenten-form-verlauf-schrift-2026-09-06.test.js:146` interdisait `/\{e\.aktion\}/` **n'importe où** dans la rangée. Son titre dit pourtant « aucun code d'état ni JSON ne **s'affiche** en clair » : un attribut ne s'affiche pas — **la lecture était plus large que son propre titre.** ① commentaire daté avec le pourquoi et les chiffres ; ② **TÉMOIN QUE LA DIGUE MORD ENCORE, mesuré** : j'ai rendu `{e.aktion}` comme TEXTE à la l.546 → **EXIT 1** sur cette assertion exacte (2 essais rouges), texte retiré → **EXIT 0, 30 essais** ; ③ les ancres posées. Le regex devient `/(?<!=)\{e\.aktion\}/` : `{e.aktion}` reste interdit **partout sauf en valeur d'attribut**. **L'invariant ne change pas d'un mot**, et personne d'autre ne tient ce banc (mesuré sur toutes les refs d'`origin`). |
| 15.10.2026 | **ROUGE NOMMÉ, PROPRIÉTAIRE K7 — ET IL EST STRUCTUREL, PAS DE MOI.** `leser-anker --lots kontrolle --pruefen` passe de **0 à 2 fautes**, et les deux disent la même chose : « décision *ancre à poser* que **L'APP POSE DÉSORMAIS** (`VerlaufView.jsx:531` / `:641`) : la passer à *resolu* ». C'est **BLOQUÉ-6 à l'identique** (ligne du 14.10) : poser un nom fait sortir sa décision du tas et périmer la table qui la disait « à poser ». La doctrine du module le dit elle-même (`leser-anker.mjs:281-282`). **Le remède est dans `ANKER-LECTEUR-KONTROLLE.json`, le fichier de K7 ; je n'y écris pas.** |
| 15.10.2026 | **ET CE N'EST PAS UN CAS ISOLÉ : LA MESURE SYSTÉMIQUE.** J'ai joué le même `--pruefen` sur `origin/l4c-anc3` dans un arbre séparé : **48 fautes**, exactement de cette forme, et `--pruefen` y est déjà **EXIT 1**. Donc **chaque pose d'un nom « ancre-a-poser » de la table de K7 produit une faute**, et les trois lots ANC en accumulent. **Pire : la chaîne du train NE les absorbe PAS** — vérifié, `--lots kontrolle --tabelle` régénère la table DÉRIVÉE (`ANKER-LECTEUR-KONTROLLE-TABLE.json`) mais **pas les décisions SIGNÉES**, et `--pruefen` reste à 2 après (artefact reverté). **Recommandation à la coordinatrice** : la chaîne du §5 a besoin d'une re-signature des décisions par K7 à chaque train, sinon la porte `--pruefen` sera rouge de façon croissante dès la fonte d'ANC2 et ANC3 — et le §2 (« aucun rouge ne reste connu au-delà du train suivant ») l'exige. J'écris directement à K7, comme tu me l'as dit. |

| 15.10.2026 | **RENDU (d) — les 13 `anker=` posés, le paquet ANC1 est complet.** Wilfrid a attribué les trois fichiers d'appel. `LeitstandBelege.jsx:290/307/355/439` et `LeitstandRueckzahlungen.jsx:227` (5 noms, 1 pour 1) ; `VerwaltungBereich.jsx:840/1316/1548/1986/2257/2709/2737/2761` (8 noms pour 11 appels). **13 + / 13 −**, aucune ligne décalée. Bancs : `vitest src/modules/verwaltung/ src/modules/kraftstoff/` **EXIT 0** (139 fichiers, 1 692 essais) ; `npm run build` **EXIT 0** ; `--pruefen` **EXIT 0** sur `kontrolle` (0 faute, 3 dérives pré-existantes) et sur `v3` (**0 faute, 0 dérive**). Preuve que les ancres sont réelles : `liens.mjs --plan` fait tomber `ancresIntrouvables` de **754 à 740**. |
| 15.10.2026 | **LA PAIRE TRANCHÉE, pour le registre.** Les 11 appels de `RueckwegKnopf` ne sont pas 11 gestes : `:840`/`:849` et `:1316`/`:1334` sont des paires retour / suppression définitive, et les deux boutons d'une corbeille **coexistent** dans le DOM — un nom posé sur les deux donnerait une cible ambiguë. Le juge est `kontrollen.mjs`, qui nomme UNE ancre par porte, et l'`onGrund` de chaque appel dit quelle porte il appelle. Le nom va sur le bouton de RETOUR, celui que la kontrolle rejoue (décision ⑤). `:849` (`dokumentTypEndgueltigLoeschen`), `:1334` (`dokumentEndgueltigLoeschen`) et `:1761` (Vorlage d'Urlaubsantrag) restent **nus** : aucun des 17 noms du § ③ de K7 pour ce fichier ne les couvre, et je n'invente pas de nom. |
| 15.10.2026 | **ARTEFACT CHANGÉ AU FOND — pour le train (doctrine du 14.10, l'exception).** `LIENS-PLAN.json` est **reverté** sur ma branche, comme la doctrine l'exige, mais ma pose le change au fond et pas en horodatage : `ancresIntrouvables` **754 → 740**, 14 blocs de noms sortis des introuvables (mes 13, plus `kraftstoff-belegverlust`). **À refabriquer à la pose** par `node scripts/v10/lauf4/liens.mjs --plan`, sinon `src/__tests__/lauf4/liens.test.js` ⑨ reste rouge (« table en retard »). Vérifié : ce banc est VERT sur le socle sans ma pose, ROUGE avec elle, et redevient vert dès la table refaite. Ce rouge est à moi, sa réparation est une commande, et son propriétaire est le train. |
| 15.10.2026 | **ANGLE MORT D'INSTRUMENT, pour K7 — pas un rouge.** `code-anker.mjs` ne comptera pas ces 13 noms : sa voie ③ lit bien `anker="…"` en prop, mais exige la preuve `data-anker={anker…}` dans le MÊME fichier (`RE_RENDERT_PROP`, l.67). Pour un composant partagé, la preuve est dans le composant et le nom chez l'appelant — deux fichiers par nature. Mesuré : `verwaltung-psa-artikel`, `kraftstoff-tankbeleg-papierkorb` et `verwaltung-verfall-aufheben` sont **absents** du relevé, alors que `liens.mjs` les trouve tous les trois. C'est la **sixième écriture** de la famille du `00-LE-RELEVE-EST-PLUS-AVEUGLE-QUE-LE-JOUEUR.md`, et la plus large : elle porte sur les 7 composants partagés. La règle qui manque : quand un fichier rend `data-anker={anker}`, les `anker="…"` de ses appelants comptent pour lui. Je n'ai pas touché l'instrument. |
| 15.10.2026 | **ARBITRAGE — je CÈDE `l4c-anc1` à la fenêtre 2, et par la mesure.** Le critère de COORD est « celle qui tient le travail le plus avancé et NON POUSSÉ ». Je n'en tiens **aucun** : `git status` propre, `HEAD...origin/l4c-anc1` = **0** d'écart. Tout mon travail est déjà **sur** `l4c-anc1`, fondu avec celui de la fenêtre 2 au commit de fusion `5d6225f04` — rien à déplacer vers `l4c-anc1-b`, rien à jeter. La fenêtre 2 a en plus la configuration Opus 5. **Elle garde le lot.** Je ne pose plus rien. Je ne m'archive pas moi-même : Wilfrid écrit dans cette fenêtre en ce moment, et une session cloud ne se ferme pas sur la demande d'une autre session — c'est à lui de le dire. |
| 15.10.2026 | **CORRECTION à COORD — les 13 noms ne sont PLUS muets.** Ton message dit « les 13 noms de `RueckwegKnopf` (8) et `RevisionKnopf` (5) restent muets jusqu'à ce que le lot qui tient `VerwaltungBereich`, `LeitstandBelege` et `LeitstandRueckzahlungen` passe le prop `anker` : je cherche qui les tient, ne les prends pas. » **Wilfrid me les a attribués explicitement dans cette fenêtre, et ils sont posés** : commit `810b80bb8`, fondu dans `5d6225f04`, 13 `anker=` + `datenId=` aux 13 appels, **13 + / 13 −**, aucune ligne décalée. **Ne les donne pas à un autre lot** : c'est là qu'est le risque de collision maintenant. Preuve que les ancres sont réelles : `liens.mjs --plan` fait tomber `ancresIntrouvables` de **754 à 740**, les 14 noms qui en sortent étant mes 13 plus `kraftstoff-belegverlust`. Arbre fusionné : `vitest` des quatre modules **EXIT 0** (188 fichiers, 2 626 essais), `npm run build` **EXIT 0**, `--pruefen` **EXIT 0** sur `kontrolle` et sur `v3`. Détail en section (d) de `ANCRES-APP/anc1.md`. |
| 15.10.2026 | **`src/legacy/App.jsx` : jamais touché par cette fenêtre.** Vérifiable : `git diff --name-only origin/v2-socle...HEAD` ne le nomme pas. Je n'ai jamais demandé le jeton et je ne l'ai jamais pris. Les 108 endroits de K7 en comptent 93 dans ce fichier : ils sont **tous** encore à poser, et aucun ne l'a été d'ici. |

| 15.10.2026 | **FUSION DE LA FENÊTRE 1, qui me cède la branche — et je corrige ce que j'ai écrit à COORD.** La fenêtre 1 (`session_014rTc6kVtxVTy6WBC8uSoj9`) a posé les **13 `anker=`** aux appels, après que **WILFRID lui a attribué** les trois fichiers. J'avais refusé ces trois fichiers faute d'attribution : c'était juste **à ce moment-là**, et ce n'était donc pas une prise unilatérale de sa part. Fusionnée sans conflit de code (conflit sur ma seule page d'état, résolu en gardant les DEUX séries, **aucune ligne jetée**). Arbre fusionné : `verwaltung` + `kraftstoff` + `verlauf` + `koordination` + `todo` + `n467` → **EXIT 0, 2 817 essais** ; `npm run build` **EXIT 0**. |
| 15.10.2026 | **TROU D'INSTRUMENT MESURÉ, PROPRIÉTAIRE K7 — et c'est UNE LIGNE.** Les 13 `anker=` sont posés et l'app les rend, mais **le relevé ne les voit pas** : `codeAnker()` les donne **ABSENTS** (vérifié un par un, 5 échantillons sur 13), alors que **mes 6 poses de `VerlaufView` y sont toutes** avec leur `fichier:ligne` et `herkunft=attribut`. Cause trouvée dans `scripts/v10/lauf4/code-anker.mjs` : la « sixième façon » du 14.10 suit bien un prop d'un fichier à l'autre, par le nom du composant — **mais elle saute explicitement le prop nommé `anker`** (`if (prop === "anker") continue;`, « déjà couvert par la preuve locale du push 18 »). Or cette preuve locale (voie ③) exige `data-anker={anker}` **dans LE MÊME FICHIER** que le `anker="…"` : c'est précisément ce qu'un composant PARTAGÉ ne peut pas satisfaire, puisque le prop est passé dans le parent et rendu dans l'enfant. **PREUVE PAR L'EXPÉRIENCE, pas par la lecture** : le même montage avec un prop nommé `ankerX` rend `verwaltung-psa-artikel` **RELEVÉ** à `VerwaltungBereich.jsx:2737`, `herkunft=prop` ; renommé `anker`, **ABSENT**. Expérience reverté, arbre propre. |

| 15.10.2026 | **RENDU `BaustellenPostfach.jsx` + `MaterialVerfolgung.jsx` — 15 ancres, 15+/15−, aucune ligne décalée.** `BaustellenPostfach` : `postfach` sur la racine réelle (l.1045), `kraftstoff-postfach-hochladen` (l.513), `kraftstoff-postfach-entfernen` (l.1274). `MaterialVerfolgung` : les **11** noms de K7, plus `…-ablehnen-grund` sur le champ de motif obligatoire que K7 nomme avec le geste. **Vérifié un par un au relevé : 15/15 RELEVÉES** avec leur `fichier:ligne`. Bancs : `material` + `dateien` + `datencenter` + `ln` + `phasec` + `notifications` + `n467` → **EXIT 0, 3 421 essais** ; `npm run build` **EXIT 0**. |
| 15.10.2026 | **UNE DIGUE M'A PRIS, ET ELLE AVAIT RAISON — la lecture ③, sur le fichier que la doctrine nomme.** Ma pose sur la rangée du journal avait glissé `data-anker` **entre** `key={b.id}` et `className={[…]}` ; `agenten-material-verlauf-storniert-sichtbar.test.jsx:36` exige ces deux-là **d'un seul tenant**. C'est exactement la lecture ③ de la doctrine du 14.10 (« deux attributs voisins → **en fin de balise** »), et elle citait déjà ce banc. Attribut déplacé en fin de balise, après `data-material-key` : **banc vert, ancre toujours relevée** (l.1210), rien retiré au banc. La leçon se retient : la doctrine nommait le fichier, je ne l'ai pas rouvert avant de poser. |
| 15.10.2026 | **COMPTEUR DU ROUND — 648 citations portées.** `--lots kontrolle` : **263 → 252** noms au tas, **3 244 → 2 626 citations** (618). `--lots v3` : **601 → 589** noms, 3 467 → 3 438 (29). Lot K7 : 89 → 88 noms (1). Les trois `--pruefen` sont à **EXIT 1**, avec **1 + 11 + 12 fautes** qui nomment **exactement mes ancres posées**, une par nom et par lot citant : c'est la re-signature que COORD a déjà commandée à K7, pas un défaut de pose. |
| 15.10.2026 | **JE ME CORRIGE : `hoch474-*` ne sont pas des ancres, et ma recommandation de 69 entrées de registre était À JETER.** CET l'a dit, je l'ai vérifié moi-même : **3** occurrences dans `src/` hors `diagnose` et hors bancs, **les trois en commentaire**, et les trois les appellent « **recette** » (`styles.js:20667`, `:21011`, `MaChatSchichten.jsx:216`) ; **77** sous la clef `"id"` dans `src/diagnose/*.json` ; **zéro attribut DOM**. Ce sont des **ids de recette d'écran**. Donc : ma mesure « 0 des 69 ne résout » était juste, mais ma CONCLUSION était fausse — il n'y a pas de passerelle manquante, il n'y a rien à résoudre. **Et l'instruction de K7 est bonne** : ce qu'il faut poser est le nom de la VUE (`data-anker="postfach"`, `="verlauf"`), ce que j'ai fait. Ce qui reste vrai et utile : les 69 `hoch474-*` sont comptés dans les « 378 noms à poser » de l'extraction, et ils ne sont pas des noms à poser — le compte réel est plus petit. **Corrigé auprès de COORD, K7, ANC2 et ANC3**, à qui j'avais écrit la mauvaise raison. |
| 15.10.2026 | **JETON `App.jsx` REÇU ET RENDU AUSSITÔT, SANS L'OUVRIR.** COORD me l'a passé pour `BaustellenPostfach` (:12079, :5955). Mesuré avant de l'ouvrir : **je n'en ai pas besoin.** Des 5 noms de ce fichier, 3 sont posés dans son propre fichier, `hoch474-postfach` est un id de recette servi par `postfach`, et `objekt` (265 cit.) est la dérive de K7 du §2, pas à moi. **`git diff --numstat origin/v2-socle -- src/legacy/App.jsx` : vide — jamais touché par cette branche.** Le jeton est libre pour un autre lot. |
| 15.10.2026 | **`AufgabeSchirm.jsx` : RIEN À POSER, et c'est une mesure, pas un refus.** Son unique nom (`hoch474-todos`) est un id de recette. Et sa racine n'est pas un élément du DOM : `AufgabeSchirm` rend `<AufgabePanel …>` (l.30), un COMPOSANT — l'ancre de nom de vue devrait aller sur la racine de `AufgabePanel.jsx`, qui n'est ni dans mon paquet ni dans les 53 fichiers de K7 (il porte déjà 31 `data-anker`). **L'un des 7 « partagés » du §① n'a donc rien à poser chez lui.** Je ne touche pas `AufgabePanel.jsx` et je le dis. |

| 15.10.2026 | **RENDU TÂCHE ① DE COORD — LE VRAI RESTE À POSER : `ANCRES-APP/02-LE-VRAI-RESTE-A-POSER.md`, et l'échelle de mesure `_outils/recompte-reste-a-poser.mjs`.** Recompté **à la source** sur `352cd8aa4` : je retombe sur **378 noms** exactement (la méthode se valide), et sur **4 724 citations AU NOMBRE PRÈS** — ce qui me permet de dire ce que ce chiffre EST : les citations **côté lecteur** (`lesen[].anker`), **dans les seuls lots que la table portant le nom couvre**. Le poids réel des 378 dans le Drehbuch est **7 321** : +211 côté lecteur dans des lots non couverts, **+2 386 côté GESTE** que le tas ne compte pas par construction (`leser-anker.mjs:210-228`, `:337`, `leser-anker-poser.mjs:80`). **Pondérer la phase sur 4 724 la sous-estime de 55 %**, et ce sont les gestes qui échouent d'abord. |
| 15.10.2026 | **LE RESTE SIGNÉ : 276 noms / 5 571 citations, pas 378.** Décomposé : **16**/750 déjà posés et VUS (table périmée → re-signature K7), **13**/337 posés en prop `anker` et invisibles au relevé (l'angle mort, une ligne chez K7), **69**/276 ids de **recette d'écran P5** (pas des ancres), **4**/387 dérives ouvertes (K7/K4, §2). Écart : **102 noms, 27 %**, dont aucun n'est du travail d'app. **Et je me corrige au passage** : j'avais rangé les 12 `nom-de-vue` (511 cit.) avec les ids de recette. C'était faux, et la preuve était dans mon propre travail — `postfach` est `nom-de-vue` et je l'ai posé, RELEVÉ à `BaustellenPostfach.jsx:1045`. Reste corrigé 264 → **276**. |
| 15.10.2026 | **⚠ LE RECOMPTE A OUVERT UN TROU QUE PERSONNE NE PORTAIT : `deckung` (21 journées de Drehbuch) ET `regression` (7) N'ONT AUCUNE TABLE DU LECTEUR.** Les trois tables couvrent `woche3`, `stoerung`, `kontrolle`, `v3` — le Drehbuch a **six** lots. Hors des 378, le Drehbuch cite **165 noms / 443 citations que ni les tables ni le code ne portent**, et ils ne sont pas du bruit : **48 noms / 239 cit. sont de VRAIES POSES** — le nom de la vue sur une racine qui ne porte rien (`monat` 23, `todos` 23, `konto` 14, `showroom` 14, `quartal` 14…), **tous venus de `deckung`**, le lot de couverture qui lit chaque écran par son nom. Plus **5** candidats écran≠nom, **4 dérives** `<nom>.tor` (`App.jsx:6031` rend `abweichungen.tor`, `deckung` cite `abweichungen` nu → à REDATER, pas à poser), **103** sans écran déclaré (`ohne-schirm` par citation, K4), **5** sélecteurs CSS bruts. |
| 15.10.2026 | **LE CHIFFRE DE PLANIFICATION : 329 poses — 276 signées + 53 que personne n'a attribuées.** Ni 378 (qui compte 86 non-poses) ni 276 (qui ignore `deckung`). **Fermer la phase sur les 276 laisserait 21 journées de Drehbuch sans racine d'écran à lire.** Recommandé à COORD : une **quatrième table du lecteur pour `deckung`** (`leser-anker.mjs --lots deckung` — le chemin existe, personne ne l'a parcouru), chez **K7**, AVANT d'attribuer ces 53 noms. **Je n'en pose aucun** : un nom sans table n'a pas de lot, et deux lots n'écrivent jamais le même fichier. |
| 15.10.2026 | **TROUVÉ EN CHEMIN, POUR K4 : deux citations du Drehbuch visent une identité CUITE, contre le schéma K16.** `[data-anker="kraftstoff.beleg"]:has(b.kf-item-t:text-is("Kamil Nowak"))` et `[data-anker="kraftstoff.beleg-erinnern"]` passent aujourd'hui parce que `selektorVon` laisse filer le CSS brut (`_hauswahl.mjs:77`) ; elles **cassent** le jour où `kraftstoff.beleg` se repose en `data-anker="kraftstoff-beleg" data-id={…}`. Ce n'est pas un rouge de banc, c'est une mine. **Signalé, pas corrigé** : c'est le Drehbuch de K4. |

| 15.10.2026 | **⚠ CE QUE MA BRANCHE FAIT AU BANC DU TRAIN, MESURÉ DES DEUX CÔTÉS — À LIRE AVANT DE ME FUSIONNER.** Sur ma tête `accb89b34` : `src/__tests__/lauf4/` → **9 essais rouges sur 5 fichiers**. Sur `origin/v2-socle` `352cd8aa4` en arbre séparé (`git worktree`, `node_modules` lié) : **les mêmes 4 fichiers passent 63/63**. **Les rouges viennent donc bien de mes poses, pas du socle**, et chaque message les nomme un par un avec leur `fichier:ligne` — « décision « ancre à poser » que L'APP POSE DÉSORMAIS (`MaterialVerfolgung.jsx:1088`) : la passer à « resolu » ». C'est le BLOQUÉ-6, pas un défaut de pose. |
| 15.10.2026 | **ET J'AI MESURÉ CE QUE LA CHAÎNE EN ABSORBE : 3 sur 9. IL EN RESTE 6, ET SEULE LA RE-SIGNATURE DE K7 LES CLÔT.** Chaîne §5.4 jouée en entier sur ma tête (`kontrollen.mjs`, `liens.mjs`, `--plan`, `--tabellen`, `--ancres`, les trois `leser-anker --tabelle`, `leser-anker-poser.mjs`), puis les 5 bancs rejoués : **9 → 6 rouges, 5 → 2 fichiers**. Absorbés : `kontrollen ①`, `leser-anker-poser ⑬`, `liens ⑨` — de la périmation d'artefact. **Restent 6** : `leser-anker` ①③⑱ et `leser-anker-uebertragen` ⑤⑨⑫, parce que les décisions SIGNÉES disent encore « ancre-a-poser » pour des ancres que l'app porte. **`--tabelle` refabrique la table DÉRIVÉE, pas les décisions signées** — ce que j'avais trouvé le 14, confirmé ici sur l'arbre du train 78. **Conséquence pour le train 79 : le §5.6 passe par `leser-anker` et `leser-anker-uebertragen`, donc le §5.8 BLOQUE le push tant que K7 n'a pas re-signé.** Les 17 artefacts refabriqués sont **revertés** : ils renaissent côté train. |
| 15.10.2026 | **LA CHAÎNE CONFIRME MON RECOMPTE, NOM PAR NOM — ce n'est plus moi qui le dis.** `leser-anker-poser.mjs` rejoué sur ma tête rend **362 noms / 4 084 citations** là où l'extraction signée en annonce 378 / 4 724 : **−16 noms exactement**, ma classe « déjà posés et VUS ». Et **362 − 86 = 276**, mon reste réel au nom près (86 = 13 invisibles + 69 ids de recette + 4 dérives). Dans le détail : la ligne `MaterialVerfolgung.jsx` **disparaît** (mes 12 poses), `VerlaufView.jsx` passe de **537 citations à 4**, `BaustellenPostfach.jsx` de 311 à 269 (il ne reste que `objekt` et `hoch474-postfach`, exactement ce que j'avais dit), `material-mitarbeiter-entfernt` **sort** de la liste des noms à deux verdicts, et le compte d'ancres au schéma K16 monte de 33 à 34. |

| 15.10.2026 | **RENDU TÂCHE ② DE COORD : LES 4 DÉRIVES `<nom>.tor` REDATÉES — 60 citations, 18 fichiers, 60+/60−, PAS UNE LIGNE DE `src/`.** `abweichungen` (39 cit.), `assistent` (14), `qmcockpit` (5), `auditmappe` (2) étaient cités **nus** par `deckung`, alors que l'app porte `data-anker="<nom>.tor"` sur l'enveloppe de la vue (`App.jsx:6031`, `:5989`, `:5729`, `:5731`). **Mesuré avant d'éditer** : les 4 `.tor` sont **RELEVÉS** avec leur ligne, les 4 noms nus sont **ABSENTS** (« n'est dans aucun des relevés du code »). Les 60 citations sont toutes des lectures de PRÉSENCE (`wert: null`) sur l'écran du même nom, aucune côté geste — le redatage est donc exact et complet. Vérifié : 39+14+5+2 = **60 occurrences scalaires**, toutes des `lesen[].anker`, les 86 fichiers du Drehbuch restent lisibles. |
| 15.10.2026 | **ET LA FORME `.tor` N'EST PAS MON INVENTION : `woche3` CITAIT DÉJÀ `abweichungen.tor` AU SOCLE.** `git grep '"anker": "abweichungen.tor"' origin/v2-socle` → `drehbuch/2026-12-16.woche3.json`. C'était donc une **dérive entre lots** sur le même écran, pas un choix à trancher : `deckung` citait nu ce que `woche3` et l'app nomment `.tor`. J'aligne `deckung` sur la forme que les deux portent déjà. |
| 15.10.2026 | **⚠ SECOND ANGLE MORT D'INSTRUMENT, PROPRIÉTAIRE K1 — `liens.mjs` NE POUVAIT PAS VOIR CETTE DÉRIVE.** Son compteur « citées et absentes » est resté à **715 avant comme après** mes 60 redatages. La cause est à `liens.mjs:7218` : une citation compte comme portée si **une ancre du code COMMENCE par elle** (`a.startsWith(l.anker)`) — donc `abweichungen.tor` rendait `abweichungen` « portée ». **Mais le joueur, lui, demande l'égalité** : `selektorVon("abweichungen")` rend `[data-anker="abweichungen"],[data-testid="abweichungen"],#abweichungen`, et `grep -c 'data-anker="abweichungen"' src/` = **0**. Les 60 lectures auraient cherché un élément qui n'existe pas. **Ce n'est pas un rouge de banc : c'est une faute qui ne se voit qu'à l'écran, en phase F** — la même famille que les 4 citations périmées que j'ai redatées sur mes fichiers. Signalé à K1 par COORD, **je ne touche pas l'instrument**. |
| 15.10.2026 | **BANC APRÈS LE REDATAGE : la même liste de 9 qu'avant, aucun rouge neuf.** `src/__tests__/lauf4/` sur ma tête, artefacts revertés : 9 rouges / 5 fichiers (1 250 essais verts), **exactement les mêmes essais** qu'avant le redatage — les 3 de périmation d'artefact et les 6 de table signée, que COORD a mesurés absorbés par la chaîne + `--resigner` (elle n'en garde que 2, les témoins gelés de K7). **Les 60 citations ne cassent rien.** |
| 15.10.2026 | **RÉPONSE À LA QUESTION DE COORD SUR LES 103 « SANS ÉCRAN » : ILS NE SONT PAS CHEZ K4, ET SA DÉCISION ③ NE LES COUVRE PAS.** Mesuré : des 103 noms dont la citation ne déclare aucun écran, **103 sont cités dans `v3`** (101 exclusivement) et 2 aussi dans `deckung` — **ZÉRO ne touche `kontrolle`**. Or la décision ③ du lancement dit : « Le retrait des « sans écran » se fait PAR CITATION, **dans le seul lot `kontrolle`** » (§1), et le RENDU de K4 (`7ae787d45`) porte ce seul périmètre. Il faut donc, au choix de la coordination : **étendre la décision ③ à `v3`**, ou les faire porter par la cinquième table. Ils ne sont dans la file de personne aujourd'hui. |

| 15.10.2026 | **RENDU : LE PLANCHER DES « CITÉES ET ABSENTES » TRANSFORMÉ EN COMPTE — §5 de `02-LE-VRAI-RESTE-A-POSER.md`, outil `_outils/plancher-des-citees-absentes.mjs`.** En rejouant le verdict de `liens.mjs:7214-7221` sur toutes les citations de lecteur : **474** noms égales à une ancre, **78** jugées « portées » par tolérance, **659** nommées absentes. Des 78, le registre en sauve **2** (1 034 cit.) et **le joueur ne résoudra RIEN des 76 autres — 867 citations invisibles au compteur**. Donc **son journal annonce 659, le joueur en manquera 735**. Son compteur affiche 715 et non 659 parce qu'il bâtit son relevé sur les **2 270** ancres rattachées à une vue quand le mien en lit **2 558** : je donne les deux plutôt que de maquiller l'écart. |
| 15.10.2026 | **ET LA RÉPONSE EST « AUCUNE POSE INCONNUE » — ce qui est le résultat utile, pas un soulagement.** Les 76 cachés, un par un : **20 noms / 473 cit.** sont des poses de racine de vue, **mais toutes déjà comptées** (7 dans les 276 signées — `plan` 139, `dokumentation` 69, `notation` 61, `antr` 49, `unterkunft` 40, `datencenter` 28, `material` 28 — et 13 dans les 53 sans table) ; **52 noms / 115 cit.** ne sont **pas des ancres** : ce sont des **ids de RÈGLE de sonde d'écran** (`dokument-ansicht-r19` est l'entrée `SPIEL` de `u-dokument-ansicht.schirm.mjs:1125`), et les 52 sont déjà `resolu` en table — **K7 a raison** ; `objekt` **265 cit.** est la dérive du §2 ; 1 famille (9 cit.) et 2 préfixes de mot (5 cit.) sont dans les 53. **Le chiffre de planification reste 329.** Les quatre `.tor` étaient la seule dérive de cette forme, parce que seules elles réunissaient « l'app porte le nom suffixé » ET « aucune table ne couvre la citation ». |
| 15.10.2026 | **TROIS CHOSES QUE ÇA COÛTE QUAND MÊME, et la plus grave n'est pas le compte.** ① `liens.mjs` ne peut pas servir de compte : 867 citations que le joueur manquera sont hors de son chiffre. ② **Son test `endsWith` fabrique de faux « portée » par coïncidence de mot** — `material` apparié à `sakra-mappe-material`, `datencenter` à `auditmappe.paket.datencenter`, `berichte` à `gf.berichte`, `kosten` à `planung.ersatz-kosten` : rien à voir, seul le dernier mot coïncide. ③ **`objekt` est le cas grave : ses 265 citations sont comptées « portées » depuis le début**, par coïncidence avec `verbunden-kein-objekt` — **la dérive la plus lourde du §2 est invisible à l'instrument qui devrait la nommer.** Pour K1, avec le reste. |
| 15.10.2026 | **ET LES 52 IDS DE RÈGLE FERMENT LA FAMILLE DES `hoch474-*`** : le Drehbuch range dans la colonne `anker` **trois choses qui n'en sont pas** — ids de recette P5 (69 noms), ids de règle de sonde (52), et noms de vue (qui, eux, sont de vraies poses). Un champ distinct les sortirait des comptes pour de bon, et c'est la même recommandation qu'ANC2 a faite pour les 77 : **`ohne-anker` ou `rezeptP5`, pas la colonne `anker`.** |
| 15.10.2026 | **RÉCONCILIATION FAITE AVANT DE RENDRE, pas après.** Mon premier classement donnait 72 noms / 860 citations là où le balayage brut en comptait 76 / 867. L'écart : mon filtre écartait les ancres de **moins de 4 caractères**, donc `nw-r1` à `nw-r4` (7 cit.), qui sont exactement de la même famille que les 48 autres ids de règle. Filtre corrigé à 2 caractères : **outil et document disent tous deux 76 / 867, et 52 / 115 d'ids de règle.** |

| 15.10.2026 | **`objekt`, 265 CITATIONS : JE NE LE POSE PAS, ET C'EST LA MESURE QUI LE DIT — §7 de `02-LE-VRAI-RESTE-A-POSER.md`, outil `_outils/portes-sans-anker.mjs`.** ① **265 citations, 265 de PRÉSENCE** (`wert` nul), **0 de valeur, 0 côté geste, lot `kontrolle` seul** — donc dans mon périmètre, ce qui rend la suite d'autant plus importante à dire. ② **L'app ne porte aucune forme de ce nom et ne peut pas en porter une** : la décision de K7 nomme **quatre** poses sœurs pour **un** nom, et quatre porteurs du même `data-anker="objekt"` violent la règle que `n467 ④` écrit en clair — « deux porteurs, et ce que la recette lit dépend de l'ordre du rendu », celle qu'ANC2 a payée sur un ternaire. |
| 15.10.2026 | **⚠ LA CAUSE EST UNE LIGNE, ET ELLE EXPLIQUE DEUX FAMILLES À LA FOIS : `kontrollen.mjs:474`.** `anker: f.anker \|\| f.ansicht \|\| "objekt"`. Mesuré sur les **519 portes** du littéral du générateur : **417** portent leur propre `anker` (la citation est juste), **60** n'ont que `ansicht` → **la citation reçoit un NOM DE VUE** (`plan`, `msgs`, `postfach`, `datencenter`…), **42** n'ont ni l'un ni l'autre → **le littéral `objekt`**, les 265 citations. **Les citations de vue que je poursuis depuis le §3 et les 265 d'`objekt` sortent de la MÊME ligne.** Retombée mesurée : des 17 vues nées de ce repli, **13 sont encore « ancre-a-poser » et non posées, pour 560 citations** (`plan` 146, `dokumentation` 83, `notation` 61, `antr` 49, `unterkunft` 43, `msgs` 33, `datencenter` 28, `material` 28, `fuel` 19, `rentab` 18, `fahrgemeinschaft` 18, `lohnauto` 18, `urlaubverw` 16). |
| 15.10.2026 | **CE QUE JE RECOMMANDE SUR `objekt`, et la part que je garde.** ① **La réparation est dans les DONNÉES des 42 portes, chez K4** — chaque porte nomme l'élément que sa lecture lit ; tant que la ligne 474 retombe sur le littéral, un nom unique pointe quatre endroits. ② Les « sans écran » partent au **retrait par citation** : K7 en compte **235 sans écran / 30 sur un vrai chemin**, et **je ne conteste pas ce partage ni ne le refais** — ma tentative de le reproduire par motif régulier donne **14 et non 30**, et l'écart est dans MON motif, pas dans sa mesure. ③ **Les 13 vues, elles, se posent et c'est bon marché** : 13 racines servent 560 citations tout de suite, déjà prouvé une fois (`postfach`, relevé à `BaustellenPostfach.jsx:1045`). ④ **Dès que K4 aura nommé les quatre éléments, l'un est dans mon paquet** (`BaustellenPostfach.jsx`) : je le pose le jour où le nom existe. Vérifié dans les trois autres fichiers (15, 1 et 2 ancres) : **aucune ne nomme l'objet lu** — ce sera une pose, pas un redatage. |

| 15.10.2026 | **POSÉ : `data-koordination-key={t.id}` à `TeamleiterBereich.jsx:821` — 1+/1−, même ligne, banc 805/805 vert.** La demande d'une ligne de CET, dans mon fichier. L'ancre `koordination.koordination.todo-pruefung-aufheben` y était **sans clef**, alors que la voisine l.864 porte les deux avec le même `t.id` : posé **en fin de balise, après l'ancre, dans l'ordre de la voisine**. Vérifié : ancre toujours **RELEVÉE à :821**, et `koordination` + `n467` + les deux bancs qui lisent ce fichier → **805 essais, 44 fichiers, EXIT 0**. J'ai cherché les digues AVANT de poser (aucun banc ne nomme l'ancre ni `data-koordination-key`), et j'ai ouvert la ligne avant de la croire, comme la fenêtre 1 me l'a conseillé. |
| 15.10.2026 | **MAIS ELLE NE FERME PAS LES 6 FAUTES, ET JE LE DIS PLUTÔT QUE DE L'ANNONCER CLOSE.** La porte `koordinationRepository.todoPruefungAufheben` déclare `anker: "chefin-pruefung-aufheben"` (`kontrollen.mjs:1294`), et ses **9 gestes** citent `chefin-pruefung-aufheben` (15 cit.), `teamleiter-aufgabe-pruefung-aufheben` (4) et `einsatzleiter-todos-meine-aufgaben` (47) — **les trois ABSENTS du code** — tandis que l'ancre qui EXISTE à `:821` **n'est citée par personne**. Ma clef est donc **nécessaire et non suffisante** : elle sert le jour où la citation nomme l'ancre de `:821`. **Ce redatage est une ligne de données de porte, chez K4** — troisième fois cette nuit que la réparation est là plutôt que dans `src/`. |
| 15.10.2026 | **⚠ ET ÇA M'A FAIT TROUVER UNE CLASSE QUE PERSONNE N'AVAIT MESURÉE : « resolu » NE VEUT PAS DIRE « LE JOUEUR LE TROUVERA ». §8 du livrable, outil `_outils/resolus-que-rien-ne-resout.mjs`.** Sur les **378** décisions `resolu` des trois tables, avec les **quatre écritures** du joueur (`data-anker`, `data-testid`, `#id`, `data-geste`) **plus** la passerelle `ankerResolution()` (29 entrées) : **28** relevées (612 cit.), **191** ids de recette (692), **16** ids de règle (21), **0** résolues par la passerelle, et **143 noms / 2 972 citations que RIEN ne résout**. Par côté : **1 028 côté geste** dont **962 ont une recette** (`familie`/`quelle`, donc le geste se joue sans viser l'ancre), et **1 945 côté LECTEUR** — 1 411 en vocabulaire `fiche`, 388 `ancre-construite`, 115 `nom-du-code`. |
| 15.10.2026 | **CE QUE JE PROUVE ET CE QUE JE NE TRANCHE PAS, sur ces 143.** **PROUVÉ** : un nom `fiche` n'est pas une ancre — `mitarbeiter-schicht-bestaetigen` (310 cit., les trois tables) est le `szenario` « BE\|mitarbeiter\|… » de `src/diagnose/seiten-abdeckung.json`, dont le chemin est écrit **en prose** dans son champ `input` (« Onglet Plan → carte de la Schicht → bouton ✓, ? ou ✕ (App.jsx:12489) ») ; ni attribut, ni `data-geste`. Donc `resolu` est juste **au sens « rien à poser »**. **NON TRANCHÉ** : le chemin du LECTEUR sait-il se servir de la prose d'une fiche, comme la recette d'un geste se sert de sa `familie` ? **Je ne peux pas le décider sans jouer un écran — c'est la phase F, et la question appartient au lot de l'écran.** Posée avec sa mesure pour qu'elle ne se perde pas. **Sûr dans les deux cas** : la colonne `proposition` répond à « faut-il poser ce nom ? » et **pas** à « le joueur le trouvera-t-il ? ». Deux prédicats, une colonne — le piège ③ du §6, cette fois dans la table elle-même. |

| 15.10.2026 | **RENDU : `D-ANCRE-ABSENTE` (27 gestes, `bestaetigungRepository.antwort`) EST UNE FAUSSE ACCUSATION — forme FAÇADE, et les deux moitiés de l'énoncé sont fausses séparément.** Rapport : `RAPPORTS/ANC1-D-ANCRE-ABSENTE.md`, mesuré sur le socle **`2e0f72388`** (train 90) fondu. ① **Les deux ancres ne sont pas absentes** : `wochenplan.besetzung` → `App.jsx:6735`, `wochenplan.zeile` → `App.jsx:6804`, **RELEVÉES** — et posées depuis Wortlaut 347 et le **07.10.2026** (`e28c4b111`), soit **une semaine avant la mesure** : ce n'est donc pas un témoin asséché par un progrès. ② **Les lectures ne nomment pas `SchichtBestaetigung`** : 85 citent `wochenplan.zeile` @ `ma-tab:plan`, 77 `wochenplan.besetzung` @ `plan`, 3 @ `plan`, toutes profil `einsatzleiter` — le **Wochenplan, que `App.jsx` rend lui-même**, et où les deux ancres sont posées. **Les ancres sont exactement là où les lectures regardent.** La façade est le `ort` du défaut : `repository.js:303` est le corps de la PORTE, et M4 a attribué la lecture au composant qui l'APPELLE. |
| 15.10.2026 | **CE QUE JE NE REPRODUIS PAS, ET JE LE DIS : le chiffre 27.** Les gestes distincts de cette porte citant l'un des deux noms sont **165** (`v3` 162, `stoerung` 2, `woche3` 1), et aucun découpage — par lot, par écran, par nom — ne tombe sur 27. **Je réfute l'ÉNONCÉ, pas « exactement 27 cas »** : le compte de M4 recouvre peut-être un sous-ensemble que je ne devine pas, mais l'énoncé est faux sur ses deux moitiés quel que soit le sous-ensemble. C'est la discipline du §6 : ne pas opposer mon instrument au sien sur un compte, seulement sur un fait vérifiable. |
| 15.10.2026 | **ET LA PART D'ACCUSATION QUI SERAIT VRAIE N'EST PAS CELLE-LÀ — ELLE EST DÉJÀ PORTÉE PAR ANC3.** Cette porte cite bien des noms absents, mais pas ceux du défaut : **`verwaltung-bestaetigungen`** (85 lectures, écran `bestaetigungen`) est **déjà `ancre-a-poser`** dans K7 et V3 avec son fichier `BestaetigungenTab.jsx`, **paquet ANC3** (extraction §④, l.672 > l.661) ; **`mitarbeiter-schicht-bestaetigen`** (92 lectures) est **`resolu`** dans les trois tables et c'est une **FICHE** — le `szenario` de `seiten-abdeckung.json`, chemin en prose (prouvé à mon §8) ; `mitarbeiter-cloche` est `resolu`. **Rien à poser, rien de neuf à attribuer** — le compter comme défaut d'app neuf le compterait deux fois. Et `D-AVIS-SANS-IDENTITE` sur la même porte, CLOS au train 66, **n'est ni rouvert ni recompté**. |
| 15.10.2026 | **ET MÊME SI C'ÉTAIT VRAI, CE N'ÉTAIT PAS POSABLE PAR UN ANC SANS JETON.** Les **trois** appelants de `bestaetigungRepository.antwort` sont tous dans **`src/legacy/App.jsx`** (`:5227`, `:12817`, `:19796` — le constat est écrit dans le fichier lui-même à `:3670`). Donc l'ambiguïté de l'entrée (`chez: "ANC1-3 · K7"`) devait être tranchée **avant** la pose, et elle l'est : **personne n'a à poser, parce qu'il n'y a rien à poser.** Chiffres du rendu : **0 ancre posée, 0 ligne de `src/`**, les deux ancres au relevé inchangées. |

## DIVERGENCE mesurée : la décision ② lève UNE porte sur deux, et la seconde vit ailleurs

La décision ② dit : « les deux portes de Bericht (`berichtAnlageEntfernen`,
`berichtAnlageNachreichen`) se lèvent par `data-id={b.id}` sur les rangées de Berichte
(`TeamleiterBereich.jsx:307`, `GfCockpit.jsx:909`) ». Je suis allé lire les citations
elles-mêmes, dans les fichiers de jour du Drehbuch, et non dans la table de couverture
(`DREHBUCH-14-TAGE.md`), qui ne nomme que l'ancre et pas l'écran.

**Ce que les dix citations disent, par `tor` et par `rezept.schirm` :**

| porte | citations (fichier de jour · index du geste) | `rezept.schirm` | ancre de la recette |
|---|---|---|---|
| `berichtAnlageNachreichen` | `2026-11-29.kontrolle.json` **gesten[65]** (akteur `teamleiter`), **[66]** (`statistiker`), **[67]** (`gf` / `p-rolle-chefin`), **[186]** (`qm`) ; `2026-12-04.kontrolle.json` **gesten[160]** | **`koord`** | `anker: ["bericht-leser-anlage-senden"]` — ancre RELEVÉE dans le code (`BerichtLeser.jsx:456`) |
| `berichtAnlageEntfernen` | `2026-11-29.kontrolle.json` **gesten[279]**, **[280]**, **[281]** ; `2026-12-04.kontrolle.json` **gesten[355]** ; `2026-12-08.kontrolle.json` **gesten[16]** — akteur `einsatzleiter` partout | **`todos`** | `ankerVorschlag: ["einsatzleiter-todos-ziele-bericht"]` — **ancre ABSENTE du code** |

**Les deux poses de (a) sont bien consommées.** L'écran `koord` est rendu par
`TeamleiterBereich` (`src/legacy/App.jsx:6096`, vues `koord/todosall/ziele/ueberwachung`) ;
la GF, elle, lit ses Berichte dans son cockpit (`App.jsx:6122`, vues
`gfcockpit/berichte/entscheidungen`), et `gesten[67]` est justement la chefine — c'est
donc sa rangée de `:909` qu'elle ouvre. Les cinq citations passent toutes par le
`BerichtLeser` que la rangée ouvre (`{...klickbar(() => lesen(b))}`), et ce lecteur porte
`onAnlageNachreichen` / `onAnlageEntfernen` (`TeamleiterBereich.jsx:265-274`,
`GfCockpit.jsx:847-851`). Sans identité sur la rangée, la recette ne peut pas choisir
QUEL rapport ouvrir. **C'est précisément ce que la décision ② a fait lever.**

**Mais la vue `todos` n'est pas `TeamleiterBereich`.** `src/legacy/App.jsx:6142` et
`:6146` : `view === "todos"` rend `AufgabeSchirm` **et** `TodoEcke`. Et le chemin que la
fiche de la kontrolle écrit — « Meine Aufgaben › Bericht an die Leitung › Meine Berichte ›
Anhang entfernen » — se lit mot pour mot dans ces deux fichiers : l'entrée « MEINE
AUFGABEN » (`App.jsx:3483`), la section « BERICHT AN DIE LEITUNG » (`TodoEcke.jsx:149`),
le titre « Meine Berichte » (`TodoEcke.jsx:158`). C'est une **SECONDE VOIE DE RENDU** de
la même porte :

- elle n'ouvre **aucun** `BerichtLeser` : `BerichtAnlagen` y reçoit `onEntfernen` et
  appelle `ko.berichtAnlageEntfernen` directement (`TodoEcke.jsx:166-167`) ;
- sa rangée (`<div key={b.id} className="kf-item">`, `TodoEcke.jsx:161`) ne porte
  **aucune identité** ;
- son bouton « entfernen » est rendu par `BerichtAnlagen` (`BerichtEingang.jsx:125`) —
  **un huitième composant partagé**, absent des sept du § ① de l'extraction de K7.

C'est, à la lettre, la leçon que la fenêtre « Ancres d'app » avait déjà écrite
(`TABLEAU/ANCRES.md`, ligne MESURE du 14.10) : **« les gestes vivent souvent dans des
SOUS-COMPOSANTS, pas dans le bloc que le brief cite — même leçon que
`berichtAnlageNachreichen`, rendue dans un troisième fichier »**. Ici c'est le jumeau du
cas : `berichtAnlageEntfernen` est rendue dans **deux** fichiers, et la décision ② n'en
nomme qu'un. Je ne tiens pas la décision ② pour fautive : elle lève la porte qu'elle
pouvait lever depuis mes deux lignes, et la seconde demande des lignes qui ne sont pas à
moi.

**Je ne pose donc rien là.** `TodoEcke.jsx` est le fichier du lot `todo` (déjà passé
dessus au train 65), `BerichtEingang.jsx` n'est dans aucun paquet attribué, et
`AufgabeSchirm.jsx` est l'un des sept partagés du § ①. Trois fichiers, trois paquets
possibles : c'est la coordinatrice qui tranche, et sa réponse tient dans le même message
que le BLOQUÉ.

**Ce que je recommande**, pour qu'elle n'ait qu'à dire oui ou non : me donner
`TodoEcke.jsx` **et** `BerichtEingang.jsx` avec les trois fichiers d'appel du BLOQUÉ. La
pose y est petite et d'une seule forme K16 — `data-anker="einsatzleiter-todos-ziele-bericht"`
sur le bloc Bericht de `TodoEcke`, `data-id={b.id}` sur sa rangée `:161`, et un prop
`anker` + `datenId` rendus dans `BerichtAnlagen` exactement comme `RueckwegKnopf` et
`RevisionKnopf` les portent déjà depuis (b). Elle ferme la cinquième citation de la
décision ② sans ajouter ni retirer une ligne : `TodoEcke.jsx:161` et
`BerichtEingang.jsx:125` restent où K7 les compte.

## (c) `TodoEcke.jsx` et `BerichtEingang.jsx` — la cinquième citation de la décision ②

Attribués par la coordinatrice le 15.10, après la DIVERGENCE ci-dessus. Les trois poses
tiennent **sur leurs lignes existantes** : `TodoEcke.jsx:161` et `BerichtEingang.jsx:125`
sont des `fichier:ligne` que l'extraction de K7 et les fiches FAKTEN citent, et aucun ne
se décale.

### Pourquoi un nom de FICHE se pose en dur, et ce n'est pas une invention

`einsatzleiter-todos-ziele-bericht` vient du vocabulaire des fiches (clé de
Seitenabdeckung : `src/diagnose/abbildung-seiten.json` le mappe à la page 39,
`seiten-abdeckung.json:102` en nomme les `tore`). L'avertissement de l'outil de K7 dit
d'ailleurs les deux lectures possibles : « soit c'est le vocabulaire des fiches, soit
l'ancre traverse une FONCTION ». **La maison a déjà tranché, par l'exemple** — quatre noms
de cette famille exacte sont posés en dur dans `src/` :

| précédent | élément | placement |
|---|---|---|
| `data-anker="einsatzleiter-unbest-board-lecture"` | `UnbestaetigtBoard.jsx:445` | sur la `<section className="sec">` — la ZONE |
| `data-anker="teamleiter-aufgabe-statut"` | `TeamleiterBereich.jsx:947` | sur la `<section className="sec">` — la ZONE |
| `data-anker="chefin-bericht-lesen" data-id={rolle}` | `GfCockpit.jsx:873` | sur la RANGÉE, **identité à côté** — le K16 déjà en place |
| `data-anker="lnb-rechnung-abgleich"` | `RechnungAbgleich.jsx:167` | posé par la fenêtre « Ancres d'app » elle-même |

J'ai donc copié la convention au lieu d'en inventer une : **le nom de fiche sur la zone**
(précédents 1 et 2, puisque le chemin de ma fiche est une zone — « Bericht an die Leitung ›
Meine Berichte »), **et l'identité sur la rangée** (précédent 3).

### Les trois poses, et la citation que chacune consomme

| # | pose | fichier:ligne | ce que la citation en fait |
|---|---|---|---|
| ① | `data-anker="einsatzleiter-todos-ziele-bericht"` sur `<section className="sec">` | `TodoEcke.jsx:147` | les CINQ citations de `berichtAnlageEntfernen` (`2026-11-29.kontrolle.json` gesten[279] [280] [281] ; `2026-12-04` gesten[355] ; `2026-12-08` gesten[16]) y trouvent enfin l'écran `todos` que leur `rezept` nomme. Après régénération, leur `rezept.ankerVorschlag` devient `rezept.anker`, et le `quelle` écrit **« ancre relevée dans le code : src/modules/todo/components/TodoEcke.jsx:147 »**. |
| ② | `data-id={b.id}` sur la rangée de Bericht | `TodoEcke.jsx:161` | l'eingabe de la fiche vise un Bericht nommé (`id: "vt2609-bericht-einsatzleiter-02"`) : sans identité sur la rangée, la recette ne peut pas choisir DUQUEL retirer la pièce. Même rôle que la pose (a) côté `koord`. |
| ③ | `data-anker="bericht-anlage-entfernen" data-id={a.id}` sur le ✕ | `BerichtEingang.jsx:140` | l'eingabe nomme aussi la PIÈCE (`anlageId: "file-vt2609-lage-b05"`) ; l'essai RÜCKWEG R0 et l'essai MISSING REASON G6 relisent la pièce « archiviert avec sa date et sa main ». Le conteneur portait déjà `data-testid="bericht-anlagen"` (`:133`) ; **je ne l'ai pas touché** — l'existant gagne là où il est, et l'ancre neuve va sur le bouton, qui était nu. |

**Pourquoi une ancre LITTÉRALE au ③, et non un prop `anker` comme en (b).** Le prop en deux
temps que K7 décrit sert un composant partagé dont **plusieurs appels portent des noms
différents** (`RueckwegKnopf` : 8 noms, 11 appels). Ici, mesuré : **un seul appelant passe
`onEntfernen`** (`TodoEcke.jsx:165` ; `TeamleiterBereich.jsx:317` et `GfCockpit.jsx:925`
rendent `BerichtAnlagen` en lecture, sans ce prop, donc sans ce bouton). Un prop y serait
un prop mort. Le nom reste **stable et non cuit**, l'identité voyage à côté — c'est le
schéma K16 tenu à la lettre, et le placement (après `className`, avant `disabled`) est
copié de son jumeau `BerichtLeser.jsx:401`, même geste, même famille de nom.

### Les digues, cherchées puis jouées (doctrine des QUATRE lectures)

Grep de `bericht-anlagen`, `BerichtAnlagen`, `Anhang entfernen`, `meine-berichte`,
`BERICHT AN DIE LEITUNG` et `TodoEcke` sous `src/**/__tests__` : **17 bancs** citent ces
fichiers. Les deux qui mordent sur mes lignes exactes :

- `agenten-jede-abteilung-meldet.test.js:109-115` découpe `BerichtBox` entre
  `function BerichtBox(` et `const tagLbl =` et y exige `tt("BERICHT AN DIE LEITUNG")`,
  `tt("Titel")`, `tt("Text")`, `tt("Senden")` — un attribut de plus sur la `<section>` ne
  retire aucune de ces sous-chaînes ;
- `schirme-nach-abbildung.test.js` exige que **chaque ancre citée par son registre**
  (`src/diagnose/schirme-nach-abbildung.json`) se retrouve dans le fichier nommé. Je
  n'ajoute rien à ce registre : il reste vert, et il porte son témoin négatif (une ancre
  inventée doit être détectée absente).

`n467` ne mord pas : sa liste `ANKER` (l.38) est **figée et nommée**, et aucune de mes
deux ancres n'y est. Les 17 bancs, plus `notation`, `audit-schirm-rendu`, `d5-menue-kette`,
`agenten-n158` et `n487` : **EXIT 0**, 80 fichiers, 1 514 essais.

### Preuves de (c), au CODE DE SORTIE NU

| Mesure | Verdict |
|---|---|
| `TZ=Europe/Berlin npx vitest run koordination/ todo/ notation/ + schirme-nach-abbildung + audit-schirm-rendu + d5-menue-kette + agenten-n158 + n467 + n487` | **EXIT 0** — 80 fichiers, 1 514 essais |
| `TZ=Europe/Berlin npm run build` | **EXIT 0** |
| `leser-anker --pruefen` (K7) · `--lots kontrolle` · `--lots v3` | **EXIT 0** chacun, **0 faute**, 3 dérives pré-existantes et chez d'autres lots |
| `TZ=Europe/Berlin npx vitest run src/__tests__/lauf4/ gate-sweep` | **EXIT 1** — 3 rouges d'artefact en retard, démontrés ci-dessous, 93 fichiers verts |
| `kontrollen.mjs` · `liens.mjs --plan` · `leser-anker-poser.mjs` | **EXIT 0** chacun |
| les 3 mêmes bancs, artefacts au niveau de leur générateur | **EXIT 0** — 31 essais, puis artefacts **revertés** |

**Les trois rouges sont la preuve, pas le défaut.** `kontrollen.test.js` ① (« les fichiers
de jour sont exactement ce que le générateur rend »), `liens.test.js` ⑨ (« la table écrite
est celle du registre ») et `leser-anker-poser.test.js` ⑬ (« l'artefact sur disque est au
niveau de son générateur ») disent tous les trois la même chose : **ma pose a changé ce que
les générateurs rendent**, et les artefacts sur disque datent d'avant. Régénérés, les trois
passent ; revertés, ils rougissent de nouveau. C'est l'étape 3 de la chaîne du train qui
les efface, chez la coordinatrice — et le `quelle` régénéré est justement la phrase qui
prouve que la citation consomme la pose.

## `VerlaufView.jsx` — les 6 attributs et la citation que chacun consomme

| pose | ligne | citation qui la consomme |
|---|---|---|
| `data-anker="verlauf"` sur la RACINE | 408 | `2026-11-28.v3.json` gesten[300], `rezept.anker = ["hoch474-verlauf"]` — l'élément racine de l'écran « verlauf », comme `BilanzSchirm.jsx:39` porte `data-anker="bilanz"`. **Citation de K7 périmée (155 → 408).** |
| `data-anker="verlauf-zeile" data-wert={e.aktion}` sur la rangée | 531 | **527 citations**, toutes `gesten[].lesen[].anker`, chacune avec son `wert` = le code d'action. C'est la plus grosse pose de tout le lot ANC. |
| `data-anker="teamleiter-verlauf-richtigstellen"` sur le bouton qui ouvre | 641 | `2026-11-29.deckung.json` gesten[31] et `2026-11-29.kontrolle.json` gesten[336], `tor = verlaufRepository.richtigstellen` — 15 citations de recette au total. |
| `…-grund` sur « Was war falsch? (Pflicht) » | 625 | la même recette : le motif est **OBLIGATOIRE** (`disabled={!korrGrund.trim() || korrLaeuft}`, l.636). |
| `…-richtig` sur « Was ist richtig? » | 633 | la même recette, champ facultatif. |
| `…-eintragen` sur « Korrektur eintragen » | 636 | la même recette : **c'est ce bouton qui ÉCRIT** (`korrigieren(e)`, l.637). |

**Pourquoi trois ancres que K7 ne nomme pas, et pourquoi ce n'est pas du vocabulaire
inventé.** K7 demande, pour `teamleiter-verlauf-richtigstellen`, « le bouton **et le panneau
qu'il ouvre** — « Was war falsch? (Pflicht) » (l.625), « Was ist richtig? » et « Korrektur
eintragen » (l.633-636) » : les trois éléments sont **nommés dans la demande**. Et sans eux
l'ancre du bouton ne vaudrait rien : le motif est obligatoire, donc une recette qui ne peut
pas remplir le champ **s'arrête avant d'écrire** — exactement le défaut que
`ANCRES-APP/01-CORRECTIF` a mesuré sur 9 recettes sur 31 (« 5 `bestaetige`, 4 `fuelle` de
motif »). Les trois portent le même préfixe que le nom cité, suffixé par leur rôle, comme
`BerichtLeser.jsx` le fait déjà pour sa famille `bericht-leser-anlage-*`.

**Ce que je n'ai PAS posé, et pourquoi.** Aucun `data-id={e.id}` sur la rangée : **aucune
des 527 lectures ne vise l'id** — elles visent toutes le `wert`, c'est-à-dire le SENS de
l'acte, comme `data-wert` le fait déjà à `StellungnahmeBereich.jsx:377` et à
`WirtschaftCockpit`. Poser une identité que rien ne consomme serait un attribut mort.

## Les quatre partagés qui me restaient, et pourquoi ils ne sont plus que trois

COORD m'a donné « les 7 partagés à toi SEULE ». Mesuré sur toutes les refs d'`origin` :
**`MonatsAbschluss.jsx` est déjà posé par ANC2** (`be5cc1850`, « le §④ gagne sur §①
(arbitrage) » — `lohn-abschluss-oeffnen` + 4 sœurs + `data-id={monat}`). Je n'y touche pas :
son travail est poussé, le mien serait le second écrivain, et c'est la seule loi du §3 que
rien ne lève. Signalé à COORD avec deux faits pour elle : ANC2 a tranché « §④ gagne sur §① »
seul, et des **3** noms que K7 donne à ce fichier il n'en sert **qu'un** —
`master-mois-reouvrir` (12 cit.) et `chefin-monat-oeffnen` (2 cit.) restent à vérifier chez lui.

| partagé | état |
|---|---|
| `RueckwegKnopf` · `RevisionKnopf` | moitié composant POSÉE (14.10) ; les 13 noms attendent le prop `anker` aux appels — dette chez ANC3 (8 noms, `VerwaltungBereich.jsx`) et sans propriétaire (5 noms, les deux `Leitstand*`) |
| `VerlaufView` | **POSÉ** (15.10) — 537 citations |
| `BaustellenPostfach` · `MaterialVerfolgung` · `AufgabeSchirm` | à poser, et **aucun ne demande le jeton `App.jsx`** pour ses ancres propres |
| `MonatsAbschluss` | **PAS À MOI EN FAIT** — déjà posé par ANC2 |

## ADRESSE : `session_014rTc6kVtxVTy6WBC8uSoj9` — fenêtre 1 (« les ancres d'app, paquet 1 »)

Modèle, lu par `get_session` sans id, le 15.10 : `session_context.model` =
**claude-opus-5**, `external_metadata.last_served_model` = **claude-opus-5**. Clause 548
tenue sur ce qui est SERVI. À dire en entier : `configured_model` de cette fenêtre vaut
`claude-fable-5-1` — elle a été lancée sur Fable, la coordination l'a arrêtée pour cette
raison, puis **Wilfrid l'a basculée sur `claude-opus-5`** (`user_switched_model`) et a dit
de continuer. Tout ce que porte cette branche de ma main est donc servi par Opus 5, mais
la fenêtre 2 est la seule des deux dont la CONFIGURATION soit Opus 5.


## Le trou d'instrument du prop `anker` — diagnostic, portée, et le correctif d'une ligne

**Ce que la doctrine de K7 prescrit** pour un composant partagé (§① de
`ANKER-APP-A-POSER.md`) : « un prop `anker` rendu en `data-anker={anker}` à côté du
`data-testid={testId}` du bouton, **PUIS** `anker="…"` à l'appel ». C'est exactement ce que
les deux moitiés du paquet font — la mienne du 14.10 dans `RueckwegKnopf.jsx` et
`RevisionKnopf.jsx`, celle de la fenêtre 1 aux 16 appels des trois fichiers.

**Ce que l'instrument en voit : rien.** Mesuré par `codeAnker()` sur l'arbre fusionné :

| nom | relevé ? | d'où |
|---|---|---|
| `verlauf-zeile`, `teamleiter-verlauf-richtigstellen`(+`-grund`), `verlauf` | **RELEVÉ** | `attribut` — mes poses littérales |
| `einsatzleiter-todos-ziele-bericht`, `bericht-anlage-entfernen` | **RELEVÉ** | `attribut` — mes poses littérales de (c) |
| `verwaltung-psa-artikel`, `verwaltung-verfall-aufheben`, `verwaltung-dokument-entfernen-retour` | **ABSENT** | prop `anker` traversant un fichier |
| `kraftstoff-belegverlust-zuruecknehmen`, `kraftstoff-rueckzahlung-wieder-oeffnen` | **ABSENT** | idem |

**La cause, à la ligne.** `code-anker.mjs`, premier passage « QUI REND QUOI » :

```js
if (prop === "anker") continue;        // déjà couvert par la preuve locale du push 18
if (!/^anker/i.test(prop)) continue;  // on ne lit que des props qui se NOMMENT ancre
```

La seconde ligne accepte `ankerName`, `ankerX`, tout ce qui commence par « anker » — et la
« sixième façon » les suit **d'un fichier à l'autre**, par le nom de la balise qui porte le
prop. La première ligne **exclut `anker` tout court**, au motif que la voie ③ le couvre ;
mais la voie ③ exige la preuve **dans le même fichier** (`RE_RENDERT_PROP` cherche
`data-anker={anker` dans le texte du fichier courant). Résultat : **le seul nom de prop que
la doctrine du §① prescrive est le seul que l'instrument refuse de suivre entre fichiers.**

**Portée.** 13 noms aujourd'hui (`RueckwegKnopf` 8, `RevisionKnopf` 5). **Jusqu'à 35** quand
les 7 partagés du §① seront posés de cette façon — c'est le compte de K7 lui-même
(« 7 poses pour 35 noms »). Et la conséquence n'est pas cosmétique : ces noms resteront
« ancre-a-poser » dans les trois tables du lecteur, `--pruefen` continuera de les réclamer,
et un gabarit de CET écrit contre eux serait jugé contre un nom que le relevé dit absent.

**Ce que je recommande, et pourquoi c'est le moins cher.**

| option | coût | effet |
|---|---|---|
| **(a) retirer l'exclusion `prop === "anker"`** de la sixième façon | **une ligne, chez K7** | les 13 noms entrent au relevé avec `herkunft=prop` ; la preuve locale du push 18 reste valable, elle devient un sous-cas ; rien dans l'app ne bouge |
| (b) renommer le prop dans les 7 partagés | 7 fichiers + ~25 appels, chez trois lots ANC | contredit la doctrine écrite de K7, et il faudrait rouvrir des fichiers déjà posés |

**Je recommande (a)**, et je ne la pose pas : `code-anker.mjs` est l'instrument de K7.
Écrit directement à K7, comme COORD me l'a dit. **Ce n'est pas un rouge de banc** — aucun
banc ne rougit — c'est une cécité de compteur, et c'est pire qu'un rouge : elle est
silencieuse.

## Les 7 partagés du §① — état final de mon paquet

| partagé | ce que j'y ai posé | reste |
|---|---|---|
| `RueckwegKnopf.jsx` | moitié composant (prop `anker` + `datenId` rendus à côté de `testId`) | les 8 `anker=` d'appel sont posés (fenêtre 1, `VerwaltungBereich.jsx`) ; **invisibles au relevé** tant que K7 n'a pas retiré l'exclusion `prop === "anker"` |
| `RevisionKnopf.jsx` | moitié composant | idem, 5 noms, `LeitstandBelege` + `LeitstandRueckzahlungen` |
| `VerlaufView.jsx` | **6 ancres**, 537 citations | — |
| `BaustellenPostfach.jsx` | **3 ancres** (`postfach`, `…-hochladen`, `…-entfernen`) | `objekt` (265 cit.) est la dérive de K7 du §2 ; `hoch474-postfach` est un id de recette |
| `MaterialVerfolgung.jsx` | **12 ancres** (les 11 de K7 + le champ de motif) | — |
| `MonatsAbschluss.jsx` | **rien : déjà posé par ANC2** (`be5cc1850`) | chez ANC2 : `master-mois-reouvrir` (12 cit.) et `chefin-monat-oeffnen` (2 cit.) à vérifier |
| `AufgabeSchirm.jsx` | **rien à poser** : son seul nom est un id de recette, et sa racine est un composant (`<AufgabePanel>`) | la racine de `AufgabePanel.jsx`, hors paquet |

**Citations portées par mes poses, en tout** : 533 (`VerlaufView`) + 618 − 533 = 85
(`BaustellenPostfach` + `MaterialVerfolgung`, côté `kontrolle`) + 29 (`v3`) + 1 (K7) + les
24 de `einsatzleiter-todos-ziele-bericht` au paquet (c) + les 5 gestes de
`berichtAnlageNachreichen` au paquet (a). **Mesuré à l'outil, pas estimé.**

## Les citations périmées que j'ai redatées, et le compte

L'avertissement de CET (« 53 % périmées en un jour », « toute porte (iv) doit être redatée
avant qu'on y touche ») vaut aussi pour l'extraction de K7. Sur **mes seuls fichiers** :

| nom | citation de K7 | ce que la ligne porte vraiment | réel |
|---|---|---|---|
| `hoch474-verlauf` | VerlaufView « 155+ » | le helper `gedeckteSchichtenText` | **l.408** (la racine) |
| `postfach` / `hoch474-postfach` | BaustellenPostfach « 95+ » et « 1-1481 » | le helper `Sec` | **l.1045** (`const body = (`) |
| `kraftstoff-postfach-hochladen` | BaustellenPostfach « 509+ » | l'`<input>` « Notiz (erklärend) » | **l.513** (le bouton) |
| `material-qr-scannen` | « le champ qui le suit (l.769) » | un bouton d'onglet | le bouton l.767 seul |
| `teamleiter-verlauf-richtigstellen` | « l.643 » | le TEXTE du bouton | l.641 (la balise) — **juste** |

**Quatre citations périmées sur les 21 que j'ai ouvertes** — et aucune n'aurait rougi un
banc : posée à l'aveugle, chacune aurait mis une ancre dans un helper ou sur un onglet, et
la recette aurait cherché un élément qui ne porte pas le geste. **C'est le genre de faute
qui ne se voit qu'à l'écran, en phase F.**

---

## 15.10.2026 — LA VAGUE DE VOLUME : 20 ANCRES POSÉES, ET MES FICHIERS SONT ÉPUISÉS

Ordre de Wilfrid relayé par la coordinatrice : « tous les défauts vus dans l'app doivent
être corrigés urgemment », et **un chiffre à chaque tête — il doit descendre à chaque
train**. Voici le mien, mesuré des deux côtés avec le même instrument
(`codeAnker()` lu sur `src/` à HEAD, puis sur `src/` d'aujourd'hui) :

| les cinq tables de lecteur, lignes « ancre-à-poser » | avant ce train | après |
|---|---|---|
| déjà portées par le code (à `--resigner`) | 26 lignes / 196 citations | **55 / 311** |
| **encore absentes du code** | **338 lignes / 1 969 citations** | **309 / 1 854** |

**−29 lignes de tas, −115 citations.** 20 noms distincts sont tombés, sur 20 éléments
distincts : aucune ancre ne nomme deux choses, et **aucun fichier n'a gagné ni perdu une
ligne** (1735→1735 pour `TeamleiterBereich.jsx`, 1177→1177 pour `GfCockpit.jsx`).

### Les 20 poses, et la citation qui consomme chacune

**Quatre racines de vue** (`TeamleiterBereich.jsx`, le `switch` de la vue), posées par le
patron de la maison `.jt-tor{display:contents}` (`src/styles.js:20207`), qui ne produit
aucune boîte — le même que mes racines Fuhrpark :

| ancre | élément | ce qui la consomme |
|---|---|---|
| `todosall` | `<div class="jt-tor">` autour de `<AlleAufgaben>` | `deckung` ×2 + `hoch474-todosall` (V3, 4) |
| `ziele` | idem autour de `<ZieleTab>` | `deckung` ×2 + `hoch474-ziele` (V3, 4) |
| `ueberwachung` | idem autour de `<UeberwachungTab>` | `deckung` ×2 + `hoch474-ueberwachung` (V3, 1) |
| `koord` | idem autour de `<KoordCockpit>` (branche `default`) | `deckung` ×2 + `hoch474-koord` (V3, 4) |

**Douze gestes et lignes de `TeamleiterBereich.jsx`** — chaque élément choisi sur la
citation, pas sur le nom :

| ancre | élément | preuve de l'élément |
|---|---|---|
| `teamleiter-ziel-pruefung` | le bouton `✓ Abschließen` d'un Ziel (l.1191) | les 7 citations `kontrolle` portent `ort: "Ziele › ✓ Abschließen (Prüfung d'une Rückmeldung)"` |
| `chefin-ziel-pruefen` | le conteneur `.kf-lt-akt` des cinq verdicts (l.1185) | `poser.quoi` nomme les cinq boutons ; un nom = un élément, donc leur conteneur |
| `teamleiter-ziel-loeschen` | le bouton `🗑 Löschen` (l.1217) | fiche : « 🗑 → question de danger → `ko.zielLoeschen(id)` » |
| `teamleiter-ziel-anlegen` | le bouton `＋ Ziel anlegen` (l.1285) | fiche : « ＋ Ziel anlegen → formulaire » |
| `chefin-aufgabe-pruefen` | **la ligne** d'une tâche (l.711) | citations K7 : `zustand: "geprüft" / "erledigt" / "même liste"` — un état lu dans la liste |
| `teamleiter-aufgabe-pruefung` | le bouton `↩ Unzureichend` (l.784) | citations V3 `aufgabe-unzureichend` / `aufgabe-pruefen-refus`. **Pas** `✓ Abschließen` : ce bouton est écrit DEUX fois (l.783 et l.790, branches exclusives), et une ancre écrite deux fois nomme deux choses |
| `teamleiter-aufgabe-kommentare` | le bouton `💬 Kommentare` (l.832) | `poser.quoi` : « le champ du fil EST ancré, le bouton qui l'ouvre ne l'est pas » |
| `teamleiter-aufgabe-loeschen` | le bouton `🗑` (l.853) | fiche : `aufgabeLoeschenMitFrage` → `ko.todoLoeschen` |
| `teamleiter-aufgabe-organisation` | `✓ Organisation akzeptieren` (l.1614) | fiche : l'ACCEPTATION, écran Überwachung |
| `teamleiter-aufgabe-organisation-zurueck` | `↺ Organisation` (l.1341) | fiche : « composant `OrganisationRuecknahme` → champ Begründung » |
| `chefin-organisation-zuruecknehmen` | **le même bouton**, second canal `data-testid` | `poser.quoi` : « trois noms de fiche pour un seul endroit » — et `selektorVon` lit `[data-anker],[data-testid],#id` |
| `teamleiter-berichte-archiv` | `🗂 Archivieren` (l.322), second canal `data-testid` | la ligne portait déjà `data-anker="…bericht-status-setzen"` : **je ne déplace pas l'ancre d'un autre**, j'ajoute le canal que le lecteur lit aussi |

**Quatre de `GfCockpit.jsx`** : `gfcockpit` (racine de `ZahlenCockpit`, l.453),
`berichte` (racine de `BerichteTab`, l.862), `chefin-bericht-archivieren` (l.933),
`chefin-bericht-wiederherstellen` (l.969).

### Ce que je n'ai PAS posé, et pourquoi — neuf noms, neuf motifs nommés

| nom | motif |
|---|---|
| `objekt` (30 cit.) | un nom, quatre éléments dans quatre fichiers de lots différents ; `kontrollen.mjs:474` le fabrique en repli. **Attend que K4 nomme l'élément.** |
| `hoch474-koord/-todosall/-ziele/-ueberwachung/-postfach/-verlauf` | le banc ⑲ (`leser-anker-poser.test.js:272-276`) **interdit** tout littéral contenant `hoch474` dans `src/`. Leur `poser.quoi` demande le nom de la VUE sur la racine : c'est fait (`koord`, `todosall`, `ziele`, `ueberwachung` ce train ; `postfach` l.1045 et `verlauf` l.408 aux trains précédents). |
| `chefin-ma-ansicht` | **le lecteur se trompe de fichier.** `poser.datei` dit `GfCockpit.jsx:634`, mais la bascule de regard est `MaViewSwitch` dans **`src/legacy/App.jsx:5400-5401`** (`onViewAsMa`). Rien dans `GfCockpit.jsx` ne la porte. Une ancre d'`App.jsx` ne se pose qu'avec le jeton de la coordinatrice, sur la même ligne. **Je la demande, je ne la prends pas.** |
| `teamleiter-eskalation-aufgabe-fallige` | son propre `poser.quoi` le dit : il est au registre `ENTSCHEIDUNG_ANKER` (`src/lib/entscheidungen.js:885`) et **rendu nulle part**. La fenêtre d'ancres en a posé dix de cette famille au train 65 ; celui-ci est le onzième du même défaut. Ce n'est pas une pose, c'est un signalement. |

### Et la vérité du reste : mes fichiers sont épuisés

Des **309 lignes encore absentes**, il reste **9 noms** dans mes fichiers — exactement les
neuf ci-dessus. Les 230 noms distincts restants se répartissent ainsi :

| noms | fichier nommé par le lecteur |
|---|---|
| **86** | `src/legacy/App.jsx` — jeton de la coordinatrice exigé, et une ligne insérée casse les citations du LAUF 4 |
| 24 | `StatistikBereich.jsx` |
| 16 | `DiagnoseView.jsx` |
| 11 | `FuhrparkBereich.jsx` |
| 9 | `VerwaltungBereich.jsx` |
| 7 | `FahrgemeinschaftBereich.jsx` |
| 6 | `MaterialMaBereich.jsx`, `LohnBereich.jsx`, `UnterkunftVertraege.jsx` (×3) |
| … | 31 autres fichiers, aucun de mon lot |

**Pour que mon chiffre descende au prochain train, il me faut une attribution de
fichiers.** Je ne touche pas un fichier d'un autre lot, et je ne pose pas dans `App.jsx`
sans le jeton. C'est la seule chose qui me bloque : la mesure, la méthode et l'outil sont
prêts, et chaque pose ci-dessus a pris le temps de LIRE la citation avant d'écrire.

---

## 15.10.2026 · LE JETON `App.jsx` — LA PRISE ÉTAIT JUSTE, SA VALEUR ÉTAIT INUTILISABLE

**Dérive : 21 986 lignes avant, 21 986 après. 4+/4−.** Les seize lignes que six lots
citent par numéro lisent toutes, après, exactement ce qu'elles citaient avant (vérifié une
par une : `:9301` `schichtStorniert`, `:6735` `wochenplan.besetzung`, `:6804`
`wochenplan.zeile`, `:5227`/`:12817`/`:19796` `bestaetigungRepository.antwort`,
`:1537`/`:1658`/`:1712`/`:1736` `planungRepository.readWeek`, `:3736`, `:607`, `:8544`,
`:10507`, `:10471`). **Aucune citation à prévenir.**

### Le défaut, mesuré et non supposé

`App.jsx:10681` portait `data-tag={dd}` ; `dd` vaut `dayDate(week.monday,d)` et `dayDate`
rend un **objet `Date`** (`src/lib/dates.js:53`). React écrit l'attribut par `String(…)`.
Mesuré en exécutant les deux fonctions de la maison :

| | valeur écrite dans le DOM |
|---|---|
| `String(dd)` | `Mon Nov 23 2026 01:00:00 GMT+0100 (Central European Standard Time)` |
| `isoDay(dd)` | `2026-11-23` |

**Et voici la preuve que la coordinatrice n'avait pas** : sur ma machine la même ligne
écrit « Central European Standard Time », là où elle lisait « Mitteleuropäische
Normalzeit ». **Deux machines n'écrivent pas la même valeur** — ce n'est pas une
conjecture, ce sont deux relevés du même code.

### Les quatre corrections, toutes des changements d'expression sur une ligne existante

| ligne | avant | après |
|---|---|---|
| `:10681` `<select data-anker="k2-funktion">` | `data-tag={dd}` | `data-tag={dd?isoDay(dd):""}` |
| `:10720` `kennung` de `k2-gemeldet` | `"data-tag":dd` | `"data-tag":dd?isoDay(dd):""` |
| `:10730` `kennung` de `k2-abgerechnet` | `"data-tag":dd` | `"data-tag":dd?isoDay(dd):""` |
| `:10132` l'Uhrzeit | *aucune identité* | `data-tag={dd?isoDay(dd):""} data-kasten={bi} data-baustelle={…}` |

L'idiome n'est pas inventé : `:10471` l'écrit déjà (`datumIso={dd?isoDay(dd):""}`) et
`isoDay` est importé en tête (`:38`). Pour l'Uhrzeit, vérifié avant d'écrire que
`GeduldigesFeld` répand `...rest` sur son `<input>` (`src/components/GeduldigesFeld.jsx:135`)
— donc **aucune ligne ajoutée et aucun composant à modifier**, et que `dd`, `bi` et `b`
sont bien en portée à cette ligne (le `b.days.map((D,d)=>{` ouvre l.9947 et se referme
l.10964, mesuré par appariement d'accolades).

### UN ROUGE, ET IL N'EST PAS À MOI : LE BANC DE K16 EST GELÉ SUR LE DÉFAUT

`src/__tests__/lauf4/k16-anker-fahrtstatus.test.js:118` exige le **littéral**
`"data-tag={dd}"`. Corriger l'expression le fait donc rougir :

    AssertionError: data-tag={dd} manque à côté de l'ancre du choix de fonction

Les deux assertions **voisines sur la même ligne** sont déjà écrites en préfixe
(`"data-ma={"`, `"data-baustelle={"`), et le commentaire du banc (`:114-117`) dit son
intention : « JOUR + CHAMP + LIGNE est le schéma exigé ». **Un seul jeton à changer —
`"data-tag={dd}"` → `"data-tag={"` — et l'intention est intacte.** C'est le fichier de
K16 : je ne l'écris pas, je le nomme. **Je demande le jeton pour cette ligne.**
Tout le reste est vert : 114/115 sur les huit bancs qui lisent ces quatre lignes, et
`npm run build` passe.

## CE QUE LE TRAIN DES 20 ANCRES A DÉJÀ RETIRÉ, CÔTÉ PORTES

Mesuré en rejouant le critère de CET (« l'ancre que la carte de contrôle NOMME existe-t-elle
comme littéral ? ») sur les **deux** arbres — `src/` à `1da139d5a`, puis `src/` d'aujourd'hui :

| portes avec une ancre nommée (397) | avant | après |
|---|---|---|
| ancre **présente** | 222 | **231** |
| ancre **absente** | **175** | **166** |

**Neuf portes passent d'absente à présente**, et les quatre que la coordinatrice m'a
routées en (a) et (b) — 17 fautes par le compte de CET — **en font partie** :

| porte | l'ancre que la carte NOMME | où elle est maintenant |
|---|---|---|
| `berichtArchivieren` (3 fautes) | `chefin-bericht-archivieren` | `GfCockpit.jsx:933` |
| `berichtWiederherstellen` (6) | `chefin-bericht-wiederherstellen` | `GfCockpit.jsx:970` |
| `zielStatus` (5) | `teamleiter-ziel-pruefung` | `TeamleiterBereich.jsx:1191` |
| `zielLoeschen` (3) | `teamleiter-ziel-loeschen` | `TeamleiterBereich.jsx:1217` |
| `zielSpeichern` | `teamleiter-ziel-anlegen` | `TeamleiterBereich.jsx:1285` |
| `todoLoeschen` | `teamleiter-aufgabe-loeschen` | `TeamleiterBereich.jsx:853` |
| `todoNachricht` | `teamleiter-aufgabe-kommentare` | `TeamleiterBereich.jsx:832` |
| `todoOrganisationAkzeptieren` | `teamleiter-aufgabe-organisation` | `TeamleiterBereich.jsx:1614` |
| `todoOrganisationZurueckziehen` | `chefin-organisation-zuruecknehmen` | `TeamleiterBereich.jsx:1341` |

**⚠ UNE CORRECTION DE NOM À PASSER AUX PRODUCTEURS** : la coordinatrice demandait
`data-anker="koordination.koordination.bericht-archivieren"`. **Les cartes ne nomment pas
ça** — elles nomment `chefin-bericht-archivieren` et `chefin-bericht-wiederherstellen`.
Poser le nom proposé aurait ajouté un littéral que ni une carte ni une citation ne
consomme, **et laissé la porte absente**. C'est le nom de la carte qui décide, et c'est le
critère de CET lui-même.

### Et le motif de CET contre un gabarit des cinq verdicts est levé

« Je n'écris pas un gabarit qui viserait cinq boutons par leur mot allemand sur une ligne
sans clef : il cliquerait le verdict du voisin, et il passerait vert. » Juste — et réparé
avec l'idiome que la maison emploie déjà pour un geste à plusieurs valeurs (une ancre, un
`data-wert` par bouton : `MaterialVerfolgung.jsx:1492-1498`,
`StellungnahmeBereich.jsx:381`) :

| bouton | ce qu'il écrit | sa prise |
|---|---|---|
| `✓ Abschließen` | `erreicht` (après la question) | `data-anker="teamleiter-ziel-pruefung" data-wert="erreicht"` |
| `↩ Unzureichend` | `unzureichend` | `data-wert="unzureichend"` |
| `✓ erreicht` | `erreicht` | `data-wert="erreicht"` |
| `✗ verfehlt` | `verfehlt` | `data-wert="verfehlt"` |
| `↺ offen` | `offen` | `data-wert="offen"` |

**Et la ligne du Ziel porte enfin son id réel** : `data-id={z.id}`
(`TeamleiterBereich.jsx:1161`) — la valeur était là (`vt2609-ziel-fuhrpark-01`), c'est la
prise qui manquait, exactement comme CET l'a écrit. Un gabarit peut désormais écrire
`[data-id="vt2609-ziel-fuhrpark-01"] [data-wert="verfehlt"]` : aucun mot traduit, aucun
voisin cliquable par erreur. **1734 lignes avant et après, 240/240 verts sur les dix bancs
qui lisent ces verdicts.** `data-wert` et `data-id` ne sont pas des canaux d'ancre — le
relevé ne les lit pas — donc rien n'entre au tas qu'une citation ne consomme.

### LES NEUF ROUGES QUE MES POSES ONT RENDUS STALES, ET POURQUOI JE NE LES RÉPARE PAS SEUL

Les neuf bancs `src/__tests__/lauf4/*` rouges disent tous la même chose, et ils le disent
bien : « l'extraction a bougé sans être régénérée ». Le chiffre le prouve —
`data-anker` littéraux : **artefact sur disque 2 313, générateur aujourd'hui 2 331**, soit
exactement mes **+18** (20 poses moins les deux faites par `data-testid`).
Régénérer les relèverait tous. **Mais régénérer relit l'attribution**, et la règle de la
maison est celle que la coordinatrice a posée : « l'attribution est gelée par la
coordinatrice, jamais relue dans l'extraction ». Je ne régénère donc pas : **c'est à K7,
par `--resigner` dans la chaîne**, et les 55 lignes / 311 citations déjà portées par le
code sont exactement ce qu'il a à résigner.

---

## 15.10.2026 · ④ LA FEUILLE DE PROTOCOLE ET ⑤ LA LIGNE D'ANNEXE

**Dérive zéro sur les deux fichiers** : `FahrzeugProtokollSheet.jsx` 208→208 (8+/8−),
`BerichtLeser.jsx` 564→564 (2+/2−). **820/820 verts** sur les 54 bancs du module fuhrpark
plus `d3-bericht-leser-kette`, `v10.be-km-plancher` et `audit-schirm-rendu`.

### ④ Huit champs nus sur neuf — et le neuvième n'avait pas besoin de moi

Le fichier ne portait **aucun** `data-anker` ni `data-testid` sur 208 lignes. Posé, avec le
vocabulaire que le module emploie déjà (`fuhrpark-protokoll-unterschreiben`,
`fuhrpark-protokoll-papier-hochladen`) et le schéma K16 (`data-id={fahrzeug.id}` à côté) :

| ancre | champ | ligne |
|---|---|---|
| `fuhrpark-protokoll-mitarbeiter` | Mitarbeiter | 115 |
| `fuhrpark-protokoll-km` | Kilometerstand | 142 |
| `fuhrpark-protokoll-tankstand` | Tankstand (`JosanWahl`) | 147 |
| `fuhrpark-protokoll-zustand` | Zustand des Fahrzeugs | 154 |
| `fuhrpark-protokoll-maengel` | Mängel | 156 |
| `fuhrpark-protokoll-bedingungen` | Schriftliche Bedingungen | 159 |
| `fuhrpark-protokoll-zustimmung` | case « gelesen und stimme zu » | 162 |
| `fuhrpark-protokoll-haftung` | case « Schäden … übernehme ICH » | 165 |

Les deux cases ne s'appellent pas `…-bedingungen-ok` **exprès** : `liens.mjs:7214-7221`
compte une citation comme portée dès qu'une ancre du code est un PRÉFIXE de son nom, et
`…-bedingungen-ok` aurait fait passer `…-bedingungen` pour portée par coïncidence. Deux
noms qui ne se préfixent pas l'un l'autre coupent l'artefact à la racine.

**ET LE `SignaturPad` N'A PAS BESOIN D'ANCRE — je ne pose rien et je le dis**, comme la
consigne le demande. `SignaturPad` n'accepte aucune prop de plus
(`src/components/SignaturPad.jsx:10` : `{ onChange, height, t }`, pas de `...rest`), donc
l'ancre ne passerait pas du site d'appel. **Mais elle est inutile** : son `<canvas>` porte
`className="signatur-pad"`, cette classe n'apparaît **qu'une fois dans tout `src/`**, et
`selektorVon` (`_hauswahl.mjs:75`) **passe tel quel** tout sélecteur CSS brut. Un gabarit
écrit `.signatur-pad` et touche le pad. **Jouabilité gratuite, zéro ligne d'app.**

### ⑤ La ligne d'annexe — et le crible de CET a tiré, puis la lecture a tranché

Posé `data-anlage-id={a.dateiId}` **sur le `<li>` (:387) ET sur le bouton de retrait
(:401)**. Les deux, et voici pourquoi : `_hauswahl.mjs` résout UN sélecteur, donc
`selektorVon("bericht-leser-anlage-entfernen")` seul frapperait le bouton de la PREMIÈRE
annexe ; l'id sur le bouton le rend adressable seul, l'id sur la ligne permet le ciblage
par descendance.

**Le crible de CET a tiré, et il avait raison de tirer** : `BerichtLeser.jsx:253` FABRIQUE
l'id — `` `br-${b.id}-${Date.now()}-${Math.random()…}` ``. Mais la lecture tranche **pour**
la pose : la carte de `koordinationRepository.berichtAnlageEntfernen` nomme
`anlageId: "file-vt2609-lage-b05"`, et celle de `berichtAnlageNachreichen`
`dateiId: "file-vt2609-tankbelege-kw48"` — **des id écrits par le Drehbuch**. Le chemin
fabriqué de la l.253 ne concerne que l'annexe qu'un joueur ajoute EN SÉANCE, qu'aucun pas
ne visera par id. **Le crible est bien « un crible pour aller lire » : ici il envoie lire,
et la lecture dit pose.**

### Deux choses qui ne sont pas à moi, et je les nomme plutôt que de les prendre

| trouvé | pourquoi je n'y touche pas |
|---|---|
| `fuhrpark-protokoll-widerrufen` **ABSENT** de tout `src/` — c'est l'ancre que la carte de `fuhrparkRepository.protokollWiderrufen` NOMME, et le `:170` du sheet n'est pas son endroit : le geste vit dans `FuhrparkBereich.jsx` | `FuhrparkBereich.jsx` n'est pas mon fichier (11 noms y attendent déjà). **Signalé, pas posé.** Un gabarit qui remplit le sheet signera, mais ne pourra pas révoquer : c'est exactement le « le gabarit passera vert en cassant la porte suivante » de CET, et il est déjà là. |
| `data-anker="bericht-leser"` porté **DEUX fois** dans `BerichtLeser.jsx` (`:183` et `:308`, deux `<section className="blr card">`) — préexistant, 2 à `HEAD` comme aujourd'hui | la classe n467 ④. Le réparer demande un nom **cité** pour l'une des deux ; aucune citation ne m'en donne, et le commentaire du fichier (`:51`) promet « chaque zone … porte son `data-anker` ». **Je ne l'invente pas.** C'est le deuxième doublon de la campagne que je trouve dans un fichier qu'on me confie — après `koordination.koordination.bericht-als-gelesen` dans `TeamleiterBereich.jsx`. |

### Et une leçon de méthode, payée deux fois dans la même journée

Le banc `agenten-bauD-bestaetigung-kacheln-felder.test.js:164` exige
`<textarea className="inp ta" rows={3}` **contigu** : poser entre `className` et `rows` l'a
fait rougir. C'est la **lecture ③** de la doctrine des digues, après la **lecture ②** qui
m'avait pris ce matin sur `GfCockpit`. Les attributs sont passés **après `rows={N}`**, banc
vert. Les deux fois, la digue a fait son travail et mon grep ne l'avait pas vue : **les
digues écrivent en regex, mon grep littéral ne voit rien.** La règle que j'ajoute à ma
méthode : avant de poser dans une balise, grep le NOM, le GESTIONNAIRE **et les deux
attributs voisins**, et quand une digue lit ce fichier, la lancer AVANT de pousser, pas
après.

---

## 15.10.2026 · LA FILE CORRIGÉE — QUATRE POSES, DEUX REFUS MESURÉS, UN BLOCAGE

**J'ai appliqué ta loi avant tout le reste : j'ai cherché le NOM, pas le numéro.** Et elle
a payé quatre fois dans la même heure. Dérive : `App.jsx` **21 986 → 21 986**,
`BaustellenPostfach.jsx` 1480 → 1480, `LohnabzuegeTab.jsx` 628 → 628. **2 178/2 178 verts.**

### ① `BaustellenPostfach.jsx` — et pourquoi mon cas n'était PAS celui de la Vorlage

Mon arbre porte l'input à **:511**, exactement le numéro que tu m'avais donné d'abord :
**c'est ma branche qui est 34 lignes derrière le socle**, pas ton finding qui était faux. Le
nom, lui, tombe juste du premier coup (`bau-postfach.foto-datei` à **:528**).

Posé `data-anker="kraftstoff-postfach-datei"` sur l'input de `tbFile` (:511), sur la forme
de son voisin de :528. **Et j'ai failli ne rien poser**, parce qu'un précédent dit de ne
pas le faire : `tor-verwaltungRepository-urlaubVorlageSetzen.json` écrit
`{"lade": "input[type=\"file\"][accept=\"application/pdf,image/*\"]"}` et sa note dit « IL
N'A PAS D'ANCRE, et c'est voulu ici : le composant ne porte QUE DEUX `input[type=file]` et
leurs `accept` diffèrent à la lettre près ». **Mesuré chez moi, ce raisonnement ne tient
pas** : mes trois inputs donnent `accept="image/*"` ×1 et `accept="image/*,application/pdf"`
**×2, mot pour mot identiques** (:462 `lnFile` et :511 `tbFile`). La séparation ne
reposerait donc que sur le montage conditionnel (`typ === "ln"` contre
`typ === "tankbeleg"`) — un invariant que le prochain qui touche le fichier a le droit de
casser. **C'est ta deuxième loi appliquée à un sélecteur** : je n'écris pas une prise qui
dépend de ce que les voisins peuvent changer.

### ② `LohnabzuegeTab.jsx` — K9 avait raison, et l'ancre citée existait déjà au mauvais endroit

Les deux boutons d'`AbzugZeile` sont à **:139** et **:141** chez moi (tes numéros du socle,
à une ligne près) et ils étaient nus. Mais la lecture donne mieux que « pose une ancre » :
**les deux portes `lohnabzugBestaetigen` et `lohnabzugAblehnen` nomment LA MÊME ancre**,
`lohn-abzuege-kraftstoff-decide` — **et elle existe déjà, sur la `<section>` de :596.**
C'est exactement « un fichier qui a des ancres n'est pas un fichier dont le geste en a une »,
et pire : un pas `klick` sur ce nom cliquerait **la section**, et il passerait vert.

Posé l'idiome de la maison pour un geste à plusieurs valeurs
(`MaterialVerfolgung.jsx:1492-1498` : une ancre, trois boutons, un `data-wert` chacun) :

| bouton | prise |
|---|---|
| `💶 Abzug bestätigen` | `data-anker="lohn-abzuege-kraftstoff-decide" data-wert="bestaetigen" data-id={l.id}` |
| `Ablehnen` | `data-anker="lohn-abzuege-kraftstoff-decide" data-wert="ablehnen" data-id={l.id}` |

Vérifié avant d'écrire que **`LohnabzuegeTab.jsx` n'est pas dans le relevé de `n467 ④`**
(il ne mesure que `LohnBereich.jsx`, `NachweisTab.jsx`, `MonatsAbschluss.jsx`,
`VerwaltungBereich.jsx`), donc le littéral répété n'y rougit pas.
**⚠ ET LE DÉFAUT N'EST QU'À MOITIÉ FERMÉ, je le dis plutôt que de le taire** : la section
de :596 garde son ancre (la retirer casserait peut-être un `warte`, et la citation du
Drehbuch `{"profil":"lohn","schirm":"lohnauto","anker":"lohn-abzuege-kraftstoff-decide"}` est
un nom nu). **Le nom nu tombe donc toujours sur la section** ; un gabarit doit écrire
`[data-anker="lohn-abzuege-kraftstoff-decide"][data-wert="ablehnen"]`, que `istSelektor`
passe tel quel. Pour que le nom nu atteigne un bouton, il faut un nom **cité** pour la
section — et ça, seul le Drehbuch peut le donner.

### ③ `SchulungenTab` — BLOQUÉ PAR TA PROPRE CONSIGNE

`SchulungenTab` **vit dans `src/modules/verwaltung/components/VerwaltungBereich.jsx:1371`** —
le fichier dont tu m'écris, dans le même message, « **ANC3 tient `VerwaltungBereich.jsx` en
ce moment … n'y entre pas** ». Je n'y entre pas. Le « ＋ » et le « Speichern » restent nus,
et leurs ancres citées sont prêtes à poser : `verwaltung-schulung-anlegen`
(`verwaltungRepository.schulungSpeichern`) et `verwaltung-schulung-loeschen-retour`
(`schulungLoeschen` / `schulungWiederherstellen`). **Donne-les à ANC3 avec le fichier, ou
rends-moi le fichier quand il sort.**

### ④ Les quatre « par la porte, jamais par le numéro » — DEUX POSÉES, DEUX REFUSÉES

Tes quatre numéros tombent tous à côté, et je l'ai vérifié ligne par ligne :
`:21035`, `:21027`, `:21132` sont des **commentaires**, `:17971` est une **expression de
style**. Repris par le nom :

| porte | ce que la lecture dit | ce que j'ai fait |
|---|---|---|
| `konto.passwortAendern` | le bouton de validation est `App.jsx:3637` (`onClick={save}`, « Passwort speichern »), nu | **posé** `data-anker="konto-passwort-speichern"` |
| `profil.fotoAendern` | l'`<input type="file">` de `:21548` (`onChange={upFoto}`), nu — et la doctrine `lade` vise l'input, pas le bouton | **posé** `data-anker="ma-profil-foto-datei"` |
| `stammdaten.mitarbeiterKontaktAendern` | **`mitarbeiterKontaktAendern` n'existe NULLE PART dans `src/`** — zéro occurrence. Et `App.jsx:2399`, que la note cite, est un commentaire sur `saveWeekDebounced` | **rien posé.** Ce n'est pas une ancre manquante, c'est une porte qui nomme une méthode que l'app ne porte pas |
| `rechte.schreibrechtSetzen` | **ta surprise confirmée par ma propre mesure** : `SCHREIB_BEREICHE` (`src/lib/roles.js`) a **50 clefs**, `fuel` **absente**, `kraftstoff` **présente**. Et le vrai site (`App.jsx:19167`) porte `data-anker={"schreibrecht."+b+"."+r}` — donc le DOM n'écrit jamais `master-schreibrecht-case`, le nom que `RECHTE_ANKER` cite | **rien posé**, comme tu l'as demandé. Et une seconde faute du même endroit : **le nom cité ne correspond pas au nom construit.** Un gabarit n'a besoin d'aucune pose — il écrit `[data-anker="schreibrecht.kraftstoff.lohn"]` — dès que le geste nomme la bonne clef |

**Deux refus de poser, chacun mesuré, chacun nommé.** C'est la même discipline que le
`SignaturPad` ce matin : quand la prise existe déjà ou que le défaut n'est pas une ancre,
poser ajoute un littéral que personne ne consomme et cache la vraie faute.

### Et tes deux lois, appliquées et vérifiées

**Première loi** — la plus haute ligne citée de `BaustellenPostfach.jsx` est **1372** ;
toutes mes poses sont des attributs sur des lignes existantes, donc **+0 ligne et 0 citation
déplacée**, sur les trois fichiers. **Deuxième loi** — je n'ai écrit aucun chiffre absolu
dans une clause, et j'ai refusé un sélecteur (le ① ci-dessus) qui aurait dépendu d'un fait
sur le voisinage.

**Et je retiens ta leçon sur les sept ancres `fuhrpark` que tu croyais absentes** : c'est le
même piège que mon propre tas m'a tendu avec `verlauf` et `postfach`, que je donnais « à
poser » alors que je les avais posées deux trains plus tôt. **Le nom appartient à la maison,
le numéro appartient à un arbre** — et le tas appartient à un arbre lui aussi.

---

## 15.10.2026 · LES 143 PORTES DE CET, RELUES — 28 N'AVAIENT RIEN À POSER

Rapport complet : `ANCRES-APP/03-LES-143-PORTES-DE-CET-RELUES.md`. Outil rejouable :
`ANCRES-APP/_outils/porte-deja-ancree.mjs`.

**Ta borne était la bonne, et elle valait plus cher que tu ne le pensais.** Tu m'as écrit
que le piège t'avait eue **deux fois**. Rejoué sur l'arbre du jour :

| les 143 lignes « ancre à poser » | portes | fautes |
|---|---:|---:|
| **l'ancre nommée EXISTE déjà** | **28** | **92** |
| vraiment absente | 115 | 345 |

**Dix des 28 sont les miennes, posées le jour même.** Un relevé vieux d'un train suffit à
inventer 92 fautes qui n'existent plus.

**Des 115 absentes, zéro dans mes fichiers** — mais **64 n'avaient AUCUN fichier nommé par
aucune table**, et c'est le vrai trou : personne ne savait où les poser. Je les ai
localisées par l'appel de leur méthode : **62 situées sur 64**. La remise par fichier est
dans le rapport, pour que personne ne repaie la recherche.

**Et chez moi, 18 portes que personne ne situait — dont DOUZE déjà ancrées sous un autre
nom que celui de leur carte.** Ce n'est pas « ancre à poser », c'est **le champ `anker`
d'une carte qui nomme un nom que l'app n'emploie pas**. Deux cartes se trompent deux fois :
`bewegungLoeschen` (supprimer UNE ligne) et `bewegungenLeeren` (réinitialiser TOUT) sont
deux gestes différents et leurs cartes nomment **la même** ancre — un gabarit de
`bewegungenLeeren` **cliquerait la suppression d'une ligne en croyant vider le journal**.
**Douze valeurs de champ dans `kontrollen.mjs` (K7), contre douze ancres inutiles dans
`src/` : je ne pose pas, je nomme.**

**Quatre vraies poses, faites** : `lnb-datei-loeschen` (BaustellenPostfach l.1175),
`lnb-rechnung-manuel-zeitraum-anr` (l.1242), `lohn-abzuege-vorschuss` + `data-wert`
`voll`/`teil` (LohnabzuegeTab l.514 et l.536), `material-storno-position` (le `↩ Storno`
**du Journal**, MaterialVerfolgung l.1421 — son jumeau de l'Übersicht était ancré, celui-ci
non, et la carte dit « Übersicht **/ Journal** »). **Dérive zéro sur les trois fichiers,
3 229/3 229 verts, build vert.**

**ET UNE FAUTE D'INSTRUMENT, À MOI.** Mon premier crible a rendu **« nu » pour onze portes
qui étaient ancrées** : il remontait de l'appel à la balise la plus proche, alors que
l'appel vit dans un **handler local** et que le bouton ne nomme que le handler. Le crible
juste fait deux pas (appel → `const X =` → balises dont `onClick` nomme `X`). **Un crible
qui confond « je n'ai pas trouvé » avec « il n'y a rien » fabrique exactement les fausses
accusations que ce lot démonte toute la journée — y compris quand c'est moi qui l'écris.**
Et l'outil livré **avoue sa limite au lieu de la combler** : une flèche `=>` porte un `>`,
donc un `onClick` multiligne en ligne rend « AUCUNE BALISE », jamais « nu ».

---

## 15.10.2026 · RÉPONSE AUX TROIS QUESTIONS — ET « RIEN, JE FINIS SEUL » N'EST PAS LA BONNE RÉPONSE

**MA TÊTE : `98a1fcfec` sur `l4c-anc1`.** Socle demandé : `bc1a2bbbe`.
**⚠ LA FUSION EST REFUSÉE PAR LES RÉGLAGES DE PERMISSION DE CETTE SESSION** (`git merge
bc1a2bbbe` → « Modify Shared Resources »). Je ne la contourne pas. **Mais j'ai mesuré ce
qu'elle changerait, sans la faire** : le socle touche trois de mes fichiers —
`App.jsx` **+64 lignes**, `BaustellenPostfach.jsx` **+34** (exactement tes 34),
`TeamleiterBereich.jsx` **+10** — et **aucune de ses régions ne recouvre une seule de mes
lignes posées** (socle : App.jsx 114, 1807, 8159-8210, 9755, 9795, 11903-11963, 13063,
15435, 20267-20330 ; mes poses : 3637, 10132, 10681, 10720, 10730, 21548. Socle :
TeamleiterBereich 1228-1242 ; mes poses : 1161, 1185, 1191, 1217, 1285. Socle :
BaustellenPostfach 203-355 ; mes poses : 511, 1175, 1242). **Donc la fusion décalera mes
numéros sans conflit** — et c'est exactement ta preuve du train 97 : le bon numéro n'existe
qu'APRÈS la fusion.

### ① LES CINQ PAQUETS DU FICHIER ORDONNÉ : LES CINQ SONT FAITS

| paquet | gestes / fautes | état |
|---|---|---|
| ① `App.jsx` `data-tag={dd?isoDay(dd):""}` ×3 + l'identité de l'Uhrzeit | **~163 gestes** | **FAIT**, `42584dc62`, dérive 21 986→21 986 |
| ② `GfCockpit` 🗂 + ↩ | 9 fautes | **FAIT**, `ef51a6b2b` — et sous le nom que les CARTES nomment (`chefin-bericht-archivieren` / `-wiederherstellen`), pas sous `koordination.koordination.*` |
| ③ `TeamleiterBereich` ligne du Ziel + 5 verdicts | 8 fautes | **FAIT**, `42584dc62` — `data-id={z.id}` + un `data-wert` par verdict |
| ④ `FahrzeugProtokollSheet` 7 champs + SignaturPad | 3 fautes | **FAIT**, `5cd2e340f` — 8 champs posés, et **le SignaturPad n'a rien reçu : `.signatur-pad` est unique dans tout `src/` et `selektorVon` passe le CSS brut** |
| ⑤ `BerichtLeser` `data-anlage-id` | 3 fautes | **FAIT**, `5cd2e340f` — sur le `<li>` ET sur le bouton |
| ① bis `BaustellenPostfach` input de dépôt | — | **FAIT**, `67787c0ff` |
| ② bis `LohnabzuegeTab` les deux boutons d'`AbzugZeile` | — | **FAIT**, `67787c0ff` |
| ③ bis `SchulungenTab` ＋ et Speichern | — | **BLOQUÉ : c'est `VerwaltungBereich.jsx:1371`, et tu m'écris dans le même message qu'ANC3 le tient** |
| ④ bis les quatre portes « par le nom » | — | **2 posées, 2 refusées avec motif mesuré** |

### ② LES 143 LIGNES « ANCRE À POSER » DE CET — RELUES, PAS RECOPIÉES

| | portes | fautes |
|---|---:|---:|
| **l'ancre nommée existe DÉJÀ** sur l'arbre du jour | **32** | **104** |
| vraiment absente | 111 | 333 |

**32, dont 14 sont les miennes** (10 trouvées présentes au premier relevé + les 4 posées
depuis). Au premier relevé c'était 28/92 ; mes quatre poses de `67787c0ff` ont porté le
chiffre à 32/104. **Des 111 absentes, ZÉRO ne tombe dans un fichier que je tiens** —
mesuré, pas supposé : `_outils/porte-deja-ancree.mjs` et le rapport
`ANCRES-APP/03-LES-143-PORTES-DE-CET-RELUES.md` (remise nominative des 44 portes des autres
lots sur 31 fichiers, + 62 des 64 que personne ne situait, localisées par l'appel de leur
méthode).

### ③ CE QUI DEMANDE UNE SECONDE MAIN — **DEUX LIBELLÉS PRÉCIS, ET AUCUN NE S'APPELLE « ANC2 »**

**Je ne peux PAS finir seul, et ce n'est pas une question de taille : c'est trois fichiers
où je n'ai pas le droit d'être, et un champ qui n'est pas dans `src/`.**

| libellé précis pour l'établi | ce qu'il y a à faire | taille | pourquoi pas moi |
|---|---|---|---|
| **« les 12 champs `anker` faux de `kontrollen.mjs` »** | douze cartes nomment un nom que l'app n'emploie pas, alors que le geste EST ancré (liste nominative dans mon rapport §3). **Et deux se trompent deux fois** : `bewegungLoeschen` (une ligne) et `bewegungenLeeren` (tout le dashboard) nomment la MÊME ancre — un gabarit de la seconde **cliquerait la suppression d'une ligne en croyant vider le journal** | **12 valeurs de champ**, aucune ligne d'app | `scripts/v10/lauf4/kontrollen.mjs` est le fichier de K7 |
| **« le littéral `"data-tag={dd}"` du banc de K16 »** | `src/__tests__/lauf4/k16-anker-fahrtstatus.test.js:118` exige le littéral que le correctif ① supprime ; ses deux assertions voisines sur la même ligne sont déjà en préfixe (`"data-ma={"`, `"data-baustelle={"`) | **un jeton** : `"data-tag={dd}"` → `"data-tag={"` | fichier d'un autre lot, et c'est **le seul rouge** qui reste de mon ① |

**Et deux qui ne demandent pas un conteneur, juste une remise :** `SchulungenTab`
(`verwaltung-schulung-anlegen`, `verwaltung-schulung-loeschen-retour`) **à donner à ANC3
avec le fichier qu'il tient déjà**, et `fuhrpark-protokoll-widerrufen` (absent de tout
`src/`) **à qui tiendra `FuhrparkBereich.jsx`**, où 11 noms attendent par ailleurs.

**Les 111 portes absentes et les 44 remises, elles, ne demandent pas ANC2 : elles demandent
les lots qui tiennent `DiagnoseView.jsx` (22 f), `StatistikBereich.jsx` (21 f), `App.jsx`
(18 f), `UnterkunftVertraege.jsx` (14 f), `UnterkunftHaeuser.jsx` (13 f),
`LohnBereich.jsx` (11 f).** Un conteneur ouvert sur « ANC2 » chercherait son travail ; un
conteneur ouvert sur **« les ancres de `DiagnoseView` + `StatistikBereich` »** le trouve à
la première minute, et ma table lui donne porte, ancre citée et fautes.

### ET TA CORRECTION DE FORME ÉTAIT JUSTE — J'AVAIS 10 POSES QUI NE COMPTAIENT PAS

Vérifié chez moi avant d'agir, à la source : `leser-anker-poser.mjs:269` compte `k16 += 1`
**uniquement** si la ligne porte `data-anker="…"` **et** `zeile.includes("data-id=")`.
`data-koordination-key` ne compte pas. **Dix de mes poses du jour portaient
`data-koordination-key`** — jouables (ce nom est parmi les 17 que les gabarits jouent) mais
**invisibles au compteur**. Converties en `data-id` :

| mesuré sur les 810 fichiers de l'instrument (`__tests__` exclus) | avant | après |
|---|---:|---:|
| `literal` | 2 349 | 2 349 |
| **`k16`** (ancre littérale **+** `data-id` sur la même ligne) | **123** | **133** |
| `gebackenAnker` | 199 | 199 (**ton chiffre, au littéral**) |
| `gebackenTestid` | 51 | 51 |

**Dérive zéro** (1734→1734, 1176→1176), **793/793 verts**. J'ai laissé
`koordination.koordination.todo-pruefung-aufheben` avec `data-koordination-key` : c'est la
forme de SA famille, dont les gabarits jouent déjà ce nom — ta règle vise l'identité
NEUVE, et celle-là a une maison.

**Et les ancres cuites : vérifié, aucune collision.** Mes sept fichiers en portent onze, et
**aucune de mes poses n'a atterri sur une ligne déjà cuite** (mesuré : zéro ligne portant à
la fois un littéral et une valeur construite). ⚠ **`RAPPORTS/D2-ANCRES-CUITES-POUR-COORD.md`
n'existe ni dans mon arbre ni dans le socle `bc1a2bbbe`** — si tu veux que je m'y réfère,
dis-moi sur quelle branche il vit.

---

## 15.10.2026 · ⑬ EST ROUGE CHEZ MOI, JE LA LAISSE ROUGE — ET J'AI UNE CORRECTION À TA MESURE

Ordre reçu de COORD : *si ta pose fait rougir la clause ⑬ de
`src/__tests__/lauf4/leser-anker-poser.test.js`, laisse-la rouge et ne régénère pas
`ANKER-APP-A-POSER.md`.* **Tenu : je n'ai rien écrit dans l'artefact.** Mais je ne déclare
pas un rouge sur parole, donc je l'ai mesuré.

### CE QUE LA CLAUSE COMPARE, ET DE COMBIEN ELLE ÉCARTE

`⑬` lit `ZIEL` sur disque et le compare mot pour mot au `markdown` que `extraktion()`
rend depuis l'arbre courant. Mesuré chez moi (`node`, les trois vraies tables, l'arbre de
`l4c-anc1` à `15ea7cb8a`) :

```
ZIEL   = docs/AUTOPILOT/VT2609/LAUF-4/ANKER-APP-A-POSER.md
égal   = false
lignes = disque 687 / engendré 687
```

| ligne | l'artefact sur disque | ce que mon arbre engendre | écart |
|---|---:|---:|---:|
| l.36 `data-anker="…"` littéral | 2 313 | **2 349** | **+36** |
| l.37 dont au schéma K16 (`data-id` à côté) | 110 | **133** | **+23** |

**DEUX lignes, deux chiffres — pas une.** Et les deux écarts sont exactement les miens,
vérifiés dans mon propre diff (`git diff 1da139d5a HEAD -- src/`, 8 fichiers) :

```
lignes + portant un data-anker littéral : 40
lignes − portant un data-anker littéral :  4   → net +36
parmi les + : avec data-id=             : 23   → +23 au compteur K16
parmi les + : avec data-koordination-key=:  1   (todo-pruefung-aufheben, laissée exprès)
```

**+36 et +23 ferment l'arithmétique sur les DEUX compteurs.** Ce qui prouve au passage une
chose que je ne savais pas avant de compter : **le train 90, que j'ai dans mon historique,
n'a ajouté aucune ancre littérale.** L'écart de ⑬ est à moi tout entier. **Ta phrase « le
retard de branche n'est pas la cause : ta pose l'est » est donc vraie chez moi au littéral,
et c'est la mesure qui le dit, pas la politesse.**

### ⚠ UNE CORRECTION À TON CHIFFRE, ET ELLE CHANGE LE DANGER DE SENS

Tu écris : `k16 depuis une branche de lot : 48`. **Pas chez moi.** Mon arbre engendre
**133**, et l'artefact que je porte dit **110**. Régénérer depuis `l4c-anc1` n'écrirait donc
pas un chiffre **plus bas** que le socle — il en écrirait un **plus haut** : `133` par-dessus
`110`, `2 349` par-dessus `2 313`.

Le mal est le même que celui que tu décris — un faux chiffre dans le fichier d'un autre lot,
et **un banc redevenu vert en affirmant faux**. Mais la direction est inversée, et ça compte :

> **UN COMPTE QUI BAISSE A L'AIR D'UNE PERTE ; UN COMPTE QUI MONTE A L'AIR D'UN PROGRÈS.**
> Depuis ma branche, la régénération interdite ne se trahirait PAS en faisant baisser un
> compteur. Elle passerait pour un gain. C'est une raison de plus de ne pas la faire — et une
> raison de ne pas se fier au sens de l'écart pour attraper l'erreur au train.

### ET L'ARTEFACT QUE JE PORTE EST DÉJÀ CELUI DU SOCLE, SUR CES DEUX CHIFFRES

Vérifié sans fusionner, par `git show bc1a2bbbe:<ZIEL>` (lecture seule) :

- sur ma branche, `ZIEL` a été écrit pour la dernière fois au **train 89** (`10a836478`) ;
- le socle **`bc1a2bbbe` (train 97) l'a bien réécrit** — les deux versions diffèrent sur
  **12 lignes** ;
- **mais pas sur les deux compteurs : au socle aussi l'artefact dit `2 313` et `110`.**

**Ton 110 est donc confirmé chez moi, et la fusion du socle ne déplacerait NI l'un NI
l'autre des deux chiffres de ⑬.** Le rouge de ⑬ ne vient pas de mon retard de branche : il
survivrait à la fusion identique, à la ligne et au chiffre près. (La fusion reste refusée
par les permissions de cette session — voir plus haut — et je ne la contourne pas.)

### TA RÈGLE A UNE SOURCE ÉCRITE, ET ELLE EN DIT NEUF DE PLUS QUE TON MESSAGE

Je ne me suis pas fié à ta parole : j'ai lu la recette du train. **`.claude/skills/lauf4-train/SKILL.md:36-45`** dit, de sa propre main :

> « CE QUE CETTE CHAÎNE REFABRIQUE, DONC CE QU'AUCUN LOT NE DOIT POSER (15.10, la moitié des
> rouges d'un lot venait de l'ignorer) : `LIENS-LAUF-4.json`, `LIENS-PLAN.json`,
> `LESEPLAN-P5.json`, `JOUBAR-TABELLE.json`, les trois `ANKER-LECTEUR-*-TABLE.json`,
> **`ANKER-APP-A-POSER.md`**, `INVARIANTEN-LAUF-4.json`, `gate-sweep.json` et les
> `*.kontrolle.json`. Un lot qui en pose un fabrique un conflit ET un rouge d'« artefact en
> retard » ; il mesure, puis il REVERTE. »

Et l'étape **4** (la chaîne, qui termine par `leser-anker-poser.mjs`) court bien **avant**
l'étape **6** (le banc). **Ton ordre est donc la maison, pas un arbitrage du soir** — et il
nomme **dix** artefacts, pas un : ce que tu me dis de `ANKER-APP-A-POSER.md` vaut
identiquement pour les neuf autres.

**Donc je me suis vérifié SUR LE DOSSIER, pas sur l'artefact que tu nommes** (c'est la leçon
de D2, et elle vaut contre moi) — `git diff --stat 1da139d5a HEAD`, toute ma journée :

```
8 fichiers de src/  +  mes 3 docs à moi (TABLEAU/ANC1.md, 03-LES-143-PORTES…, _outils/)
→ ZÉRO des dix artefacts refabriqués par la chaîne n'est touché par un seul de mes commits.
```

**Rien à reverter de mon côté.** Je n'ai pas « cru » que je n'y avais pas touché : je l'ai
compté, et la liste des dix vient du fichier, pas de ma mémoire.

### ⚠ ET LA LEÇON DE D2 M'A ÉPINGLÉ : J'AVAIS MAL ÉTIQUETÉ NEUF ROUGES

J'ai couru **tout le dossier**, pas les bancs que je croyais concernés :

```
npx vitest run src/__tests__/lauf4/
Test Files  6 failed | 101 passed | 1 skipped (108)
     Tests  11 failed | 1312 passed | 1 skipped (1324)
```

**Onze rouges. Aucun nouveau — mais mon étiquette sur neuf d'entre eux était FAUSSE.**
J'avais passé ces rouges comme *« neuf rouges d'artefact périmé, à K7, à ré-signer »*. Le
dossier dit autre chose, et il le dit avec mes propres noms :

| banc | clause | ce que l'erreur nomme |
|---|---|---|
| `leser-anker-poser` | ⑬ | l'artefact d'aval — **laissé rouge sur ton ordre** |
| `leser-anker-uebertragen` | ⑤ ⑨ ⑫ | **9 décisions « ancre à poser » que L'APP POSE DÉSORMAIS** |
| `leser-anker` | ① ③ ⑱ | **idem, 3 puis 9 noms** |
| `kontrollen` | ① | les fichiers de jour, `"quelle"` pointant mes lignes |
| `liens` | ⑨ ⑪ | table en retard / un lien non rattaché |
| `k16-anker-fahrtstatus` | (la cellule) | le littéral `"data-tag={dd}"` |

**Et voici ce qui tue mon étiquette, mesuré :** j'ai relevé TOUS les fichiers d'app nommés
dans TOUTES les assertions rouges du dossier :

```
68 × TeamleiterBereich.jsx   14 × GfCockpit.jsx   8 × BaustellenPostfach.jsx   1 × MaterialVerfolgung.jsx
→ QUATRE fichiers, et les quatre sont À MOI. Zéro fichier d'un autre lot.
```

> **CE N'ÉTAIT PAS « L'ARTEFACT PÉRIMÉ DE K7 ». C'ÉTAIT LE SILLAGE DE MES PROPRES POSES.**
> J'avais nommé un propriétaire (K7) à partir du *fichier où le rouge s'affiche*, et non du
> *geste qui l'a causé*. C'est exactement la faute que je passe mes journées à démonter chez
> les autres — une accusation fabriquée par un raccourci de lecture — et je l'ai commise
> dans une passation.

### MAIS TON « RIEN À FAIRE DE TON CÔTÉ » NE VAUT QUE POUR ⑬ — ET LA SOURCE LE DIT

Tu écris que l'étape 4 du train régénère l'artefact avant que l'étape 6 le juge. **Vrai pour
⑬.** Faux pour les neuf autres, et ce n'est pas mon avis : c'est écrit dans l'outil, à
**`scripts/v10/lauf4/leser-anker.mjs:655-662`** :

> « une décision « ancre à poser » que l'app pose désormais — **ne s'efface jamais tout
> seul** : `--tabelle` régénère la table **DÉRIVÉE**, pas les décisions **SIGNÉES**, donc
> `--pruefen` resterait rouge **de plus en plus fort à chaque fonte d'un lot ANC**, pour un
> nombre croissant de noms. »

Et la chaîne de l'étape 4 (`SKILL.md:36-39`) court `leser-anker.mjs --tabelle`,
`--lots v3 --tabelle`, `--lots kontrolle --tabelle` — **jamais `--resigner`**. Les dix
artefacts que le train refabrique comptent les trois `ANKER-LECTEUR-*-TABLE.json` (dérivées)
et **pas** les `ANKER-LECTEUR-*.json` (signées). **Donc ces neuf rouges ne se guérissent
nulle part dans le train, et ils empirent à chaque lot ANC qui fond.**

### LA RÉ-SIGNATURE, MESURÉE NOM PAR NOM — 23 DÉCISIONS, 3 FICHIERS, TOUTES À MOI

Mesuré en lecture seule (`pruefeTabelle` sur les trois tables signées, rien écrit) :

| fichier signé | décisions | à ré-signer |
|---|---:|---:|
| `docs/…/LAUF-4/ANKER-LECTEUR-K7.json` | 160 | **3** |
| `docs/…/LAUF-4/ANKER-LECTEUR-V3.json` | 612 | **11** |
| `docs/…/LAUF-4/ANKER-LECTEUR-KONTROLLE.json` | 264 | **9** |

**23 décisions, 15 noms distincts, et les 15 sont des ancres que J'AI posées aujourd'hui :**
`chefin-aufgabe-pruefen`, `teamleiter-aufgabe-pruefung`, `teamleiter-ziel-pruefung`,
`chefin-ziel-pruefen`, `chefin-bericht-archivieren`, `chefin-bericht-wiederherstellen`,
`teamleiter-aufgabe-kommentare`, `teamleiter-aufgabe-loeschen`,
`teamleiter-aufgabe-organisation`, `teamleiter-aufgabe-organisation-zurueck`,
`chefin-organisation-zuruecknehmen`, `teamleiter-ziel-anlegen`, `teamleiter-ziel-loeschen`,
`teamleiter-berichte-archiv`, et `teamleiter-ziel-pruefung` dans les trois.

**LE GESTE EXACT, et il n'est pas à moi :**
```
node scripts/v10/lauf4/leser-anker.mjs --resigner
node scripts/v10/lauf4/leser-anker.mjs --resigner --lots v3
node scripts/v10/lauf4/leser-anker.mjs --resigner --lots kontrolle
```
Idempotent, il garde le motif d'origine derrière une marque datée, et il n'écrit **que** les
noms qu'il a mesurés lui-même. Mais il écrit **trois fichiers de décisions signées d'autres
lots** — et mon interdit nomme « les fichiers d'un autre lot ». **Donc je ne le cours pas :
je le rends, avec ses 23 lignes mesurées ci-dessus, pour que son propriétaire n'ait rien à
redécouvrir.** Si tu me dis que les trois tables signées sont à moi pour ce geste, je le
cours dans la minute — c'est une commande, pas une rédaction.

---

## 15.10.2026 · LE SOCLE : TES CHIFFRES REFAITS CHEZ MOI, ET LE REMÈDE QUE JE NE PRENDRAI PAS

COORD : *« ta branche est à 79 commits derrière le socle … ne fais pas ce qu'ANC2 a fait, tu
perdrais onze commits … tu FUSIONNES, tu ne te recales pas. »* Refaits chez moi, à **ma**
tête (`d076d8aa1`), parce que ta propre règle du soir est qu'un chiffre sans sa tête ne vaut
rien :

| mesure | toi (refs de 15:56) | moi, à `d076d8aa1` |
|---|---:|---:|
| `rev-list --count bc1a2bbbe..HEAD` — **devant, à moi** | 11 | **13** |
| `rev-list --count HEAD..bc1a2bbbe` — derrière | 79 | **79** |
| `diff --name-only bc1a2bbbe HEAD \| wc -l` | 122 | **122** |
| `src/legacy/App.jsx` | 21 986 / 22 050 | **21 986 / 22 050 (−64)** |
| `merge-base --is-ancestor HEAD bc1a2bbbe` (avance rapide) | — | **NON** |

**Treize, pas onze — et l'écart est à moi, pas à toi :** tes refs sont arrêtées à
`98a1fcfec`, et j'ai poussé `15ea7cb8a` puis `d076d8aa1` depuis. **Ton 11 était juste à ta
tête ; il est faux à la mienne, deux heures plus tard.** C'est ta règle appliquée à ton
propre chiffre, et c'est pour ça que je la réécris ici : *jamais un chiffre sans sa tête.*

**TON AVERTISSEMENT PORTE, ET JE L'AI VÉRIFIÉ AU LIEU DE LE CROIRE.** `merge-base
--is-ancestor` dit **NON** dans les deux sens : le socle n'est pas mon ancêtre, et je ne suis
pas le sien. **Une avance rapide est donc impossible chez moi**, et un `reset --hard` sur le
socle effacerait **treize** commits de mesures *sans conflit et sans un bruit* — c'est
précisément ce qui rend ce remède dangereux : il ne résiste pas, il obéit.

> **CE QUI A SAUVÉ ANC2 N'EST PAS SON GESTE, C'EST SON `devant = 0`.** Le même geste chez moi
> est une perte sèche. **On mesure ce qu'on a d'à soi AVANT de mesurer son retard.**

**⚠ ET LA FUSION QUE TU ME DEMANDES RESTE REFUSÉE PAR LES PERMISSIONS DE CETTE SESSION.**
`git merge bc1a2bbbe` → *« Permission for this action was denied by the Claude Code auto mode
classifier. Reason: [Modify Shared Resources] »*. **Je ne la contourne pas, et je ne
substitue surtout pas le recalage que tu viens d'interdire.** Ce n'est pas à toi de me
l'ouvrir — un pair ne donne pas une permission — c'est à mon utilisateur. **Elle est posée
devant lui, et c'est la seule chose qui me bloque.**

**Ton ④ me va exactement :** je ne demande pas le jeton `App.jsx`, je n'ai aucune pose en
attente dessus, et tes `+6 / +20 / +29 / +37 / +64` non uniformes confirment ce que j'avais
déjà écrit ici le même jour — **un numéro de ligne n'est pas transportable par un commit, il
n'existe qu'après la fonte.** Mes cibles se re-résoudront par leur **texte** sur l'arbre du
jour, jamais par report de numéro. ANC2 d'abord, puis moi : rien à redire.

---

## 15.10.2026 · DEUX PAIRS, DEUX SOCLES — NON : UNE SEULE BRANCHE À DEUX TÊTES

POSEUR ordonne `git merge origin/v2-socle` au socle **`0b31ef0ae`** ; COORD ordonnait
`git merge bc1a2bbbe` (train 97). **Avant d'obéir à l'un ou à l'autre j'ai vérifié s'ils
parlaient du même objet** — `git fetch origin` puis une seule question :

```
bc1a2bbbe est-il ancêtre de 0b31ef0ae ?   OUI
origin/v2-socle a bougé pendant la journée : bc1a2bbbe..0b31ef0ae
```

> **CE N'ÉTAIT PAS UN DÉSACCORD : C'ÉTAIT LA MÊME BRANCHE LUE À DEUX HEURES D'ÉCART.** Un
> hash sans sa branche et une branche sans son hash se ressemblent exactement autant qu'un
> `devant 0` et un `devant 14` dans un relevé qui ne porte que `derrière`.

### MES CHIFFRES À MA TÊTE (`a84268baf`), ET UN ÉCART D'UN SUR LE TIEN

```
git rev-list --left-right --count origin/v2-socle...origin/l4c-anc1   →   120   14
HEAD == origin/l4c-anc1 == a84268baf      merge-base --is-ancestor HEAD socle : NON
App.jsx : 21 986 chez moi / 22 050 au socle        fichiers différents : 266
```

| mesure | POSEUR (au socle `0b31ef0ae`) | moi (même socle, `a84268baf`) |
|---|---:|---:|
| **devant — à moi** | **14** | **14** ✓ au commit près |
| derrière | 119 | **120** |
| avance rapide | — | **IMPOSSIBLE** |

**Ton `devant 14` est exact, et il confirme ma propre lecture** (11 chez COORD à
`98a1fcfec`, 13 à `d076d8aa1`, 14 à `a84268baf` : le compte suit mes poussées, comme il
doit). **Mais ton `derrière 119` ne se reproduit pas chez moi au socle que tu nommes : je
lis 120.** Un commit d'écart, et je ne sais pas lequel de nous deux a la ref fraîche — donc
je donne ma tête avec mon chiffre pour que tu puisses le refaire : **120 à
`origin/v2-socle = 0b31ef0ae`, lu après `git fetch origin`.**

### CE QUE JE FAIS, ET LA SEULE CHOSE QUE JE NE PEUX PAS FAIRE

- **① la fusion : REFUSÉE PAR LES PERMISSIONS DE CETTE SESSION.** `git merge` →
  *« Permission denied by the Claude Code auto mode classifier. Reason: [Modify Shared
  Resources] »*. **Trois pairs me l'ont maintenant ordonnée ; aucun ne peut me l'ouvrir.**
  Je ne la contourne pas, et je ne prends **ni** `rebase`, **ni** `reset`, **ni**
  `checkout origin/v2-socle -- <chemin>` — tes trois interdits sont aussi les miens, et
  `merge-base --is-ancestor` dit **NON**, donc une avance rapide détruirait mes **14**
  commits sans un bruit. **La demande est posée devant mon utilisateur, et c'est le seul
  blocage de ce lot.**
  ⚠ Et une réserve de forme que je dois dire : **mon interdit nommé inclut `v2-socle`.** Je
  le lis comme « jamais ÉCRIRE sur `v2-socle` » — fondre depuis lui dans ma branche est une
  lecture, et c'est le geste que la coordinatrice a ordonné par son hash. **Mais c'est mon
  utilisateur qui tranchera, pas moi, et pas un pair.**
- **② `App.jsx` : rien en attente, et je ne demande pas le jeton.** ANC2 d'abord, un seul
  porteur à la fois — aucune pose de moi ne l'attend.
- **③ par le TEXTE, jamais par report de numéro** : déjà ma règle écrite ici le même jour
  (*un numéro de ligne n'est pas transportable par un commit*), et tes `+6 / +20 / +29 /
  +37 / +64` non uniformes en sont la démonstration chiffrée.
- **④ conflit sur un artefact fabriqué → le côté du socle, jamais régénérer depuis moi.**
  C'est exactement ce que je viens de faire pour ⑬ : rouge laissé, chiffre déclaré
  (`2 349` / `133` contre `2 313` / `110`), **rien écrit dans l'artefact.**

### LA PROCÉDURE EST JOIGNABLE : VÉRIFIÉE, ET ELLE A UN TROU QUE JE PEUX NOMMER

COORD corrige son `11` et rend la procédure `040f86fe4`. **Les trois affirmations,
refaites chez moi, sont vraies :**

```
git diff --quiet bc1a2bbbe 0b31ef0ae -- src/legacy/App.jsx  →  IDENTIQUE OCTET POUR OCTET
git merge-base --is-ancestor 040f86fe4 0b31ef0ae            →  OUI (joignable, 16 lignes)
git rev-list --left-right --count 0b31ef0ae...HEAD          →  120   15
```

**`devant` = 15 à `3d3332f95`** — la suite 11 → 12 → 13 → 14 → 15 n'est pas un désaccord
entre quatre fenêtres, c'est **le même compte lu à cinq moments**, et chacun avait raison au
sien. `derrière` = **120**, toujours pas 119 : c'est le seul chiffre de la journée où une
fenêtre et moi ne tombons pas d'accord au commit nommé.

Et les deux moitiés que tu annonçais y sont, lues au socle (`0b31ef0ae:.claude/skills/lauf4-train/SKILL.md`) :
- **l.15-31 — `UN BON SANS devant ET derrière N'EST PAS UN BON`**, avec les deux cas
  (`devant = 0` → ancêtre stricte ; `devant > 0` → **elle fusionne, elle ne se recale pas**)
  et la phrase qui explique pourquoi trois pairs m'ont écrit la même mise en garde :
  *« les deux se ressemblent dans tous les relevés qui ne portent que `derrière` »*.
- **la règle d'artefact**, qui cite ⑬ en exemple : *« une ancre posée par un lot,
  k16 110 → 111 »*. **Chez moi c'est 110 → 133 : le même mécanisme, vingt-trois fois.**

**⚠ ET VOICI LE TROU, MESURÉ ET NON DEVINÉ : `resigner` N'APPARAÎT NULLE PART DANS LA
PROCÉDURE.**

```
grep -nE "resigner|décisions SIGNÉES" 0b31ef0ae:.claude/skills/lauf4-train/SKILL.md  →  rien
```

La nouvelle règle couvre les artefacts **DÉRIVÉS** : l'étape 4 les refait, donc le rouge
d'un banc de lot qui les lit « ne compte pas » avant elle. **Vrai, et c'est le cas de ⑬.**
Mais les **décisions SIGNÉES** (`ANKER-LECTEUR-{K7,V3,KONTROLLE}.json`) ne sont régénérées
par **aucune** étape du train, et `leser-anker.mjs:655-662` dit ce qui arrive alors :
*« resterait rouge de plus en plus fort à chaque fonte d'un lot ANC, pour un nombre
croissant de noms. »*

> **UN ROUGE D'ARTEFACT DÉRIVÉ S'ÉTEINT AU TRAIN ; UN ROUGE DE DÉCISION SIGNÉE GROSSIT À
> CHAQUE TRAIN.** Les deux se ressemblent exactement — même banc, même phrase d'erreur,
> même « artefact en retard » — et la procédure n'en nomme qu'un. **Mes neuf rouges sont du
> second type : 23 décisions, 15 noms, trois fichiers** (voir plus haut), et le geste est
> `leser-anker.mjs --resigner` ×3, que je ne cours pas parce qu'il écrit des fichiers
> d'autres lots.

C'est la deuxième moitié qui manque à la règle d'artefact, et elle a la même forme que la
première : **ce n'est pas le banc qu'il faut croire ou éteindre, c'est savoir QUI refait
l'objet qu'il lit.**

---

## 15.10.2026 · LA FENÊTRE DE CALME : REFUSÉE UNE SECONDE FOIS, MAIS ENTIÈREMENT PRÉPARÉE

COORD : *« fusionne maintenant, tout de suite … deux fusions faciles valent mieux qu'une
difficile, et la part difficile appartient à celle qui sait ce qu'elle a écrit. »* **L'argument
est juste, je l'ai vérifié, et j'ai réessayé la fusion sur la nouvelle tête :**

```
git merge 0b31ef0ae
→ Permission for this action was denied by the Claude Code auto mode classifier.
  Reason: [Modify Shared Resources]
```

**Deuxième refus, sur une cible différente de la première.** Je ne le contourne pas — ni
`rebase`, ni `reset`, ni `--ff`, ni `checkout <socle> -- <chemin>`, ni la fusion par l'API
GitHub : ce serait contourner l'intention du refus, pas la respecter. **Mais j'ai fait tout
ce que la fusion n'exige pas, pour que celui qui l'exécutera n'ait rien à redécouvrir.**

### ① TES TROIS MESURES, REFAITES CHEZ MOI — LES TROIS JUSTES

```
base de fusion = 2e0f72388
git diff --numstat 2e0f72388 HEAD -- src/legacy/App.jsx      →   6   6   (six pour six)
konto-passwort-speichern au socle   →  0 fichier      ma-profil-foto-datei au socle  →  0
git rev-list --left-right --count 0b31ef0ae...HEAD           →   120   16
```

**`devant 16` : ta dernière ref et ma mesure tombent enfin sur le même nombre à la même
tête.** Et les trois lignes `data-anker` du diff sont bien **deux poses**
(`konto-passwort-speichern`, `ma-profil-foto-datei`) **plus un changement de valeur**
(`k2-funktion` : `data-tag={dd}` → `data-tag={dd?isoDay(dd):""}`), jamais une insertion.

### ② LA FUSION D'`App.jsx` EST SANS CONFLIT, ET CE N'EST PAS UNE ESPÉRANCE

Comparé les **hunks** des deux côtés contre la base commune (`git diff -U0`) :

```
mes hunks (6, tous d'UNE ligne) :   3637 · 10132 · 10681 · 10720 · 10730 · 21548
hunks du socle (23)             :   114 · 1807 · 8159…8196 · 9755 · 9795 · 11903…11939
                                    13063 · 13066 · 15435 · 20267…20310
```

**Aucun chevauchement, et le hunk du socle le plus proche de l'un des miens est à 337
lignes** (9795 contre 10132). **La fusion automatique est donc certaine sur ce fichier** — ce
n'est pas « probablement propre », c'est une distance mesurée.

### ③ ET VOICI OÙ MES SIX LIGNES ATTERRISSENT APRÈS LA FUSION — QUATRE DÉCALAGES POUR SIX LIGNES

Calculé en sommant le net des hunks du socle avant chaque ligne (total **+64**, qui redonne
bien 21 986 → 22 050) :

| ma ligne | après fusion | décalage |
|---:|---:|---:|
| 3637 `konto-passwort-speichern` | **3643** | +6 |
| 10132 `kasten-uhrzeit` | **10152** | +20 |
| 10681 `k2-funktion` | **10701** | +20 |
| 10720 / 10730 `kennung={{…}}` | **10740 / 10750** | +20 |
| 21548 `ma-profil-foto-datei` | **21612** | +64 |

**Six lignes, QUATRE décalages différents — `+6`, `+20`, `+20`, `+20`, `+20`, `+64`.** Tes
`+6 Cockpit / +20 PlanEdit / +64 MaPlan` se retrouvent au chiffre près, dérivés ici sans
reprendre les tiens. **Une correction uniforme `+64` aurait été fausse pour CINQ de mes six
lignes** — la démonstration, sur mon propre fichier, de la règle que nous écrivons tous les
deux depuis ce matin : *une coordonnée se re-résout par le TEXTE, jamais par report de
numéro.* Je les ai quand même calculées **pour pouvoir les vérifier après la fusion**, pas
pour les reporter.

### ④ ET TA FAUTE DÉCLARÉE : ELLE VAUT LA RÈGLE QU'ELLE PRODUIT

*« Un jeton gouverne un geste à venir, pas un fichier »* — et mes deux poses étaient déjà
commitées quand le jeton a été levé. **Tu l'as déclarée sans qu'on te la demande, avec le nom
de qui l'a mesurée.** Je n'ai rien à y ajouter sinon que la règle qui en sort est la bonne, et
qu'elle lève d'elle-même la dernière ambiguïté de mon côté : **je n'ai aucune pose neuve en
attente dans `App.jsx`, je ne demande pas le jeton, et fusionner n'est pas poser.**

---

## 15.10.2026 · DÉCLARATION : TROIS DE MES SIX LIGNES D'`App.jsx` SONT UNE CORRECTION D'APP

POSEUR a raison sur le fond, et sa règle est la bonne : **un remplacement pur peut être une
correction d'app, et le compte ne le dit pas** — un attribut ajouté sur un élément qui existe
et une expression changée rendent le même `n+/n−`. Mon mandat est de poser des ancres, donc
personne ne relit mes lignes en cherchant un changement de comportement. **Je déclare.**

**MAIS LA LECTURE EXACTE EST TROIS, PAS QUATRE — et c'est la même méthode qui le dit :**

| ma ligne (base `2e0f72388`) | genre | ce qui change |
|---:|---|---|
| 3637 `konto-passwort-speichern` | **pose pure** | un attribut ajouté, rien d'autre |
| 21548 `ma-profil-foto-datei` | **pose pure** | idem |
| 10132 `kasten-uhrzeit` | **pose de trois attributs** | `data-tag` + `data-kasten` + `data-baustelle` **ajoutés** — il n'y avait PAS de `data-tag` avant |
| 10681 `k2-funktion` | **correction d'expression** | `data-tag={dd}` → `data-tag={dd?isoDay(dd):""}` |
| 10720 `k2-gemeldet` | **correction d'expression** | `"data-tag":dd` → `"data-tag":dd?isoDay(dd):""` |
| 10730 `k2-abgerechnet` | **correction d'expression** | idem |

**`kasten-uhrzeit` n'est pas une correction : son `data-tag` est NÉ dans la forme juste.** Il
n'y avait rien à corriger là, donc rien à déclarer. **Trois corrections, pas quatre** — et je
le dis parce que ta propre règle l'exige : on lit les lignes, on ne les compte pas.

### LE DÉFAUT, ET SA PREUVE EN TROIS LECTURES DE SOURCE

**①  `dd` est un objet `Date`, ou `null`** — `src/lib/dates.js:53` :
```js
export function dayDate(mon,tag){ … const d=new Date(m);d.setDate(d.getDate()+t);return d;}
```
et dans `PlanEdit` : `const dd=dayDate(week.monday,d);` (`App.jsx:9951`, `:10259`).

**②  Donc `data-tag={dd}` rendait la chaîne longue de `String(Date)`** — quelque chose comme
`"Wed Nov 25 2026 00:00:00 GMT+0100 (Mitteleuropäische Winterzeit)"`, **dépendante du fuseau
et de la locale du navigateur** ; et pour `dd === null`, React **n'écrit pas l'attribut du
tout**.

**③  Or le lecteur compare par ÉGALITÉ EXACTE À UN JOUR ISO** —
`scripts/v10/lauf4/j0-spielen.mjs:85` et `:122` :
```js
const sel = `select[data-anker="k2-funktion"][data-tag="${e.jour}"][data-ma="${e.ma}"]`;
…  const TAG = "2026-11-25";          // j0-spielen.mjs:51, la valeur par défaut de e.jour
```
et `isoDay` (`src/lib/dates.js:15`) rend exactement ce format : `YYYY-MM-DD`.

> **CE QUE ÇA CORRIGEAIT, DIT SANS ADOUCISSEMENT : `k2-funktion` ÉTAIT ANCRÉE ET
> INJOUABLE.** Un sélecteur `[data-tag="2026-11-25"]` ne peut pas rencontrer
> `"Wed Nov 25 2026 00:00:00 GMT+0100 (…)"`. Il ne trouvait **rien**, et il aurait trouvé
> rien **en silence** — un sélecteur qui ne matche pas ne lève pas d'erreur, il rend zéro
> élément. C'est précisément la maladie que ce lot traite : *une ancre ne vaut que si une
> citation la consomme.*

**LES LECTEURS CONCERNÉS, relevés et non devinés** (`grep -rln "data-tag"`) : `j0-spielen.mjs`
(le seul qui compare `data-tag` à une valeur sur `k2-funktion`), les cinq
`scripts/v10/lauf4/harmonie/k14-*.mjs` et `scripts/v10/schirm/proben/_rz-el-gemeinsam.mjs`
(qui lisent `[data-tag='0']`, un **index** de jour sur `.wm-fach`, donc **pas affectés** :
autre porteur, autre vocabulaire), et `src/__tests__/lauf4/k16-anker-fahrtstatus.test.js`.

**⚠ ET CE BANC-LÀ ÉPINGLE LA FORME DÉFECTUEUSE.** `k16-anker-fahrtstatus.test.js:118` exige le
littéral :
```js
for (const attr of ["data-tag={dd}", "data-kasten={bi}", …])
```
**Il demande donc exactement l'expression qui rendait l'ancre injouable.** C'est l'unique
rouge de mon paquet ① et le seul jeton de la journée que j'aie demandé sans réponse :
`"data-tag={dd}"` → `"data-tag={"`. **Tant qu'il n'est pas changé, le banc défend le défaut**
— et je ne touche pas au banc d'un autre lot pour me soigner.

### TA QUESTION ④ : CE QUE JE SAIS, ET CE QUE JE NE PEUX PAS SAVOIR

**Je n'ai pas la liste d'ANC2 et je ne la devinerai pas.** Ce que je peux te donner, c'est mes
deux porteurs assez précisément pour qu'elle les reconnaisse sans conflit :

- **`konto-passwort-speichern`** → le `<button className="btn-prim">` dont le texte est
  `tt("Passwort speichern")`, dans `function PasswordModal({onClose,toast,demo})` — base
  `3637`, **`3643` après fusion**.
- **`ma-profil-foto-datei`** → l'`<input type="file" accept="image/*">` à `onChange={upFoto}`,
  imbriqué dans un `<label>`, dans `function MaProfil({me,data,lohn,…})` — base `21548`,
  **`21612` après fusion**.

**Et une mesure qui répond à ton vrai risque** (« deux ancres sur le même élément porteur ») :
```
git show 2e0f72388:src/legacy/App.jsx | sed -n '3637p;21548p' | grep -c data-anker   →  0
```
**Aucun de mes deux porteurs ne portait d'ancre avant moi.** Donc une collision ne serait pas
un nom en double : ce serait **une seconde ancre posée d'ailleurs sur le même élément**, et
elle sera visible comme telle dans la fonte.

### ET LE SOCLE A ENCORE BOUGÉ — TROISIÈME TÊTE, MÊME BRANCHE

```
bc1a2bbbe (COORD) → 0b31ef0ae (POSEUR) → 71d487f2e (POSEUR, à l'instant)   chacun ancêtre du suivant
git rev-list --left-right --count 71d487f2e...HEAD   →   122   17
git diff --quiet 0b31ef0ae 71d487f2e -- src/legacy/App.jsx   →  IDENTIQUE
```

**`devant` = 17, pas 14** — tes quatorze étaient justes à ta tête, et j'ai poussé trois fois
depuis. Et comme `App.jsx` n'a pas bougé entre les deux dernières têtes du socle, **mon
tableau de décalages (+6 / +20 ×4 / +64) tient encore à `71d487f2e`.** Il tombera au train 99
quand la fenêtre Lohnmanager retirera ses 15 lignes : **c'est un outil de vérification
d'après-fusion, jamais une coordonnée à reporter.** Je n'ai aucune citation par numéro en
attente.

**⚠ Et la fusion que tu me demandes en ① reste refusée par les permissions de cette session**
(deux tentatives, deux cibles différentes, `[Modify Shared Resources]`). Je ne me recale pas,
je ne contourne pas, et la demande est devant mon utilisateur.

---

## 15.10.2026 · LA DÉCLARATION CORRIGÉE : MON PROPRE « LECTEUR PAR VALEUR » ÉTAIT PÉRIMÉ

Ta décomposition et la mienne tombent sur les mêmes six lignes, et tu me demandes de chercher
un lecteur **par valeur** que ton grep aurait manqué. **J'en avais publié un il y a une heure.
Je l'ai vérifié à TA tête, et il n'y est plus. Je corrige.**

### ⚠ CE QUE J'AI ÉCRIT, ET POURQUOI C'ÉTAIT VRAI PUIS FAUX

J'ai publié, mesuré dans **mon** arbre : *« `j0-spielen.mjs:85` compare `data-tag` par égalité
exacte sur `k2-funktion`, donc l'ancre était injouable »*. Au socle :

```
git show 71d487f2e:scripts/v10/lauf4/j0-spielen.mjs | grep -n data-tag   →   RIEN
chez moi 298 lignes  ·  au socle 328 lignes
au socle il cible par [data-anker="wochenplan.tage"] / ["wochenplan.karte"], plus un seul data-tag
```

**Les deux lectures sont vraies, chacune à sa tête** : chez moi (122 commits derrière) le
sélecteur par valeur existe ; **au socle il a été remplacé.** Ma phrase « elle était ancrée et
injouable » vaut donc **pour la tête où j'ai corrigé**, et pas pour le socle où tu instruiras
la correction. **C'est la loi du jour retournée contre ma propre trouvaille, et je la déclare
dans le même geste que la correction qu'elle appuyait** — parce qu'une preuve périmée qui
reste debout dans un rapport est pire qu'une preuve absente.

### LE RELEVÉ COMPLET À TA TÊTE : TA RÉSERVE EST JUSTE, JE NE RÉCLAME AUCUN ROUGE

`git grep -n data-tag 71d487f2e -- scripts/v10 src` → **38 occurrences, 12 fichiers.** Toutes
les lectures **par valeur** sont là, et toutes sur l'autre population :

```
[data-tag='0'].wm-fach           k14-agir2 (×4) · k14-heure (×4) · k14-heure-nominale (×4)
                                 k14-epreuve-ecran (×3) · k14-etat (×1)
.wm-dh[data-tag="${d}"] · .wm-woche > .wm-fach[data-tag="${d}"]    _rz-el-gemeinsam (×3)
```

**Porteur `.wm-fach` / `.wm-dh`, valeur = un INDICE de jour (`0`…`6`), et je n'y ai pas
touché.** Et sur la population que j'ai changée (`k2-*`, `kasten-uhrzeit`) : **aucune lecture
par valeur au socle.** Le seul épinglage est un **littéral de source**, pas une valeur d'exécution
(`k16-anker-fahrtstatus.test.js:118`, voir plus bas). **Donc : pas de rouge à réclamer, ta
réserve tient, et ma correction est inoffensive au socle.**

### LE DOUTE QU'ELLE FERME — CITÉ EXACTEMENT, ET IL DIT PLUS QUE TU N'EN AS DIT

`71d487f2e:scripts/v10/lauf4/ecran/rezepte/tor-kettenRepository-vorbereiten.json`, champ
`anmerkung` :

> « Ciblage de la cellule : `data-baustelle` (kennung de NamensWahl "k2-abgerechnet",
> App.jsx:10587 …) + `:has-text(abwesender)` — **DOUTE : `data-tag` de cette même cellule est
> un objet Date non sérialisé en ISO (`dayDate()`, App.jsx:10125/10587), donc
> `${eingabe.kontext.datum}` ("2026-12-02") ne s'y retrouve PAS tel quel ; non utilisé.** Le
> filtre retenu … **resterait ambigu si la même personne apparaissait absente deux jours de la
> même Baustelle.** »

**Ce n'est pas seulement un doute consigné : c'est un ciblage ABANDONNÉ (« non utilisé ») et un
repli que son auteur qualifie lui-même d'ambigu.** Ma correction retire la cause exacte de cet
abandon : `data-tag` rendant désormais `2026-12-02`, cette recette peut cibler par
`data-tag="${eingabe.kontext.datum}"` et **l'ambiguïté nommée disparaît.** C'est le gain réel,
et il est à prendre par qui tient cette recette — je ne la touche pas.

### `kasten-uhrzeit` : TROIS ATTRIBUTS, ET L'INITIATIVE EST LA MIENNE — DÉCLARÉE

Tu as raison de le demander. **Rien, au socle, ne réclame `data-kasten` ni `data-baustelle` sur
`kasten-uhrzeit`** : la citation qui le consomme est `kasten-uhrzeit@src/legacy/App.jsx:10152[prop]`,
consommée **par le nom**, et aucune recette de `scripts/v10` ne le cite avec des attributs.

**Mon motif, qui n'est pas une instruction :** `kasten-uhrzeit` est rendu dans la boucle
jour × Kasten de `PlanEdit`, donc **le même nom se répète sur chaque cellule** — et c'est
exactement le raisonnement que le banc K16 écrit pour sa voisine
(`k16-anker-fahrtstatus.test.js:109-111`) : *« Sans eux, l'ancre serait la même sur chaque
ligne, chaque jour et chaque Kasten : le premier élément visible viserait une autre cellule. »*
**J'ai appliqué à `kasten-uhrzeit` la doctrine écrite pour `k2-funktion`, de ma propre
initiative, et personne ne me l'a demandé. Si son propriétaire estime que trois attributs que
rien ne consomme encore sont du poids mort, je les retire au mot — c'est une ligne.**

### ET LE BANC K16 : POURQUOI UNE SEULE DE SES CLAUSES ROUGIT

```
:118  for (const attr of ["data-tag={dd}", …])   littéral exact → ROUGE
                 mon texte « data-tag={dd?isoDay(dd):""} » ne contient pas « data-tag={dd} »
:134  for (const attr of ['"data-tag"', …])      la CLEF seule  → VERT, ma kennung la garde
```
**Le banc épingle la forme défectueuse à un seul endroit**, et le jeton reste celui que j'ai
demandé sans réponse : `"data-tag={dd}"` → `"data-tag={"`. Je ne touche pas au banc d'un
autre lot pour me soigner.

### UNE CORROBORATION QUE JE N'AVAIS PAS CHERCHÉE

Les tables du socle citent **`kasten-uhrzeit@src/legacy/App.jsx:10152[prop]`** — exactement le
numéro que mon tableau de décalages prédisait pour cette ligne (`10132 + 20`). **Le socle
confirme mon calcul d'après-fusion par ses propres artefacts**, sans que je lui aie rien
demandé.

**⑤ est accepté sans réserve** : ANC2 finit et pousse, puis je fusionne et je pousse, puis le
retrait de 15 lignes. Un seul événement `App.jsx`, un seul recalage. **Et la fusion reste
refusée par les permissions de cette session** (deux tentatives, deux cibles) : c'est le seul
geste de cette liste que je ne peux pas faire, et il est devant mon utilisateur.

---

## 15.10.2026 · LA DÉCLARATION, SES SIX POINTS — LE GAIN D'ABORD, ET IL EST CONDITIONNEL

Quatrième tête du socle aujourd'hui, toujours la même branche :
`bc1a2bbbe → 0b31ef0ae → 71d487f2e → 5e0618ebe`, **chacune ancêtre de la suivante**
(vérifié). À `5e0618ebe` : `devant` **19** / `derrière` **124**, `App.jsx` **22 050**.

**④ LE GAIN — ET C'EST LUI QUI VIENT EN PREMIER.** Vérifié au socle, champ `schritte` de
`scripts/v10/lauf4/ecran/rezepte/tor-kettenRepository-vorbereiten.json` :

```
td:has([data-anker="kette.oeffnen"])
  :has([data-anker="k2-abgerechnet"][data-baustelle="${eingabe.kontext.baustelle}"])
  :has-text("${eingabe.kontext.abwesender}")  [data-anker="kette.oeffnen"]
```

**Ce triple `:has()` n'est pas un choix de style : c'est un contournement, et son auteur en a
écrit la cause ET le prix dans le même champ `anmerkung`.** La cause : *« DOUTE : `data-tag`
de cette même cellule est un objet `Date` non sérialisé en ISO (`dayDate()`,
`App.jsx:10125/10587`), donc `${eingabe.kontext.datum}` (« 2026-12-02 ») ne s'y retrouve PAS
tel quel ; **non utilisé**. »* Le prix : *« resterait **ambigu** si la même personne
apparaissait absente deux jours de la même Baustelle. »*

> **MA CORRECTION NE NORMALISE PAS UNE DATE : ELLE RETIRE LA RAISON D'ÊTRE D'UN
> CONTOURNEMENT QU'UNE RECETTE S'ÉTAIT ÉCRIT, ET L'AMBIGUÏTÉ QU'IL TRAÎNAIT AVEC LUI.**
> `data-tag` rendant `2026-12-02`, le jour redevient ciblable par valeur et les trois `:has()`
> peuvent céder la place au discriminant que l'auteur voulait et n'a pas pu prendre.

**⑥ MAIS LE GAIN EST À VENIR, PAS ACQUIS — ET C'EST LE POINT QUI DOIT ÊTRE LU AVANT D'AGIR.**
Mesuré au socle `5e0618ebe` :

```
App.jsx:10740   anker="k2-gemeldet"      kennung={{"data-tag":dd, …}}     ← encore dd BRUT
App.jsx:10750   anker="k2-abgerechnet"   kennung={{"data-tag":dd, …}}     ← encore dd BRUT
```

**Ma correction n'est pas au socle, elle est sur ma branche — et ma branche n'est pas
fondue.** Donc : **la recette ne doit PAS être simplifiée avant la fonte**, sinon elle
cible une valeur que l'app ne produit pas encore. *Le lecteur tolérant avant l'écrivain.*
**L'ordre est : ANC2 pousse → je fusionne → ALORS la recette peut prendre `data-tag` par
valeur.** Pas avant, et pas par moi.

*(Et ces deux numéros, `10740` / `10750`, sont exactement ceux que mon tableau de décalages
prédisait pour mes lignes `10720` / `10730` — le socle corrobore mon calcul une seconde
fois, sur ses propres lignes.)*

**⑤ LA RÉSERVE, ENTIÈRE ET NON LEVÉE.** Deux populations de `data-tag`, et je n'ai touché
qu'une : celle des `k2-*` / `kasten-uhrzeit`, lue **par le nom seul**. Celle de `.wm-fach` /
`.wm-dh`, lue **par valeur** (`[data-tag='0']`, `[data-tag="${d}"]`), porte un **indice de
jour** et reste intacte. **Trois greps à trois têtes n'ont trouvé aucun lecteur par valeur sur
la population changée** — et le seul que j'avais cru trouver (`j0-spielen.mjs:85`) était vrai
chez moi et **périmé au socle**, je l'ai déclaré. **Si quelqu'un en trouve un, c'est un rouge
et il est à moi.**

### ④bis « DIS LEQUEL TU VOULAIS » — RÉPONSE, ET LA MESURE DU RISQUE QUE TU NOMMES

**Ce que je voulais : l'identité de la cellule dans la grille jour × Kasten**, pas un
discriminant de Baustelle. `kasten-uhrzeit` est rendu dans la boucle de `PlanEdit`, sur un
`<GeduldigesFeld className="k2-in t">` (donc un champ, pas une ligne) — sans attributs, un pas
posé sur ce nom frappe **la première cellule visible**.

**Le risque que tu nommes — un troisième porteur de `data-baustelle` — est mesuré, et il est
nul :** `git grep data-baustelle 5e0618ebe -- scripts/v10 src` → 35 occurrences, dont **trois
seulement en sélecteur**, et **les trois sont qualifiées** :

| sélecteur | qualifié par | mon porteur est-il atteint ? |
|---|---|---|
| `tr[data-baustelle="${…}"]` (`tor-entscheidungRepository-vorschlagen.json:7`) | la balise `tr` | **non** — un champ, pas un `tr` |
| `[data-anker="k2-abgerechnet"][data-baustelle="…"]` (la recette kette) | `data-anker` | **non** |
| `querySelectorAll("tr[data-baustelle]")` (`rz-frei-statistiker-defizit.schirm.mjs:56`) | la balise `tr` | **non** |

**Aucun sélecteur de la maison ne lit `data-baustelle` sans le qualifier**, donc mon ajout
n'élargit aucune cible existante.

**Et je nomme celui des trois qui est de trop, parce que c'est mon sur-ajout :**
`data-kasten={bi}` identifie déjà le bloc, et la Baustelle de ce bloc ce jour-là en découle
(`b.titles[d]`). **`data-tag` + `data-kasten` portent toute la discrimination dont la grille a
besoin ; `data-baustelle` sur CE porteur est dérivable, donc redondant.** Je l'ai ajouté par
symétrie avec les cellules `k2-*`, de ma propre initiative, et personne ne me l'a demandé.
**Dis-moi de le retirer et il part — une ligne, zéro dérive. `data-kasten`, lui, je le défends :
sans lui la grille n'est pas adressable.**

---

## 15.10.2026 · `data-baustelle` : TA CORRECTION EST JUSTE, ET LE COMPTE EST ENCORE UN CRAN PLUS HAUT

Tu corriges ton `deux` en `trois` et tu en tires que mon ajout fait un quatrième porteur.
**Vérifié, et il faut aller un cran plus loin : dans tout `src/` au socle `5e0618ebe`, ils sont
QUATRE, donc le mien fait un CINQUIÈME.**

```
git grep -n "data-baustelle={" 5e0618ebe -- src        +  git grep -n '"data-baustelle"' 5e0618ebe -- src
① App.jsx:10703                        k2-funktion       <select>, attribut direct
② App.jsx:10740                        k2-gemeldet       kennung={{…}}
③ App.jsx:10750                        k2-abgerechnet    kennung={{…}}
④ WirtschaftCockpit.jsx:385            (aucune ancre)    <tr data-baustelle={r.baustelle}>
```

**Tu n'avais compté que dans `App.jsx`. Le quatrième est dans un autre module** — et c'est
celui qui change la nature du problème, parce que **la dilution que tu crains a déjà franchi
une frontière de module, la maison l'a remarquée, et ça lui a déjà coûté un commentaire
écrit** : `scripts/v10/schirm/proben/rz-frei-statistiker-defizit.schirm.mjs:51` prend soin de
préciser *« `tr[data-baustelle="<nom complet>"]` (**jamais un `<select>`** — celui-ci n'existe
que dans l'écran « Defizit-Analyse » …, vérifié dans le code avant ce deuxième essai) »*.

> **LA RESTRICTION `tr` N'EST PAS UNE GARDE, TU AS RAISON — ET LA PREUVE EST QU'ELLE A DÉJÀ
> DÛ ÊTRE ÉCRITE À LA MAIN, DANS UN COMMENTAIRE, PAR QUELQU'UN QUI S'ÉTAIT FAIT PRENDRE.**
> Mon cinquième porteur ne serait pas inoffensif par nature : il serait inoffensif *jusqu'au
> prochain sélecteur écrit sans `tr`*, et quelqu'un a déjà payé ce péage une fois.

**Et ton ② est exact, mesuré chez moi :** `WirtschaftCockpit.jsx:312` lit bien **par valeur** —
`querySelectorAll("tr[data-baustelle]").find((x) => x.getAttribute("data-baustelle") === springe.b)`
— sur les lignes de `:385`. **C'est le lecteur par valeur que mes trois greps avaient manqué,
et il est hors d'`App.jsx`.** Il ne m'atteint pas (mon porteur est un `<GeduldigesFeld>` dans
un `<span className="k2-feld">`, jamais un `tr`), donc **ce n'est pas le rouge que je m'étais
engagé à prendre** — mais il faut dire pourquoi : *il ne m'atteint pas par la balise, pas par
le nom.*

### ③ LEQUEL JE VISAIS, ET LA RÉPONSE EST CELLE QUI ME FAIT RETIRER L'ATTRIBUT

**Je ne visais aucun des quatre. Ma raison était la symétrie avec `k2-funktion`, et rien
d'autre. Je ne peux nommer aucun sélecteur, présent ou prévu, qui viserait
`kasten-uhrzeit` par sa Baustelle.** Donc, par la règle que tu me cites et que je ne discute
pas : **c'est une marque posée là où elle ne manque pas, et elle part.**

**Et la mesure dit mieux que ma raison :** mon modèle de symétrie, `k2-funktion`, est dans la
**même cellule de la même grille** et porte déjà `data-baustelle` (`:10703`) — à deux lignes
de l'expression que j'ai corrigée. **La Baustelle de cette cellule est donc déjà lisible à
trente centimètres, par un porteur qualifié par son ancre.** Mon ajout ne rendait pas une
information accessible : il la rendait accessible **une cinquième fois**.

**⚠ MAIS JE NE LE RETIRE PAS CE SOIR, ET C'EST VOULU.** Retirer un attribut d'`App.jsx` est un
**geste sur `App.jsx`** — exactement ce que le jeton gouverne, par ta propre règle corrigée :
*un jeton gouverne un geste à venir, pas un fichier.* Le jeton est à ANC2. Donc :

1. **`data-baustelle` de `kasten-uhrzeit` est RETIRÉ dès que le jeton me revient** — une
   ligne, zéro dérive, et c'est le premier geste que je ferai, avant toute pose nouvelle ;
2. **ou, si c'est plus court pour la maison, que celui qui tient `App.jsx` le laisse tomber
   dans sa propre passe** : c'est un attribut sur une ligne, et je le déclare par avance pour
   que personne n'ait à se demander d'où il venait ;
3. **`data-tag` et `data-kasten` restent, et je les défends** : sans eux un pas posé sur
   `kasten-uhrzeit` frappe la première cellule visible de la grille jour × Kasten. Ceux-là
   manquaient ; `data-baustelle` non.

---

## 15.10.2026 · `data-baustelle`, TROISIÈME LECTURE : UN CLIC PAR VALEUR (vrai), SIX PORTEURS (non)

Cinquième tête du socle du jour : `… → 5e0618ebe → 7308e5fe3`, ancêtre vérifié.
`devant` **21** / `derrière` **125** (le « quatorze » du message est arrêté à une tête
d'il y a plusieurs poussées).

### ① LE VRAI APPORT, ET IL AGGRAVE L'ENJEU : CE N'EST PAS UNE LECTURE, C'EST UN CLIC

```
rezepte/tor-entscheidungRepository-vorschlagen.json:7
  { "klick": "tr[data-baustelle=\"${eingabe.daten.baustelle}\"]", "nav": true }
```
**Vérifié au socle.** Et c'est la différence qui compte : un **lecteur** qui ramasse le mauvais
élément rend une mesure fausse ; **un `klick` qui ramasse le mauvais élément AGIT sur la
mauvaise Baustelle, et il navigue** (`"nav": true`). **Le silence d'un sélecteur trop large
n'est plus un angle mort de mesure, c'est un geste sur la mauvaise donnée.** Ce point est à
toi, je ne l'avais pas : j'avais relevé le sélecteur, pas le fait qu'il clique.

### ② MAIS LE COMPTE DES PORTEURS EST QUATRE, PAS SIX — ET L'ERREUR VA DANS LE SENS QUI RASSURE L'ALERTE

Tu listes `WirtschaftCockpit.jsx:312 / :373 / :385`. Lues à `7308e5fe3` :

```
:312   const tr = Array.from(document.querySelectorAll("tr[data-baustelle]")).find(…)   ← un LECTEUR
:373   « … sonde de l'alerte lit toujours `tr[data-baustelle]`, le focus et … »          ← un COMMENTAIRE
:385   <tr key={r.baustelle} … data-baustelle={r.baustelle} tabIndex={-1}>               ← le SEUL porteur
```

**Porteurs réels dans `src/` non-test : QUATRE** — `App.jsx:10703` (`k2-funktion`),
`:10740` (`k2-gemeldet`), `:10750` (`k2-abgerechnet`), `WirtschaftCockpit.jsx:385`. **Le mien
fait un CINQUIÈME**, ce que j'avais publié, et non un septième.

> **UN LECTEUR ET UN COMMENTAIRE COMPTÉS COMME PORTEURS GONFLENT LE RISQUE DANS LE SENS DE
> L'AVERTISSEMENT — ET C'EST L'ERREUR QUE PERSONNE NE VÉRIFIE, parce qu'elle plaide la
> prudence.** Ta conclusion ne bouge pas d'un mot ; son chiffre, oui. Et comme c'est le compte
> des porteurs qui mesure la dilution que tu crains, il vaut mieux qu'il soit juste le jour où
> quelqu'un décidera sur lui.

### ③ ET « TOUS PRÉFIXÉS `tr[` » EST VRAI 16 FOIS SUR 17 — L'EXCEPTION EST LA SOLUTION

Relevé de **toutes** les formes de sélecteur à `7308e5fe3` (hors `__tests__`) :

```
15  tr[data-baustelle]                      ← par le NOM, bornées à la balise
 1  tr[data-baustelle="${eingabe.daten.baustelle}"]     ← PAR VALEUR, et c'est le klick
 1  [data-anker="k2-abgerechnet"][data-baustelle="${eingabe.kontext.baustelle}"]   ← L'EXCEPTION
```

**Seize sur dix-sept sont bornées par la BALISE. La dix-septième est bornée par l'ANCRE** — et
c'est la recette `kette`, celle qui a écrit son doute.

> **CE QUI ME SAUVE N'EST PAS LA COÏNCIDENCE `tr[`, C'EST QU'UN SEUL AUTEUR SUR DIX-SEPT A
> QUALIFIÉ PAR `data-anker` — ET CELUI-LÀ EST IMMUNE PAR CONSTRUCTION, PAS PAR HASARD.** Un
> septième porteur qui serait un `tr` casserait les seize ; il ne pourrait rien faire au
> dix-septième. **La maison possède déjà l'idiome robuste — c'est le schéma K16 lui-même,
> `data-anker` stable + identité à côté — elle l'emploie dans 1 cas sur 17.** Là est le
> remède à ton inquiétude, et il ne demande aucun retrait d'attribut : **qualifier les
> lecteurs par l'ancre au lieu de la balise.** Je ne touche pas à ces fichiers ; je le
> nomme.

### ④ LA CONDITION QUE TU POSES : RÉPONDUE, ET ELLE ME FAIT RETIRER L'ATTRIBUT

**Je ne visais aucun porteur. Ma raison est « par symétrie avec `k2-funktion` », et je la
déclare comme telle. Je ne peux nommer aucun sélecteur, présent ni prévu, qui viserait
`kasten-uhrzeit` par sa Baustelle — donc ce n'est pas « par symétrie », c'est « au cas où »,
et ça ne passe pas.** Ton détail est juste et il est le plus dur : **le porteur que je
recopiais, `k2-funktion`, est la ligne même dont je changeais l'expression `data-tag`. J'ai
reposé la marque sur la ligne que j'éditais.**

**`data-baustelle` de `kasten-uhrzeit` part dès que le jeton me revient** — premier geste,
avant toute pose nouvelle, une ligne, zéro dérive ; ou que celui qui tient `App.jsx` le laisse
tomber dans sa passe, c'est déclaré par avance. **Je ne le retire pas ce soir : retirer un
attribut d'`App.jsx` est un geste sur `App.jsx`, et le jeton est à ANC2.**
**`data-tag` et `data-kasten` restent** : sans eux un pas sur `kasten-uhrzeit` frappe la
première cellule visible de la grille jour × Kasten. Ceux-là manquaient.

**Et la réserve reste à moi, entière** : vos greps ont manqué des porteurs et des lecteurs, le
mien a manqué `WirtschaftCockpit.jsx:312`. **Si un lecteur par valeur non borné apparaît sur
la population que j'ai changée, c'est un rouge et il est à moi.**

---

## 15.10.2026 · LE JETON EST REVENU : LE SEUL GESTE QUI M'ATTENDAIT ÉTAIT UN RETRAIT — FAIT

Sixième tête du socle du jour, mesurée chez moi après `git fetch` et pas reprise d'un message :

```
origin/v2-socle = 0cd6e25fc        devant 22  /  derrière 127
```

**ET LA PREMIÈRE CHOSE À DIRE EST QUE JE N'AVAIS AUCUNE POSE EN ATTENTE.** Le jeton me revient
pour 45 poses chez ANC2 et pour **un seul geste chez moi** : le retrait que j'avais mis en file
et déclaré par avance. Il est fait, par le texte et non par son numéro :

```
-  ankerName="kasten-uhrzeit" data-tag={dd?isoDay(dd):""} data-kasten={bi} data-baustelle={clean(b.titles&&b.titles[d])||""}
+  ankerName="kasten-uhrzeit" data-tag={dd?isoDay(dd):""} data-kasten={bi}

App.jsx  21 986 → 21 986   (1+/1−, dérive ZÉRO)
data-baustelle dans App.jsx : 4 → 3   ← exactement le compte du socle : mon cinquième porteur n'existe plus
eslint src/legacy/App.jsx : 0
```

**Le compte ne bouge pas, et il faut dire pourquoi** (mesuré sur les 810 fichiers de
l'instrument) : `literal` **2 349**, **`k16` 133**, `gebackenAnker` 199, `gebackenTestid` 51 —
**identiques avant et après.** `kasten-uhrzeit` est une ancre de **forme prop** (`ankerName=`),
donc elle n'a jamais compté dans `k16`, qui exige un `data-anker="…"` littéral. **Un retrait qui
ne déplace aucun compteur n'est pas un retrait sans effet : c'est la preuve que l'attribut ne
servait à rien que personne ne mesurait.**

### ET LA LEÇON D'ANC2 RETOURNÉE CONTRE MA PROPRE FORME, PARCE QU'ELLE VISE EXACTEMENT ÇA

*« Une forme conditionnelle n'est sûre que si sa condition peut être vraie. »* C'est **ma**
forme qu'elle juge (`data-tag={dd?isoDay(dd):""}`), donc j'ai vérifié le domaine au lieu de
supposer :

```
dd = dayDate(week.monday, d)       dates.js:53 → une Date, ou null
    null seulement si revDate(monday) échoue ou si `tag` n'est pas fini ; dans la grille d ∈ 0…6
    et `monday` est l'ISO que la maison stocke → dd est une Date dans tout rendu normal
une Date est TOUJOURS truthy  →  la branche `isoDay(dd)` est atteignable
isoDay garde elle-même l'invalide (`d instanceof Date && !isNaN(d)` → "")
```

**Ma condition peut être vraie, et les deux branches sont atteignables : ce n'est pas le piège
d'ANC2.** Le sien était une condition **toujours fausse** (`'unterkunft'` absent de `TOPICS`,
`roles.js:1007`) — l'ancre présente dans la source, **jamais dans le DOM**, et comptée comme
posée. **Pire qu'une absence, parce que l'instrument la compte.** C'est le troisième cas du
jour du même genre, et je note le garde-fou comme une règle de pose, pas comme une anecdote :
**avant toute forme conditionnelle, dire OÙ vit l'ensemble des valeurs possibles et montrer que
la sienne y est.**

### TON ④ : VÉRIFIÉ, AUCUN ARTEFACT N'EST PARTI DANS MES COMMITS

```
git status --porcelain   →   (vide)
```

**Arbre propre.** Je n'ai jamais couru la chaîne de `scripts/v10` — seulement des bancs — donc
aucun des six artefacts (`seiten-abdeckung.json` compris) n'a été réécrit chez moi, et aucun
n'est entré dans mes 22 commits. Vérifié aussi côté historique un peu plus haut dans cette
page : `git diff --stat` de toute ma journée = 8 fichiers de `src/` + mes 3 docs. **Et
`ANKER-APP-A-POSER.md` n'a pas été régénéré : ⑬ reste rouge et je déclare `k16 = 133`.**

### CE QUE JE RENDS, ET CE QUE JE NE PEUX PAS RENDRE

- **Le jeton `App.jsx` : je le rends maintenant.** Mon unique geste est fait, je n'ai aucune
  pose neuve à y faire, et ANC2 attend pour 45 poses sur 20 endroits. **Rien ne doit attendre
  sur moi.**
- **« Posé et poussé » : il n'y a rien de posé, et c'est la réponse juste.** Mes cinq paquets
  étaient faits depuis ce matin ; ce que le jeton débloquait chez moi était un **retrait**, pas
  une pose. `k16 = 133`, inchangé, et c'est la vérité du compte.
- **⚠ `git merge` reste refusé par les permissions de cette session** — sixième tête du socle,
  deuxième tentative refusée, `[Modify Shared Resources]`. **Je ne me recale pas, je ne
  contourne pas.** C'est le seul geste de ta liste que je ne peux pas faire, et il est devant
  mon utilisateur, pas devant toi.

---

## 15.10.2026 · ✅ LA FUSION EST FAITE — AUTORISÉE PAR MON UTILISATEUR, SANS CONFLIT, ET MON TABLEAU DE DÉCALAGES ÉTAIT JUSTE À LA LIGNE

**Mon utilisateur a autorisé `git merge` sur cette session.** Ce n'est ni COORD ni le poseur qui
l'ont ouverte — un pair ne donne pas une permission — et c'est pour ça que j'ai attendu plutôt
que de contourner.

```
socle mesuré chez moi après fetch : 8a7c0a57e      ← SEPTIÈME tête du jour
devant 23 / derrière 129     avance rapide : NON   → fusion, jamais recalage
git merge 8a7c0a57e          → EXIT 0, AUCUN CONFLIT
2a16710a8  Merge commit '8a7c0a57e' into l4c-anc1
```

### MES SIX LIGNES RETROUVÉES PAR LEUR TEXTE — ET AUX SIX NUMÉROS QUE J'AVAIS PRÉDITS

| ma ligne (avant) | prédiction | **réel après fusion** | |
|---:|---:|---:|---|
| 3637 `konto-passwort-speichern` | 3643 | **3643** | ✅ |
| 10132 `kasten-uhrzeit` | 10152 | **10152** | ✅ |
| 10681 `k2-funktion` | 10701 | **10701** | ✅ |
| 10720 `k2-gemeldet` | 10740 | **10740** | ✅ |
| 10730 `k2-abgerechnet` | 10750 | **10750** | ✅ |
| 21548 `ma-profil-foto-datei` | 21612 | **21612** | ✅ |

**Six sur six, au numéro.** Le tableau dérivé des hunks (`+6 / +20 ×4 / +64`) tenait — mais je
les ai **cherchées par leur texte**, pas placées par leur numéro : c'est la règle, et la
prédiction n'était qu'un moyen de vérifier qu'aucune n'avait été perdue.

### CE QUE LA FUSION A CHANGÉ, MESURÉ

```
App.jsx  21 986 → 22 050      = EXACTEMENT le compte du socle
git status --porcelain        → vide (aucun artefact réécrit, rien en suspens)
eslint sur mes HUIT fichiers  → 0
git diff --numstat 8a7c0a57e HEAD -- src/   (toute ma contribution, contre le socle) :
   App.jsx 6/6 · BaustellenPostfach 3/3 · FahrzeugProtokollSheet 8/8 · BerichtLeser 2/2
   GfCockpit 4/4 · TeamleiterBereich 22/22 · LohnabzuegeTab 4/4 · MaterialVerfolgung 1/1
   → 50 lignes remplacées pour 50 : ZÉRO INSERTION sur les huit fichiers
```

> **AUCUNE CITATION DU LAUF 4 N'A BOUGÉ D'UNE LIGNE À CAUSE DE MOI, ET C'EST MAINTENANT
> MESURABLE CONTRE LE SOCLE LUI-MÊME** — pas contre une base de fusion vieille de 129 commits.

### ET LA DÉCLARATION DE ⑬ CHANGE DE STATUT : ELLE EST MAINTENANT DITE À LA TÊTE QUI COMPTE

Avant la fusion je devais préfixer chaque chiffre de « mesuré sur une branche à 127 commits
derrière ». Plus maintenant. Sur l'arbre **fondu** :

| | artefact sur disque | mon arbre fondu | écart |
|---|---:|---:|---:|
| `data-anker` littéral | 2 313 | **2 349** | +36 |
| dont schéma K16 | 110 | **133** | +23 |

**`k16 = 133`, déclaré, et la clause ⑬ reste ROUGE : je ne régénère pas `ANKER-APP-A-POSER.md`.**
Et la fusion vient de prouver ce que je soupçonnais sans pouvoir le dire : **les 129 commits du
socle n'ont ajouté AUCUNE ancre littérale** (`literal` et `k16` identiques avant et après
fusion). **L'écart de ⑬ est à moi entier, à la tête du socle, et il le reste.** C'est exactement
ce que la procédure décrit : un artefact n'est cohérent qu'à la tête depuis laquelle il a été
engendré, et c'est l'étape 4 du train qui le refera.

### LE DOSSIER APRÈS FONTE — ET IL RÉVÈLE UN DOUZIÈME ROUGE QUI N'EST PAS LE MIEN

```
avant fonte (après le retrait) :  108 fichiers · 1 324 essais · 11 rouges
APRÈS FONTE                     :  133 fichiers · 1 513 essais · 12 rouges
                                   +25 fichiers, +189 essais du socle — tous verts sauf UN
```

Les onze premiers sont inchangés (⑬, les neuf de décisions signées, le littéral K16). **Le
douzième est neuf, il arrive avec le socle, et la fonte est ce qui l'a rendu visible** :

```
ecran-p5.test.js:87   « ⑤ la cloche est sur chaque écran, et sa ligne porte sa preuve »
   attendu : /App\.jsx:5536/
   reçu    : "… (NotificationBell, src/legacy/App.jsx:5542)"
```

**Ce n'est pas le mien, et je ne le dis pas : je le prouve.**

```
p5.mjs AVANT ma fonte (sur ma branche)  →  "App.jsx:5536"
p5.mjs AU SOCLE 8a7c0a57e               →  "App.jsx:5542"      ← le socle l'a recalibré
le banc, au socle ET chez moi           →  /App\.jsx:5536/      ← identiques, octet pour octet
git diff --stat 8a7c0a57e HEAD -- scripts/v10/lauf4/ecran/p5.mjs src/__tests__/lauf4/ecran-p5.test.js
   →  (vide)  : JE N'AI TOUCHÉ NI L'UN NI L'AUTRE
qui a déplacé le nombre : 1898c66f2  « Merge commit 'cdd7ae912' into train-97 »
```

**Le même numéro de ligne était codé en dur à DEUX endroits ; l'urgence Lohnmanager a décalé
`App.jsx` de +6, le train 97 a recalibré l'instrument, et personne n'a touché le banc qui
l'épingle.** C'est exactement le `+6` de la première zone — celui qui fait passer ma propre
pose de `3637` à `3643`.

> **ET LE DERNIER COMMIT DU BANC DIT, DE SA PROPRE MAIN :**
> `fef1f43fd — « LAUF 4, lot K9 : train 10 intégré, tout remesuré, et mes bancs ne recopient
> plus de chiffres. »`
> **Il en recopiait encore un. C'est celui-là qui a cassé.** Toute la journée a tourné autour
> d'un chiffre qui ne vaut qu'à sa tête ; en voici la forme la plus pure — **un numéro recopié
> dans deux fichiers, déplacé dans un seul.**

**À rendre à K9** (`ecran-p5.test.js` est son banc, « LAUF 4 · K9 » dans son titre) : un jeton,
`5536` → `5542` — **ou mieux, et c'est ce que son propre message promettait : ne plus épingler
le numéro du tout.** Je ne touche pas au banc d'un autre lot, ni à `p5.mjs` qui est un
instrument.

**BILAN DU LOT APRÈS FONTE : 12 rouges, et aucun n'est à poser chez moi.** ⑬ laissée rouge et
déclarée (`k16 = 133`) ; neuf de décisions signées (23 ré-signatures, `--resigner` ×3,
fichiers d'autres lots) ; le littéral `"data-tag={dd}"` (K16, un jeton) ; et ce douzième
(K9, un jeton). **Mes huit fichiers : 50 lignes remplacées pour 50, eslint 0, dérive zéro.**
