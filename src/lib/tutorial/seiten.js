// ============================================================
//  TUTORIAL INTÉGRÉ · LA VISITE D'UN ÉCRAN. (05.11.2026, phase 2 ; ordre de
//  Proprietaire : « le système de tutorium doit être actualisé... ça ne doit pas
//  être un module séparé mais un tutoriel qui vit sur chaque écran et qui
//  peut être activable sur chaque écran ».)
//
//  CE FICHIER EST DE LA DONNÉE ET DU CALCUL PUR. Il ne touche ni l'écran ni
//  le stockage de lui-même : la surcouche (modules/tutorial-integriert/
//  SeitenFuehrung.jsx) lit le DOM et lui passe ce qu'elle a trouvé, le
//  stockage lui est INJECTÉ comme partout dans lib/tutorial.
//
//  DEUX SOURCES, DANS CET ORDRE :
//   ① LA VISITE ÉCRITE d'un écran très utilisé (SEITEN ci-dessous) : des
//     étapes rédigées à la main, chacune accrochée à un `data-anker` qui
//     existe dans le code (un banc le vérifie). Elle vaut pour TOUS les
//     profils qui voient cet écran ; une ancre absente chez un profil (un
//     bouton qu'il n'a pas le droit de voir) est simplement sautée.
//   ② LA VISITE GÉNÉRÉE pour tout autre écran : les ancres VISIBLES de
//     l'écran, avec leur libellé (aria-label, title, titre ou premier texte),
//     rangées dans l'ordre de lecture ; chaque étape reçoit une phrase selon
//     la nature de l'élément (un filtre, une liste, un bouton …). Elle sert
//     aussi à COMPLÉTER une visite écrite dont trop peu d'ancres sont
//     visibles à cet instant.
//
//  Une visite a la forme d'un CHAPITRE de lauf.js (`kapitelPruefen` la
//  valide) : elle se compte avec `fortschrittMerken`, sous l'identifiant
//  `seite:<profil>:<vue>`, donc par profil ET par écran.
//
//  LECTURE SEULE : sur l'écran réel, la visite MONTRE ; elle ne touche, ne
//  saisit et ne signe jamais rien. Tous ses gestes sont « lesen ».
// ============================================================
import { SCHRITTE_HOECHSTENS } from "./lauf.js";
import { seiteId } from "./sichtRegister.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** Une étape écrite : l'ancre, le nom court de la zone, la phrase. */
const s = (anker, wo, satz) => ({ anker, wo, satz });

/**
 *  LES ÉCRANS LES PLUS UTILISÉS, rédigés. La clé est la vue du bureau, ou
 *  « ma:<onglet> » pour l'app du Mitarbeiter. La première étape (sans ancre)
 *  dit à quoi sert l'écran ; six étapes au plus suivent (borne de lauf.js).
 */
