# RAPPORT W7 — Tous les Mitarbeiter classés par fonction, puis la cellule filtre (Wortlaut 259, 372)

Agent Opus 5, arbre `worktree-wf_e99eb3be-59e-1`, tête `25c13890`, fusionné dans v2-socle le 30.09.2026 (556578e3). L agent a été coupé par le plafond de dépense AVANT d écrire son rapport : ce dossier est compilé par l intégrateur à partir de ses messages de commit, mot pour mot, et de la mesure de ses bancs sur la tête fusionnée. Rien ici n est de la main de l agent au-delà de ses commits.

## Les commits de l agent, dans l ordre

### 8f189e71 — WIP W3 — le noyau de la liste des noms et son champ, à reprendre, pas à refaire

LE FAIT. En tapant un nom dans le Kasten, la maison faisait trois fautes que
le propriétaire nomme dans la clause 241 : la liste ne proposait pas le nom
correspondant, la frappe ne passait pas, et le blur criait une erreur sur un
nom qu'on était en train d'écrire ou qu'on avait écrit dans l'autre ordre.

LA CAUSE. La proposition venait d'une datalist NATIVE (App.jsx l.8277,
k2-manames), qui ne filtre que par préfixe de la chaîne entière, ne s'ouvre
pas au doigt, et ne distingue pas deux homonymes. En face, setP (l.6341)
retournait SEC sur un préfixe de nom connu — la cellule ne recevait rien
pendant toute la frappe — et nameEntgangen (l.6411) jetait un toast rouge au
blur. Les trois tenaient ensemble : sans liste qui propose, il fallait bien
refuser la frappe, et sans frappe acceptée, il fallait bien crier au blur.

LA PREUVE. src/modules/einsatzsteuerung/__tests__/w3-namenswahl-kern.test.js,
50 assertions vertes : le pliage nomme les cinq lettres que NFD ne décompose
pas (ss, ł, ı, ț, ø), les sept façons de désigner un nom sont mesurées une par
une, la résolution rend quatre réponses et jamais une cinquième (leer n'est
pas niemand), la frappe N'ÉCRIT RIEN, le blur ambigu n'est plus une erreur,
le blur inconnu nomme son refus et garde le texte, et la porte pruefe est
appelée à la POSE, jamais avant. La géométrie de la liste (bascule vers le
haut, largeur pleine sous 430 px, jamais de débordement à droite) et le choix
absolute/fixed (piège n°301 / n°438) se mesurent sans navigateur.



### 440015cb — W3 — le champ des noms mesuré de bout en bout : rendu, forme et chaîne

LE FAIT. La clause 241 ③ décrit trois fautes du Kasten qui tenaient
ensemble. Le banc de chaîne les rejoue sur l'ANCIEN chemin et sur le neuf,
avec les mêmes Stammdaten inventées : « Michał Kowal » faisait un RETOUR SEC
(istNamensPraefix vrai, App.jsx l.6341, la cellule ne recevait rien) ;
« schö » faisait un REFUS (maSuchen rend zéro, cinquième verrou de la porte,
« Kein Mitarbeiter mit diesem Namen ») pour trois lettres d'un nom bel et
bien enregistré ; « muller » sans tréma ne proposait RIEN, parce qu'aucun
nom de la maison ne commence par ces six lettres et qu'une datalist native
ne filtre que par préfixe de la chaîne entière. Les trois posent aujourd'hui
la bonne personne avec son identifiant.

LA CAUSE. La liste ne proposait pas, donc il fallait refuser la frappe ; la
frappe étant refusée, il fallait bien crier au blur. Le composant tient la
frappe et ne propose à la cellule que des valeurs RÉSOLUES : setP n'a plus
rien à refuser en silence, et le toast de nameEntgangen n'a plus d'objet.
Les gardes ne bougent pas d'un cran : la porte darfEingeplantWerden et le
verrou du mois sont appelés à la POSE, par la prop pruefe, et leur motif est
rendu dans le champ — le banc mesure un congé accordé et un mois clos, et le
magasin ne bouge dans aucun des deux cas.

