# LAUF 4 · K2 · le jeu des jours au banc (phase C, première tentative)

Tête `77c7f4acf`, thermomètre d'entrée `JOUBAR-TABELLE.json` (mesuré le 12.10 à 11 h 15 sur `048ddd50e`). Un jour par processus (clause 285), horloge posée à l'heure de chaque geste (leçon R17), aucune base, aucun navigateur, aucun déploiement. Preuves par jour sous `LAUF-4/` (`BEWEIS-BANC-<jour>.jsonl`, `SCHNAPPSCHUSS-BANC-<jour>.json`, `VERGLEICH-<jour>.json`) ; tableau par jour sous `RAPPORTS/JOURS-BANC/<jour>.json` ; joueur appelé par `src/__tests__/lauf4/banc-jourjeu.test.js`.

Les classes sont celles du comparateur. Sans témoin d'écran un écart ne peut valoir que **A** (la logique) ou **M** (le monde) ; mon joueur y ajoute ses propres verdicts quand le geste n'arrive pas jusqu'à l'oracle (FAIL, MONDE, NICHT_SPIELBAR, FEHLER), et c'est ce mot-là que le tableau porte.

## La porte 1 de la phase F : la classe A instruite (tête `2fc36a669`)

Modèle : **Opus 5** (clause 548). Socle fusionné, pas rebasé, comme l'état du test l'a demandé. La cible annoncée était « aucune classe A ». Elle n'est pas atteinte, et ce document dit exactement ce qui la retient, mesure par mesure.

### Le fait qui change tout : je ne jouais qu'un tiers du banc

**Mon joueur filtrait avec le juge de l'ÉCRAN.** Le thermomètre de F2 compte les gestes jouables À L'ÉCRAN, et j'avais pris ce compte pour mon filtre. Or les causes de ce juge parlent de l'écran : « aucune recette », « essai interdit sans ancre », « schirm illisible ». Le banc, lui, n'a besoin ni de recette ni d'ancre : il a besoin d'une porte et d'un monde, et sa propre déclaration est `banc.spielbar`. Mesure : **6 752 gestes sont jouables au banc** (les 484 autres sont ceux que le Drehbuch déclare lui-même injouables ici), contre 2 256 à l'écran. K3 l'a vu de son côté en comptant 5 175 gestes sans aucune ligne au banc. C'était une faute de raisonnement de ma part, et le compte rendu de la première tentative portait déjà la question sans que je tire la conclusion.

| jour | joués | verts | écarts | ms |
|---|---|---|---|---|
| 2026-11-26 | 900 | 385 | 515 | 51019 |
| 2026-11-27 | 495 | 186 | 309 | 28170 |
| 2026-11-28 | 726 | 289 | 437 | 48785 |
| 2026-11-29 | 700 | 303 | 397 | 54636 |
| 2026-11-30 | 661 | 209 | 452 | 59663 |
| 2026-12-01 | 211 | 72 | 139 | 21225 |
| 2026-12-02 | 193 | 63 | 130 | 18196 |
| 2026-12-03 | 443 | 134 | 309 | 231042 |
| 2026-12-04 | 573 | 246 | 327 | 492110 |
| 2026-12-05 | 205 | 82 | 123 | 70144 |
| 2026-12-06 | 247 | 100 | 147 | 155415 |
| 2026-12-07 | 219 | 69 | 150 | 166647 |
| 2026-12-08 | 204 | 66 | 138 | 153905 |
| 2026-12-09 | 218 | 106 | 112 | 194687 |
| 2026-12-10 | 115 | 44 | 71 | 79339 |
| 2026-12-11 | 127 | 34 | 93 | 67272 |
| 2026-12-12 | 78 | 32 | 46 | 49391 |
| 2026-12-13 | 72 | 34 | 38 | 25145 |
| 2026-12-14 | 109 | 38 | 71 | 47726 |
| 2026-12-15 | 115 | 37 | 78 | 58751 |
| 2026-12-16 | 131 | 31 | 100 | 49328 |
| 2026-12-24 | 1 | 0 | 1 | 215 |
| 2026-12-25 | 1 | 0 | 1 | 197 |
| 2026-12-26 | 1 | 0 | 1 | 192 |
| 2026-12-31 | 1 | 0 | 1 | 188 |
| 2027-01-04 | 2 | 0 | 2 | 2354 |
| 2027-01-06 | 3 | 0 | 3 | 6813 |
| 2027-01-07 | 1 | 0 | 1 | 3542 |
| **total** | **6752** | **2560** | **4192** | **2136097** |