export const SEITEN = Object.freeze({
  lage: { titel: "Lage", schritte: [
    s(null, null, "Die Lage ist dein Startpunkt: was heute läuft und was auf dich wartet."),
    s("lage.kopf", "Kopf", "Oben stehen Datum, Kalenderwoche und ein Satz zum Tag."),
    s("start.heute", "Heute im Einsatz", "Leute, Baustellen, Schichten und der erste Beginn. „Tagesplan öffnen“ zeigt den ganzen Tag."),
    s("start.erledigen", "Jetzt erledigen", "Was heute auf dich wartet, mit der Zahl. Ein Tipp öffnet die Stelle."),
    s("start.aufgaben", "Deine Aufgaben", "Deine Aufgaben, nach Art geordnet. Das Dringende steht oben."),
    s("lage.kompass", "Kompass", "Der Kompass zeigt offene Aufgaben mit Frist und Verantwortlichem."),
  ] },
  plan: { titel: "Wochenplan", schritte: [
    s(null, null, "Der Wochenplan: welche Baustelle, welche Schicht, und wer dort arbeitet."),
    s("planung.panel", "Planungsassistent", "Der Planungsassistent schlägt für offene Posten Personen vor. Du entscheidest selbst."),
    s("wochenplan.unvollstaendig", "Unvollständig", "Hier steht, wie viele Schichten noch Angaben brauchen."),
    s("wochenplan.dichte", "Ansicht", "Hier wählst du, wie dicht der Plan angezeigt wird."),
    s("wochenplan.raster", "Raster", "Das Raster: eine Zeile je Baustelle, eine Spalte je Tag."),
    s("wochenplan.karte", "Schicht", "Eine Karte ist eine Schicht. Ein Tipp öffnet sie."),
    s("wochenplan.besetzung", "Besetzung", "Die Besetzung: wer in dieser Schicht eingeteilt ist."),
  ] },
  "ma:plan": { titel: "Plan", schritte: [
    s(null, null, "Dein Plan: deine Schichten der Woche und alles für die Anfahrt."),
    s("ma-woche", "Deine Woche", "Jeder Tag mit Baustelle und Uhrzeit, auf einen Blick."),
    s("ma-woche-aktion", "Bestätigen", "Hier bestätigst du deine Schichten, oder du siehst, dass alles beantwortet ist."),
    s("ma-plan-naechste", "Nächste Schicht", "Deine nächste Schicht mit Ort und Treffpunkt."),
    s("ma-plan-erinnerungen", "Erinnerungen", "Erinnerungen und Anfahrt: Push, Fahrzeug und freie Tage."),
    s("ma-plan-karte-details", "Details", "„Details“ öffnet eine Schicht mit allen Angaben."),
    s("mitarbeiter-notfall", "Notfall", "Im Notfall erreichst du hier sofort das Büro."),
  ] },
  "ma:heute": { titel: "Heute", schritte: [
    s(null, null, "Heute: was jetzt für dich ansteht."),
    s("start.ma.naechste", "Nächste Schicht", "Deine nächste Schicht, mit der Zeit bis zum Beginn."),
    s("start.ma.heute", "Jetzt zu tun", "Was du heute erledigen sollst. Ein Tipp führt dich hin."),
    s("start.ma.woche", "Deine nächsten 7 Tage", "Deine nächsten sieben Tage auf einen Blick."),
    s("sakra-mappe-zur-unterschrift", "Zur Unterschrift", "Hier liegen Dokumente zur Unterschrift. Du unterschreibst selbst."),
    s("ma-tabbar", "Navigation", "Unten wechselst du zwischen Heute, Plan, Stunden, Chat und den anderen Bereichen."),
  ] },
  // MA-3 (23.12.2026) : sans visite écrite, ces écrans disaient « Ein Bereich dieser Seite. Sein Name sagt, worum es geht. »
  "ma:stunden": { titel: "Stunden", schritte: [
    s(null, null, "Stunden: was für dich gezählt wurde, Tag für Tag."),
    s("ma-stunden-kopf", "Netto-Arbeitsstunden", "Deine Stunden in diesem Monat, ohne Pausen."),
    s("ma-stunden-konto-wochen", "Stundenkonto", "Ein Tipp zeigt, aus welchen Wochen dein Stundenkonto kommt."),
    s("ma-stunden-urlaub", "Urlaub", "Hier beantragst du Urlaub."),
    s("ma-stunden-nachmelden-knopf", "Tag nachmelden", "Fehlt ein Tag, meldest du ihn hier nach. Das Büro prüft ihn."),
  ] },
  "ma:chat": { titel: "Team", schritte: [
    s(null, null, "Team: deine Chats und alles, was du ans Büro schickst."),
    s("ma-team-b1.antraege", "Anträge & Belege", "Urlaub, Krankmeldung und Belege schickst du von hier ans Büro."),
    s("ma-team-b1.held-fuss", "Offene Punkte", "Was noch auf deine Antwort wartet."),
    s("ma-team-b1.suche", "Suche", "Finde eine Baustelle, eine Person oder eine Abteilung."),
    s("ma-team-b1.abteilungen", "Abteilungen", "Schreib direkt an die Abteilung, die dir hilft."),
  ] },
  "ma:tank": { titel: "Tank", schritte: [
    s(null, null, "Tank: erst anfragen, dann tanken, dann den Beleg senden."),
    s("ma-tank-neu", "Neue Anfrage", "Hier stellst du die Anfrage, bevor du tankst."),
    s("ma-tank-konto", "Mein Kraftstoff-Konto", "Ist dein Beleg kleiner als das gesendete Geld, steht die Differenz hier."),
    s("ma-tank-anfragen", "Meine Anfragen", "Alle deine Anfragen mit ihrem Stand. Ein Tipp öffnet eine; dort sendest du auch den Beleg."),
    s("kraftstoff.meine-wochen", "Meine Wochen", "Deine früheren Wochen."),
  ] },
  "ma:material": { titel: "Material", schritte: [
    s(null, null, "Material: was du mitgenommen hast und was zurück muss."),
    s("ma-material-scan", "QR-Code scannen", "Scanne den Code, wenn du etwas mitnimmst und wenn du es zurückbringst."),
    s("ma-material-stand", "Dein Stand", "Was offen ist, bei welcher Baustelle, und was das Lager noch prüft."),
    s("ma-material-bei-mir", "Noch bei mir", "Was gerade bei dir ist. Ein Tipp öffnet das Teil."),
  ] },
  "ma:antr": { titel: "Anträge", schritte: [
    s(null, null, "Anträge: alles, was du beim Büro beantragst oder meldest."),
    s("ma-antrag-urlaub", "Urlaub", "Urlaub beantragen, mit Datum von und bis."),
    s("mitarbeiter-gespraech", "Gespräch", "Du möchtest reden? Hier fragst du ein Gespräch an."),
    s("mitarbeiter-sonstige", "Sonstiger Antrag", "Für alles andere, zum Beispiel fehlende Arbeitskleidung."),
    s("mitarbeiter-tausch", "Schicht-Tausch", "Eine Schicht tauschen: erst sagt dein Kollege zu, dann entscheidet die Einsatzleitung."),
    s("ma-antrag-status", "Stand", "Hier steht, wie weit dein Antrag ist."),
  ] },
  "ma:profil": { titel: "Profil", schritte: [
    s(null, null, "Profil: deine Daten, deine Dokumente und deine Einstellungen."),
    s("mitarbeiter-lohnabrechnung", "Meine Lohnabrechnungen", "Deine Abrechnungen zum Ansehen und Herunterladen."),
    s("mitarbeiter-meine-daten", "Meine Daten", "Adresse und Telefon änderst du hier selbst."),
    s("mitarbeiter-nachweise", "Meine Nachweise", "Lade einen Schein mit Ablaufdatum hoch. Die Verwaltung prüft ihn."),
    s("ma-verfuegbarkeit", "Meine Verfügbarkeit", "Sag, an welchen Tagen du gern arbeitest und an welchen nicht."),
    s("ma-profil.benachrichtigungen", "Benachrichtigungen", "Schalte Push ein, dann erfährst du Änderungen sofort."),
    s("fuhrpark-qr-selfservice-ma", "Mein Fahrzeug", "Dein Fahrzeug, Übergabe und Rückgabe, und eine Panne melden."),
  ] },
  msgs: { titel: "Mitteilungen", schritte: [
    s(null, null, "Mitteilungen: alles, was eine Antwort braucht, an einem Ort."),
    s("dispoteam.leiste", "Dispo-Team", "Das Dispo-Team: schreib einer Kollegin oder einem Kollegen direkt."),
    s("mitteilungen.bereiche", "Bereiche", "Zwei Bereiche: die Anfragen in einer Schlange, oder Chat, Posteingang und Brett."),
    s("mitteilungen.filter.alle", "Filter", "Mit den Filtern zeigst du nur eine Art: Nachrichten, Anträge, Kraftstoff und mehr."),
    s("mitteilungen.suche", "Suche", "Die Suche findet eine Person oder ein Stichwort."),
    s("mitteilungen.aktion.oeffnen", "Aktion", "Der Knopf rechts führt direkt zur Entscheidung, zum Beispiel „LN prüfen“."),
  ] },
  ln: { titel: "Leistungsnachweise", schritte: [
    s(null, null, "Leistungsnachweise: einsammeln, prüfen, zuordnen und abrechnen."),
    s("ln.kopf", "Kopf", "Oben steht der nächste Schritt, mit der Zahl der offenen Rückgaben."),
    s("ln.kopf-anmahnen", "Anmahnen", "Fehlende Nachweise mahnst du hier an."),
    s("ln.bereiche", "Bereiche", "Die Bereiche des Moduls: Eingang, Zuordnung, Vorbereitung, Abrechnung und Archiv."),
    s("ln.womit-anfangen", "Womit anfangen", "Hier steht, was zuerst dran ist."),
    s("lnb-box-akzeptieren", "Annehmen", "Hier nimmst du einen eingereichten Nachweis an, oder du ordnest ihn von Hand zu."),
    s("ln.kasten.abgeleitet", "Abgeleiteter Nachweis", "Der abgeleitete Leistungsnachweis, mit Version und Dokument zum Öffnen."),
  ] },
  lohn: { titel: "Lohnabrechnungen", schritte: [
    s(null, null, "Lohn & Gehalt: vom automatischen Lohn bis zur Abrechnung."),
    s("lohn.betrag_hinweis", "Beträge", "Beträge je Person sehen nur Lohn, Geschäftsführung und Administrator."),
    s("lohn-zustaendig-lohn", "Zuständig", "Diese Zeile sagt, wofür diese Seite zuständig ist."),
  ] },
  lohnmonat: { titel: "Lohn-Monat", schritte: [
    s(null, null, "Der Lohn-Monat: ein Monat je Mitarbeiter, mit Stunden und Abweichungen."),
    s("lohn-zustaendig-lohnmonat", "Zuständig", "Diese Zeile sagt, wofür diese Seite zuständig ist."),
    s("lm-volet-zeit", "Zeiterfassung", "Hier öffnest du die Zeiterfassung des Monats."),
    s("ze-filter", "Filter", "Filtere nach Person, Baustelle oder Kanal."),
    s("ze-gitter", "Raster", "Das Raster zeigt jeden Tag mit Plan und Ist."),
    s("ze-klaerung", "Klärung", "Was noch zu klären ist, findest du hier."),
    s("ze-abschluss", "Abschluss", "Ist alles geprüft, schließt du den Monat hier ab."),
  ] },
  fuel: { titel: "Kraftstoff", schritte: [
    s(null, null, "Kraftstoff: Anfragen der Mitarbeiter, Belege und Konten."),
    s("kraftstoff.leitstand", "Leitstand", "Der Leitstand bündelt Anfragen und Belege."),
    s("kraftstoff.kopf", "Kopf", "Oben steht, was zu prüfen ist, mit der Zahl."),
    s("kraftstoff.bereiche", "Bereiche", "Die Bereiche: Eingang, Belege und Konten, Analyse, Einstellungen."),
    s("kraftstoff.reiter-anfragen", "Anfragen", "Der Reiter „Anfragen“ zeigt die offenen Anfragen."),
    s("kraftstoff.anfrage", "Eine Anfrage", "Eine Anfrage: wer, wann, welche Baustelle, und der Beleg."),
    s("kraftstoff.anfrage.annehmen", "Entscheiden", "Annehmen oder ablehnen entscheidest du selbst, nachdem du den Beleg geöffnet hast."),
  ] },
  fzliste: { titel: "Fuhrpark", schritte: [
    s(null, null, "Fuhrpark: die Fahrzeuge, ihre Fristen und ihr Verbrauch."),
    s("fuhrpark-verbrauch-einstellungen", "Verbrauch", "Hier steht der übliche Verbrauch von Auto und Bus."),
    s("fp.fahrzeuge", "Fahrzeuge", "Die Liste aller Fahrzeuge."),
    s("fp.fahrzeug", "Ein Fahrzeug", "Ein Fahrzeug: Kennzeichen, Modell und Stand."),
    s("fp.effizienz", "Effizienz", "Die Effizienz sagt, was gemessen ist und was noch fehlt."),
    s("fp.fahrzeug-bearbeiten", "Bearbeiten", "„Bearbeiten“ öffnet die Angaben des Fahrzeugs."),
  ] },
  unterkunft: { titel: "Unterkunft", schritte: [
    s(null, null, "Unterkunft: wer ein Bett braucht, und was du entscheidest."),
    s("unterkunft.kopf", "Kopf", "Oben steht der nächste Schritt, zum Beispiel „Bedarf entscheiden“."),
    s("unterkunft.bereiche", "Bereiche", "Die Bereiche: Entscheidung, Bestand, Baustellen und Verträge."),
    s("unterkunft.neue-anfragen", "Noch ohne Unterkunft", "Wer eingeplant ist und noch kein Bett hat, mit der Zahl."),
    s("unterkunft.seg-entscheidung", "Entscheidung oder Bedarf", "Hier wechselst du zwischen Entscheidung und Bedarf."),
    s("unterkunft-entscheidung.filter.alle", "Filter", "Die Filter ordnen die Fälle nach Prüfbedarf."),
    s("unterkunft-entscheidung.fall", "Ein Fall", "Ein Fall: Person, Baustelle, nächste Aktion. „Fakten und Entscheidung“ öffnet ihn."),
  ] },
});