LA PREUVE. w3-namenswahl-schirm.test.jsx, 32 assertions vertes en quatre
étages. ① le rendu statique : rôles, ancres, classe de l'appelant, aucun
motif à vide, plus une seule datalist. ③ la FORME, lue par le résolveur de
cascade hors ligne dans la feuille construite : ligne de liste à 44 px à
375, 768 et 1280 px, champ à 44 px sous 430 px seulement, liste invisible et
bornée à la largeur de son ancre tant qu'elle n'est pas mesurée, surface et
encre différentes en clair et en sombre sans qu'une règle sombre soit
écrite, focus visible, zéro couleur en dur, zéro !important, media query en
fin de bloc. Ce que le résolveur ne peut pas dire — la position réelle de la
liste à l'écran — est écrit « nicht gemessen » et reste dû à la recette F7.
Gate Sweep : 499 portes, 0 rouge (W3 n'ouvre aucune porte). Lint à zéro.



### bb1183a0 — WIP W7 — src/lib/funktionsliste.js laissé par l'agent coupé (redémarrage de session du 30.09 09h), à reprendre, pas à refaire



### ae320c80 — WIP W7 — la classification pure et la porte (à reprendre, pas à refaire)

LE FAIT : `funktionslisteBauen` classe tous les Mitarbeiter par fonction
(fiche + Zuordnung confirmées, propositions par Schein / Schichten passées /
Dispo avec leur preuve) ; la porte `funktionenBestaetigen` et son retour
`funktionenZuruecknehmen` écrivent la fiche et remettent la Zuordnung en phase.

LA CAUSE : Wortlaut 259 — « il va falloir une liste de tout les mitarbeiter
classée avec leur fonction..c est pas encore le cas ».

LA PREUVE : gate-sweep --tor sur les deux portes, onze contrôles verts ou
sans objet ; le balayage complet rend 502 portes, 0 rouge.



### affee034 — WIP W7 — l'écran, la cellule et les cinq langues (à reprendre, pas à refaire)

LE FAIT : l'écran FunktionsListe (hors App.jsx), la marque de la cellule
(namenVorschlaege avec sa fonction, NamensWahl qui la rend), le bloc de
styles ANKER-W7-FUNKTIONSLISTE et 40 chaînes dans les cinq langues.

LA CAUSE : Wortlaut 259 et 372 — les qualifiés d'abord, les autres marqués,
jamais retirés tant que la classification n'est pas faite.

LA PREUVE : eslint à zéro sur les neuf fichiers ; les quatre bancs de design
(klassen-existieren, kein-backtick, charte4b, p0) passent, 102 assertions.



### 28abd208 — WIP W7 — FunktionsListe.jsx laissé non commité par l'agent coupé (plafond 30.09 10h50), à reprendre, pas à refaire



### de57dd2e — W7 — la classification pure a enfin sa garde : 46 cas sur des mondes inventés

LE FAIT : src/lib/funktionsliste.js (455 lignes, laissé par l'agent coupé du
30.09) n'avait AUCUN banc. Son en-tête en annonçait un
(« w7-funktionsliste-kern.test.js ») qui n'existait pas.

LA CAUSE : l'agent a été arrêté par la limite d'utilisation avant d'écrire
ses gardes. Une classification sans banc est exactement ce que la maison
appelle un faux vert en attente : la règle est juste, rien ne le prouve.

LA PREUVE : 46 cas, dix chapitres, un monde inventé de cinq personnes en
poste et d'un sorti (points cardinaux, Scheine « (Muster) », aucune donnée
personnelle). Mesuré : le tri par numéro et non par texte ; « pas de fonction
sans code » ; la force d'une source (un Schein bat quarante Schichten) ; le
passé qui constate et l'avenir qui n'est qu'un projet de la Dispo ; la
Zweitfunktion qui compte autant que la première ; la Zuordnung de la
Verwaltung qui couvre la fiche et qui le DIT ; « nicht eingeordnet » compté ;
celui dont personne ne sait rien, dit tel quel ; le titre périmé qui ne
propose rien ; deux preuves pour un code qui ne font qu'un bouton ; `null`
qui n'est pas `[]` (magasin non lu ≠ magasin vide) ; chaque morceau de preuve
qui passe par tt() sauf le nombre et la date. Cité dans le banc : Wortlaut 259
et Wortlaut 372.



### 96ac1593 — W7 — la porte et l'écran de la classification sont mesurés : 68 cas de plus

LE FAIT : la porte `funktionenBestaetigen` / `funktionenZuruecknehmen` et
l'écran FunktionsListe, livrés le 30.09 par l'agent coupé, n'avaient aucun
banc. Le Gate Sweep disait « onze verdicts verts » ; personne n'avait fait
tourner la porte contre un magasin.

