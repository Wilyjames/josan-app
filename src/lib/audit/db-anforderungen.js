// ============================================================
//  LA MATRICE PREUVE CONTRE EXIGENCE DE LA LETTRE DB (G1, 01.10.2026).
//
//  Ce que ce fichier EST : le catalogue des dix-sept points de la lettre du
//  29.09.2026 (cinq Verpflichtungen V1 à V5, douze Maßnahmen M1 à M12), et
//  pour chacun les SOURCES de preuve que l'app peut lire, la réforme qui le
//  porte, et l'état DÉCLARÉ à la date de la déclaration.
//
//  Ce que ce fichier N'EST PAS : un juge. Il ne décide pas qu'une exigence
//  est tenue. Il demande à son appelant QUELLES SOURCES IL A RÉELLEMENT
//  LUES, et il rend « nicht bewertet » pour tout point dont aucune source
//  n'a été lue. C'est la règle de la maison appliquée au seul endroit où
//  elle coûte le plus cher : un inconnu montré comme un fait, devant la
//  Deutsche Bahn.
//
//  DEUX RÈGLES QUI NE SE NÉGOCIENT PAS.
//   ① L'ÉTAT DÉCLARÉ EST UN PLAFOND. Lire toutes les sources d'un point
//     déclaré « nicht_vorhanden » ne le rend jamais « vorhanden » : les
//     sources prouvent des faits, elles ne construisent pas une réforme qui
//     n'existe pas. Un point ne monte pas, il ne peut que rester en dessous.
//   ② AUCUNE SOURCE LUE VAUT « NICHT BEWERTET », JAMAIS « ERFÜLLT » NI
//     « NICHT ERFÜLLT ». Un silence n'est pas une réponse, dans les deux
//     sens. C'est la même clause que `PAKET_LUECKEN.befund_nicht_bewertet`
//     du Nachweis-Paket, et c'est volontairement le même mot.
//
//  La lettre elle-même ne vit pas dans le dépôt (données de l'entreprise) :
//  ce fichier ne porte que le libellé de l'exigence, comme le concept
//  `docs/KONZEPT-DB-VERPFLICHTUNGSERKLAERUNG-2026-09-30.md` le fait déjà.
//  Les textes d'écran sont en allemand et se traduisent à la lecture
//  (règle des six langues).
// ============================================================

/** Les états qu'un point peut porter. « nicht_bewertet » est un état à part
 *  entière : il dit que l'app n'a rien lu, et non que l'exigence est ouverte. */
export const DB_STAND = Object.freeze({
  vorhanden: "vorhanden",
  teilweise: "teilweise",
  nicht_vorhanden: "nicht_vorhanden",
  nicht_bewertet: "nicht_bewertet",
});

/** Le rang d'un état, pour la règle du plafond. Plus grand vaut mieux, et
 *  `nicht_bewertet` n'entre pas dans la comparaison : il est hors échelle. */
const RANG = Object.freeze({ nicht_vorhanden: 0, teilweise: 1, vorhanden: 2 });

/** Le texte d'écran de chaque état. */
export const DB_STAND_TEXT = Object.freeze({
  vorhanden: "Im System nachweisbar.",
  teilweise: "Teilweise im System nachweisbar, mit benannter Zusage.",
  nicht_vorhanden: "Nicht vorhanden, offen ausgesprochen.",
  nicht_bewertet: "Nicht bewertet: keine Quelle wurde gelesen.",
});

/** Les phases du concept DB. `null` veut dire qu'aucune réforme n'est due. */
export const DB_PHASE = Object.freeze({ G: "G", H: "H", I: "I" });

