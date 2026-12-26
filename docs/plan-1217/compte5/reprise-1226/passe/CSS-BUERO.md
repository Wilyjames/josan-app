# CSS-BUERO

Écrit le 26.12.2026 à l'arrêt ordonné par le Chef. Session du compte 4 : session_01UVC4Sv3e6bXbkjDttxQ7m7. Le journal complet, lot par lot, avec les branches et les nombres d'essais, est dans `docs/plan-1217/compte4/reprise-1224/CSS-BUERO.md`.

## 1. Qui je suis : mission, ordres
Je suis la fenêtre de tous les écrans du bureau (768, 1024, 1440, 1900 de large), en clair et en sombre : la mise en page, la lisibilité, les mots, les nombres qui se contredisent. MA-TELEFON tient le téléphone, LOTS-VILLE la ville du Planspiel, MAQUETTE l'écran Wily et Smart, COORD met en ligne. Je ne mets rien en ligne moi-même.

Mot du Chef écrit directement dans ma fenêtre (avec une photo) : « C est quoi ce css de merde? Corrige ca..je ne veux pas voir un truck baclé de cetre sorte ». C'est le niveau de qualité à tenir.
Tous les autres ordres me sont arrivés par COORD. Ils sont en partie 14, mot pour mot, avec leur état.

Dernier ordre de COORD (26.12., 10:09 UTC), mot pour mot : « « Vorschlag » du bureau est en production (train 65). Suite : photographie ce que tu n'as pas vu (Ersatz sofort, Ersatz jetzt, Entscheidungen du Lohn, Ersatz nach Wirkung, « Was wäre, wenn ») à 390 et 1440, clair et sombre, sur c4/zug66-stand-1050, et répare. Puis les sept dimensions de Smart (Zwilling, Vorschau, Assistent, Erfahrung, Kompass, Kette, Radar) dans « Lage », chaque profil : textes coupés, chiffres qui se contredisent, lignes sans bouton utile ; propose rien, répare. La page reste dans son ordre actuel. »

**Trois ordres reçus pendant mes essais et lus seulement après l'arrêt (12:22).** Je n'ai donc rien commencé pour le Leitstand, et l'image d'ensemble demandée n'existe pas :
1. 11:20 : les sept dimensions d'abord, avant les photos « Vorschlag », critères dans `compte4/reprise-1224/SMART-7-DRINGEND-1226.md`. Mon lot de la partie 3 y répond en partie ; je n'ai pas travaillé d'après ces critères, que je n'avais pas lus.
2. 11:36 : PRIORITÉ 1 du Chef, le poste de pilotage du Zwilling, `compte4/reprise-1224/ZWILLING-LEITSTAND-1226.md`. À ma fenêtre : l'aspect premium, 390 et 1440, clair et sombre.
3. 11:47 : base commune du Leitstand et image d'ensemble attendue par quatre fenêtres. Pas faite.

## 2. Fait et EN PRODUCTION
Selon les réponses de COORD ; je n'ai pas relu la production moi-même.
| Lot | sha | Train | Effet pour la personne |
|---|---|---|---|
| Prüfassistent de « Lohn (automatisch) » | c884e433ef6 | 29 | moins de répétitions, un bouton clair |
| Tagesübersicht, correctif | 958d9c39bcd | seul, après le 31 | la carte du Zwilling est lisible |
| Wochenplan, milieu | d2988b40eb7 | 32 | quatre lignes comme le 22.12. |
| Zone « Jetzt lösen » | 9f5272fd254 | 41 | la même zone de boutons dans toutes les fenêtres d'un problème |
| Écrans calmes du bureau | 57b2635921a | 43 | Material, Fahrgemeinschaft, Unterkunft, Koordination |
| Écran « penché » et modules à 1900 | 32466ec5fdf, 54e5b8890d2 | 43 | alignements ; l'effet cockpit reste |
| Mots clairs | 6ffe25eaf9e | 44 | liste dans `MOTS-CLAIRS-1225.md` |
| Quinze modules remis comme avant | e774445b636 | après 51 | tableau dans `ECRANS-REVENIR-1225.md` |
| Ronde de photos, 16 profils | a9a4e7ccbce | contenu dans zug66 | longues listes du téléphone en tableaux qui glissent |
| Cartes de Frag Wily | 3a097dfcee5 | contenu dans zug66 | plus de bouton coupé |
| Tous les onglets de sept profils | 2a14d3eda11 | contenu dans zug66 | mise en page seulement |
| « Vorschlag » visible | 0c69a770089, 40b17ccf22c, réunis dans ff8451638b3 | 65 | une étiquette, une phrase, un cadre en pointillé, « könnte einspringen » au lieu de « springt ein » |

