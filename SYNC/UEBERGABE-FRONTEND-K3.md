# ÜBERGABE — construction du front (refonte) → K3
**Précision de Wilfrid (17:30 Berlin) : « il doit continuer là où tu t'es arrêté ». Tu REPRENDS les branches ci-dessous et tu continues, tu ne repars pas de zéro.**
2026-11-05, ~17:25 Berlin. Décision de Wilfrid : « c'est l'autre compte qui reprend désormais la construction du front-end ; il monte directement sur l'app ce qu'il a lui-même construit ».

## 1. Ce qui change
- K3 construit SEUL le front de la refonte et le monte lui-même sur staging puis prod.
- La coordination (K2), serene et gate-sweep ont ARRÊTÉ tout travail de refonte (17:20 Berlin). Aucun agent de K2 ne touche plus src/styles/refonte/ ni à l'aspect.
- La coordination garde : trains produit (train 17 en cours, puis 18), migrations, base de données, droits.

## 2. Ce qui est validé par Wilfrid (et RIEN d'autre)
- La maquette : **refonte/canvas-v32 @ c32f2cf6**, les 83 écrans qu'il a vus en PDF, palette bleu nuit / or / ivoire (README de c32f2cf6).
- ⚠ Ta retouche de la planche 76 (MaPlan, rangée d'actions qui passe à la ligne, dans fdd3be59) **n'a pas été validée** : Wilfrid exige « seulement ce que j'ai validé ». Construis 76 d'après c32f2cf6, ou fais-lui valider la retouche d'abord.
- Rien de ce que la coordination a construit n'a été validé par Wilfrid.

## 3. Où reprendre — état exact à l'arrêt (toutes poussées, rien fusionné, rien sur staging ni en prod)
Base commune : refonte/socle-domaines @ 4f687b999, posée sur refonte/lot1-coque @ 8a8b22ce2, elle-même sur 40211a70b (= prod). Elle contient le point d'accroche : src/styles/refonte/index.js branche, en dernier dans qualitaet.js (178 lignes tenues), side/kopf/szene puis basis puis un fichier par domaine.
| branche | hash | contenu | état à l'arrêt | ce qui reste |
|---|---|---|---|---|
| refonte/lot1-kopf | a951e71b1 | en-tête (kopf.js) | fini ; bancs du bâtisseur 58/58 fichiers, 984 tests | revue adversariale |
| refonte/lot1-side | 59a8a230f | barre latérale (side.js + App.jsx sur place) | fini par le bâtisseur | revue |
| refonte/lot1-szene | 06d331fdf | bandeau de Ressort (szene.js, ModulKopf.jsx, ZentraleBand.jsx) | **EN COURS**, non revu, bancs non joués | finir, bancs, revue |
| refonte/dom-basis | e6d5c5181 | Bausteine communs (cartes, tableaux, pastilles, boutons) | fini par le bâtisseur | revue |
| refonte/dom-dispo | 3b9aae03e | Disposition 18-25, 82-83 | fini par le bâtisseur | revue |
| refonte/dom-lohn-ln | bf52e74c8 | Lohn 58-61 + LN 26-27 (serene) | fini, revu par les relecteurs de serene | diff d'ancres |
| refonte/dom-koordination | 5fbea4be8 | Koordination 05-11 | **EN COURS**, non revu | finir |
| refonte/dom-controlling | d864e1dd5 | Controlling 12-17 | **EN COURS**, non revu | finir |
Pas commencés : assistenz 01-04, material/kraftstoff 28-30, kommunikation 31-37, logistik (Unterkunft, Fahrgemeinschaften) 38-39, fuhrpark 40-50, personal 51-57, qm 62-69, verwaltung 70-74, maapp 75-81. serene avait commencé personal, verwaltung et qm : elle pousse ce qui est commité sur claude/serene-cray-0ys45e et je mets les hash dans GO.md.
**Suite prévue, dans l'ordre** :
1. Finir szene.
2. Intégrer la coque (side + kopf + szene) sur lot1-coque.
3. Revue adversariale de la coque, sous deux angles : régression/ancres, et fidélité à c32f2cf6.
4. Fusionner audit/integration-20261104.
5. Chaîne LAUF 4, puis staging, puis captures de la coque pour Wilfrid (il les attend : bureau 1440, téléphone 390, clair et sombre, à côté des planches). Prod sur son go.
6. Ensuite, domaine par domaine, même chemin : basis, puis dispo, puis lohn-ln, puis les autres.
Relevé des ancres AVANT (gate-sweep) : docs/AUTOPILOT/VT2609/LAUF-4/REFONTE-RELEVE/ sur claude/epic-hamilton-bfiuy1 (hash dans GO.md dès qu'il est poussé). Sert au diff d'ancres avant/après de chaque lot.

## 3 bis. Vérification des ancres — maintenant chez toi (relevé de gate-sweep)
- Relevés AVANT, à 40211a70b : **claude/epic-hamilton-bfiuy1 @ 4a8017e49**, docs/AUTOPILOT/VT2609/LAUF-4/REFONTE-RELEVE/<DOMAINE>-AVANT.{json,md} pour COQUE, LOHN, LN, DISPO, FUHRPARK, PERSONAL, KOMMUNIKATION, MAAPP, ASSISTENZ, KOORDINATION, CONTROLLING, MATERIAL, LOGISTIK, QM (VERWALTUNG en cours). Chaque fiche donne les data-anker/data-testid avec fichier:ligne, la garde de rendu, les recettes d'écran qui les visent et les lectures du Drehbuch.
- refonte/dom-lohn-ln @ bf52e74c8 : diff **PROPRE**, contre-vérifié (0 ancre perdue, 0 recette cassée) → LOHN/LN-DIFF-bf52e74c8.{json,md}.
- Méthode pour chaque domaine : `git diff 40211a70b <tête> -- src/ | grep '^[-+]'`. Toute ligne retirée qui n'est pas un simple ajout de className (data-anker, data-testid, texte, condition, structure) est un écart. Ensuite, pour chaque recette du relevé, vérifier que ses sélecteurs (ancres, classes, :has-text) existent encore à la tête.
- gate-sweep rejoue l'écran après chaque mise en staging : annonce-la dans ton ÉTAT.

## 3 ter. Fidélité à ce que Wilfrid a validé — constat de serene, à trancher par toi avec Wilfrid
Sur Lohn/LN (et sur tout ce que la coordination a construit) :
- les COULEURS passent par les jetons de la maison (palette « Atelier » de src/styles/tokens.js C : --tinte, --linie, --flaeche, --st-*…), pas par les valeurs exactes de canvas-v32 (tokens.css / README de c32f2cf6) ;
- les TAILLES ont été ramenées à l'échelle de la maison (--fs-*, commit 7842acfcf, imposé par le banc design.schrift-einheitlich), au lieu des px des planches.
Wilfrid exige « seulement ce que j'ai validé ». Il faut donc soit aligner C (et le sombre) sur la palette du canvas, soit revenir aux px des planches en adaptant le banc, avec son accord. Rien de Lohn/LN ne part en ligne avant que ce point soit réglé.

## 3 quater. Domaines de serene arrêtés (17:20 Berlin)
À prendre par cherry-pick, un hash après l'autre, et JAMAIS la tête de claude/serene-cray-0ys45e (elle porte des commits produit) :
- **Personal 51-57**, NON vérifiés : 53ffc0fd1 34be57acb 31ec27029 0f35e2fee 9537eb16d 4f31beb8a cd41c0e26 (7 écrans). Ils créent src/styles/refonte/personal.js (REFONTE_PERSONAL_CSS) ; en cas de conflit add/add avec le fichier vide du socle, garder le leur.
- **Verwaltung 70-74**, EN COURS à l'arrêt, NON vérifié : 0da0cce40.
- QM : pas commencé. Lohn/LN : inchangés (= refonte/dom-lohn-ln @ bf52e74c8).
- **Décision de Wilfrid (réponse « 1 » à serene)** : les tailles se font en **px EXACTS des planches**, au moins pour ces 5 domaines (Lohn, LN, Personal, Verwaltung, QM). Il n'a rien dit sur le banc design.schrift-einheitlich : à lui demander avant de l'adapter.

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
