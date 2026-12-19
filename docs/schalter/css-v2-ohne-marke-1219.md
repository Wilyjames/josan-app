# `css:v2_ohne_marke_1219` — Neue V2-Bildschirme ohne « neu · V2 »-Marke und ohne gestrichelten Goldrahmen

**Clé** : `read_from["css:v2_ohne_marke_1219"] = "an"` — AUS par défaut (absente). Client seulement, CSS seulement : aucune
migration, aucune écriture, aucune lecture, aucun texte calculé. Lecteur pur : `src/modules/v2/ansicht/ohneMarke1219.js`
(`ohneMarkeAn`, `OHNE_CSS`, `ohneDazu`), posé en UN seul point de décision dans `ansicht/Teile.jsx` : `NeuMarke` ne rend rien
quand la clé est AN, et `V2Stil` ajoute `ohneDazu()` après `feinDazu()`. Aucun écran n'est modifié : chaque usage de `NeuMarke`
passe par ce point. Ordre n°49 du COORD2 (mécanique), lot K-OHNE-MARKE, 19.12.2026.

**Profil** : alle Profile mit neuen V2-Karten — Administrator / Geschäftsführung (Lage, Zahlen-Cockpit, Digitaler Zwilling,
Mein digitaler Zwilling mit Planspiel-Reiter, Wochenplan, Kraftstoff), Disposition / Einsatzleitung (Mein digitaler Zwilling,
Planspiel-Reiter), Mitarbeiter (Heute : « Was sich für dich ändert », Terrain). Rechte unverändert, kein Lohn, kein Betrag,
kein Abwesenheitsgrund.

**Empfehlung: an** (nach dem Feinschliff ; die Marke und der Rahmen dienten nur dazu, die V2-Ergänzungen in der Übergangszeit zu
erkennen — für Nutzer sind sie Rauschen).

## Was die Clé AN ändert (nur Aussehen)

| Vorher | AN |
|---|---|
| Marke « neu · V2 » (goldene Pille) auf dem Rand jeder neuen Karte | kein Knoten : `NeuMarke` rendert nichts |
| gestrichelter Gold-Rahmen (Umriss `.v2e-neu`, oder mit `css:v2_feinschliff_1219` der gestrichelte Rand) | eine normale Karte : durchgehender Rand 1px `--linie-weich` und der gewohnte Schatten von `.v2e-karte` |

**Abstand** : keine Änderung der Mise en page. Die Marke ist `position:absolute` (nimmt am Fluss und am `gap` nicht teil), der
Rand bleibt 1px, der Umriss belegte keinen Platz ; der obere Abstand `.875rem` aus `css:v2_feinschliff_1219` bleibt unberührt.
Das Banc misst im Chromium Höhe, Breite und Position der Karte und der nächsten Karte mit und ohne Clé : gleich.

**Rückweg** : Clé absent ou ≠ « an » (« aus », « AN », `true`, leer, carte illisible) → `ohneDazu()` rend "" et `NeuMarke` rend
la même marque qu'avant : `V2Stil` et chaque écran rendent exactement le texte d'avant (octet). Rien n'est écrit : après l'arrêt
de la clé, rien ne reste.

**Standardwerte** : aucune valeur à poser (seule la clé compte). Größen nur über die Tokens der App (`var(--fs-*)`, rem) ;
keine Pixelwerte außer 1px ; kein `<select>`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie, les projets, Aufträge
ou Nachträge.

**Bancs** (UTC + Europe/Berlin, sous la wache stricte locale) : `src/modules/v2/ansicht/__tests__/ohne-marke-1219.test.jsx`
(octet AUS : « avant » = l'arbre moins une liste fermée de 3 blocs de Teile.jsx, chacun trouvé une fois, sinon NON PROUVÉ ;
AN ; contre-épreuves) et `src/modules/v2/ansicht/__tests__/ohne-marke-portee-1219-chromium.test.js` (Chromium : plus de
marque, plus de pointillé, espacement mesuré identique).

**Usages de `NeuMarke`** (tous traités par le même point, aucun écran modifié) : EchtAnsicht ×5, Fortschritt, V2Dossier,
V2Krise ×3, V2LageKopf, V2Selbst, V2Vergleich, V2WochenplanBand, V2Ergebniskontrolle, Krise1640 ×2, KriseBelastung,
KriseChronik, V2LageVoll, LibellZeile, V2MeinZwilling, SelbstFaelle, V2StadtSchicht, V2TerrainLeitung, V2TerrainMa,
V2Ueberwachung, V2Zwilling ×4, kriseFinition.

**Hinweis (Fiche-Index / Manifest)** : `fichenIndex.json` und `schalterManifest.json` sind in diesem Lot NICHT regeneriert ; sie
werden später mit den Scripten von C neu erzeugt.
