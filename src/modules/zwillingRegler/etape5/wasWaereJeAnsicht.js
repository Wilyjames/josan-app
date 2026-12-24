// ============================================================
//  Z1 · Konzept Zeile 201 (13.12.2026) — « WAS WÄRE WENN? » AUF JEDEM SCHIRM MIT BANDE (clé zwilling:was_waere_ueberall_1213 ;
//  AUS : la bande d'hier, octet pour octet).
//
//  Pour chaque vue de modulKarte.js qui porte la bande (pas `ohneBand`) : les sortes du simulateur COMMUN
//  (../leitstand/simulator.js, `simulieren` / `vorschauZeilen`) qui ont un sens sur CET écran, la première étant celle
//  proposée d'abord, et ce qui pré-remplit les entrées à partir de ce que l'écran et la bande savent déjà (semaine en
//  cours ou suivante, la Baustelle du premier fait, le profil qui regarde). Un écran sans sorte sensée porte une RAISON
//  allemande (`nichtAnwendbar`), jamais une sorte inventée :
//   · écrans de paie (`schutz: "lohn"`) : aucune simulation — ni montant, ni heures par personne (bases du Lohn) ;
//   · Verlauf, Papierkorb : ils montrent ce qui a été — une hypothèse sur demain n'y a pas d'objet ;
//   · Notation : des points sur des personnes à partir de faits saisis — une semaine supposée inventerait des points.
//  La sorte « fahrgemeinschaft » (Szenarien A–D) demande adresses et distances que seul l'écran de la Fahrgemeinschaft lit :
//  la bande y propose les sortes du plan et renvoie aux Szenarien de l'écran (`hinweis`).
//  Pur : aucun React, aucun réseau, aucune clé lue.
// ============================================================
import { MODUL_KARTE } from "./modulKarte.js";
import { BUERO_PROFILE } from "../stand.js"; import { berlinTag } from "../../../lib/dates.js";

export const AP = "ausfall_personal";
export const PB = "plan_baustelle";
export const VT = "vertretung";
export const AA = "ablauf_ausfall";
/** Les sortes que le panneau de la bande sait jouer (les quatre du simulateur commun sans écran propre). */
export const BAND_ARTEN = Object.freeze([AP, PB, VT, AA]);
export const LOKAL = Object.freeze([AP, PB, AA]);   // calculées dans le navigateur, sur une copie
export const NUR_SIMULIERT = "Nur simuliert — nichts wird geändert.";
/** Les noms des sortes (les mêmes que SIM_ARTEN du simulateur commun ; le banc vérifie l'égalité). */
export const ART_NAME = Object.freeze({ [AP]: "Personal fällt aus", [PB]: "Baustelle fällt aus", [VT]: "Büro fehlt", [AA]: "Funktion im Ablauf fehlt" });

const e = (arten, warum, extra = {}) => Object.freeze({ arten: Object.freeze(arten), warum, woche: "naechste", ...extra });
const na = (grund) => Object.freeze({ arten: Object.freeze([]), nichtAnwendbar: grund });