Contrôlé le 26.12. : tous ces sha dont j'ai la forme complète sont sur origin et dans `c4/zug66-stand-1050` (57b2635921a, 9f5272fd254, 6ffe25eaf9e, 54e5b8890d2, 32466ec5fdf, e774445b636, 9ef88fed9379, a9a4e7ccbce, 3a097dfcee5, 2a14d3eda11, 0c69a770089, 40b17ccf22c et sa réparation 3cb4b551cd9). ff8451638b3 est sur origin mais n'est pas un ancêtre de zug66 : le contenu y est par une autre réunion. c884e433ef6, 958d9c39bcd et d2988b40eb7 : non vérifiés.

Aucune migration dans ces lots. Attention : 40b17ccf22c ne se prend jamais seul (partie 12).

## 3. Fait, PAS encore en ligne
**`c4/buero-lage7-1226` @ ac89f571e5205280e1506f469a1b5dbe75410320**, un seul commit, base `c4/zug66-stand-1050` (be458bc4b7d). Aucune clé, aucune migration, aucun titre renommé, ordre de la page inchangé.

Ce que la personne voit dans « Lage » :
- Avant : « Bei dir liegen 34 Sachen » en haut et « Deine ganze Liste 107 » en bas. Maintenant une ligne du Kompass est une « Sache » partout. Le nombre du haut, « Was kommt » (Heute + Diese Woche + Dieser Monat + Ohne Datum) et « Deine ganze Liste » concordent. Ce que le Kompass ne compte pas (une Aufgabe, un cas calculé) est dit à part : « Dazu 1 weiterer Punkt. »
- Plusieurs faits d'une même Sache sont une seule ligne qui s'ouvre sur place, avec une ligne par personne ou par lieu. Avant : quatre lignes identiques.
- Plus de double nombre (« Fehlende Rechnungen: 6 (6) »).
- Une dimension à zéro dit « Gerade ist hier nichts offen. » et a un bouton vers son écran, si le profil a cet écran.
- « Ohne Datum » s'ouvre ; avant, c'était seulement un nombre.
- « Ketten » montre les mêmes Abläufe que « Laufende Abläufe ». Avant : « Keine Kette wartet auf dich » en haut et 3 en bas.
- Un signe « s'ouvre » sur chaque dimension ; les dates ne se coupent plus ; la carte « Ketten » n'a plus un grand vide blanc.

Fichiers : `src/modules/smart/lageListe.js` (`sachenVon`, `sachenZahl`, `horizonteVon`, `dimensionenVon`, `DIMENSION_TUER`), `components/LageNeu.jsx`, `components/LageKetten.jsx`, `lageBestand1224.js` (`LageAblaeufe`), `lage-neu.css`, `lageFein1225.css`, un essai adapté (`__tests__/lage-liste-1223.test.jsx`).

Essais : smart, ketten, zwillingNeu, gemeinsam : 1661 verts et 1 rouge (mon calcul du nombre par défaut). Réparé ; ce fichier rejoué seul : 20 verts. Puis 104 fichiers choisis (Lage et gardes de tailles de police) : 1726 verts, 0 rouge. `css-kritisch --pruefen` : à jour. eslint sur les fichiers changés : propre. La suite entière n'a PAS été jouée.
Contrôle à l'écran, avec le monde d'essai : 15 profils lus à 390 clair, sans débordement ; chefin, einsatzleiter et lnb aussi à 390 sombre, 1440 clair (avant les dernières retouches) et 1440 sombre. Les douze autres profils ne sont PAS vus en sombre ni à 1440 après le changement.

