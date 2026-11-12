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
//  UNE RÉFORME SANS TITULAIRE N'EST PAS UNE RÉFORME DATÉE (01.10.2026).
//
//  Une promesse portée par une mission écrite se date ; une promesse que
//  personne ne porte ne se date pas, et l'écrire avec un terme serait la
//  troisième sorte de faux vert de cette maison : non pas un fait inventé,
//  non pas un vert sur un désastre, mais un ENGAGEMENT sans quelqu'un
//  derrière. `traeger` nomme donc ce qui porte le point, et `null` dit que
//  personne ne le porte — auquel cas `dbBefund` refuse la phase.
//
//  Mesuré ce jour : R14 (plan d'audit, rapport signé, Managementbewertung)
//  n'a pas de titulaire. La mission S5 porte R13 et R16 et ne le porte pas ;
//  le titulaire proposé est le profil Qualitätsmanagement, qui n'existera
//  que si le propriétaire le crée. Devant la Deutsche Bahn, cela s'écrit tel quel.
// ------------------------------------------------------------
export const DB_OHNE_TRAEGER =
  "Für diesen Punkt ist bisher niemand benannt: er wird in dieser Erhebung ohne Termin geführt.";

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
  // 01.10.2026, nachmittags : le Postfach des Leistungsnachweise est entré sur
  // la tête (clause 266). `deckung()` porte un drapeau `gemessen` : une
  // couverture non mesurée ne se lit pas comme une couverture complète, et une
  // semaine ne se ferme pas sur elle. C'est la même clause que la nôtre.
  ln_deckung: "Deckung der Leistungsnachweise je Woche, mit der Angabe, ob sie gemessen wurde.",
  zeitbefund: "Zeiterfassung: die festgestellten Stunden neben der Planung.",
  planung_arbzg: "Arbeitszeithinweise der Planung (mehr als zehn Stunden, Ruhezeit).",
  qualifikation: "Urteil je Person, Funktion und Tag: vorhanden, fehlt, abgelaufen, nicht hinterlegt.",
  sperrregime: "Sperrregime der Unterlagen: nur abgelaufene, oder auch fehlende.",
  unterweisung: "Unterweisungen mit Geltung und Lesebestätigung je Person und Textstand.",
  lohn: "Lohnabrechnung: eine Quelle, Satz zum Stichtag, Prüfassistent der Abweichungen, jede Änderung mit Person, Zeitpunkt und Begründung im Verlauf.",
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
    anforderung: "Dauerhafte Einhaltung der gesetzlichen, behördlichen, vertraglichen und sicherheitsrelevanten Anforderungen.",
    erklaert: DB_STAND.teilweise, reformen: Object.freeze(["R1"]), phase: DB_PHASE.H,
    quellen: Object.freeze(["rechtematrix", "verweigerung", "kontrolle", "datencenter"]),
  }),
  Object.freeze({
    code: "V2", art: "verpflichtung",
    anforderung: "Einhaltung des Arbeitszeitgesetzes, des Arbeitsschutzgesetzes, des Arbeitssicherheitsgesetzes und der DGUV-Vorschriften.",
    erklaert: DB_STAND.teilweise, reformen: Object.freeze(["R2", "R3"]), phase: DB_PHASE.G,
    quellen: Object.freeze(["planung_arbzg", "zeitbefund", "unterweisung"]),
  }),
  Object.freeze({
    code: "V3", art: "verpflichtung",
    anforderung: "Erfüllung aller steuerlichen, sozialversicherungsrechtlichen und arbeitsrechtlichen Pflichten.",
    erklaert: DB_STAND.teilweise, reformen: Object.freeze(["R4"]), phase: DB_PHASE.H,
    quellen: Object.freeze(["lohn", "datev", "verlauf"]),
  }),
  Object.freeze({
    code: "V4", art: "verpflichtung",
    anforderung: "Einsatz nur geeigneter, qualifizierter, unterwiesener und berechtigter Mitarbeiter.",
    erklaert: DB_STAND.teilweise, reformen: Object.freeze(["R5", "R6"]), phase: DB_PHASE.G,
    quellen: Object.freeze(["qualifikation", "sperrregime", "unterweisung", "datencenter"]),
  }),
  Object.freeze({
    code: "V5", art: "verpflichtung",
    anforderung: "Fortlaufende Sicherstellung der körperlichen, fachlichen und sicherheitlichen Eignung der eingesetzten Mitarbeiter.",
    erklaert: DB_STAND.teilweise, reformen: Object.freeze(["R7"]), phase: DB_PHASE.H,
    quellen: Object.freeze(["qualifikation", "datencenter", "befunde"]),
  }),
  Object.freeze({
    code: "M1", art: "massnahme",
    anforderung: "Alle Leistungen vollständig, wahrheitsgemäß, nachvollziehbar und prüfbar dokumentieren.",
    erklaert: DB_STAND.vorhanden, reformen: Object.freeze(["R8"]), phase: DB_PHASE.H,
    quellen: Object.freeze(["leistungsnachweis", "ln_deckung", "zeitbefund", "verlauf", "datencenter", "kontrolle"]),
  }),
  Object.freeze({
    code: "M2", art: "massnahme",
    anforderung: "Nur vertragskonforme Leistungen abrechnen.",
    erklaert: DB_STAND.teilweise, reformen: Object.freeze(["R9"]), phase: DB_PHASE.H,
    quellen: Object.freeze(["rechnung_abgleich", "leistungsnachweis", "ln_deckung"]),
  }),
  Object.freeze({
    // Le point le plus faible, et il se dit tel quel : la conservation n'est
    // pas revisionssicher tant que R10 n'est pas fait. Aucune source lue ne
    // peut le faire monter (règle ①).
    code: "M3", art: "massnahme",
    anforderung: "Alle Leistungs- und Abrechnungsnachweise vollständig, richtig und revisionssicher aufbewahren.",
    erklaert: DB_STAND.nicht_vorhanden, reformen: Object.freeze(["R10"]), phase: DB_PHASE.G,
    quellen: Object.freeze(["datencenter", "empreinte", "verlauf", "sicherung"]),
  }),
  Object.freeze({
    code: "M4", art: "massnahme",
    anforderung: "Die im QMS vorgesehenen Dokumentations-, Freigabe- und Kontrollprozesse vollständig anwenden.",
    erklaert: DB_STAND.teilweise, reformen: Object.freeze(["R11"]), phase: DB_PHASE.H,
    quellen: Object.freeze(["qm_freigabe", "kontrolle", "rechtematrix", "datencenter"]),
  }),
  Object.freeze({
    code: "M5", art: "massnahme",
    anforderung: "Risiken regelmäßig ermitteln und bewerten und Korrektur- sowie Vorbeugemaßnahmen festlegen.",
    erklaert: DB_STAND.teilweise, reformen: Object.freeze(["R12"]), phase: DB_PHASE.H,
    quellen: Object.freeze(["befunde", "entscheidungen"]),
  }),
  Object.freeze({
    // 01.10.2026, après-midi : le registre R13 est sur la tête (S5 fusionnée).
    // « teilweise » et non « vorhanden », pour une raison nommée : le registre
    // porte les six étapes, mais le mot « unverzüglich » de la lettre est un
    // DÉLAI, et aucun délai n'est encore surveillé. La substance est là, la
    // promptitude reste organisationnelle (R17, phase H).
    code: "M6", art: "massnahme",
    anforderung: "Nichtkonformitäten, Verstöße und Abweichungen unverzüglich prüfen, Ursachen analysieren und Korrekturmaßnahmen einleiten.",
    erklaert: DB_STAND.teilweise, reformen: Object.freeze(["R17"]), phase: DB_PHASE.H,
    quellen: Object.freeze(["nichtkonformitaeten", "kontrolle", "befunde"]),
  }),
  Object.freeze({
    // 01.10.2026 : TENU, et c'est le point que la DB regarde le plus. Le
    // statut d'un dossier est DÉRIVÉ de ce qu'il porte, donc aucun champ ne
    // peut mentir sur son état ; une correction déclarée ne ferme rien ; la
    // clôture se refuse quatre fois en disant pourquoi ; et une vérification
    // peut conclure que la mesure n'a pas marché, auquel cas le dossier
    // reste ouvert jusqu'à ce qu'une nouvelle mesure agisse.
    code: "M7", art: "massnahme",
    anforderung: "Die Wirksamkeit der eingeleiteten Maßnahmen prüfen und dokumentieren.",
    erklaert: DB_STAND.vorhanden, reformen: Object.freeze([]), phase: null,
    quellen: Object.freeze(["befunde", "nichtkonformitaeten"]),
  }),
  Object.freeze({
    code: "M8", art: "massnahme",
    anforderung: "Regelmäßige interne Audits, Managementbewertungen und Wirksamkeitskontrollen durchführen.",
    erklaert: DB_STAND.nicht_vorhanden, reformen: Object.freeze(["R14"]), phase: DB_PHASE.G,
    quellen: Object.freeze(["audit_modul"]),
  }),
  Object.freeze({
    code: "M9", art: "massnahme",
    anforderung: "Verantwortlichkeiten und Befugnisse klar festlegen und ihre Einhaltung überwachen.",
    erklaert: DB_STAND.teilweise, reformen: Object.freeze(["R15"]), phase: DB_PHASE.G,
    quellen: Object.freeze(["rechtematrix", "verweigerung", "zustaendigkeit", "lohn"]),
  }),
  Object.freeze({
    code: "M10", art: "massnahme",
    anforderung: "Offen und wahrheitsgemäß mit Auftraggebern, Prüfern und Kontrollinstanzen zusammenarbeiten.",
    erklaert: DB_STAND.vorhanden, reformen: Object.freeze(["R16"]), phase: DB_PHASE.H,
    quellen: Object.freeze(["postfach_dossier", "datencenter", "dokumentation", "datev"]),
  }),
  Object.freeze({
    // 01.10.2026, après-midi : la bedienung existe désormais, dans l'écran de
    // l'AKTE (« Nachweis-Paket vorbereiten »), et le manifeste porte
    // `vollstaendig: false` en dur avec sa lacune nommée. Reste « teilweise »
    // pour une raison nommée : l'accès de lecture limité dans le temps pour un
    // auditeur ou un donneur d'ordre est de la phase H.
    code: "M11", art: "massnahme",
    anforderung: "Auf Verlangen alle Informationen, Nachweise und Dokumentationen zu den Leistungen vorlegen.",
    erklaert: DB_STAND.teilweise, reformen: Object.freeze(["R16"]), phase: DB_PHASE.G,
    quellen: Object.freeze(["nachweis_paket", "datencenter", "postfach_dossier"]),
  }),
  Object.freeze({
    code: "M12", art: "massnahme",
    anforderung: "Festgestellte Verstöße unverzüglich aufklären und organisatorische Maßnahmen zu ihrer künftigen Verhinderung treffen.",
    erklaert: DB_STAND.nicht_vorhanden, reformen: Object.freeze(["R17"]), phase: DB_PHASE.H,
    quellen: Object.freeze(["meldung_auftraggeber", "nichtkonformitaeten", "verlauf"]),
  }),
]);

