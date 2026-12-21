// ============================================================
//  PROJEKTIERUNG · LES PROTOCOLES DU WARNSYSTEM, PRÊTS À REMPLIR
//
//  Cinq protocoles par feuille d'avertissement, pré-remplis par le plan de
//  pose (aufstellplan.js) : Aufbau, Funktionsprüfung vor Arbeitsbeginn,
//  tägliche Prüfung, Störung, Abbau. Ce fichier ne trace rien : il rend une
//  DESCRIPTION (en-tête, tableaux, cases, champs, signatures) que
//  protokollePdf.js met en page.
//
//  Ce que les protocoles contiennent :
//    · les appareils, leurs km, leur ordre : ceux du plan de pose ;
//    · le temps d'avertissement calculé : la Sicherheitsfrist de la feuille
//      (`blatt.fristS`, regeln.js) ; la mesure se note à la main ;
//    · la hauteur et l'orientation de pose : AUFSTELLREGELN (systeme.js), avec
//      leur source ;
//    · les autres points à cocher sont des lignes de FORMULAIRE de la maison,
//      pas des règles : la notice du fabricant et la BzS font foi (pied de page).
// ============================================================
import { AUFSTELLREGELN, QUELLEN } from "./systeme.js";
import { aufstellplan } from "./aufstellplan.js";

export const PROTOKOLL_ARTEN = Object.freeze(["aufbau", "funktionspruefung", "taeglich", "stoerung", "abbau"]);
export const UNTERSCHRIFTEN = Object.freeze(["Sicherungsaufsicht", "Monteur"]);
export const TAGE_JE_BLATT = 7;

export const TITEL = Object.freeze({
  aufbau: "Aufbauprotokoll Warnsystem",
  funktionspruefung: "Funktionsprüfung vor Arbeitsbeginn",
  taeglich: "Tägliche Prüfung des Warnsystems",
  stoerung: "Störungsprotokoll Warnsystem",
  abbau: "Abbauprotokoll Warnsystem",
});
const FUSS = "Maßgebend sind die Betriebsanleitung des Herstellers und die Festlegungen der BzS. Vordruck des Hauses, vorausgefüllt aus der Projektierung.";
const ROLLE = { zentrale: "Zentrale", warngeber: "Warngeber", einschaltstelle: "Einschaltstelle", ausschaltstelle: "Ausschaltstelle" };
const SEITE = { links: "links", rechts: "rechts", gleis: "im Gleis" };

const km = (x) => (typeof x === "number" && Number.isFinite(x) ? x.toFixed(3).replace(".", ",") : "");
const zahl = (x) => (typeof x === "number" && Number.isFinite(x) ? String(x).replace(".", ",") : "");
const quelle = (feld) => { const q = QUELLEN[feld.quelle]; return q ? `${q.dokument}${feld.stelle ? `, ${feld.stelle}` : ""}` : ""; };

// Une colonne : `b` = largeur relative ; `art` = "text" (pré-rempli), "leer" (à écrire), "kasten" (case).
const sp = (titel, b, art = "text") => ({ titel, b, art });
const tabelle = (titel, spalten, zeilen) => ({ art: "tabelle", titel, spalten, zeilen });
const punkte = (titel, liste) => ({ art: "punkte", titel, punkte: liste });
const felder = (titel, liste) => ({ art: "felder", titel, felder: liste });
const linien = (titel, anzahl) => ({ art: "linien", titel, anzahl });

function geraetName(g) {
  if (g.rolle === "einschaltstelle") return `${g.kennung} ${g.art === "technisch" ? [g.detektoren != null && g.detektoren > 0 ? `${g.detektoren} ×` : "", g.detektor || "Zugdetektor"].filter(Boolean).join(" ") : "Handschalter"}`;
  if (g.rolle === "ausschaltstelle") return `${g.kennung} ${g.detektor || "Ausschaltstelle"}`;
  return g.rolle === "zentrale" ? "Zentrale" : g.kennung;
}
const inFolge = (ap, folge) => folge.map((nr) => ap.geraete.find((g) => g.nr === nr)).filter(Boolean);

function kopfVon(blatt, ap) {
  return [
    ["Sicherungsplan Nr.", blatt.sicherungsplanNr || ""],
    ["Strecke", blatt.strecke || ""],
    ["Schutzgleis", (blatt.schutzgleise || []).join(" / ")],
    ["Warnbereich", `km ${km(blatt.kmKlein)} bis km ${km(blatt.kmGross)}`],
    ["Warnsystem", [ap.hersteller, ap.baureihe].filter(Boolean).join(" ") || "ohne Herstellerangabe"],
    ["Einschaltung", blatt.einschaltArt === "technisch" ? "technisch (Zugdetektor)" : blatt.einschaltArt === "handschalter" ? "Handschalter" : ""],
    ["Datum", null],
    ["Uhrzeit", null],
  ];
}

