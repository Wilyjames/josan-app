# K3 · les 28 soirs de l'oracle : ce qui manque n'est pas la justesse

Socle de départ `4f70dd84c`, branche `l4c-k3`, le 14.10.2026. Instrument livré :
`src/__tests__/vt2609/welt/_orakel-28-abende.mjs`, code de sortie 1 aujourd'hui.

## 1. Le chiffre du concept est juste, et il cache le fait qui compte

Le §2 porte « Oracle : 3 soirs fermés sur 28 ». Mesuré avec l'outil qui en décide,
`orakelAusVergleich` de `scripts/v10/lauf4/bilan.mjs`, importé et non recopié :

| État du soir | Nombre | Les jours |
|---|---|---|
| fermé | 3 | 04.12, 05.12, 07.12 |
| ouvert | 4 | 03.12, 06.12, 08.12, 09.12 |
| muet, « rien à juger » | 21 | 26.11 au 02.12, 10.12 au 16.12, les 7 jours d'hiver |

**Vingt-cinq soirs manquent, et vingt-un d'entre eux ne sont pas FAUX : ils sont MUETS.**
`bilan.mjs` ne rend ni fermé ni ouvert (`geschlossen: null`) quand aucun geste du jour ne
cite l'oracle. Le travail n'est donc pas d'abord de corriger des valeurs : c'est de donner
au soir quelque chose à juger. « 3 sur 28 » et « 3 fermés, 4 ouverts, 21 muets » ne
demandent pas le même travail, et c'est pourquoi l'instrument compte les trois états.

## 2. La cause du mutisme, mesurée : 65 citations sur 7 jours

Les 86 fichiers du Drehbuch portent 7 283 gestes. Parmi eux, **57 gestes seulement citent
l'oracle** (`erwartet.werte[].orakel`), par 65 citations sur 38 chemins distincts, et toutes
tombent dans les sept jours du 03.12 au 09.12. Les vingt et un autres jours en portent
ZÉRO. Les jours muets de la table du §1 sont exactement les jours sans citation : un seul
fait, vu des deux bouts.

**La matière du soir, elle, existe pour les 28 jours**, et c'est vérifié jour par jour par
l'instrument : chacun des 21 jours du lauf a son jalon dans `orakel.json#tagesJalon.tage`
(16 compteurs) et chacun des 7 jours d'hiver dans `#winterJalon.tage`. Aucun jour n'a de
jalon absent. Ces deux jalons sont déjà gardés contre une dérive : `vt2609-welt.test.js:555`
et `:580` re-dérivent `winterJalonMessen()` et `tagesJalonMessen()` et exigent l'égalité
avec l'oracle écrit. **L'oracle du soir est juste pour les 28 soirs ; il n'est lu que sur
sept.**

Et personne ne pose le jugement du soir par un autre chemin, mesuré plutôt que supposé :
`bilan.mjs` accepte aussi une ligne `art: "orakel"` dans la preuve du banc, ou un bloc
`orakel` dans le comparateur. Aucun outil du dépôt n'écrit cette ligne (zéro occurrence
dans `banc/` et `ecran/`), et aucun des 28 `VERGLEICH-<jour>.json` ne porte ce bloc. Les
trois chemins du bilan se réduisent donc tous au troisième, la dérivation depuis les gestes
qui citent — c'est-à-dire sept jours.

## 3. Les 11 gestes qui tiennent les 4 soirs ouverts, nommés, et leur cause

Fait d'abord, parce qu'il décide de la suite : **aucun des 11 n'est un désaccord de valeur.**
Les 11 chemins cités sont tous TROUVÉS dans l'oracle (`orakelGefunden: true`), et dans les
11 cas le banc n'a rendu AUCUNE valeur : la porte a refusé le geste avant de calculer quoi
que ce soit. Rien dans ces quatre soirs ouverts n'accuse un nombre de l'oracle.

**① Sept gestes, une seule cause : la porte cherche l'objet par son `id`, l'entrée du
Drehbuch le décrit par ses attributs.** Classe C, bruit d'instrument, propriétaire K2
(adaptateur dans `aufrufer.mjs`) : c'est le jumeau exact de `checkinBuchen` sans sa clef.

| Geste | Porte et sa signature | Entrée du Drehbuch | Refus |
|---|---|---|---|
| 09.12, 5 gestes `vorschuss-abziehen` M01, M04, M07, M12, M14 | `vorschussAbziehen({ id, … })`, `antraege/repository.js:767` | `{ maId, betrag, monat, numero }` | Antrag nicht gefunden |
| 03.12 `lohnabzug-bestaetigen` M02 | `lohnabzugBestaetigen({ id, bearbeiter, monat })`, `kraftstoff/repository.js:1657` | `{ maId, betrag, monat }` | Lohnabzug nicht gefunden |
| 08.12 `psa-liefern-erneut` | `psaBestellungLiefern(id)`, un id NU, `verwaltung/repository.js:2891` | `{ artikel, baustelle, betrag, monat }` | Bestellung nicht gefunden |

L'objet n'est pas absent du monde : il est désigné autrement. L'adaptateur doit le résoudre
par ses attributs, et la correction est une seule, pas sept.

**② Un geste, une cardinalité, pas un objet manquant.** `03.12 nachweise-erzeugen 2026-11`
entre `{ monat: "2026-11", maenner: 15 }` dans `nachweisErzeugt({ monat, mitarbeiterId, … })`
(`lohn/repository.js:915`), une porte qui travaille PAR HOMME et exige `mitarbeiterId`
(« Mitarbeiter ist Pflicht », `:920`). Un geste décrit quinze actes que la porte ne connaît
qu'à l'unité. À trancher : l'appelant déplie en quinze appels, ou le geste se réécrit. Ce
n'est pas un défaut d'app.

**③ Deux gestes, l'ordre de la chaîne entre deux lots.** `03.12 lohn-freigeben M01` et
`06.12 t8-8-freigeben M01` sont refusés par « Lohn-Freigabe wartet auf Klärung:
K-2026-11-001 · Oliver Grant, K-2026-11-002 · Lukas Brandt, … ». La garde est VOULUE. Le
Drehbuch porte 19 gestes `lohnKlaerungRepository.anlegen` (lot `kontrolle`), qui ouvrent ces
dossiers, et le numéro vient de `lohn/klaerung.js:122`. Le sol, lui, ne prévoit aucun
dossier : `tagesJalon.tage.*.lohnKlaerung` vaut `{faelle: 0, offen: 0}` et
`*.lohnFreigabe` `{freigegeben: 0, zurueckgenommen: 0}` les 21 jours, ce que la décision de
coordination du 13.10 appelle « un dessein du sol, pas un oubli ». Donc un lot ouvre un
dossier que le sol ignore, et la paie d'un autre lot s'y heurte. La question est l'ordre et
la clôture de ces dossiers avant le 03.12, pas un nombre de l'oracle. Famille « ordre de la
chaîne », déjà nommée dans `K3.md`.

## 4. Ce que l'instrument garde

`_orakel-28-abende.mjs` lit les jours au dossier du Drehbuch (jamais une liste en dur),
importe la règle du soir à `bilan.mjs` au lieu de la redire, et sort **1 tant que les 28
soirs ne sont pas fermés**. Il nomme les jours muets, les gestes A avec leur chemin cité et
le motif du banc, et il dirait « JALON ABSENT » si un soir perdait sa matière. C'est la
garde de la mission : le rouge est posé avant la correction, et il tombera de lui-même.

## 5. La question ouverte, une seule

Les 21 soirs muets se ferment par une citation, et les citations vivent dans les gestes du
Drehbuch, qui ne sont pas les fichiers de K3. Trois voies existent, toutes hors de mon lot,
et la coordination tranche laquelle :

1. **les gestes du soir citent le jalon** : chaque jour reçoit, dans son Drehbuch, un ou
   plusieurs `erwartet.werte[].orakel` vers `orakel.json#tagesJalon.tage.<jour>` — la voie
   la plus fidèle à l'outil existant, mais elle touche 21 fichiers de lots tiers ;
2. **le joueur du banc écrit la ligne du soir** : `banc/spieler.mjs` pose une ligne
   `art: "orakel"` par jour, de la forme que `orakelNorm` lit déjà (`{geprueft, gleich}`) —
   une seule correction, dans un outil de K2 ;
3. **le comparateur porte le bloc** : `vergleich.mjs` écrit `orakel: { banc, ecran }` dans
   chaque `VERGLEICH-<jour>.json` — une seule correction aussi, même propriétaire.

Ce que K3 peut livrer sans attendre, et qui sert les trois voies : la dérivation du
jugement du soir, soir par soir, depuis les 16 compteurs du jalon — à faire ensuite dans
`src/__tests__/vt2609/welt/`.

## 6. Suite du 14.10 : un défaut de l'oracle corrigé, et le chaînon du soir livré

**① Une valeur de l'oracle était fausse sur treize soirs, et ma propre assertion la gardait en
vie.** En cherchant la cause des cinq « Antrag nicht gefunden » du 09.12, le défaut s'est révélé
une couche plus bas, dans `kalender.js` : le bloc des avances portait une seule garde,
`if (!bis(abz.abgezogenAm)) continue`, et c'est la date de la RETENUE ; elle gardait donc aussi la
DEMANDE. Un monde rejoué jusqu'au 27.11 ne contenait aucune demande d'avance là où le sol en pose
quatre (`generieren.mjs#VORSCHUESSE` : m01 et m14 le 26.11, m04 et m07 le 27.11, m12 le 30.11,
toutes retenues le 09.12). Mesuré : `tagesJalon.tage.*.vorschuesse.beantragt` valait 0 du 26.11 au
08.12 puis 5, et `ersterTag` l'annonçait déjà, « 2026-12-09 » pour un acte du 26.11.

L'invariant des jalons ne pouvait pas le voir, et c'est la leçon à garder : il interdit à un
compteur de DÉCROÎTRE, pas d'ARRIVER EN RETARD. Les trois gardes de la cascade du Kraftstoff juste
au-dessus (`belegTag`, `pruefTag`, `folgeTag`) montrent le motif juste — une garde par acte — donc
l'oubli était isolé, pas une doctrine.

Pire que le défaut : `_orakel-ableiten.test.js` affirmait en dur « les avances ne bougent qu'au
09.12 », une date lue dans ma propre sortie au lieu du sol. L'attendu se lit désormais au sol (le
plus petit `beantragtAm`, le plus petit `abgezogenAm`) et ne peut plus canoniser ce qu'il surveille.

Effet mesuré clef par clef, oracle avant contre oracle après : **13 compteurs-jours changent, tous
`vorschuesse.beantragt`** (2, 4, 4, 4 puis 5, ce que le sol dit jour pour jour) ; `summe` est
IDENTIQUE, donc le dernier jour ne bouge pas et pas un euro du cahier n'est touché ; `ruecklaeufig`
reste vide ; les deux seuls changements des quatre jalons sont ce compteur au 30.11 et au 05.12.

**② Les vingt-trois compteurs balayés, parce qu'un compteur juste au dernier jour peut être faux au
milieu.** La série des 21 jours de chacun est confrontée au sol, et toutes tiennent :
`rechnungen` passe de 5 à 6 le 07.12 et à 8 le 08.12, exactement aux `gestelltAm` du sol, et
`rechnungenSumme` de 147 000 à 168 000 puis 189 300 au centime ; `material.verluste` au 03.12 ;
`abwesenheiten.urlaub` au 30.11 ; les cinq factures de l'acte 1 font bien les 147 000 € du premier
soir. Les quatre compteurs de la paie à zéro partout restent le dessein du sol déjà documenté.
`vorschuesse.beantragt` était le SEUL à sauter d'un coup à son maximum au mauvais jour.

