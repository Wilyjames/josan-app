# `css:v2_lage_ordre_mobil_1221` — Lage (Startseite Leitung / GF) am Telefon : die Seite beginnt mit der Kette der Stunde

**Clé** : `read_from["css:v2_lage_ordre_mobil_1221"] = "an"` — **livrée AUS** (absente). Client seulement : aucune
migration, aucune écriture, aucune lecture. Lecteur pur : `src/modules/v2/ansicht/lage/desktop1221.jsx` (`lageOrdreMobilAn`,
`ORDRE_MOBIL_CSS`, `lageDesktopStilDazu`), posé par `heuteBuero/HeuteBuero.jsx` comme `css:v2_lage_desktop_ordre_1221`.

**Quelle** : Chef, 21.12.2026 (HOTFIX C2-NEU-UNTEN), mot pour mot : « Sur le téléphone, pourquoi la Lage ne commence pas par
Kette der Stunde ? ». Ordre : capture annotée `docs/captures/lage-desktop-1221/chef-annotation-1221.jpg`.

**Profil** : Geschäftsführung, Master, Einsatzleitung (accueil Lage). Rechte unverändert. Kein Lohn, kein Betrag.

**Empfehlung: an**

## Was die Clé AN ändert (die Reihenfolge, bei JEDER Fensterbreite, 390 inbegriffen)

| Vorher (prod h75, Telefon) | AN |
|---|---|
| Gruß, Leitstand-Kopf « … Std. zu prüfen », Woche nachspielen, dann erst die Kette der Stunde ; Josan-Zeile, Lage V2, Zähler und Nenner, Stammdaten | Gruß, dann die **Kette der Stunde** des Leitstands, Kacheln, Bilanz, Regelkreis … ; Leitstand-Kopf und Woche am Ende des Leitstands ; der Rest der Seite ; **unten** (vor « Mehr ») : Josan-Zeile, Lage V2, Zähler und Nenner, Stammdaten |

Dieselben Regeln wie `css:v2_lage_desktop_ordre_1221` (nur CSS `order`, gezielt auf `[data-anker="lage.schirm"]`), ohne
Breitenbedingung. Unter `64rem` werden die Seite und der Premium-Block des Leitstands ausdrücklich als Flex-Spalte gesetzt
(gemessen : beide sind es schon ; `order` wirkt nur in Flex/Grid). Kein `overflow` : kein zweites Scrollen. DOM,
Lesereihenfolge und Tastatur bleiben ; nichts wird entfernt.

**Rückweg** : Clé absent ou ≠ « an » → keine Feuille ; HTML der Prod à l'octet.

**Standardwerte** : aucune. Keine Pixelwerte, keine Auswahlliste.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie ni les projets.

**Bancs** : `src/modules/v2/ansicht/lage/__tests__/lage-ordre-mobil-1221.test.jsx` ; vraie app :
`scripts/c2-neu-unten/bank.mjs` (390 et 1280, UTC et Berlin). Relevé : `docs/plan-1217/compte2/NEU-UNTEN-1221.md`.
