// ============================================================
//  TUTORIAL · LES CHAPITRES DE LA FAHRGEMEINSCHAFT. (Wortlaut 373 ; concept
//  Tutorial v1, section 6.)
//
//  Les trois lignes du registre : « Du siehst die Abfahrten von morgen. Du
//  stellst ein Auto zusammen. Du bestätigst die Fahrt. » Le troisième chapitre
//  ajoute ce que le concept SMART v1 (§5, Wortlaut 368) donne à ce profil :
//  revoir la place et le point de rendez-vous après un changement du plan.
//
//  CE QU'ILS ENSEIGNENT. Une proposition calculée n'est jamais une validation ;
//  une simulation qui contient des Schichten non confirmées ne se confirme pas ;
//  et confirmer prévient les seuls concernés.
//
//  LES ANCRES ont été posées le 02.10 : l'écran n'en portait aucune.
// ============================================================
const P = "fahrgemeinschaft";

export const KAPITEL_FAHRGEMEINSCHAFT = Object.freeze([
  {
    id: "fg-abfahrten", profil: P, modul: "Fahrgemeinschaft", ic: "🚗", sicht: "fahrgemeinschaft", minuten: 2,
    titel: "Die Abfahrten des Tages lesen",
    wozu: "Für jede Baustelle des Tages schlägt die App vor, wer mit wem fährt, ab wo und wann. Du liest, warum.",
    schritte: [
      { id: "reiter", anker: "fg.reiter-vorschlaege", geste: "tippen",
        satz: "„Vorschläge“ zeigt die Fahrgemeinschaften, die die App für diesen Tag vorschlägt.",
        beweis: { art: "anker_da", anker: "fg.vorschlaege" } },
      { id: "baustelle", anker: "fg.baustelle-wahl", geste: "lesen",
        satz: "Wähle die Baustelle. Die Zahl sagt, wie viele Personen dort an diesem Tag arbeiten." },
      { id: "analyse", anker: "fg.analyse", geste: "lesen",
        satz: "„Analyse aktualisieren“ rechnet neu: nach Startpunkt, Abfahrtszeit und Richtung." },
      { id: "vorschlag", anker: "fg.vorschlag", geste: "lesen",
        satz: "Ein Vorschlag nennt Fahrer, Mitfahrer, die empfohlene Abfahrt und die Ersparnis." },
      { id: "entschieden", anker: "fg.entschieden", geste: "lesen",
        satz: "Darunter steht, was an diesem Tag schon entschieden ist." },
    ],
    merke: [
      "Ein Vorschlag ist keine Bestätigung. Niemand wird informiert, bevor du bestätigst.",
    ],
    fehler: [
      "Einen alten Vorschlag bestätigen, ohne die Analyse nach einer Planänderung zu aktualisieren.",
    ],
  },
  {
    id: "fg-auto-bestaetigen", profil: P, modul: "Fahrgemeinschaft", ic: "✅", sicht: "fahrgemeinschaft", minuten: 2,
    titel: "Ein Auto zusammenstellen und bestätigen",
    wozu: "Du nimmst einen Vorschlag an, legst Treffpunkt und Abfahrt fest und bestätigst. Erst dann wissen Fahrer und Mitfahrer Bescheid.",
    schritte: [
      { id: "reiter", anker: "fg.reiter-vorschlaege", geste: "tippen",
        satz: "Du beginnst bei den Vorschlägen.",
        beweis: { art: "anker_da", anker: "fg.vorschlaege" } },
      { id: "vorschlag", anker: "fg.vorschlag", geste: "lesen",
        satz: "Wähle den Vorschlag, der passt." },
      { id: "auswahl", anker: "fg.vorschlag-bestaetigen", geste: "tippen",
        satz: "„Bestätigen“ öffnet Treffpunkt und Abfahrt. Eine Simulation mit unbestätigten Schichten lässt sich nicht bestätigen.",
        beweis: { art: "anker_da", anker: "fg.bestaetigen" } },
      { id: "bestaetigen", anker: "fg.bestaetigen", geste: "lesen",
        satz: "Mit „Bestätigen“ wird die Fahrt festgehalten. Fahrer und Mitfahrer werden informiert, und nur sie." },
      { id: "ablehnen", anker: "fg.vorschlag-ablehnen", geste: "lesen",
        satz: "Passt ein Vorschlag nicht, lehnst du ihn mit Grund ab. Der Grund steht im Verlauf." },
    ],
    merke: [
      "Die private Adresse eines Mitfahrers sieht niemand. Treffpunkt ist ein vereinbarter Ort oder die Unterkunft.",
    ],
    fehler: [
      "Bestätigen, ohne den Treffpunkt einzutragen.",
    ],
  },
  {
    id: "fg-nach-planaenderung", profil: P, modul: "Fahrgemeinschaft", ic: "🔁", sicht: "fahrgemeinschaft", minuten: 2,
    titel: "Nach einer Planänderung nachjustieren",
    wozu: "Wird jemand ersetzt, passt die Fahrgemeinschaft nicht mehr zum Plan. Dein Kompass sagt es dir, und hier stellst du Platz und Treffpunkt neu ein.",
    schritte: [
      { id: "entschieden", anker: "fg.entschieden", geste: "lesen",
        satz: "Die bestätigten Fahrten des Tages stehen hier. Ein Fahrer, der nicht mehr eingeplant ist, fällt auf." },
      { id: "treffpunkt", anker: "fg.treffpunkt-aendern", geste: "lesen",
        satz: "Treffpunkt oder Abfahrt änderst du hier. Die Beteiligten werden informiert." },
      { id: "probleme", anker: "fg.reiter-probleme", geste: "lesen",
        satz: "„Probleme“ zeigt, was eine Entscheidung braucht: ein Fahrer fällt aus, ein Platz wird frei." },
    ],
    merke: [
      "Die Aufgabe im Kompass verschwindet von selbst, sobald die Fahrgemeinschaft wieder zum Plan passt.",
    ],
    fehler: [
      "Eine Fahrgemeinschaft stehen lassen, deren Fahrer gar nicht mehr auf der Baustelle ist.",
    ],
  },
]);
