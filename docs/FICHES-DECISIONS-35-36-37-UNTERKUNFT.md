# Fiches d'exécution des décisions 35, 36 et 37 (module Unterkunft)

Écrites le 01.10.2026 par la fenêtre 2, **sans avoir pu les exécuter** : la mémoire de la machine est tombée sous le plancher de 500 Mo (52 Mo au plus bas), donc ni suite de bancs, ni compilation, ni navigateur. Rédiger un texte ne coûte rien, et une fiche précise vaut mieux qu'un code écrit à l'aveugle.

Les décisions font foi dans `docs/DECISIONS-21-57-TRANCHEES-2026-10-01.md`. Ce document n'en rediscute aucune : il dit **où** le code s'accroche, **quels pièges** la lecture a déjà trouvés, et **ce que le banc doit prouver**.

Pourquoi ces trois là n'ont pas été écrites alors que la 47 l'a été : la 47 est une ligne dans une couche pure. La 36 ajoute **deux champs à la forme stockée** d'une décision, la 37 ouvre un **geste qui écrit**, la 35 ouvre une **porte de création**. Une forme de données et une porte d'écriture écrites sans pouvoir jouer un seul cas produisent du code qui a l'air juste. La maison a la règle symétrique depuis le 24.09 : un rouge obtenu sous la famine ne vaut rien tant qu'il n'est pas rejoué au calme.

Règles communes à qui prend ces fiches : arbre séparé, jamais `git push` sur `v2-socle`, `git add` explicite, six langues pour toute phrase neuve, Gate Sweep à zéro rouge, aucune donnée personnelle (noms inventés « … Muster », chantier « Musterstadt »), et **aucune ligne de `src/legacy/App.jsx`** sans l'accord de la fenêtre intégratrice (la fenêtre 6 tient le Wochenplan). Les trois décisions ci dessous ne demandent aucune ligne d'App.jsx.

---

## Décision 36 — La veille et le lendemain se saisissent sur la décision

> « Le champ se saisit sur la décision de logement, pas sur le plan. Le calcul existait et aucun champ ne le nourrissait. Le poser sur le plan ferait saisir une information de logement à quelqu'un qui planifie des Schichten ; la poser sur la décision la met sous la main de celui qui la connaît. Les deux cases, arrivée la veille et départ le lendemain, avec leur défaut « non renseigné » qui n'est ni oui ni non. »

### Ce qui existe déjà, et c'est l'essentiel
`naechteRechnen({ tage, nachtSchicht, anreiseVorabend, abreiseFolgetag })` dans `src/modules/unterkunft/entscheidung.js` **calcule déjà** les nuits à partir de ces deux drapeaux. `entscheidungKern` les accepte en paramètres, avec le défaut `false`. **Personne ne les lui passe.** C'est exactement le défaut que la maison appelle « le déclencheur manquant » : la règle est juste, rien ne l'appelle.

### Où le champ se range
Dans `UnterkunftEntscheidung.jsx`, sur le même modèle que l'offre : `const [angebote, setAngebote] = useState({})` est un état LOCAL par clé de dossier (`setzeAngebot`, l. 259). Les deux cases vivent donc de la même façon, par exemple `const [aufenthaltFelder, setAufenthaltFelder] = useState({})`, clé = `d.schluessel`.

Deux raisons de ne pas inventer un autre endroit : un dossier n'est pas encore une décision enregistrée (il est calculé à chaque rendu), et l'offre a déjà résolu ce problème ainsi.

### Trois valeurs, pas deux
Le défaut est **« non renseigné »**, qui n'est ni oui ni non. Donc `undefined` / `true` / `false`, et **jamais** une case à cocher binaire qui mentirait en affichant « non » pour « on ne sait pas ». C'est la règle de la maison sur `null` qui n'est pas `[]`, et sur l'inconnu qu'on ne montre pas comme un fait.