/** La clé d'un écran dans SEITEN : la vue du bureau, ou « ma:<onglet> ». */
export function seitenSchluessel(profil, sicht) {
  const sch = txt(sicht);
  if (!sch) return null;
  return txt(profil) === "mitarbeiter" ? "ma:" + sch : sch;
}

/** La visite écrite d'un écran, ou `null`. */
export function geschriebeneSeite(profil, sicht) {
  const k = seitenSchluessel(profil, sicht);
  return k && Object.prototype.hasOwnProperty.call(SEITEN, k) ? SEITEN[k] : null;
}

// ------------------------------------------------------------
//  LA VISITE GÉNÉRÉE. `funde` est ce que la surcouche a trouvé à l'écran,
//  dans l'ordre de lecture : `[{ anker, label, art }]`, où `art` est l'une
//  des natures ci-dessous. Chaque nature a UNE phrase écrite ici : aucun
//  texte n'est fabriqué par concaténation, le libellé de l'écran se montre
//  à part, comme nom de la zone.
// ------------------------------------------------------------
export const ARTEN = Object.freeze(["kopf", "reiter", "filter", "eingabe", "liste", "knopf", "bereich"]);

export function artSatz(art) {
  if (art === "kopf") return "Oben auf der Seite: das Wichtigste auf einen Blick.";
  if (art === "reiter") return "Hier wechselst du zwischen den Bereichen dieser Seite.";
  if (art === "filter") return "Mit diesem Filter grenzt du die Liste ein.";
  if (art === "eingabe") return "Hier gibst du etwas ein oder suchst.";
  if (art === "liste") return "Eine Liste: ein Tipp auf einen Eintrag öffnet ihn.";
  if (art === "knopf") return "Ein Knopf für diese Aktion. Das Tutorial tippt nie für dich.";
  return "Ein Bereich dieser Seite. Sein Name sagt, worum es geht.";
}