Les huit soirs d'hiver tiennent aussi : les quatre jours de décembre sont identiques au 16.12, les
trois de janvier ne bougent qu'un compteur (`schichten` 166, 174, 178 — les Schichten PLANIFIÉES de
B08), et `geldUnberuehrt` reste vrai. **L'oracle du soir est donc juste aux 28 soirs, vérifié palier
par palier et non supposé.** Treize futurs rouges retirés avant que les soirs ne soient jugés.

**③ Le chaînon du soir est livré** : `abendUrteilMessen(tag, orakel, { W })` dans `messung.js`.
Elle confronte les compteurs du monde TEL QU'IL EST au jalon que l'oracle porte pour ce jour, et
rend la ligne que `orakelNorm` de `bilan.mjs` lit déjà : `art: "orakel"`, `geprueft`, `gleich`,
`geschlossen`, plus `abweichungen` qui nomme chaque compteur en désaccord avec son soll et son ist
— un soir ouvert doit dire POURQUOI, sinon il n'est pas corrigible. La définition des compteurs
n'est pas redite : `weltZaehlerMessen` sert les quatre jalons, la table quotidienne et ce jugement,
et comme elle lit les dépôts, elle mesure le monde du BANC quand c'est le banc qui l'appelle.

C'est la voie ② du §5 rendue immédiate : le joueur du banc appelle cette fonction en fin de journée
et écrit la ligne, et les 28 soirs se jugent sur l'oracle du soir au lieu de ce qu'un geste cite par
hasard. Sa garde est dans `vt2609-welt.test.js` : sur le monde du sol, les quatre soirs testés
rendent fermé sans un écart, et un jour que l'oracle ne porte pas rend `geschlossen: null` avec son
motif, au lieu de se taire. Le cas remet le monde complet à la fin, comme ses deux voisins qui
rejouent, pour ne pas faire rougir les suivants.

**Bancs** : `src/__tests__/vt2609/` EXIT=0, 224 verts, 2 sautés ; dérivation
`ORAKEL_ABLEITEN=orakel` EXIT=0 ; lint EXIT=0 ; `_orakel-28-abende.mjs` EXIT=1, toujours 3 fermés
sur 28 — les comparateurs sont figés à la pose, et ces corrections valent pour le prochain rejeu.

## 7. Correction de ma propre conclusion du §3 : l'adaptateur ne suffit pas pour six des sept

J'ai écrit au §3 que les sept gestes « objet introuvable » ont une seule cause et une seule
correction, un adaptateur chez K2. **C'est faux pour six d'entre eux, et c'est mon oracle qui le
dit.** Résoudre l'identifiant ne suffira pas, parce que LE SOL A DÉJÀ FAIT L'ACTE que le geste veut
jouer.

**① Les cinq avances du 09.12.** L'identifiant est pourtant le cas le plus facile : il est
DÉTERMINISTE, `vt2609-vorschuss-<maId>-<monat>` (`kalender.js:366`), donc l'appelant peut le
calculer sans rien chercher — pour M01 au 09.12, `vt2609-vorschuss-m01-2026-12`. Mais
`tagesJalon.tage["2026-12-09"].vorschuesse` vaut `{beantragt: 5, abgezogen: 5}` contre
`{beantragt: 5, abgezogen: 0}` la veille : le calendrier retient les cinq avances le 09.12, le jour
même où le Drehbuch veut les retenir à 09:00. Avec le bon identifiant, le geste trouverait donc un
Antrag déjà `abgezogen`, et le refus changerait de motif sans que le geste passe.

**② Le Lohnabzug de M02, le 03.12.** Même situation, et elle se lit au centime dans la série :
`lohnabzuege` passe de `{anzahl: 5, summe: 260}` au 02.12 à `{anzahl: 6, summe: 290}` au 03.12,
soit l'ajout d'un abzug de 30 € ce jour-là — exactement le montant et le mois que le geste
`lohnabzug-bestaetigen M02` porte (`{maId: "m02", betrag: 30, monat: "2026-12"}`). Le calendrier
appelle `lohnabzugBestaetigen` lui-même (`kalender.js:345`), et son identifiant est TIRÉ, donc
l'appelant devra de toute façon le résoudre par attributs ; mais là encore l'acte est déjà fait.

**③ La commande PSA du 08.12 est le seul des sept qui reste une affaire d'outil.** Mon monde ne
pose aucune `psaBestellung` : les quatre occurrences de « PSA » dans `datensatz.json` sont des
libellés de coûts, pas des commandes. L'objet naît du DREHBUCH, qui porte six gestes
`psaBestellungSpeichern`, et `psaBestellungLiefern(id)` prend un identifiant NU connu seulement à
l'exécution. C'est une cascade : l'appelant doit retenir l'identifiant rendu par le geste qui crée
la commande et le passer à celui qui la livre. Rien à mettre dans le monde.

**Ce que je NE conclus pas, pour ne pas refaire la faute.** Le recouvrement des portes est large —
29 portes sont jouées à la fois par le calendrier et par le Drehbuch, sur 931 gestes — mais **ce
chiffre n'est pas un verdict de double exécution** : la même porte sur des objets différents n'est
pas un conflit, et c'est précisément ce qui rend les deux cas ci-dessus démontrables (l'objet et
l'acte y sont identiques) et les 29 portes seulement un PÉRIMÈTRE à examiner. Je ne l'ai pas
examiné.

**La question, et son prix.** Pour que les six gestes passent, le calendrier doit cesser de faire
l'acte que le Drehbuch joue, c'est-à-dire ne plus retenir les cinq avances ni confirmer cet abzug —
et c'est `kalender.js`, mon fichier, donc à ma main dès que la décision est prise. Le prix est
borné et il ne touche pas les cibles du cahier : les retenues n'entrent ni dans `lohnTotal`
(91 500 €) ni dans `kosten` (130 830 €), qui sont des bruts ; ce qui bougerait au sol est le NET de
six hommes, 1 300 € d'avances plus 30 €, et le banc est censé le rejouer puisque c'est son rôle.
Je peux chiffrer l'effet exact sur `auszahlung` en une dérivation si la coordination le demande.

**Ordre de grandeur pour décider** : ces six gestes tiennent deux des quatre soirs ouverts (le
03.12 et le 09.12). Le 06.12 et le 08.12 dépendent, eux, de l'ordre de la chaîne et de la cascade
PSA.

## 8. Les 28 soirs jugés un par un : fermés, sur le monde du sol

`_orakel-soir-28.test.js` (`ORAKEL_SOIR=28`, 42 s mesurées) joue `abendUrteilMessen` sur les 28
jours — lus à l'oracle lui-même, jamais écrits en dur — contre le monde du sol rejoué jusqu'à
chacun. **EXIT=0 : les 28 soirs sont fermés, chacun jugeant ses compteurs, zéro écart.** Si un soir
ouvrait, le message nommerait le compteur, son soll et son ist, au lieu de dire « 27 sur 28 ».

Ce que cela établit : l'oracle du soir est complet et juste pour les 28 soirs, et **rien du côté de
l'oracle ne retient plus la fermeture**. Ce que cela n'établit pas, et le fichier le dit en tête :
rien du banc. Un soir n'est « fermé » au sens du concept que lorsque le monde JOUÉ est jugé, et
c'est la voie du §5 qui reste à trancher. L'instrument ne tourne pas dans la suite — sans sa
variable il se saute, parce que 28 mondes rejoués n'ont pas à être payés par tous les lots.

**Où en est donc la mission.** Du côté de K3, prêt : l'oracle porte les 28 soirs, ils sont justes
palier par palier, le jugement du soir existe dans la forme que `bilan.mjs` lit, et sa garde est
verte sur les 28. Du côté du concept, toujours 3 fermés sur 28, et les deux décisions du §5 et du
§7 sont ce qui manque — l'une pour les 21 muets, l'autre pour deux des quatre soirs ouverts.

## 9. Décision de Wilfrid du 14.10 appliquée : le sol déclare les retenues, il ne les exécute plus

**Onze actes retirés du calendrier**, et seulement ceux-là : les cinq retenues d'avance du 09.12 et
les six confirmations d'abzug de carburant. La correspondance avec les gestes du Drehbuch a été
mesurée avant de toucher au code, au jour, à l'homme et au montant :

| Acte du sol retiré | Geste du Drehbuch qui le joue |
|---|---|
| retenue M01 300 €, M04 200 €, M07 250 €, M12 150 €, M14 400 €, sur 2026-12 | cinq gestes `vorschuss-abziehen` du 09.12, `erwartet: ok` |
| confirmation M03 50 € le 29.11 | `lohnabzug-bestaetigen M03` du 29.11 |
| confirmations M09 100 €, M13 50 €, M05 25 € le 30.11 | trois gestes du 30.11 |
| confirmation M11 35 € le 01.12 | geste du 01.12 |
| confirmation M02 30 € le 03.12 | `lohnabzug-bestaetigen M02` du 03.12 |

Les six confirmations recoupent exactement les paliers que l'oracle portait, 1/50 au 29.11, 4/225 au
30.11, 5/260 au 01.12, 6/290 au 03.12. Ce qui RESTE au sol est l'objet : l'avance demandée et
approuvée, l'abzug proposé. Sans lui le geste n'aurait rien à trouver.

**Je corrige le prix que j'avais annoncé.** J'avais chiffré « 1 300 € d'avances plus 30 € ». Le vrai
prix est **1 590 €**, parce que la cohérence commandait de retirer les six confirmations et non la
seule de M02 : laisser les cinq autres aurait condamné cinq gestes du Drehbuch à échouer de la même
manière, pour la même cause. La décision de principe était la bonne, mon chiffre était trop petit.

**Effet mesuré clef par clef, et c'est le point qui compte** : seul `auszahlung` change parmi les
valeurs de paie, 11 valeurs pour 1 590 € exactement, une par acte retiré. `lohnTotal` 91 500 €,
`kosten` 130 830 €, `wirtschaft`, `lohnBaustelle`, `lohnJeMonat`, `bruttoJeMitarbeiter` et `nachweis`
sont IDENTIQUES : aucune cible du cahier n'est touchée. Et **`abzuege` est inchangé**, parce qu'il
est dérivé du SOL et non du monde rejoué : l'attendu que les cinq gestes du 09.12 citent par
`orakel.json#abzuege.m01.vorschuss` vaut toujours 300 €, et c'est bien l'état APRÈS le geste.

**Quatre assertions retournées, aucune ajustée pour passer.** Deux dans la dérivation : la coupe du
monde du sol vaut maintenant zéro partout, et sept compteurs ne bougent jamais au lieu de quatre —
nommés en deux groupes, parce qu'un vide du sol et un vide laissé au test ne se lisent pas pareil.
Deux dans le banc du monde : les avances sont `genehmigt` et non `abgezogen`, les abzüge
`vorgeschlagen` et non `bestaetigt`, les six écarts et les 290 € restant des cibles.

**Ce que cela ferme, et ce que cela ne ferme pas.** Retirer l'acte lève le SECOND obstacle. Le
PREMIER reste entier et il est chez K2 : l'entrée du geste ne porte pas l'identifiant que la porte
réclame. Les deux conditions sont nécessaires, et voici la règle de résolution, mesurée :

- **les cinq avances** : l'identifiant se CALCULE, `vt2609-vorschuss-<maId>-<monat>`, donc
  `vt2609-vorschuss-m01-2026-12` pour M01 au 09.12. Aucune recherche n'est nécessaire.
- **l'abzug de carburant** : l'identifiant est tiré, donc il se résout par attributs, dans
  `state:fuelreq.lohnabzuege`, sur `maId`, `betrag`, `monat` et `status: "vorgeschlagen"`.

