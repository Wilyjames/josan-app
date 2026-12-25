# LEBEN : ce qui bouge dans la ville

Fonctions pures : mêmes entrées, même image. Ni horloge, ni mémoire, ni `Math.random`. Le curseur va dans les deux sens.
Dessin sur UN canvas transparent au-dessus de la carte (une forme SVG par membre ferait environ 1 500 nœuds à repeindre à chaque image).

| Fichier | Contenu |
|---|---|
| `leben-grund.js` | projection 2:1, couleurs, soleil de Berlin : `LEBEN.licht(ms)` → `{ nacht, warm, sx, sy, ss }` |
| `leben-bahn.js` | `LEBEN.bahn(points, art)` et `LEBEN.bei(bahn, q)` → `{ x, y, blick, tempo, schub, bremst, lenk, strecke }` |
| `leben-mensch.js` | corps articulé, postures `geht · steht · sitzt · arbeitet`, outils `schaufel · schrauber · fahne · tablet` |
| `leben-fahrzeug.js` | `wagen`, `bus`, `bagger`, `gleis`, `mast` |
| `leben-fern.js` | de loin : silhouettes gardées, posées au lieu d'être redessinées |
| `leben-bild.js` | `LEBEN.bild(ctx, { x, y, k, dichte }, licht, liste, largeur, hauteur, LEBEN.haeuser(O))`, `LEBEN.treffer(liste, x, y)`, `LEBEN.groesse(k, art)` |
| `leben-probe.js` | la minute inventée des vidéos, hors de la page |

## Une chose de la liste
`{ art, x, y, blick, meter, tempo, schub, bremst, lenk, zeit, haltung, vorher, misch, werkzeug, tuer, licht, deck, sz, keim, farbe }`
- `q` = part du TEMPS entre départ et arrivée (0…1) ; `bei` répartit accélération, virages et freinage.
- `meter` = ce qui fait tourner roues et jambes : `LEBEN.meter(bahn, strecke, dauer, film, sz)`. Allure proche du réel : pied fixe au sol. Film très lent ou très rapide : pas naturel, le pied glisse alors un peu, et le pas change de phase quand la vitesse du film change.
- `zeit` = secondes pour respirer, creuser, boire. En film accéléré : secondes de film ÷ vitesse du film.
- `vorher` + `misch` 0…1 = passage d'une posture à l'autre (0,5 à 0,8 s). Entrée et sortie : `deck` 0…1.
- `keim` = nombre fixe par personne ou véhicule (peau, cheveux, rythme).
- `ruhig: true` = mouvement réduit.
- `mast` éclaire le sol et ceux qui sont dessous.
- Le canvas appartient aux figures seules : devant une tour, la fonction efface sa silhouette pour que la carte réapparaisse.

- `x, y, k` en pixels du canvas ; `dichte` = pixels du canvas par pixel d'écran, **2 au plus** (à 3, le canvas coûte deux fois plus).

## Raccord avec le film (`leben-film.js`, clé `zwilling:zeitfilm_1225`)
Lit `FILM` et `FILMSZ`, dessine sur `#leben`, cache `#film`. Retirer la ligne de `reihenfolge.txt` rend les figures de `film-szene.js`.
- `faehrt` avec un véhicule connu : la personne est dedans. Sans véhicule connu : un véhicule gris sans ligne.
- `schlaeft` : la figure s'efface, elle est dans la maison ; son étiquette reste. La posture `liegt` existe.
- Lieu qui change sans trajet connu : fondu, aucun trajet inventé.
- Baustelle au travail : un mât de lumière. C'est un décor, pas une donnée.
- Si les images dépassent 21 ms en moyenne, la finesse baisse (2, 1,5, 1).

## Preuve
`node abnahme/test-90-leben.mjs`

Mesuré le 25.12.2026, 76 choses en route et la Baustelle, Chromium sans carte graphique, nuit :

| Vue | dessinées | images/s | plus longue |
|---|---|---|---|
| 1440, large, densité 1 et 2 | 78 | 60 | 17 ms |
| 390, large, densité 2 | 62 | 60 | 17 ms |
| 390, large, densité 2, CPU ×4 | 62 | 53 | 33 ms |
| 390, de près, densité 2, CPU ×4 | 21 | 29 | 50 ms |
| 390, de près, densité 1, CPU ×4 | 21 | 58 | 33 ms |

De près au téléphone ralenti, le calcul prend 7 ms ; le reste est la peinture, faite ici par le processeur. Sur un vrai téléphone : pas mesuré. Si les images ralentissent, baisser `dichte` à 1,5 puis 1.

## Limites
- Les petites maisons sont peintes dans l'image de fond : un véhicule passe devant leur toit. Seules les tours cachent.
- Aucun pont n'est peint là où `Wege` traverse le fleuve.
- Deux véhicules sur la même voie au même moment se chevauchent : à écarter dans la piste.
- `stadt-tag.webp` = la carte éclaircie par calcul, à poser sous la carte de nuit et à fondre avec `opacity = licht.nacht`.