export const GENERIERT_ANFANG = "Diese Seite in wenigen Schritten. „Weiter“ führt dich durch ihre Bereiche.";

/** La nature d'un élément, d'après son ancre et sa balise. Pur : la balise
 *  est passée en texte (« button », « input », …). */
export function artVon(anker, tag = "") {
  const a = txt(anker).toLowerCase();
  const t = txt(tag).toLowerCase();
  if (/filter/.test(a)) return "filter";
  if (t === "input" || t === "select" || t === "textarea" || /suche|eingabe|feld/.test(a)) return "eingabe";
  if (/kopf/.test(a)) return "kopf";
  if (/reiter|bereiche|tabbar|tabs|seg-|zentrale/.test(a)) return "reiter";
  if (/liste|raster|gitter|schlange|tabelle|zeilen/.test(a)) return "liste";
  if (t === "button" || t === "a") return "knopf";
  return "bereich";
}

/** Les ancres qui ne décrivent pas l'écran : la coque, le Tutorial lui-même,
 *  les sentinelles et les voiles. */
const AUSSER = [/^schale-/, /^nav\./, /^tutorial\./, /^menue-/, /^ma-tutorial$/, /^ma-kopf/, /^ma-tabbar$/, /^lade\./, /^herkunft\./,
  /^datei-vorschau/, /^pdf-seiten/, /^josan-/, /^dispoteam\.kopf/, /^start\.push-einladung/];