Avec les deux, le soir du 09.12 peut fermer entièrement : ses cinq gestes A sont les cinq avances.
Le 03.12 perdrait un de ses quatre, les trois autres étant la cardinalité de `nachweise-erzeugen`,
l'ordre de la chaîne sur `lohn-freigeben` et le mois clos de `t8-4-bueromonat-schliessen`. Le 06.12
et le 08.12 ne bougent pas : ordre de la chaîne et cascade PSA.

**Bancs** : `src/__tests__/vt2609/` 224 verts 2 sautés EXIT=0 ; `src/__tests__/lauf4/` 1 115 verts
EXIT=0 ; `buecher.test.js` 29 verts EXIT=0 ; dérivation `ORAKEL_ABLEITEN=orakel` EXIT=0 ;
`ORAKEL_SOIR=28` EXIT=0, les 28 soirs toujours fermés sur le monde du sol ; lint EXIT=0. Les bancs
`vt10f` ne sont pas touchés : ils lisent leur propre monde, vérifié.

---

# 10. LA DÉPENDANCE DES ONZE ROUGES CESSE D'ÊTRE UNE AFFIRMATION (15.10.2026)

R8 m'autorise à fermer un rouge par une mesure OU à nommer sa dépendance. Pour
les onze gestes de mes rouges je nommais la dépendance en AFFIRMANT une règle
de résolution. C'est trop peu : une règle affirmée dans un rapport se découvre
fausse au moment où un autre lot la pose. Elle est maintenant **éprouvée sur les
vraies portes**, et le témoin qui la tient rougit le jour où elle cesse d'être
vraie : `src/__tests__/vt2609/welt/_orakel-adaptateur.test.js`
(`ORAKEL_ADAPTER=1`, 3 essais, EXIT=0, 26 s ; règle cassée → 2 rouges, EXIT=1).

## 10.1 Ce qui est mesuré, et pourquoi c'est l'inverse d'un chiffre remonté

Pour chacun des onze gestes, la porte est appelée **deux fois sur le monde de
son jour** : une fois avec l'entrée du Drehbuch telle quelle, une fois après
résolution. Les deux résultats sont exigés par le témoin.

| geste | sans la règle | avec la règle |
| --- | --- | --- |
| 29.11 · `lohnabzug-bestaetigen` M03 | refus · `Lohnabzug nicht gefunden` | ok · `bestaetigt` |
| 30.11 · M09, M13, M05 | refus · `Lohnabzug nicht gefunden` | ok · `bestaetigt` |
| 01.12 · M11 | refus · `Lohnabzug nicht gefunden` | ok · `bestaetigt` |
| 03.12 · M02 (cite `orakel.json#abzuege.m02`) | refus · `Lohnabzug nicht gefunden` | ok · `bestaetigt` |
| 09.12 · `vorschuss-abziehen` M01, M04, M07, M12, M14 | refus · `Antrag nicht gefunden` | ok · une retenue écrite, du montant demandé |

Onze sur onze, et la résolution est **unique** : le quadruplet
`(maId, betrag, monat, status "vorgeschlagen")` ne désigne jamais qu'un seul
objet, vérifié par une assertion et non par une lecture d'œil.

## 10.2 La règle, dans la forme que l'appelant du banc prend déjà

```js
// kraftstoffRepository.lohnabzugBestaetigen — l'objet se RETROUVE.
const ma = String(e.maId || e.mitarbeiter || "").toLowerCase();
const t = (await kraftstoffRepository.lohnabzuege()).filter((l) =>
  String(l.maId).toLowerCase() === ma && Number(l.betrag) === Number(e.betrag)
  && String(l.monat) === String(e.monat) && l.status === "vorgeschlagen");
// t.length === 1 → { args: [{ id: t[0].id, bearbeiter: …, monat: e.monat }] }

// sonstigeAntraegeRepository.vorschussAbziehen — l'identifiant se CALCULE.
`vt2609-vorschuss-${ma}-${String(e.monat).slice(0, 7)}`
```

Deux orthographes pour la même porte dans le Drehbuch — `mitarbeiter` en
matricule (`"M03"`) pour six gestes, `maId` en identifiant (`"m02"`) pour un —
d'où la lecture des deux champs et l'abaissement de la casse. C'est exactement
ce que `maDes(eingabe, ctx)` fait déjà dans `aufrufer.mjs`.

## 10.3 Pourquoi l'identifiant ne peut PAS être écrit dans le Drehbuch

Mesuré, pas supposé, et c'est le point qui tranche :

- `kraftstoff/repository.js:1621` frappe l'identifiant par **`uid()`**. Le même
  objet vaut `f14284c9-50a7-…` dans une construction du monde et
  `235cc57b-f40c-…` dans la suivante. **Il n'existe aucun identifiant stable à
  écrire** : la résolution par attributs n'est pas une commodité, c'est la
  seule voie possible.
- Le Drehbuch le dit lui-même : ses sept gestes `#kontrolle` portent
  littéralement **`"id": "{lohnabzugId}"`**, un gabarit que personne n'a
  résolu. La substitution côté appelant est donc voulue par l'auteur du
  Drehbuch, pas une facilité que je réclame pour mes rouges.
- Pour les avances, à l'inverse, `kalender.js` frappe
  `vt2609-vorschuss-<maId>-<monat>` : rien à chercher, tout se calcule.

## 10.4 Ce que la règle ne fait pas, et le témoin qui le garde

Elle **ne sème rien** (clause 480) : son troisième essai mesure qu'au 09.12 le
monde du sol porte déjà les six retenues carburant `vorgeschlagen` et **zéro**
`bestaetigt`, les cinq avances, et **zéro** retenue d'avance écrite. Les onze
objets sont au sol AVANT tout geste ; la règle ne fait que les retrouver. Cet
essai est aussi le garde-fou de la décision du 14.10 : le jour où le calendrier
recommencerait à poser l'un de ces onze actes, il rougit pour le dire.

## 10.5 Qui pose, et ce que cela change à mes onze rouges

L'entrée est à poser dans `scripts/v10/lauf4/banc/aufrufer.mjs` (**lot K2**),
où elle rejoint la forme de `sonstigeAntraegeRepository.checkinBuchen` : « un
geste qui PORTE sa clef garde la sienne, le banc ne complète que celui qui
s'est tu ». **Je n'ai pas touché ce fichier** — il n'est pas de mon lot — et sa
table de 2 323 lignes ne porte aujourd'hui aucune entrée pour les cinq portes
de mes rouges (`vorschussAbziehen`, `lohnabzugBestaetigen`,
`lohnabzugVorschlagen`, `psaBestellungLiefern`, `nachweisErzeugt`), vérifié.

K2 écrit par ailleurs (`TABLEAU/K2.md`, « JE NE TOUCHE PAS `aufrufer.mjs`
PENDANT LA PASSE ») qu'une entrée ajoutée en cours de passe serait prise par
les jours suivants et pas par les précédents. **La dépendance est donc datée
d'une passe, pas d'une décision** : mes six rouges d'adaptateur attendent la
fin de sa passe en cours, et c'est une attente légitime que je ne cherche pas à
raccourcir. Ce que je pouvais retirer de l'attente, je l'ai retiré : la règle
est écrite, éprouvée, et tient dans quatre lignes.

**Ce que cela ne change pas** : le compte officiel reste **3 soirs fermés sur
28** (`_orakel-28-abende.mjs`, EXIT=1 : 3 fermés, 4 ouverts, 21 muets). Les 21
muets ne tiennent pas à cet adaptateur mais à la ligne `art: "orakel"` du
joueur du banc, et les quatre soirs ouverts tiennent aux onze gestes ci-dessus
plus les trois décisions du §9. Je ne compte pas un soir fermé parce que sa
cause est comprise.

**BANCS À CETTE TÊTE** : `src/__tests__/vt2609/` **224 verts, 7 sautés** (les
trois instruments sous drapeau : `ORAKEL_SOIR` 2, `ORAKEL_ABLEITEN` 2,
`ORAKEL_ADAPTER` 3) EXIT=0 ; `ORAKEL_SOIR=28` EXIT=0, les 28 soirs fermés sur
le monde du sol ; `ORAKEL_ABLEITEN=orakel` EXIT=0 ; `ORAKEL_ADAPTER=1` EXIT=0 ;
`_orakel-28-abende.mjs` EXIT=1, 3 sur 28, R8 : 11 rouges, 11 déclarés, 0
silencieux ; lint EXIT=0.

---

# 11. DEUX FAUSSES ACCUSATIONS RETIRÉES, ET UNE ERREUR CORRIGÉE À LA CAUSE (15.10.2026)

Ordre de Wilfrid relayé par la coordination : « tous les agents actifs doivent
corriger les FAILS, BLOCKED, erreurs », cible zéro, et tout écart que je porte
finit corrigé, fausse accusation avec l'instrument corrigé, ou exclusion signée.
Rien ne reste « connu ». En appliquant cela à MES propres sorties, j'ai trouvé
deux accusations fausses — les deux portées par moi, contre d'autres.

## 11.1 L'accusation contre `src/lib/geld.js:183` était la mienne

**Ce que j'avais publié** (§ précédents, `TABLEAU/K3.md` du 14.10, et le motif
R8 de `orakel-soir.mjs`) : « 4 soirs illisibles par `src/lib/geld.js:183`,
défaut d'app, triage M4 », le moteur d'argent jetant un TypeError « au lieu de
lire une semaine vide ».

**Ce que la mesure dit.** `readWeek` rend `null` PAR CONTRAT pour une semaine
absente (`src/data/repositories/planung.js:118` : `return p ? unpackWeek(p) :
null`). Mon propre lecteur, `messung.js#mondeAusSpeicher`, empilait ce `null`
dans `weeks` :

```js
for (const tag of index || []) weeks.push(await planungRepository.readWeek(tag));
```

puis tendait le tableau troué à `buildGeld`, qui fait
`data.weeks.forEach((w) => w.blocks…)`. **Le moteur d'argent de l'app n'a jamais
été en cause** : le reste de la maison garde déjà ce cas de la même façon
(`src/modules/dokumentation/repository.js:754`, « semaine illisible »).

**Corrigé à la cause**, pas contourné : le lecteur saute la semaine absente ET
la NOMME dans `W.fehlendeWochen`. Sauter en silence aurait été pire que le
TypeError : les compteurs d'argent auraient porté sur moins de semaines que le
sol et rendu un nombre faux sans le dire. `abendUrteilMessen` refuse donc de
juger un soir qui porte une semaine manquante — troisième état motivé, comme un
jour sans jalon. Les quatre soirs passent d'« ILLISIBLE, défaut d'app » à
« TRONQUÉ, rien à juger », et **un défaut sort de la file de M4 : il n'existe
pas**.

## 11.2 La cause des 24 écarts n'était pas le 04.12

**Ce que mon instrument affirmait** : « 24 soirs en écart, dont la cause mesurée
est le monde détruit par un contrôle du Gate Sweep le 04.12 à 19 h 31 (classe I,
lot K2) ». **Faux par sa date** : les écarts commencent le **30.11**, quatre
jours plus tôt. Un événement du 04.12 ne peut pas être la cause d'un écart du
30.11, et j'avais reprise cette phrase sans la confronter aux jours.

**Ce que la mesure met à la place**, lue dans ce que les instantanés du banc
déclarent d'eux-mêmes (`summe`, écrite par le joueur du banc) : 24 soirs en
écart à partir du 30.11, portant **1 598 gestes FAIL, 394 NICHT_SPIELBAR et 487
MONDE (classe I) contre 1 472 PASS**. La dépendance est celle des gestes en
échec, chez les lots qui les tiennent, et non un incident unique.