const PLAN = "Der Wochenplan durchgespielt: die Kette Beauftragt → Geplant → Bestätigt und die Schichten mit Person, vorher und nachher.";
const BESTAET = "Was in der nächsten Woche bestätigt bleibt, wenn Personen einer Funktion ausfallen oder eine Baustelle ruht.";
const IST = "Die laufende Woche: was von Plan und Durchführung bleibt, wenn Personen ausfallen oder eine Baustelle ruht.";
const ABWES = "Ein Ausfall wie ein Antrag: welche Schichten ohne Person bleiben, wie viele Stunden fehlen.";
const ABLAUF = "Welche Schritte liegen bleiben und wann die Abläufe enden — dazu, wer die Zeilen eines fehlenden Büros übernimmt.";
const LN = "Leistungsnachweise folgen dem Plan: welche Stunden und Schichten eine ruhende Baustelle oder ein Ausfall wegnimmt.";
const GELD = "Nur Stunden und Schichten aus dem Plan, nie ein Betrag: was eine ruhende Baustelle oder ein Ausfall am Einsatz ändert.";
const FZ = "Fahrten folgen dem Plan: welche Schichten wegfallen, wenn eine Baustelle ruht oder Fahrer ausfallen.";
const FZ_BUERO = "Wer die Eingänge übernimmt, wenn das Büro des Fuhrparks fehlt (Vorschau des Servers, nur lesen).";
const RES = "Material und Unterkunft folgen dem Plan: welche Schichten wegfallen, wenn eine Baustelle ruht oder Personen ausfallen.";
const NACHWEIS = "Ist die Sperre eingeschaltet, fällt die Person mit einem abgelaufenen Nachweis aus. Was das an Schichten kostet — und wer die Zeilen übernimmt, wenn ein Büro fehlt.";
const BUERO = "Wer die Zeilen des Katalogs übernimmt, wenn ein Büro fehlt (Vorschau des Servers, nur lesen).";
const QM = "Wer die Zeilen der Qualität übernimmt, wenn ein Büro fehlt, und was eine ruhende Baustelle am Plan ändert.";
const LEITUNG = "Alle Sorten des gemeinsamen Simulators: Personal, Baustelle, Büro, Ablauf.";

const LOHN_GRUND = "nicht anwendbar: Lohnschirme zeigen nur den Fortschritt — eine Simulation rechnete Stunden je Person und damit Lohngrundlagen; kein Betrag, keine Annahme (Lohnschutz).";