// ------------------------------------------------------------
//  LES SOURCES DE PREUVE, NOMMÉES UNE SEULE FOIS.
//
//  Chaque clé est un endroit de l'app dont l'appelant sait dire s'il l'a lu.
//  Le nom est celui du métier, pas celui du fichier : un fichier déménage,
//  une preuve non. Le commentaire dit où elle vit aujourd'hui, pour que
//  personne n'ait à la chercher.
// ------------------------------------------------------------
export const DB_QUELLEN = Object.freeze({
  verlauf: "Verlauf: jeder Vorgang mit Person, Zeitpunkt, Vor- und Nachzustand und Begründung.",
  verweigerung: "Verweigerte Zugriffe mit Grund (zugriff_verweigert).",
  rechtematrix: "Rechtematrix: Profile, Schreibbereiche, nicht entziehbarer Administrator.",
  datencenter: "Datencenter: einzige Quelle der Dokumente, mit Version und Zuordnung.",
  empreinte: "Prüfsumme nach SHA-256 über die Bytes einer abgelegten Datei.",
  nachweis_paket: "Nachweis-Paket: Manifest, erklärte Lücken, Verkettung der Berichtigungen.",
  qm_freigabe: "QM-Freigabe einer Vorlagenversion, mit Rücknahme unter Pflichtgrund.",
  kontrolle: "Baustellenkontrolle: Vorbereitung, Mängel, Unterschriftszonen, Versionen.",
  leistungsnachweis: "Leistungsnachweis: aus Planung und Feststellung, mit Stand und Abnahme.",
  zeitbefund: "Zeiterfassung: die festgestellten Stunden neben der Planung.",
  planung_arbzg: "Arbeitszeithinweise der Planung (mehr als zehn Stunden, Ruhezeit).",
  qualifikation: "Urteil je Person, Funktion und Tag: vorhanden, fehlt, abgelaufen, nicht hinterlegt.",
  sperrregime: "Sperrregime der Unterlagen: nur abgelaufene, oder auch fehlende.",
  unterweisung: "Unterweisungen mit Geltung und Lesebestätigung je Person und Textstand.",
  lohn: "Lohnabrechnung: eine Quelle, Satz zum Stichtag, Nachberechnung mit Grund und vier Augen.",
  datev: "Export nach DATEV.",
  rechnung_abgleich: "Abgleich von Rechnung und Baustelle über die maßgebliche Rechnungsnummer.",
  befunde: "Befunde der wirtschaftlichen Auswertung mit Ursache, Frist und Wirksamkeit.",
  entscheidungen: "Die einzige Entscheidungsliste mit ihren Regeln und ihren Verantwortlichen.",
  nichtkonformitaeten: "Register der Nichtkonformitäten mit seinen sechs Schritten.",
  audit_modul: "Auditmodul: Auditplan, Prüflisten, Bericht, Managementbewertung.",
  sicherung: "Tägliche Sicherung, Aufbewahrungsfristen, Archivausleitung.",
  zustaendigkeit: "Zuständigkeitsmatrix je Prozess mit benannten Personen.",
  meldung_auftraggeber: "Vorbereitete Meldung an den Auftraggeber mit Versandspur.",
  postfach_dossier: "Dossier der Baustelle als Archiv, mit Inhaltsverzeichnis, das das Fehlende benennt.",
  dokumentation: "Betriebstagebuch der Dokumentation je Abteilung.",
});

const QUELLE_NAMEN = new Set(Object.keys(DB_QUELLEN));
/** `schluessel` est-il une source connue ? (jamais un héritage d'Object) */
export const istQuelle = (schluessel) => QUELLE_NAMEN.has(String(schluessel || ""));