**Et ce n'est PAS une erreur de catégorie** — j'ai vérifié avant de l'écrire,
parce que j'ai failli publier cette troisième accusation : le Drehbuch porte
bien les gestes qui exécutent ce que le jalon attend (182
`durchfuehrungRepository.setzen`, 13 `alleDurchgefuehrt`, 39
`bueroRepository.eintragen`, 15 `rechnungRepository.bestaetigen`). Le monde du
banc part du sol au J0 et c'est aux gestes de l'avancer ; l'écart MESURE leurs
échecs, il n'en ajoute aucun.

## 11.3 Mon propre banc exigeait l'erreur

Deux assertions de `src/__tests__/lauf4/orakel-soir.test.js` canonisaient la
fausse accusation : elles EXIGEAIENT `/geld\.js:183/` et `/M4/` dans le motif.
Un banc qui exige une erreur la rend permanente. Retournées dans le sens de la
mesure, et deux gardes neuves posées : le motif doit maintenant dire « ce n'est
PAS un défaut d'app », nommer le lecteur corrigé, **et l'anecdote du 04.12 est
interdite** (`not.toMatch(/19 h 31/)`). Un essai neuf (⑥ bis) garde la cause à
sa racine : `mondeAusSpeicher` doit rendre un monde lisible, ne laisser entrer
aucune semaine nulle, et porter la liste des semaines absentes. **Les deux
mordent** : guard retiré → 2 rouges, EXIT=1, vérifié.

## 11.4 Le compte, mesuré, et ce qu'il ne dit pas