export const WAS_WAERE_JE_ANSICHT = Object.freeze({
  // Planung
  plan: e([AP, PB], PLAN),
  unbest: e([AP, PB], BESTAET),
  bestaetigungen: e([AP, PB], BESTAET),
  durchfuehrung: e([AP, PB], IST, { woche: "diese" }),
  abwesenheiten: e([AP, PB], ABWES),
  urlaubverw: e([AP, PB], ABWES),
  antr: e([AP, PB], "Vor der Entscheidung: was ein Ausfall oder eine ruhende Baustelle am Plan der nächsten Woche ändert."),
  wa: e([AP, PB], "Vor dem Versand: welche Schichten nach einem Ausfall noch eine Person haben."),
  msgs: e([AP, VT], "Was ein Ausfall am Plan ändert — und wer die Anfragen übernimmt, wenn ein Büro fehlt.", { woche: "diese" }),
  // Abläufe & Koordination
  koord: e([AA, VT], ABLAUF),
  todos: e([AA, VT], ABLAUF),
  todosall: e([AA, VT], ABLAUF),
  berichte: e([AA, AP], "Die Abläufe in Arbeit, wenn eine Funktion fehlt, und was ein Ausfall am Plan der Woche ändert.", { woche: "diese" }),
  // LN & Projekte
  ln: e([PB, AP], LN, { woche: "diese" }),
  postfach: e([PB, VT], "Welche Nachweise eine ruhende Baustelle nicht mehr erwarten lässt — und wer das Postfach übernimmt, wenn ein Büro fehlt.", { woche: "diese" }),
  projekte: e([PB, AP], "Die LV-Hülle folgt dem Plan: welche Stunden eine ruhende Baustelle oder ein Ausfall wegnimmt."),
  // Geld
  fuel: e([PB], "Tankbelege folgen den geplanten Fahrten: welche Schichten eine ruhende Baustelle wegnimmt. Kein Betrag.", { woche: "diese" }),
  lohn: na(LOHN_GRUND),
  lohnauto: na(LOHN_GRUND),
  lohnmonat: na(LOHN_GRUND),
  loehne: na(LOHN_GRUND),
  finanzen: e([PB, AP], GELD, { woche: "diese" }),
  rentab: e([PB, AP], GELD, { woche: "diese" }),
  statzuord: e([PB], GELD, { woche: "diese" }),
  statkosten: e([PB, AP], GELD, { woche: "diese" }),
  kosten: e([PB, AP], GELD, { woche: "diese" }),
  defizit: e([PB, AP], GELD, { woche: "diese" }),
  quartal: e([PB, AP], GELD, { woche: "diese" }),
  monat: e([PB, AP], GELD, { woche: "diese" }),
  bilanz: e([AP, PB], "Was in dieser Woche verhindert werden müsste, wenn Personen ausfallen: Schichten ohne Person, in Stunden.", { woche: "diese" }),
  // Ressourcen
  fzliste: e([PB, AP], FZ),
  fzzuord: e([PB, AP], FZ),
  fzprotokoll: e([PB, AP], FZ),
  fzpostfach: e([VT], FZ_BUERO, { profil: "fuhrpark" }),
  fzfuehrerschein: e([AP, PB], "Ein abgelaufener Führerschein heißt: der Fahrer fällt aus. Was das an Schichten kostet."),
  fzadac: e([PB, AP], FZ),
  fzwartung: e([PB, AP], FZ),
  fzereignis: e([PB, AP], FZ),
  fzfahrten: e([PB, AP], FZ),
  fzversicherung: e([VT], FZ_BUERO, { profil: "fuhrpark" }),
  fzkosten: e([PB], "Nur Fahrten und Schichten aus dem Plan, nie ein Betrag: was eine ruhende Baustelle wegnimmt.", { woche: "diese" }),
  fahrgemeinschaft: e([PB, AP], "Fahrgemeinschaften folgen dem Plan: welche Schichten wegfallen, wenn eine Baustelle ruht oder Personen ausfallen.",
    { hinweis: "Die Szenarien A–D der Fahrgemeinschaft brauchen Adressen und Entfernungen, die nur dieser Schirm liest: dort unter „Szenarien“." }),
  material: e([PB, AP], RES),
  matverfolgung: e([PB, AP], RES),
  unterkunft: e([PB, AP], RES),
  // Verwaltung & Konformität
  stamm: e([AP, VT], NACHWEIS, { profil: "verwaltung" }),
  dokumente: e([AP, VT], NACHWEIS, { profil: "verwaltung" }),
  schulungen: e([AP, VT], NACHWEIS, { profil: "verwaltung" }),
  psakleidung: e([AP, VT], NACHWEIS, { profil: "verwaltung" }),
  medizinisch: e([AP, VT], "Fällige Vorsorge heißt: die Person fällt aus — ohne Gesundheitsangaben, nur Schichten und Stunden.", { profil: "verwaltung" }),
  datencenter: e([VT], BUERO, { profil: "verwaltung" }),
  auditmappe: e([VT, PB], QM, { profil: "qm" }),
  abweichungen: e([VT, PB], QM, { profil: "qm" }),
  qmcockpit: e([VT, PB], QM, { profil: "qm" }),
  ueberwachung: e([VT, PB], QM, { profil: "qm" }),
  dokumentation: e([VT], BUERO, { profil: "verwaltung" }),
  notation: na("nicht anwendbar: die Notation vergibt Punkte an Personen aus erfassten Fakten — eine angenommene Woche würde Punkte erfinden."),
  verlauf: na("nicht anwendbar: der Verlauf zeigt, was war — eine Annahme über morgen hat hier keinen Gegenstand."),
  speicher: na("nicht anwendbar: der Papierkorb zeigt, was war — eine Annahme über morgen hat hier keinen Gegenstand."),
  // Kommunikation & Smart, Leitung
  diagnose: e([VT], "Die Gesundheit des Zwillings: wie viele Zeilen des Katalogs ohne Empfänger blieben, wenn ein Büro fehlt.", { profil: "master" }),
  cockpit: e([AP, PB, VT, AA], LEITUNG),
  gfcockpit: e([AP, PB, VT, AA], LEITUNG),
  ziele: e([AP, PB, VT], "Jedes Ziel misst die Kette: was ein Ausfall, eine ruhende Baustelle oder ein fehlendes Büro an ihr ändert."),
});

