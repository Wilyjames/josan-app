# La ville comme un film en temps réel (ordre du Chef, 25.12.2026, vers 15:25)

« La cause est bien plus profonde. La cause est peut-être dans le concept. Je veux une animation ininterrompue qui me montre aussi de façon ininterrompue tout ce qui se passe en temps réel sur l'écran. […] Une animation comme une vidéo, pas une vidéo interrompue par chaque événement. Je veux un ensemble. Quand le curseur du temps passe, on voit en temps réel exactement ce qui est en train de se passer. C'est ça le but. »

## Ce qui est faux aujourd'hui
La ville joue une LISTE D'ÉVÉNEMENTS (FAKT, S.live.i, étapes de 2,8 s) : un événement, un redessin, un arrêt, le suivant. Une seule chose bouge à la fois. Le temps saute d'un événement à l'autre ; ce qui se passe en même temps ailleurs ne se voit pas.

## Le nouveau concept : le monde est une fonction du temps
**WELT(t)** rend l'état complet de la maison à l'instant t, pour n'importe quel t, sans dépendre de l'image d'avant.

1. **Une piste par chose.** Personne, véhicule, Fahrgemeinschaft, lit, matériel, Baustelle, Leistungsnachweis, message, tâche, ordre du Zwilling. Une piste = des tronçons sans trou : { de, à, état, lieu ou trajet, source }. Exemple : dort à l'Unterkunft · en route (départ, arrivée, route) · travaille · pause · travaille · retour · libre.
2. **Le curseur du temps est continu.** Il avance à la vitesse réelle (1 s = 1 s) en « Jetzt », ou plus vite à la demande. Le tirer à la main montre tout de suite l'état juste, en avant comme en arrière. Jamais d'étape, jamais de saut au prochain événement.
3. **Tout bouge ensemble.** À chaque image : t → WELT(t) → toutes les positions et tous les états visibles. Vingt personnes en route et trois chantiers au travail se voient en même temps.
4. **Un événement ne coupe rien.** Il colore, fait apparaître une marque ou une bulle au bon endroit, puis s'efface. Fenêtres, maisons, panneaux et moteurs s'ouvrent PAR-DESSUS le film, qui continue.
5. **« Jetzt » vit.** Au direct, le film suit l'heure de Berlin sans fin ; une nouvelle donnée corrige la piste et la chose glisse vers sa vraie place.
6. **Passé, présent, futur : le même film.** Passé : ce qui a été constaté (Istzeiten, Bestätigung, Übergabe). Futur : le plan ; avec un moteur ou une Probe, le plan changé. La différence se voit (constaté / laut Plan / Probe).
7. **Vrai.** Pas de GPS : une position en route se calcule avec l'heure, la durée et la route du plan, et se dit « laut Plan ». Une heure qui manque se voit comme manquante, elle ne s'invente pas.

## Mesure (sans elle, rien n'est « fait »)
- 60 images par seconde au bureau, jamais sous 50 au téléphone simulé (CPU ×4) ; plus longue image < 50 ms.
- 0 arrêt sur 5 minutes de film avec 5 fenêtres, 3 maisons, 1 moteur et 2 nouvelles données ouvertes ou reçues.
- Tirer le curseur : l'état juste en moins de 50 ms ; aller à t puis revenir donne exactement la même image.
- 30 instants tirés au hasard dans une semaine inventée : chaque personne et chaque véhicule là où un calcul à part le met.
- Une vidéo d'une minute, 1440 et 390, à montrer au Chef avant la pose.

### Point de départ, mesuré le 25.12. de 15:55 à 16:16 (LOTS-VILLE, page 382b836c4b24, base inventée, 5 minutes chaque)
| Écran | Vue | Images par seconde | 5 % des secondes sous | Images > 50 ms | Plus longue image | Arrêts | Ville immobile |
|---|---|---|---|---|---|---|---|
| 1440 | Jetzt | 58,0 | 41 | 75 | 220 ms | 14 | 281 s sur 300 (94 %) |
| 1440 | Wiedergabe | 55,2 | 31 | 107 | 304 ms | 26 | 172 s (57 %) |
| 390, CPU ×4 | Jetzt | 55,4 | 26 | 200 | 397 ms | 17 | 282 s (94 %) |
| 390, CPU ×4 | Wiedergabe | 54,5 | 26 | 257 | 415 ms | 26 | 102 s (34 %) |