### Ce qu'il faut câbler
1. Les deux cases dans la fiche du dossier, à côté des nuits, avec leur ancre (`unterkunft-entscheidung.fall.anreise-vorabend`, `…fall.abreise-folgetag`).
2. Leur valeur passée à `entscheidungFuerMitarbeiter({ … anreiseVorabend, abreiseFolgetag })`, pour que **le nombre de nuits change à l'écran** dès qu'on coche. C'est tout l'objet de la décision.
3. Et écrites avec la décision : `entscheidungFesthalten` (l. 272 de la vue) porte déjà une douzaine de champs ; ajouter les deux là est naturel, et le dépôt les gardera puisque `entscheidungSchreiben` relit l'objet entier.
4. Quand la valeur n'est pas renseignée, l'écran le DIT à côté des nuits, au lieu de laisser croire que la réponse est non.

### Ce que le banc doit prouver
- `naechteRechnen` rend bien une nuit de plus par drapeau posé, et le même nombre qu'avant quand les deux sont « non renseigné » (donc aucune régression sur les décisions déjà prises).
- Le dossier porte les deux valeurs, et « non renseigné » ne se transforme jamais en `false` au passage.
- Une décision enregistrée relue rend les deux valeurs telles qu'elles ont été posées.
- Et le cas qui compte pour l'argent : cocher « arrivée la veille » augmente les nuits, donc le coût du logement, donc **déplace le prix de bascule**. Le banc doit montrer ce déplacement, sinon le champ serait décoratif.

---

## Décision 37 — « von JOSAN bestätigen » sur les sept paramètres

> « Un geste « von JOSAN bestätigen », oui, et tant qu'il n'est pas posé la valeur s'affiche comme proposée et non comme fixée. Une valeur par défaut qu'on prend pour une décision de la maison est exactement le piège que cette app passe son temps à fermer. »

### Le code est déjà à moitié prêt, et il faut le savoir avant d'écrire
- Les **sept** paramètres sont nommés : `VORSCHLAG_FELDER` dans `entscheidung.js` l. 107 (`kandidatAbKm`, `kandidatAbMinuten`, `mindestTageInFolge`, `empfehlungAbErsparnisProzent`, `zimmerTeilenErlaubt`, `maxProNachtEuro`, `entscheidungsVorlaufTage`).
- Les deux champs de la confirmation **existent déjà** dans `ENTSCHEIDUNG_PARAMETER_STANDARD` : `bestaetigtAm: ""` et `bestaetigtVon: ""`.
- L'affichage « Vorschlag » **fonctionne déjà** : mesuré à l'écran le 01.10 sur le staging, le panneau rend les sept avec leur marque, et les quatre seuils du Tankgeld avec « Entschieden von le propriétaire am 30.09.2026 (Wortlaut 273) ».
- La porte d'écriture existe : `unterkunftEntscheidungRegelnRepository.parameterSetzen(patch, akteur)` (`repository.js` l. 1852).

**Il ne manque donc que le GESTE.** C'est une bonne nouvelle : la décision se pose presque entièrement en écran.

### Le piège, vérifié dans le code
`parameterSetzen` se termine par une garde : `if (JSON.stringify(neu) === JSON.stringify(alt)) return alt;` — « les mêmes seuils, reposés, ne sont pas un réglage » (Gate Sweep ⑦). Elle **ne gênera pas** la confirmation, parce que `parameterMitStandard` est un simple étalement (`{...STANDARD, ...p}`) et conserve donc `bestaetigtAm` et `bestaetigtVon` : l'objet change, la garde laisse passer, et le Verlauf reçoit son entrée.

Mais attention : si quelqu'un « normalisait » un jour `parameterMitStandard` pour ne garder que les champs connus, la confirmation serait silencieusement avalée et la garde dirait « rien n'a changé ». Un banc doit épingler ce chemin.

### Ce qu'il faut câbler
1. Un bouton nommé dans le panneau des paramètres (`unterkunft-entscheidung.parameter`), ancre `unterkunft-entscheidung.parameter.bestaetigen`, qui appelle `parameterSetzen({ bestaetigtAm: <jour ISO>, bestaetigtVon: <nom complet de l'acteur> })`.
2. **Le nom complet, jamais un libellé de rôle.** C'est le Wortlaut 260, et c'est le défaut que trois fenêtres ont trouvé le 01.10 dans trois écrans différents : « Genehmigt · Geschäftsführung » là où il fallait une personne.
3. Un retrait de la confirmation ? La fiche de la décision ne le demande pas. Ne pas l'inventer.
4. Et le geste passe au Verlauf : `parameterSetzen` le fait déjà (`unterkunft_entscheidung_regeln_geaendert`).