| ce que ce tour retire | compte |
| --- | --- |
| défaut d'app faussement imputé (`geld.js:183`, file M4) | **1** (couvrant 4 soirs) |
| cause faussement imputée au lot K2 (incident du 04.12) | **1** (couvrant 24 soirs) |
| erreur réelle corrigée à la cause (`mondeAusSpeicher`, chemin de l'argent) | **1** |
| assertions de mon banc qui exigeaient l'erreur | **2** |
| témoins neufs qui mordent | **2** (⑥ bis, règle de résolution) |
| FAIL de la campagne retirés du compte | **0** |

**Le dernier chiffre est le plus important et je ne l'habille pas** : ce tour ne
ferme aucun soir et ne retire aucun FAIL du compte de la campagne.
`_orakel-28-abende.mjs` sort toujours 1 — 3 soirs fermés sur 28, 4 ouverts, 21
muets. Ce qu'il retire, ce sont deux accusations fausses adressées à d'autres et
une erreur qui était chez moi. Compter cela comme un FAIL fermé serait
exactement le faux vert que R8 interdit.

**BANCS À CETTE TÊTE** : `src/__tests__/vt2609/` **224 verts, 7 sautés** EXIT=0 ;
`src/__tests__/lauf4/` **1 278 verts, 1 sauté sur 105 fichiers** EXIT=0 ;
`ORAKEL_SOIR=28` EXIT=0 ; `ORAKEL_ABLEITEN=orakel` EXIT=0 ; `ORAKEL_ADAPTER=1`
EXIT=0 ; `orakel-soir.mjs` EXIT=1 (0 soir à 23/23, 24 en écart, 4 au monde
tronqué) ; `_orakel-28-abende.mjs` EXIT=1 (3 sur 28, R8 : 11 rouges, 11
déclarés, 0 silencieux) ; lint EXIT=0.

---

# 12. PRIS DANS LA FILE DE M4 : UN CONSTAT RÉFUTÉ PAR LE REJEU (15.10.2026)

Point 3 de l'ordre : « quand ton chantier est vide, tu te sers dans la file de
M4 sur les clefs que l'oracle touche, tu le déclares, et tu corriges — priorité
à ce qui touche l'argent ou un droit ».

**CE QUE J'AI PRIS, ET POURQUOI CELUI-LÀ.** Les trois entrées
`D-MOIS-CLOS-SANS-GARDE` du module `zeitbefund` marquées **« (à attribuer) »**
dans `BEFUNDE-M4-PART-D-APP.jsonl` — donc aucun lot ne travaille dessus, et je
ne refais pas le travail d'un autre, qui est la leçon des deux fenêtres K3. La
famille touche l'argent (un décompte) **et** un droit (le verrou du mois), et
elle porte une clef de mon oracle : `orakel.json#monatsverriegelung`. Banc :
`src/__tests__/lauf4/k3-monat-clos-zeitbefund.test.js`, 5 essais, EXIT=0.

## 12.1 `zeitbefundRepository.abrechnungNachtragen` — RÉFUTÉ, et l'accusation est inversée

M4 écrit : « 11 portes n'appellent AUCUN garde de mois dans leur corps
(`monatSperrePruefen`, `monatsWache`, `wennOffen`, `istGeschlossen`,
`monatGesperrt` — aucun) », verdict (A) CANDIDAT, chaque porte devant montrer
**ce que l'écriture coûte** avant d'être nommée un défaut.

**Mesuré en jouant, sur le monde du sol où novembre est réellement clos et
décembre réellement ouvert :**

| essai | résultat |
| --- | --- |
| mois **ouvert** (04.12), rôle `chefin`, motif présent | **REFUSÉ** · `Der Monat ist noch offen — hier gilt die normale Abrechnung, kein Nachtrag` |
| mois clos, rôle `lohn` | **REFUSÉ** · `Ein Nachtrag nach dem Monatsabschluss ist der Geschäftsführung vorbehalten` |
| mois clos, rôle `chefin`, **sans motif** | **REFUSÉ** · `Ein Nachtrag braucht einen Grund` |
| mois clos, rôle `chefin`, motif présent | **ACCEPTÉ**, et c'est sa raison d'être |

La porte porte donc **trois gardes, pas zéro**, et **écrire dans un mois clos est
sa fonction** : c'est le Nachtrag d'après clôture. Lui demander de refuser le
mois clos serait lui demander de ne jamais rien faire.

**ET CE QUE L'ÉCRITURE COÛTE**, qui est la question que M4 pose : rien
d'illégitime, et c'est mesuré sur le dépôt. `state:monatsabschluss` est
**inchangé** après l'écriture, `istGeschlossen("2026-11")` reste **true** — le
mois ne se rouvre pas — et l'entrée porte sa marque `nachtrag: { grund, von, ts,
monat }`, le mois visé nommé dedans. Une écriture tardive, tracée, réservée à la
GF et motivée.

**POURQUOI LE BALAYAGE A PEINT « SANS GARDE » UNE PORTE GARDÉE** : il cherchait
cinq noms dans le corps de la porte. Le garde est **un appel plus bas** —
`abschlussKontext` (`zeitbefund/repository.js:147`) — et c'est lui qui appelle
`istGeschlossen`, l'un des cinq noms cherchés. Un balayage qui ne descend pas
d'un cran rate le garde.

## 12.2 Les deux portes sœurs — LU, NON JOUÉ, et je ne tranche pas

`kastenNachPlan` (`repository.js:900`) et `kastenNachPlanZuruecknehmen`
(`:1026`) appellent `abschlussKontext` **par entrée**, puis **SAUTENT** l'entrée
en la nommant dans `uebersprungen` au lieu de l'écrire. Un garde qui saute n'est
pas davantage visible à une recherche de `throw`.

**Mais je ne l'ai pas fait parler, et je le dis plutôt que de laisser croire** :
mes trois essais (rôle `lohn`, rôle `chefin`, mois ouvert) sont **tous** revenus
`ohne Planzeit`, l'entrée étant écartée plus tôt sur `ortSchluessel(z.ort)`, qui
exige une clef d'`ort` réelle du dépôt `state:ist`. Le garde du mois n'a jamais
été interrogé — trois sur trois. **Pour ces deux portes le constat de M4 n'est ni
confirmé ni réfuté par moi**, et ce qu'il faut pour le trancher est nommé : une
entrée dont `ort` est une clef du dépôt du monde joué.

J'avais d'abord écrit un essai qui affirmait « au moins l'une des deux refuse » ;
il passait pour la **mauvaise raison** — le refus venait du plan, pas du mois. Un
essai vert pour une raison qu'on n'a pas vérifiée est un faux témoin, et je l'ai
remplacé par la note ci-dessus.

## 12.3 Rien n'a été modifié dans l'app

`git diff src/modules/` est **vide**. Le constat étant faux pour la porte que
j'ai réfutée, il n'y avait rien à corriger : ajouter un garde qui refuse le mois
clos aurait cassé la seule fonction de cette porte. Le témoin mord quand même —
garde du mois désactivée dans l'app à titre d'essai → **1 rouge, EXIT=1**, puis
l'app rétablie à l'identique.

---

# 13. LE RÉSULTAT LE PLUS NET DE LA FILE DE M4 EST DANS MA SEMAINE (15.10.2026)

Socle `33d4dfc0c` intégré en fusion (263 commits, aucun conflit, mon lot vert et
le compte de l'oracle inchangé). La file fusionnée est plus récente que celle sur
laquelle je travaillais, et elle change deux choses pour moi.

## 13.1 M4 m'a précédé sur le mois clos, et par une autre route

**`D-MOIS-CLOS-SANS-GARDE` est entièrement sortie, 17 sur 17** — « 16 parce que
le contrôle n'avait vu changer aucune clef ; **la 17ᵉ parce que l'écriture était
AUTORISÉE** — `zeitbefundRepository.abrechnungNachtragen` **exige** le mois
clos ». C'est mot pour mot la conclusion de mon §12, atteinte par un autre
chemin. Je le dis plutôt que de laisser croire que j'ai trouvé seul : **deux
routes indépendantes, le même verdict**, ce qui vaut mieux qu'une seule.

Et son outillage traite déjà ma branche ① : `outils/M4/citations-facade.mjs`
porte `corpsDe` et `facadeLongue`, qui reconnaît « aussi la façade de DOUZE
lignes ». **J'avais commencé un instrument des gardes invisibles ; je l'ai
supprimé sans le pousser** — un outil qui refait `citations-facade.mjs` coûte
deux fois et ne mesure rien de neuf.

## 13.2 Ce qui est à moi : la semaine 30.11–06.12

La file nomme **« L'OBJET MANQUE AU MONDE — 255 gestes · chez K3 et K2 »**, et
son résultat le plus net est en forme de semaine : `D-SEMAINE-DU-MONDE`, 274
causes, **177/0 vert** sur 23.11–29.11, **0/178** sur 30.11–06.12, **27/27** sur
07.12–13.12. Sa prescription : « première chose à regarder : **le plan de cette
semaine, pas la porte** ».

**C'est exactement la semaine de mon §11** — celle que `plan:index` nomme sans sa
clef `plan:week` les quatre premiers soirs. La convergence n'est pas une
coïncidence, et je l'ai mesurée.

### Ce qui est SOLIDE, mesuré avec les lecteurs de l'app sur chaque instantané

| fait | mesure |
| --- | --- |
| la semaine est annoncée sans être écrite | `plan:index` la nomme dès le 26.11 ; la clef `plan:week:30.11-06.12.26` n'apparaît qu'au 30.11 |
| puis elle est bâtie **jour après jour** | 14 blocs au 30.11, 18, 21, 23 au 06.12 |
| et ses indices **ne bougent pas** | les 14 premiers blocs gardent index, titre et personnes au 06.12 : **14 sur 14 stables** |
| la semaine 23.11 monte à **26 `bestaetigt`** et tient jusqu'au 03.12 | puis **s'effondre le 04.12** : `offen=59`, `conf2=0`, et elle **ne revient jamais** |
| la semaine 30.11 **n'obtient pas un seul `bestaetigt`** | sur les 21 jours, toujours `offen`, alors que `conf2` porte 13 à 15 clefs |
| la semaine 07.12 **suit exactement son `conf2`** | 2 → 2, 13 → 13, 14 clefs → 27 `bestaetigt` |
| rien n'est stocké comme non confirmé | **tous** les enregistrements `conf2` lus portent `st: "bestaetigt"` avec leur empreinte |
| `state:conf2` est **vidé le 04.12** | 14 → 0 et 15 → 0 ; au 05.12 seules les clefs des jours `t5`/`t6` reviennent, celles de `t0`–`t3` ont disparu |

**DONC LA PRESCRIPTION DE M4 POINTE UN CRAN TROP TÔT, et c'est mon apport** : le
plan de cette semaine **est là**, et ses indices sont stables. Ce qui disparaît,
c'est le **dépôt des confirmations**, vidé le 04.12. La semaine 23.11 perd ses 26
verts ce jour-là et ne les retrouve pas, parce que ses jours sont passés et que
personne ne reconfirme un jour révolu.

### Et ce que je NE publie PAS, parce que deux mesures du même monde se contredisent

Au 30.11, mon essai de clef trouve **13 des 14** entrées (`wKey` puis `sKey`
résolvent), et toutes les entrées stockées portent `st: "bestaetigt"`. Or
`wochenStatus`, **sur le même monde**, rend `offen=14` et **zéro** `bestaetigt`
— et aucun `geaendert`, alors que `statusFuer` ne peut rendre `offen` qu'avec une
entrée ABSENTE. Les deux lectures ne peuvent pas être vraies ensemble.

**Je ne choisis pas celle qui raconte la meilleure histoire.** La cause des 178
rouges reste donc non tranchée par moi, et ce qui manque est nommé : réconcilier
ces deux lectures sur le même monde, en instrumentant `statusFuer` entrée par
entrée plutôt qu'en comptant des statuts. C'est à moi, et c'est le prochain pas.

### Deux hypothèses à moi, réfutées par la mesure avant publication

**①** « les indices de blocs dérivent quand la semaine grandit » — **faux**, 14
sur 14 stables. **②** « les confirmations nomment un bloc hors de portée »
(`b14` quand la semaine en porte 14) — **faux**, zéro indice hors de portée sur
les trois jours mesurés. C'est la quatrième et la cinquième fois de la journée
qu'une de mes hypothèses tombe à la mesure, et c'est le seul usage honnête d'une
hypothèse.

## 13.3 Une précision à mon §11, dans l'autre sens

J'ai retiré au §11 l'imputation des 24 écarts d'oracle à « un monde détruit le
04.12 à 19 h 31 », parce que les écarts **commencent le 30.11** : une cause
postérieure à son effet n'est pas une cause. **Ce retrait tient.** Mais la mesure
d'aujourd'hui ajoute l'autre moitié : **l'événement du 04.12 est RÉEL**, et je
peux maintenant dire ce qu'il détruit — `state:conf2` est vidé, et les 26
confirmations de la semaine 23.11 sont perdues sans retour. Ce n'était pas la
cause de MES écarts ; c'est une cause, pour autre chose, et elle est mesurée.

## 13.4 UN ROUGE SUR LE SOCLE LUI-MÊME, ET CE N'EST PAS MA FUSION

En rejouant la suite après la fusion, `src/__tests__/lauf4/konversion-8-14.test.js`
(lot **K6**) rend **7 rouges**. J'ai vérifié que ce n'était pas moi avant de le
dire, de la seule façon qui prouve quelque chose : **un arbre de travail séparé
sur `33d4dfc0c`, ma branche hors de cause** → **7 rouges, les mêmes, EXIT=1**.
Sur ma branche : 1 fichier rouge, **129 verts, 1 465 essais verts**, lint EXIT=0.
Ma fusion n'introduit rien.

**LA CAUSE EST MESURÉE, ET C'EST LA MÊME FAMILLE QUE LE COMMIT DE TÊTE DU SOCLE
VIENT DE CORRIGER.** Les 7 rouges portent **128 écarts**, tous de la même forme
et aucun d'une autre : un `torOrt` du Drehbuch cite une ligne que l'app ne porte
plus.

| ligne citée → ligne réelle | écarts |
| --- | --- |
| `lohn/buero.js:379` → `:393` | 15 |
| `kraftstoff/repository.js:2534` → `:2549` | 10 |
| `kraftstoff/repository.js:2349` → `:2364` | 10 |
| `material/repository.js:2325` → `:2337` | 8 |
| `material/repository.js:2298` → `:2310` | 8 |
| `verwaltung/repository.js:3187` → `:3211` | 6 |
| `fuhrpark/repository.js:1482` → `:1542` | 4 |

Jours touchés : **03.12 au 09.12**, sept sur sept. Et **la ligne citée est
TOUJOURS antérieure à la réelle**, de 12 à 60 lignes : c'est la signature
d'insertions dans l'app, pas d'une erreur du Drehbuch. Les correctifs d'app du
socle ont décalé le code vers le bas, et l'instrument compare des **numéros de
ligne**.

**C'est exactement « l'instrument qui rougissait à chaque correctif d'app »** —
le titre du commit `33d4dfc0c` lui-même, qui a retiré la fenêtre de quarante
lignes de `profile.test.js`. La même maladie vit dans un second instrument, et
elle n'y est pas traitée. Ce n'est pas mon lot : je le mesure, je le nomme, et je
le passe à qui tient K6. **Un instrument qui rougit quand l'app guérit empêche de
corriger l'app** — et la cible de l'ordre du jour est zéro.

---

# 14. LES DEUX DÉPÔTS DE CONFIRMATIONS, ET UN DÉFAUT DANS MON PROPRE LECTEUR (15.10.2026)

Socle `46ff9699e` intégré (un cran après le `8d25a78a9` nommé par la
coordination). En cherchant la contradiction du §13.2, j'ai trouvé la cause de
la contradiction — et elle était chez moi.

## 14.1 Le même instantané porte DEUX mondes, et le lecteur choisissait au hasard

`storage.js` tient un drapeau de **module**, `GLOBAL_DEMO`, qui préfixe `demo:`
devant chaque clef d'exploitation (`inDemoWelt`). **Charger `MEM` depuis un
instantané ne le restaure pas.** Et les instantanés du banc portent les deux
dépôts, avec des contenus différents :

| jour | `app:demoglobal.ts` | `state:conf2` | `demo:state:conf2` |
| --- | --- | --- | --- |
| 26.11 | 26.11 17:33 | 12 | 14 |
| 30.11 | 26.11 17:33 | **27** | **14** |
| 03.12 | 26.11 17:33 | 29 | 14 |
| **04.12** | **04.12 18:08** | **0** | **29** |
| 06.12 | 04.12 18:08 | 15 | 29 |
| 09.12 | 04.12 18:08 | 29 | 29 |
| 16.12 | 04.12 18:08 | 30 | 29 |

**Mesuré : selon le drapeau, le même instantané rend un PLAN différent** — avec
`GLOBAL_DEMO` levé, les semaines `30.11-06.12.26` et `07.12-13.12.26` deviennent
**ABSENTES** — et d'autres compteurs. **Une mesure qui dépend de l'ordre
d'exécution n'est pas une mesure.**

**MA CONTRADICTION DU §13.2 EST EXPLIQUÉE, ET ELLE ÉTAIT À MOI** : mes deux
lectures étaient justes, chacune sur un dépôt différent, et c'est ma
**comparaison** qui était fautive. Aucune des deux ne mentait.

**Corrigé à la cause** : `mondeAusSpeicher` reprend le drapeau **du monde
lui-même** (`app:demoglobal.aktiv`, que la maison écrit dans le réel quel que
soit l'état de la page). Témoin ⑥ ter dans `orakel-soir.test.js` : le drapeau
laissé **à l'envers** par ce qui a tourné avant ne doit rien changer au plan, aux
semaines manquantes ni à l'argent. **Il mord : garde retirée → 3 rouges.**

## 14.2 Et ma table du §13.2 n'est PAS contaminée — vérifié, pas supposé

J'avais annoncé à la coordination que ma table jour par jour était suspecte.
**Elle ne l'est pas**, et je l'ai éprouvé de la seule façon qui tranche : **un
jour par PROCESSUS**, trois processus séparés. Les nombres sont identiques au
caractère près (30.11 `offen=33, bestaetigt=26` et `offen=14` ; 06.12 `offen=59`
et `offen=78` ; 09.12 avec `bestaetigt=27`). La fuite que je soupçonnais était
dans mon essai à deux modes, pas dans la table. **Je retire ma propre alerte.**

## 14.3 Le 04.12 a un nom, et quatre causes candidates sont réfutées

Le Drehbuch joue ce jour-là **`global.globalDemoAktivieren` à 19:07 et
`globalDemoDeaktivieren` à 19:08** (`2026-12-04.kontrolle.json`), et
l'horodatage du drapeau passe à 18:08 UTC — la même minute. `demo:state:conf2`
saute de 14 à **29**, exactement ce que le dépôt réel portait le 03.12 : c'est la
**photographie** du réel dans la copie. Et `state:conf2` tombe à **0**.

**Ce qui a vidé le réel reste non tranché par moi, et quatre candidats sont
réfutés par lecture du code** : la désactivation n'écrit que le drapeau ;
`demoRaumLeeren` écrit `sSet("demo:" + k, null)` avec le **préfixe explicite**,
donc ne touche jamais le réel ; `bloeckeVerschieben` **remappe** les clefs
(`b{n}` → `b{n+1}`) et préserve toutes les entrées ; et **aucun geste de remise à
zéro n'existe le 04.12** (524 gestes relevés, un seul `materialRepository.bewegungenLeeren`).

**Donc la phrase « `state:conf2` est vidé le 04.12 » est vraie et incomplète** :
elle l'est **pendant la fenêtre de démo globale du Drehbuch**, et le mécanisme
exact reste à nommer. Je le dis ainsi plutôt que de livrer une cause de plus à
réfuter.

## 14.4 Sept hypothèses à moi, tombées à la mesure en une journée

Dérive des indices de blocs ; bloc hors de portée ; erreur de catégorie de la
comparaison ; fausse accusation périmée des quatre soirs ; `demoRaumLeeren` qui
viderait le réel ; `bloeckeVerschieben` qui effacerait `conf2` ; et ma propre
alerte de contamination du §13.2. **Aucune n'a été publiée comme un fait.**

---

# 15. LES QUATRE NOTES DU RELIQUAT, ÉCRITES (15.10.2026)

Décision 3 du §12 du concept (ligne 396) : « Ce qui a un Rückweg est défait par
lui à l'écran, et compte comme preuve de RÜCKWEG ; **le reste est inscrit dans
l'oracle avec une note écrite.** Motif : ne rien effacer à la main, et ne rien
laisser que l'oracle ignore. » La moitié écran était faite
(`BEWEIS-2026-11-25.jsonl`, 10 lignes) ; **la moitié oracle ne l'était pas.**

**Les quatre objets, de la phrase de répartition de M2 elle-même**
(`RAPPORTS/M2-PHASE-E.md` ligne 108) : les **statuts de déplacement**
(`state:anwesen`, 4 personnes), les **documents dérivés** (`state:dokumente`,
37 + 8 versions), le **journal** (252 entrées) et la **semaine vide KW 49**
(`plan:week:30.11-06.12.26`, 0 Kasten). Chaque note dit ce que l'objet est,
pourquoi il n'a pas de Rückweg, qu'il reste en place sciemment, et ce que
l'oracle en dit — plus, pour trois d'entre elles, **ce qu'un comparateur doit
regarder ici avant de nommer un défaut d'app**.

**OÙ ELLES VIVENT, ET POURQUOI PAS LÀ OÙ ON ME LE DEMANDAIT.** La coordination
nommait `ORAKEL-2026-10-07.json`. **Son propre en-tête dit « dérivé par les
moteurs (jamais posé) »** : une note écrite à la main y contredirait son
contrat, et la dérivation suivante l'effacerait. Les notes vivent donc dans leur
source relue, `docs/AUTOPILOT/VT2609/LAUF-4/RELIQUAT-SANS-RUECKWEG.json`, et
**l'oracle du LAUF 4 les PORTE par dérivation** (`reliquatOhneRueckweg`, ajouté
par `_orakel-ableiten.test.js`). Les deux moitiés du motif tiennent alors
ensemble : l'oracle n'ignore plus rien, et **aucune ligne n'est posée à la main
dans un fichier qui se dit dérivé**. Mesuré : 65 lignes ajoutées à l'oracle,
**aucun nombre existant touché**.

**CLOCHE ET LOHNKOSTEN NE SONT PAS NOTÉS**, sur la décision de la coordination,
et l'abstention est **écrite** dans le registre plutôt que tacite : leur
répartition n'a été tranchée par personne, et une note les figerait.

**ET UNE NOTE M'A RENDU LA PIÈCE QUI MANQUAIT À MON §11** : la semaine vide KW 49
**est** `plan:week:30.11-06.12.26`, et M2 a mesuré qu'elle est créée **au seul
chargement** par la règle de la semaine courante (`src/lib/laufendeWoche.js`),
sans geste et sans ligne au journal. Mon calendrier ne pouvait pas en être la
cause — il bâtit l'index et les semaines du **même** ensemble — et je le savais
sans savoir d'où venait l'entrée. **C'est de là qu'elle vient**, et M2 écrit
« Le LAUF 4 créera la même ».

**UNE RÉSERVE SUR LE RELEVÉ, notée plutôt que recopiée** : le tableau de M2 écrit
« ces trois statuts » et en liste **quatre** (M01, M02, M03, M04). Les deux
lectures se tiennent — trois **valeurs** distinctes pour quatre **personnes** —
et la note porte sur les quatre.

**BANC GARDIEN** : `src/__tests__/lauf4/k3-reliquat-notes.test.js`, 4 essais,
EXIT=0. Il tient le lien source → oracle, exige que chaque note soit complète,
et interdit que Cloche et Lohnkosten y entrent. **Il mord** : note retirée de
l'oracle → 1 rouge, et la dérivation la remet.

## 14.5 CE QUI VIDE `state:conf2` LE 04.12 N'EST NI L'APP NI LE DREHBUCH — sept candidats éliminés

La coordination porte cette mesure chez M4, donc je la pousse jusqu'au bout de
ce que la lecture permet. **Le fait reste** : le dépôt réel passe de **29** le
03.12 à **0** le 04.12, puis remonte à 15 le 05.12.

**LES SEPT CANDIDATS, ÉLIMINÉS UN À UN :**

1. **`globalDemoDeaktivieren`** — n'écrit que le drapeau, rien d'autre (lu).
2. **`demoRaumLeeren`** — son `leer` est `sSet("demo:" + k, null)`, **préfixe
   écrit en dur** : il ne peut pas atteindre une clef réelle.
3. **`demoWeltFotografieren`** — **toutes** ses écritures portent `"demo:" + k`,
   plus le drapeau, qui vit dans le réel par dessein. Aucune clef réelle touchée.
4. **`bloeckeVerschieben`** — **remappe** (`b{n}` → `b{n+1}`) et préserve chaque
   entrée ; et il est joué à **18:51**, AVANT la fenêtre de démo (19:07–19:08).
5. **Un lire-modifier-écrire à cheval sur le changement de drapeau** — la
   mécanique aurait expliqué un écrasement, mais **aucun écrivain de `conf2` ne
   straddle** : 18:51/18:52 avant, 20:48 après. Mesuré sur les heures du Drehbuch.
6. **Les deux gestes de 20:48** — `zeileEntfernt` (semaine 30.11, bloc 2, rangée
   0) et `zuruecknehmen` (semaine 23.11, Camille Perrin) : **étroits par leur
   entrée**, ils ne peuvent pas retirer 29 entrées.
7. **Un geste de remise à zéro** — **il n'en existe aucun le 04.12**, sur 524
   gestes relevés (le seul voisin est `materialRepository.bewegungenLeeren`).

**CONCLUSION, ET ELLE EST UTILE MÊME SANS LE MÉCANISME : le vidage ne vient ni
du module de démo, ni d'aucun geste du Drehbuch de ce jour.** Le suspect restant
est donc **la façon dont le banc enchaîne et persiste ses instantanés d'un jour
au suivant** (`herkunft: SCHNAPPSCHUSS-BANC-2026-12-03.json`) — et cela
appartient au joueur du banc, pas à mon lot ni à l'app.

**CE QUE J'AI ESSAYÉ ET QUI NE PROUVE RIEN**, dit pour que personne ne le
reprenne comme un indice : le 04.12 porte `FEHLER: 2` dans sa propre somme, mais
sept autres jours en portent aussi (jusqu'à 6 le 27.11 et le 29.11). **Le signal
ne discrimine pas**, et je ne le donne pas pour une piste.

**POUR QUI VOUDRA LE TRANCHER**, le test est nommé : rejouer le 04.12 seul depuis
l'instantané du 03.12 et relever `state:conf2` **avant** 19:07, **entre** 19:07 et
19:08, et **après** 20:48. Trois relevés suffisent. Je ne l'ai pas fait : rejouer
le banc n'est pas de mon lot, et le faire depuis chez moi mesurerait mon rejeu,
pas le sien.

## 16. La cardinalité de `nachweise-erzeugen` : tranchée, et prouvée sur la vraie porte

**La question que je portais** était la troisième de mes trois : le geste
`2026-12-03|lohn|nachweise-erzeugen|2026-11#v3` porte
`eingabe { "monat": "2026-11", "maenner": 15 }`, et la porte
`src/modules/lohn/repository.js:915` — `nachweisErzeugt({ monat,
mitarbeiterId, name, bereich, datei, akteur })` — ne connaît pas de champ
`maenner` et refuse sans `mitarbeiterId` (« Mitarbeiter ist Pflicht »). Deux
lectures étaient ouvertes : **l'appelant déplie en quinze appels**, ou **le
geste est faux et c'est lui qu'il faut réécrire**.

