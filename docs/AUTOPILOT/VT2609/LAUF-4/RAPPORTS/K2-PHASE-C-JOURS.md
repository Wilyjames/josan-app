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
