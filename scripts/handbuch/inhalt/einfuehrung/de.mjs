// Einführung Mitarbeiter, deutsche Fassung (24.09.2026).
// Regeln: « du » wie die App, kurze Sätze, keine Gedankenstriche, jede
// Funktion sagt zuerst, was der Mitarbeiter davon hat.
export default {
  lang: "de",
  sprachname: "Deutsch",
  ui: {
    einfuehrung: "Einführung",
    erinnerung: "Erinnerung",
    vorteil: "Dein Vorteil",
    merke: "Merke dir",
    inhalt: "Inhalt",
    bild: "Abb.",
    von: "von",
    tipp: "Tipp",
    sprachwahl: "Sprache dieser Anleitung",
    start: "Start am Montag, 5. Oktober 2026",
    druck: "Josan Bahnbetrieb · Mitarbeiter-App",
  },

  hero: {
    kicker: "Deine neue Josan-App",
    titel: "Alles für deine Arbeit. In deiner Sprache. Auf Handy und Computer.",
    lead: "Ab Montag, dem 5. Oktober, läuft deine Arbeit bei Josan über die App. Dein Plan, deine Stunden, dein Urlaub, deine Anträge: alles an einem Ort, jederzeit, auch am Wochenende. Du nutzt sie auf dem Handy oder am Computer, mit demselben Konto. Diese Anleitung beginnt bei der Installation und zeigt dir dann jeden Bildschirm, immer auf beiden Geräten nebeneinander. Und bei jedem Punkt steht, was du davon hast.",
  },

  geraete: { pc: "Computer", tel: "Handy" },

  gewinne: [
    ["Deine Sprache", "Deutsch, Türkçe, English, Français, Polski oder Română. Du wählst, die App spricht."],
    ["Handy und Computer", "Dieselbe App auf beiden Geräten, mit einem Konto. Was du am Handy machst, siehst du am Computer."],
    ["Deine Stunden sichtbar", "Du siehst selbst, wie viele Stunden du gearbeitet hast. Tag, Woche, Monat."],
    ["Dein Urlaub im Blick", "Anspruch, genommen, Rest. Antrag in einer Minute, direkt vom Handy."],
    ["Deine Sicherheit", "Notruf, Standort senden, Problem melden: mit einem Tipp."],
    ["Deine Stimme zählt", "Du sagst, wann du kannst und wann nicht. Die Disposition sieht es sofort."],
  ],

  // ---------------------------------------------------------------- Einführung
  kapitel: [
    {
      id: "installation",
      titel: "Schritt 1: die App installieren",
      intro: "Die App kommt nicht aus dem App Store. Du installierst sie direkt von <b>josan-cockpit.de/download</b>, in weniger als einer Minute. Das geht auf iPhone, Android, Windows und Mac. Danach aktualisiert sie sich von selbst.",
      bloecke: [
        {
          bilder: ["dl_start"],
          titel: "Die Seite öffnen und die Sprache wählen",
          text: [
            "Öffne im Browser die Adresse <b>josan-cockpit.de/download</b>. Den Link bekommst du auch per WhatsApp oder E-Mail.",
            "Oben rechts steht die Sprache der Seite. Tippe darauf und wähle deine Sprache. Die ganze Anleitung auf der Seite wechselt sofort, und das Anmelden danach erscheint auch in deiner Sprache.",
          ],
          vorteil: "Du liest jeden Schritt der Installation in deiner Sprache. Niemand muss dir am Telefon helfen.",
        },
        {
          bilder: ["dl_sprache"],
          titel: "Sechs Sprachen zur Wahl",
          text: [
            "Deutsch, Français, English, Türkçe, Polski, Română. Deine Wahl merkt sich das Gerät auch für den Anmeldebildschirm.",
          ],
        },
        {
          bilder: ["dl_geraete"],
          titel: "Dein Gerät wählen",
          text: [
            "Unter <b>Wähle dein Gerät</b> stehen vier Karten: iPhone und iPad, Android, Windows und Mac. Die Seite erkennt dein Gerät und markiert es mit <b>Dein Gerät</b>.",
            "Jede Version öffnet dieselbe App mit deinem Konto. Du kannst sie auf dem Handy <b>und</b> auf dem Computer installieren.",
          ],
          vorteil: "Du arbeitest, wo es für dich passt: unterwegs auf dem Handy, zu Hause am großen Bildschirm.",
        },
        {
          bilder: ["dl_ios"],
          titel: "iPhone: drei Fingertipps",
          text: [
            "1. Die Seite in <b>Safari</b> öffnen. 2. Auf das <b>Teilen</b>-Symbol tippen (unten in der Leiste). 3. <b>Zum Home-Bildschirm</b> wählen, dann <b>Hinzufügen</b>.",
            "Wichtig: öffne die App danach immer über das neue Symbol auf dem Home-Bildschirm. Nur so kommen die Benachrichtigungen an.",
          ],
        },
        {
          bilder: ["dl_android"],
          titel: "Android: ein Tipp",
          text: [
            "1. Die Seite in <b>Chrome</b> öffnen. 2. Auf <b>App installieren</b> tippen. Erscheint kein Fenster: oben rechts auf <b>⋮</b>, dann <b>App installieren</b>. 3. Mit <b>Installieren</b> bestätigen.",
            "Hast du den Link in WhatsApp geöffnet? Dann zuerst über <b>⋮</b> die Seite in Chrome öffnen.",
          ],
        },
        {
          bilder: ["dl_windows"],
          titel: "Windows-Computer",
          text: [
            "1. Auf <b>Programm herunterladen</b> klicken. 2. Die Datei <b>JosanCockpit-Setup.exe</b> öffnen. Warnt Windows, auf <b>Weitere Informationen</b> und dann <b>Trotzdem ausführen</b> klicken. 3. Fertig: Josan Cockpit liegt im Startmenü und auf dem Desktop.",
            "Ohne Datei geht es auch: in Edge oder Chrome auf <b>Als Web-App installieren</b> klicken.",
          ],
        },
        {
          bilder: ["dl_mac"],
          titel: "Mac",
          text: [
            "In Chrome oder Edge: auf <b>Mac-App installieren</b> klicken und mit <b>Installieren</b> bestätigen. In Safari: Menü <b>Ablage</b>, dann <b>Zum Dock hinzufügen</b>.",
          ],
        },
        {
          bilder: ["dl_danach"],
          titel: "Nach der Installation",
          text: [
            "Deine Zugangsdaten (E-Mail und Passwort) bekommst du von Josan per E-Mail. Beim ersten Start fragt die App, ob sie <b>Benachrichtigungen</b> senden darf: tippe auf <b>Erlauben</b>, sonst erfährst du nichts von neuen Schichten.",
            "Updates musst du nie installieren. Jede neue Version kommt von selbst, auf allen Geräten.",
          ],
          vorteil: "Einmal installiert, immer aktuell. Kein Update, kein Store, keine Kosten, keine Werbung.",
        },
        {
          bilder: ["dl_teilen"],
          titel: "Auf einem zweiten Gerät installieren",
          text: [
            "Unten auf der Seite steht ein QR-Code. Scanne ihn mit der Handykamera, und die Seite öffnet sich auf dem Handy. So installierst du die App in einer Minute auch auf dem zweiten Gerät.",
          ],
        },
      ],
    },
    {
      id: "sprache",
      titel: "Schritt 2: deine Sprache",
      intro: "Die App spricht sechs Sprachen. Du musst nichts auf Deutsch lesen, wenn du nicht willst. Jeder Knopf, jede Nachricht, jede Erinnerung erscheint in der Sprache, die du wählst.",
      bloecke: [
        {
          bilder: ["willkommen_sprache"],
          titel: "Beim ersten Öffnen: Deine Sprache",
          text: [
            "Wenn du die App zum ersten Mal öffnest, begrüßt sie dich mit deinem Namen. Ganz oben steht <b>Deine Sprache</b> mit sechs Feldern: DE Deutsch, FR Français, GB English, TR Türkçe, PL Polski, RO Română.",
            "Tippe auf deine Sprache. Die ganze App wechselt sofort. Dann trägst du deinen Geburtstag ein und tippst auf <b>Weiter</b>.",
          ],
          vorteil: "Du verstehst jede Schicht, jede Änderung und jede Nachricht genau. Kein Raten, keine Missverständnisse auf der Baustelle.",
        },
        {
          bilder: ["de__plan", "tr__plan", "en__plan"],
          fremd: true,
          titel: "Dieselbe App, drei Sprachen",
          text: [
            "Hier siehst du denselben Plan auf Deutsch, Türkisch und Englisch. Alles ist gleich: dieselbe Schicht, dieselben Knöpfe, dieselben Farben. Nur die Sprache ändert sich.",
            "Deine Kollegen können eine andere Sprache wählen als du. Jeder liest die App so, wie er sie am besten versteht.",
          ],
        },
        {
          bilder: ["sprache"],
          titel: "Später ändern: im Profil",
          text: [
            "Du kannst die Sprache jederzeit ändern. Unten auf <b>Profil</b> tippen, nach unten scrollen bis <b>Sprache, Geburtstag & Notfallkontakt</b>. Im Feld <b>Sprache der App</b> wählst du deine Sprache.",
            "Die Sprache wird in deinem Konto gespeichert. Wenn du ein neues Handy bekommst, ist deine Sprache schon da.",
          ],
          vorteil: "Einmal gewählt, immer richtig. Auf jedem Handy und jedem Computer, auf dem du dich anmeldest.",
        },
        {
          bilder: ["kopf_sprache"],
          titel: "Am Computer: auch oben in der Leiste",
          text: [
            "Am Computer ist mehr Platz. Dort steht die Sprache zusätzlich ganz oben in der Leiste, neben der Suche. Ein Klick genügt.",
          ],
        },
      ],
    },
    {
      id: "start",
      titel: "Anmelden und startklar machen",
      intro: "Zwei Minuten beim ersten Mal. Danach öffnest du die App wie jede andere.",
      bloecke: [
        {
          bilder: ["login"],
          titel: "Anmelden",
          text: [
            "Oben rechts wählst du schon hier deine Sprache. Dann bleibt <b>Mitarbeiter</b> ausgewählt. Du gibst deine E-Mail und dein Passwort ein und tippst auf <b>Anmelden</b>.",
            "Passwort vergessen? Tippe auf <b>Passwort vergessen?</b>. Du bekommst eine E-Mail zum Zurücksetzen.",
          ],
        },
        {
          bilder: ["willkommen_2"],
          titel: "Notfallkontakt eintragen",
          text: [
            "Im zweiten Schritt trägst du eine Person ein, die wir im Notfall anrufen: zum Beispiel Ehepartner oder Eltern. Dann tippst du auf <b>Los geht's!</b>.",
            "Diesen Kontakt sehen nur Geschäftsführung, Einsatzleitung und Administrator. Deine Kollegen sehen ihn nicht.",
          ],
          vorteil: "Wenn dir auf der Baustelle etwas passiert, wissen wir sofort, wen wir informieren.",
        },
        {
          bilder: ["schrift"],
          titel: "Schrift größer oder kleiner",
          text: [
            "Im <b>Profil</b>, Bereich <b>Anzeige</b>, findest du <b>–</b> und <b>+</b> mit der Prozentzahl. Damit machst du die Schrift größer, zum Beispiel wenn du draußen in der Sonne liest. Darunter wählst du die Schriftart und <b>Hell oder dunkel</b> für die Nacht.",
          ],
          vorteil: "Du liest bequem, ohne Brille suchen zu müssen. Diese Einstellung gilt nur für dieses Gerät.",
        },
        {
          bilder: ["tabbar"],
          titel: "Sechs Reiter, unten am Bildschirm",
          text: [
            "<b>Plan</b>: deine Schichten. <b>Stunden</b>: deine gearbeiteten Stunden und dein Urlaub. <b>Chat</b>: dein Team und das Büro. <b>Material</b>: was du bei dir hast. <b>Anträge</b>: Urlaub, Krankmeldung, Kraftstoff und mehr. <b>Profil</b>: deine Daten und Einstellungen.",
            "Eine rote Zahl auf einem Reiter bedeutet: dort wartet etwas auf dich.",
          ],
        },
      ],
    },
    {
      id: "plan",
      titel: "Plan: deine Woche",
      intro: "Der wichtigste Reiter. Hier siehst du, wann und wo du arbeitest, mit wem, und was du mitbringen musst.",
      bloecke: [
        {
          bilder: ["plan"],
          titel: "Die nächste Schicht auf einen Blick",
          text: [
            "Oben steht rot, was fehlt, zum Beispiel ein Leistungsnachweis. Darunter wählst du die Woche. Die große rote Karte zeigt deine <b>nächste Schicht</b>: wie lange noch, Baustelle, Uhrzeit, Funktion und was du bereitlegen musst.",
            "Mit <b>Wecker laden (.ics)</b> kommt die Schicht in den Kalender deines Handys, mit Erinnerung 3 Tage, 1 Tag und 2 Stunden vorher. Darunter stehen dein Startpunkt und deine freien Tage.",
          ],
          vorteil: "Du verpasst keine Schicht mehr. Dein Handy erinnert dich rechtzeitig, auch wenn die App geschlossen ist.",
        },
        {
          bilder: ["schicht_karte"],
          titel: "Eine Schicht, alle Infos",
          text: [
            "Jede Schicht hat eine Karte: Baustelle und Uhrzeit, deine Funktion (zum Beispiel 100 SI), der Kunde, der <b>Treffpunkt</b> und der <b>Ansprechpartner</b> vor Ort mit Telefonnummer. Du siehst auch, wer Sakra ist und mit wem du arbeitest.",
          ],
          vorteil: "Du weißt vorher genau, wo du hinmusst und wen du anrufst. Kein Suchen am Morgen.",
        },
        {
          bilder: ["bestaetigung"],
          titel: "Schicht bestätigen",
          text: [
            "Unter jeder Schicht stehen zwei Knöpfe: <b>bestätigt</b> und <b>Ablehnen</b>. Tippe auf bestätigt, wenn du kommst. Unten erscheint dann grün <b>Plan bestätigt · danke</b>.",
            "Sind mehrere Tage offen, tippst du unten einmal auf <b>Wochenplan bestätigen</b> und alle Tage sind erledigt.",
            "Ändert die Einsatzleitung später die Uhrzeit oder den Ort, fragt die App dich noch einmal. Dann steht dort <b>Geänderte Schichten bitte neu bestätigen</b>.",
          ],
          vorteil: "Die Einsatzleitung weiß, dass sie mit dir rechnen kann. Du bekommst keine Anrufe mehr zum Nachfragen.",
        },
        {
          bilder: ["schicht_ablehnen"],
          titel: "Ablehnen, mit Grund",
          text: [
            "Kannst du nicht? Tippe auf <b>Ablehnen</b>. Die App fragt nach dem <b>Grund</b>. Schreib kurz, warum. Bist du noch nicht sicher, tippe auf <b>Noch unsicher</b>.",
            "Ohne Grund kann die Einsatzleitung keinen passenden Ersatz suchen. Mit Grund geht es schnell.",
          ],
          vorteil: "Du sagst ehrlich Bescheid, früh genug, ohne Diskussion am Telefon. Das ist fair für dich und für deine Kollegen.",
        },
        {
          bilder: ["route"],
          titel: "Route und Anruf mit einem Tipp",
          text: [
            "<b>Route</b> öffnet die Karte deines Handys mit dem Weg zum Treffpunkt. <b>Ansprechpartner</b> ruft die Person vor Ort direkt an.",
          ],
          vorteil: "Du findest den Treffpunkt sofort, auch bei einer neuen Baustelle.",
        },
        {
          bilder: ["psa", "sicherheit"],
          titel: "PSA und Sicherheit",
          text: [
            "<b>PSA & Kleidung</b> zeigt, was du für diese Funktion brauchst: Warnkleidung, S3-Schuhe, Ausweis, Helm, Funkgerät und mehr. Hake ab, was du dabei hast, und bestätige <b>PSA vollständig</b>.",
            "<b>Sicherheit</b> zeigt die wichtigsten Regeln für die Baustelle. Lies sie vor jeder neuen Baustelle.",
          ],
          vorteil: "Du vergisst nichts zu Hause. Und du kommst sicher wieder heim.",
        },
        {
          bilder: ["zeiten_erfassen"],
          titel: "Echte Zeiten eintragen",
          text: [
            "Hast du früher angefangen oder länger gearbeitet? Tippe auf <b>Zeiten erfassen</b>, trag Beginn und Ende ein und tippe auf <b>speichern</b>. Die App zeigt die <b>Differenz</b> zum Plan. Die Einsatzleitung prüft sie.",
          ],
          vorteil: "Jede Minute, die du wirklich gearbeitet hast, ist festgehalten. Schwarz auf weiß, von dir selbst eingetragen.",
        },
        {
          bilder: ["problem_melden", "kann_nicht"],
          titel: "Problem melden oder absagen",
          text: [
            "<b>Problem auf dieser Baustelle melden</b>: Sicherungsmaterial defekt, Zufahrt blockiert, Kollege nicht da. Schreib es auf und tippe auf <b>Jetzt melden</b>. Die Meldung geht sofort an die Einsatzleitung, mit Baustelle und Datum.",
            "<b>Kann nicht</b>: wenn du eine bestätigte Schicht doch nicht halten kannst. Die Einsatzleitung plant sofort um.",
          ],
          vorteil: "Du bist nicht allein mit einem Problem. Das Büro weiß es in derselben Sekunde.",
        },
        {
          bilder: ["notfall"],
          titel: "Notfall",
          text: [
            "Ganz unten im Plan steht der Notfall-Bereich: <b>112</b> anrufen, <b>Geschäftsführung anrufen</b> und <b>Meinen Standort senden</b>. Der Standort geht direkt an die Einsatzleitung.",
          ],
          vorteil: "Im Ernstfall musst du keine Nummer suchen. Ein Tipp, und Hilfe weiß, wo du bist.",
        },
      ],
    },
    {
      id: "glocke",
      titel: "Glocke und Suche",
      intro: "Oben rechts die Glocke, oben links die Lupe.",
      bloecke: [
        {
          bilder: ["glocke"],
          titel: "Benachrichtigungen",
          text: [
            "Die Glocke sammelt alles, was dich betrifft: neue Schicht, geänderte Schicht, Material zurückgeben, Leistungsnachweis abgelehnt, Tankbeleg fehlt. Ganz oben steht <b>Als Nächstes</b>: das Wichtigste zuerst. Ein Tipp öffnet den richtigen Bildschirm.",
          ],
          vorteil: "Du musst nicht suchen, was zu tun ist. Die App sagt es dir, in der richtigen Reihenfolge.",
        },
        {
          bilder: ["suche"],
          titel: "Suchen",
          text: [
            "Die Lupe durchsucht deine Schichten, Baustellen und Anträge. Einfach ein Wort eintippen, zum Beispiel den Namen einer Baustelle.",
          ],
        },
      ],
    },
    {
      id: "stunden",
      titel: "Stunden: was du gearbeitet hast",
      intro: "Hier siehst du deine Netto-Stunden, also ohne Pausen, und deinen Urlaub.",
      bloecke: [
        {
          bilder: ["stunden", "stunden_monat"],
          titel: "Tag, Woche, Monat",
          text: [
            "Oben steht die Summe des Monats. Darunter wählst du <b>Tag</b>, <b>Woche</b> oder <b>Monat</b>. Der Verlauf zeigt jede Woche mit Zahl der Einsätze und Stunden. Die Balken zeigen, ob deine Auslastung steigt oder fällt.",
            "Stornierte Schichten und unbezahlte Ausfälle zählen nicht mit.",
          ],
          vorteil: "Du kannst deine Stunden jederzeit selbst nachprüfen. Keine Überraschung am Monatsende.",
        },
        {
          bilder: ["stunden_urlaub"],
          titel: "Urlaub und Stundenkonto",
          text: [
            "Unten steht dein <b>Urlaubsanspruch</b> für das Jahr, wie viele Tage du <b>genommen</b> hast und wie viel <b>Resturlaub</b> noch da ist.",
            "Wichtig: Resturlaub aus dem Vorjahr verfällt am <b>30. März</b>. Plane ihn rechtzeitig.",
          ],
          vorteil: "Du siehst deinen Urlaub, bevor du fragst. Und kein Urlaubstag geht dir aus Versehen verloren.",
        },
      ],
    },
    {
      id: "chat",
      titel: "Chat: dein Team und das Büro",
      intro: "Zwei Bereiche: <b>Schichten</b> für dein Team auf der Baustelle, <b>Disposition</b> für das Büro.",
      bloecke: [
        {
          bilder: ["chat"],
          titel: "Schwarzes Brett und Abteilungen",
          text: [
            "Oben hängt das <b>Schwarze Brett</b> mit wichtigen Nachrichten der Firma, zum Beispiel eine neue Frist oder eine Betriebsversammlung. Tippe auf <b>gelesen & verstanden</b>, wenn du es gelesen hast.",
            "Darunter: <b>An eine Abteilung schreiben</b>. Deine Frage geht direkt an die richtige Stelle: Einsatzleitung, Lohnbuchhaltung, Kraftstoff, Materialwirtschaft und weitere.",
          ],
          vorteil: "Deine Frage landet bei der richtigen Person, schriftlich. Nichts geht verloren, und du musst nicht fünfmal anrufen.",
        },
        {
          bilder: ["chat_dispo"],
          titel: "Nachrichten an die Disposition",
          text: [
            "Im Bereich <b>Disposition</b> liest du, was das Büro dir schreibt, und antwortest direkt unten im Feld.",
          ],
        },
      ],
    },
    {
      id: "material",
      titel: "Material: was du bei dir hast",
      intro: "Warnsysteme, Handlampen, Funkgeräte: alles hat einen QR-Code.",
      bloecke: [
        {
          bilder: ["material"],
          titel: "Alles im Blick",
          text: [
            "Oben der große Knopf <b>QR-Code scannen</b>: beim Mitnehmen und beim Zurückbringen. Darunter siehst du, wie viele Teile bei dir sind und auf welcher Baustelle. Jede Karte zeigt ein Teil, seit wann du es hast und ob die Rückgabe geprüft wird.",
          ],
          vorteil: "Du weißt jederzeit, was noch bei dir ist. Und du kannst beweisen, dass du etwas zurückgegeben hast.",
        },
        {
          bilder: ["material_scan"],
          titel: "Scannen",
          text: [
            "Am einfachsten scannst du den QR-Code mit der normalen Kamera deines Handys. Sie öffnet die App direkt beim richtigen Teil. Geht das nicht, tippst du den Code ein, der unter dem QR steht.",
          ],
        },
      ],
    },
    {
      id: "antraege",
      titel: "Anträge: alles vom Handy",
      intro: "Kein Papier, kein Weg ins Büro. Jeder Antrag hat sein eigenes Feld.",
      bloecke: [
        {
          bilder: ["antr"],
          titel: "Deine Anträge",
          text: [
            "<b>Kraftstoff</b>, <b>Leistungsnachweise</b> (wenn du Sakra bist), <b>Urlaub</b>, <b>Krankmeldung</b>, <b>Gespräch</b>, <b>Sonstiger Antrag</b>, <b>Schicht-Tausch</b>, <b>Vorschuss</b> und <b>Check-in</b>. Unten siehst du deine Anträge und ihren Stand.",
          ],
          vorteil: "Du siehst jederzeit, ob dein Antrag angekommen ist, genehmigt oder abgelehnt, und warum.",
        },
        {
          bilder: ["antrag_urlaub"],
          titel: "Urlaub",
          text: [
            "Art wählen, <b>von</b> und <b>bis</b> eintragen, eine Anmerkung wenn du willst, dann <b>Senden</b>. Du kannst auch ein Dokument anhängen, zum Beispiel eine Buchung.",
          ],
          vorteil: "Urlaub beantragen dauert eine Minute. Die Antwort kommt in die App.",
        },
        {
          bilder: ["antrag_krank"],
          titel: "Krankmeldung",
          text: [
            "Krank ab wann, voraussichtlich bis wann. Die AU-Bescheinigung fotografierst du einfach. Die Meldung geht direkt an die Disposition. Nach der Bestätigung stehst du im Plan automatisch als abwesend. Die AU kannst du auch später nachreichen.",
          ],
          vorteil: "Wenn es dir schlecht geht, reicht ein Foto vom Bett aus. Kein Weg ins Büro.",
        },
        {
          bilder: ["antrag_kraftstoff"],
          titel: "Kraftstoff",
          text: [
            "Unter <b>Meine Anfragen</b> siehst du dein Kraftstoff-Konto und jede Fahrt mit Strecke, Kilometern und dem Betrag, der vorgeschlagen wird. Mit <b>Neue Anfrage</b> stellst du eine neue. Bei einer Ablehnung steht der Grund dabei.",
          ],
          vorteil: "Deine Fahrten werden sauber berechnet und du siehst jeden Schritt. Ohne Zettelwirtschaft.",
        },
        {
          bilder: ["antrag_vorschuss", "antrag_tausch"],
          titel: "Vorschuss und Schicht-Tausch",
          text: [
            "<b>Vorschuss</b>: Betrag und Grund eintragen. Der Antrag geht an Lohnbuchhaltung und Geschäftsführung.",
            "<b>Schicht-Tausch</b>: Schicht wählen, Kollegen wählen, Grund schreiben. Zuerst sagt dein Kollege zu, dann entscheidet die Einsatzleitung.",
          ],
          vorteil: "Du regelst Geld und Termine direkt und diskret, ohne vor allen fragen zu müssen.",
        },
        {
          bilder: ["antrag_checkin"],
          titel: "Check-in: Ich bin vor Ort",
          text: [
            "Bist du an der Baustelle angekommen, tippe bei deiner Schicht auf <b>Ich bin vor Ort</b>. Die Uhrzeit wird gespeichert.",
          ],
          vorteil: "Deine Pünktlichkeit ist festgehalten. Niemand kann sagen, du warst nicht da.",
        },
        {
          bilder: ["antrag_sonstige", "antrag_gespraech"],
          titel: "Sonstiger Antrag und Gespräch",
          text: [
            "<b>Sonstiger Antrag</b>: für alles andere, zum Beispiel eine fehlende Arbeitshose. Er geht an deinen Teamleiter, die Antwort liest du unter Anträge.",
            "<b>Gespräch</b>: du möchtest persönlich sprechen? Schreib das Thema und deinen Wunschtermin.",
          ],
          vorteil: "Jedes Anliegen hat einen Weg. Und du bekommst immer eine Antwort, auch eine Ablehnung mit Begründung.",
        },
      ],
    },
    {
      id: "profil",
      titel: "Profil: deine Daten",
      intro: "Hier pflegst du, was die Firma über dich wissen muss. Und du stellst die App für dich ein.",
      bloecke: [
        {
          bilder: ["profil"],
          titel: "Foto und Lohnabrechnungen",
          text: [
            "Lade ein Foto hoch. Deine Kollegen sehen es im Team-Chat. Unter <b>Meine Lohnabrechnungen</b> findest du deine Abrechnungen, sobald das Büro sie bereitstellt.",
          ],
          vorteil: "Deine Lohnabrechnung ist auf dem Handy, jederzeit. Kein Papier, das verloren geht.",
        },
        {
          bilder: ["profil_daten", "profil_nachweise"],
          titel: "Adresse, Telefon, Nachweise",
          text: [
            "Unter <b>Meine Daten</b> änderst du selbst deinen Startpunkt (deine Adresse) und dein Telefon. Die Adresse ist auch die Grundlage für die Kraftstoff-Berechnung.",
            "Unter <b>Meine Nachweise</b> trägst du Sehtest, Tauglichkeit und andere Nachweise mit Ablaufdatum ein. Die Disposition wird 30 Tage vor Ablauf automatisch gewarnt.",
          ],
          vorteil: "Deine Nachweise laufen nicht mehr unbemerkt ab. Du wirst nicht plötzlich von einer Baustelle genommen.",
        },
        {
          bilder: ["profil_verfuegbarkeit", "profil_push"],
          titel: "Verfügbarkeit und Benachrichtigungen",
          text: [
            "<b>Meine Verfügbarkeit</b> zeigt die nächsten drei Wochen. Tippe auf einen Tag zum Wechseln: frei, <b>+</b> möchte gern arbeiten, <b>×</b> nicht verfügbar. Die Disposition sieht das live bei der Planung. Das ersetzt keinen Urlaubsantrag.",
            "<b>Benachrichtigungen aktivieren</b>: dann meldet sich dein Handy bei jeder neuen oder geänderten Schicht, auch wenn die App geschlossen ist. Bitte unbedingt einschalten.",
          ],
          vorteil: "Du möchtest mehr arbeiten? Zeig es mit einem Tipp. Du brauchst einen Tag frei? Die Disposition weiß es, bevor sie plant.",
        },
        {
          bilder: ["profil_passwort"],
          titel: "Passwort und Fahrzeug",
          text: [
            "Hier änderst du dein Passwort (mindestens 6 Zeichen). Fährst du ein Firmenfahrzeug, findest du es unter <b>Mein Fahrzeug</b>, mit Rückgabe, Panne melden und Fahrzeug anfragen.",
          ],
        },
      ],
    },
  ],

  schluss: {
    titel: "Deine Checkliste für Montag",
    punkte: [
      "Sprache gewählt",
      "Geburtstag und Notfallkontakt eingetragen",
      "Benachrichtigungen aktiviert",
      "Adresse und Telefon im Profil geprüft",
      "Nächste Woche im Plan bestätigt",
      "Schriftgröße so eingestellt, dass du gut lesen kannst",
    ],
    text: "Fragen? Schreib im Chat an die Einsatzleitung. Oder sprich deinen Teamleiter an. Wir helfen dir gern beim Start.",
  },

  // ---------------------------------------------------------------- Erinnerungen
  erinnerungen: [
    {
      tag: "Montag, 28.09.",
      titel: "Installiere die App",
      lead: "In einer Woche geht es los. Heute nur eine Sache: installiere die App auf deinem Handy. Und wenn du einen Computer hast, auch dort.",
      schritte: [
        ["dl_start", "Öffne <b>josan-cockpit.de/download</b> und wähle oben rechts deine Sprache."],
        ["dl_geraete", "Wähle dein Gerät: iPhone, Android, Windows oder Mac. Die Seite zeigt jeden Schritt."],
        ["dl_danach", "Mit den Zugangsdaten aus der E-Mail anmelden und <b>Benachrichtigungen erlauben</b>."],
      ],
      vorteil: "Eine App, ein Konto, zwei Geräte. Unterwegs auf dem Handy, zu Hause am Computer. Kein Store, keine Kosten, Updates kommen von selbst.",
      merke: "iPhone: die Seite in <b>Safari</b> öffnen. Android: in <b>Chrome</b>. Aus WhatsApp geöffnet? Erst im Browser öffnen.",
    },
    {
      tag: "Dienstag, 29.09.",
      titel: "Wähle deine Sprache",
      lead: "Die App spricht Deutsch, Türkçe, English, Français, Polski und Română. Heute: such dir deine Sprache aus.",
      schritte: [
        ["willkommen_sprache", "Beim ersten Öffnen zeigt die App <b>Deine Sprache</b>. Tippe auf deine Sprache."],
        ["sprache", "Später änderst du sie unter <b>Profil</b>, im Feld <b>Sprache der App</b>."],
      ],
      vergleich: true,
      vorteil: "Du verstehst jede Schicht und jede Nachricht genau, ohne Übersetzen, ohne Nachfragen.",
      merke: "Die Sprache gehört zu deinem Konto. Sie gilt auf dem Handy und am Computer, und auf jedem neuen Gerät.",
    },
    {
      tag: "Mittwoch, 30.09.",
      titel: "Schicht bestätigen in zwei Sekunden",
      lead: "Jede Schicht bekommt eine Antwort von dir: bestätigt oder abgelehnt. Das ist die wichtigste Gewohnheit in der App.",
      schritte: [
        ["bestaetigung", "Unter jeder Schicht: <b>bestätigt</b> oder <b>Ablehnen</b>."],
        ["schicht_ablehnen", "Beim Ablehnen schreibst du kurz den <b>Grund</b>. Nicht sicher? <b>Noch unsicher</b>."],
      ],
      vorteil: "Die Einsatzleitung plant mit dir, statt dich anzurufen. Und wer früh absagt, bekommt fair Ersatz, ohne Stress.",
      merke: "Mehrere Tage offen? Unten <b>Wochenplan bestätigen</b> tippen, fertig. Wird eine Schicht geändert, fragt die App dich noch einmal.",
    },
    {
      tag: "Donnerstag, 01.10.",
      titel: "Deine Zeit, deine Sicherheit",
      lead: "Auf der Baustelle zählen zwei Dinge: dass deine Stunden stimmen und dass du sicher bist. Beides geht mit einem Tipp.",
      schritte: [
        ["zeiten_erfassen", "Länger gearbeitet? <b>Zeiten erfassen</b>, Beginn und Ende, <b>speichern</b>."],
        ["problem_melden", "Etwas stimmt nicht? <b>Problem auf dieser Baustelle melden</b>. Die Einsatzleitung weiß es sofort."],
        ["notfall", "Ganz unten im Plan: <b>112</b>, Geschäftsführung anrufen, <b>Meinen Standort senden</b>."],
      ],
      vorteil: "Jede Minute, die du arbeitest, steht in der App. Und im Notfall weiß Hilfe sofort, wo du bist.",
      merke: "Vor jeder neuen Baustelle: <b>PSA & Kleidung</b> und <b>Sicherheit</b> in der Schicht öffnen.",
    },
    {
      tag: "Freitag, 02.10.",
      titel: "Anträge ohne Papier. Montag geht es los",
      lead: "Urlaub, Krankmeldung, Kraftstoff, Vorschuss: alles geht jetzt vom Handy oder vom Computer. Und am Montag startet die App für alle.",
      schritte: [
        ["antr", "Reiter <b>Anträge</b>: für jedes Anliegen ein Feld."],
        ["antrag_urlaub", "Urlaub: von, bis, <b>Senden</b>. Eine Minute. Krank? Foto der AU, <b>Senden</b>."],
        ["profil_push", "Im <b>Profil</b>: <b>Benachrichtigungen aktivieren</b>. Dann verpasst du keine Schicht."],
      ],
      vorteil: "Kein Warten, kein Nachlaufen, kein Weg ins Büro. Die Antwort kommt in die App, mit Begründung.",
      merke: "Ab Montag, 5. Oktober, kommen Plan und Änderungen nur noch über die App. Fragen? Schreib im Chat an die Einsatzleitung.",
    },
  ],
};
