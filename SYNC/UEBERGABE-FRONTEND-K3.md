# ÜBERGABE — construction du front (refonte) → K3
2026-11-05, ~17:25 Berlin. Décision de Wilfrid : « c'est l'autre compte qui reprend désormais la construction du front-end ; il monte directement sur l'app ce qu'il a lui-même construit ».

## 1. Ce qui change
- K3 construit SEUL le front de la refonte et le monte lui-même sur staging puis prod.
- La coordination (K2), serene et gate-sweep ont ARRÊTÉ tout travail de refonte (17:20 Berlin). Aucun agent de K2 ne touche plus src/styles/refonte/ ni à l'aspect.
- La coordination garde : trains produit (train 17 en cours, puis 18), migrations, base de données, droits.

## 2. Ce qui est validé par Wilfrid (et RIEN d'autre)
- La maquette : **refonte/canvas-v32 @ c32f2cf6**, les 83 écrans qu'il a vus en PDF, palette bleu nuit / or / ivoire (README de c32f2cf6).
- ⚠ Ta retouche de la planche 76 (MaPlan, rangée d'actions qui passe à la ligne, dans fdd3be59) **n'a pas été validée** : Wilfrid exige « seulement ce que j'ai validé ». Construis 76 d'après c32f2cf6, ou fais-lui valider la retouche d'abord.
- Rien de ce que la coordination a construit n'a été validé par Wilfrid.

## 3. Ce qui existe déjà (non validé, à toi de décider : reprendre ou ignorer)
Toutes ces branches sont poussées. Aucune n'est fusionnée, ni sur staging, ni en prod.
| branche | hash | contenu | état |
|---|---|---|---|
| refonte/lot1-coque | 8a8b22ce2 | point d'accroche : src/styles/refonte/{side,kopf,szene}.js vides + index.js, branché en dernier dans qualitaet.js (178 lignes tenues) | base |
| refonte/socle-domaines | 4f687b999 | + un fichier vide par domaine (basis + 14) branché dans index.js | base |
| refonte/lot1-kopf | a951e71b1 | en-tête (kopf.js seul) ; bancs du bâtisseur 58/58 fichiers, 984 tests | non revu |
| refonte/lot1-side | 59a8a230f | barre latérale (side.js + App.jsx sur place) | non revu |
| refonte/dom-basis | e6d5c5181 | Bausteine communs | non revu |
| refonte/dom-dispo | 3b9aae03e | Disposition | non revu |
| refonte/dom-lohn-ln | bf52e74c8 | Lohn 58-61 + LN 26-27 (8 commits de serene, vérifiés par ses relecteurs ; App.jsx 2 lignes sur place, LohnBereich 2807, LnZentrale) | revu par serene |
Le bandeau de Ressort (szene) et les autres domaines n'ont pas été commencés ou ne sont pas commités : rien à reprendre.
Relevé des ancres AVANT (gate-sweep) : docs/AUTOPILOT/VT2609/LAUF-4/REFONTE-RELEVE/ sur claude/epic-hamilton-bfiuy1 (hash dans GO.md dès que gate-sweep l'a poussé).

## 4. Règles qui restent en vigueur (le propriétaire : « fais attention au serveur, migration, ligne, domaine par domaine »)
- ASPECT SEULEMENT : rien côté serveur, aucune migration, aucune écriture en base, aucun droit, aucune logique, aucun texte changé, aucune ancre retirée ou renommée (data-anker, id, classes lues par les bancs, le tutoriel, gate-sweep, la chaîne LAUF 4). On AJOUTE des classes.
- Fichiers à compte de lignes fixe (remplacement sur place seulement) : App.jsx 22520, styles.js 21440, roles.js 1901, qualitaet.js 178, MaDokument 514, DokumentAnsicht 1824, verwaltung/logic.js 1473, LohnBereich 2807, NachweisTab 644, nachweis.js 1373, BueroTab 1044, MaterialVerfolgung 1772, MaterialAktionSheet 388, lib/lohn.js 1441, fahrgemeinschaft/repository.js 1845.
- Clair ET sombre (variables de src/styles.js ~9400-9520), téléphone 390 px.
- Domaine par domaine. Ancres du tutoriel : refaites APRÈS la refonte (Wilfrid).
- Pas de PR, pas de stash, pas de force-push, pas de main, pas de secret ni d'identifiant de modèle dans un commit.
- Banc connu rouge dès 8a8b22ce2 : r355-css-kommentare-build ③ ne copie pas le sous-dossier src/styles/refonte/. À corriger dans le banc (copie récursive), avec justification.

## 5. MONTER SUR L'APP — une seule ligne de déploiement (IMPORTANT)
Staging et prod sont UN SEUL worker front : celui qui déploie en dernier écrase l'autre. Pour que tes écrans et les trains de la coordination ne s'effacent pas :
1. Avant CHAQUE déploiement : `git fetch origin audit/integration-20261104` puis fusionne-la dans ta branche (merge, pas rebase). Base actuelle en prod : **40211a70b** (index-DsGBAxNV.js). Le train 17 arrivera dessus.
2. Chaîne LAUF 4 (skill lauf4-train : recale-un-passage, kontrollen au point fixe, liens, portes) et bancs design/premium/tutoriel/modules touchés, tous verts au code de sortie nu.
3. `TZ=Europe/Berlin npm run deploy:staging`, puis vérifie par curl le nom du `index-*.js` servi, puis contrôle d'écran en lecture seule (staging, comptes de campagne seulement).
4. Prod seulement sur le go explicite de Wilfrid : `TZ=Europe/Berlin npm run deploy:beide`. Jamais `--nur-produktion`.
5. Écris dans ton ÉTAT : branche, hash, index-*.js staging/prod. La coordination fusionne ta branche déployée dans audit/integration-20261104 AVANT tout déploiement de train, et ne déploie plus un front sans tes écrans.
6. Annonce chaque mise en staging : gate-sweep rejoue ses écrans (ancres, recettes, 23514).
Si ton environnement n'a pas les accès de déploiement (wrangler/Cloudflare), dis-le dans ton ÉTAT avec la branche et le hash : la coordination déploie exactement ce hash, sans y toucher.