function aufbauProtokoll(ap) {
  const r = AUFSTELLREGELN;
  const regeln = [
    `Aufstellhöhe der Warngeber ca. ${zahl(r.aufstellhoeheM.wert)} m (± ${zahl(r.aufstellhoeheToleranzM.wert)} m) über Schienenoberkante (${quelle(r.aufstellhoeheM)})`,
    `Ausrichtung der Warngeber ${zahl(r.ausrichtungGrad.wert)}° (± ${zahl(r.ausrichtungToleranzGrad.wert)}°) zur Gleisachse (${quelle(r.ausrichtungGrad)})`,
    "Standorte entsprechen dem Aufstellplan (Abweichungen unter Bemerkungen)",
    "Geräte standsicher und außerhalb des Gefahrenbereichs aufgestellt",
    "Stromversorgung aller Geräte geprüft",
  ];
  if (ap.kabel) regeln.push(`Kabel verlegt und gesichert (geometrische Länge ${zahl(ap.kabel.gesamtM)} m, ohne Reserve)`);
  if (ap.funk) regeln.push("Funkverbindung aller Geräte an der Zentrale angezeigt");
  if (ap.funk && ap.funk.repeater > 0) regeln.push(`Repeater aufgestellt (${ap.funk.repeater})`);
  return [
    tabelle("Geräte in der Reihenfolge des Aufbaus", [sp("Schritt", 6), sp("Nr.", 5), sp("Gerät", 22), sp("km", 10), sp("Gleisseite", 11), sp("Anbindung", 10), sp("Kabel [m]", 9), sp("Seriennummer", 17, "leer"), sp("aufgestellt", 10, "kasten")],
      inFolge(ap, ap.reihenfolge.aufbau).map((g, i) => [String(i + 1), String(g.nr), geraetName(g), km(g.km), SEITE[g.gleisseite] || "", g.anbindung === "kabel" ? "Kabel" : "Funk", zahl(g.kabelZumVorgaengerM), null, null])),
    punkte("Kontrolle nach dem Aufbau", regeln),
    ...(ap.montagezeit ? [felder("Montagezeit", [`Vorgabe des Hauses: ${zahl(ap.montagezeit.minuten)} min · tatsächlich [min]`])] : []),
    linien("Bemerkungen", 3),
  ];
}

function funktionsProtokoll(ap, blatt, melden) {
  const frist = typeof blatt.fristS === "number" && Number.isFinite(blatt.fristS) ? blatt.fristS : null;
  if (frist == null) melden("protokoll_warnzeit_fehlt");
  const wg = ap.geraete.filter((g) => g.rolle === "warngeber");
  const ein = ap.geraete.filter((g) => g.rolle === "einschaltstelle");
  const aus = ap.geraete.filter((g) => g.rolle === "ausschaltstelle");
  return [
    tabelle("Warngeber", [sp("Nr.", 6), sp("Warngeber", 16), sp("km", 12), sp("Gleisseite", 14), sp("ausgelöst", 12, "kasten"), sp("gehört", 12, "kasten"), sp("Bemerkung", 28, "leer")],
      wg.map((g) => [String(g.nr), g.kennung, km(g.km), SEITE[g.gleisseite] || "", null, null, null])),
    tabelle("Einschaltstellen und Warnzeit", [sp("Nr.", 5), sp("Einschaltstelle", 20), sp("km", 10), sp("Gleis", 14), sp("ausgelöst", 9, "kasten"), sp("Warnzeit berechnet [s]", 18), sp("gemessen [s]", 12, "leer"), sp("ausreichend", 12, "kasten")],
      ein.map((g) => [String(g.nr), geraetName(g), km(g.km), g.gleis || "", null, frist == null ? "" : zahl(frist), null, null])),
    ...(aus.length ? [tabelle("Ausschaltstellen", [sp("Nr.", 6), sp("Ausschaltstelle", 30), sp("km", 14), sp("Warnung endet", 16, "kasten"), sp("Bemerkung", 34, "leer")],
      aus.map((g) => [String(g.nr), geraetName(g), km(g.km), null, null]))] : []),
    punkte("Ergebnis", [
      "Alle Warngeber ausgelöst und im Arbeitsbereich gehört",
      frist == null ? "Gemessene Warnzeit mindestens so lang wie die berechnete Warnzeit" : `Gemessene Warnzeit an jeder Einschaltstelle mindestens ${zahl(frist)} s`,
      "Warnsystem in Ordnung, Arbeiten können beginnen",
      "Mängel festgestellt, siehe Störungsprotokoll",
    ]),
    linien("Bemerkungen", 2),
  ];
}