// ------------------------------------------------------------
//  LE CATALOGUE DES DIX-SEPT POINTS.
//
//  `erklaert` est l'état mesuré dans le code le 01.10.2026, celui que la
//  déclaration écrit. Il se relit quand l'app change, et il ne se devine
//  pas : chaque valeur a été vérifiée fichier par fichier ce jour-là.
//  `reformen` nomme les réformes R1 à R17 du concept, `phase` la phase qui
//  les porte, `null` quand le point ne doit rien.
// ------------------------------------------------------------
export const DB_ANFORDERUNGEN = Object.freeze([
  Object.freeze({
    code: "V1", art: "verpflichtung",
    titel: "Dauerhafte Einhaltung der gesetzlichen, behördlichen, vertraglichen und sicherheitsrelevanten Anforderungen.",
    erklaert: DB_STAND.teilweise, reformen: Object.freeze(["R1"]), phase: DB_PHASE.H,
    quellen: Object.freeze(["rechtematrix", "verweigerung", "kontrolle", "datencenter"]),
  }),
  Object.freeze({
    code: "V2", art: "verpflichtung",
    titel: "Einhaltung des Arbeitszeitgesetzes, des Arbeitsschutzgesetzes, des Arbeitssicherheitsgesetzes und der DGUV-Vorschriften.",
    erklaert: DB_STAND.teilweise, reformen: Object.freeze(["R2", "R3"]), phase: DB_PHASE.G,
    quellen: Object.freeze(["planung_arbzg", "zeitbefund", "unterweisung"]),
  }),
  Object.freeze({
    code: "V3", art: "verpflichtung",
    titel: "Erfüllung aller steuerlichen, sozialversicherungsrechtlichen und arbeitsrechtlichen Pflichten.",
    erklaert: DB_STAND.teilweise, reformen: Object.freeze(["R4"]), phase: DB_PHASE.H,
    quellen: Object.freeze(["lohn", "datev", "verlauf"]),
  }),
  Object.freeze({
    code: "V4", art: "verpflichtung",
    titel: "Einsatz nur geeigneter, qualifizierter, unterwiesener und berechtigter Mitarbeiter.",
    erklaert: DB_STAND.teilweise, reformen: Object.freeze(["R5", "R6"]), phase: DB_PHASE.G,
    quellen: Object.freeze(["qualifikation", "sperrregime", "unterweisung", "datencenter"]),
  }),
  Object.freeze({
    code: "V5", art: "verpflichtung",
    titel: "Fortlaufende Sicherstellung der körperlichen, fachlichen und sicherheitlichen Eignung der eingesetzten Mitarbeiter.",
    erklaert: DB_STAND.teilweise, reformen: Object.freeze(["R7"]), phase: DB_PHASE.H,
    quellen: Object.freeze(["qualifikation", "datencenter", "befunde"]),
  }),
  Object.freeze({
    code: "M1", art: "massnahme",
    titel: "Alle Leistungen vollständig, wahrheitsgemäß, nachvollziehbar und prüfbar dokumentieren.",
    erklaert: DB_STAND.vorhanden, reformen: Object.freeze(["R8"]), phase: DB_PHASE.H,
    quellen: Object.freeze(["leistungsnachweis", "zeitbefund", "verlauf", "datencenter", "kontrolle"]),
  }),
  Object.freeze({
    code: "M2", art: "massnahme",
    titel: "Nur vertragskonforme Leistungen abrechnen.",
    erklaert: DB_STAND.teilweise, reformen: Object.freeze(["R9"]), phase: DB_PHASE.H,
    quellen: Object.freeze(["rechnung_abgleich", "leistungsnachweis"]),
  }),
  Object.freeze({
    // Le point le plus faible, et il se dit tel quel : la conservation n'est
    // pas revisionssicher tant que R10 n'est pas fait. Aucune source lue ne
    // peut le faire monter (règle ①).
    code: "M3", art: "massnahme",
    titel: "Alle Leistungs- und Abrechnungsnachweise vollständig, richtig und revisionssicher aufbewahren.",
    erklaert: DB_STAND.nicht_vorhanden, reformen: Object.freeze(["R10"]), phase: DB_PHASE.G,
    quellen: Object.freeze(["datencenter", "empreinte", "verlauf", "sicherung"]),
  }),
  Object.freeze({
    code: "M4", art: "massnahme",
    titel: "Die im QMS vorgesehenen Dokumentations-, Freigabe- und Kontrollprozesse vollständig anwenden.",
    erklaert: DB_STAND.teilweise, reformen: Object.freeze(["R11"]), phase: DB_PHASE.H,
    quellen: Object.freeze(["qm_freigabe", "kontrolle", "rechtematrix", "datencenter"]),
  }),
  Object.freeze({
    code: "M5", art: "massnahme",
    titel: "Risiken regelmäßig ermitteln und bewerten und Korrektur- sowie Vorbeugemaßnahmen festlegen.",
    erklaert: DB_STAND.teilweise, reformen: Object.freeze(["R12"]), phase: DB_PHASE.H,
    quellen: Object.freeze(["befunde", "entscheidungen"]),
  }),
  Object.freeze({
    code: "M6", art: "massnahme",
    titel: "Nichtkonformitäten, Verstöße und Abweichungen unverzüglich prüfen, Ursachen analysieren und Korrekturmaßnahmen einleiten.",
    erklaert: DB_STAND.nicht_vorhanden, reformen: Object.freeze(["R13"]), phase: DB_PHASE.G,
    quellen: Object.freeze(["nichtkonformitaeten", "kontrolle", "befunde"]),
  }),
  Object.freeze({
    code: "M7", art: "massnahme",
    titel: "Die Wirksamkeit der eingeleiteten Maßnahmen prüfen und dokumentieren.",
    erklaert: DB_STAND.teilweise, reformen: Object.freeze(["R13"]), phase: DB_PHASE.G,
    quellen: Object.freeze(["befunde", "nichtkonformitaeten"]),
  }),
  Object.freeze({
    code: "M8", art: "massnahme",
    titel: "Regelmäßige interne Audits, Managementbewertungen und Wirksamkeitskontrollen durchführen.",
    erklaert: DB_STAND.nicht_vorhanden, reformen: Object.freeze(["R14"]), phase: DB_PHASE.G,
    quellen: Object.freeze(["audit_modul"]),
  }),
  Object.freeze({
    code: "M9", art: "massnahme",
    titel: "Verantwortlichkeiten und Befugnisse klar festlegen und ihre Einhaltung überwachen.",
    erklaert: DB_STAND.teilweise, reformen: Object.freeze(["R15"]), phase: DB_PHASE.G,
    quellen: Object.freeze(["rechtematrix", "verweigerung", "zustaendigkeit", "lohn"]),
  }),
  Object.freeze({
    code: "M10", art: "massnahme",
    titel: "Offen und wahrheitsgemäß mit Auftraggebern, Prüfern und Kontrollinstanzen zusammenarbeiten.",
    erklaert: DB_STAND.vorhanden, reformen: Object.freeze(["R16"]), phase: DB_PHASE.H,
    quellen: Object.freeze(["postfach_dossier", "datencenter", "dokumentation", "datev"]),
  }),
  Object.freeze({
    // La couche de calcul du Nachweis-Paket existe depuis le 01.10 ; aucune
    // bedienung ne l'atteint. « teilweise », donc, et la déclaration le dit.
    code: "M11", art: "massnahme",
    titel: "Auf Verlangen alle Informationen, Nachweise und Dokumentationen zu den Leistungen vorlegen.",
    erklaert: DB_STAND.teilweise, reformen: Object.freeze(["R16"]), phase: DB_PHASE.G,
    quellen: Object.freeze(["nachweis_paket", "datencenter", "postfach_dossier"]),
  }),
  Object.freeze({
    code: "M12", art: "massnahme",
    titel: "Festgestellte Verstöße unverzüglich aufklären und organisatorische Maßnahmen zu ihrer künftigen Verhinderung treffen.",
    erklaert: DB_STAND.nicht_vorhanden, reformen: Object.freeze(["R17"]), phase: DB_PHASE.H,
    quellen: Object.freeze(["meldung_auftraggeber", "nichtkonformitaeten", "verlauf"]),
  }),
]);

