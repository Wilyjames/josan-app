// ============================================================
//  JOSAN HANDELN 10 (S2-HANDELN, 23.12.2026) — NEUF GESTES DE PLUS : clé `josan:zwilling_eins_1223` (appelés par handelnBuero.js seulement).
//
//  Cinq écrivent, par la porte que l'écran du module utilise : Dokument anfordern, Aufgabe ablehnen, Werkstatt-Termin, Protokoll anfordern,
//  Abweichung erfassen. Quatre restent une DÉCISION de la personne dans son écran (argent, congé, maladie, matériel : l'écran fait des
//  suites que Josan ne refait pas) : Josan rassemble les faits, les montre, et ouvre l'écran. Il ne dit jamais « genehmigt ».
// ============================================================
import { personenImSatz } from "./handelnEmpfaenger.js"; import { laufIdNeu } from "./handelnKonto.js";
import { STUFE } from "../../lib/assistent/auftraege.js";
import { DROLE_LABEL } from "../../lib/roles.js";
import { anzeigeTag, berlinTag, dayDate, isoDay } from "../../lib/dates.js";
import { weekEinsaetze, niemandVorOrt } from "../../lib/woche.js";
import { txt, klein, nurZeichen, rufNeu, homonym, nein, RUECKNAHME, sdVon, maVon, orteIm, periodeLesen, nachrichten, stand } from "./handelnBueroHilfe.js";

export const MEHR_TUER = Object.freeze({ DOKUMENT: "dokumentAnfordern", ABLEHNEN: "aufgabeAblehnen", TERMIN: "werkstattTermin", ABWEICHUNG: "abweichungErfassen" });
export const MEHR_ZURUECK = Object.freeze({ dokumentAnfordern: "dokumentAnfordernZurueck", aufgabeAblehnen: "aufgabeAblehnenZurueck", werkstattTermin: "werkstattTerminWeg" });

const oeffnen = (view, text) => ({ porte: "gehZu", args: { ziel: view, view }, text });
/** La personne nommée : `{ person }`, `{ halt }`, ou rien. */
function person(o) { const { personen, mehrdeutig } = personenImSatz(o.satz, maVon(o.welt)); return mehrdeutig.length ? { halt: homonym(mehrdeutig) } : personen.length > 1 ? { halt: "Bitte nur eine Person nennen." } : { person: personen[0] || null }; }
const spanne = (v) => (v.von === v.bis ? anzeigeTag(v.von) : `${anzeigeTag(v.von)} bis ${anzeigeTag(v.bis)}`);
const wissen = (o, q) => (o.welt && o.welt.wissen ? o.welt.wissen[q] : null) || null;
const kurz = (l, n = 5) => (l.length > n ? `${l.slice(0, n).join(" · ")} · und ${l.length - n} weitere` : l.join(" · "));

