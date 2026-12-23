# La page en direct, à l'écran (C2-PLAN-DESIGN, ligne 24)

## Pour C2-VITESSE (hôte)
Ouvrir **`/planspiel-fassung/direkt.html`** dans l'iframe (`allow="fullscreen; clipboard-write"`), même origine. `frame-ancestors 'self'` et l'absence de `X-Frame-Options: DENY` doivent valoir pour tout `/planspiel-fassung/*` : la scène porte elle-même des iframes.
L'app attend `{ von:'josan-planspiel', art:'bereit' }`, puis envoie :
```
{ von:'josan-app', art:'stand', gelesen: ISO, quelle:'letzte' | 'direkt', d1, d2, d3, nichtGelesen:[{ was, grund?, stand?: ISO }] }      (`nichtGelesen` toujours envoyé ; absent = la page dit « Liste der Quellen: nicht gelesen »)
{ von:'josan-app', art:'puls', verbunden: true | false, laeuft?, gelesen?, nichtGelesen? }      au moins toutes les 30 s (muet 90 s = « Keine Nachricht von der App »)
```
- d1/d2/d3 : objet, texte JSON, ou bloc empaqueté de `planspiel_fassung`. Un bloc absent = inchangé. `was` = nom allemand lisible, jamais un nom de fichier. Sans `gelesen`, rien n'est montré.
- La page répond `gezeigt { gelesen, ms, fragt: 1 }`, `fehler { gelesen, grund }`, `zurueck` (clic sur « JOSAN » : l'app ferme la page).
- Autopilote (K7) : `{ von:'josan-app', art:'autopilot', lesung: lesungFuerAutopilot(K, teile), mensch:{ name, darf } }`, juste après chaque `stand`. La page l'applique une fois les données montrées et après chaque échange. « Neu lesen » renvoie `{ art:'lesen' }` : lancer un passage complet. `lesung` = `{ gelesen, fehlt, da, um, ganz }` : `fehlt` est TOUJOURS une liste (absente = réponse incomplète, jamais « tout est lu ») ; `da` = `{ source: ms }`, chaque source avec l'heure de sa dernière vraie lecture. Une source tombée garde son motif d'arrêt jusqu'à ce qu'elle soit nommée dans `da` après la panne ; la reprise demande ensuite le oui d'une personne autorisée. Motif, source, preuve, qui et quand : `AUTO.stand().vorfaelle` et le Protokoll (épreuve `abnahme/test-22-wache.mjs`).
- Nouveau relevé pendant une simulation (audit 05, page 4) : « Jetzt zeigen » ouvre « Was ist neu seit HH:MM? » (`neuer-stand.js`). La Bühne prépare le relevé dans un cadre caché (`PSBUEHNE.vorbereiten`, `lassen`), l'ancienne page donne sa simulation en NOMS, la nouvelle repose la même question avec les mêmes hypothèses. Rien n'est échangé avant « Neuen Stand übernehmen » (épreuve `abnahme/test-22b-neuer-stand.mjs`).
- Lire seulement ce que quelqu'un regarde (K7, ordres 131, 133, 149 ; `nachlesen.js`, app : `direkt/nachfrage.js`). À l'ouverture l'app lit 14 jours de Verlauf et n'essaie aucun réglage. `D2.vs` (ms) : le Verlauf est entier depuis ce moment ; absent : il l'est depuis le début. `ei.o: 1` : l'effet des réglages n'est pas encore demandé. La page demande `{ art:'lesen', verlaufAb:'JJJJ-MM-TT' }` ou `{ art:'lesen', wirkung: 1 }` : seul ce Teil est refait, la réponse vient avec le prochain `stand`. `gezeigt` porte `fragt: 1` : sans lui (page d'avant), l'app demande tout elle-même.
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

## Page de h98 : l'état remis au compte 4 (23.12.2026, 18:40)
Version « V2 · 23.12.2026 18:36 · bf546448 », code 02eb22b1, moteur bâti depuis l'app @ 1d3a45bb703 (md5 4f776822, identique @ bdc297161a8). La page livrée est ce dossier au commit d83d778d993 ; ce qui y est entré après (362c600674f, C2-PREMIUM-MENUES : notre liste à la place des `<select>`) n'est pas dans h98b.

**Bâtir**, depuis une copie de ce dossier :
1. Moteur : dans l'app, `node scripts/planspiel-fassung/kern-bauen.mjs <copie>/kern/kern.js`
2. Page : `python3 bauen.py probe-h96.html`, puis `rm -rf oeff && mkdir oeff && python3 bauen-app.py probe-h96.html oeff daten-h96.json`, puis `python3 direkt-bauen.py oeff`. `daten-h96.json` contient du réel : il n'est pas sur le bus, un fichier inventé de la même forme suffit.
3. Une épreuve : `PS_LAUT=1 PS_NUR=360 PS_DIREKT=$PWD/oeff PS_APP_DATEN=<données.json> PS_BILDER=<dossier> JOSAN_APP=<app> node abnahme/<épreuve>.mjs probe-h96.html` ; tailles 360, 390, 1440. « !! » = rouge.

**Le nom** : `name.py`, lignes `WORT, WESFALL`. Les sources gardent l'ancien mot, il est remplacé à la construction ; les textes venus de l'app le sont à la lecture. Épreuve : `test-52-name`.

**CSS** : `test-53-schmal` parcourt vues, semaines, maisons, salles, cartes, cas et fenêtres avec des noms longs. Sur cette page : 1425 états à 360, 1424 à 1440, 0 rouge. La liste sort dans `PS_BILDER/schmal-<taille>.json`, sans aucun texte des données. Elle cherche : un mot coupé lettre par lettre, une colonne trop étroite, un texte hors de l'écran, un texte coupé sans « … ». Elle ne voit ni les couleurs, ni les recouvrements, ni les alignements : cela reste à regarder.

**Reste ouvert dans la page**
- 1440, bas de la tafel : `#tafelR.modi>.tun` (`stil-zz3-modi.css`, fond à 94 %) laisse deviner le texte qui passe dessous.
- Téléphone : `stil-zz4-telefon.css` donne à `#meldung` un `display:flex` plus fort que `.mittour #meldung{display:none}` (`stil-neu.css`). La même cause est corrigée pour les semaines passées ; pendant la Tour, pas vérifié.
- Le titre des étapes est toujours « Weg der Stunde », même pour de l'argent (remarque de LOTS-VILLE).
- « Wieder selbst machen lassen » : le code est là, jamais vu avec une vraie action suspendue.
