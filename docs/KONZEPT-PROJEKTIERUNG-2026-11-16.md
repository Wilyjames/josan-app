# KONZEPT Projektierung : du SiPla à la Projektierung ATWS, automatiquement

Version 5 du 16.11.2026, soir (toutes les parties livrées le 16.11, ce que chacune fait et ne fait pas, la fiche des clés et des droits, les ordres du propriétaire et où chacun est tenu, la lecture rendue évidente et la KI en option : sections 10 à 13, en particulier 12 quater). Version 4 : le module complet sur la base du 16.11 (section 12 ter). Version 3 : la généralisation (section 12 bis). Version 2 après relecture complète page par page, tenue à jour pendant la construction : les sections 10, 10 bis et 13 disent ce qui est écrit et ce qui reste.

## 0 Le Wortlaut qui fait foi

Ordre du propriétaire du 16.11.2026, mot pour mot : « sur un sipla le module doit etre capable de determiner et faire le projktierung automatiquement .. regarde, analyse comprend tout les documentx 1 par 1 en profondeur .. lit tout ne saute rien et sort moi le concept du module ».

Puis, sur la version 1 : « tu dois recommencer la lecture de tout les document et tu ne saute aucun detail .. meme le dessins tu dois tout les lire et comprendre ».

Puis, pendant la construction, le même jour : « La vitesse dépend tjrs dc ça varie. Le zuschlag tu peux laisser à 25. Warngeber ce calcule ds lors que tu as trouvé le Annäherungstrecke en metre dc tu peux dire tt les 30 m tu pose 1 ou tt les 27 m » ; « tout le module tout biensure etre connecter au wochenplan » ; « il doit etre relier non seulement au wochenplan mais a toute l application ».

## 1 Ce qui a été lu, et comment

Trois archives, 64 fichiers, 51 documents distincts (les autres sont des doublons exacts, vérifiés par empreinte).

| Nature | Nombre | Rôle pour le module |
|---|---|---|
| SiPla finaux (`*_sipla.pdf`) | 23 | l'entrée complète **et** la sortie attendue : Abschnitt 1 à 7, avec l'Abschnitt 3 rempli et la Projektierung en annexe |
| SiPla « après Abschnitt 2 » (`*_a2.pdf`) | 18 | l'entrée réelle du module : ce que la maison reçoit de la BzS avant de planifier |
| Feuilles « Projektierung Sipla » isolées | 5 | la sortie, telle qu'elle sort du modèle Excel de la maison |
| Betra (dont une Berichtigung) | 4 | le contexte d'exploitation : Sperrungen, Baugleis, La, horaires |
| Avis de virement bancaire | 1 | sans rapport ; ignoré, rien n'en est repris |

**Méthode de la version 2.** Chaque page a été regardée en image, pas seulement en texte extrait : les 23 SiPla finaux, le SiPla sans version finale (NW1-26-03688), les 4 Betra avec tous leurs croquis. Les plans d'annexe et les feuilles de Projektierung ont été rendus en haute résolution et lus en gros plan ; un plan en bande de trente kilomètres, illisible à la taille de la page, a été découpé en six morceaux. Deux raccourcis, tous deux prouvés et non supposés :

- les pages de formulaire vierges (Abschnitt 6 et 7, Anlage 1 et 2) ont été vues une fois, puis comparées pixel par pixel dans les autres plans : identiques sous la bande d'en-tête ;
- les 17 `_a2` qui ont leur SiPla final sont identiques à lui page pour page (comparaison de pixels), sauf quatre pages, qui ont été vues : elles ne portent que le cadre de signature de l'Abschnitt 2.

Le SiPla final est donc l'`_a2` plus l'Abschnitt 3 et suivants. Chaque paire donne l'entrée et la bonne réponse : c'est ce qui rend l'automatisation prouvable.

Répartition des 23 SiPla finaux : 18 avec Projektierung ATWS (19 feuilles, un plan en porte deux), 5 sans (UV-Sperrung seule, circulation à 20 km/h, Feste Absperrung, Absperrposten). Dans trois des cinq « sans », la maison n'est pas le Sicherungsunternehmen : ce sont des plans de contexte.

Aucun de ces documents n'entre dans le dépôt : ils portent des noms de personnes et des numéros de téléphone.

## 2 Ce qu'est la Projektierung

Le Sicherungsplan (Vordruck 132.0118V10) est un formulaire en sept parties, produit par le SiPla-Workflow de la DB :

1. **Abschnitt 1**, l'entreprise qui travaille : quoi, où (Betriebsstelle, Gleis, km), type d'Arbeitsstelle, effectif, largeur de travail, Räumzeit, machines et Störschallpegel. Il peut y en avoir deux par plan, chacun avec sa propre Lageplanskizze en annexe.
2. **Abschnitt 2**, la BzS : pour chaque Arbeitsgleis (2.1) et chaque Nachbargleis (2.2), la mesure de sécurité retenue dans un catalogue coché avec ses critères d'exclusion, puis les vitesses (2.8, 2.9), les distances et les consignes libres (2.10 à 2.16).
3. **Abschnitt 3**, la maison : le tableau des Annäherungsstrecken (3.1), le Sicherheitsraum (3.4), les postes et Warngeber (3.5), les Absperrposten (3.7), les compléments (3.8), et en annexe la **Projektierung ATWS**.
4. Abschnitt 4 à 7 et Anlagen : signatures, Plausibilitätsprüfung, Einweisung, Sicherungsüberwachung, formulaires de chantier.

**Trois types d'Arbeitsstelle** existent dans l'Abschnitt 1.3, et le corpus les contient tous :

| Type | Ce que le SiPla donne | Vu dans |
|---|---|---|
| feste Arbeitsstelle | une longueur (15 m) ou rien | Kitzingen (premier Abschnitt 1), Lohr, Kandel, Lambrecht |
| kontinuierlich wandernd | une vitesse d'avancement (10 à 1000 m/h) et la Länge des wandernden Arbeitsbereiches (60, 200, 400 m) | Kitzingen (second Abschnitt 1), Heidingsfeld, Würzburg, Bad Neustadt, Niederbrechen |
| punktuelle Arbeitsstelle | une liste de points : km, longueur (10 m), durée (5 min), chemin vers le point suivant | les quatre plans de visite des installations de signalisation (Schweinfurt) |

**Deux éditions du formulaire** circulent : celle de 2023 (pied « Gültig ab 16.01.2023 ») et la version 2.0 (« Gültig ab 01.05.2026 »). Elles diffèrent par le libellé de la ligne du signal dans le tableau 3.1 (« Wa 2 Gefahrenraum räumen und meiden » en 2023, « Ro 5 » en 2.0), par les puces du catalogue et par la numérotation des pages. Le lecteur reconnaît l'édition au pied de page.

La Projektierung est une feuille A4 paysage, toujours la même :

- **En-tête** : de chaque côté « Von und Nach », le km du Beginn der Annäherungsstrecke et la longueur de l'Annäherungsstrecke ; au centre l'Auftragsort et l'Arbeitsstellenausdehnung.
- **Dessin** : un plan des voies avec cinq pictogrammes (section 7).
- **Remarque** sous le dessin : le type de chantier.
- **ATWS Konfiguration** : Arbeitsgleisbereich, von/bis, longueur, Annäherungsstrecke, Räumzeit, Sicherheitszuschlag, Störschallpegel, wandernd oui/non, Aufbauort der Zentrale, nombre de Warngeber par direction, Abstand der Warngeber, Art der Einschaltung (HFE ou TD), Warnsignal, Warnsignalpegel, Besonderheiten.
- **Angaben zur Projektierung** : numéro du SiPla, Gültig vom/bis (date et heure), remarque en rouge.
- **Signatures** : Planer, Planprüfer, puis Montage/Funktionsprüfung et TFA, laissés vides pour le chantier ; un cadre « Anschrift », toujours vide.

## 3 Ce que le module fait

**Entrée** : un PDF de SiPla après Abschnitt 2, déposé dans l'app. En option, la Betra et un plan des voies.

**Sortie** :

1. la **décision** par voie : faut-il une Projektierung, et laquelle ;
2. le **tableau 3.1** calculé et les textes 3.2 à 3.8, prêts à reporter dans le SiPla-Workflow ;
3. la ou les **feuilles de Projektierung** en PDF, au format de la maison ;
4. une **liste de contrôles** : ce qui a été lu, ce qui a été calculé, ce qui est douteux.

Le planificateur ne saisit plus rien ; il vérifie, corrige au besoin le placement des pictogrammes, et fait contrôler par une deuxième personne.

**Pourquoi cela presse.** Plusieurs plans sont planifiés à la dernière minute : un Abschnitt 3 signé à 01 h 18 et accepté par la BzS à 07 h 38 pour une entrée en vigueur à 08 h 00 ; un plan reçu trois jours avant le début. C'est dans ces plans-là que se trouvent les erreurs de la section 5.

## 4 Les règles, tirées des 23 plans

### 4.1 La mesure cochée décide de tout

