# Vollunternehmenstest, quatrième lauf : toute l'app rejouée deux fois, au banc et à l'écran, du premier au dernier jour

Écrit le 11.10.2026 sur l'ordre de Wilfrid, en trois messages du même après-midi : « non on doit restructurer ce test et l optimiser..je ne suis pas satisfait », puis « est ce que toutes les fonctions , modules , le seitenabdeckung , le gatesweep eest totalement simulé du debuta la fn? on doit faire ce test de telle en sorte que tout cela soit resimuler au banc et a l ecran du debut a la fin », puis « le test doit retester le gate wsweep et le seitenabdeckung mm a l ecran » (clauses 539, 540 et 541).

Ce document est un concept. Il ne déclare rien de livré. Il remplace la méthode du LAUF 3 (`KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-3-2026-10-08.md`, clauses 479 à 482) et garde ce qui y reste vrai : la demande du 08.10 (tout tester, la transversalité, les interactions, la justesse des chiffres, de la façon la plus optimisée), le monde VT2609 déjà semé sur le staging, aucune donnée nouvelle hors des compléments de mise à jour (clause 480), la fenêtre du 26.11 au 09.12.2026, l'oracle dérivé, les quatorze chaînes T1 à T14 et la règle « même nombre partout » (§6 et §7 du LAUF 3, qui restent la référence de ces deux sujets). Ce qui change, c'est la façon de jouer. Le LAUF 3 prouvait chaque chose une seule fois, « à l'étage qui lui convient » (son §10, point 2). Le LAUF 4 prouve chaque chose deux fois, au banc et à l'écran, dans l'ordre de la vie de l'entreprise.

## 0. Le résumé en dix lignes