// ------------------------------------------------------------
//  Z1 · L7 (13.12.2026, clé zwilling:grenzen_l7_1213, lue par l'appelant et passée en `{ grenzen }` : ce fichier reste pur).
//  Notation, Verlauf et Papierkorb reçoivent « Was wäre » avec le MÊME simulateur commun, sans rien inventer sur ce
//  qu'ils montrent : aucune Annahme ne touche un point, une entrée du Verlauf ou un objet du Papierkorb. Ce qui se joue :
//   · Notation : qui reprend les décisions de Notation (Einsatzleitung, Geschäftsführung) quand un bureau manque ;
//   · Verlauf : quels pas d'un Ablauf restent en plan si une Funktion manque, et qui reprend les lignes d'un bureau absent ;
//   · Papierkorb : qui reprend les lignes de la Verwaltung (restaurer, purger) quand ce bureau manque.
//  GARDE DE PAIE : les quatre écrans de Lohn (lohn, lohnauto, lohnmonat, loehne) restent SANS « Was wäre », clé allumée
//  ou non — une simulation y calculerait des heures par personne, donc des bases de paie (LOHN_GRUND, inchangé).
// ------------------------------------------------------------
export const L7_LOHN_OHNE = Object.freeze(["lohn", "lohnauto", "lohnmonat", "loehne"]);
export const WAS_WAERE_L7 = Object.freeze({
  notation: e([VT], "Die Notation bleibt, wie sie ist: durchgespielt wird nur, wer die Entscheidungen der Notation übernimmt, wenn ein Büro fehlt. Kein Punkt wird angenommen.", { profil: "einsatzleiter", woche: "diese" }),
  verlauf: e([AA, VT], "Der Verlauf bleibt, wie er war: durchgespielt wird, welche Schritte der Abläufe liegen bleiben, wenn eine Funktion fehlt, und wer die Zeilen eines fehlenden Büros übernimmt.", { woche: "diese" }),
  speicher: e([VT], "Der Papierkorb bleibt, wie er ist: durchgespielt wird nur, wer Wiederherstellen und Leeren übernimmt, wenn das Büro der Verwaltung fehlt.", { profil: "verwaltung", woche: "diese" }),
});

/** Le panneau d'une vue : { arten, warum, woche, profil?, hinweis? } | { arten: [], nichtAnwendbar } | null (pas de bande). */
export function wasWaereFuer(view, { grenzen = false } = {}) {
  const m = MODUL_KARTE[String(view || "")];
  if (!m || m.ohneBand) return null;
  if (grenzen && WAS_WAERE_L7[view] && !L7_LOHN_OHNE.includes(view)) return WAS_WAERE_L7[view];
  return WAS_WAERE_JE_ANSICHT[view] || null;
}

/** Les vues dont la bande joue VRAIMENT une simulation (au moins une sorte). */
export function wasWaereViews({ grenzen = false } = {}) {
  return Object.keys(WAS_WAERE_JE_ANSICHT).filter((v) => (wasWaereFuer(v, { grenzen }) || { arten: [] }).arten.length);
}

// ------------------------------------------------------------
//  Ce que l'écran sait déjà → les entrées pré-remplies
// ------------------------------------------------------------
const txt = (v) => (v == null ? "" : String(v)).trim();
const plusTage = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const montagVonTag = (iso) => { const d = new Date(`${String(iso).slice(0, 10)}T12:00:00Z`); return plusTage(String(iso).slice(0, 10), -((d.getUTCDay() + 6) % 7)); };
/** Le lundi d'une semaine du plan en ISO (« 2026-12-14 » ou « 14.12.2026 »). */
function montagIso(w) {
  const m = txt(w && w.monday);
  if (/T.*(?:Z|[+-]\d{2}:?\d{2})$/.test(m)) { const d = new Date(m); return Number.isNaN(d.getTime()) ? "" : berlinTag(d); }   // 24.12 : le plan range minuit de Berlin en UTC (« …-20T23:00Z » = lundi 21) ; lu sans fuseau, aucune semaine n'était trouvée
  let r = /^(\d{4})-(\d{2})-(\d{2})/.exec(m);
  if (r) return `${r[1]}-${r[2]}-${r[3]}`;
  r = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(m);
  return r ? `${r[3]}-${r[2].padStart(2, "0")}-${r[1].padStart(2, "0")}` : "";
}

