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
`LEBENFILM.melden([{ id, art, zeit, ort | wer, quelle: { art, id, zeit }, text }])` : joue tout de suite, reste dans le film quand on recule. Sans `quelle`, rien n'est joué. Les gestes de l'app (journal et `kern.film.gesten`) arrivent par `FILMSZ.verlauf` ; `LEBEN.wasFuer(aktion)` dit quel dessin joue une action du journal. `LEBENFILM.melden()` sans liste : relire les pistes.
`LEBENFILM.sicht()` : ce qui est à l'écran, avec la source de chaque chose. `LEBENFILM.rechner()` : le même calcul dans la page.

## Geste × animation × source
| Geste de l'app | `art` | Ce qu'on voit | Source aujourd'hui |
|---|---|---|---|
| Check-in | `checkin` | flèche dans la porte | piste personne : « vor Ort » ou Anwesenheit signalés (`kern.film.meldungen`), sinon `ist`. Arrivé et pas encore fini = au travail, gemeldet |
| Check-out | `checkout` | flèche hors de la porte | piste personne |
| Fahrt startet | `fahrt_start` | la voiture part + trajet sur la route | piste véhicule ou personne, laut Plan |
| Fahrt kommt an | `fahrt_an` | la voiture arrive, drapeau | piste véhicule ou personne, laut Plan |
| Fahrzeug in die Werkstatt | `werkstatt` | clé qui tourne | piste véhicule, si le début est connu |
| Bett gebucht / frei | `bett_gebucht` / `bett_frei` | couverture posée / retirée | journal, à l'heure de la réservation (la piste ne connaît que le jour) |
| Material ausgegeben / zurück | `material_aus` / `material_zurueck` | caisse qui sort / rentre | piste matériel (réservations) |
| LN geschickt / angenommen | `ln_geschickt` / `ln_angenommen` | feuille qui part / coche | `kern.film.vorgaenge` art ln |
| Nachricht | `nachricht` | bulle, trois points | `vorgaenge` art nachricht |
| Aufgabe gegeben / erledigt | `aufgabe` / `aufgabe_erledigt` | case, plus / coche | `vorgaenge` art aufgabe |
| Auftrag des Zwillings | `auftrag` | deux anneaux d'or se rejoignent | `vorgaenge` art auftrag |
| Krankmeldung / bestätigt | `krank` / `krank_bestaetigt` | personne, croix / coche | Anträge de l'app (`krankmeldung_eingereicht`, `_genehmigt`), heure du dépôt et de la décision ; jamais le motif |
| Ersatz eingesetzt | `ersatz` | l'un s'efface, l'autre arrive, or | journal `schicht_getauscht`, `tausch_umgesetzt` |
| Schaden gemeldet | `schaden` | triangle qui tremble | journal `schaden_gemeldet`, `material_schaden`, `panne_gemeldet`, `problem_gemeldet`, `material_verlust` |
| Tankbeleg | `tanken` | la pompe se remplit | journal `tankbeleg_eingereicht`, `_teil_eingereicht`, `_direkt_angelegt`, `beleg_ergaenzt` |
| Antrag gestellt / genehmigt / abgelehnt | `antrag` / `antrag_genehmigt` / `antrag_abgelehnt` | feuille, ? / coche / croix | Anträge de l'app, sinon le journal |

## Preuve
`abnahme/test-90-leben.mjs` (dessins purs) et `abnahme/test-91-leben-film.mjs` (page directe) : chaque figure et chaque geste contre sa ligne, chaque Fahrt a sa figure, aucun véhicule sur une maison ou dans le fleuve, même image en avant et en arrière, message joué en moins de 2 s, page bloquée 1,2 s, 50 images par seconde.
`abnahme/daten-film.json` : une lecture de l'app entière, monde inventé (offene Check-ins, 3 Krankmeldungen, Ersatz, Schaden, Tankbeleg, Antrag). `stand` : gemeldet = plein, geplant = plus clair, nicht_gemeldet = personne pas dessinée, la Baustelle le dit.
Pas vérifié : un vrai téléphone.

## Le film n'attend pas la page
- Deux calculs en arrière-plan : l'un joue le film, l'autre prépare les petites images des figures (`L.vorlage`). Relire une image fraîche fait attendre le navigateur jusqu'à ce que la page soit libre : celui qui joue ne le fait donc jamais, il dessine la figure directement tant que l'image n'est pas arrivée.
- Les mots des gestes et la lumière des phares sont chargés au départ (`L.schriften`, `L.warm`) pour la même raison.
- « Noch nicht gemeldet » est écrit par le groupe (`film-gruppen.js`), pas par le dessin. Le dessin est sous les noms de la ville ; un panneau placé sous un geste s'efface le temps du geste.