function taeglichProtokoll(ap) {
  const tage = Array.from({ length: TAGE_JE_BLATT }, (_, i) => sp(String(i + 1), 8, "kasten"));
  const zeile = (text, art) => [text, ...tage.map(() => (art ? { art } : null))];
  const wg = ap.geraete.filter((g) => g.rolle === "warngeber").length;
  const zeilen = [
    zeile("Datum", "leer"), zeile("Uhrzeit", "leer"),
    zeile(`Alle Warngeber (${wg}) ausgelöst und gehört`),
    ...ap.geraete.filter((g) => g.rolle === "einschaltstelle").map((g) => zeile(`${geraetName(g)}, km ${km(g.km)}: ausgelöst`)),
    ...ap.geraete.filter((g) => g.rolle === "ausschaltstelle").map((g) => zeile(`${geraetName(g)}, km ${km(g.km)}: geprüft`)),
    zeile("Standorte unverändert wie Aufstellplan"),
    zeile("Stromversorgung / Akkus geprüft"),
    ...(ap.kabel ? [zeile("Kabel unbeschädigt")] : []),
    ...(ap.funk ? [zeile("Funkverbindung aller Geräte angezeigt")] : []),
    zeile("Kurzzeichen Sicherungsaufsicht", "leer"),
  ];
  return [tabelle("Prüfung an jedem Arbeitstag vor Arbeitsbeginn", [sp("Prüfpunkt", 44), ...tage], zeilen), linien("Bemerkungen (mit Tag)", 3)];
}

function stoerungProtokoll(ap) {
  return [
    felder("Störung", ["Festgestellt am / um", "Gemeldet von", "Gemeldet an"]),
    tabelle("Betroffenes Gerät", [sp("Nr.", 6), sp("Gerät", 28), sp("km", 14), sp("betroffen", 12, "kasten"), sp("Art der Störung", 40, "leer")],
      ap.geraete.map((g) => [String(g.nr), geraetName(g), km(g.km), null, null])),
    linien("Beschreibung", 3),
    punkte("Maßnahmen", ["Arbeiten unterbrochen, Gleisbereich geräumt", "Sicherungsaufsicht verständigt", "BzS verständigt", "Gerät instand gesetzt oder getauscht", "Funktionsprüfung wiederholt und bestanden"]),
    felder("Abschluss", ["Störung behoben am / um", "Arbeiten wieder aufgenommen um"]),
  ];
}

function abbauProtokoll(ap) {
  return [
    punkte("Vor dem Abbau", ["Arbeiten beendet, Gleisbereich geräumt", "Abbau mit der Sicherungsaufsicht abgestimmt"]),
    tabelle("Geräte in der Reihenfolge des Abbaus", [sp("Schritt", 7), sp("Nr.", 6), sp("Gerät", 27), sp("km", 12), sp("Gleisseite", 14), sp("abgebaut", 11, "kasten"), sp("unbeschädigt", 12, "kasten"), sp("Bemerkung", 11, "leer")],
      inFolge(ap, ap.reihenfolge.abbau).map((g, i) => [String(i + 1), String(g.nr), geraetName(g), km(g.km), SEITE[g.gleisseite] || "", null, null, null])),
    punkte("Nach dem Abbau", [ap.kabel ? "Kabel vollständig aufgenommen" : "Zubehör vollständig aufgenommen", "Material vollständig nach Stückliste", "Gleisbereich frei von Material"]),
    linien("Bemerkungen (Schäden, Fehlteile)", 3),
  ];
}

/**
 * Les protocoles d'UNE feuille, à partir de son plan de pose.
 * @returns {Array<{art, titel, blatt, gleis, kopf, abschnitte, unterschriften, fuss}>}
 */
export function blattProtokolle(blatt, ap, melden = () => {}) {
  if (!ap || ap.fehler || !ap.geraete.length) { melden("protokoll_ohne_aufstellplan"); return []; }
  const kopf = kopfVon(blatt, ap);
  const bau = { aufbau: () => aufbauProtokoll(ap), funktionspruefung: () => funktionsProtokoll(ap, blatt, melden), taeglich: () => taeglichProtokoll(ap), stoerung: () => stoerungProtokoll(ap), abbau: () => abbauProtokoll(ap) };
  return PROTOKOLL_ARTEN.map((art) => ({
    art, titel: TITEL[art], blatt: ap.blatt, gleis: ap.gleis, kopf, abschnitte: bau[art](),
    unterschriften: UNTERSCHRIFTEN.map((rolle) => ({ rolle })), fuss: FUSS,
  }));
}

/**
 * Tous les protocoles d'un plan.
 * @param {object} modell   plan lu
 * @param {object} plan     résultat de planen()
 * @param {object} aufbau   `optionen.aufbau`
 * @param {object} kontext  { haus, optionen, aufstellplan? } — un plan de pose déjà calculé peut être passé
 * @returns {{protokolle:Array, aufstellplan:object, hinweise:Array<{code:string}>}}
 */
export function protokolle(modell, plan, aufbau, kontext = {}) {
  const ap = kontext.aufstellplan || aufstellplan(modell, plan, aufbau, kontext);
  const hinweise = [];
  const liste = ap.blaetter.flatMap((x) => {
    const blatt = ((plan && plan.blaetter) || [])[x.blatt - 1] || {};
    return blattProtokolle(blatt, x, (code) => hinweise.push({ code, blatt: x.blatt, ...(x.gleis ? { gleis: x.gleis } : {}) }));
  });
  return { protokolle: liste, aufstellplan: ap, hinweise };
}

export { ROLLE as ROLLE_WORT };