Verdicts du banc : PASS 2 560, FAIL 2 488, MONDE 930, FEHLER 575, NICHT_SPIELBAR 199. Le banc joue donc trois fois plus de gestes qu'avant, et rend trois fois plus de verts (830 → 2 560).

### Les trois fautes de mon outil que l'instruction a trouvées

1. **La citation d'oracle n'était pas découpée** (`vergleich.mjs`). Le comparateur passait « orakel.json#lohnJeMonat.2026-11 » entière à `pfadLesen`, qui découpe sur `[./]` : il cherchait `orakel.orakel`. Mesure refaite ici : la citation entière rend `{ gefunden: false }`, le chemin seul rend `{ gefunden: true, wert: 43605.48 }`, le soll exact. **La prudence que le correctif d'une ligne n'avait pas** : sur les 65 citations du Drehbuch, 64 nomment `orakel.json` mais UNE nomme `src/diagnose/gate-sweep.json`. Couper aveuglément avant le `#` ferait lire « summe.rot » DANS l'oracle et l'accuserait d'un manque une seconde fois. On lit donc le document, puis le chemin, et une citation vers un autre document laisse l'attendu à la valeur écrite.

2. **Mes deux outils se contredisaient sur les valeurs, et c'est la faute la plus lourde.** Le joueur écrit `fuerEcran: true` quand le geste cite une valeur sans nommer l'écran qui la montre, et laisse le geste PASS : « je n'ai rien à chiffrer ici ». Le comparateur lisait `wert: null` et prononçait une classe A, « la logique, le banc diffère de l'oracle ». **1 307 lignes accusaient une divergence là où aucune valeur n'avait été lue.** La classe de ce qui attend un témoin est OFFEN, et c'est écrit dans ma propre table. Résultat mesuré : la famille « la valeur diffère » tombe de **1 307 à 8**, ce qui confirme au passage la mesure de K3 (zéro ligne où l'oracle et le banc portent tous deux une valeur, et différente).

3. **Un refus porte son libellé ET sa raison, et je jetais la raison.** Deux modules enveloppent le refus de la garde de matrice dans leur vocabulaire (`nichtkonformitaeten.js:896`, `dokument/ablage.js:1986`) : le libellé devient générique, mais la phrase précise de `torWache` voyage sous `grund`. Mon lecteur d'issue ne prenait que le libellé. J'ai vérifié que la matrice refuse bien (`darfSchreiben` faux pour les quatre cas testés), donc que la phrase attendue par K10 est celle que la maison dit. Le motif porte maintenant les deux formulations. Et un **gabarit dans une citation est un trou** : un geste qui cite « Büro-Monat {monat} ist bereits geschlossen. » cite JUSTE, et le reste de la phrase est pris au mot (« bereits » manquant reste un rouge).

Les quatre corrections sont tenues par neuf témoins neufs dans `banc-vergleich.test.js` (69 cas), dont un qui vérifie qu'une valeur `fuerEcran` sur un geste NON vert ne masque rien.

### Ce qui retient encore la porte : la classe A en 2 495 lignes, par cause

| sous-motif de la classe A | lignes | à qui |
|---|---|---|
| ① l'oracle attend un résultat, la porte en rend un autre | 1 273 | le geste et K3 |
| ⑤ fourre-tout : le banc juge le geste FAIL | 1 213 | partagé, détail ci-dessous |
| ④ la valeur diffère : oracle contre banc | **2** | à moi, nommées ci-dessous |

Le fourre-tout ⑤ se décompose, et il mélange trois choses qui ne se confondent pas : **505** refus au mauvais motif (le geste cite une phrase que l'app ne dit pas, ou la porte refuse plus tôt pour une autre raison), **518** contrôles du paragraphe 5 en échec (dont 161 DOUBLE CLICK, 75 AUDIT, 50 MISSING REASON, 42 STALE VERSION, 35 NOTIFICATION, 14 WRONG ACTOR : ce sont les défauts de l'app, déjà consignés pour les plus lourds), et **191** relectures qui ne retrouvent pas leur valeur.

**Une remarque de méthode, et elle est à l'état du test.** La classe A dit « la logique : le banc diffère de l'oracle » (table `KLASSEN`). Son cinquième sous-motif est un fourre-tout qui y range TOUT verdict non vert du banc, y compris un DOUBLE CLICK qui double une cloche ou un AUDIT muet. Ces 518 lignes sont des défauts de l'app, mais elles ne sont pas « le banc diffère de l'oracle » : elles sont ce que les onze contrôles ont trouvé. Tant qu'elles comptent en A, « aucune classe A » signifie « aucun défaut de l'app », ce qu'aucun lot ne peut livrer en jouant des gestes. Je ne change pas la table des classes de ma seule initiative : je mesure, je sépare dans ce tableau, et l'arbitrage est au test.

### Les lignes où l'oracle et le banc portent vraiment deux valeurs : 8, puis 2

Elles étaient huit, et **six étaient un défaut net de mon lecteur du carburant** : l'oracle cite le montant du BELEG (le ticket : 250, 300, 200 €) et je rendais celui de la DEMANDE (300, 400, 230 €). Les deux chiffres sont justes, ce sont deux choses, et leur différence est tout le sujet du module (elle fait le Lohnabzug). Le Leitstand affiche les deux lignes ; mon lecteur en rend donc deux désormais, chacune avec son montant. Une subtilité a demandé une seconde mesure : tant que la ligne de la DEMANDE gardait le montant du ticket dans ses champs, les deux se concurrençaient et la mauvaise gagnait. Les sept Tankbelege du 27.11 passent maintenant au centime.

**Il en reste DEUX, et elles sont à moi** : `2026-11-27|mitarbeiter|vorschuss-antrag|M07` (oracle 250,00 €) et `2026-11-30|mitarbeiter|vorschuss-antrag|M12` (oracle 150,00 €). La porte accepte (« ok »), mais l'écran des Anträge ne montre qu'UNE ligne pour cet homme et elle ne porte pas le montant. Mon lecteur `antr` lit les deux registres (les absences et les autres demandes) : il faut mesurer lequel des deux porte cette ligne, et pourquoi le Vorschuss déposé n'y est pas. C'est la prochaine mesure, et je ne l'avance pas sans l'avoir faite.

### Les deux dernières : mesurées, et c'était l'argent qui ne se rencontrait pas (13.10.2026)

La mesure est faite, et M4 avait visé juste dans ses pistes sans trancher : c'est bien un écart de forme sur le montant, et il est dans MON lecteur. La porte reçoit le montant (mon adaptateur passe `betrag: eingabe.betrag`, et `antragFehler` (logic.js:346) refuserait sans lui, « Betrag angeben »). La demande est donc écrite, avec ses 250 €. Ce qui échouait est la RENCONTRE des deux écritures de l'argent.

Le Drehbuch écrit l'argent comme l'écran l'écrit, par `euro()` (src/lib/format.js:145) : « 250,00 € ». La maison le garde en nombre : `betrag: 250`. Et mon chercheur de ligne (`zeileSuchen`) découpait l'attendu en morceaux de texte sur la virgule : « 250,00 € » devenait « 250 » ET « 00 € », morceau que rien ne porte, donc aucune ligne ne gagnait jamais. L'app affichait bien le montant (`MaSonstigeAntraege.jsx:425` le rend dès que `a.betrag != null`, sans condition de statut, comme M4 l'avait lu) : c'est moi qui ne savais pas le lire.

