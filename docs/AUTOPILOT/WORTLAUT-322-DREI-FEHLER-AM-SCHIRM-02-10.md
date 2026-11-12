# Wortlaut 322, quatrième temps : trois défauts que seul l'écran pouvait montrer

02.10.2026, monde de démonstration local, port 5211, profil Administrator.
le propriétaire : « ouvre l ecran fait des test et corrige ».

Les bancs étaient verts avant cette séance, et ils le sont restés après : aucun
des trois défauts ci-dessous ne se voyait d'un banc, parce qu'aucun banc ne
posait le monde que la démonstration pose.

## 1. Le veilleur écartait cinq cas que l'écran envoyait examiner

La bannière du tour disait, à 00 h 06 :

```
Automatische Prüfung: 02.10.2026, 00:06
21 Fälle geprüft · 0 neu · 0 entfernt
Übergangen: Adresse der Baustelle unbekannt (5: …)
```

et la liste, juste en dessous, portait cinq fois `UNTERKUNFT PRÜFEN` avec pour
motif « Ruhezeit zwischen zwei Schichten nur 1 h (ArbZG: 11 h) ». Le premier
des cinq affichait `ENTFERNUNG (EINFACH) 78.2 km · BERECHNET`.

Deux manques dans une seule garde, celle de l'objet de la question :

* une distance RELEVÉE n'avait aucun poids, parce que la garde ne regardait que
  l'estimation par code postal, laquelle exige les DEUX adresses ;
* onze heures de repos (ArbZG §5), mesurées entre deux Schichten réelles par
  `ruheVerstoesse`, n'en avaient pas davantage.

La garde accepte maintenant `streckeGemessen` et `ruheVerstossGemessen`. Le
danger qui l'avait fait naître reste écarté : la famille « ruhe », qui compte
les jours d'affilée sans regarder la distance, n'ouvre toujours rien.

Et le motif du refus ne ment plus. Il accusait le carnet d'adresses sur une
fiche qui affichait 78,2 km mesurés ; une distance connue se dit désormais
d'abord. Un repos trop court chez quelqu'un dont on SAIT qu'il habite à côté
reçoit son propre motif, qui nomme ce qu'il faut reprendre :
« Ruhezeit zu kurz, wohnt aber in der Nähe — Schichtplan prüfen ».

Banc : `k322-der-gegenstand-der-frage-ruhe-und-strecke.test.js`.

## 2. L'adresse du Kasten avait priorité partout, sauf dans ce module

