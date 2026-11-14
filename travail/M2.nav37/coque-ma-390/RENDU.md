# nav37 — coque MA à 390 px (barre du bas), candidat 41 @184b104b03, clair/sombre (local, piège v2, tentatives sortantes : 0)
Mesuré : 4 écrans MA (Heute, Plan, Team, Tank) × clair/sombre, 390×844. mesures.json.
- Barre : `nav.mx-tabbar[data-anker="ma-tabbar"]`, position fixed, y=784, 390×60, collée en bas (bas = 844).
- **6 onglets, pas 7** : Heute · Plan · Stunden · Team (pastille 1) · Tank · Material. Il n'y a PAS d'onglet « Profil » dans cette barre (le Profil s'ouvre par le menu ≡ puis l'avatar) → « Profil entier » sans objet ici.
- Largeur égale : OUI, chaque onglet 63 px (une seule valeur). Hauteur ≥ 48 px : OUI, 49 px (min).
- Identique sur les 4 écrans et en clair comme en sombre.
- « Aucun saut quand l'App prend la suite » : NON MESURÉ (il faut comparer la coque d'avant-chargement et l'App ; l'interrupteur perf:ma_heute_wartet est AUS dans ma graine, pas de coque d'attente à comparer). À faire avec l'interrupteur EIN si tu veux ce point.
Défauts vus : 0 sur ce qui est mesuré.

## 13:06Z — avec perf:ma_heute_wartet EIN (local, ma graine, jamais staging/prod ; 0 sortie)
Code : m4/t41-perf-1114 @850f0d4ca0 (contient maStartPlan.js/maStartVorladen.js derrière l'interrupteur ; absent des candidats 40 et 41) + la ligne H4 de travail/M4/lignes/T41/H4.txt posée EN LOCAL dans backendFlag.js (le lecteur d'interrupteur ; sans elle l'interrupteur ne peut pas s'allumer) — copie de travail, retirée ensuite, rien commité.
Méthode : MA 390×844 sur Heute, clé read_from[perf:ma_heute_wartet] absente (AUS) puis "an" (EIN), clair et sombre ; rechargement de la page avec sondes dès le premier script : toutes les 100 ms position de `nav.mx-tabbar`, présence de `.boot`, nombre de chunks JS chargés, + PerformanceObserver layout-shift pendant 12 s (mesures-perf-wartet.json).
- Coque d'attente (`.boot`) : disparaît à ~30-40 ms, barre du bas présente dès ~0,9 s.
- **Aucun saut de la barre** : `nav.mx-tabbar` = (y 784, h 60, w 390) à CHAQUE sonde, AUS comme EIN, clair comme sombre.
- Layout shift : 1 seul, 0,009 (≈1 s, nœuds `.mx-sc.st-x`, `.mx-pd`), IDENTIQUE en AUS et en EIN (0,009 / 0,009 / 0,009) ; très en dessous du seuil de 0,1.
- Chunks : 16 chargés dans les 0,6 premières secondes puis 25 à ~8,6 s — séquence IDENTIQUE en AUS et en EIN.
**Limite importante** : je ne vois AUCUNE différence entre AUS et EIN (ni barre, ni CLS, ni cadence des chunks). Je ne peux donc PAS affirmer que le chemin `wennMaSteht` s'est exécuté : `maStartVorladen.js:51` ne l'emprunte que si `aufPlan` est vrai (démarrage sur l'onglet Plan) alors que ma mesure démarre sur Heute ; ou le lecteur n'a pas lu la clé. À vérifier avec PERF (démarrage sur Plan). Un premier passage AUS clair a eu un `.boot` de 11 s (premier chargement à froid du conteneur) : écarté.
Défauts vus : 0 sur ce qui est mesuré (aucun saut), effet de l'interrupteur NON démontré.

## 13:10Z — comparaison avec la PROD (commit 86cba9abef, construit ici, local, 0 sortie) — ordre M4/CTRL 13:05Z
Même mesure que le candidat 41, MA 390×844, Heute / Plan / Team / Tank, clair et sombre :
- PROD 86cba9abef : `nav.mx-tabbar` = fixed, y784, 390×60 ; **6 onglets** (Heute, Plan, Stunden, Team (pastille), Tank, Material) ; largeur 63 px chacun ; hauteur min 49 px.
- CANDIDAT 41 : exactement les mêmes valeurs (6 onglets, 63 px, 49 px, mêmes libellés).
- **Profil sur la PROD** : par ≡ (`ma-kopf-menu`) puis l'avatar (`ma-kopf-gesten › ma-avatar`) → écran « Profil » (PROFILFOTO…) atteint, comme au candidat. Pas d'onglet « Profil » dans la barre sur la prod non plus.
**Conclusion : la prod a aussi 6 onglets et le Profil par ≡ › avatar → l'énoncé (7 onglets, « Profil » entier) est périmé ; la coque n'a pas changé entre la prod et le candidat 41 ; aucun commit à nommer.**

## 13:15Z — perf:ma_heute_wartet AUS/EIN avec DÉPART SUR PLAN (ordre CTRL 13:06Z) — local, ma graine, 0 sortie
Code : m4/t41-perf-1114 @850f0d4ca0 + ligne H4 posée EN LOCAL (non commitée, retirée). Départ à froid : page rouverte à la racine, session gardée, MA 390×844, sondes dès le 1er script (mesures-perf-wartet-plan.json).
- Départ sur Plan ACQUIS : `history.replaceState(…, "/ma/plan")` à ~120 ms dans les 4 passages (AUS/EIN × clair/sombre) → `maStartPlan` est vrai.
- Barre du bas : `nav.mx-tabbar` y784/h60/w390 à chaque sonde, AUS et EIN, clair et sombre : AUCUN SAUT. Layout-shift : 1 seul, 0,009 (~1 s), identique partout.
- Effet de l'interrupteur, par ressource (performance.getEntriesByType) : mêmes 42 ressources dans les deux modes. Seule différence mesurable : le chunk `maKatalog-*.js` (la tête de catalogue lancée par `los`) part à **113 ms en AUS, 189 ms en EIN (+76 ms)** ; les autres chunks (MaSchlank, App, faulVorladen…) partent aux mêmes instants (±15 ms) ; les chunks « Heute » (geteilt-ma, LageMitarbeiter) arrivent à ~8,5 s dans les deux modes (autre mécanisme).
- Pourquoi si peu : `wennMaSteht` attend `maSteht(doc)` = présence de `[data-anker="ma-tabbar"]`. Or la coque MaSchlank (chunk chargé à ~87 ms) porte déjà ce data-anker (src/ma/MaSchlank.jsx:65) → la condition est vraie presque tout de suite, l'attente ne dure que le temps d'un setTimeout(0) / d'une mutation. (Hypothèse de lecture du code, cohérente avec le +76 ms ; non prouvée par un test dédié.)
Défauts vus : 0. Conclusion : sans saut ; l'interrupteur est sûr pour la barre, mais son gain est ~0 dans ce départ ; à PERF de dire si « maSteht » devait attendre l'App et pas la coque.

Correction 13:15Z (règle E74) : les titres de § « 13:10Z / 13:20Z / 13:40Z » étaient des heures estimées, pas des `date -u`. Heures réelles relevées sur les commits (UTC) : 13:06Z (EIN), 13:10Z (prod), 13:15Z (départ sur Plan) ; idem P09 12:48Z, retrait des PNG 12:38Z, fiche 12:11Z.