// ---- 1. un document qui manque --------------------------------------------------
/** Le type nommé : le nom entier, sinon un mot qu'un seul type porte. */
function typIm(satz, typen) {
  const s = ` ${klein(satz).replace(/[^\p{L}\d]+/gu, " ")} `; const n = (t) => ` ${klein(t.name).replace(/[^\p{L}\d]+/gu, " ").trim()} `; const da = typen.filter((t) => t && txt(t.name));
  const ganz = da.filter((t) => s.includes(n(t))).sort((a, b) => b.name.length - a.name.length)[0]; if (ganz) return ganz;
  const l = da.filter((t) => n(t).trim().split(" ").some((w) => w.length >= 5 && s.includes(` ${w} `) && da.filter((x) => n(x).includes(` ${w} `)).length === 1)); return l.length === 1 ? l[0] : null;
}
async function dokumentLesen(o) {
  const v = wissen(o, "r_verwaltung"); if (!v || !Array.isArray(v.maDokumente) || !Array.isArray(v.dokumentTypen)) return { halt: "Die Dokumente sind nicht gelesen. Es wird nichts gesendet." };
  const { laeuftAbListe } = await import("../verwaltung/logic.js"); const p = person(o); if (p.halt) return p;
  const ab = laeuftAbListe(v.maDokumente, v.dokumentTypen, maVon(o.welt), o.jetzt).filter((d) => !d.maFehlt && d.kategorie !== "medizinisch" && (!p.person || txt(d.mitarbeiterId) === p.person.maId));
  const lage = (d) => `${d.typName}, ${d.status === "abgelaufen" ? "abgelaufen seit" : "läuft ab am"} ${anzeigeTag(d.ablaufAm)}`; const typ = typIm(o.satz, v.dokumentTypen);
  if (!p.person || (!typ && ab.length !== 1)) return { halt: "Josan braucht eine Person und ein Dokument. Zum Beispiel: Fordere den Personalausweis von Max Muster an", zeilen: ab.length ? [["Abgelaufen oder bald fällig", kurz(ab.map((d) => `${txt(d.maName)}: ${lage(d)}`))]] : [] };
  const t = typ || v.dokumentTypen.find((x) => x.id === ab[0].typId); const hat = v.maDokumente.filter((d) => d && !d.deletedAt && txt(d.mitarbeiterId) === p.person.maId && d.typId === t.id); const eins = ab.find((d) => d.typId === t.id);
  const zeilen = [["An", p.person.name], ["Dokument", t.name], ["Stand", eins ? lage(eins).slice(t.name.length + 2) : hat.length ? "liegt vor und ist gültig" : "fehlt"]];
  if (hat.length && !eins) return { halt: "Dieses Dokument liegt vor und ist gültig. Es wird nichts angefordert.", zeilen };
  return { zeilen, schritt: { porte: MEHR_TUER.DOKUMENT, args: { maId: p.person.maId, typId: t.id, dokumentId: eins ? eins.id : null, profil: o.kontext.drole }, text: `${p.person.name} bitten, das Dokument in der App hochzuladen` } };
}