LA CAUSE : un balayage lit la SOURCE. Il dit ce qui est ÉCRIT, jamais ce qui
se produit — « un banc n'est pas un navigateur », et un Gate Sweep n'est pas
un banc non plus. Onze verdicts verts sur une porte qui n'écrirait pas la
Zuordnung resteraient onze verdicts verts.

LA PREUVE : 31 cas pour la porte (w7-funktionen-tor), 37 pour l'écran
(w7-funktionsliste-schirm), tous verts, lint à zéro.
La porte, mesurée en tournant : le droit refuse un profil Dispo et le
magasin ne bouge pas ; la garde se tait hors session ; « pas de fonction sans
code » refuse au lieu de raccourcir ; le second clic n'écrit ni ne sonne ;
l'ordre des codes n'est pas une décision ; la trace porte avant/après, l'acteur
et son motif ; la cloche a un id déterministe, est RETIRÉE quand la
classification tombe à rien et garde ce qui reste après un retrait partiel ;
le retour exige son motif ; la Zuordnung de la Verwaltung est remise en phase
(sans quoi `funktionenVon` couvrirait la fiche neuve) ; `fiche()` rend `null`
pour « pas de fiche » et `[]` pour « fiche sans fonction ». Et la CHAÎNE :
avant la porte une proposition, après une confirmation, après le retour la
proposition revient — la Schicht, elle, a bien eu lieu.
L'écran, mesuré en rendant : ancres, compte du manque, source et preuve de
chaque proposition, le refus qui dit pourquoi, « on n'a pas lu » distingué de
« il n'y a rien », les sortis hors du total, la recherche patiente (249), et
la forme par le résolveur de cascade hors ligne (44 px, une colonne sous
430 px, thème sombre, aucune couleur en dur, aucun !important).

DEUX CORRECTIONS DE MÉTHODE au passage : la langue se mesure sur ce que le
DICTIONNAIRE déclare, pas sur « la valeur diffère » — sinon « Schein », que le
français de cette maison garde tel quel, passerait pour un oubli, et une clé
absente dont la traduction serait le même mot passerait pour présente. Et le
banc n'affirme pas un `flex-direction:row` que la feuille n'écrit pas.

Cité dans les deux bancs : Wortlaut 259 et Wortlaut 372.



### 303dec8c — W7 — la cellule du plan a sa garde : les qualifiés d'abord, les autres marqués, aucun retiré