const INDEX = new Map(DB_ANFORDERUNGEN.map((a) => [a.code, a]));

/** Le point de la lettre, ou `null` pour un code que la lettre ne porte pas.
 *  `Map` et non un objet : `DB_ANFORDERUNGEN["toString"]` rendrait sinon une
 *  fonction héritée d'Object (la leçon du 02.09, R06). */
export const anforderungVon = (code) => INDEX.get(String(code || "")) || null;

/** Les dix-sept codes, dans l'ordre de la lettre. */
export const DB_CODES = Object.freeze(DB_ANFORDERUNGEN.map((a) => a.code));

/** Les sources LUES, normalisées. `null` et `undefined` ne valent pas « rien
 *  lu » de la même façon qu'un tableau vide : les deux rendent un ensemble
 *  vide ici, mais `dbBefund` distingue ensuite « rien lu » de « tout lu et
 *  rien trouvé », parce que l'appelant passe un tableau quand il a cherché. */
function gelesenSet(gelesen) {
  if (gelesen instanceof Set) return new Set([...gelesen].map(String).filter(istQuelle));
  if (Array.isArray(gelesen)) return new Set(gelesen.map(String).filter(istQuelle));
  return new Set();
}

/**
 *  LE CONSTAT D'UN POINT, à partir de ce que l'appelant a RÉELLEMENT lu.
 *
 *  `gelesen` : les clés de `DB_QUELLEN` que l'appelant a pu lire. Passer
 *  `null` veut dire « je n'ai rien lu » et rend « nicht_bewertet » ; passer
 *  un tableau vide dit la même chose, et le dit explicitement.
 *
 *  Le résultat ne monte JAMAIS au-dessus de `erklaert` (règle ①), et il
 *  descend quand une partie des sources manque : un point déclaré
 *  « vorhanden » dont une source sur quatre n'a pas été lue devient
 *  « teilweise », parce qu'une preuve non lue n'est pas une preuve.
 */
