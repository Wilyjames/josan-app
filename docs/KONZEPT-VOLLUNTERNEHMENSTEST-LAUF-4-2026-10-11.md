# Vollunternehmenstest, quatrième lauf : trois semaines de la vie de l'entreprise, chaque fonction rejouée deux fois, au banc et à l'écran, dans ses liens avec les autres

Écrit le 11.10.2026 sur l'ordre de le propriétaire, en quatre messages du même après-midi et du soir : « non on doit restructurer ce test et l optimiser..je ne suis pas satisfait », puis « est ce que toutes les fonctions , modules , le seitenabdeckung , le gatesweep eest totalement simulé du debuta la fn? on doit faire ce test de telle en sorte que tout cela soit resimuler au banc et a l ecran du debut a la fin », puis « le test doit retester le gate wsweep et le seitenabdeckung mm a l ecran », puis « les scenarios doivent insister sur la transversalite  des fonctions  et le test doit simuler la vie de l entreprise sur l app pendant 2 ou 3 seaines » (clauses 539 à 542).

Ce document est un concept. Il ne déclare rien de livré. Il remplace la méthode du LAUF 3 (`KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-3-2026-10-08.md`, clauses 479 à 482) et garde ce qui y reste vrai : la demande du 08.10 (tout tester, la transversalité, les interactions, la justesse des chiffres, de la façon la plus optimisée), le monde VT2609 déjà semé sur le staging, aucune donnée nouvelle hors des compléments de mise à jour (clause 480), le départ de la fenêtre au jeudi 26.11.2026, l'oracle dérivé, les quatorze chaînes T1 à T14 et la règle « même nombre partout » (§6 et §7 du LAUF 3, qui restent la référence de ces deux sujets). Ce qui change, c'est la durée, trois semaines au lieu de deux (§12, décision 1), la place de la transversalité, qui devient la colonne vertébrale des scénarios (§3 bis), et la façon de jouer. Le LAUF 3 prouvait chaque chose une seule fois, « à l'étage qui lui convient » (son §10, point 2). Le LAUF 4 prouve chaque chose deux fois, au banc et à l'écran, dans l'ordre de la vie de l'entreprise.

## 0. Le résumé en treize lignes

1. Le test simule trois semaines de la vie de l'entreprise sur l'app, du jeudi 26.11 au mercredi 16.12.2026 : le mois change au jour 6, novembre se clôt au jour 8, les sept chantiers finissent au jour 14 et un nouvel Auftrag naît dans la troisième semaine. L'oracle est re-dérivé sur les 21 jours, jamais recopié.
2. La transversalité est la colonne vertébrale des scénarios. Chaque geste appartient à une chaîne ; aucune fonction ne se joue sans que ce qui la nourrit soit joué avant, ni sans que son effet soit relu ensuite dans un autre module, par un autre profil. Chaque lien entre deux modules (un fait écrit ici, lu là) est mesuré dans une matrice, au banc et à l'écran.
3. Les seize profils jouent chacun le travail entier de leur métier : chaque menu, chaque module, chaque tâche du jour, de la semaine et du mois (§3 ter, clause 545).
4. Tout ce que l'app contient est joué deux fois, au banc puis à l'écran, du jour 1 au jour 21 : les 765 fonctions de la Seitenabdeckung, les 661 portes du Gate Sweep et les 5 522 contrôles de leurs portes d'écriture, les 30 modules qui portent ces portes, les vues, les écrans P5, les onglets du Mitarbeiter, les composants, et les clauses qui décrivent un comportement de l'app.
5. Un geste s'écrit une seule fois, en données et non plus en prose : qui joue, quel jour, à quelle heure, par quelle porte, avec quelles valeurs, ce qu'on doit relire ensuite et où. Les 1 164 gestes en prose du Drehbuch du LAUF 3 sont convertis.
6. Deux joueurs lisent le même geste. Le banc le joue par le code de l'app sur le monde en mémoire, horloge pilotée, sans réseau. L'écran le joue par le profil du rôle, dans Chrome, contre la base du staging.
7. Un comparateur met côte à côte l'oracle, le banc et l'écran, geste par geste. L'endroit où ils divergent désigne la couche fautive : la logique, l'affichage, le serveur, l'outil ou le monde.
8. Le banc passe d'abord, les 21 jours entiers, à 100 %. Aucun geste ne se joue à l'écran avant. Une erreur de scénario ou de recette se trouve en minutes au banc, au lieu d'heures à l'écran.
9. Le Gate Sweep cesse d'être une lecture du code : chaque contrôle devient un essai réel. Le mauvais rôle essaie, le droit est retiré pendant la session, le mois clos refuse, le double clic n'écrit qu'une fois, le Rückweg remet l'état. Les « sans objet » sont joués aussi, parce que chacun affirme un comportement. Rien de tout cela ne reste au banc seulement : le Gate Sweep et la Seitenabdeckung sont rejoués entiers à l'écran (clause 541).
10. À l'écran, un geste interdit se tente deux fois : par l'interface (l'action absente, ou refusée avec son motif) et par la base avec la session du profil (la base doit refuser). C'est là que se cachent les fuites du genre de la paie ouverte au Statistiker (fermée le 09.10 par la migration 20261009150000).
11. L'écran joue sur une copie figée du paquet en ligne, servie sur la machine sous une adresse qui contient « staging » et branchée sur la base du staging : les déploiements des autres fenêtres n'arrêtent plus la journée.
12. Chaque jour se ferme par un instantané du monde, pris en lecture seule, au banc et à l'écran : un jour se rejoue sans rejouer ceux d'avant.
13. Le test est fini quand chaque élément et chaque lien portent deux preuves vertes, quand l'oracle ferme au banc et à l'écran, et quand le comparateur n'a plus un seul écart ouvert. Les décisions sont prises au §12, selon ma recommandation (clause 482).

## 1. Pourquoi le LAUF 3 est arrêté, et ce qu'on en garde

Mesuré le 11.10.2026, sur `origin/v2-socle` à `5c204005a` et dans le worktree du lauf (`Temp/josan-l3-lauf2`) :

| Fait | Mesure |
|---|---|
| Préparation | Du 08.10 au 09.10 : concept, sept branches de phase 0, deux rattrapages, audit des recettes en dix lots, inventaire de 1 415 éléments |
| Ce qui a été joué | Jour 1 (26.11) : 22 pas sur 160, 18 PASS, 4 FAIL. Arrêt le 09.10 vers 1 h 15. Aucun processus du lauf depuis |
| D'où venaient les constats du jour 1 | Six constats sur six venaient du test lui-même (`BEFUNDE.jsonl` depuis le 08.10 : quatre de classe « instrument », un constat suspendu puis levé, un BLOCKED_JOUR). Aucun défaut de l'app trouvé en jouant |
| La cause du blocage de la voie 2 | L'horloge du test sautait de 06:00 à 13:00 sans un geste ; le garde de session de l'app (25 minutes sans geste) voyait sept heures d'inactivité et déconnectait. Correctif d'outil sur `l3-diag-401` (887d2527e, 6c1015aff), banc rouge avant et vert après, jamais rejoué sur la journée, pas posé sur le socle |
| Les défauts de l'app trouvés | Par la lecture du code pendant les audits (lots 523 et 524 ; A-Nummern de l'import Dispo ; `sollSetzen` de ProjekteBereich), pas en jouant |
| Le sol a bougé | Lot 532 du 10.10 : planning, cloche, fiches et Stundenlöhne passés aux tables dans les deux mondes |
| Point de comparaison | En septembre, le LAUF 2 avait joué 1 008 pas en une journée de jeu |

Ce que mesuraient les deux registres que le propriétaire nomme :

1. **La Seitenabdeckung** (`src/diagnose/seiten-abdeckung.json`, 08.10) : 765 fonctions, dont 469 tirées de l'Abbildung sur ses 191 pages et 296 d'une seconde source ; 697 PASS, 15 FAIL, 11 sautées, 42 « braucht Staging ». Ses tours (bloc BE) ont été joués sur le staging, mais chaque fonction pour elle-même, jamais enchaînée dans la vie de l'entreprise. Les suites d'une fonction (Rückweg, mois clos, avis, Verlauf) y sont écrites comme ce que le document attend ; pour 296 fonctions, la colonne dit « nicht gemessen ».
2. **Le Gate Sweep** (`src/diagnose/gate-sweep.json`, 10.10) : 661 portes, 502 d'écriture et 159 de lecture, dans 30 modules ; sur les portes d'écriture, 4 039 contrôles verts, 0 rouge, 1 483 « sans objet » avec un code de motif. Son banc le dit lui-même (`src/__tests__/gate-sweep.test.js`) : il mesure « ce qui est ÉCRIT, pas ce qui est vrai à l'exécution », et son vert est « une preuve textuelle, pas une quittance de comportement ». À l'écran, une seule sonde (`rz-master-gate-sweep`) lit le tableau du master. Aucune porte n'a jamais été jouée, ni au banc ni à l'écran.