**La règle que la coordination a donnée le 15.10** : si l'`erwartet` du geste
nomme UN résultat, l'appelant déplie ; s'il nomme les quinze, c'est le geste
qui est faux. **Appliquée, elle ne laisse pas d'ambiguïté**, et je le dis avec
son `erwartet` sous les yeux :

```
"erwartet": { "ergebnis": "ok", "werte": [
  { "was": "Nachweise du lauf (15 hommes × 2 mois)", "wert": "30",
    "orakel": "orakel.json#nachweis.dokumente" },
  { "was": "delta Nachweis contre Brutto", "wert": "0,00 €",
    "orakel": "orakel.json#nachweis.delta" } ] }
```

Il nomme **UN** `ergebnis` et **DEUX AGRÉGATS** — 30 documents, soit 15 hommes
× 2 mois, et un delta de 0,00 € — **jamais quinze résultats**. Et les deux
agrégats ne font pas que trancher : ils confirment. **Un total ne se vérifie
qu'APRÈS les quinze écritures.** Un geste qui rendrait quinze verdicts n'aurait
rien à additionner ; celui-ci attend un chiffre unique qui n'existe que la
boucle finie. **Verdict : l'appelant déplie. Le geste est juste.**

**CE QUE LE BANC PROUVE** (`src/__tests__/vt2609/welt/_orakel-adaptateur.test.js`,
quatrième cas, `ORAKEL_ADAPTER=1`, 4 tests EXIT=0) — sur la porte réelle, pas
sur une maquette :

1. **L'entrée du geste telle quelle est refusée**, et pour la bonne raison :
   `nachweisErzeugt({ monat: "2026-11", maenner: 15 })` lève, et le motif
   nomme `Mitarbeiter`. Ce n'est pas un refus de hasard que j'aurais pris pour
   une preuve — je l'ai assorti du motif exigé.
2. **Les quinze appels dépliés passent tous les quinze**, un par homme du sol
   (`DATENSATZ.mitarbeiter`, dont le banc vérifie d'abord qu'il en porte bien
   quinze), et **la porte rend sa clef à chacun**.
3. **Les quinze clefs sont DISTINCTES** — `new Set(clefs).size === 15`. C'est
   l'assertion qui compte : si la porte dérivait sa clef du seul mois, les
   quinze appels s'écraseraient l'un l'autre et le compte de 30 documents
   serait faux en silence. **Aucun homme n'écrase son voisin, mesuré.**

**ET POURQUOI LE DÉPLIAGE EST LA BONNE FORME**, et non un détail de confort :
un geste unique dont le succès dépend de quinze écritures ne rend qu'**UN**
verdict, et on ne saurait jamais laquelle des quinze a échoué. Mesuré aussi :
un seul homme manquant suffit à faire tomber l'appel, **sans dire lequel**.

**CE QUI RESTE À FAIRE, ET CE N'EST PAS CHEZ MOI** : l'appelant est
`aufrufer.mjs`, du lot K2. **Je ne le touche pas.** La règle à y poser, en une
phrase, est celle-ci — *pour `nachweise-erzeugen`, boucler sur les quinze
hommes du sol et appeler `nachweisErzeugt({ monat, mitarbeiterId: m.id, name:
m.name, bereich })` une fois par homme ; le `maenner: 15` du geste est le
compte attendu de la boucle, pas un champ d'entrée* — et le banc ci-dessus est
là pour qu'elle n'ait pas à être recrue sur parole.