### Ce que le banc doit prouver
- Sans `bestaetigtAm`, les sept portent la marque « Vorschlag » ; avec, ils portent le jour et le nom.
- Les **quatre** seuils du Tankgeld ne sont PAS concernés : ils sont tranchés par le Wortlaut 273 et portent déjà « Entschieden von le propriétaire ». Les confondre avec les sept serait la faute que j'ai failli commettre le 01.10 au matin, quand ma sonde a cru voir un « Vorschlag » sur les seuils du Tankgeld alors qu'il venait des sept de la clause 224.
- La confirmation **survit** à `parameterSetzen` (le piège ci dessus), et le Verlauf porte une entrée.
- Le nom écrit est un nom de personne et non l'un des quatorze libellés de `DROLE_LABEL` (`src/lib/roles.js` l. 19).

---

## Décision 35 — Une offre externe retenue ne crée pas de maison, mais l'écran dit quoi faire

> « Elle ne la crée pas, et l'écran dit maintenant quoi faire. Créer une Unterkunft d'office à partir d'une offre externe inventerait une maison que personne n'a visitée, avec une adresse non vérifiée. La décision retient l'offre, et la fiche porte un bouton nommé qui ouvre la porte de création avec les champs déjà remplis par l'offre, à confirmer par un humain. »

### Ce que la décision interdit, et qu'il faut lire deux fois
**Rien ne se crée tout seul.** Le bouton OUVRE la porte avec des champs préremplis ; c'est un humain qui confirme. Un code qui appellerait `unterkunftRepository.anlegen` directement depuis la fiche trahirait la décision, même s'il affichait un message ensuite.

### Où le code s'accroche
- L'offre vit dans `angebote[k]` de `UnterkunftEntscheidung.jsx` : `name`, `quelle`, `lien`, `kapazitaet`, `gesamt`, `preis`, `fix`, `lokal`, `storno`, `stornoBedingungen`, `geprueftAm`.
- La création d'une maison vit dans l'onglet 🏠 Unterkünfte de `UnterkunftBereich.jsx`, qui tient le segment courant (`const [seg, setSeg] = useState("entscheidung")`, décision 51).
- Il faut donc **remonter** du composant enfant au parent : un `onMausAnlegen(vorbelegung)` passé à `UnterkunftEntscheidung`, que `UnterkunftBereich` branche sur « passer au segment `haeuser` + préremplir le formulaire ».

### Ce que le préremplissage peut porter, et ce qu'il ne peut pas
Portable depuis l'offre : le nom, la source, le lien, le nombre de places, le prix par nuit.
**Non portable, et il faut le dire à l'écran** : l'ADRESSE. Une offre externe n'en donne pas de vérifiée (Airbnb ne la livre qu'après réservation, c'est écrit au §6 du concept). Le formulaire doit donc s'ouvrir avec l'adresse VIDE et dire pourquoi, au lieu d'y mettre le nom de la ville comme si c'était une adresse. Une adresse inventée ferait ensuite mentir toutes les distances, donc tous les montants.

### Ce que le banc doit prouver
- Le bouton existe, porte un nom, et son ancre est stable (`unterkunft-entscheidung.fall.haus-anlegen`).
- Il n'écrit RIEN : aucun appel de dépôt dans son chemin. À épingler par la lecture du source, comme les trois corrections du 01.10, parce que c'est le cœur de la décision.
- Le préremplissage reprend les champs de l'offre, **et laisse l'adresse vide** avec sa phrase.
- Sans offre nommée, le bouton ne s'affiche pas : on n'ouvre pas une porte de création sur un formulaire vide.

---

## Ce qui reste vrai pour les trois

Chaque décision se cite par son numéro et ne se rediscute pas. **Si la mesure donne tort à l'une d'elles, on le dit et on montre la mesure** : c'est ce qui est arrivé le 01.10 à la décision 52, renversée par la mesure avant d'être exécutée, et à ma propre explication de la table du Wochenplan, fausse trois fois avant d'être lue dans le code.
