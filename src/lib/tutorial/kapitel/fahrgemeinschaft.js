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
      // 11.11.2026 (audit, mesuré à l'écran) : l'écran s'ouvre par ses Bereiche ; un Vorschlag et la liste
      // « entschieden » n'existent que si l'analyse en trouve : ces étapes se DISENT, sans halo sur du vide.
      { id: "reiter", anker: "fg.bereich-planen", geste: "tippen",
        satz: "„Vorschläge & Optimierung“ zeigt die Fahrgemeinschaften, die die App für diesen Tag vorschlägt.",
        beweis: { art: "anker_da", anker: "fg.vorschlaege" } },
      { id: "baustelle", anker: "fg.baustelle-wahl", geste: "lesen",
        satz: "Wähle die Baustelle. Die Zahl sagt, wie viele Personen dort an diesem Tag arbeiten." },
      { id: "analyse", anker: "fg.analyse", geste: "lesen",
        satz: "„Analyse aktualisieren“ rechnet neu: nach Startpunkt, Abfahrtszeit und Richtung." },
      { id: "vorschlag", anker: null, geste: "lesen",
        satz: "Findet die Analyse eine Fahrgemeinschaft, erscheint sie hier als Vorschlag: Fahrer, Mitfahrer, die empfohlene Abfahrt und die Ersparnis." },
      { id: "entschieden", anker: null, geste: "lesen",
        satz: "Unter den Vorschlägen steht, was an diesem Tag schon entschieden ist." },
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
      // 11.11.2026 (audit) : sans Vorschlag à l'écran, « Bestätigen » et « Ablehnen » n'existent pas ;
      // le chapitre montre où ils arrivent et DIT le geste.
      { id: "reiter", anker: "fg.bereich-planen", geste: "tippen",
        satz: "Du beginnst bei „Vorschläge & Optimierung“.",
        beweis: { art: "anker_da", anker: "fg.vorschlaege" } },
      { id: "vorschlag", anker: "fg.vorschlaege", geste: "lesen",
        satz: "Hier stehen die Vorschläge der gewählten Baustelle. Wähle den, der passt." },
      { id: "auswahl", anker: null, geste: "lesen",
        satz: "„Bestätigen“ am Vorschlag öffnet Treffpunkt und Abfahrt. Eine Simulation mit unbestätigten Schichten lässt sich nicht bestätigen." },
      { id: "bestaetigen", anker: null, geste: "lesen",
        satz: "Mit dem zweiten „Bestätigen“ wird die Fahrt festgehalten. Fahrer und Mitfahrer werden informiert, und nur sie." },
      { id: "ablehnen", anker: null, geste: "lesen",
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
      // 11.11.2026 (audit, mesuré à l'écran) : les Fahrten du jour vivent dans le Bereich « Fahrten »,
      // les Probleme dans le leur ; « Treffpunkt ändern » n'existe que sur une Fahrt confirmée du jour.
      { id: "bereich", anker: "fg.bereich-fahrten", geste: "tippen",
        satz: "„Fahrten“ zeigt die Fahrten des Tages: Fahrer, Mitfahrer, Plätze.",
        beweis: { art: "klick", anker: "fg.bereich-fahrten" } },   // au téléphone, l'onglet « Fahrten » est déjà là : seul le toucher prouve
      { id: "entschieden", anker: "fg-fahrt-anlegen", geste: "lesen",
        satz: "Jede Fahrt steht hier. Passt sie nicht mehr zum Plan, sagt es ein Hinweis über der Fahrt." },
      { id: "treffpunkt", anker: null, geste: "lesen",
        satz: "Treffpunkt oder Abfahrt einer bestätigten Fahrt änderst du bei den Vorschlägen, unter „entschieden“. Die Beteiligten werden informiert." },
      { id: "probleme", anker: "fg.bereich-probleme", geste: "lesen",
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