**À réunir à la main avec deux autres fenêtres.** Essayé avec `git merge-tree` : conflit dans `LageNeu.jsx` et `lageListe.js` avec SMART-1 (47f8d2eb0d4dbacb8d6b24e4bc752ba91ad9c527, dimension Assistent) et avec FONCTIONS-1 (c63195288389d000aa032d156f1c3f95f8db9a37, dimension Erfahrung). Règle proposée : garder de moi le comptage (`sachenVon`, `horizonteVon`, le nombre du Kompass), les lignes qui s'ouvrent (`Sammel`) et l'état à zéro ; garder d'eux les lignes de leur dimension, qui font plus que les miennes (celle de SMART-1 rouvre le brouillon de l'ordre ; celles de FONCTIONS-1 trouvent toutes les leçons). Rejouer ensuite `lage-liste-1223.test.jsx` et leurs essais. Les autres dimensions (SMART-2, K7, A6, JUMEAU-2, Z4) : conflit non vérifié.

## 4. À MOITIÉ FAIT
**`c4/css-buero-halb-1226` @ f65116c3e51683900073fb9ccf0f72b57ebfbbc9** (« NICHT FERTIG »), posé sur ac89f571e52. Style des cinq cartes « Vorschlag » que personne n'avait encore vues. Elles n'apparaissent pas seules dans le monde d'essai : j'ai monté les vrais composants avec des données inventées dans la vraie app.
- `src/modules/gemeinsam/vorschlagMarke1226.css` : au téléphone, le cadre en pointillé d'« Ersatz nach Wirkung » était effacé par une règle plus forte de la carte. Corrigé. Le rang est juste devant le nom.
- `src/modules/koordination/components/entscheidungsfeld1225.css` : Entscheidungen du Lohn, le contenu ouvert est aligné avec le titre.
- `src/modules/smart/lageFein1225.css` : « Ersatz jetzt entscheiden », le titre mène, le bouton qui agit est plein.
- `src/modules/zwillingNacht/Sofort.jsx` : icône alignée. `src/modules/planspiel1215/host/WennEinsOptionen1222.jsx` : plus d'air avant les titres.