1. Tout ce que l'app contient est joué deux fois, au banc puis à l'écran, du jour 1 au jour 14 : les 765 fonctions de la Seitenabdeckung, les 661 portes du Gate Sweep et les 5 522 contrôles de leurs portes d'écriture, les 30 modules qui portent ces portes, les vues, les écrans P5, les onglets du Mitarbeiter, les composants, et les clauses qui décrivent un comportement de l'app.
2. Un geste s'écrit une seule fois, en données et non plus en prose : qui joue, quel jour, à quelle heure, par quelle porte, avec quelles valeurs, ce qu'on doit relire ensuite et où. Les 1 164 gestes en prose du Drehbuch du LAUF 3 sont convertis.
3. Deux joueurs lisent le même geste. Le banc le joue par le code de l'app sur le monde en mémoire, horloge pilotée, sans réseau. L'écran le joue par le profil du rôle, dans Chrome, contre la base du staging.
4. Un comparateur met côte à côte l'oracle, le banc et l'écran, geste par geste. L'endroit où ils divergent désigne la couche fautive : la logique, l'affichage, le serveur, l'outil ou le monde.
5. Le banc passe d'abord, les quatorze jours entiers, à 100 %. Aucun geste ne se joue à l'écran avant. Une erreur de scénario ou de recette se trouve en minutes au banc, au lieu d'heures à l'écran.
6. Le Gate Sweep cesse d'être une lecture du code : chaque contrôle devient un essai réel. Le mauvais rôle essaie, le droit est retiré pendant la session, le mois clos refuse, le double clic n'écrit qu'une fois, le Rückweg remet l'état. Les « sans objet » sont joués aussi, parce que chacun affirme un comportement. Rien de tout cela ne reste au banc seulement : le Gate Sweep et la Seitenabdeckung sont rejoués entiers à l'écran (clause 541).
7. À l'écran, un geste interdit se tente deux fois : par l'interface (l'action absente, ou refusée avec son motif) et par la base avec la session du profil (la base doit refuser). C'est là que se cachent les fuites du genre de la paie ouverte au Statistiker (fermée le 09.10 par la migration 20261009150000).
8. L'écran joue sur une copie figée du paquet en ligne, servie sur la machine sous une adresse qui contient « staging » et branchée sur la base du staging : les déploiements des autres fenêtres n'arrêtent plus la journée.
9. Chaque jour se ferme par un instantané du monde, pris en lecture seule, au banc et à l'écran : un jour se rejoue sans rejouer ceux d'avant.
10. Le test est fini quand chaque élément porte deux preuves vertes, quand l'oracle ferme au banc et à l'écran, et quand le comparateur n'a plus un seul écart ouvert. Les décisions sont prises au §12, selon ma recommandation (clause 482).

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

Ce que mesuraient les deux registres que Wilfrid nomme :

1. **La Seitenabdeckung** (`src/diagnose/seiten-abdeckung.json`, 08.10) : 765 fonctions, dont 469 tirées de l'Abbildung sur ses 191 pages et 296 d'une seconde source ; 697 PASS, 15 FAIL, 11 sautées, 42 « braucht Staging ». Ses tours (bloc BE) ont été joués sur le staging, mais chaque fonction pour elle-même, jamais enchaînée dans la vie de l'entreprise. Les suites d'une fonction (Rückweg, mois clos, avis, Verlauf) y sont écrites comme ce que le document attend ; pour 296 fonctions, la colonne dit « nicht gemessen ».
2. **Le Gate Sweep** (`src/diagnose/gate-sweep.json`, 10.10) : 661 portes, 502 d'écriture et 159 de lecture, dans 30 modules ; sur les portes d'écriture, 4 039 contrôles verts, 0 rouge, 1 483 « sans objet » avec un code de motif. Son banc le dit lui-même (`src/__tests__/gate-sweep.test.js`) : il mesure « ce qui est ÉCRIT, pas ce qui est vrai à l'exécution », et son vert est « une preuve textuelle, pas une quittance de comportement ». À l'écran, une seule sonde (`rz-master-gate-sweep`) lit le tableau du master. Aucune porte n'a jamais été jouée, ni au banc ni à l'écran.

Les quatre causes de l'échec du LAUF 3, dans l'ordre de leur poids :

1. **Le scénario était en prose.** Un geste du Drehbuch était une phrase (« T12 ② La bande « Josan denkt mit » est présente sur tous les écrans… ») qu'une recette devait interpréter. Rien ne pouvait le jouer sans navigateur, donc rien ne pouvait le vérifier avant l'écran.
2. **L'écran était le premier endroit où le scénario s'exécutait.** Toutes les erreurs du test (recettes écrites sans lire leur composant, heure d'été en dur, sélecteurs devenus JosanWahl, plan relu en colonnes après la refonte en lignes, horloge contre garde de session) se découvraient une par une, à la vitesse de l'écran.
3. **Le test jouait sur un sol qui bouge.** Chaque déploiement d'une autre fenêtre arrêtait la journée de 30 à 40 minutes (accord du 09.10), et le lot 532 a changé la forme du staging sous le monde du test.
4. **Chaque chose n'était prouvée qu'une fois.** Les portes au banc seulement, et par lecture ; les fonctions à l'écran seulement, chacune isolément.

Ce qu'on garde du LAUF 3, sans le refaire : le monde VT2609 sur le staging et son J0 (TÜV, Projekte B01 à B07, octobre clos) ; `welt.js`, `kalender.js`, `messung.js` et l'oracle dérivé ; l'inventaire `scripts/v10/kampagne/app-struktur.mjs` ; les ancres ; les recettes auditées (788 fichiers sous `scripts/v10/schirm/proben/`) ; `spielen.mjs`, `tag.mjs`, le pool et l'horloge corrigée ; les quatorze chaînes et le tableau « même nombre partout ».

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
3. **Plus de motif de confort.** Dans le LAUF 3, 336 éléments n'avaient qu'un motif (121 « processus », 192 « partie d'un autre », 16 exclus, 7 « banc »). Ici, « partie d'un autre » n'est permis que si le geste de l'autre élément lit aussi celui-ci par son ancre ; le motif « banc » n'existe plus ; un élément exclu l'est par une liste que Wilfrid signe, chaque ligne avec son motif (§12, décision 4).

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
| `text` | la phrase d'intention, gardée de la prose | « M03 confirme sa Schicht du jour » |

D'où viennent les gestes :

1. **La conversion des 1 164 gestes en prose** du Drehbuch v3 (`DREHBUCH-14-TAGE.json`, du 26.11 au 09.12 : 125, 125, 124, 124, 124, 89, 55, 87, 49, 52, 57, 48, 46, 59). Chaque phrase donne un ou plusieurs gestes structurés ; sa prose reste dans `text`.
2. **Les gestes de contrôle**, engendrés depuis `gate-sweep.json` : pour chaque porte d'écriture et chaque contrôle, un essai placé au premier jour où l'objet de la porte existe dans le monde (le banc le sait), les essais de mois clos après la clôture de novembre du 03.12, le Rückweg le jour même ou le lendemain.
3. **Les gestes de couverture** : tout élément de l'inventaire qu'aucun geste ne couvre en reçoit un. `deckung-plan.mjs` passe en version 4 et refuse le départ tant qu'un élément n'a pas de geste.
4. **Le banc juge la conversion.** Un geste structuré que le banc ne sait pas jouer est un défaut de conversion, trouvé en secondes.

## 4. Deux joueurs, un comparateur

### 4.1 Le joueur du banc

Un banc vitest, `scripts/v10/lauf4/banc-spielen.test.js`, sur le monde en mémoire (MEM, aucun réseau) et l'horloge pilotée (`vi.useFakeTimers`, l'heure posée à `uhr` avant chaque geste) :

1. Il bâtit le monde au J0 avec ce qui existe (`weltBauen`, `kalenderSpielen` jusqu'au 25.11), sans rien recopier.
2. Pour chaque geste, dans l'ordre : il appelle la porte sous le rôle de l'acteur, note « accepté » ou « refusé » avec le motif, joue les contrôles du geste (§5), relit les valeurs par les lecteurs de `messung.js`, puis rend l'écran du rôle en balisage statique (`react-dom/server`, l'usage de la maison dans 211 bancs) et y vérifie les ancres et les valeurs de `lesen`.
3. Il écrit `BEWEIS-BANC-<jour>.jsonl` et l'instantané `SCHNAPPSCHUSS-BANC-<jour>.json`.
4. Il juge l'oracle chaque soir, et pas seulement aux trois jalons : au banc, la mesure ne coûte rien.
5. Une fois vert, il entre au second étage des bancs ([[bancs-deux-etages]]) : chaque correctif posé ensuite rejoue les quatorze jours, et une régression de chiffre ou de droit se voit le jour où elle arrive, pas au prochain lauf.

### 4.2 Le joueur de l'écran

`tag.mjs` et `spielen.mjs` lisent `DREHBUCH-LAUF-4.json` au lieu de la prose. Chaque geste appelle sa recette avec `eingabe` ; la recette lit les ancres de `lesen`. Deux changements :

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
3. **Le banc juge l'oracle chaque soir.** Les jalons du 30.11, du 05.12 et du 09.12 restent ceux de l'écran.

## 8. Le déroulé, en sept phases

Chaque phase a une porte de sortie, et la suivante ne commence pas avant.

| Phase | Ce qu'elle fait | Sa porte de sortie |
|---|---|---|
| A. Le socle | Poser sur `v2-socle` ce que le LAUF 3 a laissé hors du socle, qui ne touche que `scripts/` et `docs/` : `l3-diag-401` (l'horloge contre le garde de session), `l3-tag-2026-11-26` et `l3-tag2-2026-11-26`, les audits des lots 1, 4, 9 et 10 | Suite complète verte sur la tête du socle |
| B. Le Drehbuch structuré | Conversion des 1 164 gestes, gestes de contrôle, gestes de couverture ; `deckung-plan.mjs` version 4 | Zéro élément sans geste ; liste des exclusions remise à Wilfrid |
| C. Le banc des quatorze jours | `banc-spielen`, instantanés, oracle chaque soir ; les défauts de logique corrigés ici et livrés par la chaîne habituelle | 100 % au banc, oracle fermé chaque soir, 5 522 contrôles joués |
| D. L'écran à blanc | Recettes branchées sur le Drehbuch, ancres confrontées au balisage du banc, copie figée servie (§12, décision 2), profils connectés sur son adresse, passage à blanc qui ouvre chaque écran et lit chaque ancre sans rien écrire | Zéro ancre manquante, zéro recette sans geste |
| E. Le J0 relu | Diagnose D0 en lecture seule ; relecture des tables du lot 532 contre l'objet KV ; le reliquat du jour 1 du LAUF 3 traité (§12, décision 3) | Le staging égale l'instantané du banc au J0 |
| F. Les quatorze jours à l'écran | Jour par jour, sur la copie figée ; comparateur après chaque jour ; un rouge se corrige le jour même et le jour se rejoue depuis son instantané | Comparateur sans écart ouvert pour le jour, avant d'ouvrir le suivant |
| G. La fin | Seitenabdeckung et Gate Sweep régénérés avec leurs colonnes banc et écran ; oracle ; bilan ; BEFUNDE ; KAMPAGNE ; le paquet sorti du lauf livré par la chaîne habituelle, le même sur les deux mondes | Les critères du §11 |

## 9. Ce qui rend ce test plus rapide et plus solide que le LAUF 3

1. **Le banc trouve d'abord.** Les erreurs du scénario, de la conversion et des recettes se trouvent en minutes, sans Chrome ni base. L'écran ne joue qu'un scénario déjà prouvé.
2. **Plus de prose à interpréter.** Un geste dit sa porte, ses valeurs et ce qu'il faut relire ; deux joueurs l'exécutent à l'identique.
3. **Plus de recette aveugle.** Ses ancres sont confrontées au balisage rendu par le banc avant le premier clic.
4. **Plus d'arrêt par les autres fenêtres.** La copie figée ne change pas quand le staging est redéployé ; un correctif entre entre deux jours, par une nouvelle copie figée du paquet livré.
5. **Les contrôles se regroupent.** Bon acteur, double clic, idempotence, audit et motif se jouent dans le même passage ; le mauvais acteur par profil et par écran ; le droit retiré par droit ; la version périmée par module ; le mois clos en une séance.
6. **Un jour se rejoue seul**, depuis son instantané, au banc comme à l'écran.
7. **Un échec nomme sa cause** (session, écran, couche, monde) ; le comparateur nomme sa couche (logique, affichage, serveur, outil, monde).
8. **Le banc reste après le test.** Les quatorze jours rejoués au second étage des bancs gardent la justesse des chiffres et des droits à chaque correctif.
9. **Pas un agent par jour.** Le joueur est un programme ; un agent n'intervient que pour instruire un rouge, et seulement dans la limite de la mémoire libre.
10. **La machine respire.** Le banc n'ouvre aucun Chrome ; l'écran en ouvre trois au plus (clause 198) ; une seule suite complète à la fois, annoncée (clause 387).

## 10. Le volume et la durée

| Ce qui se joue à l'écran | Nombre |
|---|---|
| Gestes de l'histoire, convertis | environ 1 164, davantage si une phrase se découpe |
| Essais courts ajoutés : mauvais acteur, droit retiré, version périmée | 485, 485, 486 |
| Essais courts ajoutés : mois clos, motif manquant, Rückweg, M2 après la clôture | 150, 118, 121, 337 |
| Essais courts ajoutés : les portes qui sont elles-mêmes un Rückweg (R0) | 180 |
| Lectures de cloche, avis attendus et avis absents (N0) | au plus 249 lectures, regroupées par destinataire et par jour |
| Contrôles joués dans le passage du geste (bon acteur, double clic, idempotence, audit, G0, R2, I0, les 29 autres codes) | sans geste ajouté |
| Lecture finale des deux registres à l'écran sous master | 661 portes, 765 fonctions |
| Total | environ 3 800 pas, et la lecture finale |

Au rythme du LAUF 2 (1 008 pas en une journée de jeu), l'écran demande près de quatre journées de jeu, hors rouges. C'est une estimation : le jour 1 la vérifie, et le §8 garde l'ordre quoi qu'il arrive. Le banc a une cible, moins d'une heure pour les quatorze jours, mesurée en phase C.

## 11. Les critères de fin

| Critère | Mesure |
|---|---|
| Chaque élément porte deux preuves | Registre de couverture : chaque fonction, porte, vue, écran, onglet, composant et clause de comportement vert au banc ET à l'écran ; exclusions signées seulement |
| Les portes ont été jouées | `gate-sweep.json` porte les colonnes code, banc et écran : les 5 522 contrôles joués au banc ET à l'écran, chacun avec sa ligne de preuve, 0 rouge ; les 159 portes de lecture lues à l'écran ; le tableau lu à l'écran sous master, porte par porte |
| La Seitenabdeckung est complète | 765 sur 765, deux colonnes vertes, suites mesurées, régénérée depuis les preuves d'écran de ce lauf seulement ; l'écran Diagnose lu sous master, fonction par fonction |
| L'oracle ferme | Au banc chaque soir, à l'écran aux trois jalons et à la fin, 100 % |
| « Même nombre partout » | Zéro écart, au banc entre les rendus et à l'écran entre les écrans |
| Le comparateur est vide | Aucun écart ouvert, en classe A, B, C, I ou M |
| Les deux mondes servent le même paquet | Témoin de build, versions lues sur staging et production |

## 12. Les décisions, prises selon ma recommandation

Prises le 11.10.2026, sur la règle de Wilfrid (clause 482 : « s il ya les decisions a prendre tu les prend selon ton vorschlag »). Chacune porte son motif, pour se défaire en une phrase.

1. **La fenêtre et le monde ne changent pas** : du 26.11 au 09.12.2026, le monde VT2609 du staging, aucune donnée nouvelle (clause 480). Motif : la restructuration porte sur la méthode, et le J0 du LAUF 3 a été vérifié vert.
2. **L'écran joue sur une copie figée du paquet en ligne.** Le `dist` du paquet servi au J0 (empreinte vérifiée contre les deux mondes) est servi sur la machine sous l'adresse `lauf4.staging.localhost`, qui contient « staging » : `umgebungVonHost` (`src/lib/umgebung.js`) branche alors l'app sur la base du staging, sans rien construire de nouveau. Motif : les déploiements des autres fenêtres n'arrêtent plus la journée, et le paquet joué est octet pour octet celui qui est en ligne. Exception : les gestes qui dépendent des en-têtes du Worker (micro, caméra) ou de l'adresse publique (lien partagé, push) se jouent sur l'adresse du staging, dans une fenêtre sans déploiement annoncée aux autres fenêtres.
3. **Le reliquat du jour 1 du LAUF 3** (les 22 pas de la seconde course, et le Vorschuss de 300 € de M01 écrit par la première) est mesuré en phase E. Ce qui a un Rückweg est défait par lui à l'écran, et compte comme preuve de RÜCKWEG ; le reste est inscrit dans l'oracle avec une note écrite. Motif : ne rien effacer à la main, et ne rien laisser que l'oracle ignore.
4. **Une exclusion n'existe que signée par Wilfrid.** Les trois candidats connus sont joués autrement plutôt qu'exclus : le Werksreset au banc et, à l'écran, sur le monde de démo local qui n'écrit rien au serveur ; l'Austritt sur une personne que le test crée lui-même au jour 2 (la création est elle-même une fonction à prouver), et non sur M15 qui porte le monde ; le cleanup VT2609 n'est pas joué ([[donnees-de-test-ne-pas-effacer]]), et il est la seule ligne de la liste à signer, si Wilfrid ne veut pas qu'il soit joué à la toute fin.
5. **Les agents** (clause 481) servent à la conversion de la phase B, par familles de gestes, deux Opus au plus à la fois, chacun dans son worktree, jugés par le banc ; et à l'instruction d'un rouge. Le jeu d'écran se joue en série depuis une seule fenêtre. Motif : la mémoire libre de la machine (de 590 à 940 Mo mesurés le 08.10) et la leçon du LAUF 3, où l'agent par jour attendait des processus qu'il ne pouvait pas voir.
6. **Les registres du LAUF 3** (`BEWEIS-2026-11-26.jsonl`, les journaux de voie) sont archivés sous `docs/AUTOPILOT/VT2609/PROBE/LAUF-3-2026-10-09/`. Motif : un registre d'un autre lauf ne doit pas colorer la couverture de celui-ci.
7. **Le banc des quatorze jours entre au second étage des bancs** une fois vert. Motif : il est le gardien de la justesse des chiffres et des droits après le test.

## 13. Ce qui reste à Wilfrid

1. Lire et, s'il le veut, défaire une décision du §12.
2. Signer la liste des exclusions que la phase B lui remet, si elle n'est pas vide.
3. Ce qui touche à la production, aux migrations et aux comptes, comme toujours.

## 14. Les documents de ce lauf, et où ils vivent

| Document | Lieu |
|---|---|
| Ce concept | `docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md` |
| Le Drehbuch structuré | `docs/AUTOPILOT/VT2609/DREHBUCH-LAUF-4.json` |
| Le plan de couverture | `docs/AUTOPILOT/VT2609/DECKUNG-PLAN-LAUF-4.json`, par `deckung-plan.mjs` version 4 |
| Le joueur du banc, le comparateur | `scripts/v10/lauf4/` |
| Les preuves | `BEWEIS-BANC-<jour>.jsonl`, `BEWEIS-<jour>.jsonl`, `VERGLEICH-<jour>.json`, instantanés du banc et de l'écran, sous `docs/AUTOPILOT/VT2609/LAUF-4/` |
| Les registres régénérés | `src/diagnose/seiten-abdeckung.json`, `src/diagnose/gate-sweep.json`, avec leurs colonnes banc et écran |
| Les constats | `docs/AUTOPILOT/VT2609/BEFUNDE.jsonl`, avec la classe du comparateur |
