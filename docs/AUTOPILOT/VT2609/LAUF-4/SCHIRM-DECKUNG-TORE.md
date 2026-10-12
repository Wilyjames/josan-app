# Porte sans écran construit (K11, 12.10.2026)

Ordre de Wilfrid (12.10) : « il ne faut pas qu'il y ait une fonctionnalité codée sans écran ». Le complément inverse de TORE-AUSSER-REGISTER. Pour chaque porte d'écriture (502 du registre, 13 fonctions nues hors registre), la preuve côté code de l'appelante d'écran réelle, fichier et ligne, en remontant la chaîne d'appel jusqu'à 4 niveaux.

| Classe | Nombre |
|---|---|
| ecran-construit | 498 |
| ecran-declare-sans-appelante | 26 (dont 10 où K4 avait déjà noté « aucun écran », 16 avec un schirm nommé qu'aucune appelante ne confirme ici) |
| tor-ohne-schirm | 0 |
| hors-perimetre | 0 |

Méthode et sa limite : recherche textuelle de l'appel (avec résolution d'alias d'import et de l'accès par clé dynamique `objet[nom](…)`), remontée sur 4 niveaux au plus. Un faux négatif reste possible (un renommage que ces deux résolutions ne couvrent pas) ; chaque ligne porte le chemin exploré pour qu'un humain le rejoue.

## Les tor-ohne-schirm (constat pour la vague d'après-test)


## Les ecran-declare-sans-appelante avec un schirm nommé (16, à revérifier)

- `backup.adminProtokolleLoeschen` (src/lib/backup.js:1240) — déclaré par LIENS-LAUF-4.json (K1), écran « logHolen » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `backup.backupWiederherstellen` (src/lib/backup.js:1531) — déclaré par LIENS-LAUF-4.json (K1), écran « logHolen » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `backup.dashboardsZuruecksetzen` (src/lib/backup.js:990) — déclaré par LIENS-LAUF-4.json (K1), écran « Cockpit » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `baustelleCascade.verwaisteBaustellendatenBereinigen` (src/lib/baustelleCascade.js:1796) — déclaré par LIENS-LAUF-4.json (K1), écran « DispoChatFaeden » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `dokumentAblage.heruntergeladen` (src/lib/dokument/ablage.js:1071) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Dokument-Ansicht › PDF herunterladen (le bouton télécharge sans appeler la porte) » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `dokumentregisterRepository.ablegen` (src/modules/datencenter/registerRepository.js:221) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Datencenter (porte sans bouton : aucun écran ne l'appelle, seul le semis passe par ablegenViele) » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `dokumentregisterRepository.ficheZuruecknehmen` (src/modules/datencenter/registerRepository.js:268) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Datencenter (porte de retour sans bouton : aucun écran ne l'appelle) » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `dokumentregisterZeigerRepository.zeigerWiederOeffnen` (src/modules/datencenter/registerRepository.js:425) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Datencenter (porte de retour sans bouton : aucun écran ne l'appelle) » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `global.globalDemoAktivieren` (src/modules/demo/global.js:62) — déclaré par LIENS-LAUF-4.json (K1), écran « logHolen » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `global.globalDemoDeaktivieren` (src/modules/demo/global.js:213) — déclaré par LIENS-LAUF-4.json (K1), écran « logHolen » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `ln.sakraAnschreiben` (src/modules/ln/hooks.js:769) — déclaré par LIENS-LAUF-4.json (K1), écran « logHolen » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `todoRepository.aufgabeErinnerungenSenden` (src/modules/todo/repository.js:97) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Alle Aufgaben (aucun écran n'appelle la porte : todoRepository.aufgabeErinnerungenSenden n'a pas d'appelant hors tests) » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `todoRepository.aufgabeErinnerungenZuruecknehmen` (src/modules/todo/repository.js:131) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Alle Aufgaben (aucun écran n'appelle la porte : todoRepository.aufgabeErinnerungenZuruecknehmen n'a pas d'appelant hors tests) » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `unterkunft.problemMelden` (src/modules/unterkunft/repository.js:2040) — déclaré par LIENS-LAUF-4.json (K1), écran « logHolen » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `unterkunftVertragRepository.aendern` (src/modules/unterkunft/repository.js:1228) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Unterkunft › Verträge & Zahlungen (aucun bouton n'appelle cette porte) » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `verwaltung.dokumentRegelSetzen` (src/modules/verwaltung/repository.js:3349) — déclaré par LIENS-LAUF-4.json (K1), écran « logHolen » ; aucun appel littéral de la porte trouvé ailleurs dans le code

## Les ecran-declare-sans-appelante déjà notés « aucun écran » par K4 (10, confirmation indépendante)

- `aktenRepository.setzen` (src/modules/projekte/repository.js:116) — aucun écran : aucun appelant dans l'app hors tests (le registre s'ouvre par konsolidieren)
- `befundRepository.aufgabeTrennen` (src/modules/statistik/befunde.js:292) — aucun écran : la porte n'a pas d'appelant dans l'app (Wirtschaft.jsx ne propose pas ce bouton)
- `befundRepository.befundWiedereroeffnen` (src/modules/statistik/befunde.js:234) — aucun écran : la porte n'a pas d'appelant dans l'app (Wirtschaft.jsx ne propose pas ce bouton)
- `befundRepository.befundZuruecknehmen` (src/modules/statistik/befunde.js:168) — aucun écran : la porte n'a pas d'appelant dans l'app (Wirtschaft.jsx ne propose pas ce bouton)
- `dokumentAblage.entwurfAnlegen` (src/lib/dokument/ablage.js:462) — Aucun écran : seuls les semis de démonstration appellent la porte (dokumente.demodata.js:69), l'écran LNW passe par nachfuehren
- `dokumentAblage.speichern` (src/lib/dokument/ablage.js:563) — Aucun écran : l'enregistrement d'un brouillon passe par nachfuehren (Checkliste › Entwurf speichern)
- `dokumentregisterRepository.ablegenViele` (src/modules/datencenter/registerRepository.js:297) — aucun écran : semis automatique (registerSaat, relancé par registerNachfuehrung quand une source est écrite)
- `dokumentregisterZeigerRepository.zeigerSetzenViele` (src/modules/datencenter/registerRepository.js:484) — aucun écran : semis automatique (registerSaat, relancé par registerNachfuehrung quand une source est écrite)
- `kettenRepository.abbrechen` (src/lib/ketten/repository.js:961) — Aucun écran — aucune interface n'appelle kettenRepository.abbrechen (recherche exhaustive dans src/ ; seul src/diagnose/gate-sweep.json, le squelette du balayage, la cite)
- `kettenRepository.schrittWiederholen` (src/lib/ketten/repository.js:879) — Aucun écran — jamais appelée par l'interface ; le bouton « Wiederholen » de Plan › Ersatz vorbereiten rappelle en réalité onSchrittAusfuehren (kettenRepository.schrittAusfuehren SANS wiederholung:true, ErsatzKetteHost.jsx:109-110)
