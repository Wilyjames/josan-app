# `css:v2_lage_desktop_ordre_1221` — Lage (Startseite Leitung / GF) am Desktop : die Seite beginnt mit der Kette der Stunde

**Clé** : `read_from["css:v2_lage_desktop_ordre_1221"] = "an"` — **livrée AUS** (absente). Client seulement : aucune
migration, aucune écriture, aucune lecture. Lecteur pur : `src/modules/v2/ansicht/lage/desktop1221.jsx` (`lageOrdreAn`,
`ORDRE_CSS`, `lageDesktopStilDazu`), posé par `heuteBuero/HeuteBuero.jsx` comme `css:v2_lage_desktop_1221`. Séparée de
celle-ci à la demande de COORD2 (21.12) : la grille ne dépend pas de l'ordre.

**Quelle** : message du Chef dans la session C2-LAGE-DESKTOP (21.12.2026), mot pour mot : « Normalement c est la que dois
commencer la page comme avant..ce qui est en haut doit etre integrer plus bas ou en bas de page », avec une capture annotée
(cercle rouge de « Kette der Stunde · Jede beauftragte Stunde bis in die Bilanz » vers le bas) :
`docs/captures/lage-desktop-1221/chef-annotation-1221.jpg`.

**Profil** : Geschäftsführung, Master, Einsatzleitung (accueil Lage avec la ligne « Josan: … »). Rechte unverändert. Kein
Lohn, kein Betrag.

**Empfehlung: an**

## Was die Clé AN ändert (nur die Reihenfolge, ab `64rem` Fensterbreite ; am Telefon nichts)

| Vorher (prod 7ddc0be2d0) | AN |
|---|---|
| Gruß, Josan-Zeile, Lage V2 (Fünf Fragen, Einsätze, Kennzahlen), Zähler und Nenner, Stammdaten, Leitstand-Kopf « … Std. zu prüfen », Woche ; die Kette der Stunde erst nach ~3 200 px | Gruß, dann die **Kette der Stunde** des Leitstands, Kacheln, Bilanz, Regelkreis, Fakt/Prognose, Ausnahmen … ; Leitstand-Kopf und Woche am Ende des Leitstands ; danach der Rest der Seite ; **unten** (vor « Mehr ») : Josan-Zeile, Lage V2, Zähler und Nenner, Stammdaten |

Nur CSS `order` (gezielt auf `[data-anker="lage.schirm"]`) : das DOM, die Lesereihenfolge und die Tastatur innerhalb
eines Blocks bleiben ; nichts wird entfernt. Einsatzleitung (ohne Leitstand und Lage V2) : nur die Josan-Zeile geht nach
unten.

**Rückweg** : Clé absent ou ≠ « an » → keine Feuille ; HTML der Prod à l'octet (banc ①, ②bis).

**Standardwerte** : aucune. Keine Pixelwerte, keine Auswahlliste.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie ni les projets.

**Bancs** : `src/modules/v2/ansicht/lage/__tests__/lage-desktop-1221.test.jsx` (②bis : feuille seule, deux feuilles, rien
que `order`, au bureau seulement) ; vraie app : `lage-desktop-1221-app.mjs` (`--an` allume les deux clés, `--ohne-ordre`
la grille seule). Captures : `docs/captures/lage-desktop-1221/`.
