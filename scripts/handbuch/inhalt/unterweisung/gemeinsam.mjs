// ============================================================
//  Unterweisungen — le tronc commun des quatorze documents.
//
//  Ce que tout profil doit entendre, quel que soit son metier : pourquoi ce
//  document existe, comment on entre dans l'application, ce que la maison
//  garde comme donnees, ou va une question, et ce qu'un manquement coute.
//  Le reste (les gestes du metier) vient du fichier du profil.
//
//  REGLE DE REDACTION (le propriétaire, 21.08.2026) : aucun tiret cadratin, aucune
//  liste a « - » dans le texte allemand. Ponctuation classique.
// ============================================================

export const HAUS = {
  firma: "Josan GmbH, Josan-Bahnbetrieb",
  // 11.09.2026, le propriétaire : l'Unterweisung est menee par l'Administrator,
  // pas par la Geschaftsfuhrung. Ce champ nourrit la derniere page des
  // quinze documents, ligne « Unterweisung durchgefuhrt von ».
  unterweiser: "Administrator",
};

// Delais de la MAISON, pas de l'application. L'app relance, elle ne bloque
// pas : ces valeurs sont une decision d'entreprise et se changent ici.
// Un profil peut les surcharger par `fristenWerte`.
export const FRISTEN_STANDARD = {
  bestaetigung: "spätestens 48 Stunden nach Erhalt des Plans, bei kurzfristiger Planung noch am selben Tag",
  istZeiten: "am Ende der Schicht, spätestens am nächsten Tag",
  ln: "innerhalb von 2 Werktagen nach dem Ende des Leistungszeitraums",
  tankbeleg: "innerhalb von 3 Tagen nach dem Tanken",
  krank: "vor Schichtbeginn, ohne Verzug",
  au: "spätestens am vierten Kalendertag der Krankheit (§ 5 EFZG)",
  urlaub: "in der Regel 4 Wochen vorher, bei geplanten Einsätzen früher",
  material: "Rückgabe am Ende des Einsatzes, Schaden oder Verlust sofort",
  aushang: "Lesebestätigung noch am Tag, an dem der Aushang erscheint",
  anfrage: "jede Anfrage eines Mitarbeiters wird am selben Arbeitstag beantwortet",
  aufgabe: "eine zugewiesene Aufgabe bekommt am selben Tag ein Datum",
};