export function ankerZaehlt(anker) {
  const a = txt(anker);
  return !!a && !AUSSER.some((r) => r.test(a));
}

/**
 *  Les étapes générées, à partir de ce que l'écran montre. Une ancre ne se
 *  montre qu'une fois (la première, dans l'ordre de lecture) ; `schon` écarte
 *  les ancres qu'une visite écrite a déjà montrées ; `platz` borne le nombre.
 */
export function generierteSchritte(funde, { schon = [], platz = SCHRITTE_HOECHSTENS - 1 } = {}) {
  const gesehen = new Set((schon || []).map(txt));
  const out = [];
  for (const f of Array.isArray(funde) ? funde : []) {
    if (out.length >= platz) break;
    const a = txt(f && f.anker);
    if (!ankerZaehlt(a) || gesehen.has(a)) continue;
    gesehen.add(a);
    const art = ARTEN.includes(f.art) ? f.art : "bereich";
    out.push({ anker: a, wo: txt(f.label).slice(0, 60) || null, satz: artSatz(art) });
  }
  return out;
}

/**
 *  LA VISITE D'UN ÉCRAN, prête à jouer. `sichtbar(anker)` dit si une ancre
 *  est visible à cet instant (la surcouche la mesure) ; `funde` est le relevé
 *  de l'écran pour compléter ou générer. Rend un objet de la forme d'un
 *  chapitre de lauf.js, ou `null` quand l'écran ne montre rien à expliquer.
 */