// ------------------------------------------------------------
//  QUI PORTE CHAQUE POINT. Une entrée par code, et le banc refuse qu'un code
//  manque ou qu'un code inconnu s'y glisse : c'est ce qui empêche cette
//  seconde table de divergeer de la première. `null` veut dire que personne
//  n'est nommé, et `dbBefund` retire alors la phase du constat.
// ------------------------------------------------------------
export const DB_TRAEGER = Object.freeze({
  V1: "Arbeitspaket R1, Phase H",
  V2: "Arbeitspaket R2, Phase G",
  V3: "Arbeitspaket R4, Phase H",
  V4: "Organisation (Erfassung des Qualifikationsregisters) und Arbeitspaket R6",
  V5: "Arbeitspaket R7, Phase H",
  M1: "Arbeitspaket R8, Phase H",
  M2: "Arbeitspaket R9, Phase H",
  M3: "Organisation (Sicherung und Fristen) und Arbeitspaket R10",
  M4: "Arbeitspaket R11, Phase H",
  M5: "Arbeitspaket R12, Phase H",
  M6: "Register vorhanden seit dem 01.10.2026; die Frist bleibt Arbeitspaket R17, Phase H",
  M7: "Vorhanden seit dem 01.10.2026, keine Zusage offen",
  // Mesuré le 01.10 : personne. Le plan d'audit et la Managementbewertung
  // (R14) ne sont portés par aucune mission, et le titulaire proposé est un
  // profil qui n'existe pas encore.
  M8: null,
  M9: "Organisation (Zuständigkeitsmatrix in den Stammdaten)",
  M10: "Vorhanden, keine Zusage offen",
  M11: "Bedienung vorhanden seit dem 01.10.2026; der Auditor-Lesezugang bleibt Arbeitspaket R16, Phase H",
  M12: "Arbeitspaket R17, Phase H",
});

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
  // Le titulaire, et la conséquence s'il n'y en a pas : une promesse que
  // personne ne porte perd sa phase. Elle ne devient pas fausse, elle devient
  // SANS TERME, et le constat le dit par `hinweis`.
  const traeger = Object.prototype.hasOwnProperty.call(DB_TRAEGER, a.code)
    ? DB_TRAEGER[a.code] : null;
  const basis = {
    code: a.code, art: a.art, anforderung: a.anforderung,
    erklaert: a.erklaert, reformen: a.reformen,
    phase: traeger ? a.phase : null,
    traeger,
    ...(traeger ? {} : { hinweis: DB_OHNE_TRAEGER }),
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

/** Les points qu'une phase doit livrer, dans l'ordre de la lettre. Un point
 *  que personne ne porte n'est d'AUCUNE phase : l'inscrire dans la phase G
 *  ferait croire à un terme que rien ne tient. `dbOhneTraeger` les nomme. */
export function dbPhase(phase) {
  const p = String(phase || "");
  return Object.freeze(DB_ANFORDERUNGEN
    .filter((a) => a.phase === p
      && Object.prototype.hasOwnProperty.call(DB_TRAEGER, a.code) && DB_TRAEGER[a.code])
    .map((a) => a.code));
}

/** Les points que personne ne porte. Vide est une bonne nouvelle, et c'est
 *  la seule liste de ce fichier dont on souhaite qu'elle le soit. */
export function dbOhneTraeger() {
  return Object.freeze(DB_CODES.filter((c) =>
    !(Object.prototype.hasOwnProperty.call(DB_TRAEGER, c) && DB_TRAEGER[c])));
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

// ============================================================
//  01.10.2026 · POURQUOI LE CHAMP S'APPELLE « anforderung » ET NON « titel ».
//
//  Ces dix-sept textes sont les exigences de la lettre de la Deutsche Bahn du
//  29.09, citées dans leur langue et dans leurs termes pour que la déclaration
//  du 13.10 puisse se mesurer contre elles. Sous le nom « titel », deux gardes
//  de la maison les ont pris pour ce qu'ils ne sont pas : des titres de cloche
//  sans traduction (n°163 ⑫) et du vocabulaire d'écran resté en allemand
//  (i18n.logik). Les traduire aurait répondu à côté : l'auditeur relit SA
//  phrase, pas la nôtre. Le champ porte donc le nom de ce qu'il contient, et
//  les gardes de la cloche et de l'écran gardent ce qu'elles doivent garder.
// ============================================================