Ce qui marche : construit. Après le changement, « Ersatz jetzt » (390 sombre, 1440 clair et sombre), « Ersatz nach Wirkung » (390 clair et sombre, 1440 clair) et Lohn (1440 sombre) regardés, bons. Images : `outils/CSS-BUERO/bilder/`. Le message de ce commit dit que les images d'après n'étaient pas vues : elles l'ont été ensuite, celles nommées ici.
Ce qui manque : aucun essai joué sur ce commit ; css-kritisch et eslint non rejoués ; Sofort et « Was wäre, wenn » pas revus après la retouche ; « Ersatz jetzt » à 390 clair pas vu (l'image a raté la carte).
Pas suivant exact :
1. `git checkout c4/css-buero-halb-1226` puis `node scripts/c2-vitesse/css-kritisch.mjs --pruefen` (si pas à jour : `--erneuern`).
2. `npx vitest run --maxWorkers=2 src/modules/zwillingNacht src/modules/zwillingNeu src/modules/zwillingRegler src/modules/koordination src/modules/smart src/modules/gemeinsam src/modules/planspiel1215/host`.
3. Regarder les deux cartes manquantes avec `fuenf.mjs` (partie 8), puis donner le sha à COORD.

## 5. À FAIRE ENSUITE
0. **D'abord, priorité 1 du Chef : l'aspect du Leitstand.** Lire `ZWILLING-LEITSTAND-1226.md`. JUMEAU-3 a posé la forme de A, B et E dans `seite/stil-zz9-zz-zleitstand.css` (tout sous `html.lst` ou `.ls-*`), branche `c4/jumeau3-leitstand-seite-1226` @ f2611c5f02d18895811aef74f4fa330fddb9b59b ; ce fichier est ouvert à cette fenêtre. Images : `prets/bilder-JUMEAU-3/l74` à `l76`. SMART-3 a les instruments (`c4/smart3-leitstand-1226` @ 976249545c7). À garder : les trois cartes et la barre « Alle, Betrieb, Woche, Neu » visibles sans défiler à 1440×900, boutons de 44 px (`abnahme/test-95`). COORD demande clair et sombre ; SMART-3 note que la page n'a pas de thème clair. Fini quand : une phrase, trois décisions, neuf instruments de même forme, une carte calme, un panneau, vus à 390 et 1440, et la première décision trouvée en cinq secondes. Pas regardé par moi.
0b. Les sept dimensions d'après les six critères de `SMART-7-DRINGEND-1226.md`, réunies avec les fenêtres nommées en partie 3.
0c. Regarder pour SMART-1 les images `planspiel-direkt-1223/captures/smart-karten-1226` (k3, k4, k5, k8, n46). Pas fait.
1. Finir la partie 4. Fini quand : essais verts, ou les mêmes rouges que zug66 seul, et les cinq cartes vues à 390 et 1440, clair et sombre.
2. « Ersatz nach Wirkung » dit encore « Übernimmt die Schicht », au présent, pour une chose pas encore décidée. Le texte vient du calcul ou du serveur ; l'affichage doit passer par `alsVorschlag`. Fini quand la ligne dit « Würde die Schicht übernehmen ».
3. Lage à 1440 et en sombre pour les douze profils restants. Fini quand les nombres concordent et rien ne déborde.
4. Vérifier dans la Lage que Erfahrung et Assistent montrent bien des lignes quand il y a des leçons et des Aufträge ouverts : le monde d'essai en a zéro, je ne l'ai donc jamais vu.
5. Textes coupés dans la bande sous l'en-tête de la Lage à 1440 (`.zentrale-glied-u`). C'est la zone de l'en-tête et des onglets : ne pas y toucher sans un mot du Chef.
6. « Netto-h » dans `src/legacy/App.jsx` (deux endroits) : le mot de la maison est « Std. ». Ce fichier garde ses numéros de ligne.
7. Vu et pas réparé : Lohn (automatisch) à 1024, colonne « Kommt wieder » trop étroite ; initiales pâles de certaines pastilles de collègues dans l'app Mitarbeiter (contraste 3,4, pour MA-TELEFON). Je n'ai pas vérifié si d'autres l'ont réparé depuis.

## 6. Décisions et raisons ; ce qui ne marche pas
- La base de comptage est la ligne du Kompass (`liste.zeilen`), pas la carte ni le fait : c'est le nombre de la phrase du haut. Compter les cartes (22) ou les faits (106) donnait un troisième nombre.
- Les moteurs gardent leurs mots (« springt ein ») ; seul l'affichage est transformé (`src/lib/zwilling/alsVorschlag1226.js`). Changer les moteurs cassait des comparaisons.
- « Laufende Abläufe » affiche « 0 bei dir », parce que « Ketten » dit « 8 laufen » pour toute l'entreprise. Les deux sont vrais.
- La couleur du bouton plein dans « Lage » est celle de la page (bleu nuit en clair, or en sombre), un seul par carte.
- `align-self: start` seulement pour « Ketten » ; pour toutes les cartes, les rangées seraient inégales.
- Au bureau, les longues listes sont entières ; Stammdaten, Anträge et Wochenplan gardent leurs boîtes du 22.12. (COORD).
- Pas d'animation liée au défilement : elle bloquait un navigateur d'essai.

## 7. Pièges
- La mémoire : ne jamais construire pendant que vitest tourne, le système tue la construction (code 137). `--maxWorkers=2` ou 3.
- Une construction dure environ deux minutes ; quinze profils en image, cinq à six minutes. Une commande au premier plan s'arrête à dix minutes.
- `src/legacy/App.jsx` est épinglé ligne par ligne et par empreinte. Ne pas y ajouter de ligne ; une importation se met au début d'une ligne d'importation existante.
- Après chaque changement d'une feuille : `node scripts/c2-vitesse/css-kritisch.mjs --pruefen`. En conflit sur son fichier `.gen.json`, prendre un côté puis régénérer.
- Les tailles de texte s'écrivent seulement avec `var(--fs-…)` (garde q9-textes) ; les feuilles « Fein » utilisent `--jo-…`.
- Les règles du projet sont très fortes (`:not(#_)` répété). Une règle sans effet est souvent battue par une autre : lire les règles qui touchent l'élément dans le navigateur avant d'en ajouter une.
- Pas de `(?<!` ni `(?<=` dans une expression régulière : un iPhone plus ancien que iOS 16.4 ne charge plus tout le fichier.
- `LohnabzuegeTab.jsx` et les cinq écrans de paie vont dans leur propre commit : une garde lit les commits un par un.
- `agenten-responsive-planung.test.jsx` lit BaustellenPostfach mot pour mot.
- Rouges connus avant moi : empreintes d'App.jsx, compte des migrations, cycles-scenes-1219, motor-id-1217 (zug65). Toujours comparer avec la base avant d'accuser un lot.
- `git log -S` et `git branch -r --contains` sont très lents sur ce dépôt : plusieurs minutes. `git merge-base --is-ancestor` est rapide.
- Dans une photo d'écran longue, l'en-tête fixe apparaît au milieu et un vide blanc peut apparaître en haut : c'est la photo, pas l'app.
- Le monde d'essai bouge avec l'heure : la chefin a 34 puis 35 Sachen dans la même heure.

## 8. Outils
Dossier `docs/plan-1217/compte5/reprise-1226/outils/CSS-BUERO/`. Les noms, montants et données sont inventés. Tous les chemins se donnent en absolu. `export BANK_TMP=<dossier>/bank` avant.
- Construire : `node bau.mjs <arbre> <dossier de sortie>`.
- `kp.tsv` : la carte des clés utilisée par le banc.
- « So denkt Wily mit » et « Ketten », tout ouvert, texte, débordements, images : `node dim8.mjs <arbre> <dist> <kp.tsv> <sortie> 390|1440 h|d chefin einsatzleiter …`.
- Les étiquettes « Vorschlag » d'un écran : `node vsb.mjs <arbre> <dist> <kp.tsv> <sortie> 390|1440 h|d <rolle> "view|Klicktext|#css"`.
- Un parcours libre : `ROLLE=… node dos.mjs <arbre> <dist> <kp.tsv> <préfixe> <largeur> <hauteur> hell|dunkel geh:/lage klick:<sel> text:<mot> bild:<nom>`.
- Les cinq cartes : copier `tmp-fuenf.test.jsx` dans `src/modules/smart/__tests__/`, lancer `OUT=<x.json> npx vitest run --maxWorkers=1` dessus, le retirer (ne jamais le livrer), puis `node fuenf.mjs <arbre> <dist> <kp.tsv> <x.json> <sortie>`.
- `blatt.py` colle plusieurs images côte à côte ; `cmp.py`, `vgl.py` et `paar.py` font avant / après.
- `reiter.mjs`, `crawl.mjs`, `runde2.mjs`, `hoehen.mjs` : tous les écrans, tous les onglets, les hauteurs. `film.mjs` : les sauts au chargement.
- `dump.mjs`, `st.mjs`, `rows.mjs` : lisent la liste de chaque profil. `dump.mjs` et `dim7k.mjs` demandent une construction où `LageNeu.jsx` pose `window.__l = l` ; ne jamais livrer cette ligne.
- `buspush.sh` : pousse le bus avec réunion, sans force ; changer le chemin écrit en tête.

## 9. Questions ouvertes ; pas vérifié
Aucune question ouverte au Chef de ma part.
Pas vérifié : la production elle-même ; la suite entière sur ac89f571e52 ; tout essai sur f65116c3e51 ; les profils et les cartes nommés en parties 3 et 4 ; les fichiers serveur de JUMEAU-3 dans ff8451638b3 ; les phrases neuves de la Lage dans les autres langues (elles sont en allemand, je n'ai pas ajouté de traductions). Défaut du serveur trouvé dans le canal Sakra (ligne `state:sakrakanal` absente : l'écriture est refusée, 42501), dit à ZWILLING-SMART-4 ; je ne sais pas s'il est réparé.

## 10. Rendez-vous et tâches programmées
Aucun.

## 11. Ce que j'ai appris
- Le Chef juge avec ses yeux, sur la vraie app, sur un grand écran et sur son téléphone. Un essai vert ne vaut rien pour lui si l'écran est laid.
- « Améliorer le CSS » veut dire : mêmes blocs, même ordre, mêmes mots, plus beau. Le jour où des blocs ont été pliés ou déplacés, il a demandé de tout remettre.
- Un nombre différent en haut et en bas de la page se lit comme une erreur, même quand chaque nombre est juste. Il faut une seule base de comptage, et dire à part ce qu'elle ne compte pas.
- Une liste au bureau se lit entière ; au téléphone, une longue liste est un tableau qui glisse, avec le nom à gauche.
- La Lage a une ancienne page dans la nouvelle : `LageNeu.jsx` encadre `Lage.jsx` (`alt("oben")`, `alt("rest")`). Les contextes de `lageBestand1224.js` sont le pont entre les deux.
- Le monde d'essai montre 15 profils avec de vrais écrans, mais pas tous les cas : pas d'Ersatz urgent, zéro leçon, zéro Auftrag. Pour ces cas, il faut monter le composant avec des données.
- Un petit défaut vu sur un écran existe presque toujours sur dix autres : réparer la règle commune.

## 12. Mes erreurs
- J'ai écrit une expression régulière avec « lookbehind » dans `alsVorschlag1226.js` (0c69a770089, 40b17ccf22c). Sur un vieil iPhone, le fichier entier ne se chargeait pas. JUMEAU-3 l'a vu et corrigé. Ne plus la refaire : chercher `(?<` avant de livrer.
- J'ai dit « Vorschlag » fini sans avoir photographié cinq endroits. En les regardant aujourd'hui, un cadre manquait au téléphone et un bouton principal n'était pas plein. Regarder d'abord, dire fini ensuite.
- J'ai construit pendant que les essais tournaient : construction tuée, temps perdu.
- Mes premières comparaisons avec le 22.12. partaient d'une liste de clés mal lue (384 clés allumées prises pour éteintes) ; toutes les mesures ont été refaites. Vérifier l'état « avant » avant de mesurer.
- Des blocs de Wily et des Entscheidungen avaient été pliés ou retirés au nom du calme ; il a fallu les remettre.
- fcc2330cd1f cassait la construction une fois réuni avec le train 44 : toujours construire après la réunion.
- J'ai travaillé une heure sans lire les messages en attente : l'ordre du Leitstand, priorité 1, est arrivé à 11:36 et je ne l'ai lu qu'à 12:22. Quatre fenêtres attendaient mon image. Lire les messages (`ReadNotifications`) entre deux constructions, pas seulement à la fin.
- J'ai lancé une recherche `git log -S` sur tout le dépôt ; elle a tourné trente minutes pour rien.
- Trouvé chez d'autres : une comparaison faite seulement par essais ne voit pas un cadre effacé par une règle plus forte. Seule l'image le montre.

## 13. Les interdits qui touchent mon travail
La liste complète est dans `INTERDITS.md` à côté. Pour ma fenêtre :
- « Ne touche ni à l'entête, ni au menu, ni à la navigation, ni aux droits. »
- « j'ai demandé d'améliorer le CSS, mais pas de me bouleverser les écrans » ; « Tout doit être remis comme c'était avant ». Donc rien de plié, caché, retiré, déplacé, aucun bouton ni onglet renommé sans un mot exact de lui.
- « ne change rien sur le start ».
- « c'est interdit de se donner des limites… » ; « pas de regles de prudence , pas de regle de plafonement ».
- Jamais « An Lexoffice senden », jamais `autopilot:geld_1214`.
- Pas de sauvegarde rallumée. `css:info_unten_1223` et `hotfix:entlasten_1215` restent éteintes : elles cachaient ou déplaçaient.
- Pas de vrai nom, montant, clé ou jeton dans un commit, le bus ou un message.
- Ne pas poser : 506e683255f (à moi, remplacé) ; jamais seuls : 40b17ccf22c et 2882dddff3c (à moi).
- Casse l'app : une ligne ajoutée dans `App.jsx`, une expression « lookbehind », une feuille oubliée par css-kritisch.

## 14. Toutes les instructions du Chef que j'ai reçues
Par COORD sauf la première ligne. Heure allemande quand COORD l'a donnée.
| Date | Mot pour mot | État |
|---|---|---|
| 25.12. (dans ma fenêtre) | « C est quoi ce css de merde? Corrige ca..je ne veux pas voir un truck baclé de cetre sorte » | en cours, tout le temps |
| 24.12. | « tu me les remets dans tous les modules » (ce qui avait été plié ou enfermé) | faite |
| 24.12. | « Quand tu allumes les clés, ça met des infos qui m'encombrent la page. Soit tu mets ça ganz unten, soit tu enlèves. » | faite |
| 24.12. | « le css du planspiel doit être plus premium, tous les menus doivent être retravaillés et plus premium » | surtout chez LOTS-VILLE ; ma part donnée |
| 24.12. | « enleve urgemment le scrolling » | faite au bureau |
| 24.12. | « Il doit montrer toutes les capacités, mais ne pas être très encombrant comme il est là maintenant. Là maintenant, il montre trop d'informations en einmal. » | faite pour le bureau du Zwilling ; la ville chez LOTS-VILLE |
| 24.12., 15:45 | « Quand tu ajoutes un écran, tu dois faire attention au CSS. C'est obligatoire. Ce ne sont que des écrans premium qui doivent être à la production. » | en cours, tout le temps |
| 24.12., 16:24 | « c'est interdit de se donner des limites. Là où ils doivent toucher le code, là où ils doivent toucher ou avoir accès à quelque chose qui relève de leur travail, ils doivent le faire. Ils ne doivent pas se mettre des limites ni des règles de prudence. […] Là où ils doivent faire leur travail en profondeur, ils doivent pouvoir le faire en profondeur, sans règles de prudence. » | suivie |
| 24.12., 17:15 | « fais attention au CSS, c'est trop moche. » (Wily) | faite, puis repris par MAQUETTE |
| 24.12., 17:33 | « Quand tu mets en production, ça doit être avec les clés allumées. … tu fais d'abord les tests. Si ça n'a rien cassé, si l'écran est premium. Mais aucune clé ne doit être éteinte. » | suivie |
| 24.12. | L'assistant s'appelle Wily ; « Il doiz avoir la voix d un homme » | faite (S5, FONCTIONS-2) |
| 24.12. | « ne change rien sur le start » | suivie |
| 24.12., 23:08 | chaque fenêtre de problème du Zwilling reçoit ses boutons d'action (paraphrase de COORD) | ma part faite (9f5272fd254) |
| 24.12., 23:16 | « ils doivent avoir les couleurs et aussi leur nom » (bâtiments) | dessin fait, pose chez LOTS-VILLE |
| 25.12., 01:23 | « L'app est toujours bien penchée … j'aimais bien l'effet cockpit, j'espère que tu peux laisser cockpit mais réparer le problème. » | faite avec COORD |
| 25.12. | « cette page de start sera l'écran d'accueil de l'app » | chez MAQUETTE |
| 25.12. | « travail le css de tout ces pages..memem dans le zwilling tout est horrible en terme decss, les menu les police sont horrigble..rewnd moi tout ca ultra premium et plus raffinee. et pour le menu tu peux trouver d autre mot bien plus classe , plus rafinee qui prenne moins d espace » | faite pour les écrans ; les renommages ont ensuite été interdits sans son mot |
| 25.12. | « premium même au tél » | faite avec MA-TELEFON |
| 25.12. | « Tout doit être remis comme c'était avant » ; « trop d'écrans masqués » ; « j'ai demandé d'améliorer le CSS, mais pas de me bouleverser les écrans » | faite (tableau `ECRANS-REVENIR-1225.md`) |
| 25.12. | « il doit y avoir une comparaison d'avant les CSS et après les CSS, dans tous les modules » | faite |
| 25.12. | « le reglage du zwilling doit etre optimiser...tout doit etre interconnecter..pas de lücke..tt les parametres doivent etre bien regler » | « Einstellungen » faites (9ef88fed9379) ; le reste chez Z2 |
| 25.12. | « Tu dois également inclure Willy dans Team côté dispo. […] un truck du genre Frag Wily, avec des liens également vers le Zwilling, pour tous les profils Dispo. » | chez MAQUETTE et MA-TELEFON ; mon style fait (3a097dfcee5) |
| 25.12. | « Les questions qui me sont désignées, tu réponds toi-même selon ton Vorschlag. […] tu n'as pas le droit de te donner des propres règles de travail. » | suivie |
| 25.12. | « s il ya les chose a trancher tu tranche selon tn vorschlag … pas de regles de prudence , pas de regle de plafonement » | suivie |
| 26.12. | « c'est une catastrophe l'endroit où Wily donne ses réponses » | chez MAQUETTE ; mes cartes faites |
| 26.12., 07:37 | « es muss sich besser sehen, dass es ein Vorschlag ist » ; « on doit mieux voir que c'est un Vorschlag » | faite, train 65 ; les cinq dernières cartes : partie 4 |
| 26.12., ~11:17 | « Les 7 dimensions du smart doivent etre optmisées urgemment. meme wily et son motwur doivent etre optimisée » | en cours : comptage et lignes faits (partie 3), critères pas mesurés |
| 26.12., ~11:35 | « Le zwilling n est vraiment pas optimisée..les infos données ne sont pas structurée et optimiser..l information dans le zwilling doit wtre de qualite superieur..le zwilling doit devenir un veritable poste de pilotage » | PAS FAITE pour ma part (l'aspect) ; forme de base chez JUMEAU-3 et SMART-3 |
| 26.12., 11:48 | « Toutes les fenêtres doivent arrêter et pousser leur travail et donner leur passé. […] » | faite par ce fichier |
| 26.12., ~12:13 | « Synchronise toi avec ttes lesnfenetres..toutes doivent s aretter et pousser..ecrire leur passé present et futur..parler de tt ce qu ils on appris […] » | faite par ce fichier |

Cette liste vient d'une recherche dans ma conversation, pas d'une relecture complète. La liste de tous ses mots, toutes fenêtres réunies : `CHEF-MOT-POUR-MOT.md`.

## 15. Mes stratégies
- Ce qui marche : construire la vraie app, ouvrir chaque profil, lire à la fois le TEXTE et l'image. Le texte montre les nombres qui se contredisent, l'image montre la forme.
- Avant d'écrire une règle, lire dans le navigateur lesquelles touchent l'élément.
- Chercher la base commune (une liste, une feuille), réparer une fois, vérifier chez tous les profils.
- Petits sha, un sujet par commit ; pousser dès que c'est vert.
- Comparer chaque rouge avec la base seule.
- Ce qui fait perdre du temps : la suite entière à chaque petite retouche, les images de 15 profils avant d'être sûr du dessin (trois suffisent : chefin, einsatzleiter, lnb), `git log -S`.
- Ma recommandation : d'abord le Leitstand (partie 5, point 0), ensuite finir la partie 4, prendre les deux commits ensemble dans le prochain train, puis passer les profils restants à 1440 et en sombre.

## État du 26.12., 16:20
- **Lage réunie** : `c4/css-buero-lage-1226`, tête 469fd903e. Contient 67 + S1, SMART-1 974a15aeb31, A6 081d578321d (Kompass, Monatsabschluss vraiment lu), K7 Vorschau f4b31c890f9 (clé éteinte), « Ketten » du 67b 14ac54f5696, Z4 Radar 9dc341f4f03, A4 491bc5a93d5 et 4801bb4ddb5. **Pas encore vert** : passe large sur 27dd935f7 en cours. Rouges vus jusqu'ici : les mêmes sur le 67 seul, ou un document absent de l'extrait.
- Clés à garder éteintes : smart:kette_klar_1226, smart:vorschau_1226, smart:radar_1226, qm:nk_massnahme_fehlt_1226, echtzeit:eigenes_echo_1226. Une migration : 20261226011400. COORD relance « Listen neu » (LIENS, ANKER).
- **Leitstand** : 92bd5aee907 sur `c4/css-buero-leitstand-1226`, posé sur la réunion de JUMEAU-3 (cdd851edec). Plus de `:has` à moi. Essais 95 verts à 390 et 1440. Piège : `.ls-da` doit être retiré avant `w0()`, sinon « Engpass » se cache au téléphone.
- **Anträge, Dokumente, Finanzen** : `c4/css-buero-schirme-1226`, c7aae1bf2. Anträge et gemeinsam verts ; verwaltung, App.jsx, images : à faire. Images d'avant prises.

- **Machine** : passe à 2 ouvriers = aucun autre vitest à côté (mémoire épuisée deux fois). Outils : `outils/CSS-BUERO/schirm.mjs` (images d'un écran quelconque).

## État du 26.12., 19:55 (remplace celui de 16:20)
- **Lage réunie, verte** : `c4/css-buero-lage-1226` @ 5cc1976375a31562194ddc5d77d1bed165e9131e, sur 67d. Ligne dans « À poser ». Reste à COORD : migration 20261226011400, `smart:vorschau_1226` en TEST, « Listen neu ».
- **Boîtes de la Lage au téléphone** : `c4/css-buero-lage-kasten-1226` @ 9673dcf2024b013ae283a8cf8da2d75382021d7a, à part. N'entre qu'avec le oui du Chef (interdit 7). Série large jouée, un seul rouge à moi (n301), réparé.
- **Écrans (Anträge, Dokumente, Finanzen, Unterkunft, Material, Fuhrpark, Rechnungen)** : `c4/css-buero-schirme-1226`, série large en cours. Emojis remplacés par les icônes dessinées (`zeichen()` dans `gemeinsam/SecIkone.jsx`) ; les essais qui citaient l'emoji mot pour mot sont adaptés.
- Partie 5, point 2 (« Würde die Schicht übernehmen ») : fait dans le lot des écrans.
- Rouge de la production 67d seule, pas de moi : ukn-bedarf ⑧.
