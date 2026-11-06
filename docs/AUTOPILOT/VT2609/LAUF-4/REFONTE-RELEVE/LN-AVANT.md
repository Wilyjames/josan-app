# Relevé AVANT refonte — domaine LN (Leistungsnachweise)

Révision **40211a70b** (prod), lue par `git show`/`git grep` uniquement. Généré le 2026-11-05. Données complètes : `LN-AVANT.json` (même dossier).

## Comptes

| Mesure | Valeur |
|---|---|
| Éléments ancrés (occurrences `data-anker` / `anker=` / `ankerName=`) | 390 (381 + 9 de l'écran document MA, ajoutés après critique) |
| Noms d'ancre distincts (variantes de ternaire et sites d'appel déployés) | 385 |
| Ancres dynamiques (gabarit) | 21 |
| Avec garde de rendu repérée dans le JSX | 168 |
| Fichiers | 27 |
| Recettes d'écran du domaine | 41 (109 pas ancrés), ancres toutes présentes à 40211a70b — **27 présentes à 40211a70b, 14 postérieures** (arrivées par 1ecbc2a8b, non ancêtre ; lues au HEAD 7e186b12f, marquées `postRevision`) |
| Lectures Drehbuch visant le domaine | 678 (sur 13622 lectures, 86 fichiers), 109 noms distincts |
| dont noms du vocabulaire lecteur (résolus via ANKER-LECTEUR-*-TABLE) | 25 noms, 206 lectures |
| **Ancres manquantes (fehlend)** | **0** |

