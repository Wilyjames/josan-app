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