**CE QUE JE N'AI PAS PROUVÉ**, dit franchement : je n'ai pas joué les 30
documents des DEUX mois (le geste en nomme deux, novembre et le mois d'avant),
seulement les quinze de `2026-11`. La cardinalité par mois est prouvée ; le
facteur 2 des mois, lui, se lit dans l'`erwartet` et n'est pas mesuré ici.

## 17. ⓐ Le prix de `kalender.js:489-494`, chiffré AVANT — et il dit NE PAS RETIRER

**L'ORDRE REÇU** était clair : « chiffre d'abord QUI tombe — quel lot, quel
banc, quelle clause dépendent du mois étant clos à ce moment-là — et envoie-moi
cette liste AVANT de retirer la ligne. » Je l'ai fait. **Et le chiffrage a
retourné ma propre accusation : la ligne est INNOCENTE du rouge que je lui
imputais.** C'est la troisième fausse accusation que je retire, et la première
que j'attrape avant d'avoir rien cassé — parce que le prix a été chiffré avant.

### 17.1 Ce que la ligne est, exactement

`src/__tests__/vt2609/welt/kalender.js:488-495` (`woche3Spielen`) :

```js
const ma = w3.monatsabschluss;
if (ma && ma.spielt && bis(ma.datum)) {        // 488
  vi.setSystemTime(w3Uhr(ma.datum, 18));       // 490
  await alsAkteur(AKTEURE.lohn, async () => {
    await abschlussRepository.schliessen({ monat: ma.monat, … });   // 491
    await bueroRepository.monatSchliessen(ma.monat, …);             // 492
  });
  out.abschluss = ma.monat;                    // 494
}
```

Deux portes, pas une : **491 ferme le Monatsabschluss**, **492 ferme le
Büro-Monat**. Le sol qui l'arme est `DATENSATZ.woche3.monatsabschluss`
(`{ spielt: true, monat: "2026-11", datum: "2026-12-03" }`), ce qui m'a permis
de **simuler le retrait sans toucher le fichier** : `spielt = false` fait
exactement ce que retirer le bloc ferait, et le sol est remis après.

### 17.2 LE FAIT QUI RETOURNE TOUT : dans la chaîne du banc, la ligne ne joue JAMAIS

`tagSpielen` (`scripts/v10/lauf4/banc/spieler.mjs:374`) ne rejoue pas le
calendrier par jour. Le monde d'un jour vient de **l'instantané de la veille**,
et la seule fois où le calendrier tourne, c'est au J0 :
`weltJ0()` → `kalenderSpielen(FENSTER.j0)` avec `FENSTER.j0 = "2026-11-25"`
(`scripts/v10/lauf4/d0.mjs:53`). Or `bis = (iso) => iso <= bisDatum`
(`kalender.js:134`), donc `bis("2026-12-03")` est **faux** au J0.

**MESURÉ, pas déduit** — les deux clefs du verrou après `kalenderSpielen(bis)` :

| `bis` | `state:monatsabschluss` | `state:bueroabschluss` |
|---|---|---|
| `2026-11-25` (le J0 du banc) | **null** | **null** |
| `2026-12-02` | null | null |
| `2026-12-03` | `2026-11: geschlossen` | `2026-11: geschlossen` |
| `2026-12-16` | `2026-11: geschlossen` | `2026-11: geschlossen` |

**Donc le bloc n'a aucun effet sur les 513 contrôles CLOSED MONTH du banc**, ni
pour les servir ni pour les gêner. Mon « douzième acte du même vice » visait la
mauvaise cause.

### 17.3 La vraie cause des trois rouges du 03.12 : le Drehbuch contre lui-même

La chronologie du verrou, telle que le Drehbuch l'écrit, et les verdicts tels
que le banc les a inscrits (`BEWEIS-BANC-*.jsonl`) :

| heure | porte | mois | attend | le banc obtient |
|---|---|---|---|---|
| 26.11 13:06 | `bueroRepository.monatSchliessen` | 2026-11 | ok | **PASS, ok** |
| 03.12 14:00 | `abschlussRepository.schliessen` | 2026-11 | ok | ok |
| **03.12 14:10** | `bueroRepository.monatSchliessen` | 2026-11 | ok | **refus : « Büro-Monat 2026-11 ist bereits geschlossen. »** |
| **03.12 18:00** | `abschlussRepository.schliessen` | 2026-11 | ok | **refus : « Monat ist bereits geschlossen »** |
| 03.12 19:41 | `bueroRepository.monatSchliessen` | 2026-11 | refus | PASS, refus |
| 06.12 09:05 | `bueroRepository.monatOeffnen` | 2026-11 | ok | **refus : « Rolle fehlt »** |
| **06.12 11:05** | `bueroRepository.monatSchliessen` | 2026-11 | ok | **refus : « bereits geschlossen »** |

**La chaîne de causes est entière, et mon monde n'y figure pas :**

1. Le Drehbuch ferme le Büro-Monat de novembre **le 26.11 à 13:06**, et ce
   geste PASSE.
2. **Aucun geste ne le rouvre** entre le 26.11 et le 03.12 (le seul
   `monatOeffnen` du 03.12, à 20:47, attend lui-même un refus).
3. Donc le geste du **03.12 à 14:10**, qui attend « ok », est **irréalisable
   par construction** : il referme un mois fermé depuis huit jours.
4. Son unique réouverture, le **06.12 à 09:05**, échoue pour une autre raison —
   **son entrée ne nomme pas de rôle** (« Rolle fehlt »).
5. Donc la troisième fermeture, le **06.12 à 11:05**, échoue à son tour.
6. Et côté Monatsabschluss, le **18:00** du 03.12 attend « ok » après que son
   propre **14:00** a déjà fermé novembre.

**Quatre rouges, trois causes, toutes dans le Drehbuch**, et le remède de
chacune tient en une ligne de son JSON : donner un `rolle` au
`bueromonat-oeffnen` du 06.12 ; et pour le 14:10 du 03.12 comme pour le 18:00,
soit une réouverture avant, soit un `erwartet: "refus"` qui dise la vérité du
monde. **Je ne touche pas au Drehbuch** — ce n'est pas mon lot — mais la cause
est nommée avec sa ligne et son heure.

### 17.4 Le prix du retrait, s'il avait eu lieu — chiffré

Simulé par le sol (`spielt = false`), monde rebâti jusqu'au 16.12, tout mesuré :

**CE QUI NE BOUGE PAS** (et c'est la seule bonne nouvelle) :

- **L'argent, au centime.** `lohnJeMonat` identique aux quatre horizons
  mesurés : `2026-11 = 43 605,48 €`, `2026-12 = 47 894,52 €`. Le commentaire du
  calendrier (« Elle ne change aucun nombre ») dit vrai, mesuré.
- **Les compteurs des 28 soirs : zéro changement**, identiques au 03.12, au
  04.12, au 09.12 et au 16.12.

  **ET JE RETIRE UNE « CORRECTION » QUE J'AVAIS FAITE À TORT**, dans la
  première version de cette section et dans ma ligne d'état du 15.10 : j'y
  écrivais que les compteurs du soir sont « SEIZE et non vingt-trois », en
  croyant corriger un chiffre faux. **Les deux chiffres sont justes, et ils ne
  comptent pas la même chose** — mesuré sur `orakel.json#tagesJalon.tage`,
  jour du 04.12 : **16 clefs de tête, 23 FEUILLES à plat**, parce que six
  compteurs sont des objets (`abwesenheiten.krank/.urlaub`,
  `lohnabzuege.anzahl/.summe`, `vorschuesse.beantragt/.abgezogen`,
  `material.ausgaben/.verluste/.rueckgaben`,
  `lohnFreigabe.freigegeben/.zurueckgenommen`,
  `lohnKlaerung.faelle/.offen`). Mes propres bancs disaient donc vrai :
  `orakel-soir.test.js:68` exige `23` **à plat** et il est vert ;
  `orakel-chemins.test.js:41` compte `28 soirs × 23 = 644` chemins. **C'est ma
  correction qui était fausse, pas le chiffre corrigé**, et la leçon est à mon
  compte : on ne corrige pas un nombre sans mesurer CE QU'IL COMPTE.

**CE QUI TOMBE** :

| ce qui tombe | mesure |
|---|---|
| `orakel.json#verriegelungFamilie` | **36 feuilles sur 129 changent** |
| ↳ `klassen.verriegelt.pforten` | `["buero","zeitbefund","fuhrpark","material","kraftstoff","durchfuehrung"]` → **`[]`** |
| ↳ `klassen.ohneVerriegelung.pforten` | 2 portes → **8 portes** |
| ↳ les six portes | `urteil: "verriegelt"` → **`"ohne Verriegelung"`**, et elles **ÉCRIVENT** là où elles refusent (`geschrieben: []` → `["state:buero", …]`) |
| `orakel.json#monatsverriegelung` | **4 feuilles changent** : `vorher/nachher["2026-11"]` `true` → `false`, et `bueroImGeschlossenenMonat` « refusé / Büro-Monat 2026-11 ist geschlossen. » → **« accepté / null »** |
| `src/__tests__/vt2609/welt/vt2609-welt.test.js:676` | `expect(f).toEqual(ORAKEL.verriegelungFamilie)` → **ROUGE** |
| `src/__tests__/vt2609/welt/vt2609-welt.test.js:719` | `expect(v).toEqual(ORAKEL.monatsverriegelung)` → **ROUGE** |
| `src/__tests__/lauf4/k3-monat-clos-zeitbefund.test.js:60` | `mondeJusqua("2026-12-09")` : **perd sa prémisse** — mon banc du mois clos n'aurait plus de mois clos |
| `src/__tests__/vt2609/welt/_orakel-ableiten.test.js:111, :283` | les deux mondes dérivés (16.12 et phase A2 = 05.12) |
| `src/modules/dokumentation/__tests__/buecher.test.js:590` | `mondeJusqua(VT_PERIODE.bis)` — **le seul banc hors de mon lot**, et le calendrier le nomme déjà dans son propre commentaire |

**QUEL LOT PAIE : presque tout est à moi.** `kalender.js`,
`vt2609-welt.test.js`, `_orakel-ableiten.test.js`, `messung.js`,
`k3-monat-clos-zeitbefund.test.js`, `_orakel-adaptateur.test.js` portent mes
propres têtes. Le seul banc étranger est `buecher.test.js` (ère LAUF 3, aucun
lot du LAUF 4 ne l'a touché). **Il n'y avait donc presque personne à
prévenir** — et c'est une mesure, pas une excuse : si la liste avait été
longue, elle l'aurait dit.

**ET LE PRIX QUI COMPTE N'EST AUCUN DE CES ROUGES.** Les deux clefs se
DÉRIVENT : après le retrait, re-dériver l'oracle ne le ferait pas rougir — il
**écrirait tranquillement que l'app n'a aucun verrou de mois**, six portes
passant de « verrouillé » à « sans verrou », avec l'écriture pour preuve.
**L'oracle mentirait sur l'app, en vert.** C'est exactement le faux vert que ma
clause R8 existe pour empêcher, et il serait venu de ma main.

### 17.5 Ma réponse à ⓐ

**NE PAS RETIRER `kalender.js:489-494`.** Les trois raisons, dans l'ordre de
force :

1. **Elle ne cause pas le rouge que je lui imputais** : dans la chaîne du banc
   elle ne joue jamais (mesuré : les deux clefs sont `null` au J0), et les
   quatre rouges du verrou viennent du Drehbuch contre lui-même.
2. **Dans la chaîne `mondeJusqua`, elle n'est pas un vice mais la PRÉMISSE** :
   `verriegelungFamilie` et `monatsverriegelung` n'existent que parce que
   novembre est clos. Retirer la ligne ne libère pas un geste du Drehbuch — ça
   retire sa question à l'oracle.
3. **Le retrait ne rougirait pas, il mentirait**, et un faux vert coûte plus
   qu'un rouge.

Ce qui reste vrai de mon constat d'hier, et que je ne retire pas : **une porte
fermée par le monde ET par le Drehbuch est une ambiguïté**, et le jour où le
Drehbuch réparera ses quatre rouges, le bloc devra être relu avec lui. La
différence est qu'il sera alors retiré **comme la conséquence d'une réparation
faite**, pas comme son moyen.

### 17.6 LE GAIN INATTENDU : 139 rouges, une mécanique, une ligne de remède

En cherchant qui dépendait du mois clos, j'ai mesuré un rouge voisin —
`2026-12-03|lohn|monat-zu|bueroRepository.monatPruefen#kontrolle`, qui attend
un refus et obtient **ok** — et sa cause n'est ni l'app ni le Drehbuch.

**PROUVÉ sur la vraie porte**, dans un monde où le Büro-Monat de novembre est
clos :

| appel | résultat |
|---|---|
| `bueroRepository.monatPruefen.length` | **0**, et son texte est `(...a) => sSeriell(key, …)` |
| `monatPruefen({ monat: "2026-11", akteur: … })` | **ok**, et elle rend **0** : la garde ne mord pas, rien n'est écrit, et le geste se dit réussi |
| `monatPruefen("2026-11", "VT2609 Lohn · Sabine Krug")` | **refus : « Büro-Monat 2026-11 ist geschlossen. »** — mot pour mot ce que le Drehbuch attend |

**La mécanique** : `seriellesRepository` (`src/lib/storage.js:1559-1572`)
réenveloppe chaque porte d'écriture en `(...a) => sSeriell(key, () =>
wert.apply(repo, a))`. **La signature de la porte devient invisible** depuis
l'export : lue sur `bueroRepository`, elle n'a aucun paramètre nommé ; elle ne
se lit que sur `_roh`. Le joueur, qui lit la signature « son texte, pas une
table recopiée » (`aufrufer.mjs:838`), ne voit donc rien et passe un seul
objet — que `monatPruefen(monat, akteur)` reçoit comme son `monat`. `wennOffen`
(`buero.js:162`) cherche alors `ab[{objet}]`, ne trouve rien, et **laisse
passer**. C'est aussi pourquoi `monatSchliessen` a dû recevoir un adaptateur
écrit à la main (`aufrufer.mjs:1869`).

**LA CLASSE, MESURÉE** sur les 28 fichiers de preuve (6 784 lignes, 2 313
FAIL), la signature de chaque porte étant lue **à son propre `torOrt`**, celui
que le Drehbuch inscrit :

| | portes | FAIL |
|---|---|---|
| « attend refus, obtient **ok** » (faux verts) | 230 | **298** |
| ↳ adaptateur déjà écrit dans `aufrufer.mjs` | 45 | 67 |
| ↳ **sans adaptateur, et la porte prend ses arguments UN PAR UN** | **102** | **139** |
| ↳ sans adaptateur, mais la porte prend un objet | 81 | 90 |
| ↳ non classables | 2 | 2 |

**CE QUE JE REVENDIQUE ET CE QUE JE NE REVENDIQUE PAS** : j'ai prouvé **UN**
membre de cette classe sur la vraie porte, et nommé sa mécanique. **139 est la
TAILLE de la classe, pas un nombre de cas prouvés** — d'autres causes peuvent
s'y mêler. Mais la classe est définie par une mesure exacte (signature lue à la
ligne que le Drehbuch nomme), pas par une ressemblance.

**LE REMÈDE, et il n'est pas chez moi** : `aufrufer.mjs` est du lot K2. La
règle à y poser, en une phrase — *lire la signature sur `_roh` et non sur
l'export enveloppé par `seriellesRepository`, ou, à défaut, écrire l'adaptateur
positionnel des 102 portes de la table* — et la plus pressée, puisqu'elle porte
un verrou d'argent : `"bueroRepository.monatPruefen": (eingabe, ctx) => ({ args:
[eingabe.monat, ctx.akteur.name] })`, exactement sur le modèle de
`monatSchliessen` à la ligne 1869.

## 18. La file de M4 servie : `D-IDEM-SANS-GARDE` juste sur l'argent, périmé sur la cause

**POURQUOI CELUI-LÀ.** Mes onze rouges sont tous déclarés chez d'autres et les
21 soirs muets demandent une ligne dans la preuve du banc (§17.5 et la
vérification de `bilan.mjs` ci-dessous). L'ordre de la campagne dit alors :
servir la file de M4 **sur les clefs que l'oracle touche**, le déclarer, et
corriger — **priorité à l'argent ou à un droit**.
`bueroRepository.eintragen` est une de ces clefs : c'est elle qui alimente
`orakel.json#bueroMonat.2026-11` et le compteur du soir `bueroTage`. Et le
constat porte de l'argent. Il passe donc devant.

**CE QUE LA FILE EN DIT** (`BEFUNDE-M4-PART-D-APP.jsonl`, `D-IDEM-SANS-GARDE`,
**15 gestes**, 30 causes, `chez: D-IDEM`) : « bueroRepository.eintragen :
aucune garde du tout, 8 h payables au lieu de 4. Même racine que
`D-IDEM-PATRON`, même **BLOQUÉ** ». Et `D-IDEM-PATRON` est lui-même marqué
« **BLOQUÉ sur la forme du correctif** ».

**CE QUE LE CODE D'AUJOURD'HUI FAIT** (clause 546), rejoué sur la vraie porte —
`src/__tests__/lauf4/k3-buero-idem-befund.test.js`, 4 tests, EXIT=0, et
`git diff src/modules src/lib` reste VIDE :

| ce que j'ai joué | mesuré |
|---|---|
| ① même `clientRequestId` deux fois | **UNE ligne**, et le second appel rend **le même `id`** que le premier, sans erreur ; `erfasst` +4, pas +8 |
| ② **sans** clef, deux fois | **DEUX lignes**, deux `id` distincts, `erfasst` **+8 pour quatre heures travaillées** |
| ③ l'argent avant la validation | `erfasst` triplé, **`betrag` INCHANGÉ** : le bureau ne paie que les heures validées |
| ③ l'argent **après** `monatPruefen` | `stunden` passe à 12, **`betrag` 235,20 € → 705,60 €** — **TRIPLÉ pour une seule matinée** |
| ④ qui frappe la clef au banc | **39 gestes** du Drehbuch sur cette porte, **ZÉRO** `clientRequestId` |

**LE VERDICT, EN TROIS POINTS, ET IL DÉBLOQUE LE CONSTAT :**

1. **« Aucune garde du tout » n'est plus vrai.** Depuis le 14.10 — **forme (a),
   tranchée par Wilfrid**, le commentaire de la porte le date lui-même — la
   garde existe et **elle mord** : `buero.js:249-252`, `clientRequestId`
   frappée par l'ÉMETTEUR, une clef déjà vue rend la ligne déjà écrite. Mesuré,
   pas lu.
2. **Elle ne mord que si l'émetteur frappe une clef, et au banc personne ne la
   frappe.** Zéro sur 39 gestes, et `aufrufer.mjs` n'en frappe que pour **une
   autre** porte (`banc:${ctx.geste.id}`, ligne 1675).
3. **Le paiement a un pas de plus que le constat ne le dit** : le doublon est
   enregistré tout de suite, mais n'est payé qu'une fois le mois VALIDÉ. Ce qui
   ne sauve rien — le Drehbuch valide — mais ce n'est pas la même phrase, et
   une phrase fausse envoie chercher au mauvais endroit.

**DONC CE CONSTAT N'EST PAS « BLOQUÉ SUR LA FORME DU CORRECTIF ».** La forme a
été tranchée et livrée le 14.10. **Ce qui reste est la clef de l'émetteur**, et
elle n'est pas chez D-IDEM : c'est une ligne chez l'appelant du banc, **lot
K2**, dont le précédent est déjà dans son propre fichier :

```js
"bueroRepository.eintragen": (eingabe, ctx) => ({ objekt: { ...eingabe,
  clientRequestId: eingabe.clientRequestId || `banc:${ctx.geste.id}` } })
```

Et `banc:<id du geste>` est **la bonne forme pour les deux contrôles qui
portent ce rouge** : DOUBLE CLICK et IDEMPOTENCE rejouent **le même** geste,
donc la même clef, donc la garde mord ; deux gestes **différents** qui
saisissent la même matinée gardent des clefs différentes, et c'est juste.
**Je ne l'écris pas** — `aufrufer.mjs` n'est pas mon lot — mais elle est
prouvée, et le banc est là pour que K2 n'ait pas à me croire sur parole.

**CE QUE JE N'AI PAS FAIT, dit franchement** : je n'ai pas rejoué les 15 gestes
du banc eux-mêmes (ils appartiennent au joueur de K2), et je n'ai pas touché à
`D-IDEM-PATRON` — les 12 autres portes de la même racine, dont 4 portent de
l'argent. Si leur garde est armée par l'`id` et inerte à la création, comme la
file le dit, alors leur remède n'est PAS la clef de l'émetteur et mon résultat
ne s'y transporte pas. **Une mesure, une porte.**

## 19. La famille entière : 63 rouges tenus par une garde POSÉE que personne n'arme

Le §18 a réglé une porte. En la réglant, j'ai vu que sa cause n'était pas la
sienne — alors j'ai mesuré **toute la famille**, et l'objet est dans l'outil,
pas dans ce rapport : `scripts/v10/lauf4/k3-clef-emetteur.mjs`, qui **sort 1**
tant qu'une garde reste inerte.

**CE QU'IL MESURE, porte par porte** : pour chaque entrée encore ouverte des
familles `D-IDEM-PATRON`, `D-IDEM-SANS-GARDE` et `D-IDEM-CREATION`, il lit le
**corps** de la porte à son propre `ort` et cherche `clientRequestId` ; puis il
lit **qui frappe la clef** — les gestes du Drehbuch et l'adaptateur de
l'appelant. Le trou qu'il nomme est précis : **une porte qui PORTE la garde et
ne reçoit JAMAIS de clef est une garde inerte**, donc un doublon payé en
silence.

| | portes | gestes rouges |
|---|---|---|
| famille `D-IDEM` encore ouverte dans la file de M4 | **36** | **87** |
| garde **déjà posée** dans l'app | **21** | **69** |
| encore **sans** garde | 15 | 18 |
| **GARDE INERTE** — posée, jamais armée par une clef | **19** | **63** |

**CE QUE CELA DIT DE LA FILE** : « BLOQUÉ sur la forme du correctif » est
périmé pour **21 portes sur 36, qui portent 69 des 87 gestes rouges**. La
forme a été tranchée par Wilfrid le 14.10 et livrée. **Ce qui reste n'est pas
une décision, c'est une clef**, et elle est chez l'appelant du banc.

**LA RÈGLE QUI LES COUVRE TOUTES, EN UNE LIGNE** — et c'est le point : le champ
porte **le même nom dans les 21 portes**, parce que `clientRequestId` est
l'idiome de la maison (`todoSpeichern`, `berichtSpeichern`, et les commentaires
du 14.10 le disent eux-mêmes). Il ne faut donc **pas** 21 adaptateurs :

```js
// pour toute porte dont le corps nomme `clientRequestId` :
clientRequestId: eingabe.clientRequestId || `banc:${ctx.geste.id}`
```

Et `banc:<id du geste>` est **la bonne clef pour les deux contrôles qui portent
ce rouge** : DOUBLE CLICK et IDEMPOTENCE rejouent **le même** geste, donc la
même clef, donc la garde mord ; deux gestes **différents** qui écrivent la même
chose gardent des clefs différentes, et c'est juste. **`aufrufer.mjs` est le
lot K2 : je ne l'écris pas.**

### 19.1 Ce que cet outil ne dit pas, et ma propre erreur dedans

**IL LIT DU TEXTE, PAS UN COMPORTEMENT.** « Garde posée » veut dire que le
corps de la porte **nomme** `clientRequestId` — pas que la garde **mord**. Pour
`bueroRepository.eintragen` le mordant est **prouvé** (§18, 4 tests EXIT=0) ;
pour les vingt autres **il reste à prouver une par une**, et je ne le
revendique pas.

**ET L'ERREUR QUE J'AI FAITE EN L'ÉCRIVANT, parce qu'elle est instructive** :
ma première version coupait le fichier sur `\n  async <nom>` en gardant le
morceau 0. Or la déclaration de la porte **est** un `async <nom>(` : le morceau
0 était donc ce qui **précède** la porte, vide ou presque. Le balayage a rendu
« sans garde » pour **deux portes dont j'avais lu la garde de mes yeux dix
minutes plus tôt** — et c'est cette contradiction, pas une relecture, qui m'a
fait trouver le défaut. **Un outil qui contredit une lecture directe est
l'outil qui a tort.** Corrigé : on cherche la déclaration **par son nom** autour
de la ligne annoncée, dans une fenêtre de ±150 lignes — large parce que les
`ort` de la file sont parfois une façade (`fahrzeugDokumentAnlegen` est annoncé
à `:984` et déclaré à `:1038`) — et on s'arrête à la déclaration suivante. Le
prix de la fenêtre large est qu'un homonyme pourrait être attrapé : **l'outil
rend donc la ligne qu'il a retenue**, et j'ai vérifié à l'œil les cinq portes
que la fenêtre étroite ne lisait pas (`fahrzeugAnfrageStellen:1104`,
`panneMelden:1345`, `fahrzeugDokumentAnlegen:1038`,
`dokumentSpeichern:3236`, `kostenSpeichern:3296` — les cinq sont les bonnes
fonctions, et les deux dernières sont bien **sans** garde).

**POURQUOI UN OUTIL ET PAS UN BANC** : le nombre de portes gardées va changer à
chaque correctif, dans les deux sens. Un banc qui l'épinglerait rougirait au
premier **progrès**, sans qu'aucun défaut existe — exactement le faux témoin
que la coordination m'a appris à ne plus écrire. L'outil sort 1 tant qu'une
garde reste inerte, et 0 le jour où plus aucune ne l'est.