Semis « P- » de la maison : six personnes sur un chantier dont le Kasten de la
semaine portait « Bahnhofstraße 1, 55232 Alzey », six distances relevées dans
la matrice (`route` → `gemessen`). Résultat à l'écran : `27 Fälle geprüft ·
0 neu · 0 entfernt`, et le Wochenplan annonçait `Unterkunft-Fälle 0 · 4× NICHT
BEURTEILBAR`.

La Prüfung résolvait l'adresse d'un chantier dans le carnet SEUL, alors que la
maison écrit l'inverse en deux endroits : `App.jsx` l. 10282 prend d'abord
`week.blocks[i].addr`, et le texte des Stammdaten le promet au lecteur —
« Eine für eine Woche gesetzte Kasten-Adresse hat Vorrang ». Sans adresse, pas
de clé de matrice, donc pas de distance, donc « nicht beurteilbar » : toute la
chaîne tombait sur un carnet vide, qui l'est aussi en production.

L'index direct `adressBuch[nom]` était en outre le défaut n°399, reproduit
trois fois en production : le carnet portait l'adresse et l'Unterkunft
répondait « keine Adresse hinterlegt », parce qu'un nom venu d'un champ libre
ne se cherche pas au caractère près. La lecture passe maintenant par
`baustellenAdresse`, le seul passage autorisé, qui ne se replie jamais sur le
nom du chantier.

Banc : `k322-die-kasten-adresse-hat-vorrang.test.js`.

## 3. « 0 neu » se disait tout seul, treize dossiers n'étant pas jugeables

Le compte rendu ne nommait que les cas écartés par la garde de l'objet. Les
dossiers que la RÈGLE déclare injugeables — « fehlt: Entfernung », treize dans
la démonstration — sortaient d'un compte rendu muet, et « rien de neuf » se
lisait comme « rien à faire ». Ils portent maintenant leur ligne,
`nicht beurteilbar — Angaben fehlen`, qui renvoie au filtre de l'écran où le
détail se lit dossier par dossier. Le texte ne nomme pas la distance : le
manque peut aussi être la règle de frais, le taux kilométrique, la
consommation ou le prix du carburant.

## Ce que la mesure a montré sans que ce soit un défaut

Trois jours à 72,5 km rendent « kein Prüfbedarf », et la règle a raison :
soixante-dix euros de carburant ne paient pas un lit. Le semis « P- » pose
justement trois jours — c'est pourquoi il n'inscrivait personne, et ce n'était
pas une panne. À cinq jours, le tour inscrit.

## Ce qui reste ouvert, et que je ne fais pas passer pour réglé

Le relevé de distance fait depuis l'écran (« Entfernung berechnen ») vit dans
l'état du composant, jamais dans un magasin. Le veilleur, qui ne lit que des
magasins, ne le verra donc jamais : un homme peut voir un dossier jugeable à
l'écran que le tour automatique tient pour injugeable. Le rendre persistant
est un choix de conception, et il appartient à le propriétaire.

Le géocodage n'a pas été lancé pour obtenir une preuve : il enverrait l'adresse
privée de vrais salariés à un service tiers, et personne ne l'a demandé.

## 4. La fiche de la machine était étiquetée « von Hand »

La Prüfung automatique venait d'inscrire un candidat — le motif lu sur la
pastille était mot pour mot celui qu'elle compose, « 5 Tage in Folge … ·
Ruhezeit … (ArbZG: 11 h) », que personne n'aurait tapé — et l'écran
l'étiquetait « von Hand ».

C'est le contraire de la clause. le propriétaire : « le prüfung se fait automatiquement
et selectionne les canditats.. ensuite un examen se fait humainement ».
L'examen commence par savoir QUI propose : une fiche posée par un responsable
se discute avec lui, une fiche posée par la machine se vérifie. Confondre les
deux attribuait en plus le travail de la machine à un collègue qui n'avait rien
demandé. La source est portée par la fiche (`quelle`), l'écran la lit
maintenant, et la bulle nomme aussi l'auteur.

Banc : `k322-die-karte-sagt-wer-sie-gelegt-hat.test.jsx`.

## 5. Le motif bégayait

Sur la même fiche, « Ruhezeit zwischen zwei Schichten nur 1 h (ArbZG: 11 h) »
figurait DEUX FOIS : `signalFuerFall` ajoute la phrase du repos aux raisons du
signal, et je l'ajoutais une seconde fois au motif du candidat. Le
dédoublonnage se fait sur la LISTE, pas sur la chaîne jointe — deux raisons qui
se ressemblent restent deux raisons, le même mot pour mot n'est qu'un.

## 6. Le compte rendu du tour n'avait rien à faire dans un magasin

Posé la veille sous `state:unterkunft_pruefung`, il a fait rougir trois gardes
de la maison d'un coup, et chacune avait raison :

* n°158 — une porte qui écrit sans laisser de trace au Verlauf ;
* la garde des écritures muettes — `unterkunft` figure parmi les modules qui
  tracent TOUT, et je lui avais fait perdre ce rang ;
* la portée de la sauvegarde — une clé `state:` hors de `BACKUP_KEYS` se perd
  sans bruit à la restauration.

Les trois disent la même chose : ce compte rendu n'est l'acte de personne et ne
survit à rien. Il décrit le dernier tour de CETTE session ; après un
rechargement le veilleur repasse dans la seconde et le réécrit. Il vit
maintenant dans le cache de session, et la réponse à « est-ce que la machine a
travaillé ? » ne dépend plus de lui : chaque fiche porte sa pastille.

Deux autres gardes ont rougi en même temps, pour le travail de la veille : une
classe de style jamais définie (`.uke-neubewertung`) et onze textes sans leurs
cinq langues. Les deux sont réparées.

## LA PREUVE D'ÉCRAN, enfin

Monde de démonstration local, semis « P- » de la maison, cinq jours posés dans
le Kasten pour une personne inventée dont la matrice porte 72,5 km relevés, et
son lit déplacé hors de la semaine. Personne n'a ouvert l'écran Unterkunft :

```
P-Delta · P-BAU-PRUEFUNG · UNTERKUNFT PRÜFEN · AUTOMATISCHE PRÜFUNG
5 Tage in Folge täglich hin und zurück: Ruhe des Mitarbeiters prüfen
Ruhezeit zwischen zwei Schichten nur 1 h (ArbZG: 11 h)
```

La machine a choisi, elle a inscrit, elle a signé. L'examen reste à l'homme.

Le semis a été retiré : rechargée, la démonstration ne porte plus aucune trace
« P- ». Elle vit en mémoire seule, rien n'a été écrit nulle part.

## La question laissée ouverte est TRANCHÉE — clause 341, le même jour

Ce document disait, au chapitre « ce qui reste ouvert » : le relevé de distance
fait depuis l'écran vit dans l'état du composant, jamais dans un magasin, donc
le veilleur ne le verra jamais. le propriétaire a répondu « oui » : il s'enregistre.

Il entre dans la matrice des distances et sa porte, avec sa source, son auteur
et son heure, sous la garde du droit « plan ». Le tour ne géocode rien, il lit.
Et la copie locale de l'écran suit désormais la même règle que la matrice : une
estimation s'affiche, s'enregistre, et ne décide pas. Les deux ne peuvent plus
se contredire sur le même dossier.

Mesuré à l'écran, semis « P- », 24 dossiers sans distance : la matrice passe de
0/890 à 1/890 d'un clic, le dossier quitte « Angaben fehlen » avec 66,5 km
« BERECHNET », et le compte rendu du tour — qui n'a pas la copie de l'écran —
cesse de nommer ce dossier parmi les injugeables tout en nommant ses
vingt-trois jumeaux non relevés.

Le défaut que ce document décrivait n'existe donc plus. Il reste écrit ici,
parce qu'une question qui a été posée mérite qu'on sache qu'elle l'a été.
