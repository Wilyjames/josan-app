# LEBEN : ce qui bouge dans la ville (MAQUETTE, 25.12.2026, clé `zwilling:zeitfilm_1225`)

Règle du Chef : une animation représente un événement réel de l'app. Aucune figure sans ligne de l'app : ni passant, ni pelleteuse, ni bus, ni grue.

## Fichiers
`leben-grund` (lumière, sol) · `leben-haus` (3503 maisons lues dans l'image, places libres, chemin par les routes et les ponts) · `leben-bahn` (démarrer, tourner, freiner) · `leben-mensch`, `leben-fahrzeug`, `leben-fern` (dessins) · `leben-bild` (une image, les maisons devant cachent) · `leben-geste` (21 gestes) · `leben-rechner` (pistes, minute → image, pur) · `leben-film` (Worker, caméra, doigt, lumière de la carte). `leben-probe` : charge d'essai, jamais dans la page.

## Comment
- Le dessin tourne dans son propre Worker (OffscreenCanvas). La page envoie une fois les pistes, puis l'ancre de l'horloge (comparée avec `performance.timeOrigin`) et la caméra. Page bloquée 1,2 s : l'image continue. Navigateur sans OffscreenCanvas : les figures de film-szene.js restent.
- Deux surfaces : l'une colle à la carte, l'autre se prépare au nouvel endroit, puis elles s'échangent.
- Appareil lent : le trait devient moins fin (2 → 1,5 → 1), pas le mouvement.
- Gemeldet = plein, anneau continu. Laut Plan = plus clair, anneau en tirets. Schicht passée ou commencée sans message : personne n'est dessiné, la Baustelle dit « 3 noch nicht gemeldet ». Chez soi, au lit, absent : dans la maison, pas de figure.
- Pas de véhicule connu pour une Fahrt : la personne est montrée seule en chemin, aucun véhicule n'est inventé.

## Pour JUMEAU-1 : un geste en direct
`LEBENFILM.melden([{ id, art, zeit, ort | wer, quelle: { art, id, zeit }, text }])` : joue tout de suite, reste dans le film quand on recule. Sans `quelle`, rien n'est joué. La même liste peut venir de `kern.film.gesten`. `LEBENFILM.melden()` sans liste : relire les pistes.
`LEBENFILM.sicht()` : ce qui est à l'écran, avec la source de chaque chose. `LEBENFILM.rechner()` : le même calcul dans la page.

## Geste × animation × source
| Geste de l'app | `art` | Ce qu'on voit | Source aujourd'hui |
|---|---|---|---|
| Check-in | `checkin` | flèche dans la porte | piste personne (`ist` ; sinon laut Plan, futur seulement) |
| Check-out | `checkout` | flèche hors de la porte | piste personne |
| Fahrt startet | `fahrt_start` | la voiture part + trajet sur la route | piste véhicule ou personne, laut Plan |
| Fahrt kommt an | `fahrt_an` | la voiture arrive, drapeau | piste véhicule ou personne, laut Plan |
| Fahrzeug in die Werkstatt | `werkstatt` | clé qui tourne | piste véhicule, si le début est connu |
| Bett gebucht / frei | `bett_gebucht` / `bett_frei` | couverture posée / retirée | piste lit (jour connu, heure conventionnelle 12:00, donc laut Plan) |
| Material ausgegeben / zurück | `material_aus` / `material_zurueck` | caisse qui sort / rentre | piste matériel (réservations) |
| LN geschickt / unterschrieben | `ln_geschickt` / `ln_unterschrieben` | feuille qui part / signature | `kern.film.vorgaenge` art ln |
| Nachricht | `nachricht` | bulle, trois points | `vorgaenge` art nachricht |
| Aufgabe gegeben / erledigt | `aufgabe` / `aufgabe_erledigt` | case, plus / coche | `vorgaenge` art aufgabe |
| Auftrag des Zwillings | `auftrag` | deux anneaux d'or se rejoignent | `vorgaenge` art auftrag |
| Krankmeldung | `krank` | personne, croix | **manque** : à livrer par `gesten` |
| Ersatz eingesetzt | `ersatz` | l'un s'efface, l'autre arrive, or | **manque** |
| Schaden gemeldet | `schaden` | triangle qui tremble | **manque** |
| Tankbeleg | `tanken` | la pompe se remplit | **manque** |
| Antrag gestellt / genehmigt | `antrag` / `antrag_genehmigt` | feuille, ? / coche | **manque** (ou `vorgaenge` art antrag) |

## Preuve
`abnahme/test-90-leben.mjs` (dessins purs) et `abnahme/test-91-leben-film.mjs` (page directe) : chaque figure et chaque geste contre sa ligne, chaque Fahrt a sa figure, aucun véhicule sur une maison ou dans le fleuve, même image en avant et en arrière, message joué en moins de 2 s, page bloquée 1,2 s, 50 images par seconde.
Pas vérifié : un vrai téléphone.