- Un arrêt = aucune figure visible n'a changé de place pendant 500 ms ou plus, sans que personne ait mis en pause. Pendant les 5 minutes : 5 fenêtres, 3 maisons, 1 moteur, 2 nouvelles données.
- Le nombre d'images est presque bon ; le vrai défaut est l'immobilité. En « Jetzt » la ville ne bouge presque pas, sans film cela suit l'heure réelle ; en « Wiedergabe » chaque fenêtre et chaque maison ouverte l'arrête 8 à 10 s, et au bureau elle ne repart pas après de nouvelles données (25 s).
- Les images les plus longues viennent de : nouvelles données, ouverture et fermeture d'une maison, fermeture d'une fenêtre, moteur.
- Rejouer : `scripts/zwilling-loest-1224/film.mjs --min 5` (avec `--an zwilling:zeitfilm_1225` pour la neuve, `--streng ja` pour échouer si une cible manque). Une scène qui ne dessine pas dans `#akteure`, `#leute` ou `#kraene` donne `window.FILMBILD()` → un texte qui change quand l'image change ; sinon l'essai la croit arrêtée.

## Qui fait quoi
- **JUMEAU-1** : l'horloge, le curseur, la scène (remplace la boucle par étapes de teile/c3-bild.js), les fenêtres par-dessus.
- **JUMEAU-2** : les pistes (fichier à part, pur : données de l'app → pistes sans trou), pour toutes les choses, et leur preuve à 30 instants.
- **MAQUETTE** : les figures et leur mouvement, fonction pure (t, état) → dessin.
- **JUMEAU-3, SMART-3** : les moteurs rendent un plan changé que le film sait jouer (Probe), hors du fil de l'écran.
- **LOTS-VILLE** : bâtit, mesure les images par seconde, pose. Ancienne scène gardée derrière une clé jusqu'à ce que la neuve soit prouvée.
- Premier morceau à montrer : une journée, personnes et véhicules, en continu, curseur compris. Le reste s'ajoute ensuite.

## Le direct : tout ce qui se passe dans l'app (ordre du Chef, 25.12., vers 15:30)
« Je veux voir tout ce qui se passe en temps réel, en Echtzeit, dans l'application. Sur tous les profils, dans toute l'application, même au niveau des métadonnées. Je veux voir le upbuilding de ça dans le jumeau numérique. »

Mesuré en production, 15:35 : 674 tables, 250 avec un déclencheur ; `event_log` (par mois) et `audit_kette` gardent déjà les actions ; en direct, seuls `app_state_signal` et `role_permissions` partent par Realtime, le reste se relit par minuterie. La ville reçoit donc tard, et seulement une partie.

1. **Un seul courant** : chaque écriture de l'app, tous profils, tous modules, arrive dans la ville en moins de 2 secondes : quand, quel profil et quel compte, quel module, quel écran, quelle action, quel objet, avant → après, quelle suite cela lance (chaîne, tâche, message, ordre du Zwilling), durée, réussite ou refus.
2. **Une seule source** : le journal qui existe (`event_log`, `audit_kette`), pas un deuxième. Ce qui n'y est pas encore écrit y entre : liste des modules et gestes sans trace, puis branchés.
3. **On voit la construction** : l'action part de la personne (ou de son bureau dans la ville), va au module, et allume ce qu'elle change : la Schicht se pose, le lit se remplit, le LN avance, la note arrive au Lohn. Rien ne coupe le film.
4. **Deux vues, le même courant** : la ville (le film) et la bande « Live » (une ligne par action, filtre par profil, module, personne ; toucher une ligne mène à l'endroit et à l'écran). Le curseur du temps rejoue le passé avec le même courant.
5. **Les droits d'avant décident** qui voit quoi, comme partout : Administrator et Geschäftsführung voient tout ce qu'ils ont le droit de voir aujourd'hui, un métier voit le sien. Santé et paie gardent leurs gardes ; aucune clé, aucun mot de passe dans le courant.
6. **Mesure** : temps entre l'action et l'image (but < 2 s, 95 sur 100), actions sans trace (but 0), charge du serveur avant et après.

- **Z1** : le courant au serveur (complet, rapide, droits), et la liste des gestes sans trace.
- **SMART-2** : la bande « Live », tous profils, 1440 et 390.
- **JUMEAU-1** : le courant dans le film.

## Contrat 1 · La forme d'une piste (JUMEAU-1, 25.12. ; pour JUMEAU-2)
Fichier `seite/film-pisten.js`, pur (aucun écran, aucune horloge) : `PISTEN.bauen({ kern, naechste, fakten }) → [PISTE]`, rangées par `id`. `kern` = `ZUSATZ.kern` de la page (Schichten de la semaine, personnes, véhicules, lits, absences) ; `naechste` = `kern.naechste.kern`.

    PISTE   = { id, art, name, s: [STUECK] }
      id    : 'ma.12' · 'fz.3' · 'bs.0' : la même clé que la place dans la ville (O[id]) ; pour ce qui n'a pas de place : 'lit:…', 'ln:…', 'aufgabe:…'
      art   : 'person' | 'fahrzeug' | 'gruppe' | 'bett' | 'material' | 'baustelle' | 'ln' | 'nachricht' | 'aufgabe' | 'auftrag'
    STUECK  = { de, bis, zustand, ort | weg, quelle, mit?, text? }
      de, bis : minutes depuis 1970, UTC, comme `kern.jetzt` (nombre, décimales permises). Sans trou ni recouvrement : s[i].bis === s[i+1].de ; triées
      zustand : 'frei' | 'schlaeft' | 'faehrt' | 'geht' | 'arbeitet' | 'pause' | 'steht' | 'werkstatt' | 'abwesend' | 'unbekannt'
      ort     : la clé de la place dans la ville ('bs.2', 'prof.unterkunft', 'ma.12' = chez soi, 'fz.3' = sa place au Fuhrpark)
      weg     : { von, nach } (deux clés) à la place de `ort`, pour 'faehrt' et 'geht'
      quelle  : 'gemessen' (Istzeit, Übergabe, Bestätigung) | 'plan' | 'probe' | 'fehlt'
      mit     : les ids qui bougent ensemble (le véhicule porte ses personnes : la personne a `mit: ['fz.3']` et n'est pas dessinée deux fois)
      text    : une phrase courte pour le doigt (« fährt nach …, laut Plan »)
Règles : durée du trajet pas lue → pas de trajet inventé : un STUECK 'unbekannt' avec quelle 'fehlt' de la fin de l'état connu au début du suivant, dit dans `text`. Une absence vaut toujours plus que le plan. Même entrée → même sortie, à l'octet.

## Contrat 2 · L'horloge et la scène (JUMEAU-1)
Fichiers `seite/film-uhr.js`, `seite/film-szene.js`, `seite/stil-film.css`, clé `zwilling:zeitfilm_1225` (absente : l'ancienne scène, rien ne change).
`FILM.t` (minutes, décimales) · `FILM.tempo` (1 = temps réel) · `FILM.setzen(t)` · `FILM.jetzt()` · `WELT(t)` → Map id → { stueck, q (part faite 0…1) }. Aucune fenêtre, maison ou nouvelle donnée n'arrête l'horloge.
Nouvelles données : la scène garde ses nœuds, chaque chose glisse en 0,6 s vers sa place juste.

## Contrat 3 · Les figures (MAQUETTE, seite/leben-*.js) : accepté, avec trois ajouts
- `LEBEN.weg(punkte, art, dauer)` : la durée vient du plan (en secondes), le départ, les virages et le freinage se règlent dedans. `bei(t)` doit marcher pour n'importe quel t, dans n'importe quel ordre.
- `zustand.tempo` reste la vitesse de la figure ; en plus `zustand.raffer` = vitesse du film (1 = réel). Au-delà de 8, plus de pas ni de roues qui tournent en scintillant : la figure glisse.
- `haltung` s'obtient de l'état : geht → 'geht' · faehrt → 'sitzt' (la personne est dans le véhicule, pas dessinée) · arbeitet → 'arbeitet' · schlaeft → 'liegt' (à ajouter) · sinon 'steht'. `strecke` est continue à l'intérieur d'un trajet et repart à 0 au trajet suivant, seulement à l'arrêt.
Les nœuds `<g>` d'une figure sont posés une fois et restent.

## RIEN D'INVENTÉ (Chef, 25.12., 16:17)
« L'animation doit représenter un événement réel qui se passe en temps réel sur l'application. Ça ne doit pas être des animations inventées. »

1. **Chaque mouvement a sa source.** Une figure, un véhicule, un lit, un papier bouge seulement parce qu'une donnée de l'app le dit : Check-in, Check-out, Ist-Zeit, Schicht, Fahrt, Buchung, Ausgabe, LN, Nachricht, Aufgabe, Auftrag des Zwillings, ligne du journal (event_log). Chaque chose porte `quelle: { tabelle/art, id, zeit }`. Pas de source : pas de mouvement, pas de figure.
2. **Rien de décor qui ressemble à du travail** : pas de passants, pas de pelleteuse qui creuse, pas de bus en plus. L'eau et la lumière du jour restent, elles ne racontent rien de faux.
3. **Vrai ou prévu se voit.** Gemeldet (Check-in, geste écrit) = plein. Geplant (Schicht ou Fahrt du plan, rien de gemeldet) = plus clair, avec « laut Plan ». Nicht gemeldet = la personne n'est pas dessinée au travail ; la Baustelle montre « noch nicht gemeldet ». L'app n'a pas de GPS : une position en route est calculée d'après l'heure de départ et la distance, donc « laut Plan ».
4. **En « Jetzt », le geste joue quand il arrive** : une écriture dans n'importe quel module, sur n'importe quel appareil, devient dans la ville l'animation de CE geste, au bon endroit, en moins de 2 s, et reste dans le film quand on recule.
5. **Toucher une figure dit la vérité** : quoi, qui, quand, avant → après, d'où vient l'information, « Öffnen ».
6. **Preuve** : un essai compte les mouvements à l'écran et les données : chaque mouvement a sa source, chaque écriture jouable a son mouvement. Un mouvement sans source rend l'essai rouge. Tableau : geste de l'app × animation × source, avec ceux qui manquent.

## Mesure de l'app montée, 25.12., 21:15 (LOTS-VILLE, `scripts/zwilling-loest-1224/film.mjs --min 5`, page 19fb35e0c8f, app c82a37e1581)
Rien d'autre d'important sur la machine, sauf une lecture git pendant la première ligne. 5 minutes par ligne, avec fenêtres, maisons, moteur et deux nouvelles données. « Avant » = première version du film.

| Écran | Mode | Figures (leur propre fil) | Leur plus longue image | Page | Page avant | Plus longue image de la page | Avant |
|---|---|---|---|---|---|---|---|
| 1440 | Jetzt | 56,7/s | 50 ms | 54,4/s | 58,0/s | 345 ms | 220 ms |
| 1440 | Wiedergabe | 55,1/s | 49 ms | 52,2/s | 55,2/s | 570 ms | 304 ms |
| 390, processeur ÷ 4 | Jetzt | 52,9/s | 175 ms | 50,1/s | 55,4/s | 948 ms | 397 ms |
| 390, processeur ÷ 4 | Wiedergabe | 58,6/s | 169 ms | 43,8/s | 54,5/s | 517 ms | 415 ms |

- Bien : les figures continuent pendant que la page calcule ; à 1440 leur plus longue image est sous 50 ms.
- Pas encore : la cible de 60 images à 1440 n'est pas tenue tout à fait ; au téléphone une figure peut attendre 0,17 s ; la page elle-même est plus lente qu'avant, surtout à l'arrivée de nouvelles données (0,3 à 0,9 s).
- « Jetzt » : aucune figure ne se déplace pendant presque toute la mesure. C'est attendu dans la base d'essai (soir du 25.12., personne en route) : le film ne montre que des faits. Wiedergabe : 5 à 7 % du temps sans mouvement, surtout pendant qu'une maison est ouverte.
- Essais courts, seuls : test-77-zeitfilm 24/24, test-90 14/14, test-91 22/22, à 1440 et 390.

## Mesure de l'app montée, 26.12., 05:45 (LOTS-VILLE, page 4af83f3c5f9, app d15356eb101 ; 390, processeur ÷ 4, 5 minutes, vrais appuis)
Un seul passage par ligne, pas encore trois. Machine calme.

| Mode | | Avant (page 018a928177b, 02:00) | Après | But |
|---|---|---|---|---|
| Jetzt | page | 54,8/s | 47,3/s | 50 |
| Jetzt | figures | 57,1/s | 57,2/s | 50 |
| Jetzt | plus long arrêt | 428 ms | 534 ms | 200 |
| Wiedergabe | page | 31,2/s | 44,3/s | 50 |
| Wiedergabe | figures | 51,6/s | 54,9/s | 50 |
| Wiedergabe | plus long arrêt | 760 ms (1 099 ms au 3e passage) | 661 ms | 200 |

- L'instrument a changé entre les deux colonnes de Wiedergabe : il ne mesure plus la place des figures dans la page. Avec l'ancien instrument, la même page donnait 40,8/s.
- « Jetzt » est moins bon qu'à 02:00 ; un seul passage de chaque, la cause n'est pas cherchée.
- Réparé : environ 90 figurines invisibles recalculées à chaque image (calcul de style 31 → 6 % du temps, calques 45 → 2 %).
- Ce qui reste, d'après la trace : le ramasse-miettes du navigateur (un passage de 326 ms, 235 à 280 Mo occupés) et la construction de la nouvelle ville cachée, environ 8 s à 26 images/s, une fois par minute dans la base d'essai.
- `zwilling:zeitfilm_1225` reste éteinte : le but n'est pas atteint.

## Mesure de l'app montée, 26.12., 09:48 (JUMEAU-1, page 481e90a2074, app de LOTS-VILLE + ed14aa55398 ; 390, processeur ÷ 4, 5 minutes, trois passages par mode)

| Mode | | Avant (05:45, page 4af83f3c5f9, un passage) | 1 | 2 | 3 | But |
|---|---|---|---|---|---|---|
| Wiedergabe | page | 44,3/s | 58,8 | 59,1 | 58,6 | 50 |
| Wiedergabe | arrêts de plus de 200 ms | non compté | 0 | 0 | 0 | 0 |
| Wiedergabe | plus long arrêt | 661 ms | 200 | 167 | 167 | 200 ms |
| Jetzt | page | 47,3/s | 59,2 | 59,1 | 58,8 | 50 |
| Jetzt | arrêts de plus de 200 ms | non compté | 0 | 0 | 2 | 0 |
| Jetzt | plus long arrêt | 534 ms | 150 | 150 | 267 | 200 ms |

- « Avant » a été mesuré avec des appuis (maisons, fenêtres, moteurs) et de nouvelles données. JUMEAU-1 mesure les gestes et les figures à part, sur le même sha : la ligne « après » avec gestes n'est pas encore là, les deux colonnes ne se comparent donc pas tout à fait.
- Avec gestes, dernier passage de LOTS-VILLE sur une étape d'avant (sans hat.js actif) : Jetzt 54,0/s (figures 57,3 ; plus long 425 ms), Wiedergabe 54,8/s (figures 59,3 ; 305 ms).
- La clé reste éteinte jusqu'à la mesure avec gestes.

### Avec gestes, 26.12., 10:21 (JUMEAU-1, même page ; 390, processeur ÷ 4, 54 vrais appuis en « Jetzt »)
- Figures : 60 images/s. Plus long écart 36 à 39 ms sans geste, 75 à 101 ms avec gestes : but tenu.
- Page, appuis au-dessus de 200 ms : Ebenen ouvrir 332, fermer 327, maison Fuhrpark 293, un moteur 253 à 282, passer à Simulation 278, Legende 270, retour à Jetzt 246, sortir 223, maison Kraftstoff 201. But pas encore tenu.
- Cause commune : la page mesure les tailles avant que le navigateur ait dessiné (126 à 211 ms de mise en page forcée). JUMEAU-1 corrige dans c2-malen.js, b2-werte.js et c1-haus.js.
- La clé reste éteinte.
