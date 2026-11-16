// ============================================================
//  TUTORIAL · LES CHAPITRES DU PROFIL LN-MANAGEMENT. (Wortlaut 373 : « tu dois
//  enrichir le tutorial de tout les profil » ; concept Tutorial v1, section 6.)
//
//  Les trois lignes du registre disent le métier : « Du führst das Postfach der
//  Leistungsnachweise. Du bereitest vor, gibst frei und korrigierst. Du ordnest
//  einen Scan zu. » Trois chapitres, dans cet ordre, sur le Postfach du LN.
//
//  CE QU'ILS ENSEIGNENT, ET CE QU'ILS NE PROMETTENT PAS. Un Leistungsnachweis
//  suit la PÉRIODE de la prestation, pas la semaine où il arrive : celui qui ne
//  le sait pas en ouvre un second pour la même nuit (concept concret §3). Et
//  rien ne part au client tant qu'un humain n'a pas libéré la version.
// ============================================================
const P = "lnb";

export const KAPITEL_LNB = Object.freeze([
  {
    id: "lnb-postfach-lesen", profil: P, modul: "Postfach", ic: "📥", sicht: "ln", minuten: 3,
    titel: "Das Postfach der Leistungsnachweise lesen",
    wozu: "Jeder Nachweis landet hier, digital unterschrieben oder als Papier gescannt. Du siehst auf einen Blick, was auf dich wartet.",
    schritte: [
      // 11.11.2026 (audit, mesuré à l'écran) : sur grand écran le volet « Postfach » n'est visible que
      // dans le Bereich « Eingang & Prüfung » ; sans ce toucher, les sept étapes ne montraient rien.
      { id: "bereich", anker: "ln.bereich-eingang", geste: "tippen",
        satz: "Das Postfach liegt im Bereich „Eingang & Prüfung“. Ein Tipp öffnet ihn.",
        beweis: { art: "anker_da", anker: "ln-volet-postfach" } },
      { id: "volet", anker: "ln-volet-postfach", geste: "tippen",
        satz: "„Postfach“ ist dein Eingang. Hier steht jeder Leistungsnachweis, ganz gleich, wie er angekommen ist.",
        beweis: { art: "anker_da", anker: "ln-postfach" } },
      { id: "zahlen", anker: "ln-postfach.zahlen", geste: "lesen",
        satz: "Die Zahlen oben zählen, was auf eine Entscheidung wartet: zuordnen, freigeben, prüfen." },
      { id: "sichten", anker: "ln-postfach.sichten", geste: "lesen",
        satz: "Drei Sichten: „Zu tun“, der Zeitraum und die Deckung. Jede beantwortet eine andere Frage." },
      { id: "zutun", anker: "ln-postfach.sicht-zutun", geste: "tippen",
        satz: "„Zu tun“ zeigt nur, was eine Entscheidung braucht. Das Erledigte bleibt draußen." },
      { id: "zeile", anker: "ln-postfach.zeile", geste: "lesen",
        satz: "Eine Zeile ist ein Nachweis: Baustelle, Zeitraum, Träger und Stand. Die Lage sagt in einem Satz, was ihm noch fehlt." },
      { id: "filter", anker: "ln-postfach.filter", geste: "lesen",
        satz: "Die Filter grenzen ein: nach Modell, nach Träger, nach Zeitraum, oder nur das, was noch keiner Baustelle gehört." },
    ],
    merke: [
      "Ein Nachweis gehört zum Zeitraum der Leistung, nicht zur Woche, in der er ankommt.",
      "Steht „nicht gemessen“ da, wurde eine Quelle nicht gelesen. Das ist kein leeres Postfach.",
    ],
    fehler: [
      "Einen zweiten Nachweis anlegen, weil der erste über zwei Wochen läuft.",
    ],
  },
  {
    id: "lnb-vorbereiten-freigeben", profil: P, modul: "Leistungsnachweis", ic: "🧾", sicht: "ln", minuten: 3,
    titel: "Vorbereiten, freigeben, korrigieren",
    wozu: "Du führst einen Nachweis von der Prüfung bis zur Annahme. Jeder Schritt trägt deinen Namen und kann gelesen werden.",
    schritte: [
      // 11.11.2026 (audit, mesuré à l'écran) : sur grand écran le volet « Postfach » n'est visible que
      // dans le Bereich « Eingang & Prüfung » ; sans ce toucher, les sept étapes ne montraient rien.
      { id: "bereich", anker: "ln.bereich-eingang", geste: "tippen",
        satz: "Du startest wieder im Bereich „Eingang & Prüfung“.",
        beweis: { art: "anker_da", anker: "ln-volet-postfach" } },
      { id: "volet", anker: "ln-volet-postfach", geste: "tippen",
        satz: "Im Postfach wählst du einen Nachweis, der auf dich wartet. Sein Stand steht in der eigenen Pastille.",
        beweis: { art: "anker_da", anker: "ln-postfach" } },
      { id: "oeffnen", anker: "ln-postfach.oeffnen", geste: "lesen",
        satz: "„Öffnen“ zeigt die Seiten so, wie der Kunde sie lesen wird, mit allen Tagen und Unterschriften." },
      { id: "freigeben", anker: "ln-postfach.freigeben", geste: "lesen",
        satz: "„Freigeben“ gibt die geprüfte Fassung frei. Erst danach geht sie an einen benannten Empfänger." },
      { id: "korrektur", anker: "ln-postfach.korrektur", geste: "lesen",
        satz: "„Korrektur“ schickt den Nachweis mit Grund zurück. Ohne Grund weiß niemand, was zu ändern ist." },
      { id: "annehmen", anker: "ln-postfach.annehmen", geste: "lesen",
        satz: "„Annehmen“ hält fest, dass der Kunde diese Fassung angenommen hat. Erst dann ist der Zeitraum gedeckt." },
      { id: "archivieren", anker: "ln-postfach.archivieren", geste: "lesen",
        satz: "„Archivieren“ legt einen erledigten Nachweis ab. Er verschwindet nicht: er bleibt lesbar." },
    ],
    merke: [
      "Eine Freigabe ohne Empfänger ist nicht versandt. Die Glocke erinnert daran.",
      "Eine Korrektur löscht nichts. Die alte Fassung bleibt neben der neuen lesbar.",
    ],
    fehler: [
      "Freigeben, solange noch eine Unterschrift fehlt.",
    ],
  },
  {
    id: "lnb-scan-zuordnen", profil: P, modul: "Postfach", ic: "🗂", sicht: "ln", minuten: 2,
    titel: "Einen Scan zuordnen",
    wozu: "Ein gescanntes Papier gehört erst dann zu einer Baustelle, wenn du es zuordnest. Bis dahin zählt es nirgends.",
    schritte: [
      // 11.11.2026 (audit, mesuré à l'écran) : sur grand écran le volet « Postfach » n'est visible que
      // dans le Bereich « Eingang & Prüfung » ; sans ce toucher, les sept étapes ne montraient rien.
      { id: "bereich", anker: "ln.bereich-eingang", geste: "tippen",
        satz: "Die Scans liegen im Bereich „Eingang & Prüfung“.",
        beweis: { art: "anker_da", anker: "ln-volet-postfach" } },
      { id: "volet", anker: "ln-volet-postfach", geste: "tippen",
        satz: "Im Postfach suchst du die Scans, die noch keiner Baustelle gehören.",
        beweis: { art: "anker_da", anker: "ln-postfach" } },
      { id: "filter", anker: "ln-postfach.filter-nicht-zugeordnet", geste: "tippen",
        satz: "„Nicht zugeordnet“ zeigt genau diese Scans und sonst nichts." },
      // Le monde d'exercice n'a pas toujours un scan sans chantier : la suite se DIT, sans halo sur du vide.
      { id: "zuordnen", anker: null, geste: "lesen",
        satz: "Jede Zeile ist ein Papier, das auf seinen Platz wartet. „Zuordnen“ öffnet das Formular für diesen Scan." },
      { id: "zeitraum", anker: null, geste: "lesen",
        satz: "Zuerst die Baustelle: die App schlägt vor, du entscheidest. Von und bis sind der Zeitraum der Leistung, nicht das Datum des Scans." },
      { id: "speichern", anker: null, geste: "lesen",
        satz: "Erst „Speichern“ ordnet zu, mit deinem Namen und dem Datum." },
    ],
    merke: [
      "Ein Vorschlag der App ist keine Zuordnung. Gezählt wird erst, was du gespeichert hast.",
      "Ein falsch zugeordneter Scan lässt sich neu zuordnen. Die erste Zuordnung bleibt im Verlauf.",
    ],
    fehler: [
      "Den Zeitraum nach dem Datum des Scans setzen. Der Scan kommt oft Tage nach der Leistung.",
    ],
  },
]);
