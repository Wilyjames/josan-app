# Porte sans écran construit (K11, 12.10.2026)

Ordre de Wilfrid (12.10) : « il ne faut pas qu'il y ait une fonctionnalité codée sans écran ». Le complément inverse de TORE-AUSSER-REGISTER. Pour chaque porte d'écriture (502 du registre, 13 fonctions nues hors registre), la preuve côté code de l'appelante d'écran réelle, fichier et ligne, en remontant la chaîne d'appel jusqu'à 4 niveaux.

| Classe | Nombre |
|---|---|
| ecran-construit | 470 |
| ecran-declare-sans-appelante | 43 (dont 15 où K4 avait déjà noté « aucun écran », 28 avec un schirm nommé qu'aucune appelante ne confirme ici) |
| tor-ohne-schirm | 2 |
| hors-perimetre | 0 |

Méthode et sa limite : recherche textuelle de l'appel (avec résolution d'alias d'import et de l'accès par clé dynamique `objet[nom](…)`), remontée sur 4 niveaux au plus. Un faux négatif reste possible (un renommage que ces deux résolutions ne couvrent pas) ; chaque ligne porte le chemin exploré pour qu'un humain le rejoue.

## Les tor-ohne-schirm (constat pour la vague d'après-test)

- `backup.monatOeffnenSicherung` (src/lib/backup.js:1181) — aucune appelante trouvée dans le code ; chemin exploré : src/modules/abschluss/repository.js:333 ← src/modules/lohn/buero.js:686
- `global.demoRaumLeeren` (src/modules/demo/global.js:465) — aucune appelante trouvée dans le code ; chemin exploré : aucun appel trouvé du tout

## Les ecran-declare-sans-appelante avec un schirm nommé (28, à revérifier)

