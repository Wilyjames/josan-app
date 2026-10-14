# ANCRES D'APP — ligne d'état

Fenêtre « Ancres d'app » du LAUF 4 (session cloud, Opus 5 — clause 548).
Branche : `lauf4-ancres-app`, partie de `v2-socle` **93e776a0f** (train 60, redaté au
premier fetch du 14.10 : la tête lue à la création était la même).
Je pose dans l'app les ancres qui manquent pour que CET puisse écrire ses gabarits.
Je n'écris rien dans `scripts/v10/lauf4/ecran/rezepte/` (catalogue de CET), ni dans le
Drehbuch, ni dans `kontrollen.mjs`. Je livre des SOURCES ; les artefacts naissent à la pose.

Mes livraisons détaillées : `docs/AUTOPILOT/VT2609/LAUF-4/ANCRES-APP/`.
La mesure transversale, à lire avant d'attaquer une porte (iv) :
`ANCRES-APP/00-LE-RELEVE-EST-PLUS-AVEUGLE-QUE-LE-JOUEUR.md`.

| Date (Berlin) | État | Quoi |
|---|---|---|
| 14.10.2026 | RENDU `chat` | Six portes (35 fautes). `konvId` et `nachrichtId` sont dans `eingabe` ; l'obstacle « id composite opaque » portait sur le filtre par TEXTE, pas sur l'ancre. 14 attributs. `8c1aff156`. |
| 14.10.2026 | RENDU `dateien` | Quatre portes examinées, **deux posées** : `fotoVerschieben` et `fotoWiederherstellen` portent déjà un `data-testid` clé par `f.id` — FAUX (iv), rien posé sur elles. 5 attributs. `29ed72c1a`. |
| 14.10.2026 | RENDU `datencenter` | Trois portes examinées, **une posée** : `unterlageAnfordern` (`pruefen-<id>`) et `statusEntfernen` (`stand-weg-<id>`) sont de FAUX (iv). 2 attributs. `87b3fff08`. |
| 14.10.2026 | RENDU `lohn` | Quatre portes (24 fautes). L'ancre existait mais ne disait pas DE QUI : `data-id` posé à côté, les ancres existantes ne bougent pas. `data-antrag-id` posé sur le `<tr>` — le nom que la recette du registre exige nommément. 15 attributs. `497f8f54f`. |
| 14.10.2026 | RENDU `ln-postfach` | Trois portes (20 fautes). Les recettes du registre s'arrêtaient à « une fois sur la bonne ligne » : `data-id` posé (e.sid, a.id). 4 attributs. `e754559fc`. |
| 14.10.2026 | RENDU `bestaetigung` | Quatre portes (23 fautes). Fichier sans AUCUNE écriture d'ancre : un vrai (iv). 7 attributs. `41d5e0dbc`. |
| 14.10.2026 | RENDU `statistik` | Deux portes (11 fautes). La carte est ancrée depuis longtemps (`entscheidung.<id>`, WirtschaftCockpit.jsx:718, là où le registre écrit « sans ancre ni id (:718) ») ; ses cinq boutons ne l'étaient pas. 5 attributs. `2bfa3c323`. |
| 14.10.2026 | RENDU `paquet-2` | Neuf portes de plus sur six fichiers : `erinnern`, `ablehnungGrundKorrigieren`, `schulungLoeschen`, `tauschKollegeAntwortZuruecknehmen`, `tankbelegDateiLoeschen`, `distanzRepository.setzen`, `dokumentRegelSetzen`, `zeileEntfernt`, `bloeckeVerschieben`. `zeileEntfernt` reprend la convention de clef déjà présente SUR LA MÊME LIGNE de source (`data-kasten`/`data-zeile` de la `NamensWahl` voisine) au lieu d'un `data-id` inventé. `f7b4e31df`. |
| 14.10.2026 | MESURE | **Une CINQUIÈME écriture d'ancre, invisible au relevé** : `ankerName="…"` passé à `GeduldigesFeld`, qui le rend en vrai `data-anker` (`src/components/GeduldigesFeld.jsx:114`). 34 usages. `code-anker.mjs` ne l'attrape par aucune de ses trois voies. Vérifié : `kasten-adresse` est ABSENT du relevé et présent dans le DOM. **Total des ancres jouables et invisibles au relevé : 96.** |
| 14.10.2026 | RENDU `01-CORRECTIF` | **Mes recettes produisaient un VERT, et la mesure de CET était juste.** Trois boutons sur quatre n'écrivent rien au clic : ils ouvrent une boîte, la porte n'est appelée qu'après. Lu dans `Bestaetigen.jsx` : l'OK n'ouvre que si le motif est rempli (l.47), et `bestaetigen()` (`spielen.mjs:268-281`) ne remplit QUE le mot à recopier, jamais le motif. Sur mes 31 portes : 17 recettes justes, **9 s'arrêtaient trop tôt** (5 `bestaetige`, 4 `fuelle` de motif), `wirkungErfassen` seulement esquissée. Table corrigée porte par porte : `ANCRES-APP/01-CORRECTIF-…md`. `c8f010f10`. |
| 14.10.2026 | COMPTEUR (CET) | **eingabe réelle ou remplacement, pour mes 31 portes** : **24 portent une valeur RÉELLE** (écrivables dès l'ancre), **7 un REMPLACEMENT** et attendent K4 — `fotoLoeschen`, `statusSetzen` (datencenter), les TROIS de `ln-postfach`, les DEUX de `entscheidung`. **Mon paquet `ln-postfach` entier est dans ce cas** : l'ancre est juste et nécessaire, la porte reste (ii). |
| 14.10.2026 | RENDU `noms-fixes-K7` | **Les 10 ancres dont l'app avait déjà écrit le nom** (RÉSERVE 2 de la coordination) : `ENTSCHEIDUNG_ANKER` et `REF_TABELLEN` les nomment, aucun composant ne les rendait — l'escalade ouvrait la vue et ne trouvait rien, en silence. **10 posées, 0 BLOQUÉ.** `ee5c40a3c`. |
| 14.10.2026 | DIVERGENCE (K7) | Deux « fichier de pose » de la liste de K7 ne tiennent pas à la mesure : `lnb-rechnung-abgleich` est dans **`RechnungAbgleich.jsx`** (le `rechnung` de LnPostfach est un calcul, `postfachRechnen` l.223), et `mitarbeiter-kraftstoff-beleg` dans **`MeineAnfragen.jsx:376`** (App.jsx n'en porte que l'entrée, trois composants plus haut) — c'est exactement le chemin que l'avertissement d'instrument de K7 décrit. Posé là où l'élément est RENDU. |
| 14.10.2026 | RÈGLE APPLIQUÉE | Règle d'attribut de la coordination, passée sur mes 71 ancres : **trois éléments QUI AGISSENT franchissaient les 220 caractères de `n467`** à cause de ma pose (`ln-postfach.prio` 214→229, `lohn.vma.gueltigAb`, `storno-oeffnen`). Attribut déplacé après le gestionnaire ; **plus aucun ne franchit**. Et avant chaque RENDU je cherche désormais les bancs qui citent mon ancre ou mon gestionnaire, et je les joue. |
| 14.10.2026 | RENDU `ln-management` | Premier paquet sur le brief de CET (`ANCRES-APP-IV.md`), **aux noms qu'elle propose** (schéma K16). 7 ancres. **ET UN CORRECTIF DE MA PROPRE POSE** : au paquet 2 j'avais mis `data-id={b.id}` sur les trois éléments du Tankbeleg — les deux listes clent par `b.belegId` (`:1395`, `:1615`) et la porte prend `belegId: b.belegId` (`ln/hooks.js:835`). L'attribut ne portait pas l'identité que la recette doit viser. Corrigé. `1f02c3d37`. |
| 14.10.2026 | ~~BLOQUÉ-5~~ **LEVÉ** | Bloc `g.belege.map` de `LnManagementView.jsx` : les TROIS ancres que CET demande **ne tiennent pas** dans la fenêtre de 1 700 caractères de `tankbeleg-vorschlag-freigeben-verwerfen.test.js:184-188`. Socle ~i+1 597 ; avec les trois, i+1 792 ; **i+1 757 même en posant l'identité une seule fois sur la rangée, comme K16 le demande**. La digue dit vrai (je n'ai rien retiré) : c'est sa fenêtre qui est trop étroite, et le plus court des trois noms fait déjà 45 caractères. Boutons reposés dans leur état d'origine. **Question : la fenêtre de ce banc passe-t-elle à ~2 000 (lot ln), ou K16 admet-il une forme courte en bloc dense (K16/CET) ?** |
| 14.10.2026 | CORRECTION DE MESURE | La fenêtre de `n467` se lit `src.slice(lastIndexOf("<", i), i + 220)` : **le TOKEN du gestionnaire doit y tenir ENTIER**. `onClick=` à 215 est donc déjà dehors — ma première mesure (distance seule) ne le voyait pas. Rejouée correctement sur les 62 éléments qui AGISSENT et portent une ancre touchée : **0 hors fenêtre** après déplacement de trois attributs (deux `ln-postfach`, un `lohn-abzuege`). |
| 14.10.2026 | QUESTION OUVERTE (nommage) | CET propose pour quatre portes que j'ai DÉJÀ posées des noms au schéma K16 (`app.chat.bloecke-verschieben`, `app.bestaetigung.zeile-entfernt`, `app.verwaltung.dokument-regel-setzen`, `app.distanz.adresse-geaendert`) là où j'ai réutilisé l'ancre existante de la maison ou le nommage local du fichier. Pour `zeileEntfernt` j'ai réemployé `kasten.person-loeschen` + `data-kasten`/`data-zeile` (la convention de la MÊME ligne de source) : en poser un second serait le doublon que la règle 2 de CET interdit. **Je ne renomme rien de livré sans décision** ; les poses NEUVES suivent K16. |
| 14.10.2026 | FUSION train 63 | `origin/v2-socle` **560baa328** fusionné dans ma branche, **sans conflit**. Mes sept premiers paquets y sont (avec la correction `lohn-freigeben`, byte-identique à la mienne). Relevé sur l'arbre fusionné : **2 364**. Toutes mes ancres survivent à la fusion, vérifié. |
| 14.10.2026 | ATTENTION (poseur) — 3 rouges au banc lauf4, AUCUN n'est un défaut de code | **①** `kontrollen.test.js` ① : toujours le compteur du relevé figé EN PROSE dans les fichiers de jour (2 330 → 2 364). **②** `liens.test.js` ⑨ : « table en retard : relancer `liens.mjs --plan` » — **démontré** : j'ai régénéré `LIENS-PLAN.json`, le banc passe à **EXIT 0 (9 essais)**, et j'ai reverté l'artefact (`LIENS-*` est sur la liste des FABRIQUÉS côté socle). Les deux se règlent à l'étape 3 de la chaîne du train. **③** `leser-anker.test.js` ① et ③ : voir ci-dessous. |
| 14.10.2026 | BLOQUÉ-6 (table de K7) | Le banc neuf de K7 (`leser-anker.test.js`, arrivé au train 63) rougit sur **exactement mes dix noms fixés** : « décision sans nom dans le tas » (`leser-anker.mjs:288`). Cause mesurée : `pruefeTabelle` compare les décisions de `ANKER-LECTEUR-K7.json` au TAS des noms cités **non résolus** ; **en posant les dix, je les ai fait SORTIR du tas** (ils résolvent désormais vers une ancre réelle), et leur décision s'y retrouve orpheline. Ce n'est pas une régression : c'est ce que la doctrine du module annonce elle-même (`leser-anker.mjs:281-282` — « la table se périme toute seule plutôt que de rester signée sur un arbre qui a bougé »), et c'est la conséquence directe de la RÉSERVE 2 (« pose-les »). **Le remède est dans la table de K7, pas chez moi** : les dix passent de « à poser » à « résolus » (91 → 81 à poser, 68 → 78 résolus). Je n'écris pas dans le fichier d'un autre lot. |
| 14.10.2026 | REÇU | Décision de la coordination notée : **aucun `data-id` sur `verwaltung.uebersicht.zeile`** (VerwaltungBereich.jsx:560) — K4 porte le nom du Mitarbeiter dans le geste, doctrine du groupe II, aucune modification d'app. |
| 14.10.2026 | RENDU `fuhrpark` | Quatre portes aux noms de CET (`protokollWiderrufen`, `ereignisLoeschen`, `kfzKostenLoeschen`, `zuordnungPeriodeSpeichern`), identité sur la rangée par sa `key` React. `b72217bcd`. |
| 14.10.2026 | RÈGLE CORRIGÉE | **« Un attribut neuf se pose APRÈS le gestionnaire » n'est vrai qu'à moitié.** C'est juste pour les digues qui lisent une FENÊTRE autour de l'ancre (`n467`, 220 car.). **Deux digues exigent l'INVERSE** — le gestionnaire collé à son `>` : `agenten-bauD-bestaetigung-kacheln-felder:98` et `:114` (`onClick={() => loeschen(e)}>🗑</button>` d'un tenant) et `agenten-bauE-frage-ln:169-170`. Les deux contraintes se contredisent élément par élément : **il n'y a pas de place universellement sûre**, seule la méthode tient — grep du nom d'ancre ET du gestionnaire sous `src/**/__tests__`, puis on joue. |
| 14.10.2026 | BLOQUÉ-5 LEVÉ | Tranché par la coordination : **ni ~2 000, ni forme courte**. La fenêtre de `tankbeleg-vorschlag-freigeben-verwerfen.test.js:184-188` devient **STRUCTURELLE** (elle suit les parenthèses du bloc). Autorisée à ce seul changement de banc. **Trois conditions tenues** : commentaire daté avec les trois chiffres ; **preuve que le banc mord encore** (bouton `aufheben` retiré → EXIT 1 sur l'assertion exacte, remis → EXIT 0, 16 essais) ; **les trois ancres K16 posées**, identité une seule fois sur la rangée. L'invariant ne change pas d'un mot. `18a869adc`. |
| 14.10.2026 | QUESTION ④ TRANCHÉE | **L'ancre existante l'emporte.** Là où la maison en porte déjà une (`kasten.person-loeschen` + `data-kasten`/`data-zeile`, `ankerName="kasten-adresse"`, et mes autres réemplois), **on ne pose rien de plus** : un second nom serait le doublon que la règle interdit. Le schéma de K16 vaut pour les poses NEUVES, sur un élément qui n'a rien. **Rien de livré n'est renommé.** |
| 14.10.2026 | RENDU `material` | Huit portes de `MaterialVerfolgung.jsx` (dont `fehlschlagVerbuchen`/`-Aufheben`, la dette annoncée au paquet précédent, payée après relecture des quatre bancs). `data-wert` sur `annahmeKorrigieren` : un seul geste pose ses trois réponses. `2d918813b`. |
| 14.10.2026 | RENDU `verwaltung` | Sept portes aux noms de CET. **Deux NON touchées par la décision ④** : `dokumentAnfordern` porte déjà `verwaltung.dokument-anfordern` (:127) et `schulungLoeschen` a été posée à mon paquet 2 — **les gabarits de CET doivent citer CES ancres**, pas celles qu'elle proposait. `urlaubSpeichern` reste à faire (la citation pointe un `<td>` d'affichage, pas un geste). `f42340ace`. |
| 14.10.2026 | MESURE | **QUATRE façons dont une digue lit une balise, quatre places différentes pour l'attribut** — et aucune n'est sûre a priori : ① fenêtre autour de l'ancre (`n467`) → **après** le gestionnaire ; ② gestionnaire collé à son `>` (`agenten-bauD:98`, `bauE:169`) → **avant** ; ③ deux attributs voisins (`agenten-material-verlauf-storniert-sichtbar:36`) → **en fin de balise** ; ④ **le HTML RENDU avec rangée nue** (`agenten-format-kosten:265`, qui `rendre()` puis cherche `/<tr><td …/`) → **sur le bouton, pas sur la rangée**. Seule la méthode de la coordination tient : grep du nom d'ancre ET du gestionnaire, puis on joue. |
| 14.10.2026 | RENDU `koordination` | Cinq portes. Le bouton « Lesen » existe dans les DEUX listes de Berichte (jour et archive) : les deux la portent. `todoNachricht` n'a **pas de bouton** — il part à l'ENTRÉE dans le champ, l'ancre est sur le CHAMP. `11b997f93`. |
| 14.10.2026 | RENDU `buero` | Les cinq portes de `BueroTab.jsx`, **vertes du premier coup** (222 fichiers, 2 480 essais), les quatre bancs qui citent ces gestes compris. `817854fc6`. |
| 14.10.2026 | DIVERGENCE (CET) | **Quand une citation est ⚠, le FICHIER aussi peut être faux, pas seulement la ligne.** `berichtLoeschen` est citée dans `TeamleiterBereich.jsx:180` ; elle n'y est pas du tout — son seul appelant est `GfCockpit.jsx:934`. Et les CINQ citations de `BueroTab.jsx` pointent la même ligne 478, le champ `type="month"`, qui n'est aucun des cinq gestes. **Le nom du geste est le seul repère sûr** — c'est la troisième et la quatrième fois (après `lnb-rechnung-abgleich` et `mitarbeiter-kraftstoff-beleg` chez K7). |
| 14.10.2026 | FUSION train 65 | `origin/v2-socle` **201fc8557** fusionné, **sans conflit** ; mes ancres survivent toutes ; relevé sur l'arbre fusionné : **2 454**. Le train 66 (urgence `urgence-konten`) n'est pas encore posé. **Zones vérifiées contre son diff RÉEL, pas contre les bornes approximatives** : ses hunks d'`App.jsx` sont en 316, 1032, 1237-1278, 3125, 3285-3294, 17638, 17886 ; mes cinq poses sont en 9868, 10712, 13389, 15517, 19092 — **aucun recouvrement**. `AuthGate.jsx` et `lib/profil-laden.js` jamais touchés. |
| 14.10.2026 | RENDU `notation` | Les 7 portes de `StellungnahmeBereich.jsx`, **un fichier qui ne portait AUCUNE ancre** — un vrai (iv). Trois d'entre elles posent plusieurs décisions par plusieurs boutons : un seul nom d'ancre, distingué par `data-wert`. `9e7b2ec3d`. |
| 14.10.2026 | MESURE | **Les gestes vivent souvent dans des SOUS-COMPOSANTS, pas dans le bloc que le brief cite.** Dans `StellungnahmeBereich.jsx`, CET cite les rangées ; les boutons sont rendus par des sous-composants qui reçoivent `onEntscheiden`/`onAntwort` en prop. L'ancre va **là où le bouton est rendu**, jamais sur le prop — sinon elle n'est pas dans le DOM. Même leçon que `berichtAnlageNachreichen`, rendue dans un troisième fichier. |
| 14.10.2026 | RENDU `todo` | Les 3 portes de `TodoEcke.jsx` (5 ancres : le champ ET le bouton là où le geste part des deux). `todoNachricht` est servie par le sous-composant `Nachrichten` (:380), nourri par DEUX appelants (:503, :621) — **troisième geste en deux paquets rendu dans un sous-composant**. |
| 14.10.2026 | DOCTRINE (confirmée) | La coordination confirme : **les artefacts de mesure se revertent systématiquement** (`k3-datencenter-messung.json`, `LIENS-PLAN.json`, `gate-sweep.json`, `ANCRES-PAR-VUE-LAUF-4.json`, `WORTLAUT-ABDECKUNG.md` quand seul l'horodatage bouge, `flex-zeilen.json`, `WELT-DUMP.json`). **Une seule exception** : un artefact que mon travail change AU FOND (ni chrono ni heure) — je le dis alors dans cette ligne d'état, et la pose le refabrique quand même. |
| 14.10.2026 | COMPTEUR | **LES 41 PORTES DU GROUPE « (iv) SEUL OBSTACLE » SONT TOUTES REDATÉES.** 31 ancrées, 8 pleinement de FAUX (iv), 1 partiellement, 2 relevant de la cause (v) — soit **11 sur 41 (27 %) qui n'étaient pas du travail d'app**. **111 attributs neufs sur 15 fichiers source, 74 lignes touchées, 0 ligne ajoutée ou retirée.** Relevé `codeAnker()` : 2 286 → 2 351. `liens.mjs --ancres` : 2 096 → 2 161 ancres, 67 → 69 vues. |
| 14.10.2026 | MESURE | **La cause (iv) est surestimée — 27 % du groupe.** Le joueur résout quatre écritures (`seite.mjs:5`, `:52`), le relevé en lit trois et pas les mêmes : **96 attributs de `src/` sont jouables et invisibles au relevé** (52 `data-testid` interpolés, 10 `data-geste`, 34 `ankerName`). Huit portes du groupe sont pleinement de FAUX (iv), une partiellement, deux relèvent de (v). Détail et liste : `ANCRES-APP/00-…md`. |
| 14.10.2026 | NOTE | **Aucune ligne n'entre ni ne sort d'aucun des 9 fichiers** (diff : n ajoutées / n retirées, fichier par fichier) : aucun `fichier:ligne` du registre ne se décale, aucun recalage n'est dû à la pose. Preuve rejouable : `git diff -U0 \| grep -E '^[-+][^-+]'`, attributs retirés, toute ligne s'apparie. |
| 14.10.2026 | ATTENTION (pour le poseur) | **`src/__tests__/lauf4/kontrollen.test.js` ① passe au rouge à chaque ancre posée, où qu'elle soit.** Cause exacte et unique : les fichiers de jour `*.kontrolle.json` figent, DANS UN MOTIF EN PROSE, la TAILLE du relevé (« n'est dans aucun des trois relevés du code (**2 286** ancres…) »). Mesuré : 876 lignes de diff, qui s'apparient TOUTES une fois le nombre normalisé — seul ce nombre change. Ce sont des artefacts : `schreibeKontrollen` (`kontrollen.mjs:798`) les régénère, et c'est l'étape 3 de la chaîne du train. **Rien à corriger chez moi ; la régénération à la pose l'efface.** K4 est sur ce fichier en ce moment (`lauf4-k4-kontrollen`, 19 commits d'avance) — il ne touche aucun de mes 9 fichiers source, aucun conflit. |
| 14.10.2026 | ATTENTION (compteur) | Le compte « citées et absentes » de `liens.mjs --ancres` **ne baisse pas** (762 → 762) et ne le peut pas : il compte les noms qu'un geste CITE et que le code ne porte pas, or les portes (iv) n'ont aucune recette, donc ne citent rien. Il baissera **quand CET écrira les gabarits qui citent mes noms**. Ce qui a bougé : 336 → 340 introuvables ont désormais une candidate de leur propre vue. |
| 14.10.2026 | BLOQUÉ-1 | `mitarbeiter-chat-schicht` est cité comme `rezept.anker` par des gestes de `chatRepository.nachrichtZuruecknehmen` et `nachrichtBearbeiten`, **absent du code** et **non tranché** par `docs/AUTOPILOT/VT2609/ANKER-RESOLUTION-LAUF3.json` (29 entrées, aucune de chat). **Question exacte à la coordination / K7 : quel élément ce nom de FICHE désigne-t-il — la carte de fil de Baustelle (`ma-chat.fil.<konvId>`, MaChatSchichten.jsx:259), ou l'onglet qui mène à l'écran `ma:chat` ?** Trancher la passerelle entre le vocabulaire des fiches et celui du code est la décision du registre signé (« on ne la devine pas, on la lit », `code-anker.mjs`) : elle dépasse une ancre, je ne la prends pas. Le reste du paquet chat est livré. |
| 14.10.2026 | BLOQUÉ-2 | `entscheidungRepository.statusSetzen`, variante `ohne-r2` : le registre note qu'elle « demande un statut qu'aucun bouton ne pose ». Un seul bouton pose les quatre statuts successifs (`→ {nextStatus(e.status)}`, WirtschaftCockpit.jsx:756). J'ai rendu le fait LISIBLE (`data-wert` porte le statut visé, la recette peut donc constater que ce n'est pas celui demandé) — **mais ajouter un bouton par statut est un écran à restructurer, pas une ancre.** Question : la variante sort-elle de la mesure, ou l'écran gagne-t-il ses boutons ? |
| 14.10.2026 | BLOQUÉ-3 | `dateienRepository.fotoHinzufuegen` garde, après l'ancre, un obstacle qui n'est pas une ancre : `SCHRITT_ARTEN` (`ecran/schritte.mjs:29`) n'a pas de pas qui TÉLÉVERSE un fichier, et `eingabe.foto.fileId` suppose un fichier déjà déposé. L'ancre `bau-postfach.foto-datei` est posée sur le `<input type="file">` pour le jour où ce pas existera. Question : K9 ajoute-t-il un pas de téléversement, ou la porte sort-elle de la mesure ? |
| 14.10.2026 | DIVERGENCE | Les trois branches que mon ordre me donne à croiser **n'existent pas à origin** : `lauf4-cet-reprise`, `lauf4-k4-reprise`, `lauf4-k7-reprise`. Ce que j'ai mesuré à la place, au fetch du 14.10 : CET est sur `claude/active-cet-environment-72cko6` (**0 commit d'avance** sur le socle), K7 sur `lauf4-k7-woche3` (**0 d'avance**), K4 sur `lauf4-k4-kontrollen` (**19 d'avance**, et seulement sur `src/__tests__/lauf4/kontrollen*.test.js`). **Ni la liste du groupe IV par fichier source de CET, ni le groupe des noms de lecteur de K7 n'existent au dépôt** : je n'ai donc rien pu croiser, et je n'ai pas attendu. Si ces listes sortent, le fichier `ANCRES-APP/00-…md` est ce qu'il faut leur opposer. |

## Les preuves, au CODE DE SORTIE NU (jamais à travers un grep ni un tube)

| Mesure | Verdict |
|---|---|
| `npm run build` | **EXIT 0** |
| `npx vitest run src/modules/chat/` | **EXIT 0** — 21 fichiers, 256 essais |
| `npx vitest run src/modules/lohn/ src/modules/dateien/ src/modules/datencenter/` | **EXIT 0** — 223 fichiers, 2 484 essais |
| `npx vitest run src/modules/ln/` | **EXIT 0** — 62 fichiers, 985 essais |
| `npx vitest run src/modules/bestaetigung/` | **EXIT 0** — 27 fichiers, 325 essais |
| `npx vitest run src/modules/statistik/` | **EXIT 0** — 55 fichiers, 724 essais |
| `npx vitest run src/modules/notifications/__tests__/agenten-bauD-glocke-brett-chat-fragen.test.js` | **EXIT 0** — 12 essais |
| `npx vitest run src/__tests__/lauf4/` | **EXIT 1** — 989 verts, **1 rouge**, et c'est `kontrollen.test.js` ① : voir la ligne ATTENTION (poseur) ci-dessus. Le même banc seul, **sur le socle nu : EXIT 0** |
| `npx vitest run src/modules/verwaltung/ src/modules/antraege/ src/modules/ln/ src/modules/einsatzsteuerung/ src/modules/notifications/` | **EXIT 0** — 310 fichiers, 4 032 essais |
| `npx vitest run src/__tests__/n467-die-lohnschirme-trugen-keine-anker.test.js` | **EXIT 0** — 4 essais (digue remise d'aplomb sans être touchée, voir plus bas) |
| `npx vitest run` (suite complète, arbre final) | **EXIT 1** — 9 rouges, dont **8 communs avec le socle** et 1 de moi (`kontrollen` ①) |
| `node scripts/v10/lauf4/liens.mjs --ancres` | **EXIT 0** — 2 096 → 2 161 ancres, 67 → 69 vues |

### La suite complète, et la ligne de base qu'il faut lui opposer

**Le socle n'est pas vert.** Mesuré dans un arbre de travail séparé, sur `93e776a0f` nu,
sans aucun de mes fichiers : `npx vitest run` → **EXIT 1**, 9 fichiers rouges,
**11 essais rouges** sur 31 782 (2 257 fichiers verts). Ce sont :

```
src/__tests__/audit-knopf-ohne-grund.test.js
src/__tests__/p0.design-premium.test.js
src/__tests__/p2.phasec-premium.test.js
src/__tests__/v10.ein-wort-bricht-nicht-in-der-mitte.test.js
src/__tests__/v10.oeil-sol-propre-port-libre.test.js
src/__tests__/wortlaut-444-dispo-uniformitaet.test.js
src/lib/__tests__/kopie-tuer-wortlaut-378.test.js
src/modules/koordination/__tests__/n337-das-woerterbuch-nahm-den-woertern-ihre-zeichen.test.js
src/modules/verlauf/__tests__/k1676-aktionen-sprechen-sechs-sprachen.test.js
```

`src/__tests__/lauf4/kontrollen.test.js` **n'y est pas** : il confirme par l'absence que
le ① rouge chez moi vient bien de ma pose (le compteur du relevé figé en prose), et non
du socle. Vérifié aussi un à un : `audit-knopf-ohne-grund` rend « expected 3 to be +0 »
**à l'identique sur le socle nu** (EXIT 1) et chez moi — pré-existant, pas de moi.

**La course est finie, et elle tient l'attendu.** `npx vitest run` sur l'arbre final
(les 15 fichiers source posés) : **EXIT 1**, 9 fichiers rouges, **9 essais rouges** sur
31 782 (2 257 fichiers verts, 31 761 essais verts).

Comparaison des DEUX listes de rouges, fichier par fichier :

- **8 fichiers en commun avec le socle** — pré-existants, pas de moi ;
- **1 seul fichier rouge de plus que le socle** : `src/__tests__/lauf4/kontrollen.test.js` ①,
  le compteur du relevé figé en prose dans les artefacts (voir la ligne ATTENTION) ;
- **1 fichier rouge sur le socle et VERT chez moi** : `v10.oeil-sol-propre-port-libre.test.js`.
  Ce n'est pas un gain de ma pose : ce banc prend le port 4173, et la course du socle le
  trouvait occupé (« l'Œil n'a pas pris de sol ») sous dix ouvriers en parallèle. Joué
  seul sur mon arbre : **EXIT 0**, 3 essais. C'est une contention de port, pas du code.

Les deux comptes se recoupent exactement : socle 11 essais = 8 communs + 3 du banc de port ;
chez moi 9 = 8 communs + 1 `kontrollen` ①. **Ma pose ajoute un seul rouge, et il s'efface
à la régénération des artefacts par l'étape 3 de la chaîne du train.**

### Un banc que mon ancre a fait bouger, et pourquoi (lu, pas contourné)

`src/modules/notifications/__tests__/agenten-bauD-glocke-brett-chat-fragen.test.js`
(« AUDIT DES CHAMPS · corriger un message se fait dans une textarea ») est passé au rouge
à ma première pose. Il lit la SOURCE et exige, l.126,
`<textarea className="inp cell chat-ta-ed" rows={2}` **d'un seul tenant** — j'avais glissé
l'ancre ENTRE les deux. La digue a raison : la correction d'un message doit tenir sur
trois lignes, et ce banc le garde. **L'ancre a été déplacée après `rows={2}` ; le banc
n'a pas été touché**, et il est vert (EXIT 0, 12 essais).

C'est le seul banc de source que la pose ait fait bouger sur les 9 fichiers.