LE FAIT : `namenVorschlaege(sd, text, { funktion })` et `fuerFunktionMarkieren`
(livrés le 30.09 par l'agent coupé) n'étaient joués par aucun banc. Les deux
bancs W3 existants passent une `funktion` à `zellenEntscheidung`, jamais à la
liste des noms : la règle des clauses 372 et 259 n'était mesurée nulle part.

LA CAUSE : la même limite d'utilisation. Et le risque est précis — la règle a
DEUX moitiés qui se contredisent en apparence (« proposer ceux qui matchent »
et « les autres visibles »), et rien ne disait laquelle passe devant quand le
texte tapé désigne mieux un non qualifié.

LA PREUVE : 22 cas verts, lint à zéro. Le monde du banc est bâti pour que le
RANG et la QUALIFICATION se contredisent (« Almar Bruno » répond mieux à
« alma » que « Nord Alma », et c'est Nord Alma qui tient la fonction) :
mesuré, le qualifié passe devant, et les non qualifiés gardent entre eux leur
propre ordre de rang. Mesuré aussi : la liste garde EXACTEMENT le même nombre
d'entrées avec ou sans fonction ; une fonction que personne ne tient marque
tout le monde au lieu de vider la cellule ; `passt: undefined` reste distinct
de `false` (sinon toute la maison descendrait au bas de la liste le jour où
un appelant oublie de marquer) ; les deux silences ont deux phrases et deux
raisons (`andere_funktion`, `nicht_eingeordnet`), parce qu'ils appellent deux
gestes différents ; la paire écrite dans une seule case vaut pour ses DEUX
moitiés, sous les deux écritures de la maison (« 302 SAS/BE » et la barre de
la Dispo) ; la Zuordnung de la Verwaltung couvre la fiche ; marquer ne refuse
rien — la résolution est inchangée et aucune autorité de droit n'entre dans
namen.js (mesuré sur les IMPORTS, pas sur la prose du commentaire).
La flèche du clavier atteint les marqués et les pose : ils ne sont pas
seulement visibles, ils restent choisissables.

CE QUE LE BANC NE DIT PAS, et il le dit : la liste ouverte n'existe qu'après
la mesure du rectangle du champ, et ce dépôt n'a ni jsdom ni testing-library.
La marque VUE reste « nicht gemessen » jusqu'à la recette au navigateur (F7).

Cité dans le banc : Wortlaut 259 et Wortlaut 372.



### 2675536c — Gate Sweep : les trois portes de W7 entrent au registre, et il reste à zéro rouge

LE FAIT : src/diagnose/gate-sweep.json passe de 499 à 502 portes. Les trois
nouvelles sont funktionenRepository.fiche, .funktionenBestaetigen et
.funktionenZuruecknehmen. Aucune porte n'a disparu.

LA CAUSE : le registre est REGÉNÉRÉ par son banc (src/__tests__/gate-sweep.test.js)
et non écrit à la main. La porte de W7 est née le 30.09 ; le registre versionné
datait du 29.09 et ne la connaissait pas — un registre qui vieillit en silence
est précisément ce que ce banc empêche.

LA PREUVE : `rot: 0` sur 502 portes (3 035 verts, 2 487 sans objet).
Porte par porte (`--tor`) : funktionenBestaetigen a ses trois verdicts de droit
verts par `torWache("verwaltung")`, sa version/CAS, son double clic, son
idempotence, sa trace et sa cloche ; ses trois « ohne » sont motivés (pas de
mois ni de montant, rien à défaire, le même geste repose la valeur précédente).
funktionenZuruecknehmen ajoute MISSING REASON en vert (« Grund ist Pflicht »,
l.167) et porte la mention « Dieses Tor IST ein Rückweg ».



### 5028f16a — La porte de W7 entre dans la surface publique du module verwaltung

LE FAIT : `funktionenRepository` n'était exporté par aucun index. App.jsx
importe les repositories par `../modules/verwaltung/index.js` (l.241) : la
porte livrée le 30.09 était donc inatteignable depuis l'écran qui doit
l'appeler, sans qu'aucun banc ne s'en aperçoive — les bancs l'importent par
son chemin.

LA CAUSE : l'agent coupé a écrit la porte et son écran, pas le raccord.

LA PREUVE : `npx vite build` vert, lint à zéro, les bancs de la porte et un
banc qui passe déjà par cet index (n299) verts. Le compte des
INEFFECTIVE_DYNAMIC_IMPORT reste à 20 — c'est pourquoi l'ÉCRAN, lui, n'est
pas exporté ici : App.jsx le chargera à la demande par son chemin (comme
`KundenStammdaten`, l.357), et l'exporter statiquement en ferait un
vingt-et-unième morceau qui ne se détache plus. La raison est écrite dans le
fichier, à côté de l'export.



### 6e8f4565 — La preuve nommait la mauvaise pièce : le Schein sans date de fin, et lui seul

LE FAIT : `scheinBeleg` (src/lib/funktionsliste.js) décidait avec `some()` et
nommait `passt[0]`. Un homme portant DEUX titres valables dont seul le second
est sans date de fin voyait la phrase « Schein „<le premier>“ ohne
Ablaufdatum » — une phrase qui NIE la date que ce titre-là porte.

LA CAUSE : la question posée (« y en a-t-il un sans date ? ») et la réponse
rendue (« celui-ci ») ne portaient pas sur le même objet. `some()` répond oui
ou non ; il ne rend pas la pièce.

LA PREUVE : `passt.find(q => !clean(q.ablauf))` nomme désormais la pièce qui
répond. Deux cas neufs au banc : le titre sans date est celui qu'on nomme, et
entre deux titres datés c'est le plus lointain qui parle. 50 cas verts (46
avant), lint à zéro, les 68 cas de la porte et de l'écran verts.

POURQUOI ÇA COMPTE ICI PLUS QU'AILLEURS : cette phrase est la seule raison
pour laquelle quelqu'un cliquera « Übernehmen ». C'est elle qu'on ira vérifier
au classeur, et une preuve qui désigne la mauvaise pièce est pire que pas de
preuve du tout.

AU PASSAGE, UNE LIMITE INSCRITE PLUTÔT QUE TUE (banc ⑨bis) : un Einsatz ne
porte que le nom écrit dans la cellule, et pour un HOMONYME c'est la forme
décorée (« Nom · Ville »). Le rapprochement par nom plié ne la retrouve pas :
l'homonyme n'a donc aucune proposition venue du plan. C'est la bonne réponse
— couper le discriminant pour « réparer » donnerait les Schichten de l'un à
l'autre (défaut n°152). Le banc fixe ce silence pour que personne ne le
corrige à l'envers ; le rapprochement par maId reste ouvert et demande que
`weekEinsaetze` porte l'identifiant.



### 25c13890 — « 14 Schichten » n'est pas un total de carrière : l'écran écrit sur quoi il a compté

LE FAIT : la preuve d'une proposition disait « 14 Schichten in dieser
Funktion, zuletzt am … » sans dire sur quelle période. L'app ne tient en
mémoire qu'une FENÊTRE de semaines (`wochenFenster`, ladeplan.js l.29 :
−240 jours, +420 jours) : le nombre était juste et se lisait plus largement
qu'il ne vaut.