Périmètre : src/modules/ln/** (hors tests) ; src/modules/dateien/components/DokumentAnsicht.jsx ; src/components/DokumentLeser.jsx ; + toute ancre ailleurs (src/legacy/App.jsx, UnterwegsLeiste, BaustellenPostfach, SakraLnBereich...) dont le nom suit ^(ln$|ln[-.]|lnd-|lnw|lnb-|lnp-|dokument\.|akte\.ln|ma-ln-|bau-postfach-ln|kasten\.leistungsnachweise). `src/lib/dokument/**` : aucun composant JSX, aucune data-anker (modules .js seulement). Ajouté après critique : `src/components/MaDokument.jsx` (écran document LN côté MA, importe DokumentAnsicht) et sa porte `ma-dokument-tor` (App.jsx:19999). Hors périmètre : `sakra-mappe-dokument-oeffnen` (SakraMappe.jsx:430, bouton d'entrée de la Sakra-Mappe, domaine MA/Sakra — présent, cité comme premier pas des recettes ma/heute).

## Ancres dynamiques

| Gabarit | Fichier:ligne | Note |
|---|---|---|
| `erloes-schicht-${s.key}` | ErloesSchirm.jsx:102 |  |
| `ln.bereich-${b.id}` | LnBereiche.jsx:21 |  |
| `lnd-filter-${s}` | LnDossier.jsx:252 |  |
| `lnd-check-${c.code}` | LnDossier.jsx:396 |  |
| `lnd-zoom-${z.id}` | LnDossier.jsx:475 |  |
| `${anker || undefined}` | LnManagementView.jsx:92 | valeurs de la prop anker aux sites d'appel : ln.zurueckgemeldet, ln.lnw-vorbereitung, ln.postfach |
| `(drole || "lnb") === "teamleiter" ? "teamleiter-sakra-kanal" : "lnb-sakra-kanal"` | LnManagementView.jsx:1408 | variantes : teamleiter-sakra-kanal, lnb-sakra-kanal |
| `${anker}.ungelesen` | LnNachweisListe.jsx:78 | valeurs de la prop anker aux sites d'appel : ln.zurueckgemeldet, kasten.leistungsnachweise.liste |
| `${anker}.leer` | LnNachweisListe.jsx:81 | valeurs de la prop anker aux sites d'appel : ln.zurueckgemeldet, kasten.leistungsnachweise.liste |
| `${anker}` | LnNachweisListe.jsx:84 | valeurs de la prop anker aux sites d'appel : ln.zurueckgemeldet, kasten.leistungsnachweise.liste |
| `${anker}.zeile` | LnNachweisListe.jsx:89 | valeurs de la prop anker aux sites d'appel : ln.zurueckgemeldet, kasten.leistungsnachweise.liste |
| `${anker}.unterschriften` | LnNachweisListe.jsx:103 | valeurs de la prop anker aux sites d'appel : ln.zurueckgemeldet, kasten.leistungsnachweise.liste |
| `${anker}.ansehen` | LnNachweisListe.jsx:109 | valeurs de la prop anker aux sites d'appel : ln.zurueckgemeldet, kasten.leistungsnachweise.liste |
| `${anker}.herunterladen` | LnNachweisListe.jsx:111 | valeurs de la prop anker aux sites d'appel : ln.zurueckgemeldet, kasten.leistungsnachweise.liste |
| `${anker}.ohne-datei` | LnNachweisListe.jsx:114 | valeurs de la prop anker aux sites d'appel : ln.zurueckgemeldet, kasten.leistungsnachweise.liste |
| `${anker}.oeffnen` | LnNachweisListe.jsx:116 | valeurs de la prop anker aux sites d'appel : ln.zurueckgemeldet, kasten.leistungsnachweise.liste |
| `ln-postfach.achse-${a}` | LnPostfach.jsx:990 |  |
| `ln.zentrale.kpi-${id}` | LnZentrale.jsx:73 | prop anker= (le composant pose data-anker) |
| `ln.zentrale.menue-${m.id}` | LnZentrale.jsx:82 |  |
| `ln.zentrale.teil-${t.id}` | LnZentrale.jsx:92 |  |
| `${anker}` | MaDokument.jsx:72 | valeurs de la prop anker de Leer aux sites d'appel (l.273/278/283) : ma-dokument-ungelesen, ma-dokument-weg, ma-dokument-ohne-vorlage |

## Ancres par écran

### LN-Postfach — `src/modules/ln/components/LnPostfach.jsx` (90)

| Ancre | Ligne | Élément | Garde | data-* |
|---|---|---|---|---|
| `ln-postfach.zahlen` | 532 | <div> Leistungsnachweise |  |  |
| `ln-postfach.zeile` | 555 | <div> |  |  |
| `ln-postfach.waehlen` | 557 | <button> Ohne Baustelle |  |  |
| `ln-postfach.herkunft` | 577 | <span> Herkunft | d) ? |  |
| `ln-postfach.lage` | 581 | <div> |  |  |
| `ln-postfach.unterschriften` | 589 | <ul> unterschrieben | d.nachweise.unterschriften) && d.nachweise.unterschriften.length > 0 & |  |
| `ln-postfach.unterschrift` | 591 | <li> unterschrieben |  | data-zone |
| `ln-postfach.ausser-kategorie` | 601 | <p> Eine vom System erzeugte Fassung gehört nicht zu den Leistun | d.ausgabeAusserKategorie && |  |
| `ln-postfach.aufgabe` | 614 | <div> wchip | a && |  |
| `ln-postfach.prio` | 622 | <button> ⇅ [rechte.prioritaet.darf ? tt("Die Priorität mit Gru] |  | data-id |
| `ln-postfach.prio-form` | 629 | <div> Priorität | prioFuer === a.id && |  |
| `ln-postfach.prio-stufe` | 633 | <JosanWahl> |  |  |
| `ln-postfach.prio-grund` | 640 | <input> |  |  |
| `ln-postfach.prio-speichern` | 645 | <button> Priorität setzen [clean(prioGrund) ? tt("Die Priorität mit Gr |  |  |
| `ln-postfach.oeffnen` | 655 | <button> 📄 [d.dokumentId ? tt("Den Leistungsnachweis öffnen") ] |  |  |
| `ln-postfach.zuordnen` | 663 | <button> 🗂 [rechte.zuordnen.darf ? tt("Baustelle und Leistungs] |  |  |
| `ln-postfach.freigeben` | 669 | <button> Bereit zur Unterschrift |  |  |
| `ln-postfach.annehmen` | 679 | <button> ✔ [!rechte.annehmen.darf ? rechtGrund("annehmen") : !] |  |  |
| `ln-postfach.korrektur` | 692 | <button> ✎ [!rechte.korrektur.darf ? rechtGrund("korrektur") :] |  |  |
| `ln-postfach.annahme-zurueck` | 703 | <button> ↺ [rechte.korrektur.darf ? tt(ANNAHME_ZURUECK_TEXT) :] | d.dokumentId && d.kontrolle.stand === KONTROLLE_ANGENOMMEN && |  |
| `ln-postfach.archivieren` | 704 | <button> 🗄 [!rechte.archivieren.darf ? rechtGrund("archivieren] |  |  |
| `ln-postfach.zuordnen-form` | 716 | <div> Der geöffnete Kontext füllt den Vorschlag aus; er beweist ni | offen && |  |
| `ln-postfach.zu-baustelle` | 729 | <JosanWahl> Plan nicht gelesen — keine Baustelle zur Auswahl |  |  |
| `ln-postfach.zu-von` | 742 | <DatumFeld> |  |  |
| `ln-postfach.zu-bis` | 747 | <DatumFeld> |  |  |
| `ln-postfach.zu-modell` | 752 | <JosanWahl> Vorlage unbekannt |  |  |
| `ln-postfach.zu-grund` | 760 | <input> |  |  |
| `ln-postfach.zu-speichern` | 765 | <button> Zuordnung bestätigen [(!clean(zuBaustelle) && !(clean(zuVon)  |  |  |
| `ln-postfach.zu-abbrechen` | 773 | <button> Abbrechen |  |  |
| `ln-postfach.vorschlaege` | 799 | <div> Vorschläge |  |  |
| `ln-postfach.vorschlag-uebernehmen` | 811 | <button> Übernehmen [tt("Den Vorschlag in das Formular übernehmen — di | x.art === "baustelle" && |  |
| `ln-postfach.referenz` | 827 | <div> |  |  |
| `ln-postfach.referenz-waehlen` | 829 | <button> Ohne Baustelle [tt("Der Nachweis liegt in der Gruppe seines B |  |  |
| `ln-postfach` | 846 | <section> [tt("Leistungsnachweis-Postfach")] |  |  |
| `ln-postfach.sichten` | 848 | <div> Zu tun |  |  |
| `ln-postfach.sicht-zutun` | 850 | <button> Zu tun |  |  |
| `ln-postfach.sicht-zeitraum` | 853 | <button> Nach Zeitraum |  |  |
| `ln-postfach.sicht-deckung` | 856 | <button> Deckung |  |  |
| `ln-postfach.quellen` | 863 | <p> Diese Lesung ist unvollständig | !lesung.gemessen // kaesten === null) && |  |
| `ln-postfach.filter` | 872 | <div> Suchen | sicht !== SICHT_EINGANG && |  |
| `ln-postfach.suche` | 873 | <input> [tt("Suchen")] |  |  |
| `ln-postfach.filter-modell` | 877 | <JosanWahl> Alle Vorlagen [tt("Vorlage")] |  |  |
| `ln-postfach.filter-traeger` | 883 | <JosanWahl> Digital und Papier [tt("Träger")] |  |  |
| `ln-postfach.filter-kontrolle` | 888 | <JosanWahl> Jede Prüfung [tt("Prüfung durch den Manager")] |  |  |
| `ln-postfach.filter-nicht-zugeordnet` | 894 | <label> Nur nicht zugeordnete |  |  |
| `ln-postfach.filter-von` | 900 | <DatumFeld> [tt("Zeitraum von")] |  |  |
| `ln-postfach.filter-bis` | 902 | <DatumFeld> [tt("Zeitraum bis")] |  |  |
| `ln-postfach.refus` | 905 | <div> | fehler && |  |
| `ln-postfach.neu` | 908 | <div> Einen gescannten Leistungsnachweis als PDF-Datei erfassen, d |  |  |
| `ln-postfach.papier-anlegen` | 909 | <button> ＋ [darfOrdnen ? tt("Einen gescannten Leistungsnachwei] |  |  |
| `ln-postfach.papier-form` | 919 | <div> Weder Nummer noch Zeitraum noch Unterschrift werden erfunden | neuOffen && darfOrdnen && |  |
| `ln-postfach.papier-herkunft` | 926 | <input> |  |  |
| `ln-postfach.papier-datei` | 932 | <input> |  |  |
| `ln-postfach.zutun` | 948 | <div> Eine Quelle dieses Postfachs hat nicht geantwortet — es wird | sicht === SICHT_ZUTUN && |  |
| `ln-postfach.aufgabe-erwartung` | 961 | <div> wchip |  |  |
| `ln-postfach.uebergang` | 972 | <div> Klassischer Ablauf — Übernahme | uebergang && uebergang.abgleich.eintraege > 0 && |  |
| `ln-postfach.achsen` | 987 | <div> ln-postfach.achse- |  |  |
| `ln-postfach.achse-${a}` | 990 | <button> |  |  |
| `ln-postfach.zeitraum` | 993 | <div> Kein Leistungsnachweis in diesem Bereich. |  |  |
| `ln-postfach.gruppe` | 1005 | <div> Leistungsnachweise |  |  |
| `ln-postfach.fortsetzungen` | 1017 | <span> Verweise aus einer früheren Periode — nicht mitgezählt | g.fortsetzungen > 0 && |  |
| `ln-postfach.ohne-zeitraum` | 1024 | <div> Ohne Zeitraum und ohne Empfangsdatum | tri.ohneZeitraum.length > 0 && |  |
| `ln-postfach.deckung` | 1036 | <div> Diese Lesung vergleicht bestätigte Leistungen mit den Leistu | sicht === SICHT_DECKUNG && |  |
| `ln-postfach.deckung-bestaetigt` | 1046 | <span> bestätigte Leistungen |  |  |
| `ln-postfach.deckung-unbestaetigt` | 1047 | <span> unbestätigt — nicht gezählt |  |  |
| `ln-postfach.deckung-quote` | 1048 | <span> Deckungsgrad |  |  |
| `ln-postfach.ueberschneidung` | 1056 | <div> Zwei Leistungsnachweise beanspruchen dieselbe Leistung | deck.ueberschneidungen.length > 0 && |  |
| `ln-postfach.erw-grund` | 1064 | <input> |  |  |
| `ln-postfach.erwartung` | 1075 | <div> Ohne Baustelle |  | data-id |
| `ln-postfach.erw-bestaetigen` | 1094 | <button> Erwartung bestätigen [sperre("erwartung") // tt("Die Leistung | !e.bestaetigt && |  |
| `ln-postfach.erw-zuruecknehmen` | 1099 | <button> Bestätigung zurücknehmen [sperre("erwartung") // tt("Die Best | manager && |  |
| `ln-postfach.ausnahme-setzen` | 1104 | <button> Ausnahme nennen [sperre("erwartung") // tt("Eine Ausnahme mit | e.bestaetigt && !e.ausnahme && e.stand !== ERWARTUNG_STAND.GEDECKT && | data-id |
| `ln-postfach.ausnahme-zuruecknehmen` | 1109 | <button> Ausnahme zurücknehmen [sperre("erwartung") // tt("Die Ausnahm | e.ausnahme && | data-id |
| `ln-postfach.entfallen` | 1119 | <div> entf- | rechnung.erw && rechnung.erw.entfallen.length > 0 && |  |
| `ln-postfach.nachpruefung` | 1131 | <div> Nach dem Abschluss erneut zu prüfen | nachpruefung && nachpruefung.noetig && |  |
| `ln-postfach.kw-oeffnen` | 1136 | <button> 🔓 [!rechte.abschluss.darf ? rechtGrund("abschluss") :] | kwStand && |  |
| `ln-postfach.kw-schliessen` | 1144 | <button> 🔒 |  |  |
| `ln-postfach.vorschau` | 1172 | <aside> Ohne Baustelle [tt("Vorschau")] | offenesDossier && |  |
| `ln-postfach.vorschau-schliessen` | 1176 | <button> Schließen |  |  |
| `ln-postfach.vorschau-laden` | 1185 | <button> ⬇ |  |  |
| `ln-postfach.pruefen-hinweise` | 1198 | <div> Zu prüfen | return p.gemessen && p.hinweise.length > 0 && |  |
| `ln-postfach.anfrage` | 1210 | <div> Anfrage vorbereiten | offenesDossier) && |  |
| `ln-postfach.anfrage-text` | 1212 | <textarea> |  |  |
| `ln-postfach.anfrage-kopieren` | 1216 | <button> ⧉ [tt("Den Text kopieren — gesendet wird er vom Zustä] |  |  |
| `ln-postfach.anfrage-senden` | 1220 | <button> 🔔 [!rechte.korrektur.darf ? rechtGrund("korrektur") :] |  |  |
| `ln-postfach.filter-ma` | 1281 | <label> Von Mitarbeitern eingegangen |  |  |
| `ln-postfach.filter-ma-status` | 1287 | <JosanWahl> Jeder Status [tt("Status")] |  |  |
| `ln-postfach.filter-ma-person` | 1292 | <JosanWahl> Alle Mitarbeiter [tt("Mitarbeiter")] |  |  |
| `ln-postfach.filter-ma-baustelle` | 1297 | <JosanWahl> Alle Baustellen [tt("Baustelle")] |  |  |
| `ln-postfach.filter-ma-hinweis` | 1301 | <p> Die Baustelle ist durch dieses Postfach schon gewählt. |  |  |

### Dokument-Ansicht — `src/modules/dateien/components/DokumentAnsicht.jsx` (64)

| Ancre | Ligne | Élément | Garde | data-* |
|---|---|---|---|---|
| `dokument.schirm` | 993 | <div> wchip |  | data-testid |
| `dokument.kopf` | 994 | <div> wchip |  |  |
| `dokument.schliessen` | 1029 | <button> × [tt("Schließen")] | onSchliessen && |  |
| `dokument.refus` | 1034 | <div> | refusText && | data-testid |
| `dokument.system-erzeugt` | 1041 | <p> ⚙️ | d) && | data-testid |
| `dokument.unterschrift-leiste` | 1056 | <div> Das Dokument in voller Größe lesen und danach unt | typeof onUnterschreiben === "function" // kundenDirekt) && |  |
| `dokument.pdf-ansicht.unterschreiben` | 1060 | <button> ✍ [signSperre // tt("Das Dokument in voller Größe les] | typeof onUnterschreiben === "function" && |  |
| `dokument.pdf-ansicht.bauueberwacher` | 1064 | <button> ✍ [bauueGrund // tt("Das Gerät dem Bauüberwacher gebe] | kundenDirekt && | data-stand |
| `dokument.pdf-ansicht.unterschreiben-grund` | 1068 | <p> | meinRefus && |  |
| `dokument.pdf-ansicht.bauueberwacher-grund` | 1070 | <p> | bauueRefus // bauueGrund) && |  |
| `dokument.aktionen` | 1075 | <div> |  |  |
| `dokument.bearbeiten` | 1083 | <button> ✎ [korrekturNein ? tt(korrekturNein.text) : bearbeite] | korrekturOffen && | data-testid |
| `dokument.freigeben` | 1095 | <button> [freigabeGrund ? tt(freigabeGrund) : tt("Geprüft we] | freigabeOffen && !freigabe && | data-testid |
| `dokument.korrektur-anfordern` | 1109 | <button> ⚑ [tt("Der Leistungsnachweis-Manager entscheidet über] | onKorrekturAnfordern && istLnw && | data-testid |
| `dokument.pdf-ansehen` | 1116 | <button> 👁 [tt("Das PDF so ansehen, wie es heruntergeladen ode] | onAnsehen && | data-testid |
| `dokument.pdf` | 1121 | <button> 📥 | onHerunterladen ? | data-testid |
| `dokument.pdf` | 1123 | <button> 📄 | : onExport && | data-testid |
| `dokument.drucken` | 1126 | <button> 🖨 | onDrucken && | data-testid |
| `dokument.archivieren` | 1130 | <button> 📦 [tt("Die Fassung verlässt die Mappe und die laufend] | onArchivieren && darfArchivieren && d.zustand !== "archiviert" && | data-testid |
| `dokument.whatsapp` | 1134 | <button> 💬 [sperre ? sperreText : tt("Über die Teilen-Funktion] | onTeilen && | data-testid |
| `dokument.app-senden` | 1140 | <button> 📨 [sperre ? sperreText : !gewaehlt.length ? tt("Keine] | onAppSenden && darfSenden && | data-testid |
| `dokument.zurueck-an-manager` | 1147 | <button> ↩ [rueckwegGrund ? tt(rueckwegGrund) : tt("Das unters] | rueckwegOffen && | data-testid |
| `dokument.versenden` | 1152 | <button> ✉ [sperre ? sperreText : tt("Für ein Dokument, das au] | darfSchreiben && !eingefroren && d.zustand !== Z_GESENDET && | data-testid |
| `dokument.unterschrieben` | 1157 | <button> ✓ | darfSchreiben && hatRueckgabe && d.zustand !== Z_UNTERSCHRIEBEN && | data-testid |
| `dokument.abgelehnt` | 1161 | <button> ✕ | darfSchreiben && d.zustand === Z_GESENDET && | data-testid |
| `dokument.neue-version` | 1165 | <button> ＋ | darfSchreiben && eingefroren && | data-testid |
| `dokument.dimensionen` | 1189 | <section> Lage dieses Dokuments | dimensionen && | data-testid |
| `dokument.synthese` | 1210 | <section> Zusammenfassung beim Öffnen | istLnw && | data-testid |
| `dokument.umlauf` | 1267 | <section> Umlauf dieser Fassung | umlauf && | data-testid |
| `dokument.korrekturanfragen` | 1296 | <section> Angeforderte Korrekturen | anfragen !== null && !!anfragen.length && | data-testid |
| `dokument.pdf-ansicht` | 1330 | <section> [tt("PDF-Ansicht")] | ansicht && |  |
| `dokument.pdf-ansicht.herunterladen` | 1335 | <button> 📥 | typeof ansicht.herunterladen === "function" && |  |
| `dokument.pdf-ansicht.lesen` | 1341 | <button> In voller Größe lesen [tt("Das Dokument in voller Größe lesen | ansicht.seiten) && ansicht.seiten.length > 0 && |  |
| `dokument.pdf-ansicht.schliessen` | 1348 | <button> Ansicht schließen |  |  |
| `dokument.pdf-ansicht.gekuerzt` | 1350 | <div> Im Formular gekürzt | ansicht.gekuerzt) && ansicht.gekuerzt.length > 0 && |  |
| `dokument.empfaenger` | 1368 | <section> Senden an | onAppSenden // onTeilen) && |  |
| `dokument.empfaenger-waehlen` | 1382 | <input> |  |  |
| `dokument.sammelverantwortlicher` | 1410 | <div> Zuständig für das Einsammeln der Unterschriften | onAppSenden && darfSenden && | data-testid |
| `dokument.sammelverantwortlicher-waehlen` | 1422 | <JosanWahl> Noch nicht gewählt [tt("Zuständige Person")] |  |  |
| `dokument.offen` | 1441 | <section> Noch zu ergänzen |  |  |
| `dokument.vorschau` | 1460 | <section> Vorschau |  |  |
| `dokument.unterschriften` | 1585 | <section> Unterschriften | stand.gesamt > 0 && |  |
| `dokument.unterschrift-zone` | 1592 | <li> |  | data-zone |
| `dokument.kundenmodus-oeffnen` | 1608 | <button> ✍ [tt("Das Gerät an den Bauüberwacher geben: er sieht] | kannModus && |  |
| `dokument.unterschrift-lesen` | 1615 | <button> Ganz lesen und unterschreiben [tt("Das Dokument in voller Grö | kann && !hier && seitenDa && |  |
| `dokument.unterschrift-oeffnen` | 1620 | <button> ✍ | kann && !hier && |  |
| `dokument.unterschrift-pad` | 1624 | <div> Unterschrift | kann && hier && |  |
| `dokument.unterschrift-titel` | 1624 | <p> Unterschrift |  |  |
| `dokument.unterschrift-lesen-im-pad` | 1627 | <button> Vor dem Unterschreiben ganz lesen [tt("Das Dokument in voller | seitenDa && |  |
| `dokument.blockschrift-hinweis` | 1645 | <span> Bitte in Blockschrift schreiben, so verlangt es der Vordruck |  |  |
| `dokument.unterschrift-speichern` | 1668 | <button> Unterschrift speichern [laeuft ? tt("Wird gespeichert …") : ! |  |  |
| `dokument.unterschrift-abbrechen` | 1670 | <button> Abbrechen |  |  |
| `dokument.unterschrift-fehler` | 1674 | <div> Auch auf dem Papier: das PDF drucken, von Hand unterschreibe | zeichnen.fehler && |  |
| `dokument.rueckgabe` | 1716 | <section> Unterschriebene Rückgabe |  |  |
| `dokument.rueckgabe-waehlen` | 1732 | <button> 📎 |  | data-testid |
| `dokument.versionen` | 1743 | <section> Versionen |  |  |
| `dokument.version-oeffnen` | 1749 | <button> Version |  | data-testid |
| `dokument.verlauf` | 1762 | <section> Verlauf dieses Dokuments | d.verlauf // []).length && |  |
| `dokument.kunde-pad` | 1797 | <div> |  | data-zone |
| `dokument.kunde-name` | 1801 | <input> [tt(BAUUEBERWACHER_TEXT.name)] |  | data-vorgeschlagen |
| `dokument.kunde-name-hinweis` | 1803 | <small> Den Namen antippen, um ihn zu ändern. |  |  |
| `dokument.kunde-angabe` | 1810 | <input> [tt(KUNDEN_ANGABE_TEXT[f] // f)] |  | data-feld |
| `dokument.kunde-fehler` | 1813 | <p> Wird gespeichert … | fehler && |  |
| `dokument.kunde-fertig` | 1819 | <button> [laeuft ? tt("Wird gespeichert …") : !bild ? tt("Zu] |  |  |

### LN-Management (Schirm `ln`, volets, Tankbelege, Sakra-Kanal) — `src/modules/ln/components/LnManagementView.jsx` (43)

| Ancre | Ligne | Élément | Garde | data-* |
|---|---|---|---|---|
| `${anker || undefined}` | 92 | <section> |  |  |
| `lnb-ouvrir-avant-decider` | 609 | <button> Nachweis ansehen |  | data-id |
| `ln.ln-management.akzeptieren` | 624 | <button> ✓ [mussOeffnen(e) ? tt("zuerst öffnen") : ] |  | data-ln-management-key |
| `lnb-ablehnen` | 627 | <button> ✕ [mussOeffnen(e) ? tt("zuerst öffnen") : ] |  | data-id |
| `lnb-box-neu-zuordnen` | 629 | <button> ↔ |  | data-id |
| `ln.ln-management.datei-loeschen` | 630 | <button> 🗑 |  | data-ln-management-key |
| `lnb-sakra-anschreiben` | 637 | <button> 📨 [zz.ziele.length ? empfLabel : tt("Niemand ist für ] |  | data-id |
| `lnb-als-erhalten` | 642 | <button> 📱 |  | data-id |
| `lnb-akzeptanz-zurueck` | 659 | <button> ↩ | e.rec) && | data-id |
| `lnb-klaerung-fragen` | 677 | <button> ❓ [tt("Frage an die Einsatzleitung — Antwort und Ents] |  | data-id |
| `lnb-klaerung-reponse-cloture` | 781 | <div> Finale Entscheidung … | k.status === "abgeschlossen" && darfEntscheidungZurueck && korrKlaer = | data-id |
| `ln.kasten.abgeleitet` | 916 | <div> Leistungsnachweis abgeleitet | box.dokument && |  |
| `ln.kasten.abgeleitet-oeffnen` | 921 | <button> 📄 |  |  |
| `lnb-ln-anfordern` | 946 | <button> 📨 |  | data-id |
| `lnb-ln-hochladen` | 948 | <button> 🗂 |  | data-id |
| `lnb-box-monat-zu` | 955 | <div> 🔒 | box) && | data-id |
| `lnb-box-akzeptieren` | 960 | <button> Wird bestätigt … [((e) => (e ? `${tt("Akzeptiert diesen LN")} |  | data-id |
| `lnb-box-manuell` | 963 | <button> 🗓 |  | data-id |
| `lnb-zeitraum-multi` | 964 | <button> 🗓 |  | data-id |
| `lnb-box-zuordnung-aufheben` | 1097 | <button> ↩ | box.bestaetigt && darfEntscheidungZurueck && zrZurueckZiel !== box.key | data-id |
| `ln` | 1146 | <div> |  |  |
| `ln.zurueckgemeldet` | 1183 | <Sec> | zurueck && zurueck.length > 0)) && |  |
| `ln.zurueckgemeldet.refus` | 1186 | <div> | lnDossiers.fehler ? |  |
| `ln.zurueckgemeldet` | 1187 | <LnNachweisListe> |  |  |
| `ln-volet-ausgabe-rueckgabe` | 1199 | <button> ⇄ |  | data-gruppe |
| `ln-volet-praesenz` | 1209 | <button> Präsenz |  | data-gruppe |
| `ln-volet-postfach` | 1226 | <button> Postfach |  | data-gruppe |
| `ln-volet-dossier` | 1237 | <button> LN-Dossier | dossier && | data-gruppe |
| `ln.ausgabe-rueckgabe` | 1244 | <Sec> | seg === "ar" && |  |
| `ln.lnw-vorbereitung` | 1262 | <Sec> | seg === "lnw" && |  |
| `ln.postfach` | 1287 | <Sec> | seg === "postfach" && |  |
| `ln-praesenz-zeit` | 1347 | <div> | seg === "praesenz" (bloc englobant) |  |
| `(drole || "lnb") === "teamleiter" ? "teamleiter-sakra-kanal" : "lnb-sakra-kanal"` | 1408 | <div> | seg === "kanal" && |  |
| `lnb-sakra-qualitaet` | 1426 | <tr> Sakra | seg === "qualitaet" (bloc englobant) | data-id |
| `ln.ln-management.datei-loeschen` | 1450 | <button> 🗑 | seg === "dateien" (bloc englobant) | data-ln-management-key |
| `ln.dateien.abgeleitet` | 1457 | <h4> Aus dem Wochenplan abgeleitete Leistungsnachweise | seg === "dateien" (bloc englobant) |  |
| `ln.ln-management.tankbeleg-datei-loeschen` | 1504 | <button> 🗑 | seg === "dateien" (bloc englobant) | data-ln-management-key |
| `ln.ln-management.tankbeleg-karte` | 1758 | <div> Zuordnung ändern | modus === "anr" (bloc englobant) | data-ln-management-key |
| `ln.ln-management.tankbeleg-aufheben` | 1760 | <button> ✕ | b.zugeordnet && / modus === "anr" (bloc englobant) | data-ln-management-key |
| `ln.ln-management.tankbeleg-datei-loeschen` | 1762 | <button> 🗑 | modus === "anr" (bloc englobant) | data-ln-management-key |
| `ln.ln-management.tankbeleg-zuordnung-freigeben` | 1809 | <button> ✓ | b.vorschlagOffen && darfFreigeben && |  |
| `ln.ln-management.tankbeleg-zuordnung-verwerfen` | 1811 | <button> ✕ | b.vorschlagOffen && darfFreigeben && |  |
| `ln.ln-management.tankbeleg-aufheben` | 1812 | <button> ✕ |  |  |

### LN-Dossier — `src/modules/ln/components/LnDossier.jsx` (41)

| Ancre | Ligne | Élément | Garde | data-* |
|---|---|---|---|---|
| `lnd-schirm` | 220 | <div> LN-Dossier |  |  |
| `lnd-kopf` | 221 | <header> LN-Dossier |  |  |
| `lnd-klassisch` | 229 | <button> Klassisch (nur lesen) [typeof onKlassischOeffnen !== "functio |  |  |
| `lnd-filter` | 242 | <div> lnd-f${filter === [tt("Filter")] |  |  |
| `lnd-filter-alle` | 244 | <button> Alle [bilanz == null ? tt("Noch nicht gemessen — der Fil] |  |  |
| `lnd-filter-${s}` | 252 | <button> nicht gemessen [bilanz == null ? tt("Noch nicht gemessen — de |  |  |
| `lnd-filter-unbekannt` | 263 | <span> Unbekannter Status | bilanz && bilanz.unbekannt > 0 ? |  |
| `lnd-leer-ungemessen` | 270 | <div> Noch nicht gemessen — weder Plan noch Nachweise wurden gelad | nichtGemessen ? |  |
| `lnd-file` | 279 | <section> Kein Dossier in diesem Status. [tt("Warteschlange")] |  |  |
| `lnd-file-leer` | 281 | <div> Kein Dossier in diesem Status. | gefiltert && !gefiltert.length ? |  |
| `lnd-file-eintrag` | 292 | <button> Kein Leistungszeitraum |  |  |
| `lnd-dossier` | 323 | <section> Kein Dossier gewählt — links eine Baustelle wählen. [tt("Dos |  |  |
| `lnd-dossier-leer` | 325 | <div> Kein Dossier gewählt — links eine Baustelle wählen. | !dossier ? |  |
| `lnd-dossier-kopf` | 330 | <div> lnd-chip lnd-chip-${dossier.statusMeta ? dossier.statusMeta. |  |  |
| `lnd-dossier-status` | 333 | <span> Ohne Tag |  |  |
| `lnd-dossier-satz` | 338 | <p> Leistungszeitraum | dossier.statusMeta ? |  |
| `lnd-dossier-felder` | 341 | <dl> Leistungszeitraum |  |  |
| `lnd-gutschrift` | 366 | <div> Gutschrift |  |  |
| `lnd-kunden-abweichung` | 381 | <p> Diese Baustelle trägt im Zeitraum mehr als einen Kunden — da | dossier.kundenAbweichung ? |  |
| `lnd-checkliste` | 389 | <div> Fehler-Checkliste |  |  |
| `lnd-check-${c.code}` | 396 | <li> lnd-chip lnd-chip-${c.schwere === |  |  |
| `lnd-tage` | 413 | <div> Tage und Belege |  |  |
| `lnd-tag` | 419 | <li> lnd-chip lnd-chip-${m.farbe} |  |  |
| `lnd-tag-unbekannt` | 423 | <span> | t.status) ? |  |
| `lnd-tag-planx` | 428 | <span> nur Plan-Haken | t.planXOhneEntscheidung ? |  |
| `lnd-datei-oeffnen` | 437 | <button> Beleg [gelesenSet && gelesenSet.has(f.fileId) ? tt("Berei] |  |  |
| `lnd-versionen` | 453 | <div> Fassungen |  |  |
| `lnd-leser` | 472 | <div> lnd-zoom-${z.id} |  |  |
| `lnd-zoom-${z.id}` | 475 | <button> lnd-f${vergleich ? |  |  |
| `lnd-vergleich` | 480 | <button> Plan neben Ist |  |  |
| `lnd-pdf-fehler` | 485 | <p> Diese Datei ließ sich nicht lesen: | pdfFehler ? |  |
| `lnd-pdf-ungelesen` | 490 | <p> Noch keine Datei geöffnet — nicht gemessen, nicht leer. | seiten == null ? |  |
| `lnd-seite` | 496 | <img> |  |  |
| `lnd-entscheidung` | 508 | <div> Phase |  |  |
| `lnd-phase-wahl` | 511 | <JosanWahl> |  |  |
| `lnd-grund` | 526 | <GeduldigesFeld> |  |  |
| `lnd-phase-setzen` | 533 | <button> Phase setzen [sperre ? tt(sperre) : ] |  |  |
| `lnd-phase-zurueck` | 536 | <button> Phase zurücknehmen [ruecknahmeSperre ? tt(ruecknahmeSperre) : |  |  |
| `lnd-schritte` | 551 | <details> Schritte und Status |  |  |
| `lnd-schritt` | 560 | <tr> |  |  |
| `lnd-schritte-ohne-tor` | 572 | <p> Schritt(e) ohne Tor — erkannt, noch nicht geschrieben. | ohneTor.length ? |  |

### LN unterwegs (Leiste) — `src/components/UnterwegsLeiste.jsx` (38)

| Ancre | Ligne | Élément | Garde | data-* |
|---|---|---|---|---|
| `ln-unterwegs-schicht` | 72 | <li> Baustelle |  |  |
| `ln-unterwegs-kontakt` | 79 | <span> · ${k.name // tt( |  |  |
| `ln-unterwegs-dokumente-ungelesen` | 84 | <p> Die Dokumente dieser Schicht wurden nicht gelesen. | ids === null ? |  |
| `ln-unterwegs-dokumente-leer` | 86 | <p> Für diese Schicht liegt kein Dokument vor. | : ids.length === 0 ? |  |
| `ln-unterwegs-dokument` | 91 | <li> Version |  | data-dokument |
| `ln-unterwegs-dokument-oeffnen` | 94 | <button> Öffnen | typeof onDokument === "function" && d ? | data-dokument |
| `ln-unterwegs` | 232 | <section> Unterwegs |  | data-quelle |
| `ln-unterwegs-offen` | 234 | <span> Mit Netz | offen ? |  |
| `ln-unterwegs-lesestand` | 239 | <p> Mit Netz | quelle === "live" && |  |
| `ln-unterwegs-lesestand` | 243 | <p> Kein Netz | quelle === "geraet" && |  |
| `ln-unterwegs-gelesen-am` | 245 | <span> gelesen am |  |  |
| `ln-unterwegs-nicht-gelesen` | 248 | <p> nicht gelesen | quelle === "keine" && |  |
| `ln-unterwegs-laedt` | 253 | <p> Wird geladen, noch nichts gelesen. | quelle === "laedt" && |  |
| `ln-unterwegs-kopie` | 257 | <p> Für unterwegs auf diesem Gerät gespeichert | kopie && kopie.gespeichert && |  |
| `ln-unterwegs-kopie-fehlt` | 261 | <p> | kopie && !kopie.gespeichert && |  |
| `ln-unterwegs-schichten` | 267 | <ul> | (kopieMappe.schichten.length ? |  |
| `ln-unterwegs-schichten-leer` | 272 | <p> Für heute steht keine Schicht in deinem Plan. |  |  |
| `ln-unterwegs-gesten-unlesbar` | 276 | <p> Die Erfassungen auf diesem Gerät sind nicht lesbar. Es wird | sichtbar === null && |  |
| `ln-unterwegs-gesten` | 279 | <ul> wchip ${CHIP_FARBE[g.status] // | sichtbar && sichtbar.length > 0 && |  |
| `ln-unterwegs-geste` | 281 | <li> wchip ${CHIP_FARBE[g.status] // |  | data-status, data-ereignis |
| `ln-unterwegs-status` | 282 | <span> ${tt(GESTE_ART_LABEL[g.art] // g.art)} |  |  |
| `ln-unterwegs-geste-zeit` | 287 | <span> · ${tt( |  |  |
| `ln-unterwegs-wartet` | 291 | <p> | g.status === GESTE_STATUS.AUSSTEHEND && g.wartet && sync && sync.WARTE |  |
| `ln-unterwegs-reexamen` | 293 | <div> | g.status === GESTE_STATUS.REEXAMEN && sync && |  |
| `ln-unterwegs-gemeldet` | 297 | <p> ${g.gemeldet} ${tt( | typeof g.gemeldet === "number" ? |  |
| `ln-unterwegs-abgelehnt` | 300 | <p> | g.status === GESTE_STATUS.ABGELEHNT && g.refus && |  |
| `ln-unterwegs-verwerfen-grund` | 305 | <input> [tt("Grund")] |  |  |
| `ln-unterwegs-verwerfen-bestaetigen` | 309 | <button> Verwerfen [String(verwerfen.grund).trim() ? tt("Die Erfassung |  |  |
| `ln-unterwegs-verwerfen-abbrechen` | 310 | <button> Abbrechen |  |  |
| `ln-unterwegs-verwerfen` | 313 | <button> Verwerfen [tt("Die Erfassung mit Grund verwerfen. Sie bleibt  |  |  |
| `ln-unterwegs-bestaetigt` | 319 | <p> ${bestaetigt.length} ${tt( | bestaetigt.length > 0 && |  |
| `ln-unterwegs-fremd` | 321 | <p> ${stand.fremd} ${tt( | typeof stand.fremd === "number" && stand.fremd > 0 && |  |
| `ln-unterwegs-papierkorb` | 324 | <ul> ${tt( | stand.korb) && stand.korb.length > 0 && |  |
| `ln-unterwegs-verworfen` | 326 | <li> ${tt( |  |  |
| `ln-unterwegs-wiederherstellen` | 329 | <button> Zurückholen | sync ? |  |
| `ln-unterwegs-uebertragen` | 336 | <button> Jetzt übertragen [laeuft ? tt("Wird übertragen …") : !offen ? |  |  |
| `ln-unterwegs-ergebnis` | 342 | <p> | ergebnis && ergebnis.gelaufen === false && ergebnis.grund && sync && |  |
| `ln-unterwegs-fehler` | 343 | <p> | fehler && |  |

### Dokument-Leser (PDF) — `src/components/DokumentLeser.jsx` (18)

| Ancre | Ligne | Élément | Garde | data-* |
|---|---|---|---|---|
| `dokument.leser-schliessen` | 378 | <button> ✕ [t("Schließen")] |  |  |
| `dokument.leser-pad` | 385 | <div> | const padBox = pad ? |  |
| `dokument.leser` | 391 | <div> dle-rahmen [t("Dokument lesen")] |  | data-seiten |
| `dokument.leser-ohne-original` | 394 | <p> |  |  |
| `dokument.leser-flaeche` | 407 | <div> ${t( |  |  |
| `dokument.leser-blatt` | 409 | <div> ${t( |  |  |
| `dokument.leser-feld` | 413 | <div> | feldHier && |  |
| `dokument.leser` | 424 | <div> dle-rahmen [t("Dokument lesen")] |  | data-seite, data-seiten, data-skala, data-zoom, data-scharf |
| `dokument.leser-zoom-breite` | 431 | <button> dle-knopf [t("Das Blatt auf die Breite des Bildschirms: Zeile |  |  |
| `dokument.leser-zoom-seite` | 435 | <button> [t("Das ganze Blatt auf einen Blick.")] |  |  |
| `dokument.leser-zoom-plus` | 439 | <button> + [t("Vergrößern")] |  |  |
| `dokument.leser-zoom-minus` | 442 | <button> − [t("Verkleinern")] |  |  |
| `dokument.leser-seite` | 446 | <div> | liste.length > 1 && |  |
| `dokument.leser-seite-zurueck` | 449 | <button> ‹ [t("Vorherige Seite")] |  |  |
| `dokument.leser-seite-vor` | 453 | <button> › [t("Nächste Seite")] |  |  |
| `dokument.leser-quer` | 457 | <p> | querVorschlag && |  |
| `dokument.leser-zone` | 468 | <span> : | feld && zoneLabel && |  |
| `dokument.leser-unterschreiben` | 475 | <button> ✍ [unterschreibenNein ? t(unterschreibenNein) : t("De] | typeof onUnterschreiben === "function" && |  |

### LnNachweisListe — `src/modules/ln/components/LnNachweisListe.jsx` (13)

| Ancre | Ligne | Élément | Garde | data-* |
|---|---|---|---|---|
| `kasten.leistungsnachweise` | 43 | <div> Leistungsnachweise dieser Baustelle |  |  |
| `kasten.leistungsnachweise.refus` | 47 | <div> Dieser Baustelle ist in dieser Woche kein vollständiger Leis | fehler ? |  |
| `kasten.leistungsnachweise.liste` | 48 | <LnNachweisListe> |  |  |
| `ln-nachweise` | 60 | <LnNachweisListe> |  |  |
| `${anker}.ungelesen` | 78 | <div> Wird geladen, noch nichts gelesen. |  |  |
| `${anker}.leer` | 81 | <div> |  |  |
| `${anker}` | 84 | <ul> |  |  |
| `${anker}.zeile` | 89 | <li> Ohne Baustelle |  | data-dokument |
| `${anker}.unterschriften` | 103 | <div> ✍ | d.nachweise.unterschriften) && d.nachweise.unterschriften.length > 0 & |  |
| `${anker}.ansehen` | 109 | <button> 👁 |  |  |
| `${anker}.herunterladen` | 111 | <button> 📥 |  |  |
| `${anker}.ohne-datei` | 114 | <span> | !datei // fehlt[d.id]) && |  |
| `${anker}.oeffnen` | 116 | <button> 📂 [tt("Den Leistungsnachweis öffnen")] | d.dokumentId && |  |

### LnwBearbeiten — `src/modules/ln/components/LnwBearbeiten.jsx` (13)

| Ancre | Ligne | Élément | Garde | data-* |
|---|---|---|---|---|
| `lnw-bearbeiten.gesperrt` | 74 | <section> Leistungsnachweis bearbeiten |  | data-testid |
| `lnw-bearbeiten.schliessen` | 78 | <button> Schließen | onFertig && |  |
| `lnw-bearbeiten` | 174 | <section> Leistungsnachweis bearbeiten |  | data-testid |
| `lnw-bearbeiten.refus` | 187 | <div> g- | refusText && | data-testid |
| `lnw-bearbeiten.feld` | 204 | <input> [tt(f.label)] |  |  |
| `lnw-bearbeiten.feld-zuruecksetzen` | 208 | <button> ↺ [tt("Diese Angabe wieder auf „zu ergänzen“ setzen —] | f.feld))) && |  |
| `lnw-bearbeiten.tabelle-oeffnen` | 220 | <summary> ${t.zeilen.length} ${tt( |  |  |
| `lnw-bearbeiten.zeile` | 234 | <div> ${tt( |  |  |
| `lnw-bearbeiten.zelle` | 272 | <input> [`${tt(c.label)} · ${tt("Zeile")} ${z.zeile + 1}`] |  |  |
| `lnw-bearbeiten.zelle-zuruecksetzen` | 276 | <button> ↺ [tt("Diese Zelle wieder auf „zu ergänzen“ setzen — ] | s)) && |  |
| `lnw-bearbeiten.speichern` | 291 | <button> Änderungen speichern [laeuft ? tt("Wird gespeichert …") : typ |  | data-testid |
| `lnw-bearbeiten.verwerfen` | 299 | <button> Verwerfen [offeneZahl ? tt("Die offenen Änderungen verwerfen  |  |  |
| `lnw-bearbeiten.schliessen` | 306 | <button> Schließen [offeneZahl ? tt("Es sind noch Änderungen offen — s | onFertig && |  |

### LnwTab — `src/modules/ln/components/LnwTab.jsx` (9)

| Ancre | Ligne | Élément | Garde | data-* |
|---|---|---|---|---|
| `lnw.schirm` | 397 | <section> Baustelle [tt("LNW-Vorbereitung")] |  |  |
| `lnw.wahl` | 398 | <div> Baustelle |  |  |
| `lnw.baustelle-waehlen` | 400 | <JosanWahl> — Baustelle wählen — [baustellen.length ? "" : tt("In dies |  |  |
| `lnw.leitfaden` | 421 | <ol> Baustelle wählen [tt("So entsteht ein Leistungsnachweis")] |  |  |
| `lnw.leer` | 429 | <div> Wählen Sie die Baustelle, für die der Leistungsnachweis vorb | !gewaehlt && |  |
| `lnw.leer` | 442 | <div> | gewaehlt && !gruppe && |  |
| `lnw.akte-fehlt` | 460 | <div> Für diese Baustelle gibt es noch keine Akte. | gewaehlt && gruppe && aktenRegister && !akte && |  |
| `lnw.akte-anlegen` | 463 | <button> Akte anlegen [akteLaeuft ? tt("Die Akte wird angelegt.") : tt | kannAkteAnlegen ? |  |
| `erfahrung.wirt` | 510 | <div> | gewaehlt && gruppe && |  |

### LnZentrale — `src/modules/ln/components/LnZentrale.jsx` (8)

| Ancre | Ligne | Élément | Garde | data-* |
|---|---|---|---|---|
| `ln.zentrale` | 58 | <div> |  |  |
| `ln.zentrale.kpi-${id}` | 73 | <KpiKachel> |  |  |
| `ln.zentrale.menue-${m.id}` | 82 | <section> |  |  |
| `ln.zentrale.teil-${t.id}` | 92 | <button> |  |  |
| `ln.zentrale.zeile` | 110 | <article> Tage |  | data-id |
| `ln.zentrale.details` | 118 | <button> Schließen |  | data-id |
| `ln.zentrale.dateien` | 129 | <div> Neueste Einreichung | art.einreichungen.length > 0 && |  |
| `ln.zentrale.datei-oeffnen` | 134 | <button> 📄 |  |  |

### LnPruefDialog — `src/modules/ln/components/LnPruefDialog.jsx` (7)

| Ancre | Ligne | Élément | Garde | data-* |
|---|---|---|---|---|
| `ln-postfach.pruef-dialog` | 37 | <div> Vor der Annahme ist noch offen: |  | data-art |
| `ln-postfach.annehmen-bestaetigen` | 44 | <button> ✔ |  |  |
| `ln-postfach.pruef-abbrechen` | 48 | <button> Abbrechen |  |  |
| `ln-postfach.pruef-dialog` | 71 | <div> |  | data-art, data-grundliste |
| `ln-postfach.korrektur-text` | 79 | <textarea> [tt("Mangel")] |  |  |
| `ln-postfach.korrektur-senden` | 84 | <button> ✎ [leer ? tt(KORREKTUR_OHNE_MANGEL) : ] |  |  |
| `ln-postfach.pruef-abbrechen` | 88 | <button> Abbrechen |  |  |

### LnwVorbereitung — `src/modules/ln/components/LnwVorbereitung.jsx` (7)

| Ancre | Ligne | Élément | Garde | data-* |
|---|---|---|---|---|
| `lnwv.vorlage` | 282 | <span> aus dem Kundennamen [vorlaeufig ? tt("Standard-Vorlage, vorläuf | kunde && kunde.lnwTyp && | data-quelle |
| `lnw.vorlage-fehlt` | 401 | <p> Blatt | st.ohneOriginal && | data-testid |
| `lnw.quelle-stand` | 412 | <div> |  | data-testid, data-quelle, data-am |
| `lnw.plan-ohne-datum` | 422 | <span> · | st.stand && st.stand.plan && !st.stand.plan.bekannt && schon && |  |
| `lnw.quelle-veraltet` | 427 | <div> | st.stand && st.stand.veraltet && st.inhalt && | data-testid |
| `lnw.planzeiten` | 444 | <p> | v.zumKunden.warnung && | data-testid, data-betroffen |
| `lnwv.unterschreitung` | 461 | <div> |  | data-testid |

### KorrekturGrundFeld — `src/modules/ln/components/KorrekturGrundFeld.jsx` (5)

| Ancre | Ligne | Élément | Garde | data-* |
|---|---|---|---|---|
| `ln-postfach.korrektur-feld` | 27 | <div> Grund |  |  |
| `ln-postfach.korrektur-grund` | 30 | <JosanWahl> Grund wählen |  |  |
| `ln-postfach.korrektur-notiz` | 38 | <input> |  |  |
| `ln-postfach.korrektur-senden` | 43 | <button> Korrektur anfordern [text ? tt("Die Korrektur mit diesem Grun |  |  |
| `ln-postfach.korrektur-abbrechen` | 50 | <button> Abbrechen |  |  |

### App.jsx (Woche/Verlauf, MA-Monat) — `src/legacy/App.jsx` (3)

| Ancre | Ligne | Élément | Garde | data-* |
|---|---|---|---|---|
| `ln-klassisch-dossier` | 14695 | <button> Im Dossier öffnen | typeof onDossier==="function" && / seg==="woche" (bloc englobant) |  |
| `ln-verlauf-dossier` | 14739 | <button> Im Dossier öffnen | typeof onDossier==="function" && / seg==="verlauf" (bloc englobant) |  |
| `ma-ln-monat-zu` | 21081 | <span> 🔒 | lnZuGrund && |  |

### ErloesSchirm — `src/modules/ln/components/ErloesSchirm.jsx` (3)

| Ancre | Ligne | Élément | Garde | data-* |
|---|---|---|---|---|
| `erloes-schirm` | 82 | <section> ERLÖS JE SCHICHT — RECHNUNGSAUSGANG → SCHICHT, GELDEINGANG → |  |  |
| `erloes-schicht-${s.key}` | 102 | <tr> ${DAYS_S[s.d] // |  |  |
| `erloes-geldeingang-je-baustelle` | 120 | <table> Baustelle |  |  |

### LnEinreichungen — `src/modules/ln/components/LnEinreichungen.jsx` (3)

| Ancre | Ligne | Élément | Garde | data-* |
|---|---|---|---|---|
| `lnb-box-einreichungen` | 15 | <div> Neueste Einreichung |  | data-id |
| `lnb-box-einreichung` | 18 | <div> Neueste Einreichung |  | data-quelle |
| `lnb-box-einreichung-oeffnen` | 23 | <button> 📄 [tt("PDF öffnen")] |  |  |

### LnKopf — `src/modules/ln/components/LnKopf.jsx` (3)

| Ancre | Ligne | Élément | Garde | data-* |
|---|---|---|---|---|
| `ln.kopf` | 31 | <header> Leistungsnachweise |  |  |
| `ln.kopf-schritt` | 47 | <button> Fehlende anmahnen | schritt && |  |
| `ln.kopf-anmahnen` | 48 | <button> Fehlende anmahnen | typeof onAnmahnen === "function" && |  |

### LnBereiche — `src/modules/ln/components/LnBereiche.jsx` (2)

| Ancre | Ligne | Élément | Garde | data-* |
|---|---|---|---|---|
| `ln.bereiche` | 14 | <nav> [tt("Bereiche des Moduls Leistungsnachweise")] |  |  |
| `ln.bereich-${b.id}` | 21 | <button> [reiter] |  |  |

### PflichtOffen — `src/modules/ln/components/PflichtOffen.jsx` (2)

| Ancre | Ligne | Élément | Garde | data-* |
|---|---|---|---|---|
| `lnw.pflicht-offen` | 58 | <div> — |  | data-testid, data-anzahl |
| `lnw.pflicht-quittiert` | 75 | <div> | quittiert.length > 0 && | data-testid |

### RechnungAbgleich — `src/modules/ln/components/RechnungAbgleich.jsx` (2)

| Ancre | Ligne | Élément | Garde | data-* |
|---|---|---|---|---|
| `lnb-rechnung-abgleich` | 189 | <div> |  |  |
| `lnb-rechnung-schon-auf` | 215 | <div> ⚠ | schonAuf.length > 0 && |  |

### SakraLnBereich — `src/modules/ln/components/SakraLnBereich.jsx` (2)

| Ancre | Ligne | Élément | Garde | data-* |
|---|---|---|---|---|
| `ln-sakra.einheit` | 167 | <p> Wird geladen … |  |  |
| `ln-sakra.periode` | 175 | <section> Schicht |  |  |

### BaustellenPostfach — `src/modules/dateien/components/BaustellenPostfach.jsx` (1)

| Ancre | Ligne | Élément | Garde | data-* |
|---|---|---|---|---|
| `bau-postfach-ln` | 1341 | <h4> LEISTUNGSNACHWEIS-POSTFACH |  |  |

### IstNachAblageHinweis — `src/modules/ln/components/IstNachAblageHinweis.jsx` (1)

| Ancre | Ligne | Élément | Garde | data-* |
|---|---|---|---|---|
| `lnw.ist-nach-ablage` | 32 | <p> |  | data-testid, data-betroffen, data-tage |

### LnPlanLuecken — `src/modules/ln/components/LnPlanLuecken.jsx` (1)

| Ancre | Ligne | Élément | Garde | data-* |
|---|---|---|---|---|
| `ln-mgmt.plan-luecken` | 24 | <div> 📋 |  |  |

### LnPruefPanel — `src/modules/ln/components/LnPruefPanel.jsx` (1)

| Ancre | Ligne | Élément | Garde | data-* |
|---|---|---|---|---|
| `ln.womit-anfangen` | 116 | <details> WOMIT ANFANGEN |  |  |

### AkteAnsicht — `src/modules/projekte/components/AkteAnsicht.jsx` (1)

| Ancre | Ligne | Élément | Garde | data-* |
|---|---|---|---|---|
| `akte.ln` | 672 | <section> Leistungsnachweise |  |  |

### Ma-Dokument (écran document côté MA, ajouté après critique) — `src/components/MaDokument.jsx` + porte App.jsx:19999 (9)

| Ancre | Ligne | Élément | Garde | data-* |
|---|---|---|---|---|
| `ma-dokument-tor` | App.jsx:19999 | <div> (porte de l'écran document, enveloppe <MaDokument>) | tab==="heute" && maDokId |  |
| `ma-dokument` | 71 | <div> (enveloppe de l'état vide Leer) | ouvert par App.jsx:19999 : tab==="heute" && maDokId (dans ma-dokument-tor) ; état vide : alle===null / !dokument / !gabarit |  |
| `ma-dokument-ungelesen` / `ma-dokument-weg` / `ma-dokument-ohne-vorlage` (gabarit `${anker}`) | 72 | <div class=empty> (texte + grund + geste) | alle===null → ungelesen (l.273) ; !dokument → weg (l.278) ; !gabarit → ohne-vorlage (l.283) |  |
| `ma-dokument-zurueck` | 77 | <button> Zurück | état vide && typeof onSchliessen === "function" |  |
| `ma-dokument (2e site, mode client)` | 215 | <div> (enveloppe KundenModus) | kunde (mode client ouvert) | data-dokument, data-kundenmodus |
| `ma-dokument (3e site, document)` | 470 | <div> (enveloppe DokumentAnsicht) | document et gabarit lus, hors mode client | data-dokument |
| `ma-dokument-ohne-netz` | 475 | <p role=status> Kein Netz: Unterschriften werden auf diesem Gerät erfasst … · gelesen am | quelle === "geraet" |  |
| `ma-dokument-unterwegs` | 480 | <ul class=sm-liste> (gestes en attente pour ce document) | eigeneGesten.length > 0 |  |
| `ma-dokument-unterwegs-geste` | 482 | <li> chip statut · art · zone · erfasst am | une par geste en attente | data-status |

## Recettes du domaine

⁽ᴾ⁾ = recette **postérieure** à 40211a70b : absente à cette révision, arrivée par le commit 1ecbc2a8b (qui n'est pas un ancêtre de 40211a70b), lue au HEAD 7e186b12f du worktree (14 recettes, champ `postRevision` du JSON). Ses ancres sont toutes présentes dans le code de 40211a70b. `tor-dokumentAblage-geoeffnet` (présente à 40211a70b) a été ajoutée après critique.

| Recette | Écran | Ancres | Toutes présentes |
|---|---|---|---|
| tor-dokumentAblage-akzeptieren ⁽ᴾ⁾ | ln | `ln-volet-postfach`, `ln-postfach.sichten`, `ln-postfach.sicht-zeitraum`, `ln-postfach.suche`, `ln-postfach.zeile`, `ln-postfach.annehmen` | oui |
| tor-dokumentAblage-anManagerZurueck | ma/heute | `sakra-mappe-dokument-oeffnen`, `dokument.zurueck-an-manager` | oui |
| tor-dokumentAblage-archivieren | datencenter | `dokument.archivieren` | oui |
| tor-dokumentAblage-freigeben ⁽ᴾ⁾ | ln | `ln-volet-postfach`, `ln-postfach.sichten`, `ln-postfach.sicht-zeitraum`, `ln-postfach.suche`, `ln-postfach.zeile`, `ln-postfach.freigeben` | oui |
| tor-dokumentAblage-geoeffnet | ma/heute | `sakra-mappe-dokument-oeffnen`, `ma-dokument` | oui |
| tor-dokumentAblage-korrekturAnfordern ⁽ᴾ⁾ | ln | `ln-volet-postfach`, `ln-postfach.sichten`, `ln-postfach.sicht-zeitraum`, `ln-postfach.suche`, `ln-postfach.zeile`, `ln-postfach.korrektur`, `ln-postfach.pruef-dialog`, `ln-postfach.korrektur-text`, `ln-postfach.pruef-dialog`, `ln-postfach.korrektur-senden` | oui |
| tor-dokumentAblage-nachfuehren | ln | `lnw.schirm`, `lnw.baustelle-waehlen`, `lnw.schirm` | oui |
| tor-dokumentAblage-papierLnAnlegen | ln | `ln-volet-postfach`, `ln-postfach.papier-anlegen`, `ln-postfach.papier-form`, `ln-postfach.papier-herkunft`, `ln-postfach.papier-datei` | oui |
| tor-dokumentAblage-unterschreiben ⁽ᴾ⁾ | ma/heute | `sakra-mappe-dokument-oeffnen`, `ma-dokument`, `dokument.unterschrift-zone`, `dokument.unterschrift-oeffnen`, `dokument.unterschrift-zone`, `vorlage-unterschrift`, `dokument.unterschrift-speichern` | oui |
| tor-dokumentAblage-versionAnlegen | datencenter | `dokument.neue-version` | oui |
| tor-dokumentAblage-zuordnen ⁽ᴾ⁾ | ln | `ln-volet-postfach`, `ln-postfach.sichten`, `ln-postfach.sicht-zeitraum`, `ln-postfach.suche`, `ln-postfach.zeile`, `ln-postfach.zuordnen`, `ln-postfach.zuordnen-form`, `ln-postfach.zu-baustelle`, `ln-postfach.zuordnen-form`, `ln-postfach.zu-von`, `ln-postfach.zu-bis`, `ln-postfach.zu-grund`, `ln-postfach.zuordnen-form`, `ln-postfach.zu-speichern` | oui |
| tor-kanalRepository-alsGelesen | ln |  | oui |
| tor-kanalRepository-senden | ln |  | oui |
| tor-klaerungRepository-fragen | ln | `ln-volet-praesenz` | oui |
| tor-lehrenRepository-lehreSchreiben | ln | `lnw.schirm`, `lnw.baustelle-waehlen`, `erfahrung.festhalten`, `erfahrung.festhalten`, `erfahrung.festhalten-text`, `erfahrung.festhalten-aktion`, `erfahrung.festhalten-speichern` | oui |
| tor-lnAnfrageRepository-anfordern | ln |  | oui |
| tor-lnManagementRepository-ablehnen | ln |  | oui |
| tor-lnManagementRepository-akzeptanzZuruecknehmen | ln | `lnb-akzeptanz-zurueck` | oui |
| tor-lnManagementRepository-akzeptieren ⁽ᴾ⁾ | ln | `lnb-ouvrir-avant-decider`, `ln.ln-management.akzeptieren` | oui |
| tor-lnManagementRepository-alsErhalten | ln |  | oui |
| tor-lnManagementRepository-boxAkzeptieren | ln |  | oui |
| tor-lnManagementRepository-boxManuellZuordnen ⁽ᴾ⁾ | ln | `lnb-box-manuell`, `lnb-box-manuell` | oui |
| tor-lnManagementRepository-boxNeuZuordnen | ln |  | oui |
| tor-lnManagementRepository-boxZuordnungAufheben | ln | `lnb-box-zuordnung-aufheben` | oui |
| tor-lnManagementRepository-dateiLoeschen ⁽ᴾ⁾ | ln | `ln.ln-management.datei-loeschen` | oui |
| tor-lnManagementRepository-dateiWiederherstellen | ln |  | oui |
| tor-lnManagementRepository-entkoppeln | ln |  | oui |
| tor-lnManagementRepository-neuZuordnen | ln |  | oui |
| tor-lnManagementRepository-tankbelegAufheben ⁽ᴾ⁾ | ln | `ln.ln-management.tankbeleg-aufheben` | oui |
| tor-lnManagementRepository-tankbelegDateiLoeschen ⁽ᴾ⁾ | ln | `ln.ln-management.tankbeleg-datei-loeschen` | oui |
| tor-lnManagementRepository-tankbelegZuordnen ⁽ᴾ⁾ | ln | `ln.ln-management.tankbeleg-karte`, `ln.ln-management.tankbeleg-karte`, `ln.ln-management.tankbeleg-karte` | oui |
| tor-lnManagementRepository-tankbelegZuordnungFreigeben ⁽ᴾ⁾ | ln | `ln.ln-management.tankbeleg-zuordnung-freigeben` | oui |
| tor-lnManagementRepository-tankbelegZuordnungVerwerfen ⁽ᴾ⁾ | ln | `ln.ln-management.tankbeleg-zuordnung-verwerfen` | oui |
| tor-lnManagementRepository-zeitraumAlleZuordnen ⁽ᴾ⁾ | ln | `lnb-zeitraum-multi` | oui |
| tor-lnPostfachRepository-ausnahmeSetzen | ln | `ln-volet-postfach`, `ln-postfach.sichten`, `ln-postfach.sicht-deckung`, `ln-postfach.filter-von`, `ln-postfach.filter-bis`, `ln-postfach.erw-grund`, `ln-postfach.ausnahme-setzen` | oui |
| tor-lnPostfachRepository-ausnahmeZuruecknehmen | ln | `ln-volet-postfach`, `ln-postfach.sichten`, `ln-postfach.sicht-deckung`, `ln-postfach.filter-von`, `ln-postfach.filter-bis`, `ln-postfach.erw-grund`, `ln-postfach.ausnahme-zuruecknehmen` | oui |
| tor-lnPostfachRepository-erwartungBestaetigen | ln | `ln-volet-postfach`, `ln-postfach.sichten`, `ln-postfach.sicht-deckung`, `ln-postfach.filter-von`, `ln-postfach.filter-bis`, `ln-postfach.erw-grund`, `ln-postfach.erw-bestaetigen` | oui |
| tor-lnPostfachRepository-erwartungZuruecknehmen | ln | `ln-volet-postfach`, `ln-postfach.sichten`, `ln-postfach.sicht-deckung`, `ln-postfach.filter-von`, `ln-postfach.filter-bis`, `ln-postfach.erw-grund`, `ln-postfach.erw-zuruecknehmen` | oui |
| tor-rechnungRepository-ablehnen | ln |  | oui |
| tor-rechnungRepository-bestaetigen | ln | `lnb-rechnung-abgleich` | oui |
| tor-rechnungRepository-vorschlagWiederherstellen | ln |  | oui |

## Lectures Drehbuch (domaine LN)

| Ancre lue | Lectures | Présence à 40211a70b |
|---|---|---|
| `lnb-tankbeleg` | 52 | lecteur-resolu → ln.ln-management.tankbeleg-karte (ANKER-LECTEUR-KONTROLLE-TABLE.json) |
| `lnb-rechnung-abgleich` | 48 | statisch |
| `teamleiter-sakra-kanal` | 18 | statisch |
| `lnb-rechnung-manuel-zeitraum-anr` | 17 | lecteur-resolu → ln-postfach.zuordnen-form (ANKER-LECTEUR-K7-TABLE.json) |
| `lnp-r7` | 17 | lecteur-resolu → ln-postfach (ANKER-LECTEUR-KONTROLLE-TABLE.json) |
| `lnb-akzeptieren` | 15 | lecteur-resolu → ln.ln-management.akzeptieren (ANKER-LECTEUR-KONTROLLE-TABLE.json) |
| `lnb-datei-loeschen` | 15 | lecteur-resolu → ln.ln-management.datei-loeschen (ANKER-LECTEUR-KONTROLLE-TABLE.json) |
| `lnp-r8` | 13 | lecteur-resolu → ln-postfach (ANKER-LECTEUR-KONTROLLE-TABLE.json) |
| `erloes-schirm` | 13 | statisch |
| `dokument.pdf` | 13 | statisch |
| `lnb-sakra-kanal` | 12 | statisch |
| `ln` | 11 | statisch |
| `ln-volet-praesenz` | 11 | statisch |
| `lnb-ln-anfordern` | 11 | statisch |
| `lnb-klaerung-reponse-cloture` | 10 | statisch |
| `lnb-liste-travail` | 10 | lecteur-resolu → ln-postfach.sichten (ANKER-LECTEUR-V3-TABLE.json) |
| `lnb-box-akzeptieren` | 10 | statisch |
| `dokument.zurueck-an-manager` | 10 | statisch |
| `lnw-vorbereitung-r3` | 9 | lecteur-resolu → lnw.schirm (ANKER-LECTEUR-KONTROLLE-TABLE.json) |
| `ln-postfach.annehmen` | 9 | statisch |
| `bau-postfach-ln` | 9 | statisch |
| `dokument.freigeben` | 9 | statisch |
| `dokument.korrektur-anfordern` | 9 | statisch |
| `dokument.neue-version` | 9 | statisch |
| `lnb-klaerung-fragen` | 8 | statisch |
| `lnd-phase-setzen` | 8 | statisch |
| `lnw.schirm` | 8 | statisch |
| `dokument.unterschrift-speichern` | 8 | statisch |
| `lnwb-r1` | 8 | lecteur-resolu → lnw-bearbeiten (ANKER-LECTEUR-V3-TABLE.json) |
| `ln-postfach.zu-speichern` | 8 | statisch |
| `lnb-neu-zuordnen` | 8 | lecteur-resolu → ln-postfach.zeile (ANKER-LECTEUR-K7-TABLE.json) |
| `lnp-r5` | 8 | lecteur-resolu → ln-postfach (ANKER-LECTEUR-KONTROLLE-TABLE.json) |
| `lnb-ablehnen` | 8 | statisch |
| `lnb-akzeptanz-zurueck` | 8 | statisch |
| `lnb-entkoppeln` | 8 | lecteur-resolu → ln-postfach.zeile (ANKER-LECTEUR-K7-TABLE.json) |
| `ln-postfach.kw-oeffnen` | 8 | statisch |
| `dokument.versenden` | 8 | statisch |
| `lnb-box-manuell` | 8 | statisch |
| `lnb-ln-hochladen` | 8 | statisch |
| `lnw-bearbeiten.speichern` | 8 | statisch |
| `lnb-box-zuordnung-aufheben` | 8 | statisch |
| `lnd-phase-zurueck` | 7 | statisch |
| `ln-postfach.papier-anlegen` | 7 | statisch |
| `ln-postfach.ausnahme-setzen` | 7 | statisch |
| `ln-postfach.ausnahme-zuruecknehmen` | 7 | statisch |
| `ln-postfach.deckung` | 7 | statisch |
| `dokument.archivieren` | 7 | statisch |
| `dokument.rueckgabe-waehlen` | 7 | statisch |
| `lnb-als-erhalten` | 7 | statisch |
| `lnb-box-neu-zuordnen` | 7 | statisch |
| `lnb-zeitraum-multi` | 7 | statisch |
| `lnw-vorbereitung-r1` | 6 | lecteur-resolu → lnw.schirm (ANKER-LECTEUR-V3-TABLE.json) |
| `dokument.whatsapp` | 6 | statisch |
| `dokument.app-senden` | 6 | statisch |
| `lnb-sakra-anschreiben` | 6 | statisch |
| `dokument.unterschriften` | 5 | statisch |
| `lnw-vorbereitung-r2` | 4 | lecteur-resolu → lnw.schirm (ANKER-LECTEUR-V3-TABLE.json) |
| `dokument.kopf` | 4 | statisch |
| `ln-postfach.zeile` | 4 | statisch |
| `lnw-vorbereitung-r4` | 3 | lecteur-resolu → lnw.schirm (ANKER-LECTEUR-V3-TABLE.json) |
| `lnp-r1` | 3 | lecteur-resolu → ln-postfach (ANKER-LECTEUR-V3-TABLE.json) |
| `dokument.umlauf` | 3 | statisch |
| `ln-postfach.erwartung` | 3 | statisch |
| `lnw.planzeiten` | 3 | statisch |
| `akte.ln` | 3 | statisch |
| `lnp-r2` | 2 | lecteur-resolu → ln-postfach (ANKER-LECTEUR-V3-TABLE.json) |
| `dokument.versionen` | 2 | statisch |
| `dokument.empfaenger` | 2 | statisch |
| `dokument.synthese` | 2 | statisch |
| `dokument.sammelverantwortlicher` | 2 | statisch |
| `lnw.quelle-stand` | 2 | statisch |
| `lnw.baustelle-waehlen` | 2 | statisch |
| `lnwv.vorlage` | 2 | statisch |
| `ln-postfach.zuordnen-form` | 2 | statisch |
| `lnb-ouvrir-avant-decider` | 1 | statisch |
| `lnp-r3` | 1 | lecteur-resolu → ln-postfach (ANKER-LECTEUR-V3-TABLE.json) |
| `lnp-r4` | 1 | lecteur-resolu → ln-postfach (ANKER-LECTEUR-V3-TABLE.json) |
| `lnp-r6` | 1 | lecteur-resolu → ln-postfach (ANKER-LECTEUR-V3-TABLE.json) |
| `lnw-vorbereitung-r5` | 1 | lecteur-resolu → lnw.schirm (ANKER-LECTEUR-V3-TABLE.json) |
| `lnp-r9` | 1 | lecteur-resolu → ln-postfach (ANKER-LECTEUR-V3-TABLE.json) |
| `dokument.offen` | 1 | statisch |
| `dokument.vorschau` | 1 | statisch |
| `dokument.dimensionen` | 1 | statisch |
| `dokument.empfaenger-waehlen` | 1 | statisch |
| `dokument.aktionen` | 1 | statisch |
| `dokument.pdf-ansehen` | 1 | statisch |
| `dokument.korrekturanfragen` | 1 | statisch |
| `lnb-postfach-dokument` | 1 | lecteur-resolu → bau-postfach.foto-hochladen (ANKER-LECTEUR-V3-TABLE.json) |
| `lnb-sakra-qualitaet` | 1 | statisch |
| `dokument.bearbeiten` | 1 | statisch |
| `lnwb-r2` | 1 | lecteur-resolu → lnw-bearbeiten (ANKER-LECTEUR-V3-TABLE.json) |
| `lnwb-r3` | 1 | lecteur-resolu → lnw-bearbeiten (ANKER-LECTEUR-V3-TABLE.json) |
| `ln-unterwegs-kopie` | 1 | statisch |
| `ln-unterwegs-gelesen-am` | 1 | statisch |
| `ln-unterwegs-geste` | 1 | statisch |
| `ln-unterwegs-bestaetigt` | 1 | statisch |
| `ln-unterwegs-reexamen` | 1 | statisch |
| `ln-postfach` | 1 | statisch |
| `dokument.schirm` | 1 | statisch |
| `ln-postfach.deckung-quote` | 1 | statisch |
| `ln-postfach.zutun` | 1 | statisch |
| `ln-postfach.anfrage` | 1 | statisch |
| `lnw.wahl` | 1 | statisch |
| `ln-postfach.unterschrift` | 1 | statisch |
| `ln-postfach.neu` | 1 | statisch |
| `ln-postfach.unterschriften` | 1 | statisch |
| `ln-postfach.zeitraum` | 1 | statisch |
| `ln-postfach.gruppe` | 1 | statisch |
| `ln-postfach.lage` | 1 | statisch |

## Manques

Aucune. Toutes les ancres citées par les 41 recettes et par les 678 lectures Drehbuch du domaine existent à 40211a70b.

Point d'attention pour la refonte : 25 noms lus par le Drehbuch (`lnb-tankbeleg`, `lnp-r*`, `lnw-vorbereitung-r*`, `lnwb-r*`, `lnb-akzeptieren`…) ne sont pas des `data-anker` mais des clés du vocabulaire lecteur ; ils ne tiennent que si leurs cibles (`ln.ln-management.tankbeleg-karte`, `ln-postfach`, `lnw.schirm`, `lnw-bearbeiten`, `ln-postfach.zeile`, `ln-postfach.zuordnen-form`, `ln-postfach.sichten`, `ln.ln-management.akzeptieren`, `ln.ln-management.datei-loeschen`, `bau-postfach.foto-hochladen`) gardent leur nom. Les ancres dynamiques et celles passées par prop (`Sec anker=`, `LnNachweisListe anker=`, `KpiKachel anker=`, `GeduldigesFeld ankerName=`) doivent conserver leur gabarit.

Méthode : extraction automatique (attribut, élément, garde de rendu immédiate + bloc `seg/tab/view===` englobant) ; la colonne Garde est heuristique, à relire au cas par cas.