La correction n'est pas un emplâtre sur ces deux gestes, parce que le défaut ne l'était pas : **le Drehbuch porte 213 valeurs de la forme « 1,00 € » contre 1 001 nombres bruts**, et les deux formes doivent se rencontrer. Un montant se compare donc maintenant AU CENTIME et non par sous-chaîne (« 25 » vit dans « 250 », et un texte ne le sait pas) : `alsGeld` reconnaît la forme monnaie (« 250,00 € », « 1.250,50 € », « 250 € ») et seulement elle, un nombre nu n'étant PAS un montant ici, faute de quoi le « 3 » d'un compte de lignes se comparerait au centime contre un prix. Quand aucune ligne ne porte la somme attendue, le lecteur dit maintenant les montants qu'il a VUS, comme il disait déjà les états vus.

Deux témoins neufs dans `banc-spielen.test.js` le tiennent : les formes que `alsGeld` accepte et celles qu'il refuse, puis un Vorschuss de 250 déposé par la porte et relu sous « 250,00 € », avec le rouge instruit quand on lui demande 999,00 €.

### Ce que la famille triée par M4 est devenue, mesuré ligne à ligne (13.10.2026)

M4 a instruit 787 écarts de classe A (755 « oracle X, banc null » et 32 « chemin d'oracle mal cité ») sur le socle `3b96d032b`, et a conclu que 785 des 787 étaient mon comparateur, « zéro vraie absence de l'app prouvée à ce stade ». J'ai rejoué sa question sur mes 28 jours d'aujourd'hui, en reprenant ses 285 groupes et les 221 familles de gestes qu'ils nomment.

Sur le LIBELLÉ, M4 a raison et sa mesure est juste : la famille « banc null » de ces groupes tombe à 2 occurrences (celles ci-dessus), et son diagnostic des deux bugs de `vergleich.mjs` était exact. Deux précisions de méthode, que je dois à la table.

D'abord, son dénombrement et le mien ne portent pas sur le même ensemble, et l'écart n'est pas une erreur de l'un des deux : M4 a lu des VERGLEICH où le banc ne jouait que 2 256 gestes (je filtrais avec le juge de l'écran), les miens en portent 6 752. En rejouant l'ANCIEN comparateur sur mes preuves d'aujourd'hui, je compte 1 271 « banc null », dont 587 tombent en OFFEN par la règle `fuerEcran` et 684 restent en classe A.

Ensuite, et c'est ce qui change la conclusion : ces 684 ne sont pas des absences du banc, et ce ne sont pas non plus des bugs de comparateur. **Le banc juge ces gestes FAIL, et l'ancien libellé « banc null » masquait POURQUOI** : un geste qui a échoué n'a lu aucune valeur, donc le comparateur ne voyait qu'un `null`. Leur vrai motif, maintenant visible : DOUBLE CLICK 156, AUDIT 78, motif de refus 76, relecture 66, STALE VERSION 42, NOTIFICATION 37.

Voici donc ce que sont, aujourd'hui, TOUS les gestes des 221 familles de la table de M4, sur les 28 jours.

| état aujourd'hui | gestes |
|---|---|
| classe A | 320 |
| OFFEN (le témoin manque encore) | 349 |
| classe M (le monde) | 380 |
| classe I (l'outil) | 106 |

Et la classe A qui reste, par nature : **171 contrôles en échec, 117 relectures en échec, 17 motifs de refus, 13 autres, 2 valeurs** (les deux corrigées ci-dessus).

La phrase « zéro vraie absence de l'app prouvée » est donc vraie de la famille « banc null » et fausse de la classe A de ces familles : une fois le libellé trompeur retiré, les mêmes gestes reviennent comme contrôles en échec, c'est-à-dire exactement les candidats défauts d'app. Ce n'est pas un désaccord avec le triage de M4, c'est sa suite : il avait écrit lui-même que « certains pourraient basculer » au second passage. Ils ont basculé, et ils sont 320.

### Ce que je n'ai PAS encore mesuré, et pourquoi (13.10.2026)

La règle du centime est tenue par ses deux témoins, joués et verts. Ce qui n'est PAS mesuré est son effet sur les 28 jours : le rejeu de la chaîne n'a pas pu tourner. J'ai fusionné le socle `0e7437f88`, lancé `npm ci` pour les dépendances fraîches, et l'installation a échoué : le verrou du dépôt épingle `xlsx` sur `https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz` (package.json:41), hôte que la politique réseau de cet environnement refuse (403 au CONNECT, deux fois, hôte nommé par la passerelle). `npm ci` vide `node_modules` avant d'installer : il est donc vide, et aucun banc ne tourne plus ici, pas seulement les miens. Le registre npm lui-même passe, c'est ce seul hôte qui est fermé, et le paquet n'existe à cette version nulle part ailleurs (SheetJS ne publie plus sur le registre depuis la 0.18.5).

C'est ma faute et je la nomme : l'environnement fonctionnait avant ce `npm ci`, et j'ai lu son code de retour à travers un tube, donc j'ai cru l'installation réussie alors que le tube rendait le code de `tail`. Les chiffres de ce rapport restent ceux de la chaîne complète jouée sur le socle `2fc36a669`, poussée en `efc3954e4` : ils sont mesurés, et les preuves du disque sont bien celles de ce commit (rien de la tentative avortée n'a été écrit, les 28 jours ont tous échoué au démarrage de vitest).

Il reste donc à rejouer la chaîne des 28 jours dès que les dépendances se réinstallent, pour mesurer ce que la règle du centime fait des 2 valeurs restantes et des 117 relectures en échec, dont une part lit peut-être de l'argent.