/** La semaine du plan voulue (« diese » / « naechste ») parmi celles lues, ou null. */
export function wocheFuer(weeks, heute, welche = "naechste") {
  if (!Array.isArray(weeks) || !/^\d{4}-\d{2}-\d{2}$/.test(txt(heute))) return null;
  const ziel = plusTage(montagVonTag(heute), welche === "diese" ? 0 : 7);
  return weeks.find((w) => montagIso(w) === ziel) || null;
}

/** Les choix tirés d'une semaine (einsaetze de ketteVoll) : fonctions (avec le nombre de personnes) et Baustellen (par heures). */
export function optionenAusEinsaetzen(einsaetze) {
  const fn = new Map(), bs = new Map();
  for (const x of Array.isArray(einsaetze) ? einsaetze : []) {
    if (!x || !x.e) continue;
    const f = txt(x.e.funktion);
    if (x.geplant && f) { if (!fn.has(f)) fn.set(f, new Set()); fn.get(f).add(txt(x.e.name)); }
    const b = txt(x.baustelle);
    if (b && b !== "—") bs.set(b, (bs.get(b) || 0) + (Number(x.stunden) || 0));
  }
  const funktionen = [...fn].map(([name, p]) => ({ name, personen: p.size })).sort((a, b) => b.personen - a.personen || (a.name < b.name ? -1 : 1));
  const baustellen = [...bs].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([b]) => b).slice(0, 12);
  return { funktionen, baustellen };
}

/**
 * Les entrées pré-remplies d'une sorte, d'après ce que l'écran sait : la fonction la plus planifiée, la Baustelle du premier
 * fait de la bande (si elle est au plan), le profil qui regarde (s'il est un Büro), sinon l'indice de la vue.
 */
export function vorbelegung(art, { optionen = null, beste = null, drole = "", eintrag = null, funktionenNetz = null } = {}) {
  const o = optionen || { funktionen: [], baustellen: [] };
  if (art === AP) return { art, funktion: o.funktionen[0] ? o.funktionen[0].name : "", anzahl: 1 };
  if (art === PB) {
    const b = beste && txt(beste.baustelle);
    return { art, baustelle: b && o.baustellen.includes(b) ? b : (o.baustellen[0] || "") };
  }
  if (art === VT) {
    const p = BUERO_PROFILE.includes(drole) ? drole : (eintrag && eintrag.profil) || BUERO_PROFILE[0];
    return { art, abwesend: [p] };
  }
  if (art === AA) {
    const f = (Array.isArray(funktionenNetz) ? funktionenNetz : []).find((x) => x && x.id && !x.archiviert && !x.archiviert_am);
    return { art, funktionId: f ? f.id : "", abTag: 0, tage: 5 };
  }
  return { art };
}

/** Les entrées effectives : le pré-remplissage, recouvert par ce que la personne a choisi (si le choix existe encore). */
export function eingabenFuer(art, gewaehlt, ctx = {}) {
  const vor = vorbelegung(art, ctx);
  if (!gewaehlt) return vor;
  const o = ctx.optionen || { funktionen: [], baustellen: [] };
  const m = { ...vor, ...gewaehlt };
  return {
    ...m,
    ...(art === AP && !o.funktionen.some((f) => f.name === m.funktion) ? { funktion: vor.funktion } : {}),
    ...(art === PB && !o.baustellen.includes(m.baustelle) ? { baustelle: vor.baustelle } : {}),
  };
}

/** Une sorte est-elle prête à jouer ? */
export const bereit = (w) => !!w && (w.art === AP ? !!txt(w.funktion) && Number(w.anzahl) >= 1
  : w.art === PB ? !!txt(w.baustelle) : w.art === VT ? Array.isArray(w.abwesend) && w.abwesend.length > 0
    : w.art === AA ? !!txt(w.funktionId) : false);

/** Un refus du serveur, en allemand, jamais le message brut. */
export function nichtGelesenText(r) {
  const c = String((r && r.code) || "");
  if (c === "42501") return "Nicht gelesen: diese Vorschau ist dem Büro vorbehalten.";
  if (c === "55000") return "Nicht gelesen: der Regler ist gerade ausgeschaltet.";
  return "Nicht gelesen — bitte später erneut versuchen.";
}