- `dateienRepository.statusSetzen` (src/modules/dateien/repository.js:114) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Datencenter › Dokument prüfen (Bearbeitungsstand & Notiz) » ; chemin exploré, sans composant au bout : src/modules/anschlaege/repository.js:305
- `dokumentAblage.heruntergeladen` (src/lib/dokument/ablage.js:1071) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Dokument-Ansicht › PDF herunterladen (le bouton télécharge sans appeler la porte) » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `dokumentationRepository.archivieren` (src/modules/dokumentation/repository.js:1031) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Dokumentation (cascade interne à erstellen — aucun bouton dédié) » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `dokumentationRepository.monatArchivieren` (src/modules/dokumentation/repository.js:1104) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Dokumentation (cascade interne à abschlussRepository.schliessen — aucun bouton dédié) » ; chemin exploré, sans composant au bout : src/modules/abschluss/repository.js:291 ← src/modules/lohn/buero.js:686
- `dokumentregisterRepository.ablegen` (src/modules/datencenter/registerRepository.js:221) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Datencenter (porte sans bouton : aucun écran ne l'appelle, seul le semis passe par ablegenViele) » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `dokumentregisterRepository.ficheZuruecknehmen` (src/modules/datencenter/registerRepository.js:268) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Datencenter (porte de retour sans bouton : aucun écran ne l'appelle) » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `dokumentregisterZeigerRepository.vorschlagBestaetigen` (src/modules/datencenter/registerRepository.js:452) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Datencenter › Zu klären › Zuordnungen zu bestätigen › ✓ Bestätigen » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `dokumentregisterZeigerRepository.vorschlagVerwerfen` (src/modules/datencenter/registerRepository.js:474) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Datencenter › Zu klären › Zuordnungen zu bestätigen › ✕ Verwerfen » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `dokumentregisterZeigerRepository.zeigerSchliessen` (src/modules/datencenter/registerRepository.js:392) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Datencenter (aucun bouton propre : appelée par vorschlagVerwerfen et par planAusfuehren) » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `dokumentregisterZeigerRepository.zeigerSetzen` (src/modules/datencenter/registerRepository.js:348) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Datencenter › Zu klären › ✦ Vorschläge suchen » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `dokumentregisterZeigerRepository.zeigerWiederOeffnen` (src/modules/datencenter/registerRepository.js:425) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Datencenter (porte de retour sans bouton : aucun écran ne l'appelle) » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `fahrgemeinschaftRepository.fahrerAusgefallen` (src/modules/fahrgemeinschaft/repository.js:447) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Durchführung › Schicht « nicht durchgeführt » (cascade Fahrer fehlt) » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `fahrgemeinschaftRepository.fahrerZurueck` (src/modules/fahrgemeinschaft/repository.js:478) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Durchführung › constat « nicht durchgeführt » retiré (cascade Fahrer zurück) » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `fahrgemeinschaftenRepository.fahrerAusgefallen` (src/modules/fahrgemeinschaft/repository.js:1037) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Durchführung › Schicht « nicht durchgeführt » (cascade Fahrer fehlt) » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `fahrgemeinschaftenRepository.fahrerZurueck` (src/modules/fahrgemeinschaft/repository.js:1074) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Durchführung › constat « nicht durchgeführt » retiré (cascade Fahrer zurück) » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `fuhrparkRepository.mitarbeiterEntfernt` (src/modules/fuhrpark/repository.js:1452) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Stammdaten › « × » — un départ (Austritt), cascade vers le Fuhrpark » ; chemin exploré, sans composant au bout : src/modules/verwaltung/repository.js:1069
- `kraftstoffRepository.annehmen` (src/modules/kraftstoff/repository.js:2480) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Kraftstoff › Leitstand › Anfragen » ; chemin exploré, sans composant au bout : src/lib/demo/unterkunftPruefung.demodata.js:192 ← src/lib/demo/altSchirme.demodata.js:97 ← src/lib/demo/auditMappe.demodata.js:31 ← src/lib/demo/datencenter.demodata.js:40
- `kraftstoffRepository.einreichen` (src/modules/kraftstoff/repository.js:2325) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Anträge › ⛽ Kraftstoff › Neue Anfrage (étape ⑤, « Anfrage senden ») » ; chemin exploré, sans composant au bout : src/lib/befehle.metier.js:129
- `lohnExportRepository.hinterlegen` (src/modules/dateien/lohnexport.js:344) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Lohn-Monat › Export DATEV » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `materialRepository.bewegungBuchen` (src/modules/material/repository.js:2266) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Material-QR › Artikel › Ausgeben (Ausgabe par QR) » ; chemin exploré, sans composant au bout : src/lib/befehle.metier.js:151
- `materialRepository.mitarbeiterEntfernt` (src/modules/material/repository.js:2323) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Cascade de l'Austritt (Mitarbeiter entfernen) › branche Material » ; chemin exploré, sans composant au bout : src/modules/verwaltung/repository.js:1122
- `notationRepository.puenktlichkeitBuchen` (src/modules/notation/repository.js:993) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Mitarbeiter › Anträge › 📍 Check-in « Ich bin vor Ort » (cascade vers la note) » ; chemin exploré, sans composant au bout : src/modules/antraege/repository.js:1475
- `todoRepository.aufgabeErinnerungenSenden` (src/modules/todo/repository.js:97) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Alle Aufgaben (aucun écran n'appelle la porte : todoRepository.aufgabeErinnerungenSenden n'a pas d'appelant hors tests) » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `todoRepository.aufgabeErinnerungenZuruecknehmen` (src/modules/todo/repository.js:131) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Alle Aufgaben (aucun écran n'appelle la porte : todoRepository.aufgabeErinnerungenZuruecknehmen n'a pas d'appelant hors tests) » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `unterkunftRepository.mitarbeiterEntfernt` (src/modules/unterkunft/repository.js:684) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Stammdaten › × (un départ), cascade sans écran propre » ; chemin exploré, sans composant au bout : src/modules/verwaltung/repository.js:1114
- `unterkunftVertragRepository.aendern` (src/modules/unterkunft/repository.js:1228) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Unterkunft › Verträge & Zahlungen (aucun bouton n'appelle cette porte) » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `unterkunftZahlungRepository.planen` (src/modules/unterkunft/repository.js:1342) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Unterkunft › Verträge & Zahlungen › Zahlungsplan erzeugen (porte interne de planErzeugen) » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `verwaltungRepository.funktionenSetzen` (src/modules/verwaltung/repository.js:3123) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Dokumente & Scheine › Unterlagenkasten › Funktionen bearbeiten » ; chemin exploré, sans composant au bout : src/modules/verwaltung/funktionenRepository.js:135

## Les ecran-declare-sans-appelante déjà notés « aucun écran » par K4 (15, confirmation indépendante)

- `aktenRepository.setzen` (src/modules/projekte/repository.js:116) — aucun écran : aucun appelant dans l'app hors tests (le registre s'ouvre par konsolidieren)
- `befundRepository.aufgabeTrennen` (src/modules/statistik/befunde.js:292) — aucun écran : la porte n'a pas d'appelant dans l'app (Wirtschaft.jsx ne propose pas ce bouton)
- `befundRepository.befundWiedereroeffnen` (src/modules/statistik/befunde.js:234) — aucun écran : la porte n'a pas d'appelant dans l'app (Wirtschaft.jsx ne propose pas ce bouton)
- `befundRepository.befundZuruecknehmen` (src/modules/statistik/befunde.js:168) — aucun écran : la porte n'a pas d'appelant dans l'app (Wirtschaft.jsx ne propose pas ce bouton)
- `dokumentAblage.entwurfAnlegen` (src/lib/dokument/ablage.js:462) — Aucun écran : seuls les semis de démonstration appellent la porte (dokumente.demodata.js:69), l'écran LNW passe par nachfuehren
- `dokumentAblage.speichern` (src/lib/dokument/ablage.js:563) — Aucun écran : l'enregistrement d'un brouillon passe par nachfuehren (Checkliste › Entwurf speichern)
- `dokumentregisterRepository.ablegenViele` (src/modules/datencenter/registerRepository.js:297) — aucun écran : semis automatique (registerSaat, relancé par registerNachfuehrung quand une source est écrite)
- `dokumentregisterZeigerRepository.zeigerSetzenViele` (src/modules/datencenter/registerRepository.js:484) — aucun écran : semis automatique (registerSaat, relancé par registerNachfuehrung quand une source est écrite)
- `fahrgemeinschaftRepository.mitarbeiterEntfernt` (src/modules/fahrgemeinschaft/repository.js:386) — aucun écran propre : cascade de Stammdaten › Mitarbeiter entfernen (Verwaltung)
- `fahrgemeinschaftenRepository.mitarbeiterEntfernt` (src/modules/fahrgemeinschaft/repository.js:961) — aucun écran propre : cascade de Stammdaten › Mitarbeiter entfernen (Verwaltung)
- `fgVorschlagRepository.entfernen` (src/modules/fahrgemeinschaft/repository.js:688) — aucun écran propre : atteinte par Fahrgemeinschaft › Vorschläge › Bestätigen et Ablehnen
- `kettenRepository.abbrechen` (src/lib/ketten/repository.js:961) — Aucun écran — aucune interface n'appelle kettenRepository.abbrechen (recherche exhaustive dans src/ ; seul src/diagnose/gate-sweep.json, le squelette du balayage, la cite)
- `kettenRepository.schrittWiederholen` (src/lib/ketten/repository.js:879) — Aucun écran — jamais appelée par l'interface ; le bouton « Wiederholen » de Plan › Ersatz vorbereiten rappelle en réalité onSchrittAusfuehren (kettenRepository.schrittAusfuehren SANS wiederholung:true, ErsatzKetteHost.jsx:109-110)
- `notationRepository.bewertungZuruecknehmen` (src/modules/notation/repository.js:990) — aucun écran : cascade de Durchführung › « Feststellung zurücknehmen » (durchfuehrungRepository.setzen, l.470)
- `notationRepository.puenktlichkeitStornieren` (src/modules/notation/repository.js:997) — aucun écran propre : cascade de Anträge › Check-ins › ↩ Check-in korrigieren (checkinKorrigieren, antraege/repository.js:1558)