export function GEMEINSAM(P, F, H) {
  const { p, lead, pts, check, att, ok, info, bq, tableau, tel, breit, schritte } = H;
  const amTelefon = P.geraet === "Telefon";

  /* ---------------- 1. Zweck ---------------- */
  const zweck =
    lead(P.mission) +
    tableau(["Punkt", "Regelung"], [
      ["**Für wen**", P.gilt],
      ["**Ab wann**", "ab dem Tag der Unterschrift, für jede Arbeit, die danach in der App entsteht."],
      ["**Wie oft**", "einmal im Jahr, und zusätzlich, wenn sich die App wesentlich ändert."],
      // Une Fern-Unterweisung ne se signe pas : la preuve est la liste des
      // participants, plus la confirmation dans l'app.
      ["**Nachweis**", P.fernUnterweisung
        ? "die Teilnehmerliste am Ende dieses Hefts, dazu die Bestätigung „gelesen & verstanden“ am Schwarzen Brett der App."
        : "die Unterschriftenliste am Ende dieses Hefts, dazu die Bestätigung „gelesen & verstanden“ am Schwarzen Brett der App."],
      ["**Was sie nicht ersetzt**", "den Arbeitsvertrag, die Sicherheitsunterweisung der Baustelle und die Regeln des Auftraggebers."],
      ["**Zugehöriges Handbuch**", "das ausführliche Handbuch deines Profils erklärt jeden Bildschirm. Dieses Heft nennt nur die Pflichten."],
    ]) +
    info("Kurz gesagt", p("Was in der App steht, gilt. Was nicht in der App steht, hat für die Planung, für die Abrechnung und für den Lohn nie stattgefunden. Deshalb ist jede Meldung, die hier verlangt wird, Teil deiner Arbeit und nicht Verwaltungskram nebenbei."));

  /* ---------------- 2. Zugang ---------------- */
  const zugangSchritte = amTelefon
    ? [
      { t: "Adresse öffnen", d: "die Adresse der App im Browser deines Telefons, dann auf den Startbildschirm legen." },
      { t: "Reiter Mitarbeiter wählen", d: "der zweite Reiter, Disposition, gehört dem Büro." },
      { t: "E-Mail und Passwort eingeben", d: "die E-Mail, die im Betrieb hinterlegt ist. Beim ersten Mal vergibst du dein eigenes Passwort." },
      { t: "Anmelden", d: "danach bleibst du auf deinem Telefon angemeldet." },
      { t: "Sprache prüfen", d: "oben rechts. Die App spricht sechs Sprachen, die Planung sieht trotzdem deutsch." },
    ]
    : [
      { t: "Adresse öffnen", d: "die Adresse der App im Browser deines Arbeitsrechners." },
      { t: "Reiter Disposition wählen", d: "der Reiter Mitarbeiter führt in die Ansicht der Baustelle." },
      { t: "E-Mail und Passwort eingeben", d: "dein persönlicher Zugang, niemals ein geteilter Bürozugang." },
      { t: "Anmelden", d: "die App öffnet den Startbildschirm deines Profils." },
      { t: "Bildschirm sperren", d: "wenn du den Platz verlässt. Auf deinem Bildschirm stehen Daten anderer Menschen." },
    ];

  const zugang =
    p(amTelefon
      ? "Die App läuft im Browser deines Telefons. Du brauchst keine Installation aus einem Store, du öffnest die Adresse, die du von der Verwaltung bekommen hast."
      : "Die App läuft im Browser. Dein Zugang ist persönlich und an deine Rolle gebunden: er öffnet genau die Bildschirme, die zu deiner Aufgabe gehören, und keinen anderen.") +
    (amTelefon
      ? tel(["uw__login", "Der Anmeldebildschirm auf dem Telefon. Oben rechts stellst du deine Sprache ein."])
      : breit("login__de", "Der Anmeldebildschirm. Für das Büro gilt der Reiter **Disposition**.")) +
    schritte(zugangSchritte) +
    att("Dein Zugang ist deine Unterschrift", pts([
      "Gib dein Passwort niemandem, auch keinem Kollegen und keinem Vorgesetzten. Wer sich mit deinem Zugang anmeldet, handelt in deinem Namen.",
      "Jede Eingabe wird mit deinem Namen und der Uhrzeit protokolliert. Das Protokoll ist einsehbar für die Geschäftsführung, die Teamleitung und den Administrator.",
      amTelefon
        ? "Sichere dein Telefon mit Code, Fingerabdruck oder Gesicht. Verlust oder Diebstahl meldest du sofort der Verwaltung, damit der Zugang gesperrt wird."
        : "Sperre den Bildschirm, wenn du den Arbeitsplatz verlässt, und melde dich auf fremden Geräten wieder ab.",
      "Passwort vergessen: „Passwort vergessen?“ auf dem Anmeldebildschirm, du bekommst eine E-Mail. Frage nie einen Kollegen nach seinem Zugang.",
    ])) +
    (amTelefon
      ? ok("Ohne Netz geht es weiter", p("Die App funktioniert auch ohne Empfang. Was du eingibst, wird gespeichert und geht raus, sobald du wieder Netz hast. Prüfe danach, ob deine Meldung wirklich angekommen ist, bevor du das Telefon weglegst."))
      : ok("Zwei Umgebungen, nicht verwechseln", p("Neben der echten Anwendung gibt es eine Testumgebung mit erfundenen Daten. Entscheidungen, die dort getroffen werden, erreichen niemanden. Prüfe im Zweifel, in welcher Umgebung du arbeitest, bevor du etwas freigibst.")));

  /* ---------------- 3. Daten ---------------- */
  const datenZeilen = [
    ["Stammdaten, Funktion, Qualifikationen, Sprache", "Planung der Einsätze, Prüfung der Nachweise."],
    ["geplante Schichten, Antworten, Ist-Zeiten", "Planung, Nachweis der Leistung, Lohn."],
    ["Anträge und ihre Bearbeitung", "Urlaub, Krankmeldung, Vorschuss, Kraftstoff, Tausch."],
    ["hochgeladene Dateien", "Leistungsnachweise, Tankbelege, Bescheinigungen, Dokumente."],
    ["Nachrichten und Lesebestätigungen", "Nachweis, dass eine Anweisung angekommen ist."],
    ["Protokoll aller Entscheidungen", "wer hat was wann getan."],
  ].concat(P.daten || []);

  const daten =
    p("Die App verarbeitet Daten, die zu der Arbeit gehören. Du sollst wissen, welche das sind, und du sollst wissen, was du mit dem, was du siehst, nicht machen darfst.") +
    tableau(["Was die App führt", "Wofür"], datenZeilen) +
    att("Was niemand tun darf", pts([
      "Bildschirmfotos weitergeben, auf denen Namen, Telefonnummern, Adressen oder Daten von Kollegen, Kunden oder Baustellen stehen.",
      "Angaben aus der App in private Gruppen stellen, egal in welchem Messenger.",
      "Unterlagen anderer Menschen anfordern, kopieren oder weiterreichen, wenn die eigene Aufgabe sie nicht braucht.",
      "Daten aus der App für etwas anderes benutzen als für die Arbeit, für die sie erhoben wurden.",
    ], "non")) +
    (P.siehtMehr && P.siehtMehr.length
      ? bq("Dein Profil sieht mehr als andere", pts(P.siehtMehr) +
        p("Wer mehr sieht, schuldet mehr Verschwiegenheit. Sieh nur an, was deine Aufgabe braucht, und sprich außerhalb des Betriebs über nichts davon."))
      : "") +
    info("Deine eigenen Rechte", p("Du kannst Auskunft über die zu dir gespeicherten Daten verlangen und Falsches berichtigen lassen. Wende dich dafür an die Verwaltung. " +
      (amTelefon ? "Die App zeigt dir **Netto-Stunden**, niemals einen Betrag: Fragen zum Geld gehen an die Lohnbuchhaltung." : "")));

  /* ---------------- Grenzen ---------------- */
  const grenzen =
    p("Jedes Profil hat seinen Teil. Was hier steht, gehört einem anderen, und wer es trotzdem tut, erzeugt zwei Wahrheiten in derselben App.") +
    pts(P.grenzen, "non") +
    ok("Wenn du etwas brauchst, das dir nicht gehört", p("Frage die zuständige Stelle über die Mitteilungen, statt es selbst zu ändern. Die Antwort dauert Minuten, ein doppelter Eintrag kostet Tage."));

  /* ---------------- Meldewege ---------------- */
  const meldeZeilen = [
    ["Unfall, Gefahr, Sperrung, akute Störung", "sofort telefonisch, danach schriftlich in der App."],
    ["Frage zu einer Schicht, einem Treffpunkt, einem Team", "Chat der Baustelle."],
    ["Frage zu Stunden, Urlaubsstand oder Lohn", "Mitteilungen an die Lohnbuchhaltung."],
    ["Persönliches Anliegen", "Antrag „Gespräch“."],
    ["Etwas, wofür es keinen Knopf gibt", "Antrag „Sonstiger Antrag“, damit es nicht mündlich verloren geht."],
  ].concat(P.meldewege || []);

  const meldewege =
    tableau(["Anliegen", "Wohin"], meldeZeilen) +
    ok("Aushänge und Lesebestätigung", p("Am Schwarzen Brett stehen Ankündigungen und Unterweisungen. Verlangt ein Aushang eine Lesebestätigung, erscheint ein Hinweis, bis du auf **„gelesen & verstanden ✓“** getippt hast. Diese Bestätigung ist datiert und gilt als Nachweis, genau wie eine Unterschrift auf Papier.")) +
    info("Frist", p("Lesebestätigung: " + F.aushang + "."));

  /* ---------------- Verantwortung ---------------- */
  const baremZeilen = [
    ["Startwert", "**100**"],
    ["Leistungsnachweis verspätet", "−3"],
    ["Leistungsnachweis abgelehnt", "−3"],
    ["Tankbeleg fehlt", "−2"],
    ["Dokument verspätet", "−2"],
    ["Stellungnahme, bei der die Schuldfrage gegen den Mitarbeiter entschieden wurde", "−5"],
    ["Pünktlichkeit: pünktlich oder früher", "+1"],
    ["Pünktlichkeit: bis 5 Minuten später", "0, das ist Toleranz"],
    ["Pünktlichkeit: bis 15 Minuten später", "−2"],
    ["Pünktlichkeit: mehr als 15 Minuten später", "−5"],
  ];

  const verantwortungMa =
    p("Der Betrieb führt zu jedem Mitarbeiter eine interne Kennzahl der Zuverlässigkeit. Sie beginnt bei 100 und ist eine einfache Summe: jedes Ereignis hat einen festen Wert, der hier steht. Nichts daran ist geheim, deshalb steht die Tabelle in diesem Heft.") +
    tableau(["Ereignis", "Wirkung auf die Kennzahl"], baremZeilen) +
    bq("Drei Dinge, die dazugehören", pts([
      "**Genannt zu werden ist keine Schuld.** Wird dein Name in einer Stellungnahme genannt, bewegt sich die Kennzahl um keinen Punkt, solange kein Mensch entschieden hat, dass du im Unrecht warst. Diese Entscheidung ist umkehrbar, und wird sie zurückgenommen, ist auch der Abzug weg.",
      "**Du wirst gehört.** Zu einer Stellungnahme, die dich betrifft, kannst du deine eigene Darstellung schreiben. Sie gehört zum Vorgang, in deiner Sprache.",
      "**Kein Punkt fällt automatisch.** Auch eine gemessene Verspätung ist zunächst nur ein Vorschlag. Erst wenn ein Verantwortlicher ihn annimmt, wird daraus ein Punkt.",
    ])) +
    info("Wo die Kennzahl bleibt", p("Sie ist intern und wird dir in der App nicht angezeigt. Du hast das Recht, Auskunft zu verlangen und Falsches berichtigen zu lassen. Der Betrieb kann die Werte ändern, eine Änderung gilt aber nur für die Zukunft: dein Verlauf wird nicht neu gerechnet."));

  const verantwortungDispo =
    p("Dein Profil entscheidet über die Arbeit anderer: du gibst frei, du lehnst ab, du benennst. Diese Entscheidungen wirken auf die Zuverlässigkeits-Kennzahl eines Menschen, die bei 100 beginnt. Sie steht hier offen, weil man nur verantworten kann, was man kennt.") +
    tableau(["Ereignis", "Wirkung auf die Kennzahl des Mitarbeiters"], baremZeilen) +
    att("Drei Regeln, die für dich gelten", pts([
      "**Jede Ablehnung nennt ihren Grund.** Ein abgelehnter Nachweis, ein abgelehnter Antrag, eine abgelehnte Zeit: der Mensch gegenüber muss lesen können, was er ändern soll. Ein Nein ohne Grund ist im Betrieb keine Entscheidung, sondern ein Hindernis.",
      "**Jemanden zu nennen ist keine Verurteilung.** Eine Stellungnahme, die einen Namen trägt, senkt keine Kennzahl. Erst wenn ein Verantwortlicher die Schuldfrage ausdrücklich entscheidet, entsteht ein Abzug. Die Entscheidung ist umkehrbar, und dann fällt der Abzug weg.",
      "**Nichts wird still gebucht.** Auch eine gemessene Verspätung ist nur ein Vorschlag, bis ein Mensch ihn annimmt. Nimm ihn nicht an, ohne den Fall zu kennen.",
    ])) +
    ok("Was der Mitarbeiter sieht", p("Er sieht seine Kennzahl nicht, und er sieht keine Beträge, nur Netto-Stunden. Er sieht aber alles, was du ihm schreibst: Ablehnungsgründe, Nachfragen, Aufforderungen. Schreibe deshalb so, dass es ohne dich verständlich ist.")) +
    info("Der Betrieb kann das Barem ändern", p("Die Werte oben sind einstellbar. Eine Änderung gilt nur für die Zukunft: bereits eingetragene Ereignisse behalten ihren Wert, damit niemandes Vergangenheit nachträglich umgeschrieben wird."));

  const verantwortung = P.verantwortung === "ma" ? verantwortungMa : verantwortungDispo;

  /* ---------------- Fristen ---------------- */
  const fristen =
    tableau(["Was", "Bis wann"], P.fristen) +
    ok(amTelefon ? "Dein täglicher Blick, zweimal am Tag" : "Dein täglicher Blick", check(P.taeglich));

  return { zweck, zugang, daten, grenzen, meldewege, verantwortung, fristen };
}