LA CAUSE : c'est la forme la plus discrète du défaut n°449 (« ein Unbekanntes
als Tatsache zeigen »). Rien n'est faux ; c'est la BORNE qui manque, et sans
elle le lecteur en pose une — la plus large.

LA PREUVE : `planZeitraum(wochen)` rend les bornes du plan LU (lundi de la
première semaine, dimanche de la dernière) ou `null` quand rien n'a été lu —
jamais un intervalle vide, jamais une date devinée sur une semaine sans lundi
lisible. `funktionslisteBauen` la rend sous `zeitraum` et l'écran l'écrit sous
le « Wozu », avec l'ancre `funktionsliste.zeitraum` :
« Schichten und Dispo werden über den geladenen Plan gezählt — 07.09.2026 –
13.09.2026. Ältere Wochen liegen nicht im Speicher und zählen hier nicht mit. »
Deux clés neuves, cinq langues avec leurs signes. Quatre cas de plus au noyau
(la période, et l'absence de période sans plan), deux à l'écran. 106 cas verts
sur les quatre bancs concernés, i18n.coverage et i18n.doublons compris ; lint
à zéro ; `npx vite build` vert.




## Les fichiers

     src/diagnose/gate-sweep.json                       |  49 +-
     src/i18n.auto.js                                   | 240 +++++++++
     src/lib/__tests__/w7-funktionsliste-kern.test.js   | 591 +++++++++++++++++++++
     src/lib/funktionsliste.js                          | 484 +++++++++++++++++
     .../__tests__/w3-namenswahl-kern.test.js           | 420 +++++++++++++++
     .../__tests__/w3-namenswahl-schirm.test.jsx        | 404 ++++++++++++++
     .../__tests__/w7-namen-nach-funktion.test.js       | 262 +++++++++
     .../einsatzsteuerung/components/NamensWahl.jsx     | 278 ++++++++++
     src/modules/einsatzsteuerung/namen.js              | 145 +++++
     src/modules/einsatzsteuerung/namenKern.js          | 525 ++++++++++++++++++
     src/modules/verlauf/aktionen.js                    |   6 +
     .../verwaltung/__tests__/w7-funktionen-tor.test.js | 386 ++++++++++++++
     .../__tests__/w7-funktionsliste-schirm.test.jsx    | 460 ++++++++++++++++
     .../verwaltung/components/FunktionsListe.jsx       | 339 ++++++++++++
     src/modules/verwaltung/funktionenRepository.js     | 224 ++++++++
     src/modules/verwaltung/index.js                    |   9 +
     src/styles.js                                      | 213 ++++++++
     17 files changed, 5012 insertions(+), 23 deletions(-)

## Mesure de l intégrateur (30.09, tête fusionnée a0429d33)

Bancs w7-funktionsliste-kern, w7-namen-nach-funktion, w7-funktionen-tor, w7-funktionsliste-schirm, w3-namenswahl-kern et w3-namenswahl-schirm : verts dans la passe du 30.09 (119 fichiers verts sur 120, le seul rouge étant le dictionnaire, réparé ensuite).

## Ce qui reste (intégrateur)

1. Le montage de FunktionsListe.jsx dans App.jsx (Verwaltung / Stammdaten) et le passage de la fonction de la ligne à la cellule du plan (namenVorschlaege avec funktion) : App.jsx est réservé aux intégrateurs.
2. Le rapport de l agent lui-même (API, structures d App.jsx à changer) n existe pas : à relire dans les en-têtes de src/lib/funktionsliste.js, src/modules/verwaltung/funktionenRepository.js, src/modules/verwaltung/components/FunktionsListe.jsx, src/modules/einsatzsteuerung/namen.js.
