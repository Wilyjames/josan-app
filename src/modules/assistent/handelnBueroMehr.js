// ============================================================
//  JOSAN HANDELN 10 (S2-HANDELN, 23.12.2026) — NEUF GESTES DE PLUS : clé `josan:zwilling_eins_1223` (appelés par handelnBuero.js seulement).
//
//  Cinq écrivent, par la porte que l'écran du module utilise : Dokument anfordern, Aufgabe ablehnen, Werkstatt-Termin, Protokoll anfordern,
//  Abweichung erfassen. Quatre restent une DÉCISION de la personne dans son écran (argent, congé, maladie, matériel : l'écran fait des
//  suites que Josan ne refait pas) : Josan rassemble les faits, les montre, et ouvre l'écran. Il ne dit jamais « genehmigt ».
// ============================================================
import { personenImSatz } from "./handelnEmpfaenger.js"; import { laufIdNeu } from "./handelnKonto.js";
import { STUFE } from "../../lib/assistent/auftraege.js"; import { mitQuelle } from "./voll1224/rsLesen.js"; import { fahrzeugeImSatz } from "../../lib/assistent/fahrzeugImSatz.js"; import { GESTEN_RESSOURCEN, TANK_ENTSCHEIDEN, tankEntscheiden, werIstNeu, tankEntscheidenLesen, nichtErhalten } from "./handelnRessourcen.js";
import { DROLE_LABEL } from "../../lib/roles.js";
import { anzeigeTag, berlinTag, dayDate, isoDay } from "../../lib/dates.js";
import { weekEinsaetze, niemandVorOrt } from "../../lib/woche.js";
import { txt, klein, rufNeu, homonym, nein, RUECKNAHME, sdVon, maVon, periodeLesen, nachrichten, stand, orteImSatz } from "./handelnBueroHilfe.js";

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
  const l = da.filter((t) => n(t).trim().split(" ").some((w) => w.length >= 5 && s.includes(` ${w} `) && da.filter((x) => n(x).includes(` ${w} `)).length === 1)); if (l.length === 1) return l[0];
  // Z0 24.12 : « Cleos Ausweis » : le mot court qui finit le nom d'UN seul type (« Ausweis » → « Personalausweis ») ; deux types possibles : rien n'est deviné.
  const kurz = typenMitEnde(satz, typen); return kurz.length === 1 ? kurz[0] : null;
}
/** Les types dont le nom finit par un mot de la phrase (« Ausweis » → Personalausweis, Dienstausweis). Plusieurs : Wily demande lequel. */
function typenMitEnde(satz, typen) {
  const worte = klein(satz).replace(/[^\p{L}\d]+/gu, " ").trim().split(" ").filter((w) => w.length >= 6), da = (typen || []).filter((t) => t && txt(t.name));
  return [...new Set(worte.flatMap((w) => da.filter((t) => klein(t.name).replace(/[^\p{L}\d]+/gu, " ").trim().split(" ").some((x) => x !== w && x.endsWith(w)))))];
}
async function dokumentLesen(o) {
  const v = wissen(o, "r_verwaltung"); if (!v || !Array.isArray(v.maDokumente) || !Array.isArray(v.dokumentTypen)) return { halt: "Die Dokumente sind nicht gelesen. Es wird nichts gesendet." };
  const { laeuftAbListe } = await import("../verwaltung/logic.js"); const p = person(o); if (p.halt) return p;
  const ab = laeuftAbListe(v.maDokumente, v.dokumentTypen, maVon(o.welt), o.jetzt).filter((d) => !d.maFehlt && d.kategorie !== "medizinisch" && (!p.person || txt(d.mitarbeiterId) === p.person.maId));
  const lage = (d) => `${d.typName}, ${d.status === "abgelaufen" ? "abgelaufen seit" : "läuft ab am"} ${anzeigeTag(d.ablaufAm)}`; const typ = typIm(o.satz, v.dokumentTypen);
  const viele = typ ? [] : typenMitEnde(o.satz, v.dokumentTypen); if (p.person && viele.length > 1) return { halt: `Welches Dokument von ${p.person.name}? ${viele.map((t) => t.name).join(", ")}. Sag zum Beispiel: Fordere den ${viele[0].name} von ${p.person.name} an`, zeilen: [["An", p.person.name]] };
  const wort = typ || viele.length ? null : /\b(\p{L}*(?:ausweis|bescheinigung|zeugnis))(?:e|es|en|se|ses)?\b/iu.exec(o.satz); if (p.person && wort) return { halt: `„${wort[1]}“ steht nicht bei den Dokumenten. Welches meinst du? Sag zum Beispiel: Fordere ${v.dokumentTypen[0] ? v.dokumentTypen[0].name : "den Personalausweis"} von ${p.person.name} an`, zeilen: [["An", p.person.name], ["Dokumente", kurz(v.dokumentTypen.filter((t) => t && !t.deletedAt && t.kategorie !== "medizinisch").map((t) => t.name))]] };
  if (!p.person || (!typ && ab.length !== 1)) return { halt: "Wily braucht eine Person und ein Dokument. Zum Beispiel: Fordere den Personalausweis von Max Muster an", zeilen: ab.length ? [["Abgelaufen oder bald fällig", kurz(ab.map((d) => `${txt(d.maName)}: ${lage(d)}`))]] : [] };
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
function fahrzeugIm(o, fahrzeuge) { const l = fahrzeugeImSatz(o.satz.replace(/:\s[\s\S]*$/u, ""), fahrzeuge); return l.length === 1 ? l[0] : null; }
async function terminLesen(o) {
  const q = wissen(o, "r_fuhrpark"); if (!q || !Array.isArray(q.fahrzeuge)) return { halt: "Die Fahrzeuge sind nicht gelesen. Es wird nichts geändert." };
  const i = o.satz.search(/:\s/u); const kopf = i > 0 ? o.satz.slice(0, i) : o.satz; const f = fahrzeugIm(o, q.fahrzeuge); const wann = periodeLesen(kopf, o.jetzt); const u = UHR.exec(kopf);
  if (!f || !wann || wann.von !== wann.bis) return { halt: `Wily braucht ${f ? "einen Tag" : wann && wann.von === wann.bis ? "ein Kennzeichen" : "ein Kennzeichen und einen Tag"}. Zum Beispiel: Lege einen Werkstatt-Termin für ${f ? f.kennzeichen : "B-AB 123"} am 12.01.2027 um 8 Uhr an: Inspektion`, zeilen: [...(f ? [["Fahrzeug", f.kennzeichen]] : []), ...(wann ? [["Tag", spanne(wann)]] : [])] };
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
  const i = o.satz.search(/:\s/u); const kopf = i > 0 ? o.satz.slice(0, i) : o.satz; const text = i > 0 ? txt(o.satz.slice(i + 1)) : ""; const orte = orteImSatz(kopf, o.welt); const ort = orte[0] || null;
  if (!ort || !text) return { halt: "Wily braucht die Baustelle und was passiert ist. Zum Beispiel: Erfass eine Abweichung zu Hanau: Absperrung fehlte am Zugang", zeilen: ort ? [["Baustelle", ort]] : [] };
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
  if (!p.person && werIstNeu(o.satz)) return { halt: werIstNeu(o.satz) }; if (!l.length) return { halt: p.person ? `Von ${p.person.name} wartet keine Tankanfrage auf eine Entscheidung.` : "Keine Tankanfrage wartet auf eine Entscheidung." }; const grund = txt((/,\s*(?!bitte\b)(?:weil\s+|wegen\s+)?([^,]{3,120})$/iu.exec(o.satz.replace(/[.!]+$/u, "")) || [])[1]); const a = l[0]; const s = a.schichtInfo || {}; const { euro } = await import("../../lib/format.js");
  return { zeilen: [["Offen", String(l.length)], ["Älteste von", name(a) || "ohne Namen"], ["Eingereicht am", a.createdAt ? anzeigeTag(berlinTag(new Date(a.createdAt))) : "nicht eingetragen"], ...(s.baustelle ? [["Fahrt zu", [txt(s.baustelle), s.datum ? anzeigeTag(txt(s.datum).slice(0, 10)) : ""].filter(Boolean).join(", ")]] : []), ["Vorschlag", a.betragVorschlag == null ? "ohne Betrag" : euro(a.betragVorschlag)], ...(grund ? [["Dein Grund", grund]] : [])],
    schritt: oeffnen("fuel", "Die Tankanfragen öffnen; entscheiden tust du dort") };
}
async function urlaubLesen(o) {
  const roh = await o.lesen.antraege(); if (!Array.isArray(roh)) return { halt: "Die Anträge sind nicht gelesen." }; const p = person(o); if (p.halt) return p;
  const [{ antragWartetAufEntscheidung }, { antragInKraft }] = await Promise.all([import("../antraege/logic.js"), import("../zeitbefund/adapter.js")]);
  const l = roh.filter((a) => a && a.typ === "urlaub" && !a.deletedAt && antragWartetAufEntscheidung(a.status) && a.von && (!p.person || klein(a.name) === klein(p.person.name))).sort((a, b) => txt(a.von).localeCompare(txt(b.von)));
  if (!l.length) return { halt: "Kein Urlaubsantrag wartet auf eine Entscheidung." }; const a = l[0]; const v = { von: txt(a.von).slice(0, 10), bis: txt(a.bis || a.von).slice(0, 10) };
  // Qui manque en même temps : le nombre et les noms, jamais le motif d'une absence.
  const auch = [...new Set(roh.filter((x) => x && !x.deletedAt && antragInKraft(x) && ["urlaub", "krank", "abwesend"].includes(x.typ) && klein(x.name) !== klein(a.name) && txt(x.von).slice(0, 10) <= v.bis && txt(x.bis || x.von).slice(0, 10) >= v.von).map((x) => txt(x.name)))];
  return { zeilen: [["Offen", String(l.length)], ["Nächster von", txt(a.name)], ["Zeitraum", spanne(v)], schichtZeile(schichten(o, a.name, v.von, v.bis)), ["Gleichzeitig abwesend", auch.length ? kurz(auch) : "niemand"]], schritt: oeffnen("urlaubverw", "Die Urlaubsanträge öffnen; genehmigen tust du dort") };
}
async function krankLesen(o) {
  const p = person(o); if (p.halt) return p; const v = periodeLesen(o.satz, o.jetzt); const zeilen = [...(p.person ? [["Person", p.person.name]] : []), ...(v ? [["Zeitraum", spanne(v)]] : [])];
  if (!p.person || !v) return { halt: "Wily braucht die Person und den Zeitraum. Zum Beispiel: Trag eine Krankmeldung für Max Muster ein, von heute bis Freitag", zeilen };
  return { zeilen: [...zeilen, schichtZeile(schichten(o, p.person.name, v.von, v.bis))], schritt: oeffnen("abwesenheiten", "Die Abwesenheiten öffnen; eintragen tust du dort") };
}

const ZEIGEN = STUFE.ZEIGEN;
export const GESTEN_MEHR = Object.freeze([
  ...GESTEN_RESSOURCEN,
  { id: "tank_entscheiden", titel: "Tankanfrage entscheiden", auftrag: "aufgabe-zuweisen", ansichten: ["fuel"], recht: ["kraftstoff"], re: TANK_ENTSCHEIDEN, passt: tankEntscheiden, lesen: tankEntscheidenLesen },
  { id: "protokoll", titel: "Protokoll anfordern", auftrag: "erinnern", ansichten: ["fzprotokoll"], recht: ["fuhrpark"], alle: true, re: /^(?:bitte\s+)?(?:fordere|mahne)\b.*protokoll/iu, lesen: protokollLesen },
  { id: "dokument", titel: "Dokument anfordern", auftrag: "erinnern", ansichten: ["dokumente"], recht: ["verwaltung"], alle: true, re: /^(?:bitte\s+)?(?:fordere|mahne)\b/iu,
    passt: (s, welt) => { const v = welt && welt.wissen && welt.wissen.r_verwaltung; return !/\balle[nrs]?\b|\bleistungsnachweis|\blns?\b|\bunterschrift/iu.test(s) && (/\b(?:dokumente?s?|unterlagen?|nachweise?|\p{L}*ausweis(?:e|es)?|\p{L}*bescheinigung(?:en)?|\p{L}*zeugnis(?:se|ses)?)\b/iu.test(s) || !!(v && Array.isArray(v.dokumentTypen) && (typIm(s, v.dokumentTypen) || typenMitEnde(s, v.dokumentTypen).length))); }, lesen: mitQuelle("r_verwaltung", dokumentLesen) },   // Z0 24.12 : « Cleos Ausweis » ; ordre du Chef 16:19 : la source pas encore chargée se lit ici
  { id: "ablehnen", titel: "Aufgabe ablehnen", auftrag: "aufgabe-zuweisen", ansichten: ["todos"], re: /^(?:bitte\s+)?lehn\S*\s+(?:die\s+|eine\s+)?aufgabe\b/iu, lesen: ablehnenLesen },
  { id: "termin", titel: "Werkstatt-Termin anlegen", auftrag: "fahrzeug-zuweisen", ansichten: ["fzwartung"], recht: ["fuhrpark"], re: /^(?:bitte\s+)?(?:leg|trag|mach|plan|bring)\S*\b.*(?:werkstatt|wartung|inspektion|\btüv)/iu, lesen: terminLesen },
  { id: "abweichung", titel: "Abweichung erfassen", auftrag: "aufgabe-zuweisen", ansichten: ["abweichungen"], recht: ["nichtkonformitaet_melden"], re: /^(?:bitte\s+)?(?:erfass|meld|trag|leg)\S*\b.*\babweichung/iu, lesen: abweichungLesen },
  { id: "tank", titel: "Tankanfrage vorbereiten", stufe: ZEIGEN, auftrag: "oeffnen", ansichten: ["fuel"], recht: ["kraftstoff"], re: /^(?:bitte\s+)?bereite\b.*\btankanfrage/iu, lesen: mitQuelle("r_kraftstoff", tankLesen) },
  { id: "urlaub", titel: "Urlaub vorbereiten", stufe: ZEIGEN, auftrag: "oeffnen", ansichten: ["urlaubverw"], recht: ["antraege", "verwaltung"], re: /^(?:bitte\s+)?bereite\b.*\burlaub/iu, lesen: urlaubLesen },
  { id: "krank", titel: "Krankmeldung vorbereiten", stufe: ZEIGEN, auftrag: "oeffnen", ansichten: ["abwesenheiten"], recht: ["abwesenheit", "antraege"], re: /^(?:bitte\s+)?(?:trag|erfass)\S*\b.*\bkrankmeldung/iu, lesen: krankLesen },
  { id: "nichterhalten", titel: "Meldung zum Material erledigen", auftrag: "aufgabe-zuweisen", ansichten: ["material"], recht: ["material"], re: /^(?:bitte\s+)?bearbeite\b.*\bmeldung\b.*\bmaterial/iu, lesen: nichtErhalten },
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