export function dbBefund(code, gelesen) {
  const a = anforderungVon(code);
  if (!a) return null;
  const hat = gelesenSet(gelesen);
  const gelesene = a.quellen.filter((q) => hat.has(q));
  const ungelesene = a.quellen.filter((q) => !hat.has(q));
  const basis = {
    code: a.code, art: a.art, titel: a.titel,
    erklaert: a.erklaert, reformen: a.reformen, phase: a.phase,
    quellen: a.quellen, gelesen: Object.freeze(gelesene), ungelesen: Object.freeze(ungelesene),
  };
  // Aucune source lue : « nicht bewertet », et pas l'état déclaré. C'est la
  // règle ② : le catalogue ne parle pas à la place des sources.
  if (!gelesene.length) {
    return Object.freeze({ ...basis, stand: DB_STAND.nicht_bewertet,
      text: DB_STAND_TEXT.nicht_bewertet });
  }
  // Le plafond : jamais mieux que l'état déclaré.
  let stand = a.erklaert;
  // Une source manquante fait descendre un point qui se disait entier.
  if (ungelesene.length && RANG[stand] === RANG.vorhanden) stand = DB_STAND.teilweise;
  return Object.freeze({ ...basis, stand, text: DB_STAND_TEXT[stand] || "" });
}

/** Les dix-sept constats, dans l'ordre de la lettre. */
export function dbBefunde(gelesen) {
  return Object.freeze(DB_CODES.map((c) => dbBefund(c, gelesen)));
}

/** Le compte par état, pour un tableau de bord. Les quatre états sont
 *  toujours présents, à zéro s'il n'y en a aucun : un état absent du compte
 *  se lirait comme un état qui n'existe pas. */
export function dbZaehler(gelesen) {
  const out = { vorhanden: 0, teilweise: 0, nicht_vorhanden: 0, nicht_bewertet: 0 };
  for (const b of dbBefunde(gelesen)) out[b.stand] += 1;
  return Object.freeze(out);
}

/** Les points qu'une phase doit livrer, dans l'ordre de la lettre. */
export function dbPhase(phase) {
  const p = String(phase || "");
  return Object.freeze(DB_ANFORDERUNGEN.filter((a) => a.phase === p).map((a) => a.code));
}

/** Ce que cette matrice démontre, et ce qu'elle ne permet pas de conclure.
 *  Même forme que `PAKET_AUSSAGE` du Nachweis-Paket, et pour la même
 *  raison : un export réussi n'est pas un dossier complet. */
export const DB_AUSSAGE = Object.freeze({
  belegt: Object.freeze([
    "Welchen Stand die Josan GmbH zu jedem Punkt des Schreibens erklärt, und auf welche Quellen des Systems sie sich dabei stützt.",
    "Welche Quellen bei dieser Erhebung tatsächlich gelesen wurden und welche nicht.",
    "Welche Reform welchen Punkt trägt, und in welcher Phase sie zugesagt ist.",
  ]),
  nichtBelegt: Object.freeze([
    "Dass eine Anforderung erfüllt ist: der erklärte Stand ist eine Obergrenze, kein Urteil.",
    "Dass ein nicht bewerteter Punkt offen ist, oder dass er erfüllt ist.",
    "Die inhaltliche Richtigkeit der gelesenen Nachweise.",
  ]),
});
