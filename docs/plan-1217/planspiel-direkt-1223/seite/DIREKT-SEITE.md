# La page en direct, à l'écran (C2-PLAN-DESIGN, ligne 24)

## Pour C2-VITESSE (hôte)
Ouvrir **`/planspiel-fassung/direkt.html`** dans l'iframe (`allow="fullscreen; clipboard-write"`), même origine. `frame-ancestors 'self'` et l'absence de `X-Frame-Options: DENY` doivent valoir pour tout `/planspiel-fassung/*` : la scène porte elle-même des iframes.
L'app attend `{ von:'josan-planspiel', art:'bereit' }`, puis envoie :
```
{ von:'josan-app', art:'stand', gelesen: ISO, quelle:'letzte' | 'direkt', d1, d2, d3, nichtGelesen:[{ was, grund?, stand?: ISO }] }      (`nichtGelesen` toujours envoyé ; absent = la page dit « Liste der Quellen: nicht gelesen »)
{ von:'josan-app', art:'puls', verbunden: true | false, laeuft?, gelesen?, nichtGelesen? }      au moins toutes les 30 s (muet 90 s = « Keine Nachricht von der App »)
```
- d1/d2/d3 : objet, texte JSON, ou bloc empaqueté de `planspiel_fassung`. Un bloc absent = inchangé. `was` = nom allemand lisible, jamais un nom de fichier. Sans `gelesen`, rien n'est montré.
- La page répond `gezeigt { gelesen, ms }`, `fehler { gelesen, grund }`, `zurueck` (clic sur « JOSAN » : l'app ferme la page).
- Autopilote (K7) : `{ von:'josan-app', art:'autopilot', lesung: lesungFuerAutopilot(K, teile), mensch:{ name, darf } }`, juste après chaque `stand`. La page l'applique une fois les données montrées et après chaque échange. « Neu lesen » renvoie `{ art:'lesen' }` : lancer un passage complet. `lesung` = `{ gelesen, fehlt, da, um, ganz }` : `fehlt` est TOUJOURS une liste (absente = réponse incomplète, jamais « tout est lu ») ; `da` = `{ source: ms }`, chaque source avec l'heure de sa dernière vraie lecture. Une source tombée garde son motif d'arrêt jusqu'à ce qu'elle soit nommée dans `da` après la panne ; la reprise demande ensuite le oui d'une personne autorisée. Motif, source, preuve, qui et quand : `AUTO.stand().vorfaelle` et le Protokoll (épreuve `abnahme/test-22-wache.mjs`).
- Nouveau relevé pendant une simulation (audit 05, page 4) : « Jetzt zeigen » ouvre « Was ist neu seit HH:MM? » (`neuer-stand.js`). La Bühne prépare le relevé dans un cadre caché (`PSBUEHNE.vorbereiten`, `lassen`), l'ancienne page donne sa simulation en NOMS, la nouvelle repose la même question avec les mêmes hypothèses. Rien n'est échangé avant « Neuen Stand übernehmen » (épreuve `abnahme/test-22b-neuer-stand.mjs`).
- Passation (K5) : `{ von:'josan-app', art:'dran', dran: dranSeite(…) }` dès que le Teil `dran` est lu ; null = ne rien envoyer.
- Les messages de `josan.js` et `in-app.js` (« In der App übernehmen ») traversent la scène tels quels, dans les deux sens : l'hôte écoute et répond à l'iframe comme prévu par leurs contrats.
- Toute autre `art` arrive dans la page comme événement `ps-app` (`e.detail`) ; la page parle à l'app par `BUEHNE.anApp({ art, … })`. C'est le canal pour C2-UEBERNEHMEN.

## Pour COORD2 (pose)
Après `bauen.py` et `bauen-app.py` : `python3 direkt-bauen.py <dossier public>`. Il AJOUTE `direkt.html`, `stadt.html`, `buehne-*.js`, `direkt-*.js`, `direkt-*.css` ; `index.html` et `ps-*.js` restent identiques. Il s'arrête si un point d'accroche manque, et liste les mots figés restants.
Fichiers à part : `direkt-kern.js` (pur), `buehne-direkt.js` (scène), `teile/e1-direkt.js`, `stil-direkt.css`, plus deux lignes dans `reihenfolge.txt`. Sans la scène, `e1-direkt.js` ne fait rien. Aucun fichier d'une autre fenêtre n'est modifié : les mots « Kopie », « Entwurf », les dates et nombres en dur sont remplacés à la fabrication, seulement dans la version directe.
- **Plein écran** : dans la scène, `element.requestFullscreen()` agit sur la scène entière (sinon il finirait à chaque échange), et `document.fullscreenElement` rend alors `documentElement`. Ne pas comparer à un autre élément.
- **Nouvel état dans `S`** : rien à faire s'il s'écrit en JSON. S'il retient un RANG de liste (personne, chantier, chose), l'ajouter à `NICHT` et le traduire dans `sicht()` / `stelle()`.
- **Horloge et nombres** : jour, heure et semaine viennent de `ZUSATZ.kern` ; « x von 121 » et « 0 freigegeben » de `DATEN.bahn` ; « 705 Abläufe » de D2 (relevés de K7 et K9). La fabrication liste ce qui resterait.

## Comment ça marche
La page calcule tout au départ. Chaque lecture se construit donc dans un cadre caché, reprend la vue (Fall et étape, caméra, maison, pièce, chose, défilement, hypothèses par NOM), puis remplace l'ancien en fondu. Échange au plus toutes les 4 s, jamais doigt posé, fenêtre ouverte ou champ en saisie. En Probe, Wiedergabe, Tour ou Autopilot en marche : « Neue Daten sind da · Jetzt zeigen ». Les hypothèses restent ; un Weg déjà pris est délié et annoncé, car il était vérifié sur l'ancien plan. Seule l'heure a bougé : pas d'échange, l'heure change dans le bandeau.
Une lecture cassée ne remplace jamais la page : l'ancienne reste et le dit.

## Preuve
`node pruefen-direkt.mjs <dossier public> <dossier d1..d3.json> [images]`
