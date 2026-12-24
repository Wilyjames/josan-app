# `css:neu_unten_1221` — Was Schlüssel hinzufügen, steht unten auf der Seite (alle Seiten)

**Clé** : `read_from["css:neu_unten_1221"] = "an"` — **livrée AUS** (absente). Client seulement : aucune migration, aucune
écriture, aucune lecture. Lecteur pur : `src/lib/neuUnten1221.jsx` (`neuUntenAn`, `neuUntenCss`, `neuUntenStil`), posé
par le fil d'Ariane (`src/modules/navigation/NavFaden.jsx`, présent sur chaque page ; deux lignes existantes complétées,
aucune ligne ajoutée ; `App.jsx` et les fichiers épinglés non touchés) et, pour les pages V2 sans fil d'Ariane
(Mein Zwilling), ajoutée à la feuille V2 par `seitenDazu()` (`src/modules/v2/ansicht/seiten1221.js`, une ligne complétée).

**Quelle** : Chef, 21.12.2026 (HOTFIX C2-NEU-UNTEN), mot pour mot : « tout ce que les clés, toutes les informations qui
sont données par toutes les clés qui sont allumées doivent être en bas de page, pour que ça n'encombre pas ce qui était
déjà là. »

**Profil** : alle Profile der Dispo-/Admin-Seiten (Lage, Mein Zwilling, Wochenplan, Bestätigung, Durchführung, Fuhrpark,
Material, Unterkunft, Kraftstoff, Anträge, Personal/Dokumente, QM, Verwaltung & System/Stammdaten …). Rechte
unverändert. Kein Lohn, kein Betrag.

**Empfehlung: an**

## Was die Clé AN ändert (nur die Reihenfolge, jede Fensterbreite)

Der **ursprüngliche Inhalt** jeder Seite (die Seite, wie sie ohne jeden Schlüssel ist) bleibt oben, in seiner
Reihenfolge. Alles, was ein Schlüssel **hinzufügt**, steht danach :

- direkt unter `.content` : V2-Abschnitte (`.v2e`, `v2.*`, « neu · V2 », Quellen, Libell, Heute zuerst), das
  Zwilling-Modulband (`zwilling.modul-band`), Zwilling-Bänder und -Karten (`zwilling.*`), T45-Karten,
  `stammdaten.planung_nach_vertrag` ; die Bande « Josan denkt mit » (`josan-band-ende`) ganz am Ende ;
- in einem Bildschirm, in den ein Schlüssel oben einen Block schiebt : Wochenplan (`plan.nicht-gesendet`,
  `zwilling.woche`, `zwilling.impakt`, `autopilot.planung`), Bestätigung (`.ub`), Durchführung / Unterkunft (`.kf-lt`),
  Material, Stammdaten (`.stamm-schirm`), Mein Zwilling (`planspiel-1215.tor` : V2-Blöcke und « Auch in deiner Liste »
  nach dem Modul « Mein digitaler Zwilling ») ;
- Lage : Gruß und Leitstand (Kette der Stunde, Anweisung des Chefs) oben, dann der ursprüngliche Inhalt (Heute im
  Einsatz, Deine Aufgaben), dann die Schlüssel-Blöcke, dann Josan / Lage V2 / Zähler und Nenner / Stammdaten, « Mehr »
  zuletzt.

Ein Block, der einen ursprünglichen Bildschirm **ersetzt** (nicht nur ergänzt), bleibt an seinem Platz (Liste :
`docs/plan-1217/compte2/NEU-UNTEN-1221.md`).

Nur CSS `order` ; `.content` und die genannten Bildschirm-Behälter, die `block` waren, werden Flex-Spalten (sonst wirkt
`order` nicht). Kein `overflow` : kein zweites Scrollen. DOM, Lesereihenfolge und Tastatur bleiben ; nichts wird
entfernt oder versteckt.

**Ausnahme (Chef, 24.12.: « tu me les remets »)** : Eine Karte mit einem Arbeitsknopf bleibt an ihrem Platz oben. Heute: Fuhrpark,
„Vorschlag übernehmen“ (`ARBEIT_OBEN` in `src/lib/neuUnten1221.jsx`). Ohne den Knopf ist sie nur Information und steht unten.

**Rückweg** : Clé absent ou ≠ « an » → keine Feuille ; HTML der Prod à l'octet.

**Standardwerte** : aucune. Keine Pixelwerte, keine Auswahlliste.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie ni les projets.

**Bancs** : `src/lib/__tests__/neu-unten-1221.test.jsx` ; vraie app : `scripts/c2-neu-unten/bank.mjs` (390 et 1280, UTC
et Berlin, toutes les clés de prod AN contre aucune). Relevé : `docs/plan-1217/compte2/NEU-UNTEN-1221.md`.