export function seitenTour(profil, sicht, { sichtbar = () => true, funde = [], titel = "" } = {}) {
  const id = seiteId(profil || "unbekannt", sicht || "seite");
  const geschrieben = geschriebeneSeite(profil, sicht);
  let schritte = [];
  let art = "generiert";
  if (geschrieben) {
    const da = geschrieben.schritte.filter((x) => !x.anker || sichtbar(x.anker));
    if (da.some((x) => x.anker)) { schritte = da; art = "geschrieben"; }
  }
  // Une visite écrite dont trop peu d'ancres sont là se COMPLÈTE par le relevé ;
  // sans visite écrite, le relevé fait toute la visite.
  if (schritte.filter((x) => x.anker).length < 3) {
    const anfang = geschrieben ? geschrieben.schritte.filter((x) => !x.anker) : [];
    const basis = schritte.length ? schritte : anfang.length ? anfang : [{ anker: null, wo: null, satz: GENERIERT_ANFANG }];
    const plus = generierteSchritte(funde, { schon: basis.map((x) => x.anker).filter(Boolean), platz: SCHRITTE_HOECHSTENS - basis.length });
    schritte = [...basis, ...plus];
    if (art === "geschrieben" && plus.length) art = "ergaenzt";
  }
  if (!schritte.some((x) => x.anker)) return null;
  return {
    id, profil: txt(profil) || "unbekannt", sicht: txt(sicht) || "seite", art,
    titel: txt(titel) || (geschrieben && geschrieben.titel) || "Diese Seite",
    wozu: "Diese Seite erklären",
    schritte: schritte.slice(0, SCHRITTE_HOECHSTENS).map((x, i) => ({ id: "s" + (i + 1), anker: x.anker || null, wo: x.wo || null, satz: x.satz, geste: "lesen" })),
  };
}

/**
 *  L'ÉTAPE VALIDE la plus proche, à partir de `ab`, dans le sens `richtung`
 *  (+1 en avant, -1 en arrière), `ab` compris : une étape sans ancre vaut
 *  toujours, une étape à ancre seulement si `sichtbar(anker)` le dit À CET
 *  INSTANT. Rend -1 quand il n'y en a plus. C'est ce qui permet à la visite
 *  de survivre à une refonte de l'écran : une zone retirée, déplacée ou
 *  repliée (05.11.2026, « le tutoriel doit faire attention aux updates de
 *  front end en cours ») se saute sans un mot.
 */
export function gueltigerSchritt(schritte, ab, richtung = 1, sichtbar = () => true) {
  const liste = Array.isArray(schritte) ? schritte : [];
  const r = richtung < 0 ? -1 : 1;
  for (let i = Math.floor(+ab) || 0; i >= 0 && i < liste.length; i += r) {
    const x = liste[i];
    if (!x) continue;
    if (!x.anker) return i;
    let da;
    try { da = !!sichtbar(x.anker); } catch { da = false; }
    if (da) return i;
  }
  return -1;
}

// ------------------------------------------------------------
//  L'INVITATION : UN PULSE UNIQUE SUR LE BOUTON D'AIDE, JAMAIS UN MODAL
//  (K16-PHASE2-ENTSCHEIDUNGEN.md, décision ④ ; concept §11, point 4). Montré
//  une fois sur un écran pour un profil, il s'éteint ; la visite reste
//  ouverte à tout moment par le bouton. Rien ne se lance de soi-même.
// ------------------------------------------------------------
import { ANGEBOTEN_SEITEN_KEY } from "./schluessel.js"; export { ANGEBOTEN_SEITEN_KEY };

function angebotenLesen(speicher) {
  if (!speicher || typeof speicher.getItem !== "function") return null;
  try {
    const roh = speicher.getItem(ANGEBOTEN_SEITEN_KEY);
    if (roh == null) return {};
    const o = JSON.parse(roh);
    return o && typeof o === "object" && !Array.isArray(o) ? o : null;
  } catch { return null; }
}

/** Le pulse a-t-il déjà été montré ici ? `null` quand on ne peut pas le lire :
 *  alors on ne pulse PAS (on ne pulserait sinon à chaque ouverture). */
export function seiteAngeboten(speicher, id) {
  const o = angebotenLesen(speicher);
  return o == null ? null : !!o[txt(id)];
}

export function seiteAngebotenMerken(speicher, id) {
  const o = angebotenLesen(speicher);
  if (o == null || !txt(id)) return false;
  try { speicher.setItem(ANGEBOTEN_SEITEN_KEY, JSON.stringify({ ...o, [txt(id)]: 1 })); return true; } catch { return false; }
}