// ---- 2. refuser une tâche, avec son motif ----------------------------------------
const ABLEHNEN = /^(?:bitte\s+)?lehn\S*\s+(?:die\s+|eine\s+)?aufgabe\b\s*(.*?)\s*\bab\b\s*(?:[:,]\s*|$)(?:weil\s+|grund:?\s*)?(.*)$/iu;
async function ablehnenLesen(o) {
  const m = ABLEHNEN.exec(o.satz); const bsp = "Zum Beispiel: Lehn die Aufgabe „Vertrag prüfen“ ab: dafür fehlt uns die Unterlage"; if (!m) return { halt: bsp };
  const wort = klein(m[1].replace(/["„“”»«]/gu, "").replace(/\bmit\s+(?:einer\s+)?begründung\b/iu, "")); const grund = txt(m[2]).replace(/[.!]+$/u, "");
  const todos = await o.lesen.todos(o.kontext.drole); if (!todos) return { halt: "Die Aufgaben sind nicht gelesen. Es wird nichts geändert." };
  const ich = o.kontext.drole; const { istEndzustand } = await import("../koordination/logic.js");
  // Refuser, c'est dire à qui l'a donnée qu'on ne la fait pas : seulement une tâche reçue d'un autre service, encore en cours.
  const meine = todos.filter((t) => t && !istEndzustand(t) && t.besitzerRolle === ich && t.zugewiesenVon && t.zugewiesenVon !== ich && !["blockiert", "erledigt"].includes(t.status));
  const l = wort ? meine.filter((t) => klein(t.titel).includes(wort)) : []; const genau = l.filter((t) => klein(t.titel) === wort); const eins = genau.length === 1 ? genau : l;
  if (!wort) return { halt: bsp, zeilen: meine.length ? [["Deine offenen Aufgaben", kurz(meine.map((t) => txt(t.titel)))]] : [] };
  if (eins.length !== 1) return { halt: eins.length ? `Mehrere Aufgaben passen: ${kurz(eins.map((t) => txt(t.titel)))}. Bitte den ganzen Titel nennen.` : "Diese Aufgabe hat dir niemand gegeben, oder sie ist schon abgeschlossen." };
  const t = eins[0]; const von = DROLE_LABEL[t.zugewiesenVon] || t.zugewiesenVon; const zeilen = [["Aufgabe", txt(t.titel)], ["Gegeben von", von], ["Bis", t.deadline ? anzeigeTag(berlinTag(new Date(t.deadline))) : "ohne Frist"]];
  if (!grund) return { halt: `Es fehlt der Grund. ${bsp}`, zeilen };
  const text = `Aufgabe „${txt(t.titel)}“ abgelehnt: ${grund}`;
  return { zeilen: [...zeilen, ["Grund", grund], ["Danach", "Die Aufgabe steht auf blockiert, mit deinem Grund"]],
    schritte: [{ porte: MEHR_TUER.ABLEHNEN, args: { id: t.id, grund, vorher: t.status || "offen", profil: ich }, text: "Die Aufgabe mit deinem Grund auf blockiert setzen" },
      { porte: "sende", args: { id: `josan-aufgabe-abgelehnt:${laufIdNeu()}:${t.id}`, an: `dispo:${t.zugewiesenVon}`, anName: von, typ: "mitteilung", titel: "Aufgabe abgelehnt", text, betreff: text }, text: `${von} den Grund mitteilen` }] };
}

// ---- 3. un rendez-vous à l'atelier -----------------------------------------------
const UHR = /\bum\s+(\d{1,2})(?:[:.](\d{2}))?\s*(?:uhr)?\b/iu;
function fahrzeugIm(o, fahrzeuge) { const s = nurZeichen(o.satz); const l = (fahrzeuge || []).filter((x) => x && !x.deletedAt && nurZeichen(x.kennzeichen).length >= 4 && s.includes(nurZeichen(x.kennzeichen))); return l.length === 1 ? l[0] : null; }
async function terminLesen(o) {
  const q = wissen(o, "r_fuhrpark"); if (!q || !Array.isArray(q.fahrzeuge)) return { halt: "Die Fahrzeuge sind nicht gelesen. Es wird nichts geändert." };
  const i = o.satz.search(/:\s/u); const kopf = i > 0 ? o.satz.slice(0, i) : o.satz; const f = fahrzeugIm(o, q.fahrzeuge); const wann = periodeLesen(kopf, o.jetzt); const u = UHR.exec(kopf);
  if (!f || !wann || wann.von !== wann.bis) return { halt: "Josan braucht ein Kennzeichen und einen Tag. Zum Beispiel: Lege einen Werkstatt-Termin für B-AB 123 am 12.01.2027 um 8 Uhr an: Inspektion", zeilen: [...(f ? [["Fahrzeug", f.kennzeichen]] : []), ...(wann ? [["Tag", spanne(wann)]] : [])] };
  const was = [i > 0 ? txt(o.satz.slice(i + 1)) : /\btüv\b/iu.test(kopf) ? "TÜV-Termin" : "Werkstatt-Termin", u ? `${u[1].padStart(2, "0")}:${u[2] || "00"} Uhr` : ""].filter(Boolean).join(", ");
  const { ereignisFehler } = await import("../fuhrpark/logic.js"); const zeilen = [["Fahrzeug", f.kennzeichen], ["Tag", anzeigeTag(wann.von)], ["Was", was]]; const e = { fahrzeugId: f.id, typ: "wartung", datum: wann.von, beschreibung: was };
  const fehler = ereignisFehler(e); if (fehler) return { halt: fehler, zeilen };
  const fahrer = txt((maVon(o.welt).find((m) => txt(m.id) === txt(f.mitarbeiterId)) || {}).name);
  return { zeilen: [...zeilen, ...(fahrer ? [["Fährt gerade", fahrer]] : [])], offen: ["Das Fahrzeug bleibt an diesem Tag einplanbar: der Termin sperrt es nicht."],
    schritt: { porte: MEHR_TUER.TERMIN, args: { ereignis: e, ruf: rufNeu(), profil: o.kontext.drole, schreibRechte: (sdVon(o.welt) || {}).schreibrechte || null }, text: `Den Termin in die Akte von ${f.kennzeichen} eintragen` } };
}

// ---- 4. le procès-verbal de remise qui manque --------------------------------------
async function protokollLesen(o) {
  const d = await o.lesen.fuhrpark(); if (!d || !Array.isArray(d.fahrzeuge) || !Array.isArray(d.protokolle)) return { halt: "Die Protokolle sind nicht gelesen. Es wird nichts gesendet." };
  const { fahrerPerProtokoll } = await import("../fuhrpark/logic.js"); const p = person(o); if (p.halt) return p; const nurF = fahrzeugIm(o, d.fahrzeuge);
  const l = d.fahrzeuge.filter((f) => f && !f.deletedAt && txt(f.mitarbeiterId) && txt((fahrerPerProtokoll(d.protokolle, f.id) || {}).maId) !== txt(f.mitarbeiterId) && (!nurF || f.id === nurF.id) && (!p.person || txt(f.mitarbeiterId) === p.person.maId));
  if (!l.length) return { halt: "Hier fehlt kein Übergabe-Protokoll." };
  return nachrichten(l.map((f) => ({ maId: txt(f.mitarbeiterId), name: txt((maVon(o.welt).find((m) => txt(m.id) === txt(f.mitarbeiterId)) || {}).name) || "ohne Namen", text: `Bitte mach das Übergabe-Protokoll für das Fahrzeug ${f.kennzeichen}.` })), { ...o, erinnern: true, zeilen: [["Fahrzeuge ohne Protokoll", String(l.length)]], mitText: false });
}

// ---- 5. un écart sur un chantier -----------------------------------------------------
async function abweichungLesen(o) {
  const i = o.satz.search(/:\s/u); const kopf = i > 0 ? o.satz.slice(0, i) : o.satz; const text = i > 0 ? txt(o.satz.slice(i + 1)) : ""; const orte = orteIm(o.welt).filter((x) => klein(kopf).includes(klein(x))); const ort = orte[0] || null;
  if (!ort || !text) return { halt: "Josan braucht die Baustelle und was passiert ist. Zum Beispiel: Erfass eine Abweichung zu Hanau: Absperrung fehlte am Zugang", zeilen: ort ? [["Baustelle", ort]] : [] };
  const titel = text.length > 90 ? `${text.slice(0, 87).replace(/\s+\S*$/u, "")} …` : text;
  return { zeilen: [["Baustelle", ort], ["Abweichung", text]], offen: ["Einmal erfasst, bleibt sie im Register und wird dort geschlossen: das lässt sich nicht zurücknehmen."],
    schritt: { porte: MEHR_TUER.ABWEICHUNG, args: { ort, titel, text, profil: o.kontext.drole }, text: "Die Abweichung ins Register der Qualität eintragen" } };
}

// ---- 6 à 9. les faits d'abord, la décision dans l'écran -------------------------------
/** Les Schichten d'une personne (`null` : de tout le monde, l'annulée comprise avec son état) dans une période, dans les semaines chargées. Une Schicht storniert n'est pas à couvrir. */
export function schichten(o, name, von, bis) {
  const l = []; for (const w of (o.welt && o.welt.data && o.welt.data.weeks) || []) for (const e of weekEinsaetze(w)) { const d = dayDate(w.monday, e.tag); const t = d ? isoDay(d) : ""; if (t >= von && t <= bis && (name === null ? txt(e.name) : klein(e.name) === klein(name) && !niemandVorOrt(e.status))) l.push({ t, ort: txt(e.baustelle) || txt(e.kunde), name: txt(e.name), status: e.status || "" }); }
  return l.sort((a, b) => a.t.localeCompare(b.t));
}
export const schichtZeile = (l) => ["Schichten in dieser Zeit", l.length ? `${l.length}: ${kurz(l.map((x) => [anzeigeTag(x.t), x.ort].filter(Boolean).join(", ")))}` : "keine in den geladenen Wochen"];
async function tankLesen(o) {
  const q = wissen(o, "r_kraftstoff"); if (!q || !Array.isArray(q.anfragen)) return { halt: "Die Tankanfragen sind nicht gelesen." }; const p = person(o); if (p.halt) return p;
  const name = (a) => txt(a.name || a.maName) || txt((maVon(o.welt).find((m) => txt(m.id) === txt(a.maId)) || {}).name); const l = q.anfragen.filter((a) => a && a.status === "eingereicht" && (!p.person || txt(a.maId) === p.person.maId || klein(name(a)) === klein(p.person.name))).sort((a, b) => txt(a.createdAt).localeCompare(txt(b.createdAt)));
  if (!l.length) return { halt: "Keine Tankanfrage wartet auf eine Entscheidung." }; const a = l[0]; const s = a.schichtInfo || {}; const { euro } = await import("../../lib/format.js");
  return { zeilen: [["Offen", String(l.length)], ["Älteste von", name(a) || "ohne Namen"], ["Eingereicht am", a.createdAt ? anzeigeTag(berlinTag(new Date(a.createdAt))) : "nicht gelesen"], ...(s.baustelle ? [["Fahrt zu", [txt(s.baustelle), s.datum ? anzeigeTag(txt(s.datum).slice(0, 10)) : ""].filter(Boolean).join(", ")]] : []), ["Vorschlag", a.betragVorschlag == null ? "ohne Betrag" : euro(a.betragVorschlag)]],
    schritt: oeffnen("fuel", "Die Tankanfragen öffnen; entscheiden tust du dort") };
}
async function urlaubLesen(o) {
  const roh = await o.lesen.antraege(); if (!Array.isArray(roh)) return { halt: "Die Anträge sind nicht gelesen." }; const p = person(o); if (p.halt) return p;
  const [{ antragWartetAufEntscheidung }, { antragInKraft }] = await Promise.all([import("../antraege/logic.js"), import("../zeitbefund/adapter.js")]);
  const l = roh.filter((a) => a && a.typ === "urlaub" && !a.deletedAt && antragWartetAufEntscheidung(a.status) && a.von && (!p.person || klein(a.name) === klein(p.person.name))).sort((a, b) => txt(a.von).localeCompare(txt(b.von)));
  if (!l.length) return { halt: p.person ? `Von ${p.person.name} wartet kein Urlaubsantrag auf eine Entscheidung.` : "Kein Urlaubsantrag wartet auf eine Entscheidung." }; const a = l[0]; const v = { von: txt(a.von).slice(0, 10), bis: txt(a.bis || a.von).slice(0, 10) };
  // Qui manque en même temps : le nombre et les noms, jamais le motif d'une absence.
  const auch = [...new Set(roh.filter((x) => x && !x.deletedAt && antragInKraft(x) && ["urlaub", "krank", "abwesend"].includes(x.typ) && klein(x.name) !== klein(a.name) && txt(x.von).slice(0, 10) <= v.bis && txt(x.bis || x.von).slice(0, 10) >= v.von).map((x) => txt(x.name)))];
  return { zeilen: [["Offen", String(l.length)], ["Nächster von", txt(a.name)], ["Zeitraum", spanne(v)], schichtZeile(schichten(o, a.name, v.von, v.bis)), ["Gleichzeitig abwesend", auch.length ? kurz(auch) : "niemand"]], schritt: oeffnen("urlaubverw", /^(?:bitte\s+)?lehn/iu.test(o.satz) ? "Die Urlaubsanträge öffnen; ablehnen tust du dort" : "Die Urlaubsanträge öffnen; genehmigen tust du dort") };
}
async function krankLesen(o) {
  const p = person(o); if (p.halt) return p; const v = periodeLesen(o.satz, o.jetzt); const zeilen = [...(p.person ? [["Person", p.person.name]] : []), ...(v ? [["Zeitraum", spanne(v)]] : [])];
  if (!p.person || !v) return { halt: "Josan braucht die Person und den Zeitraum. Zum Beispiel: Trag eine Krankmeldung für Max Muster ein, von heute bis Freitag", zeilen };
  return { zeilen: [...zeilen, schichtZeile(schichten(o, p.person.name, v.von, v.bis))], schritt: oeffnen("abwesenheiten", "Die Abwesenheiten öffnen; eintragen tust du dort") };
}
async function materialLesen(o) {
  const q = wissen(o, "r_material"); if (!q || !Array.isArray(q.nichtErhalten)) return { halt: "Die Meldungen zum Material sind nicht gelesen." };
  const { meldungLesen, meldungStand, NICHT_ERHALTEN_STAND } = await import("../material/nichterhalten.js"); const l = q.nichtErhalten.map(meldungLesen).filter((m) => m && meldungStand(m, q.bewegungen, { inventar: q.inventar, now: o.jetzt }) === NICHT_ERHALTEN_STAND.OFFEN).sort((a, b) => txt(a.gemeldetAm).localeCompare(txt(b.gemeldetAm)));
  if (!l.length) return { halt: "Keine Meldung über nicht erhaltenes Material ist offen." }; const m = l[0];
  return { zeilen: [["Offen", String(l.length)], ["Älteste", [m.menge ? `${m.menge} ×` : "", txt(m.artikel)].filter(Boolean).join(" ")], ["Für", [txt(m.person), txt(m.baustelle), m.datum ? anzeigeTag(txt(m.datum).slice(0, 10)) : ""].filter(Boolean).join(", ")], ...(m.gemeldetAm ? [["Gemeldet am", anzeigeTag(berlinTag(new Date(m.gemeldetAm)))]] : [])], schritt: oeffnen("material", "Das Material öffnen und die Meldung dort bearbeiten") };
}

/** Qui manque ces jours-là : les noms, jamais le motif. */
const auchWeg = async (roh, name, v) => { const { antragInKraft } = await import("../zeitbefund/adapter.js"); return [...new Set(roh.filter((x) => x && !x.deletedAt && antragInKraft(x) && ["urlaub", "krank", "abwesend"].includes(x.typ) && klein(x.name) !== klein(name) && txt(x.von).slice(0, 10) <= v.bis && txt(x.bis || x.von).slice(0, 10) >= v.von).map((x) => txt(x.name)))]; };
/** « Trag für Max Muster Urlaub vom 04.01. bis 08.01. ein » : la personne, les jours, ce qui reste à couvrir ; l'écran écrit. */
async function urlaubEintragenLesen(o) {
  const p = person(o); if (p.halt) return p; const v = periodeLesen(o.satz, o.jetzt); const zeilen = [...(p.person ? [["Person", p.person.name]] : []), ...(v ? [["Zeitraum", spanne(v)]] : [])];
  if (!p.person || !v) return { halt: "Josan braucht die Person und den Zeitraum. Zum Beispiel: Trag für Max Muster Urlaub ein, vom 04.01. bis 08.01.", zeilen };
  const roh = await o.lesen.antraege(); if (!Array.isArray(roh)) return { halt: "Die Anträge sind nicht gelesen.", zeilen }; const auch = await auchWeg(roh, p.person.name, v);
  return { zeilen: [...zeilen, schichtZeile(schichten(o, p.person.name, v.von, v.bis)), ["Gleichzeitig abwesend", auch.length ? kurz(auch) : "niemand"]], schritt: oeffnen("abwesenheiten", "Die Abwesenheiten öffnen; eintragen tust du dort") };
}
/** « Storniere den Urlaub von Max Muster » : son congé accordé, encore à venir ou en cours. */
async function urlaubStornoLesen(o) {
  const p = person(o); if (p.halt) return p; if (!p.person) return { halt: "Josan braucht die Person. Zum Beispiel: Storniere den Urlaub von Max Muster" };
  const roh = await o.lesen.antraege(); if (!Array.isArray(roh)) return { halt: "Die Anträge sind nicht gelesen." }; const { antragInKraft } = await import("../zeitbefund/adapter.js"); const heute = berlinTag(o.jetzt);
  const l = roh.filter((a) => a && a.typ === "urlaub" && !a.deletedAt && antragInKraft(a) && klein(a.name) === klein(p.person.name) && txt(a.bis || a.von).slice(0, 10) >= heute).sort((a, b) => txt(a.von).localeCompare(txt(b.von)));
  if (!l.length) return { halt: `Für ${p.person.name} ist ab heute kein genehmigter Urlaub eingetragen.` };
  return { zeilen: [["Person", p.person.name], ["Genehmigter Urlaub", kurz(l.map((a) => spanne({ von: txt(a.von).slice(0, 10), bis: txt(a.bis || a.von).slice(0, 10) })))]], schritt: oeffnen("urlaubverw", "Die Urlaubsanträge öffnen; stornieren tust du dort") };
}

const ZEIGEN = STUFE.ZEIGEN;
export const GESTEN_MEHR = Object.freeze([
  { id: "protokoll", titel: "Protokoll anfordern", auftrag: "erinnern", ansichten: ["fzprotokoll"], recht: ["fuhrpark"], alle: true, re: /^(?:bitte\s+)?(?:fordere|mahne)\b.*protokoll/iu, lesen: protokollLesen },
  { id: "dokument", titel: "Dokument anfordern", auftrag: "erinnern", ansichten: ["dokumente"], recht: ["verwaltung"], alle: true, re: /^(?:bitte\s+)?(?:fordere|mahne)\b/iu,
    passt: (s, welt) => { const v = welt && welt.wissen && welt.wissen.r_verwaltung; return !/\balle[nrs]?\b|\bleistungsnachweis|\blns?\b|\bunterschrift/iu.test(s) && (/\b(?:dokumente?s?|unterlagen?|nachweise?)\b/iu.test(s) || !!(v && Array.isArray(v.dokumentTypen) && typIm(s, v.dokumentTypen))); }, lesen: dokumentLesen },
  { id: "ablehnen", titel: "Aufgabe ablehnen", auftrag: "aufgabe-zuweisen", ansichten: ["todos"], re: /^(?:bitte\s+)?lehn\S*\s+(?:die\s+|eine\s+)?aufgabe\b/iu, lesen: ablehnenLesen },
  { id: "termin", titel: "Werkstatt-Termin anlegen", auftrag: "fahrzeug-zuweisen", ansichten: ["fzwartung"], recht: ["fuhrpark"], re: /^(?:bitte\s+)?(?:leg|trag|mach|plan)\S*\b.*(?:werkstatt|wartung|inspektion|\btüv)/iu, lesen: terminLesen },
  { id: "abweichung", titel: "Abweichung erfassen", auftrag: "aufgabe-zuweisen", ansichten: ["abweichungen"], recht: ["nichtkonformitaet_melden"], re: /^(?:bitte\s+)?(?:erfass|meld|trag|leg)\S*\b.*\babweichung/iu, lesen: abweichungLesen },
  { id: "tank", titel: "Tankanfrage vorbereiten", stufe: ZEIGEN, auftrag: "oeffnen", ansichten: ["fuel"], recht: ["kraftstoff"], re: /^(?:bitte\s+)?bereite\b.*\btankanfrage/iu, lesen: tankLesen },
  { id: "urlaub", titel: "Urlaub vorbereiten", stufe: ZEIGEN, auftrag: "oeffnen", ansichten: ["urlaubverw"], recht: ["antraege", "verwaltung"], alle: true, re: /^(?:bitte\s+)?(?:bereite|genehmig\S*|bewillig\S*|bestätig\S*|lehn\S*|entscheide)\b.*\burlaub/iu, lesen: urlaubLesen },
  { id: "urlaubstorno", titel: "Urlaub stornieren", stufe: ZEIGEN, auftrag: "oeffnen", ansichten: ["urlaubverw"], recht: ["antraege", "verwaltung"], alle: true, re: /^(?:bitte\s+)?(?:stornier\S*|widerruf\S*|lösch\S*|streich\S*|nimm)\b.*\burlaub(?!s?(?:tag|konto|anspruch|art|liste))/iu, lesen: urlaubStornoLesen },
  { id: "urlaubeintragen", titel: "Urlaub eintragen", stufe: ZEIGEN, auftrag: "oeffnen", ansichten: ["abwesenheiten"], recht: ["abwesenheit", "antraege"], alle: true, re: /^(?:bitte\s+)?(?:trag\S*|erfass\S*|gib|beantrag\S*|buch\S*)\b.*\burlaub(?!s?(?:tag|konto|anspruch|art|liste))/iu, lesen: urlaubEintragenLesen },
  { id: "krank", titel: "Krankmeldung vorbereiten", stufe: ZEIGEN, auftrag: "oeffnen", ansichten: ["abwesenheiten"], recht: ["abwesenheit", "antraege"], re: /^(?:bitte\s+)?(?:trag|erfass)\S*\b.*\b(?:krankmeldung|krank\b(?=.*\bein\b))/iu, lesen: krankLesen },
  { id: "nichterhalten", titel: "Meldung zum Material vorbereiten", stufe: ZEIGEN, auftrag: "oeffnen", ansichten: ["material"], recht: ["material"], re: /^(?:bitte\s+)?bearbeite\b.*\bmeldung\b.*\bmaterial/iu, lesen: materialLesen },
]);
export const LESEN_MEHR = Object.freeze({
  fuhrpark: async () => { const { fuhrparkRepository } = await import("../fuhrpark/repository.js"); return fuhrparkRepository.uebersicht(); },
  antraege: () => stand("state:antraege"),
});

/** Les portes : chacune est l'écriture que l'écran du module fait déjà ; elle juge le droit. */
export function mehrTueren() {
  const koord = async () => (await import("../koordination/repository.js")).koordinationRepository; const fuhr = async () => (await import("../fuhrpark/repository.js")).fuhrparkRepository;
  return {
    [MEHR_TUER.DOKUMENT]: async ({ maId, typId, dokumentId, profil } = {}) => {
      const { verwaltungRepository } = await import("../verwaltung/repository.js"); const r = await verwaltungRepository.dokumentAnfordern({ mitarbeiterId: maId, typId, dokumentId, akteur: profil });
      return { ok: true, neu: !r.unveraendert, maId, typId, hinweis: r.unveraendert ? "Diese Anforderung lag schon vor." : null };
    },
    dokumentAnfordernZurueck: async ({ ergebnis } = {}) => {
      if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen: die Anforderung lag schon vorher vor.");
      const [{ anforderungGlockeId }, { notificationsRepository }] = await Promise.all([import("../verwaltung/anforderungGlocke.js"), import("../notifications/repository.js")]);
      await notificationsRepository.zurueckziehenAlle([anforderungGlockeId(ergebnis.maId, ergebnis.typId)]); return { ok: true };
    },
    [MEHR_TUER.ABLEHNEN]: async ({ id, grund, profil, von: wer } = {}) => { await (await koord()).todoStatus({ id, status: "blockiert", blockGrund: grund, wer, rolle: profil }); return { ok: true }; },
    aufgabeAblehnenZurueck: async ({ id, grund, vorher, profil, von: wer } = {}) => {
      const repo = await koord(); const s = await repo.uebersicht({ drole: profil }); const t = s.leseFehler ? null : s.todos.find((x) => x.id === id);
      if (!t || t.status !== "blockiert" || txt(t.blockGrund) !== txt(grund)) return nein("geaendert", "Die Aufgabe wurde inzwischen geändert. Es wird nichts überschrieben.");
      await repo.todoStatus({ id, status: vorher, wer, rolle: profil }); return { ok: true };
    },
    [MEHR_TUER.TERMIN]: async ({ ereignis, ruf, profil, schreibRechte, von: wer } = {}) => { const e = await (await fuhr()).ereignisSpeichern({ ...ereignis, wer, rolle: profil, schreibRechte, clientRequestId: ruf }); return { ok: true, id: e.id }; },
    werkstattTerminWeg: async ({ profil, schreibRechte, ergebnis } = {}) => { const r = await (await fuhr()).ereignisLoeschen({ id: ergebnis && ergebnis.id, rolle: profil, schreibRechte, grund: RUECKNAHME }); return r && r.schon ? nein("weg", "Dieser Termin ist nicht mehr da.") : { ok: true }; },
    [MEHR_TUER.ABWEICHUNG]: async ({ ort, titel, text, profil, von: wer } = {}) => {
      const { nichtkonformitaetenRepository } = await import("../../lib/audit/nichtkonformitaeten.js"); const r = await nichtkonformitaetenRepository.erfassen({ herkunft: "meldung", ziel: { art: "baustelle", id: ort, bezeichnung: ort }, titel, beschreibung: text, von: wer, drole: profil });
      return r.refus ? nein(r.refus.code, r.refus.text) : { ok: true, id: r.nichtkonformitaet.id, hinweis: r.art === "ergaenzt" ? "Zu dieser Abweichung gab es schon einen Vorgang; deine Meldung steht jetzt dabei." : null };
    },
  };
}