Les quatre causes de l'échec du LAUF 3, dans l'ordre de leur poids :

1. **Le scénario était en prose.** Un geste du Drehbuch était une phrase (« T12 ② La bande « Josan denkt mit » est présente sur tous les écrans… ») qu'une recette devait interpréter. Rien ne pouvait le jouer sans navigateur, donc rien ne pouvait le vérifier avant l'écran.
2. **L'écran était le premier endroit où le scénario s'exécutait.** Toutes les erreurs du test (recettes écrites sans lire leur composant, heure d'été en dur, sélecteurs devenus JosanWahl, plan relu en colonnes après la refonte en lignes, horloge contre garde de session) se découvraient une par une, à la vitesse de l'écran.
3. **Le test jouait sur un sol qui bouge.** Chaque déploiement d'une autre fenêtre arrêtait la journée de 30 à 40 minutes (accord du 09.10), et le lot 532 a changé la forme du staging sous le monde du test.
4. **Chaque chose n'était prouvée qu'une fois.** Les portes au banc seulement, et par lecture ; les fonctions à l'écran seulement, chacune isolément.

Ce qu'on garde du LAUF 3, sans le refaire : le monde VT2609 sur le staging et son J0 (TÜV, Projekte B01 à B07, octobre clos) ; `welt.js`, `kalender.js`, `messung.js` et l'oracle dérivé ; l'inventaire `scripts/v10/kampagne/app-struktur.mjs` ; les ancres ; les recettes auditées (788 fichiers sous `scripts/v10/schirm/proben/`) ; `spielen.mjs`, `tag.mjs`, le pool et l'horloge corrigée ; les quatorze chaînes et le tableau « même nombre partout ».

## 1 bis. Ce que les tests déjà faits apprennent au LAUF 4

Clause 543 : « apprend egalement de tout les test qui ont deja ete fait dans l app ». L'app a déjà été testée sous bien des formes ; le LAUF 4 ne repart d'aucune page blanche.

Clause 546, qui borne la précédente : « les test passé ne doivent pas trop influencer puique le code a tellement evoluer ». Le code d'aujourd'hui fait foi. Un test passé est une piste, jamais un attendu : un scénario, un défaut, un lien ou une tâche qui en vient n'entre que si le code d'aujourd'hui porte encore le chemin qu'il vise, prouvé par fichier et ligne, et il est écarté avec sa preuve sinon ; aucune valeur attendue ne vient d'un test passé ; un geste de non-régression n'est ajouté que s'il prouve ce que l'histoire ne joue pas déjà.

Ce qui a été fait, et ce que le LAUF 4 en prend, sous cette règle :

| Test déjà fait | Ce qu'il a laissé | Ce que le LAUF 4 en prend |
|---|---|---|
| Les scénarios du quotidien (`docs/SZENARIEN.md`, `150-SZENARIEN-ALLTAG.md`, `200-SZENARIEN.md`, `TEST-FINAL/150-SCENARIOS.md`, `TEST-FINAL-100.md`), juillet et août | Des centaines de situations réelles, rédigées par profil | Chaque scénario est placé dans les trois semaines, au jour où il arriverait, ou écarté avec son motif écrit (doublon d'un autre, fonction retirée) |
| Le test ultime (`docs/TEST-ULTIME/`), août | Les chaînes K1 à K12 ; DATA-LINEAGE (environ 225 faits, chacun avec son écrivain et ses consommateurs) ; IMPACT-GRAPH (environ 290 nœuds et arêtes) ; EVENT-EFFECT (environ 188 événements et leur écran aval) ; INVARIANTS (environ 160 invariants transversaux, dont la conservation de l'argent) ; LECONS-ET-OUTILS ; FLAKY | La carte de départ de la transversalité (§3 bis) : chaque fait, arête, événement et invariant devient un lien ou une assertion jouée ; la carte est re-dérivée du code d'aujourd'hui, une arête morte est rayée avec sa preuve, une arête nouvelle est ajoutée, aucune n'est inventée |
| La série des défauts (`docs/TEST-ULTIME/REGISTRE-DEFAUTS.md`) | 331 bancs `n<NNN>-*.test.js`, un par défaut corrigé | Ils restent au banc, dans la suite. Le LAUF 4 ajoute leur pendant à l'écran : chaque défaut corrigé reçoit un geste à l'endroit de l'histoire où il était apparu, pour prouver qu'il ne revient pas là où les gens travaillent |
| Les mondes de test VT10F et VT-LNS, septembre | Le monde en mémoire avec l'horloge pilotée ; 6 et 15 constats | Le joueur du banc part de leur `WELT-API` ; leurs constats deviennent des gestes de non-régression |
| LAUF 1 et LAUF 2 du VT2609 (10 et 11.09) | 1 008 pas, 970 PASS, oracle à 96,1 % ; 88 constats dans `BEFUNDE.jsonl` ; `KAMPAGNE.md` §9, `REZEPTE.md`, `FREIE-GESTEN.md` | Chaque constat de classe A, B, C ou D devient un geste de non-régression ; les gestes libres deviennent des gestes du Drehbuch ; les décisions de septembre (Lohnabzug au lieu de Rückzahlung, onze Prüfungsscheine, Abgerechnet als strict) sont des attendus, pas des surprises |
| La Seitenabdeckung (bloc BE, tours du 23.09 au 08.10) | 765 fonctions avec leur amont, leur aval, le mauvais rôle, le Rückweg, le mois clos, l'avis et le Verlauf écrits pour chacune | Les colonnes `upstream` et `downstream` sont la seconde source des liens du §3 bis ; les autres colonnes deviennent des contrôles mesurés (§6) |
| Le Gate Sweep (depuis le 11.09) | 661 portes, la ligne de source de chaque contrôle | Les essais du §5 ; un rouge d'écran se lit contre la ligne de source |
| Le LAUF 3 (08 et 09.10) | L'inventaire de 1 415 éléments, le Drehbuch v3, l'audit des recettes en dix lots, 11 constats d'audit, l'horloge contre le garde de session | Tout est repris (§1) ; ses six constats du jour 1 deviennent des contrôles automatiques du joueur d'écran |
| Les leçons de l'instrument (LECONS-ET-OUTILS, FLAKY, la mémoire des fenêtres) | Les pièges déjà payés : la valeur se lit par ancre et non par mot ; un 200 ne prouve pas une page ; « Wird geladen » n'est pas un sol vide ; deux navigateurs sur un compte tuent la session ; une navigation tue la recette en vol ; une sonde ne change pas ce qu'elle mesure ; une heure de Berlin ne s'écrit pas en dur ; une recette lit son composant ; un saut d'horloge n'est pas une inactivité ; une source absente n'est pas un zéro | Chacun devient un contrôle du joueur d'écran ou du comparateur, écrit une fois, au lieu d'une règle à se rappeler |

Les constats déjà consignés (331 défauts de la série n, 88 du VT2609, 15 du VT-LNS, 6 du VT10F, 11 de l'audit du LAUF 3) forment ainsi un **jeu de non-régression joué dans l'histoire**, au banc et à l'écran. Un défaut corrigé qui revient est une classe A ou B, le jour même.

## 2. La règle : tout, deux fois, du premier au dernier jour

« Tout » veut dire chaque élément des registres qui existent déjà, sans en retirer un seul :

| Famille | Nombre | Registre | Preuve au banc | Preuve à l'écran |
|---|---|---|---|---|
| Fonctions | 765 | `seiten-abdeckung.json` | La porte qu'appelle le bouton, jouée par le bon rôle au bon jour ; puis l'écran rendu en balisage statique avec le monde du jour, lu par ancre | La recette, le jour où le monde porte son objet, lue par ancre |
| Contrôles des portes d'écriture | 502 portes, 5 522 contrôles (4 039 verts et 1 483 « sans objet ») | `gate-sweep.json` | Un essai par contrôle (§5) | Un essai par contrôle ; deux pour le mauvais acteur, par l'interface et par la base |
| Portes de lecture | 159 | `gate-sweep.json` | Lues par les lecteurs du banc | Lues sur l'écran qui les affiche |
| Modules | 30 | `gate-sweep.json` | Couverts par leurs portes | Couverts par leurs portes |
| Vues, écrans P5, onglets du Mitarbeiter | 68, 52, 15 | `docs/AUTOPILOT/VT2609/APP-STRUKTUR-LAUF-3.json` | Rendus en balisage avec le monde du jour et le rôle | Ouverts et lus |
| Composants | 184 | idem | Rendus par la page qui les porte | Vus sur la page qui les porte |
| Clauses de comportement | parmi les 331 clauses inventoriées | idem | Le geste qui prouve le comportement | Le même geste |

Trois précisions, pour que personne ne lise plus que ce qui est vrai :

1. **Le banc n'est pas un navigateur.** Il prouve la logique, les droits du côté de l'app, les chiffres, et ce que l'écran affiche en balisage. Il ne prouve ni la mise en page, ni le temps réel, ni le push, ni les fonctions serveur du lot 532 : en mémoire, l'app suit toujours le chemin de l'objet KV (`src/data/repositories/planung.js` : « En mode DÉMO : toujours 'kv' »). C'est ce qui donne son prix à l'égalité du banc et de l'écran : quand ils concordent, le chemin des tables a rendu le même état que le chemin KV.
2. **Les clauses de procédure** (par exemple la 198, trois Chrome à la fois) ne décrivent pas l'app. Elles ne reçoivent pas de geste ; elles se prouvent par la conduite du test, et leur liste est tenue à part, dans le registre de couverture.
3. **Plus de motif de confort.** Dans le LAUF 3, 336 éléments n'avaient qu'un motif (121 « processus », 192 « partie d'un autre », 16 exclus, 7 « banc »). Ici, « partie d'un autre » n'est permis que si le geste de l'autre élément lit aussi celui-ci par son ancre ; le motif « banc » n'existe plus ; un élément exclu l'est par une liste que le propriétaire signe, chaque ligne avec son motif (§12, décision 4).

## 2 bis. Ce qui est déjà semé au staging, et à quoi chaque semis sert

Clause 543 : « le test doit utiliser ce qui a deja ete semé dans le staging ». La clause 480 tient : aucun nouveau monde n'entre. L'inventaire du LAUF 3 (son §2, lecture du 08.10) reste la référence ; chaque semis y trouve un usage :

| Ce que le staging porte | Ce que le LAUF 4 en fait |
|---|---|
| Les quinze Mitarbeiter M01 à M15, leurs fiches, contrats, documents, taux datés | L'entreprise des trois semaines, telle quelle |
| « BE-Probe Verwaltung » et les deux personnes du monde U310 | Hors du monde de l'oracle : l'Austritt de la troisième semaine se joue sur l'une des deux personnes U310 (§12, décision 4), M15 reste entier |
| Les comptes de test (les rôles, `p-rolle-qm`, le témoin, M01 à M15) et leurs profils Chrome | Les joueurs de l'écran ; reconnectés une fois sur l'adresse de la copie figée |
| Septembre clos, octobre clos au J0 du LAUF 3, les semaines de plan du 21.09 au 19.10 | Le passé de l'entreprise : Vormonat, historique, Verlauf, Akte. Les écrans des trois semaines doivent les relire justes |
| Les sept Kunden, les sept Projekte B01 à B07 (du 26.11 au 09.12, avec budget), les contrats de logement de novembre et décembre, les dates TÜV et Nachuntersuchung décalées sur la fenêtre (compléments du J0 du LAUF 3) | Les deux premières semaines vivent les chantiers ; la troisième vit leur fin (Abnahme, Schlussrechnung, retour du Material, Auszug) ; le nouvel Auftrag naît chez un des sept Kunden déjà semés |
| Le monde de démonstration (289 clefs `demo:*`) | Le Tutorial et le Werksreset à l'écran, sans écriture serveur |
| Les tables du lot 532 (planning, cloche, fiches, Stundenlöhne) et leurs copies KV | Relues au J0 contre l'instantané du banc ; leur égalité avec le chemin KV est mesurée chaque jour par le comparateur |
| Le reliquat du jour 1 du LAUF 3 | Traité en phase E (§12, décision 3) |

Ce qui s'écrit pendant le test s'écrit par l'app, geste par geste, comme dans la vie réelle : une embauche, un nouveau chantier, des Schichten, des Belege. Rien n'est semé par script. Le volume écrit est mesuré chaque jour, comme le prévoyait le §2 bis du LAUF 3.

## 3. Le geste, écrit une seule fois

Le nouveau Drehbuch est `docs/AUTOPILOT/VT2609/DREHBUCH-LAUF-4.json`. Une entrée par geste :

| Champ | Contenu | Exemple |
|---|---|---|
| `id` | jour, profil, famille, objet | `2026-11-26\|mitarbeiter\|schicht-bestaetigen\|M03` |
| `uhr` | l'heure de l'horloge du test | `2026-11-26T05:40` |
| `akteur` | le compte qui joue | `p-vt2609-m03` |
| `tor` | la porte appelée par le bouton, ou rien pour une lecture | `bestaetigungRepository.antwort` (`src/modules/bestaetigung/repository.js:303`) |
| `eingabe` | les valeurs saisies | la Schicht, la réponse « ✓ » |
| `erwartet` | accepté, ou refusé avec le motif attendu ; les valeurs à relire | accepté ; la carte passe à « bestätigt » |
| `lesen` | les lecteurs : écran, ancre, référence d'oracle | Plan du Mitarbeiter, Wochenplan, Durchführung |
| `kontrollen` | les contrôles du Gate Sweep que ce passage prouve | GOOD ACTOR, DOUBLE CLICK, AUDIT, NOTIFICATION |
| `deckt` | les éléments de l'inventaire qu'il couvre | `funktion:BE\|mitarbeiter\|mitarbeiter-schicht-bestaetigen`, `tor:bestaetigungRepository.antwort` |
| `rezept` | la recette d'écran et ses ancres | la recette de la famille, ses ancres |
| `nach` | les gestes dont il dépend | la Schicht posée la veille par l'Einsatzleiter |
| `kette`, `glied` | la chaîne à laquelle il appartient, et son rang dans elle (§3 bis) | T1, maillon 2 |
| `liens` | les liens entre modules qu'il ouvre ou qu'il ferme (§3 bis) | Bestätigung › Wochenplan, Bestätigung › Kraftstoff |
| `text` | la phrase d'intention, gardée de la prose | « M03 confirme sa Schicht du jour » |

D'où viennent les gestes :

1. **La conversion des 1 164 gestes en prose** du Drehbuch v3 (`DREHBUCH-14-TAGE.json`, du 26.11 au 09.12 : 125, 125, 124, 124, 124, 89, 55, 87, 49, 52, 57, 48, 46, 59). Chaque phrase donne un ou plusieurs gestes structurés ; sa prose reste dans `text`.
2. **Les gestes de la troisième semaine**, du jeudi 10.12 au mercredi 16.12, écrits directement en données : la fin des chantiers et le nouvel Auftrag (chaînes T15 à T17 du §3 bis), la vie de décembre après la clôture de novembre, et la suite des quatorze chaînes.
3. **Les gestes de contrôle**, engendrés depuis `gate-sweep.json` : pour chaque porte d'écriture et chaque contrôle, un essai placé au premier jour où l'objet de la porte existe dans le monde (le banc le sait), les essais de mois clos après la clôture de novembre du 03.12, le Rückweg le jour même ou le lendemain.
3. **Les gestes de couverture** : tout élément de l'inventaire qu'aucun geste ne couvre en reçoit un. `deckung-plan.mjs` passe en version 4 et refuse le départ tant qu'un élément n'a pas de geste.
4. **Le banc juge la conversion.** Un geste structuré que le banc ne sait pas jouer est un défaut de conversion, trouvé en secondes.

## 3 bis. La transversalité, colonne vertébrale des scénarios

Clauses 542 et 543 : « les scenarios doivent insister sur la transversalite des fonctions », « le test doit verifier la transversalite de toutes les fonctions ». Une fonction est transversale quand ce qu'elle écrit est lu ailleurs, par un autre module ou un autre profil, et quand ce qu'elle lit vient d'ailleurs. Le LAUF 4 vérifie cela pour **chacune des 765 fonctions**, pas seulement pour celles qui tombent dans une chaîne.

**1. Le lien est l'unité de mesure.** Un lien est un fait écrit par une porte dans un module, et lu par un autre module : la Schicht posée au Wochenplan et lue par la Zeiterfassung, la Lohn-Monat et la Statistik ; le Beleg de Kraftstoff lu par le Lohnabzug ; le document expiré lu par le plan qui refuse. Les liens viennent de trois sources, confrontées :

1. le code d'aujourd'hui : chaque porte d'écriture du Gate Sweep, la clef ou la table qu'elle écrit, et les modules qui la lisent, relevés par le banc (`liens.mjs`) ;
2. les colonnes `upstream` et `downstream` des 765 lignes de la Seitenabdeckung ;
3. les cartes du test ultime : DATA-LINEAGE, IMPACT-GRAPH, EVENT-EFFECT.

Un lien que le code porte et que les documents ignorent est ajouté ; un lien que les documents nomment et que le code ne porte plus est rayé avec sa preuve. Le résultat est `docs/AUTOPILOT/VT2609/LIENS-LAUF-4.json`, et une matrice module par module.

**2. Aucune fonction ne se joue seule.** Chaque geste dit les liens qu'il ouvre et ceux qu'il ferme (champs `liens`, `kette`, `glied`). Une fonction n'est vérifiée en transversalité que si :

1. ce qui la nourrit a été joué avant, dans l'histoire, par le profil qui le fait dans la vie réelle ;
2. son effet est relu par **chacun** de ses lecteurs, dans les autres modules et sous les autres profils, avec la même valeur, le même statut, le même nom et la même date ;
3. les deux points précédents sont vrais au banc et à l'écran.

**3. Les chaînes s'étendent sur les trois semaines.** Les quatorze chaînes T1 à T14 du LAUF 3 restent la carte ; elles vont jusqu'au 16.12, et trois chaînes naissent de la troisième semaine :

| Chaîne | Maillons | Ce qu'on mesure au bout |
|---|---|---|
| T15 La fin d'un chantier | Dernière Schicht › dernier LN et Nachweis-Paket › Abnahme › Schlussrechnung (Leistungszeitraum) › retour du Material, Eigentum soldé › véhicule libéré › Auszug de l'Unterkunft › Fahrgemeinschaft dissoute › Statistik et Rentabilität finales › DATEV | Le chantier clos sur chaque écran qui le montre ; aucun coût, lit ni véhicule qui lui reste attaché |
| T16 Le nouvel Auftrag | Un des sept Kunden semés › Machbarkeit (Projektmanager) › Projekt et budget › Baustelle › planification de la semaine suivante › Unterkunft, Fuhrpark, Material réservés › Checkliste | Le nouveau chantier existe partout où un chantier existe, avec son budget et son plan |
| T17 Une personne arrive, une autre part | Embauche par l'app › documents, Unterweisung, Einführung › première Schicht ; Austritt d'une personne U310 › dernière paie › Akte › plus planifiable | L'arrivée et le départ se lisent dans chaque module qui connaît une personne ; le départ ne casse aucun historique |

Une chaîne est verte quand chacun de ses maillons l'est, au banc et à l'écran.

**4. Chaque jour porte une perturbation transversale.** La vie d'une entreprise n'est pas une suite de gestes réussis. Chacun des 21 jours porte au moins un événement qui traverse au moins trois modules : une maladie sans AU, une panne, un document qui expire, un taux qui change au 01.12, une correction après la clôture, deux bureaux qui modifient le même objet, un droit retiré, un Beleg en retard, un lit réservé deux fois, une Schicht refusée. Le Drehbuch les nomme jour par jour.

**5. Les invariants transversaux se jugent chaque soir.** Les invariants du test ultime (environ 160, dont « aucun euro perdu, créé ou compté deux fois ») sont relus au banc chaque soir et à l'écran aux jalons ; un invariant faux est une classe A.

**6. « Même fait partout ».** La règle « même nombre partout » du LAUF 3 s'étend aux faits qui ne sont pas des nombres : un statut, un nom (Abgerechnet als), une date, un motif. Un fait écrit une fois se lit identique chez tous ses lecteurs.

## 3 ter. Chaque profil, chacun de ses modules, tout son travail

Clause 545 : « le test doit tester tout les profils..et tout les modules de tout les profiles.. le test doit simuler la vie de l entreprise et tester le travail de chaque profil dans son entiereté ».

**1. Les seize profils jouent tous, chaque jour où leur métier travaille.** master, gf, teamleiter, einsatzleiter, lohn, verwaltung, material, fuhrpark, kraftstoff, unterkunft, fahrgemeinschaft, statistiker, lnb, projektmanager, qm, et chaque Mitarbeiter sous son propre compte (M01 à M15). Aucun profil n'est un figurant qui ne fait qu'une lecture.

**2. Le travail d'un profil est relevé dans l'app, pas imaginé.** Pour chaque profil, un relevé tiré du code d'aujourd'hui (`LAUF-4/PROFILE-LAUF-4.json`) dit :

1. les entrées de menu qu'il voit et les modules qu'elles ouvrent (la navigation de l'app et la Rechte-Matrix ; les menus existants sont sacrés, n° 60, rien n'est retiré) ;
2. les écrans, les onglets et les fonctions de la Seitenabdeckung qui portent son nom ;
3. les portes que ses droits lui ouvrent, et celles qu'ils lui ferment ;
4. ce que sa boîte « zu erledigen » lui demande de traiter (concept n° 26, un Postfach par profil) ;
5. ses tâches de métier, au jour (ce qu'il fait chaque matin et chaque soir), à la semaine (le plan, les validations, les relevés) et au mois (la clôture, la paie, la facturation, DATEV, la documentation).

**3. Tout ce relevé est joué.** Chaque entrée de menu est ouverte et utilisée par chaque profil qui la voit ; chaque fonction et chaque tâche de métier a son geste daté, au banc et à l'écran. Un module que plusieurs profils voient (le Wochenplan, la Statistik, le Datencenter…) est joué sous chacun d'eux, avec ce que chacun a le droit d'y faire et ce qu'il n'a pas le droit d'y faire : le premier se joue comme un geste, le second comme un essai du mauvais acteur (§5).

**4. La journée entière d'un profil se lit d'un bloc.** Le joueur rend, pour chaque profil et chaque jour, la suite de ses gestes dans l'ordre de l'horloge : on doit pouvoir lire « la journée de la Lohn du 03.12 » comme on lirait l'agenda d'une personne réelle.

**5. La mesure.** Une matrice profil par module, au banc et à l'écran : chaque case jouée, ou exclue par la liste signée. Et chaque soir, la boîte « zu erledigen » de chaque profil est vide de ce qui était dû ce jour-là, ou chaque entrée restante porte son motif : un travail laissé en plan sans raison est un défaut, de l'app (la boîte ment) ou du scénario (le profil n'a pas fait son travail).

## 4. Deux joueurs, un comparateur

### 4.1 Le joueur du banc

Un banc vitest, `scripts/v10/lauf4/banc-spielen.test.js`, sur le monde en mémoire (MEM, aucun réseau) et l'horloge pilotée (`vi.useFakeTimers`, l'heure posée à `uhr` avant chaque geste) :

1. Il bâtit le monde au J0 avec ce qui existe (`weltBauen`, `kalenderSpielen` jusqu'au 25.11), sans rien recopier.
2. Pour chaque geste, dans l'ordre : il appelle la porte sous le rôle de l'acteur, note « accepté » ou « refusé » avec le motif, joue les contrôles du geste (§5), relit les valeurs par les lecteurs de `messung.js`, puis rend l'écran du rôle en balisage statique (`react-dom/server`, l'usage de la maison dans 211 bancs) et y vérifie les ancres et les valeurs de `lesen`.
3. Il écrit `BEWEIS-BANC-<jour>.jsonl` et l'instantané `SCHNAPPSCHUSS-BANC-<jour>.json`.
4. Il juge l'oracle chaque soir, et pas seulement aux trois jalons : au banc, la mesure ne coûte rien.
5. Une fois vert, il entre au second étage des bancs ([[bancs-deux-etages]]) : chaque correctif posé ensuite rejoue les 21 jours, et une régression de chiffre ou de droit se voit le jour où elle arrive, pas au prochain lauf.

### 4.2 Le joueur de l'écran

Le joueur de l'écran est écrit avec Playwright (§12, décision 8), à la place des recettes puppeteer du LAUF 3. Un seul exécuteur de gestes lit `DREHBUCH-LAUF-4.json` : chaque geste ouvre l'écran de son rôle, saisit `eingabe`, et lit les ancres de `lesen`. Une recette sur mesure n'existe plus que pour les gestes qu'un exécuteur générique ne sait pas jouer (feuille JosanWahl, signature, caméra), et les 664 recettes `.schirm.mjs` restent la référence de ce que chaque écran demande. Ce que Playwright apporte au test :

1. **Un navigateur, un contexte par rôle.** Chaque profil est un contexte isolé du même Chromium, avec son état de session enregistré une fois (`storageState`), au lieu d'un Chrome entier par profil : la machine porte les seize rôles et les quinze Mitarbeiter sans trente processus.
2. **L'attente et l'assertion qui réessaient.** Un localisateur attend que l'élément soit là, visible et stable avant d'agir ; une assertion réessaie jusqu'à son délai. « Wird geladen » n'est plus lu comme un sol vide.
3. **La trace de chaque rouge.** Chaque geste en échec garde sa trace (capture avant et après chaque action, DOM, réseau, console), lisible pas à pas : la cause d'une classe I se lit au lieu de se deviner.
4. **La fausse caméra.** Une vidéo de QR fournie au Chromium joue l'Ausgabe et la Rückgabe du Material sans téléphone.
5. **La base essayée avec la session du profil**, par la requête du contexte, pour le second essai du mauvais acteur (§5).

Deux limites, écrites pour qu'on ne les redécouvre pas :

1. **L'horloge reste celle de la maison.** L'horloge intégrée de Playwright fausse `Date` partout dans la page, y compris dans la bibliothèque d'authentification ; le 10.09, c'est exactement ce qui faisait rafraîchir le jeton en boucle jusqu'au refus 429. Le joueur injecte donc l'horloge de `schirm.mjs` (qui rend l'heure réelle aux appels venus de `/assets/supabase-*`) par `addInitScript`, avec le geste d'activité du correctif `l3-diag-401`.
2. **Le push reste sur un vrai Chrome.** La réception d'un push par le service du navigateur ne se joue pas de façon sûre dans un Chromium piloté ; ces gestes restent sur un profil Chrome réel, avec l'exception de l'adresse publique (§12, décision 2).

Deux changements de méthode s'ajoutent :

1. **Avant de jouer, chaque recette est confrontée au balisage que le banc a rendu** pour le même écran, le même rôle et le même jour : une ancre que le composant ne porte pas arrête la recette avant le premier clic. C'est la réponse à « une recette écrite sans lire son composant ».
2. **Un échec nomme sa cause.** La phrase « la colonne du 2026-11-26 n'est plus affichée » couvrait quatre causes (session perdue, écran quitté, feuille JosanWahl restée ouverte, monde). La recette relit dans l'ordre : session vivante, écran présent, couche ouverte, objet du monde ; elle rend la première qui manque.

Il écrit `BEWEIS-<jour>.jsonl` (le format du LAUF 2, avec les ancres `be`) et un instantané en lecture seule à la fin du jour (`scripts/v10/tmp/_vt2609-schnappschuss.mjs`).

### 4.3 Le comparateur

`scripts/v10/lauf4/vergleich.mjs` met côte à côte, pour chaque geste, l'oracle, le banc et l'écran, et écrit `VERGLEICH-<jour>.json` :

| Ce qu'on observe | Classe | Où chercher |
|---|---|---|
| Oracle, banc et écran égaux | PASS | |
| Le banc diffère de l'oracle | A, la logique | Le moteur de l'app, ou le monde s'il ne porte pas ce que l'oracle croit |
| Le banc égale l'oracle, l'écran lit autre chose | B, l'affichage ou le chemin des tables | Le composant, le chemin serveur du lot 532, le cache, le temps réel |
| Refusé au banc, accepté à l'écran par la base | C, le serveur laisse passer | Les droits de la base (politiques, fonctions) |
| Accepté au banc, refusé à l'écran par la base | C, le serveur refuse à tort | Les droits de la base, la matrice |
| La recette n'a pas pu lire, cause nommée | I, l'outil | La recette ; jamais l'oracle |
| Le monde ne porte pas l'objet | M, le monde | Le générateur |

Une classe A ou B est un défaut de l'app même quand l'un des deux côtés dit vrai. L'oracle ne se corrige jamais pour faire passer un geste.

## 5. Le Gate Sweep joué

Chaque contrôle applicable devient un essai. Les nombres sont ceux des 502 portes d'écriture au 10.10 :

| Contrôle | Portes | Au banc | À l'écran | Joué dans |
|---|---|---|---|---|
| GOOD ACTOR | 502 | La porte écrit pour le bon rôle | Le geste du scénario | Le passage du geste |
| WRONG ACTOR | 485 | Appelée sous un rôle sans droit : refus et motif | Le profil sans droit ouvre l'écran : l'action est absente ou refusée avec son motif ; puis la même écriture part vers la base avec sa session : la base refuse | Un passage par profil et par écran |
| LIVE RIGHT REMOVED | 485 | Le droit est retiré dans la matrice entre deux appels de la même session : refus | Le master retire le droit dans la Rechte-Matrix pendant que le profil a l'écran ouvert ; le geste est refusé ; le droit est rendu | Un retrait par droit, toutes les portes de ce droit essayées |
| CLOSED MONTH | 150 | Après la clôture de novembre, une écriture datée de novembre est refusée | Le même essai, après la clôture du 03.12 | Jours 8 et 9 |
| MISSING REASON | 118 | Sans motif : refus | Le champ du motif laissé vide : refus avec sa phrase | Le passage du geste |
| STALE VERSION/CAS | 486 | Deux lectures puis deux écritures : la seconde est refusée, collision nommée | Deux profils, deux onglets, le même objet | Un passage par module |
| DOUBLE CLICK | 485 | Deux appels en vol : une seule écriture | Un vrai double clic | Le passage du geste |
| IDEMPOTENCE | 463 | Le geste rejoué ne double rien | La recette rejouée | Le passage du geste |
| AUDIT | 495 | L'acte est au journal, avec l'acteur et le motif | Lu dans le Verlauf de l'objet | Le passage du geste |
| NOTIFICATION | 249 | L'avis existe pour le bon destinataire, et pour lui seul | La cloche du destinataire le montre | Une lecture par destinataire et par jour |
| RÜCKWEG | 121 | Le geste inverse remet l'état d'avant | Joué à l'écran, l'état relu | La fin de la journée |

**Les 1 483 « sans objet » se jouent aussi, au banc et à l'écran**, parce que chacun affirme un comportement, et qu'un comportement se vérifie :

| Code | Nombre | Ce que le code affirme | L'essai, au banc puis à l'écran |
|---|---|---|---|
| G0 | 368 | La porte ne défait rien, aucun motif n'est dû | L'écriture sans motif passe ; à l'écran, aucun champ de motif ne la retient |
| M2 | 337 | La porte n'écrit ni date, ni mois, ni montant : le mois clos ne la gèle pas | Elle écrit encore après la clôture du 03.12 |
| N0 | 245 | La porte ne décide rien, aucun destinataire n'est dû | Aucun avis ne part ; à l'écran, les cloches des profils concernés restent sans avis de ce geste |
| R0 | 180 | La porte est elle-même un Rückweg | Elle remet l'état qu'une autre porte a posé, et l'écran le relit |
| R2 | 179 | La même poignée remet la valeur précédente | Poser, reposer l'ancienne valeur, relire |
| I0 | 39 | La porte écrit la clef entière : une répétition remplace | Répéter, compter |
| Les 29 autres codes | 135 | Cascade, porte système, constat, droit qui suit un fait, primitive de stockage… | Chacun par l'essai qui montre son comportement : W0, le mauvais acteur refusé par la porte appelante ; W3, le constat écrit au Verlauf quand on ouvre la vue ; D2, le second clic nommé ; S3, la collision portée par la porte qui écrit vraiment |

**Aucun contrôle n'est prouvé au banc seulement** (clause 541). Les 5 522 contrôles des 502 portes d'écriture sont joués au banc, puis joués à l'écran. La plupart tiennent dans le passage du geste qui porte la porte ; ajoutent un passage les essais du mauvais acteur, du droit retiré, de la version périmée, du mois clos, du motif manquant, des Rückwege (RÜCKWEG et R0) et de M2 après la clôture (§10). Les 159 portes de lecture sont lues à l'écran qui les affiche.

**Le Gate Sweep se relit lui-même à l'écran.** `gate-sweep.json` est régénéré à la fin avec trois colonnes par contrôle : le code (le balayage d'aujourd'hui), le banc et l'écran, chacune avec la preuve qui la porte (la ligne de source, l'essai du banc, la ligne de `BEWEIS`). Le tableau du master (Diagnose, `GateSweepTafel`) montre les trois colonnes, et la sonde `rz-master-gate-sweep` les lit à l'écran, porte par porte : un vert de l'écran sans sa ligne de preuve est un rouge.

## 6. La Seitenabdeckung jouée dans l'histoire

Chaque fonction des 765 devient au moins un geste daté de l'histoire, joué au banc et à l'écran. Ce qui change pour elle :

1. **Elle n'est plus jouée seule.** Elle se joue le jour où le monde porte son objet, après les gestes dont elle dépend, et ses suites se relisent chez les autres profils.
2. **Ses suites sont mesurées.** Les colonnes Rückweg, mois clos, avis et Verlauf de son registre cessent d'être ce que le document attend : ce sont les contrôles du §5, joués des deux côtés.
3. **Les 15 FAIL** sont instruits au banc avant l'écran ; les **11 sautées** reçoivent un geste ; les **42 « braucht Staging »** se jouent sur le staging par construction.
4. **Le registre prend deux colonnes**, banc et écran. Une fonction n'est verte que si les deux le sont et si le comparateur n'a rien d'ouvert sur elle.
5. **Elle est rejouée à l'écran pendant ce lauf, entière** (clause 541). Le registre se régénère depuis les preuves d'écran du lauf (`BEWEIS-<jour>.jsonl`, par ancre), jamais depuis les tours de septembre ou du bloc BE : une fonction verte au 08.10 mais pas rejouée dans ce lauf est « nicht gespielt ».
6. **Elle se relit elle-même à l'écran.** L'écran Diagnose de la Seitenabdeckung montre les deux colonnes, et le master le lit à la fin, fonction par fonction.

## 7. La justesse des chiffres

Le tableau des valeurs et de leurs lecteurs reste celui du §7 du LAUF 3 (heures, Lohn, Zuschläge et absences, Kraftstoff, Material, Fuhrpark, Unterkunft, Verwaltung, Statistiker, Erlös et résultat, le mois, Tankgeld contre Unterkunft, Nachweis-Paket). Trois choses changent :

1. **L'oracle juge les deux joueurs.** Une valeur est juste quand l'oracle, le banc et l'écran sont égaux.
2. **« Même nombre partout » se joue au banc aussi** : chaque écran qui montre une valeur est rendu en balisage et relu ; un écart entre deux rendus est un défaut de classe A ou B avant même l'écran.
3. **Le banc juge l'oracle chaque soir.** Les jalons de l'écran sont le 30.11, le 05.12, le 09.12 (fin des sept chantiers) et le 16.12 (fin du test).

## 8. Le déroulé, en sept phases

Chaque phase a une porte de sortie, et la suivante ne commence pas avant.

| Phase | Ce qu'elle fait | Sa porte de sortie |
|---|---|---|
| A. Le socle | Poser sur `v2-socle` ce que le LAUF 3 a laissé hors du socle, qui ne touche que `scripts/` et `docs/` : `l3-diag-401` (l'horloge contre le garde de session), `l3-tag-2026-11-26` et `l3-tag2-2026-11-26`, les audits des lots 1, 4, 9 et 10 | Suite complète verte sur la tête du socle |
| B. Le Drehbuch structuré | Liens re-dérivés du code (`liens.mjs`, `LIENS-LAUF-4.json`) ; conversion des 1 164 gestes ; gestes de la troisième semaine ; scénarios des tests passés placés ; jeu de non-régression ; gestes de contrôle et de couverture ; une perturbation transversale par jour ; `deckung-plan.mjs` version 4 | Zéro élément sans geste ; zéro fonction sans ses liens d'amont et d'aval ; zéro scénario passé sans place ni motif ; zéro défaut passé sans geste ; liste des exclusions remise à le propriétaire |
| C. Le banc des 21 jours | `banc-spielen`, instantanés, oracle et invariants chaque soir ; les défauts de logique corrigés ici et livrés par la chaîne habituelle | 100 % au banc, oracle fermé chaque soir, 5 522 contrôles joués, chaque lien relu |
| D. L'écran à blanc | Exécuteur Playwright écrit (contexte et `storageState` par rôle, horloge de la maison injectée) ; recettes sur mesure branchées sur le Drehbuch, ancres confrontées au balisage du banc, copie figée servie (§12, décision 2), profils connectés sur son adresse, passage à blanc qui ouvre chaque écran et lit chaque ancre sans rien écrire | Zéro ancre manquante, zéro recette sans geste |
| E. Le J0 relu | Diagnose D0 en lecture seule ; relecture des tables du lot 532 contre l'objet KV ; le reliquat du jour 1 du LAUF 3 traité (§12, décision 3) | Le staging égale l'instantané du banc au J0 |
| F. Les 21 jours à l'écran | Jour par jour, sur la copie figée ; comparateur après chaque jour ; un rouge se corrige le jour même et le jour se rejoue depuis son instantané | Comparateur sans écart ouvert pour le jour, avant d'ouvrir le suivant |
| G. La fin | Seitenabdeckung et Gate Sweep régénérés avec leurs colonnes banc et écran ; oracle ; bilan ; BEFUNDE ; KAMPAGNE ; le paquet sorti du lauf livré par la chaîne habituelle, le même sur les deux mondes | Les critères du §11 |

## 8 bis. Qui fait quoi, en même temps : le cloud, la machine, les agents

Clause 544 : « le test doit de faire sur le cloud et sur la machine en meme temps », « le test doit utiliser les agent sonnet 5 et opus 5 », « le maxi d agent possible sur le cloud et ici sur l odri dans la limitedu possible ».

Les portes de sortie du §8 bornent le **jeu** (aucun geste d'écran avant le banc vert), pas la **construction** : les phases B, C et D se construisent en même temps. Chaque lot possède ses fichiers, et deux lots n'écrivent jamais le même fichier ; le format commun est `scripts/v10/lauf4/geste-schema.mjs` (un fichier par jour et par source sous `docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/`), gardé par `src/__tests__/lauf4/geste-schema.test.js`.

| Lot | Où | Agents | Ce qu'il possède et écrit | Il attend |
|---|---|---|---|---|
| K1 Les liens | cloud | Opus 5 | `scripts/v10/lauf4/liens.mjs`, `LAUF-4/LIENS-LAUF-4.json`, `src/__tests__/lauf4/liens.test.js` | rien |
| K2 Le joueur du banc et le comparateur | cloud | Opus 5 | `scripts/v10/lauf4/banc/`, `scripts/v10/lauf4/vergleich.mjs`, `src/__tests__/lauf4/banc-*.test.js` | le schéma |
| K3 L'oracle des 21 jours | cloud | Opus 5 | `src/__tests__/vt2609/welt/` (générateur, calendrier, `orakel.json` re-dérivé) | rien |
| K4 Les essais du Gate Sweep | cloud | Sonnet 5 | `scripts/v10/lauf4/kontrollen.mjs`, `drehbuch/*.kontrolle.json` | le schéma |
| K5 Conversion, jours 1 à 7 | cloud | Sonnet 5 | `drehbuch/2026-11-26.v3.json` à `2026-12-02.v3.json` | le schéma |
| K6 Conversion, jours 8 à 14 | cloud | Sonnet 5 | `drehbuch/2026-12-03.v3.json` à `2026-12-09.v3.json` | le schéma |
| K7 La troisième semaine et les perturbations | cloud | Opus 5 | `drehbuch/*.woche3.json`, `drehbuch/*.stoerung.json` | le schéma |
| K8 L'héritage des tests passés | cloud | Sonnet 5 | `LAUF-4/HERITAGE-LAUF-4.json`, `drehbuch/*.regression.json` | le schéma |
| K9 L'exécuteur Playwright, en code | cloud | Opus 5 | `scripts/v10/lauf4/ecran/`, ses bancs purs ; aucun navigateur au cloud | le schéma |
| K10 Le travail de chaque profil | cloud | Sonnet 5 | `LAUF-4/PROFILE-LAUF-4.json`, `drehbuch/*.deckung.json` (les gestes qui manquent pour qu'un profil fasse tout son travail) | le schéma |
| K0 La suite complète de la phase A | cloud | Sonnet 5 | la branche `lauf4-phase-a` (corrections de bancs seulement) | rien |
| K0bis La mesure différée par `xlsx` | cloud | Sonnet 5 | la branche `lauf4-phase-a` : rejoue seuls, puis dans la suite complète, les quatorze fichiers de `docs/AUTOPILOT/VT2609/LAUF-4/RAPPORTS/K0.md` §6 et les trois cas de `v10.oeil-sol-propre-port-libre.test.js` §2, que K0 a nommés mais n'a pas pu mesurer ; classe chaque rouge trouvé comme K0 l'a fait pour les siens | `cdn.sheetjs.com` ouvert dans l'accès réseau de l'environnement cloud |
| K11 Le plan de couverture, version 4 | cloud | Sonnet 5 | `scripts/v10/lauf4/deckung-plan.mjs`, `scripts/v10/lauf4/app-struktur-4.mjs`, `LAUF-4/APP-STRUKTUR-LAUF-4.json`, `LAUF-4/DECKUNG-PLAN-LAUF-4.json` | les sorties de K1 et K10, lues sur leurs branches |
| K12 Les registres à colonnes banc et écran | cloud | Opus 5 | `src/__tests__/gate-sweep.test.js`, `src/__tests__/seiten-abdeckung.test.js`, les deux registres de `src/diagnose/`, les écrans de `src/modules/diagnose/` : le seul lot qui change l'app, à déployer par la chaîne habituelle | rien |
| K13 Le bilan et la journée de chaque profil | cloud | Sonnet 5 | `scripts/v10/lauf4/bilan.mjs`, `LAUF-4/BILAN-VORLAGE.md` | les formats de K2, K9, K11 |
| M1 Phase A, coordination, intégration, poses | machine | Opus 5 (cette fenêtre) | `v2-socle` | |
| M2 La copie figée, les profils sur son adresse, les premiers gestes d'écran, le D0 (phases D et E) | machine | Opus 5, agent local en lecture seule sur le staging | `LAUF-4/COPIE-FIGEE.json`, `LAUF-4/RAPPORTS/M2-PHASE-E.md` | K9 pour l'écran |

**Le modèle de chaque lot (clause 548 : Sonnet 5 et Opus 5, jamais 5.5 ; « tu doit savoir ce que tu lance avec sonnet 5 et ce que u lance acec opus 5 »).** Opus 5 là où une erreur passerait sans bruit et se propagerait : l'oracle, le joueur du banc et le comparateur, l'exécuteur d'écran, le code de l'app et le SQL, l'invention des scénarios et des liens, et le classement de chaque rouge. Sonnet 5 là où le travail est un relevé ou une conversion qu'un validateur ou un banc juge : la conversion du Drehbuch (jugée par le schéma des gestes), les essais engendrés depuis le Gate Sweep, l'héritage, le travail de chaque profil, le plan de couverture, le bilan, la suite complète. Sur la machine : K14 (correctif des dates, SQL) en Opus 5, K15 (instantané et D0) en Sonnet 5. Au jeu de l'écran (phase F), Sonnet 5 conduit les journées, Opus 5 classe chaque écart du comparateur. Une session du cloud prend le modèle choisi dans son menu : le lancer ne le fixe pas, il se vérifie avant chaque reprise.

Chaque session du cloud part de `origin/v2-socle` (la branche par défaut `main` date du 15.07), lance `npm ci` avec `TZ=Europe/Berlin`, travaille sur la branche `lauf4-k<N>-…`, sans sous-agent depuis le 11.10 au soir (économie du quota), pousse souvent, et écrit son compte rendu dans `LAUF-4/RAPPORTS/K<N>.md` sur sa branche. Une session du cloud ne prévient pas quand elle finit : je lis sa branche. J'intègre lot par lot sur `v2-socle`, après le banc du schéma et les bancs du lot.

Le maximum d'agents est borné par deux mesures relues avant chaque vague : le quota du compte (`get_usage`, fenêtre de cinq heures et semaine ; une vague nouvelle ne part pas au-delà de 70 % de la fenêtre de cinq heures) et la mémoire libre de la machine (un agent local par tranche de 2 Go, jamais sous 500 Mo, clause 285).

## 9. Ce qui rend ce test plus rapide et plus solide que le LAUF 3

1. **Le banc trouve d'abord.** Les erreurs du scénario, de la conversion et des recettes se trouvent en minutes, sans Chrome ni base. L'écran ne joue qu'un scénario déjà prouvé.
2. **Plus de prose à interpréter.** Un geste dit sa porte, ses valeurs et ce qu'il faut relire ; deux joueurs l'exécutent à l'identique.
3. **Plus de recette aveugle.** Ses ancres sont confrontées au balisage rendu par le banc avant le premier clic.
4. **Plus d'arrêt par les autres fenêtres.** La copie figée ne change pas quand le staging est redéployé ; un correctif entre entre deux jours, par une nouvelle copie figée du paquet livré.
5. **Les contrôles se regroupent.** Bon acteur, double clic, idempotence, audit et motif se jouent dans le même passage ; le mauvais acteur par profil et par écran ; le droit retiré par droit ; la version périmée par module ; le mois clos en une séance.
6. **Un jour se rejoue seul**, depuis son instantané, au banc comme à l'écran.
7. **Un échec nomme sa cause** (session, écran, couche, monde) ; le comparateur nomme sa couche (logique, affichage, serveur, outil, monde).
8. **Le banc reste après le test.** Les 21 jours rejoués au second étage des bancs gardent la justesse des chiffres et des droits à chaque correctif.
9. **Pas un agent par jour.** Le joueur est un programme ; un agent n'intervient que pour instruire un rouge, et seulement dans la limite de la mémoire libre.
10. **La machine respire.** Le banc n'ouvre aucun Chrome ; l'écran tient dans un seul navigateur Playwright, trois contextes au plus en jeu à la fois (clause 198) ; une seule suite complète à la fois, annoncée (clause 387).

## 10. Le volume et la durée

| Ce qui se joue à l'écran | Nombre |
|---|---|
| Gestes de l'histoire, convertis (jours 1 à 14) | environ 1 164, davantage si une phrase se découpe |
| Gestes de la troisième semaine (jours 15 à 21, fin des chantiers, nouvel Auftrag, arrivée et départ) | environ 420, au rythme des jours 9 à 14 |
| Lectures d'aval qu'aucun geste de l'histoire ne fait déjà (transversalité de toutes les fonctions) | environ 700, regroupées par profil et par écran |
| Gestes de non-régression des défauts passés qui ne tombent pas déjà dans l'histoire | à compter en phase B |
| Essais courts ajoutés : mauvais acteur, droit retiré, version périmée | 485, 485, 486 |
| Essais courts ajoutés : mois clos, motif manquant, Rückweg, M2 après la clôture | 150, 118, 121, 337 |
| Essais courts ajoutés : les portes qui sont elles-mêmes un Rückweg (R0) | 180 |
| Lectures de cloche, avis attendus et avis absents (N0) | au plus 249 lectures, regroupées par destinataire et par jour |
| Contrôles joués dans le passage du geste (bon acteur, double clic, idempotence, audit, G0, R2, I0, les 29 autres codes) | sans geste ajouté |
| Lecture finale des deux registres à l'écran sous master | 661 portes, 765 fonctions |
| Total | environ 4 900 pas, et la lecture finale |

Au rythme du LAUF 2 (1 008 pas en une journée de jeu), l'écran demande environ cinq journées de jeu, hors rouges ; deux semaines au lieu de trois en demanderaient environ quatre et demie, parce que les contrôles des portes et les lectures d'aval ne dépendent pas de la durée. C'est une estimation : le jour 1 la vérifie, et le §8 garde l'ordre quoi qu'il arrive. Le banc a une cible, moins d'une heure pour les quatorze jours, mesurée en phase C.

## 11. Les critères de fin

| Critère | Mesure |
|---|---|
| Chaque élément porte deux preuves | Registre de couverture : chaque fonction, porte, vue, écran, onglet, composant et clause de comportement vert au banc ET à l'écran ; exclusions signées seulement |
| Chaque profil a fait tout son travail | La matrice profil par module sans case ouverte, au banc et à l'écran ; chaque soir, la boîte « zu erledigen » de chaque profil traitée ou motivée |
| Toutes les fonctions sont vérifiées en transversalité | 765 sur 765 : amont joué avant, effet relu par chacun de ses lecteurs, au banc et à l'écran ; chaque lien de `LIENS-LAUF-4.json` joué des deux côtés ; la matrice des modules sans case ouverte |
| Les chaînes sont closes | T1 à T17 vertes, maillon par maillon, au banc et à l'écran |
| Les invariants tiennent | Les invariants transversaux du test ultime, chaque soir au banc et aux jalons à l'écran |
| Les défauts passés ne reviennent pas | Chaque défaut consigné (série n, VT2609, VT-LNS, VT10F, audit du LAUF 3) rejoué vert au banc et à l'écran |
| Les portes ont été jouées | `gate-sweep.json` porte les colonnes code, banc et écran : les 5 522 contrôles joués au banc ET à l'écran, chacun avec sa ligne de preuve, 0 rouge ; les 159 portes de lecture lues à l'écran ; le tableau lu à l'écran sous master, porte par porte |
| La Seitenabdeckung est complète | 765 sur 765, deux colonnes vertes, suites mesurées, régénérée depuis les preuves d'écran de ce lauf seulement ; l'écran Diagnose lu sous master, fonction par fonction |
| L'oracle ferme | Au banc chaque soir, à l'écran aux trois jalons et à la fin, 100 % |
| « Même nombre partout » | Zéro écart, au banc entre les rendus et à l'écran entre les écrans |
| Le comparateur est vide | Aucun écart ouvert, en classe A, B, C, I ou M |
| Les deux mondes servent le même paquet | Témoin de build, versions lues sur staging et production |

## 12. Les décisions, prises selon ma recommandation

Prises le 11.10.2026, sur la règle de le propriétaire (clause 482 : « s il ya les decisions a prendre tu les prend selon ton vorschlag »). Chacune porte son motif, pour se défaire en une phrase.

1. **Trois semaines, du jeudi 26.11 au mercredi 16.12.2026**, sur le monde VT2609 du staging, sans donnée nouvelle semée (clause 480). le propriétaire a laissé le choix entre deux et trois semaines (clause 542). Motifs : la troisième semaine est celle où les liens se referment, parce que les sept chantiers semés finissent le 09.12 et que leur fin (Abnahme, Schlussrechnung, retour du Material, Auszug, DATEV) traverse presque tous les modules ; elle laisse vivre décembre après la clôture de novembre (corrections après coup, taux du 01.12, Vormonat) ; c'est la longueur du cahier V10 d'origine, sa forme la plus dense ; et elle coûte peu, environ un dixième de jeu d'écran en plus, parce que les contrôles des portes et les lectures d'aval ne dépendent pas de la durée. Elle s'arrête avant les fêtes, qui fausseraient le plan. L'oracle est re-dérivé par le générateur sur les 21 jours, jamais recopié. Revenir à deux semaines tient en une phrase : le Drehbuch des jours 1 à 14 existe déjà.
2. **L'écran joue sur une copie figée du paquet en ligne.** Le `dist` du paquet servi au J0 (empreinte vérifiée contre les deux mondes) est servi sur la machine sous l'adresse `lauf4.staging.localhost`, qui contient « staging » : `umgebungVonHost` (`src/lib/umgebung.js`) branche alors l'app sur la base du staging, sans rien construire de nouveau. Motif : les déploiements des autres fenêtres n'arrêtent plus la journée, et le paquet joué est octet pour octet celui qui est en ligne. Exception : les gestes qui dépendent des en-têtes du Worker (micro, caméra) ou de l'adresse publique (lien partagé, push) se jouent sur l'adresse du staging, dans une fenêtre sans déploiement annoncée aux autres fenêtres.
3. **Le reliquat du jour 1 du LAUF 3** (les 22 pas de la seconde course, et le Vorschuss de 300 € de M01 écrit par la première) est mesuré en phase E. Ce qui a un Rückweg est défait par lui à l'écran, et compte comme preuve de RÜCKWEG ; le reste est inscrit dans l'oracle avec une note écrite. Motif : ne rien effacer à la main, et ne rien laisser que l'oracle ignore.
4. **Une exclusion n'existe que signée par le propriétaire.** Les trois candidats connus sont joués autrement plutôt qu'exclus : le Werksreset au banc et, à l'écran, sur le monde de démo local qui n'écrit rien au serveur ; l'Austritt sur l'une des deux personnes U310 déjà semées, et non sur M15 qui porte le monde (clause 543 : on utilise ce qui est semé) ; l'embauche de la chaîne T17 se joue par l'app, comme une embauche réelle ; le cleanup VT2609 n'est pas joué ([[donnees-de-test-ne-pas-effacer]]), et il est la seule ligne de la liste à signer, si le propriétaire ne veut pas qu'il soit joué à la toute fin.
5. **Les agents Sonnet et Opus** (clauses 481 et 544) construisent les lots du §8 bis, autant que le quota et la mémoire le permettent : quatorze sessions du cloud, chacune avec ses sous-agents, et sur la machine un agent par tranche de 2 Go libres. Sonnet pour le relevé mécanique, Opus pour le jugement. Ils instruisent aussi les rouges. Le jeu d'écran se joue en série depuis une seule fenêtre. Motif : la mémoire libre de la machine (de 590 à 940 Mo mesurés le 08.10) et la leçon du LAUF 3, où l'agent par jour attendait des processus qu'il ne pouvait pas voir.
6. **Les registres du LAUF 3** (`BEWEIS-2026-11-26.jsonl`, les journaux de voie) sont archivés sous `docs/AUTOPILOT/VT2609/PROBE/LAUF-3-2026-10-09/`. Motif : un registre d'un autre lauf ne doit pas colorer la couverture de celui-ci.
7. **Le banc des 21 jours entre au second étage des bancs** une fois vert. Motif : il est le gardien de la justesse des chiffres et des droits après le test.
8. **L'écran se joue avec Playwright** (question de le propriétaire du 11.10 : « est ce possiste de le faire avec playwright? »). `@playwright/test` entre en dépendance de développement ; le navigateur est le Chrome déjà installé (canal `chrome`), rien n'est téléchargé. Motifs : un contexte par rôle dans un seul navigateur au lieu de trente Chrome, sur une machine qui a de 600 à 900 Mo libres ; l'attente et les assertions qui réessaient, contre les faux rouges du LAUF 3 ; la trace de chaque rouge ; la fausse caméra. Le joueur de l'écran devait de toute façon être réécrit pour lire des gestes en données : c'est le moment de changer d'outil. Le banc reste sous vitest, l'horloge reste celle de la maison, le push reste sur un vrai Chrome (§4.2).
9. **Le cloud et la machine travaillent en même temps** (question de le propriétaire du 11.10 : « la fonction du cloud peut il etre utiliser egalement? », puis clause 544). Le cloud porte tout ce qui ne demande ni compte de test ni base ; la répartition des lots est au §8 bis. Les sessions Claude Code du cloud (deux environnements hébergés disponibles ; le dépôt `Wilyjames/josan-app` est sur GitHub) font la conversion du Drehbuch et le relevé des liens (phase B), plusieurs familles à la fois ; le banc des 21 jours et ses corrections de logique (phase C) ; les suites complètes avant chaque pose. Chacune part de `v2-socle` poussé, travaille sur sa propre branche et la pousse ; je relis et je pose. Motifs : la machine n'a que 600 à 900 Mo libres et le LAUF 3 a été freiné par elle ; le cloud est la seconde machine que la clause 299 demandait pour un parallèle réel, et il continue quand l'ordinateur dort. Après chaque lancement, `git worktree list` doit prouver qu'aucun arbre ne s'est ouvert sur la machine (leçon du 01.10, où des agents « distants » s'étaient ouverts en local). Une session du cloud ne prévient pas quand elle finit : son résultat se lit sur sa branche. Restent sur la machine : la copie figée et le jeu d'écran, parce que les mots de passe des comptes de test vivent dans le coffre DPAPI de cet ordinateur et n'en sortent pas ; les déploiements ; tout geste sur la production. Le jeu d'écran pourra passer au cloud si le propriétaire range lui-même les secrets des comptes de test dans l'environnement du cloud et si l'accès de cet environnement au staging est vérifié : ce choix déplace des identifiants, il lui revient. Ce que dit la documentation (code.claude.com/docs/en/cloud-environments, lue le 11.10) : chaque session a sa propre machine (environ 4 processeurs, 16 Go de mémoire, Ubuntu 24.04), aucune limite de sessions simultanées n'est écrite, elles partagent les limites d'usage du compte ; l'accès réseau par défaut (« Trusted ») est une liste qui ne contient ni `*.supabase.co` ni `*.workers.dev`, ce qui suffit aux phases B et C, qui ne touchent aucune base ; le jeu d'écran demanderait un accès « Custom » avec ces deux hôtes, et des secrets de réseau.

## 13. Ce qui reste à le propriétaire

1. Lire et, s'il le veut, défaire une décision du §12.
2. Signer la liste des exclusions que la phase B lui remet, si elle n'est pas vide.
3. Ce qui touche à la production, aux migrations et aux comptes, comme toujours.

## 14. Les documents de ce lauf, et où ils vivent

| Document | Lieu |
|---|---|
| Ce concept | `docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md` |
| Le Drehbuch structuré | `docs/AUTOPILOT/VT2609/DREHBUCH-LAUF-4.json` |
| Le plan de couverture | `docs/AUTOPILOT/VT2609/DECKUNG-PLAN-LAUF-4.json`, par `deckung-plan.mjs` version 4 |
| Les liens entre modules et leur matrice | `docs/AUTOPILOT/VT2609/LIENS-LAUF-4.json`, par `scripts/v10/lauf4/liens.mjs` |
| La place des scénarios et des défauts passés | `docs/AUTOPILOT/VT2609/HERITAGE-LAUF-4.json` : chaque scénario et chaque défaut, son geste ou son motif |
| Le joueur du banc, le comparateur | `scripts/v10/lauf4/` |
| Les preuves | `BEWEIS-BANC-<jour>.jsonl`, `BEWEIS-<jour>.jsonl`, `VERGLEICH-<jour>.json`, instantanés du banc et de l'écran, sous `docs/AUTOPILOT/VT2609/LAUF-4/` |
| Les registres régénérés | `src/diagnose/seiten-abdeckung.json`, `src/diagnose/gate-sweep.json`, avec leurs colonnes banc et écran |
| Les constats | `docs/AUTOPILOT/VT2609/BEFUNDE.jsonl`, avec la classe du comparateur |