| Voie | Mesure cochée par la BzS | Tableau 3.1 | Reste de l'Abschnitt 3 | Projektierung |
|---|---|---|---|---|
| Arbeitsgleis | 1, pas de circulation | Sperrung Ja, FA barré, tout « entfällt », signal Nein | | non |
| Arbeitsgleis | 2 avec « Fahren mit höchstens 20 km/h », sans avertissement | Sperrung Ja, FA barré, « entfällt » | 3.5 et 3.7 « entfällt » | non |
| Nachbargleis | 1, UV-Sperrung | Sperrung Ja, FA Nein, « entfällt », signal Nein | | non |
| Nachbargleis | 2, Feste Absperrung | Sperrung Nein, **FA Ja**, « entfällt » | Anlage 8 (Freigabe du système de FA) | non (c'est un dossier de FA) |
| Nachbargleis | 5, Sicherungsposten mit Handschalter für Warnsystem | Sperrung Nein, FA Nein, Zuschlag 25, Frist 25, Annäherungsstrecke, **signal Ja**, Arbeitsunterbrechung Nein | 3.5 « Siehe Projektierung », Anlage 9 | **oui** |
| Nachbargleis | 8, Absperrposten | Sperrung Nein, FA Nein, « entfällt », signal Nein | 3.7 « Asp mit direktem Zugriff auf die Versicherten », pas d'Anlage 9 | non |
| Nachbargleis | 3 et 4, ATWS (avec ou sans FA) | à calculer | | oui, mais **aucun exemple** dans le corpus |

Pas de voie voisine du tout (« Es ist kein Nachbargleis vorhanden ») ou pas d'Arbeitsgleis (« Es ist kein Arbeitsgleis vorhanden », travaux à côté de la voie) : la colonne n'existe pas, le reste s'applique tel quel.

L'origine de la deuxième ligne se lit dans les Betra : « Es erfolgt keine Warnung von Beschäftigten mittels ATWS oder Sicherungsposten in den gesperrten Gleisen … Der Triebfahrzeugführer fährt mit höchstens 20 km/h ». Une voie déclarée Baugleis n'a donc jamais de Projektierung ; c'est la voie voisine restée en service qui en décide.

### 4.2 Le calcul de l'Annäherungsstrecke

- **Vitesse** : celle de 2.9, « Für die Dauer der Arbeiten gilt », et non la vzul de 2.8. Preuve directe (NW1-26-04086) : vzul 100, vitesse pendant les travaux 80, Annäherungsstrecke signée 560 m, celle de 80 ; 100 aurait donné 700. La raison se lit dans une Betra : une Langsamfahrstelle abaisse la vitesse réelle de la voie voisine pendant le chantier.
- **Sicherheitsfrist** = Räumzeit + Sicherheitszuschlag. Dans les 18 plans : Zuschlag 25 s, Frist 25 s, case Räumzeit laissée vide en 3.1 et 0 sur la feuille, y compris dans les quatre plans où l'Abschnitt 1 annonce une Räumzeit de 5 s, et là où la BzS coche « Erhöhung der Sicherheitsfrist ».
- **Formule** : la vitesse est montée au palier de 20 km/h supérieur, convertie en m/s, multipliée par la Frist, puis arrondie à la dizaine de mètres supérieure.

| Vitesse 2.9 (km/h) | Palier | Annäherungsstrecke (m) | Vu dans |
|---|---|---|---|
| 60 | 60 | 420 | 6 plans |
| 80 | 80 | 560 | 2 plans |
| 100 | 100 | 700 | 1 plan |
| 110 | 120 | 840 | 5 plans |
| 140 | 140 | 980 | 3 plans |
| 150 | 160 | 1120 | 1 plan |
| 160 | 160 | 1120 | 2 plans |

Les 20 valeurs du corpus sortent toutes de cette formule. Le palier de 20 km/h est prouvé par 110 → 840 et 150 → 1120 ; sans palier on aurait 770 et 1050.

### 4.3 Du km du SiPla aux deux côtés de la feuille

Trois faits lus sur les plans changent la règle « km le plus bas moins l'AS, km le plus haut plus l'AS » de la version 1 :

1. **Les km viennent de l'Abschnitt 2, pas de l'Abschnitt 1.** Dans plusieurs plans le km de début de 1.3 est vide ; la feuille prend von/bis dans 2.1 ou 2.2.
2. **Le SiPla écrit parfois « von » plus grand que « bis »** (voie décrite dans le sens décroissant). Il faut d'abord ordonner.
3. **Le côté gauche de la feuille n'est pas toujours le petit km.** Il suit l'orientation du plan : à Heidingsfeld et Würzburg le plan a ses km décroissants de gauche à droite, et la feuille porte à gauche 135,515 + 0,840 = 136,355 et à droite 133,605 − 0,840 = 132,765.

Règle : la zone a deux extrémités ; à chacune, le Beginn der Annäherungsstrecke est l'extrémité **éloignée de la zone** de la longueur de l'Annäherungsstrecke. L'orientation gauche/droite est celle du plan choisi comme fond.

**L'Annäherungsstrecke se détermine par côté.** NW1-26-04085 a deux voies voisines en mesure 5 bout à bout, la même voie physique qui change de nom et de vitesse au km 139,005 : 80 km/h (560 m) côté Würzburg Hbf, 100 km/h (700 m) côté Heidingsfeld. La feuille faite à la main porte 560 des deux côtés ; côté Heidingsfeld il manque 140 m. Le module prend, à chaque extrémité, l'Annäherungsstrecke de la voie voisine qui borde cette extrémité, et la feuille devient 560 | 700.

**Deux voies voisines parallèles** (NW5-26-01876 : on travaille dans une voie puis dans l'autre, chacune étant la voisine de l'autre) : une feuille par voie voisine, 1120 et 980. Les deux feuilles faites à la main portent le même Arbeitsgleisbereich, sans dire laquelle vaut pour quelle voie ; le module nomme sur chaque feuille la voie protégée.

Autres champs :

- **Arbeitsstellenausdehnung** et **Länge der Arbeitsbereiche** : l'écart entre les deux km, en mètres.
- **Arbeitsgleisbereich** : la désignation de l'Arbeitsgleis (« Gleis 22G101 ») ; sans Arbeitsgleis, la Strecke.
- **Von und Nach** : les deux bornes citées en 1.3 : sur la ligne, les deux gares qui nomment le tronçon ou la ligne ; en gare, les deux signaux (« Gl. 7 von Vsig … bis Vsig … »).
- **Auftragsort / Betriebsstelle** : la Betriebsstelle de 1.3, ou « Freie Strecke » avec le numéro de ligne. Quatre feuilles de chantiers en gare portent seulement « Bahnhof », sans dire lequel.

### 4.4 Les valeurs fixes de la maison

Constantes sur 18 des 19 feuilles : Zentrale « bei den Versicherten », 1 Warngeber par direction, Abstand 30 m, Einschaltung HFE, signal WA2, Warnsignalpegel jusqu'à 120 dB(A), Störschallpegel « siehe 1. Seite », Räumzeit 0, Zuschlag 25, wandernde Baustelle Ja, et le texte « Projektierung umfasst die Gesamtausdehnung der Baustelle, die Position der Einschaltstellen müssen unter Berücksichtigung der Annäherungsstrecke dem Arbeitsabschnitt angepasst werden ».

La dix-neuvième (FF5-26-01069, bourrage mécanique, autre planificateur) est un second gabarit : 7 Warngeber par direction à 27 m, posés sur la Stopfmaschine, un Überwachungsposten dessiné, toujours HFE. 14 × 27 m font 378 m, pour une TWS limitée à 400 m par la BzS. Son dessin reprend les trois tronçons réels de bourrage, en cadres bleus avec leurs km. Cette feuille porte trois points à éclaircir : « wandernde Baustelle : Nein » alors que le SiPla dit kontinuierlich wandernd ; un km de Zentrale à 26,200, hors du chantier (54,000 à 60,030) ; et « Erhöhung der Sicherheitsfrist » cochée sans que la Frist dépasse 25 s.

### 4.5 Les textes sont des reprises

- 3.4 reprend 2.10 et 3.8 reprend 2.11, caractère pour caractère : un tiret initial ou une virgule finale parasite de la BzS se retrouvent tels quels dans l'Abschnitt 3.
- 3.5 vaut « Siehe Projektierung », l'annexe « Projektierung ATWS », 3.6 « entfällt », 3.2 « entfällt » sauf quand les Warngeber sont sur une machine (« Anbringung an der Stopfmaschine auf den dafür vorgesehen Standorten »).
- La case « Arbeiten finden neben dem Gleis statt » de 3.1 suit celle de 1.3.
- Les dates de la feuille sont celles de l'en-tête du SiPla (In Kraft / Außer Kraft), pas la durée des travaux de 1.4.
- La remarque sous le dessin et la ligne rouge viennent du type d'Arbeitsstelle de 1.3 :

| Type en 1.3 | Remarque sous le dessin | Ligne rouge |
|---|---|---|
| kontinuierlich wandernd, longueur N | « kontinuierlich wandernde Arbeitsstelle … HFE werden dem Arbeitsfortschritt angepasst … » | « Punktuelle Warnung im Arbeitsbereich N m » |
| deux Abschnitt 1, l'un fixe (15 m), l'autre wandernd (200 m) | idem | « Arbeitsstelle wandernd 200 m, Länge der festen Arbeitsstelle : 15 m » |
| punktuelle Arbeitsstelle, points de L m | à écrire : chantier ponctuel, liste des points | « Punktuelle Warnung im Arbeitsbereich L m » |

Les quatre feuilles de chantier ponctuel faites à la main gardent le texte « kontinuierlich wandernde » et « 60 m », alors que le SiPla dit punktuell et 10 m.

### 4.6 Le cas sans réponse : NW1-26-03688

C'est le seul `_a2` sans SiPla final : il n'a pas encore sa Projektierung. Travaux à côté de la voie, pas d'Arbeitsgleis, un Nachbargleis (5321, km 99,500 à 101,424) en mesure 5, circulations dans les deux sens à 110 km/h, avancement 1000 m/h. Avec les règles ci-dessus le module sortirait :

| Ligne | Valeur |
|---|---|
| Sperrung / Feste Absperrung | Nein / Nein |
| Sicherheitszuschlag / Sicherheitsfrist | 25 s / 25 s |
| Annäherungsstrecke | 840 m |
| Signal (Ro 5) / Arbeitsunterbrechung | Ja / Nein |
| Beginn der AS | km 98,660 et km 102,264 |
| Arbeitsstellenausdehnung | 1 924 m |
| Gültig | 26.10.2026 08:00 au 11.12.2026 18:00 |
| 3.1, case « neben dem Gleis » | cochée |
| 3.4 / 3.8 | repris de 2.10 et 2.11 |

Trois points que le module ne tranche pas seul : la Länge des wandernden Arbeitsbereiches est vide ; côté gare, l'Annäherungsstrecke entre dans un tronçon où le plan affiche 140 et 160 km/h, au-delà de celui pour lequel la BzS donne 110 ; et la BzS écrit en 2.14 que l'emplacement du poste à Handschalter doit être marqué précisément dans la planification, ce que le dessin schématique actuel ne fait pas. Ce plan sert de premier essai.

## 5 Ce que les feuilles faites à la main contiennent d'erreurs

Relevé en recalculant et en relisant les 19 feuilles :

| Feuille | Écart | Gravité |
|---|---|---|
| NW1-26-04027 | Beginn der AS 71,002 au lieu de 71,020 (chiffres intervertis) ; la feuille sœur 04062 porte bien 71,020 | chiffre de sécurité |
| NW1-26-04038 et 04061 | Beginn der AS 71,821 au lieu de 70,981 (l'Annäherungsstrecke ajoutée au lieu d'être retranchée) | chiffre de sécurité |
| NW1-26-04085 | deux voies voisines, 560 m et 700 m ; une seule valeur, 560, des deux côtés | chiffre de sécurité |
| NW5-26-01875, 01876 (2 feuilles), 01889, 01890 | remarque « kontinuierlich wandernde » et « 60 m » pour un chantier ponctuel à points de 10 m | description fausse |
| NW5-26-01842 | la BzS impose en 2.14 un système d'avertissement précis ; la feuille n'en dit rien | consigne non reprise |
| NW1-26-04061 | « Länge der festen Arbeitsstelle 15 m » resté d'un autre plan : ce SiPla n'a pas de chantier fixe | reste de copie |
| NW5-26-01875 | numéro de plan écrit NW1-26-01875 ; « Anlagen » de l'Abschnitt 3 laissé vide | désignation |
| NW5-26-01889 | Arbeitsgleisbereich « Gleis 90G302 », resté d'un plan d'une autre gare | désignation |
| NW1-26-04085 et 04086 | « Strecke 5221 » pour 5321 | désignation |
| NW1-26-04083, 04084, NW5-26-01889, 01890 | Auftragsort « Bahnhof », sans le nom de la gare | désignation |
| NW5-26-01876 | deux feuilles (1120 et 980) impossibles à distinguer par leur Arbeitsgleisbereich | ambiguïté |
| 8 feuilles (Kitzingen) | « Kititzingen » | orthographe |
| les 18 feuilles standard | la longueur de l'Arbeitsbereich est donnée en km sous l'unité « meter », avec un signe négatif quand von est inférieur à bis | unité |

Quatre feuilles sur dix-neuf portent une erreur sur un chiffre de sécurité. Presque toutes les autres erreurs ont la même cause : une feuille copiée d'un plan précédent. Le module part du SiPla et non d'une ancienne feuille : ces erreurs ne peuvent plus se produire. Il les signale aussi quand on lui donne une ancienne feuille à comparer.

Le SiPla lui-même contient des incohérences que le module relève sans les corriger : un point de travail hors de la plage de km annoncée, une même voie donnée à 140 km/h dans une colonne et 160 dans une autre, un champ « numéro de ligne » rempli par un nom de Betriebsstelle, des années fausses dans une Betra (corrigées ensuite par Berichtigung).

## 6 Lire le SiPla

Le PDF du SiPla-Workflow est un vrai PDF texte, ce qui évite l'OCR. Les pièges rencontrés, un par un :

1. **Les cases cochées sont des images**, pas du texte. Une case vide et une case cochée sont deux petites images répétées, dont le nom change à chaque page ; le lecteur juge donc chacune à sa part d'encre (un cadre noir : environ 19 % de la surface ; un cadre et une croix bleue : environ 52 %), la relève avec sa position et la rattache au texte qui suit sur la ligne. Une case entre les deux seuils est dite douteuse, jamais vide. Essayé sur les 41 SiPla du corpus : le lecteur, le modèle et les règles redonnent les 23 tableaux 3.1 signés, sans un écart.
2. **Les tableaux 2.8, 2.9 et 3.1 sont sur des pages tournées de 90°.** Mesuré en codant le lecteur : la rotation ne touche que l'affichage ; dans l'espace de la page le texte reste horizontal, et le lecteur lit cet espace-là sans rien redresser.
3. **L'ordre des colonnes change d'un tableau à l'autre dans le même plan** : 2.8 et 2.9 donnent « Arbeitsgleis 1, Nachbargleis 1, Arbeitsgleis 2 », le tableau 3.1 « Arbeitsgleis 1, Arbeitsgleis 2, Nachbargleis 1 ». Le lecteur lit l'en-tête de chaque colonne, jamais sa position.
4. **Le nombre de voies varie** (1 à 4 colonnes) ; les sections se numérotent alors 2.1.1, 2.1.2, 2.2.1… À quatre colonnes, 2.8 et 2.9 partagent une page et 2.9 continue sur la suivante.
5. **Un bloc peut être coupé par un saut de page** (un 2.1.2 qui commence en bas d'une page), et le cadre de signature de l'Abschnitt 2 peut se retrouver seul sur une page.
6. **Des champs attendus en nombre contiennent du texte** : effectif « 2-4 » ou « 2 Ma / 1 Trupp », Räumzeit « gesperrt » ou « Arbeiten neben dem Gleis », km « 139,136 (5321) », emplacement « Weiche 702 » sans km, voie voisine décrite par un quai. Le lecteur garde le texte et demande la valeur manquante.
7. **Le nombre de pages de fin dépend de l'état du plan** : avant l'accord de la BzS, le PDF s'arrête à l'Abschnitt 4 et n'a ni Abschnitt 5 à 7 ni toutes les Anlagen.
8. **Les annexes sont de toutes natures** : plans tournés, scans de travers, formulaires d'autres Vordrucke, lettres scannées, pages blanches. Une page peut être blanche à l'œil et pleine dans le fichier : celle d'un plan lu contient plusieurs milliers de tracés et des km masqués, qui ne sont pas ceux du chantier. Le lecteur ne conclut donc rien du nombre de tracés : il compte les images et laisse le planificateur juger du fond.

L'app embarque déjà `pdfjs-dist` (lecture), `pdf-lib` et `jspdf` (écriture) : aucune dépendance nouvelle, et tout se fait dans le navigateur, sans envoyer le PDF à un service extérieur.

Ce que le lecteur extrait : édition du formulaire, numéro du plan, numéro de Betra s'il y est, In Kraft / Außer Kraft, chaque Abschnitt 1 (travaux, lieu, km, type d'Arbeitsstelle avec ses longueurs ou sa liste de points, effectif, Räumzeit, machines et dB(A)), chaque voie de 2.1 et 2.2 (désignation, km, mesure cochée, sous-cases, critères d'exclusion), 2.8 et 2.9 par voie, les textes 2.10 à 2.16, et les pages d'annexe qui portent un plan.

Chaque valeur extraite garde sa provenance (page, ligne). Une valeur absente ou ambiguë n'est jamais devinée : elle est demandée à l'écran.

## 7 Le dessin

C'est la seule partie qui ne se déduit pas du texte. Ce que les 19 dessins montrent, vus en gros plan :

- **Fond** : une copie d'écran d'un plan des voies, collée dans la feuille, de taille et de position variables. Quand le SiPla a deux Abschnitt 1, c'est le plan du second (celui qui porte un trait rouge et la légende « Arbeitsbereich Gleis … ») qui est pris.
- **Cinq pictogrammes**, toujours les mêmes : deux postes « ZFS » (personnage avec boîtier et antenne), deux Warngeber jaunes, une centrale « ZPW ».
- **Placement** : les deux Warngeber aux extrémités de la zone de travail, la centrale entre eux, un ZFS de chaque côté. Le placement est schématique : le km du Beginn der Annäherungsstrecke tombe le plus souvent hors du plan collé.
- **Pas de règle de côté** : les pictogrammes sont tantôt du côté de la voie protégée, tantôt du côté de la voie de travail, là où le plan laisse de la place. Ils recouvrent parfois des étiquettes du plan.

Trois difficultés réelles, toutes rencontrées :

1. **Le plan manque.** Dans quatre SiPla la page « Anlage zu Abschnitt 1 » est blanche à l'écran et à l'impression alors que l'Abschnitt 1 dit « siehe Skizze » ; le fond de la feuille vient alors d'un fichier que le SiPla ne montre pas.
2. **Le plan est trop grand.** Une annexe est une bande de trente kilomètres réduite sur une page ; il faut la recadrer autour de la zone.
3. **Le plan n'est pas orienté comme les km** (section 4.3).

Ce que le module propose :

- **Fond** : la page d'annexe du SiPla, redressée et recadrée par le planificateur ; ou un plan déposé à part ; ou, s'il n'y a rien, un **schéma synthétique** tracé par l'app (une ligne par voie citée en 2.1 et 2.2, graduée en km, zone de travail surlignée, Beginn der AS marqués à l'échelle).
- **Pictogrammes** : posés d'office, puis déplacés à la souris ou au doigt ; ils ne masquent pas le texte (fond transparent, étiquette déportée).
- **Zone de travail** : surlignée entre les deux km.
- **Calage** (seconde étape) : deux points km cliqués sur le plan suffisent pour que l'app place seule la zone et les pictogrammes, et marque le Beginn der AS quand il est dans le cadre.

Les plans DB et les Betra ont leurs propres codes, que l'app ne doit pas imiter par erreur : trait rouge ou surlignage rose pour la zone de travail, vert pour une UV-Sperrung, rouge pour un Baugleis, hachure jaune pour une voie fermée, une couleur par Baugleis quand il y en a plusieurs. Le plan DB de Kitzingen porte en plus des barres saumon avec des km rouges, sans légende ; leur sens est à demander.

## 8 Le parcours à l'écran

1. **Déposer** le SiPla. L'app affiche aussitôt ce qu'elle a lu, voie par voie, avec la mesure cochée.
2. **Décision** : « Projektierung nécessaire pour Nachbargleis 2 » ou « aucune Projektierung : toutes les voies sont en UV-Sperrung ».
3. **Calcul** : le tableau 3.1 et la feuille, chaque chiffre avec sa formule dépliable.
4. **Dessin** : fond et pictogrammes.
5. **Contrôles** : la liste de la section 9.
6. **Prüfung** : une deuxième personne valide. Le formulaire l'exige : « Die Person, die die Planung durchführt, darf nicht die Planprüfung durchführen ». L'app refuse que le Planer se valide lui-même.
7. **Sortie** : le PDF de la Projektierung, et une fiche « Abschnitt 3 » dont chaque valeur se copie d'un geste dans le SiPla-Workflow.

États d'un dossier : `entwurf` → `zur_pruefung` → `geprueft` → `exportiert`. Toute correction après `geprueft` renvoie en `entwurf` et garde l'ancienne version.

**Prolongation.** Une Betra lue a été prolongée par Berichtigung (fin repoussée d'un jour). Le dossier permet donc une nouvelle version de la feuille où seules les dates changent, avec trace.

## 9 Les contrôles automatiques

Calcul :

- Beginn der AS recalculé à chaque extrémité, vers l'extérieur de la zone ; sens des km et orientation du plan vérifiés.
- Vitesse prise en 2.9 ; alerte si 2.9 est vide ou supérieure à 2.8.
- Plusieurs voies voisines en mesure 5 : Annäherungsstrecke par côté, ou une feuille par voie ; jamais une valeur unique sans justification affichée.
- Räumzeit annoncée en 1.5.1 (5 s dans quatre plans) et non reprise dans la Frist : signalé pour décision.
- L'Annäherungsstrecke sort du tronçon décrit en 2.2 (elle entre dans une gare ou un tronçon voisin) : la vitesse de 2.9 n'y est peut-être plus la bonne ; signalé.

Cohérence du SiPla :

- Plus d'une mesure cochée pour une voie, ou aucune : arrêt, question au planificateur.
- Mesure 5 cochée mais « Fahrten : Nein » en 2.9, ou l'inverse.
- Tous les points d'une punktuelle Arbeitsstelle sont dans la plage de km annoncée.
- Une même voie porte deux vitesses dans deux colonnes.
- Länge des wandernden Arbeitsbereiches vide.

Cohérence de la feuille avec le SiPla :

- Numéro du plan et dates repris de l'en-tête du PDF, jamais saisis.
- La remarque correspond au type d'Arbeitsstelle de 1.3 ; la longueur citée est celle de 1.3.
- Toute consigne de 2.14 et 2.16 qui nomme un système ou une exigence de planification (« Standort des Sicherungsposten mit Handschalter in der ATWS Planung genau kennzeichnen », un système imposé, « HFE muss jederzeit den Annäherungspunkt sehen », « TWS höchstens 400 m ») est affichée en regard de la feuille et doit être acquittée.
- Störschallpegel d'une machine de l'Abschnitt 1 supérieur au Warnsignalpegel moins 3 dB(A) : alerte (un plan annonce 130 dB(A) pour des Handstopfgeräte).
- « Anlagen » de l'Abschnitt 3 non vide quand une feuille existe ; Anlage 9 à cocher.
- La maison est-elle le Sicherungsunternehmen de 2.3 ? Sinon le plan est seulement consulté.

Avec une Betra jointe : dates de validité comparées, Langsamfahrstelle comparée à la vitesse de 2.9, voies déclarées Baugleis comparées aux Arbeitsgleise.

## 10 Architecture dans l'app

Le module suit la forme des modules existants (`src/modules/<nom>/` avec `logic.js`, `repository.js`, `components/`, `__tests__/`).

```
src/modules/projektierung/
  siplaLesen.js        PDF → lignes, cases, pages tournées (pdfjs-dist)                       [écrit]
  siplaModell.js       lignes → objet SiPla (édition, Abschnitt 1, voies, mesures, 2.8/2.9)   [écrit]
  regeln.js            mesure → décision ; vitesse → Annäherungsstrecke ; côtés ; Warngeber   [écrit]
  logic.js             SiPla lu → tableau 3.1, textes de l'Abschnitt 3, feuilles              [écrit]
  pruefungen.js        les contrôles de la section 9                                          [écrit]
  wochenplan.js        le lien avec les Schichten du Wochenplan (section 10 bis)              [écrit]
  schema.js            le schéma synthétique des voies, à l'échelle des km                    [écrit]
  blattPlan.js         la feuille mesurée avant d'être écrite                                 [écrit]
  blattWortlaut.js     le texte allemand imprimé, et lui seul                                 [écrit]
  blatt.js             plan de la feuille → PDF (pdf-lib), gabarit de la maison               [écrit]
  dossier.js           états, saisies signées, alertes acquittées, contrôle à deux            [écrit]
  hinweisText.js       la phrase d'écran de chaque alerte                                     [écrit]
  components/ProjektierungBereich.jsx   le premier écran                                      [écrit]
  repository.js        lecture/écriture des clés du module (KV, section 10 quater)            [écrit]
  lesebericht.js       ce qui a été lu, où, avec quelle certitude (section 12 quater)         [écrit, V5]
  kiHilfe.js           la KI en option, éteinte par défaut : propositions seulement           [écrit, V5]
  components/          une section par partie (section 12 quater), montées par ProjektierungBereich.jsx [écrit]
  __tests__/
```

- `regeln.js`, `siplaModell.js`, `logic.js`, `pruefungen.js` et `wochenplan.js` sont du calcul pur, sans réseau ni écran : c'est là que vivent les bancs. Seul `siplaLesen.js` touche au PDF, et pdf.js lui est passé en paramètre.
- **Interrupteur** : la clé `projektierung:modul`, livrée éteinte (section 10 ter). Elle vit dans la carte `read_from` de `src/data/backendFlag.js` (valeur `an` = allumé), mais `backendFuer` ne cache aucun menu : il servira seulement, plus tard, à dire où les dossiers se lisent.
- **Données** : une table `projektierung_dossiers` (numéro de SiPla, état, objet lu, objet calculé, positions des pictogrammes, Planer, Prüfer, versions). Écriture réservée aux rôles de planification, lecture aux profils qui voient le Wochenplan. Les migrations sont livrées en fichiers ; rien n'est appliqué par ce lot.
- **Fichiers** : l'app n'a pas de dossier de stockage ; un fichier y est rangé par `saveFile` (`src/lib/files.js`), limité à environ 2,5 Mo. La feuille produite pèse quelques kilo-octets et s'y range sans peine. Le PDF du SiPla, lui, n'est pas gardé : il porte des noms et des téléphones, et l'app n'en a pas besoin après la lecture. Le dossier garde son nom de fichier et son empreinte, pour prouver quel fichier a été lu.
- **Constantes de la maison** (25 s, 30 m, 1 Warngeber, 120 dB(A), paliers de 20 km/h) : dans une table de réglages versionnée, pas dans le code.
- **Bancs** : le corpus réel ne peut pas entrer dans le dépôt. Les bancs portent des SiPla synthétiques fabriqués sur le même gabarit, les 20 couples vitesse → Annäherungsstrecke du corpus, et les cas de la section 4.3 réduits à leurs nombres (von supérieur à bis, plan à km décroissants, deux voies voisines bout à bout, deux voies parallèles).

## 10 bis Le module dans l'application

Ordre du propriétaire : le module est relié au Wochenplan et à toute l'application. Relevé fait dans le code le 16.11.2026 : l'app n'a pas de routeur de modules ; un module s'y branche par une douzaine de listes tenues à la main, et des bancs échouent quand l'une d'elles est oubliée. Le tableau dit, lien par lien, ce qui passe et dans quel sens.

| Avec quoi | Ce qui passe | Par où dans le code | État |
|---|---|---|---|
| **Wochenplan, Schicht** | Le numéro du plan écrit dans une Schicht ouvre son dossier ; un plan cité sans dossier est une Projektierung à faire ; le dossier retrouve ses Schichten, signale celles hors validité, et propose le texte SiPla, la Betra et l'Art der Arbeit sans jamais écraser un texte saisi | champ `z.sipla` de la cellule de jour (`einsatzsteuerung/zusatz.js`) ; `projektierung/wochenplan.js` | calcul écrit et prouvé ; boutons à l'écran à faire |
| **Fiche de la Schicht côté Mitarbeiter, message du plan, image du plan** | Le texte du SiPla posé par le dossier s'y affiche sans rien changer : ces trois endroits lisent déjà `z.sipla` | `components/MaSchichtInfo.jsx`, `lib/planNachricht.js`, `lib/planBild.js` | acquis par le lien précédent |
| **Checkliste de la Baustelle, Baustellenkontrolle, Audit-Mappe** | Les positions « SiPla » et « Betra » de la Checkliste, l'annexe « SiPla-Referenz » de la Kontrolle et le maillon « Sicherungsplan » de la chaîne de preuve se remplissent du même champ | `lib/checkliste.js`, `lib/kontrolle.js`, `lib/audit/auditMappe.js` | acquis par le lien précédent |
| **Personnel de la Schicht** | La feuille demande un poste à Handschalter de chaque côté ; le plan de la Schicht porte la fonction 425 « WS HFE » : l'app compare et dit s'il en manque | catalogue `lib/funktionen.js`, `weekEinsaetze` | à faire |
| **Matériel** | Le besoin (centrale, Warngeber, Handschalter) est proposé sur le Kasten | `block.mat`, catalogue `material/logic.js` | **bloqué par une question** : le catalogue ne connaît que quatre articles ATWS au mètre, ni Warngeber ni centrale (question 16) |
| **Documents de la Baustelle** | La feuille PDF est rangée et rattachée au Kasten, à la Schicht et à l'Akte ; elle se retrouve dans les fichiers de la Baustelle | `lib/files.js` (`saveFile`), registre `datencenter/registerRepository.js` | à faire |
| **Menu et adresses** | Une entrée « Projektierung », une adresse par dossier, l'ouverture depuis une notification ou une Schicht | `NAVG` et `oeffneZiel` de `legacy/App.jsx`, `lib/navigation/adresse.js` | à faire |
| **Droits** | Qui voit, qui planifie, qui contrôle ; le Planer ne peut pas être son propre Planprüfer | `DISPO_ALLOW` et `SCHREIB_BEREICHE` de `lib/roles.js`, garde `lib/torwache.js` | à faire (question 11) |
| **Verlauf** | Chaque geste : dossier créé, plan lu, envoyé au contrôle, contrôlé, refusé, feuille sortie, repris dans le Wochenplan | `logEreignis` (`lib/verlauf.js`), libellés `verlauf/aktionen.js` | à faire |
| **Notifications et To-dos** | Au Planprüfer quand un dossier attend ; au Planer quand il est contrôlé ou refusé ; à la Dispo quand une Schicht approche avec un plan sans Projektierung | `notificationsRepository.sende`, `koordinationRepository.todoSpeichern` | à faire |
| **Sauvegarde, remise à zéro, suppression d'une Baustelle** | Les dossiers suivent les sauvegardes et ne survivent pas à leur Baustelle sans le dire | `lib/backup.js`, `demo/global.js`, `lib/baustelleCascade.js` | à faire |
| **Recherche, Datencenter** | Un dossier se trouve par son numéro de plan | `lib/globalSuche.js`, `datencenter/domaenen.js` | à faire |
| **Langues** | Tout ce que l'écran dit passe par `tt()` en cinq langues ; le texte imprimé sur la feuille reste allemand (`blattWortlaut.js`) | `i18n.js`, `i18n.auto.js` | texte imprimé isolé ; écran à faire |
| **Tutoriel, documentation interne, assistant** | Un chapitre pour le Planer, une entrée dans le livre de documentation | `lib/tutorial/kapitel/`, `dokumentation/repository.js` | à faire en dernier |

Ce que ce relevé a corrigé dans le concept : l'interrupteur `read_from` ne cache pas un menu, et l'app n'a pas de dossier de stockage (section 10).

## 10 ter La pose : l'entrée de menu derrière la clé `projektierung:modul`

Décision d'intégration du 16.11.2026 : l'entrée de menu et l'écran passent derrière une clé neuve, `projektierung:modul`, **livrée éteinte**. Éteinte, l'app est celle d'avant pour tous les profils ; allumée, le groupe « SICHERUNGSPLANUNG » et son entrée « Projektierung ATWS » apparaissent pour les profils qui écrivent le Wochenplan, et pour eux seuls.

Trois garde-fous du dépôt ont dicté la forme, et la pose les respecte tous les trois :

- la matrice des droits (`DISPO_ALLOW`, `ansichtenVon` dans `src/lib/roles.js`) n'est pas touchée : la vue n'y entre que le jour où le module est adopté pour de bon ;
- le menu statique `NAVG` ne porte pas l'entrée : un point de menu qu'aucun profil de la matrice n'atteint serait un écran orphelin ; le groupe s'ajoute donc au menu peint, à l'exécution ;
- `src/legacy/App.jsx` garde son nombre de lignes (loi du LAUF 4 : remplacer, jamais insérer).

Ce qui est écrit hors du dossier du module :

| Fichier | Lignes touchées |
|---|---|
| `src/legacy/App.jsx` | six lignes remplacées une pour une : l'import paresseux de l'écran et des trois fonctions de l'interrupteur ; dans `dispoSitzung`, le menu et l'écran rendus passent par `projektierungMenue` ; l'abonnement `useProjektierungSchalter()` ; le menu peint passe par `projektierungNav` ; le rendu de la vue `projektierung` |

La clé se lit dans la carte `read_from` d'`app_config`, comme toutes les autres bascules, par le lecteur de la maison `schalterAn("projektierung:modul")` (`data/backendFlag.js`) : la carte que le navigateur a déjà, relue toutes les cinq minutes, sans requête de plus. Allumée quand la carte porte `"projektierung:modul": "an"`, et rien d'autre (`"tables"` est la valeur des clés de lecture, `true` n'allume pas) ; la clé absente veut dire éteint, et c'est l'état livré. Voient le module allumé : les profils qui écrivent le Wochenplan, selon le droit en vigueur (`darfSchreiben("plan", …)`, surcharge des Stammdaten comprise). Depuis le report sur la base du 16.11 (8b2c35a640), l'app ne parle plus que l'allemand : ni `src/i18n.js` ni `src/i18n.auto.js` ne sont touchés, les textes du module sont écrits en allemand. Dans `src/legacy/App.jsx`, six lignes sont remplacées une pour une (716, 3794, 3800, 4037, 4040, 6018) ; les lignes que citent les bancs voisins (session, menu GF) restent mot pour mot.

Le reste du tableau de la section 10 bis (droits d'écriture, Verlauf, notifications, sauvegarde, migration) vient avec l'enregistrement des dossiers, qui n'est pas encore écrit.

## 10 quater Le stockage : clés, sauvegarde, droits

Accord d'intégration du 16.11.2026 : stockage en KV maintenant, tables plus tard. Le SQL préparé pour ces tables est rangé hors des migrations : `docs/projektierung/sql-vorbereitet/`.

**Fiche des droits (Version 5).** La migration `supabase/migrations/20261116100000_projektierung_kv_rechte.sql` pose le droit serveur `schreiben.plan` sur les trois clés ci-dessous (l'index, le Regelwerk, la famille `projektierung:dossier:*`) ; elle n'allume aucune clé. Le brief de consolidation la disait « écrite mais non commitée » ; au moment de cette version, `git log` la montre dans le commit 50fbc1485f (avec la sortie d'usine de `src/modules/demo/global.js` et le SQL préparé). Elle n'est appliquée sur aucune base par ce lot : au propriétaire de la jouer. Le mur de la démo globale (`src/lib/storage.js`, `inDemoWelt`) connaît désormais le préfixe `projektierung:` dans l'arbre de travail (modification non commitée à cette heure) ; sans elle, en démo globale, un dossier s'écrirait dans le monde réel.

| Clé | Contenu | Lit | Écrit |
|---|---|---|---|
| `state:projektierung_index` | la liste légère des dossiers (numéro, état, version, Planer, Planprüfer, dates) | les profils qui voient le module | les profils qui écrivent le Wochenplan (`darfSchreiben("plan")` : master, chefin, einsatzleiter, et la surcharge des Stammdaten) |
| `projektierung:dossier:<id>` | un dossier par clé : le plan lu, les saisies, les réglages, les acquittements, le fil, le plan contrôlé, le dessin. Jamais le PDF. | les mêmes | les mêmes |
| `state:projektierung_regelwerk` | les réglages de la maison (paramètres de `regelwerk.js`, bornes contrôlées) | les mêmes | master et chefin (à décider avec la migration de droits ; aujourd'hui la même porte « plan ») |

La famille des dossiers ne porte pas le préfixe `state:` : le garde-fou de sauvegarde n'admet sous ce préfixe que des clés fixes, et une famille entre dans la photo par son index, comme `chat:konv:*`. Trois fichiers partagés portent le stockage, sans une ligne de plus :

- `src/lib/backup.js` : les deux clés fixes dans `ZUSATZ_BACKUP_KEYS` (sauvegardées, hors de la portée du reset) ; la famille emportée par son index dans `sammleBackup` ; à la restauration, un dossier est écrit avant l'index qui le désigne, et un dossier né après la photo s'en va (`schreibOrdnung`, `blobsDerFamilie`) ;
- `src/modules/verlauf/aktionen.js` : cinq libellés `projektierung_*`, en allemand ;
- banc : `src/modules/projektierung/__tests__/sicherung.test.js`.

Écriture : une file par dossier, verrou optimiste (un dossier changé ailleurs entre-temps n'est jamais écrasé : l'écran le dit et cesse d'écrire), porte d'écriture « plan », une ligne au Verlauf par geste.

## 11 Ce que le module ne fait pas encore

État à la Version 5 (16.11.2026, soir). Ce qui suit est vrai dans le code ; ce qui n'a pas été vu à l'écran le dit.

- **Clé éteinte en production.** Tant que la migration de droits n'est pas appliquée et que `projektierung:modul` n'est pas allumée, rien du module n'apparaît. Les composants posés hors de l'écran du module (Schicht, cloche, Wochenplan) sont éteints avec elle.
- **Branchements en attente d'une ligne** : `ablage.js` (`blattAblegen`) n'est appelé par personne (le bouton PDF ne range pas encore la feuille au registre) ; `meldungen.js` n'envoie rien tant que l'appelant n'est pas posé ; l'écriture du besoin de matériel au Wochenplan n'a pas de chemin exporté ; la puce « Beispiel » de l'en-tête manque.
- **Le dessin dans le PDF** : les symboles libres du Lageplan (`freiSymbol`) ne sont pas exportés ; la feuille garde son schéma synthétique.
- **Contrôles posés mais non câblés** : `A08_GRENZEN`, `A08_REGELN`, `HERSTELLERWERTE` (agent cœur) sont écrits, aucun contrôle ne les lit encore.
- **Temps de montage** : `haus.aufbau.montageMinuten` n'existe nulle part ; le temps de montage est toujours vide.
- **Saisie du nombre de Warngeber par feuille** : `blattOptionen` ne rend que l'état, le Planer et le Prüfer ; la saisie manuelle qui passerait devant le calcul (« punktuelle Warnung » 1 + 1) n'est pas faite.
- **Dette de textes** : 27 phrases-fonctions rendent encore « undefined » ou « NaN » sur un Hinweis vide (liste dans `schirm.test.js`) ; une dizaine d'appelants passent encore le code seul au lieu du Hinweis entier ; huit codes portent le même nom dans deux parties (à arbitrer).
- **Doublons à arbitrer** : `faplan_*` (weitereProjektierungen.js) contre `fa_*` (faPlanung.js), et deux saisies des ouvertures de Feste Absperrung.
- **L'écriture dans le SiPla-Workflow de la DB** : pas d'accès ; l'app prépare les valeurs à recopier.
- **Les SiPla scannés** ou d'un autre Vordruck que 132.0118V10 : la lecture ne les comprend pas ; la saisie à la main (`ManuellErfassung.jsx`) s'ouvre, pré-remplie de ce qui a pu être lu.
- **La KI** : l'interface existe, éteinte ; aucun fournisseur n'est branché (section 12 quater, partie lesung).
- **Non vérifié à l'écran par cette version** : le Lesebericht et l'interrupteur de la KI ne sont pas encore montés dans `ProjektierungBereich.jsx` ; ils n'ont été vus que par leurs bancs.
- **Ce qu'aucune source publique ne donne** reste une saisie, jamais une valeur devinée : voir la section 12 ter.

## 12 Questions au propriétaire

Chaque réponse fixe une règle du module. En attendant, la valeur par défaut indiquée est celle des 19 feuilles, sauf là où elle est signalée comme une erreur.

1. **Sicherheitszuschlag et Räumzeit** — *répondu le 16.11.2026 pour le Zuschlag : « Le zuschlag tu peux laisser à 25 ».* Reste ouvert : la Räumzeit de 5 s annoncée dans quatre plans entre-t-elle dans la Frist ? (défaut : 0, avec une alerte)
2. **Paliers de vitesse** : répondu par la source officielle (section 12 bis) — le tableau de la DGUV Regel 101-024 redonne les 20 valeurs du corpus et va jusqu'à 280 km/h ; reste à dire si 70 et 90 km/h suivent le tableau (défaut posé) ou le palier de 20 km/h.
3. **Deux voies voisines bout à bout à des vitesses différentes** (NW1-26-04085) : une feuille à deux côtés différents (560 | 700), ou la plus grande valeur partout ? (défaut : par côté ; jamais la plus petite)
4. **Deux voies voisines parallèles** (NW5-26-01876) : une feuille par voie, chacune nommant la voie protégée ? (défaut : oui)
5. **Chantier ponctuel** : une feuille pour toute la plage de km, comme aujourd'hui, ou une par point ? Et quel texte de remarque ? (défaut : une feuille, remarque « punktuelle Arbeitsstelle », longueur du point)
6. **Nombre de Warngeber** — *répondu le 16.11.2026 : « tt les 30 m tu pose 1 ou tt les 27 m ».* Le module calcule donc le nombre : un Warngeber tous les 30 m (27 m sur une machine), jamais moins d'un par direction. Appliqué à la longueur de la zone à avertir, le calcul redonne deux des trois cas signés (60 m → 1 + 1 ; 400 m à 27 m → 7 + 7) ; il donne 3 + 3 pour les 200 m du chantier mobile de Kitzingen, là où les huit feuilles signées portent 1 + 1. **Reste à confirmer : la longueur qui compte est-elle celle de la zone à avertir (défaut actuel), ou l'Annäherungsstrecke elle-même ?** Tant que ce n'est pas tranché, tout nombre supérieur à 1 + 1 est annoncé au planificateur avec son calcul.
7. **Système imposé par la BzS en 2.14** : où doit-il figurer sur la feuille ? (défaut : dans Besonderheiten)
8. **Dessin** : de quel côté des voies se posent les pictogrammes, et quel plan sert de fond quand le SiPla n'en contient pas ? (défaut : côté de la voie protégée ; schéma synthétique)
9. **Barres saumon du plan DB** de Kitzingen : que marquent-elles ?
10. **Signatures** : la feuille doit-elle porter l'image des signatures du Planer et du Planprüfer, ou seulement les noms et la date ? (défaut : noms et date)
11. **Qui s'en sert** : quels comptes sont Planer, lesquels Planprüfer ? (défaut : les rôles de planification existants)
12. **Lien avec le reste de l'app** — *répondu le 16.11.2026 : « tout le module doit bien sûr être connecté au Wochenplan », puis « il doit être relié non seulement au Wochenplan mais à toute l'application ».* Voir la section 10 bis.
13. **Mesures 3 et 4** : y a-t-il des exemples à fournir pour une deuxième version ?
14. **« Erhöhung der Sicherheitsfrist » cochée par la BzS** (FF5-26-01069) : la Frist reste-t-elle à 25 s ? (défaut : 25 s, avec une alerte)
15. **Annäherungsstrecke qui dépasse le tronçon de 2.2** (NW1-26-03688, côté gare) : garde-t-on la vitesse de 2.9, ou faut-il la vitesse du tronçon voisin ? (défaut : vitesse de 2.9, avec une alerte)

16. **Matériel** : quels articles du catalogue correspondent à la centrale, aux Warngeber et aux Handschalter ? Le catalogue n'a aujourd'hui que quatre articles ATWS comptés au mètre. (défaut : le besoin est écrit en clair sur le Kasten, sans réserver d'article)

17. **KI-Hilfe** — *demandé le 16.11.2026 : « Faut-il une KI pour analyser en profondeur le Sicherungsplan ? Peut-on avoir une option pour ajouter une KI gratuite ? », puis « ça doit être en option ».* Réponse posée : la lecture du Vordruck reste déterministe ; la KI est une option, éteinte, qui ne fait que proposer (section 12 quater). **Reste ouvert** : faut-il une fonction serveur dédiée sur la passerelle gratuite de la maison (Cloudflare Workers AI), et la frontière des données (CH13, « aucun modèle » en V5 §15 contre l'appel du 27.10) le permet-elle pour un Sicherungsplan qui porte des noms ?
18. **Ausschlusskriterien** : un plan du corpus a une mesure plus basse choisie sans critère lu pour une mesure au-dessus (`lesung_ausschluss_begruendung_fehlt`, information). Oubli du plan ou case mal lue : non vérifié sur la page.

La question de la version 1 sur « Ro 5 » ou « Wa 2 » est résolue par la lecture : c'est l'édition du formulaire qui fixe le libellé.

Répondu aussi le 16.11.2026 : « La vitesse dépend toujours, donc ça varie ». Le module ne porte aucune vitesse par défaut : elle se lit dans le tableau 2.9 de chaque plan, et son absence arrête la feuille.

## 12 bis La généralisation : toute voie, toute mesure, des règles réglables

Demande du propriétaire, 16.11.2026 : le module ne s'arrête pas aux plans déposés. Il sert pour toute voie, toute configuration et tout matériel qui demande une Projektierung (ATWS, signalisation Lf, etc.), cherche lui-même les règles qui lui manquent, et ses règles de calcul sont soit détectées dans le plan, soit réglables. Cette section dit ce qui a été trouvé, ce qui est écrit, et ce qui reste à trancher. Elle remplace, là où elles se contredisent, les sections 4.1, 4.2 et 11.

### Les sources trouvées

| Source (publique) | Ce qu'elle fixe | Où dans le module |
|---|---|---|
| DGUV Regel 101-024, 4.5 | Sicherheitsfrist = Räumzeit + Sicherheitszuschlag ; Zuschlag de 15 s en règle, 10 s au moins ; Räumzeit d'au plus 20 s avec des postes et 30 s avec un système automatique dans une voie de travail non fermée ; vitesse non portée au tableau → la vitesse supérieure ; Frist au multiple de 5 supérieur | `regelwerk.js`, `regeln.js` |
| DGUV Regel 101-024, Anhang 4.1 et 4.3 | Annäherungsstrecken de 25 à 280 km/h, Frist de 10 à 45 s | `annaeherungTabellen.js` |
| DGUV Regel 101-024, Anhang 4.2, étendu par FBBAU-004 (10.05.2024) | Annäherungsstrecken quand la Langsamfahrstelle ne couvre que le chantier : vitesse locale jusqu'à 300 km/h, vitesse au chantier de 50 à 200 km/h (1 352 valeurs) | `annaeherungTabellen.js` |
| DGUV Regel 101-024, 4.3, 5.7, 5.8 | Absperrposten jusqu'à 160 km/h ; au-delà de 200 km/h la voie de travail se ferme ; Feste Absperrung d'au moins 0,75 m au-dessus du rail | alertes de `regeln.js`, `festeAbsperrung.js` |
| Vordruck 132.0118V10, catalogue 2.1 et 2.2, pieds du tableau 3.1 | Les mesures (voie de travail 1 à 7, voie voisine 1 à 8) ; Überwachungsposten : Frist de 20 à 35 s ; installation d'avertissement propre à une machine dans une voie non fermée : 150 m de plus | `regelwerk.js` |
| Signalbuch (Ril 301) | Lf 1 au Bremsweg de la ligne avant la zone, Lf 2 à son début, Lf 3 à sa fin ; la Kennziffer vaut la vitesse divisée par dix | `lfSignalisierung.js` |

Les tableaux sont **recopiés**, pas recalculés : c'est le tableau qui fait foi. Le banc recoupe la copie par la formule — les Anhang 4.1 et 4.3 valent partout v × t / 3,6 à la dizaine supérieure ; le tableau des Langsamfahrstellen suit un freinage de 1,6 m/s² à trois cases près, celles que la règle de 2008 arrondit autrement. Les tableaux de FBBAU-004 n'existent qu'en image : ils ont été lus à l'œil, bande par bande, puis recoupés case par case par cette formule.

**Ce que cela change pour les 20 valeurs du corpus : rien.** Le « palier de 20 km/h » de la section 4.2 était une lecture du corpus ; le tableau officiel redonne les mêmes 20 valeurs (110 → colonne 120 → 840 m ; 150 → colonne 160 → 1120 m). Il diffère du palier en trois endroits que le corpus ne contient pas : 70 km/h (490 m au lieu de 560), 90 km/h (630 au lieu de 700), et sous 25 km/h (180 m au lieu de 140 : le tableau est là plus prudent). Le module lit désormais le tableau ; le palier reste disponible en réglage.

### Les règles réglables

Chaque valeur qui entre dans un calcul est un paramètre de `regelwerk.js`, avec sa valeur par défaut, ses bornes quand une règle officielle en fixe, et sa source affichée à l'écran. Trois étages, du plus général au plus précis : les réglages de la maison, ce que le plan dit lui-même (la Räumzeit de l'Abschnitt 1), ce que le planificateur règle sur le dossier. Une valeur hors des bornes d'une règle officielle n'est pas reprise ; elle sort en alerte bloquante.

| Paramètre | Défaut | Bornes | Détecté dans le plan |
|---|---|---|---|
| Sicherheitszuschlag | 25 s (maison) | 10 s au moins | non |
| Räumzeit, voie de travail avertie | aucune : se lit ou se saisit | 0 à 60 s | oui, Abschnitt 1 |
| Räumzeit, voie voisine | 0 s (on n'y entre pas) | 0 à 60 s | la case « Erhöhung der Sicherheitsfrist » demande la saisie |
| Façon de calculer l'Annäherungsstrecke | tableau officiel | tableau, palier puis formule, vitesse exacte | — |
| Vitesse réduite | vaut sur toute l'approche | toute l'approche, ou seulement au chantier (Anhang 4.2) | non : le SiPla ne porte pas l'étendue de la Langsamfahrstelle |
| Installation d'avertissement propre à une machine | non | + 150 m quand oui | non |
| Déclenchement, quand la BzS écrit « ATWS/Sipo » | aucun : se choisit | Handschalter, détection technique, postes | non |
| Écart entre Warngeber | 30 m | 1 à 100 m | non |
| Feste Absperrung : longueur d'un élément, dépassement | aucune : propre au système | — | non |
| Lf : Bremsweg de la ligne | aucun : se lit dans le VzG | 100 à 1500 m | non |

Ce qu'aucune source publique ne fixe n'a **pas** de valeur par défaut : le module demande la valeur plutôt que d'en proposer une.

### Chaque mesure du catalogue a son procédé

| Voie | Mesure | Procédé | Feuille |
|---|---|---|---|
| Arbeitsgleis | 1, pas de circulation | fermeture | aucune |
| Arbeitsgleis | 2 + « höchstens 20 km/h » | fermeture, marche à vue | aucune |
| Arbeitsgleis | 2 + « Warnung mittels ATWS/Sipo » | fermeture avec avertissement ; le déclenchement se choisit | feuille d'avertissement |
| Arbeitsgleis | 3, ATWS und Überwachungsposten | détection technique ; Räumzeit ≤ 30 s ; Frist de 20 à 35 s | feuille d'avertissement |
| Arbeitsgleis | 4, Sicherungsposten mit Handschalter und Überwachungsposten | Handschalter ; Räumzeit ≤ 20 s ; Frist de 20 à 35 s | feuille d'avertissement |
| Arbeitsgleis | 5, Benachrichtigung | le Fahrdienstleiter prévient ; l'Annäherungsstrecke se calcule pour le critère d'exclusion | aucune |
| Arbeitsgleis | 6, persönliches Warngerät | non admis à ce jour : arrêt | — |
| Arbeitsgleis | 7, Sicherungsposten | les postes avertissent eux-mêmes ; Räumzeit ≤ 20 s | plan de postes |
| Nachbargleis | 1, Sperrung | fermeture | aucune |
| Nachbargleis | 2, Feste Absperrung | barrière ; alerte de 121 à 160 km/h (2.15), refus au-delà | longueur et quantités |
| Nachbargleis | 3, Feste Absperrung + ATWS | barrière et détection technique | feuille d'avertissement + longueur |
| Nachbargleis | 4, ATWS | détection technique | feuille d'avertissement |
| Nachbargleis | 5, Sicherungsposten mit Handschalter | Handschalter (le cas du corpus) | feuille d'avertissement |
| Nachbargleis | 6, Benachrichtigung | comme la voie de travail 5 | aucune |
| Nachbargleis | 7, persönliches Warngerät | non admis : arrêt | — |
| Nachbargleis | 8, Absperrposten | postes de barrage ; alerte au-delà de 160 km/h | aucune |
| Nachbargleis | 8, Sicherungsposten | les postes avertissent eux-mêmes | plan de postes |
| les deux | Signalabhängige Arbeitsstellen-Sicherungsanlage | l'installation de la ligne avertit | aucune |
| Nachbargleis | renvoi à 2.13 | mesure particulière : arrêt, à traiter à la main | — |

Dans une voie de travail avertie, la Räumzeit **entre** dans la Frist (les Versicherten sont dans la voie) ; sans Räumzeit, rien ne se calcule. Cinq procédés ont un modèle signé dans le corpus (fermeture, 20 km/h, Feste Absperrung, Handschalter sur voie voisine, Absperrposten). Pour tous les autres la colonne du tableau 3.1 est remplie par la règle et porte l'alerte « pas encore de plan signé comme modèle » : le planificateur la vérifie et l'acquitte.

La feuille suit le procédé : case « HFE » ou « TD » cochée, symbole et légende du dessin (« HFE », « TD », « Sipo »), ni centrale ni Warngeber sur un plan de postes. Voie de travail et voie voisine averties ensemble donnent une feuille chacune, chacune avec sa Frist.

### Les autres Projektierungen

- **Feste Absperrung** (`festeAbsperrung.js`) : la longueur à poser sort toujours (zone de la voie voisine, plus le dépassement réglé) ; le nombre d'éléments et de poteaux seulement quand la longueur d'un élément du système est saisie.
- **Signalisation Lf** (`lfSignalisierung.js`) : pour une Langsamfahrstelle donnée (km de début et de fin, vitesse, sens), les km de Lf 1, Lf 2 et Lf 3 par sens de marche et le nombre de signaux. Le Bremsweg de la ligne se saisit. L'équipement PZB (Gleismagnete, Geschwindigkeitsprüfabschnitt) relève d'une règle de planification de la DB (Ril 819.1310) qui n'est pas publique : le module ne propose aucun aimant de lui-même ; ceux que la Betra demande se saisissent, et leur km se calcule.

### Ce qui reste ouvert

1. **La vitesse réduite vaut-elle sur toute l'approche ?** Les plans signés calculent avec la vitesse de 2.9 seule (100 autorisés, 80 pendant les travaux → 560 m). La règle DGUV dit que c'est juste si la vitesse réduite règne déjà au Beginn der Annäherungsstrecke ; si elle ne commence qu'au chantier, le tableau des Langsamfahrstellen donne plus (700 m dans cet exemple). Le module garde l'usage de la maison et lève une alerte à acquitter sur chaque plan concerné. Au propriétaire de dire si l'usage vaut toujours.
2. **70 et 90 km/h** : tableau officiel (490 et 630 m) ou palier de 20 km/h (560 et 700 m) ? Défaut posé : le tableau.
3. **PZB des Langsamfahrstellen** : la règle de la DB n'est pas publique. Si le propriétaire a la Ril 819.1310 ou une règle de maison, elle entre comme paramètre.
4. **Feste Absperrung** : quel système la maison pose-t-elle (longueur d'élément, entraxe) ?
5. Les réglages de la maison n'ont pas encore de lieu de stockage (ils viennent avec la persistance, étape 6) ; d'ici là ils se règlent sur l'écran, par plan.

## 12 ter Le module complet (16.11.2026, base 8b2c35a640)

Ordre du propriétaire : « tout doit être complet : tous les détails, tous les dessins, tous les chemins ». Ce qui s'est ajouté à la généralisation, chaque partie avec ses bancs :

| Partie | Fichiers | Ce qu'elle fait | Sources lues |
|---|---|---|---|
| Le système posé | `systeme.js` | 16 profils : toutes les gammes que la DB admet (Schweizer Electronic, ZÖLLNER, UPZ pour les Nachwarnsysteme), plus le profil sans marque. Par feuille : liste de matériel (centrale, Warngeber radio et câble, points de déclenchement avec km, capteurs, émetteurs, Handschalter, relais, câble), limites du système avec leur source, règles de pose. | Listes DB InfraGO « Bahntechnisch freigegebene ATWS-Komponenten » (04.08.2026) et « Nachwarnsysteme » (21.08.2025), Vordruck 132.0118V10 (Muster), BahnPraxis B, BG BAU C 432, brochures des fabricants |
| L'extinction de chaînes | `systeme.js` (2.12 → 3.6) | Lit 2.12 ; si des chaînes s'éteignent : 3.6 attend le texte du planificateur (bloquant, aucune phrase inventée) et l'Anlage 3 est due. | Vordruck 132.0118V10 |
| Les autres Projektierungen | `weitereProjektierungen.js`, `blattWeitere*.js` | Gefahrenbereich et Sicherheitsraum par voie, plan de postes (Außen-, Zwischen-, Innenposten), Absperrposten, pose de la Feste Absperrung, signaux de voie fermée (Sh 2), caténaire (Schutzabstand, El 6, terres), tunnels, plus de 200 km/h ; trois feuilles PDF. | DGUV Regel 101-024, DGUV Information 201-021, Lastenheft Feste Absperrung (DB Netz), Signalbuch Ril 301, Ril 408.4851, BG BAU C 439/C 441 |
| La Lf-Signalisierung | `lfSignalisierung.js`, `lfSchema.js`, `blattLf*.js`, `LfBereich.jsx` | Lf 1, Lf 2, Lf 3, Lf 1/2 par sens ; zones qui se touchent ; côté de pose ; aimants PZB sur demande ; liste de matériel ; feuille PDF avec schéma à l'échelle. | Signalbuch Ril 301 (Modul 301.0501, édition INB 2027), ESO 1959, EBO § 35, Ril 408.21–27, Ril 483.0101A01 |
| Le dessin sur le plan | `lageplan.js`, `lageplanBild.js`, `LageplanZeichnung.jsx` | Une page du Sicherungsplan rendue en image ; des points de référence (clic + km) ; la feuille s'y dessine (zone, Beginn der Annäherungsstrecken, centrale, postes) ; contrôle d'échelle ; objets déplaçables. | — |
| Le dossier à l'écran | `DossierAblauf.jsx`, `ProjektierungBereich.jsx` | Saisie de ce que le PDF ne donne pas, alertes par espèce (à corriger, à acquitter, information), contrôle par une deuxième personne, feuille seulement après contrôle. | — |

Règle neuve trouvée à la relecture du Vordruck (tableau 3.1, note 2) : les 150 m de plus valent aussi pour le « Handschalter im nicht gesperrten Gleis ». Les feuilles signées du corpus ne les ajoutent pas. Le module en fait un réglage (`handschalterVerlaengerung`, éteint par défaut) et pose la question au planificateur tant qu'il est éteint.

Ce qui reste une saisie, faute de source publique (à fournir par le propriétaire pour devenir un contrôle automatique) :

1. Les notices d'emploi des systèmes que la maison pose : longueur maximale d'une chaîne, Warngeber par centrale, longueur de câble, portée radio, vitesse maximale des capteurs.
2. RRil 132.0118 et ses annexes (A06 fermeture de voies, A07 Feste Absperrung, A08 ATWS) : seuls le Vordruck, le courrier d'introduction et des articles sont publics.
3. Ril 819.1310 (pose des aimants PZB d'une Langsamfahrstelle) : non publiée ; le module ne pose aucun aimant de lui-même.
4. Le Bremsweg de la ligne (örtliche Zusätze du Signalbuch) : saisi, jamais deviné.
5. Les limites de fermeture et la pose des Sh 2 : la Betra décide ; le module calcule où ils tomberaient.
6. Le nombre de Warngeber : la règle de la maison (longueur ÷ écart) et la figure officielle de pose (un de plus au-delà du chantier) diffèrent ; les deux nombres sont montrés.

## 12 quater Les parties livrées le 16.11.2026 (Version 5)

Le module a été construit le 16.11.2026 par parties, chacune dans ses fichiers, avec ses bancs, puis montée dans `components/ProjektierungBereich.jsx` (en-tête de la maison, Bereiche et Reiter). Chaque partie garde ses saisies dans UN champ de `dossier.optionen` portant son nom (inscrit dans `DOSSIER_ANGABEN_FREI`, dossier.js) et ses phrases dans `hinweisText<Partie>.js`, étalées dans `HINWEIS_TEXT`. État au soir : le module entier passait ses bancs (52 fichiers, 1278 bancs) avant la vague de consolidation ; le corpus redonne les 23 tableaux 3.1 signés, 0 écart.

| Partie | Ce qu'elle fait | Ce qu'elle NE fait PAS |
|---|---|---|
| cœur (`regeln.js`, `logic.js`, `regelwerk.js`) | Décision par mesure, Annäherungsstrecke, côtés, tableau 3.1 ; 150 m d'office pour l'AGL mesure 4 avec Handschalter et machine ; Warngeber = ⌈Annäherungsstrecke ÷ Abstand⌉ (défaut `warngeberZaehlung: "annaeherung"`) | `A08_*`, `HERSTELLERWERTE` non câblés en contrôles |
| handschalter (+ `weichen.js`) | Un point d'enclenchement (HS ou TD) par itinéraire par aiguille, avec sa propre Annäherungsstrecke ; postes ZFS | La position fine sur le Lageplan reste à vérifier à l'écran |
| aufbau, akustik, protokolle | Plan de pose, protocoles, audibilité du Warnsignal | Temps de montage (paramètre inexistant) |
| betra, lf, sonder, fa | Betra et La, Lf-Signalisierung, cas particuliers (Weichenbereich…), Feste Absperrung | Doublons FA à arbitrer |
| bedarf, kalkulation | Besoin de matériel (avec lager), calcul de prix | Écriture au Wochenplan sans chemin exporté |
| wochenplan, coque, einweisung | Lien Schicht ↔ dossier, tableau du Wochenplan, saut depuis la Schicht, fiche d'Einweisung | Notifications non envoyées tant que `meldungen.js` n'est pas appelé |
| dossier, index, austausch | Versions, quittances, reprise d'une nouvelle lecture, modèle, export/import CSV, liste des dossiers | `indexNeuAufbauen` à jouer une fois sur les données existantes |
| pdf, streckenband, lageplan | Dossier PDF, Streckenband A3, dessin automatique | Rangement au registre (`ablage.js`) non appelé ; symboles libres non exportés |
| manuell, beispiel, pruefliste, rechenweg | Saisie à la main, exemples, Prüfliste du Vordruck, Rechenweg chiffre par chiffre | Puce « Beispiel » de l'en-tête |
| serveur | Migration de droits, sortie d'usine, SQL préparé (section 10 quater) | Non appliquée sur une base |
| **lesung (V5)** | `lesebericht.js` et `LeseberichtAbschnitt.jsx` : chaque rubrique avec valeur, page, état (sicher gelesen, unsicher, nicht gefunden, von Hand korrigiert, von Hand erfasst ; « ohne Fundstelle » pour un plan lu avant), les rubriques qui pilotent le calcul en tête, les cases douteuses avec leur part d'encre. Lecture plus profonde, en champ neuf `modell.lesung` (option `siplaModell(seiten, { mitLesung: true })`) : sens des circulations (« Ja, aus beiden »), Ausschlusskriterien des blocs 2.1/2.2 rattachés à leur mesure, durée des travaux par voie et en 1.4, Betriebsstellen « von … nach ». `kiHilfe.js`, `KiHilfeEinstellung.jsx` : la KI en option | Ne change aucun champ existant du modèle ; ne lit pas les km des limites de Betriebsstelle (le Vordruck ne les porte pas) ; aucun fournisseur de KI branché ; pas encore monté à l'écran |

**Les ordres du propriétaire du 16.11.2026 et où chacun est tenu.**

| Ordre | Où | État |
|---|---|---|
| Seuls Zöllner et Schweizer Electronic, en Handschalter (HFE) ou détection technique (TD) | `systeme.js`, `parameterUebersicht.js` (source « DB-Freigabeliste ATWS (Zöllner, Schweizer Electronic) ») | Les profils des autres gammes existent encore dans `systeme.js` : la restriction aux deux marques n'est pas vérifiée par cette version |
| HS/TD dépendent des Weichen, une AS par itinéraire | `weichen.js`, `handschalter.js`, `sonderfaelle.js` (bloc Weichenbereich) | Écrit ; non vérifié à l'écran par cette version |
| Box = ⌈AS ÷ Abstand⌉ (420 ÷ 27 → 16 ; 60 km/h, 25 s → 420 m) | `regeln.js`, défaut `warngeberZaehlung: "annaeherung"` de `regelwerk.js`, `rechenweg.js` | Écrit (défaut basculé) |
| Champs « en noir » saisis à la main, AS calculée, postes ZFS posés sur les rails | `handschalter.js`, `lageplanAuto.js`, `blattPlan.js` | Écrit ; pose sur les rails non vérifiée à l'écran |
| En-tête de la maison avec sous-menus, « du concret », toutes les Anforderungen | `ModulKopf`, `ModulBereiche`, `parameterUebersicht.js`, Prüfliste | Fait |
| Entrée de menu juste avant « Mein Konto » | `src/legacy/App.jsx` (lignes remplacées une pour une) | Fait |
| « Tout le module relié au Wochenplan et à toute l'application » | `wochenplan*.js`, `SchichtProjektierung.jsx`, `sprung.js`, `verbindung.js` | Lignes à poser dans App.jsx et SchichtDetail.jsx (brief d'intégration) |
| KI : « ça doit être en option » | `kiHilfe.js` : trois verrous (`haus.ki.an`, fournisseur autre que « aus », `smart.kein_modell` pas sur « ein ») | Éteinte ; aucun appel réseau (banc) |

**La KI en option : ce qu'elle apporterait, ce qu'elle n'apporte pas.** Le Vordruck 132.0118V10 du SiPla-Workflow est un PDF texte : la lecture déterministe est exacte et vérifiable (23 tableaux signés retrouvés sur 23), une KI n'y ajouterait rien et pourrait y ajouter des erreurs. Une KI aiderait vraiment pour : un plan **scanné** (image sans texte : il faut d'abord une reconnaissance de caractères, que le module n'a pas) ; les **annexes en image** (Lageplan, plan de voies) où elle peut proposer des km, des noms d'aiguilles ou de signaux — à vérifier toujours ; les **textes libres** (2.13, 2.14, 2.16, 3.4) où elle peut résumer ou repérer une contrainte. Elle n'apporte rien au calcul (Annäherungsstrecke, Warngeber, tableau 3.1 : des règles écrites), et ne peut rien décider : elle propose, une personne accepte une valeur à la fois (`korrigieren`, trace « Vorschlag der KI übernommen » dans le fil). La passerelle gratuite de la maison existe (`supabase/functions/assistent-ki`, Cloudflare Workers AI) mais n'a qu'un métier (reformuler une phrase de 400 signes) ; s'en servir ici demande une fonction serveur neuve. Un Sicherungsplan porte des noms : la phrase de protection des données le dit avant l'allumage.

**Sources neuves de la Version 5.** Le Vordruck 132.0118V10 lui-même, relu pour la colonne « Ausschlusskriterium » (titres centrés à x ≈ 137 et 403, cases des mesures à x ≈ 61–105, cases des critères à x ≈ 317) et la ligne « Dauer der Arbeiten » ; les mesures sur le corpus (hors dépôt, rien n'en est recopié) : « Fahrten » ne porte que « Nein » ou « Ja, aus beiden » ; la case « persönliche Warnung (derzeit nicht zugelassen) » est cochée sur tous les blocs 2.1 lus ; sur les 41 fichiers lus, 8 cases douteuses, toutes dans des pages d'annexe, aucune dans le formulaire.

**Questions encore ouvertes** : section 12, questions 1 à 5, 7 à 11, 13 à 18 ; section 12 bis « Ce qui reste ouvert » ; section 12 ter, liste des saisies faute de source.

## 13 Ordre de construction

1. `regeln.js`, `logic.js` et `pruefungen.js` avec leurs bancs (le calcul, prouvé sur les 20 valeurs et les cas de côté). **Fait.**
2. `siplaLesen.js` et `siplaModell.js` avec des SiPla synthétiques des deux éditions. **Fait** : sur le corpus réel, hors dépôt, la chaîne redonne les 23 tableaux 3.1 signés.
3. `wochenplan.js` : le lien avec les Schichten. **Fait** pour le calcul ; l'écran vient avec l'étape 5.
4. `blatt.js`, `blattPlan.js` et `schema.js` : la feuille PDF au gabarit de la maison, avec schéma synthétique à l'échelle. **Fait** : une feuille sort pour chacun des 19 cas du corpus.
5. Les écrans, derrière la clé éteinte. **Fait** : dossier, réglages, système et matériel, autres Projektierungen, dessin, Lf (section 12 ter). Les branchements de la section 10 bis restent à poser.
5 bis. La généralisation (section 12 bis) : tableaux officiels, paramètres, toutes les mesures du catalogue, Feste Absperrung, signalisation Lf, et leurs réglages à l'écran. **Fait** : 197 bancs dans le module, les 23 tableaux signés toujours conformes.
6. Le stockage. **Fait** en KV (section 10 quater) ; la migration de droits est écrite (commit 50fbc1485f), non appliquée ; les tables viennent plus tard.
7. Le dessin sur plan : fond, pictogrammes, déplacement, calage. **Fait** à l'écran ; son report dans la feuille PDF reste à faire.

8. Les parties du 16.11.2026 (section 12 quater). **Fait**, montées à l'écran derrière la clé ; restent les lignes à poser hors du module (section 11).
9. La lecture rendue évidente (Lesebericht) et la KI en option. **Fait** en calcul et composants, avec bancs ; montage à l'écran et fournisseur de KI à faire.

Les étapes 1 à 4 donnent déjà, hors écran, un SiPla en entrée et une feuille juste en sortie.
