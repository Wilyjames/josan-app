// ============================================================
//  LE FÜHRUNGSBUCH — le Teamleiter et ses engagements (12.09.2026). Pur.
//
//  Concept §4.12 : Aufgaben (fällig face à erledigt, überfällig), Ziele
//  (gesetzt, erreicht, Rückmeldung), Berichte der Abteilungen (erwartet,
//  eingegangen, gelesen), Aushänge (Pflichtlektüre : gelesen von, nicht
//  gelesen), Mitteilungen en nombres. Les contenus des chats n'entrent pas
//  (décision ②).
// ============================================================
import { istUeberfaellig, massgeblicheFrist } from "../../koordination/logic.js";   // rev-dokumentation 11 : « Fällig » montre la Frist qui décide « Überfällig »
import {
  neuesBuch, objekt, tabelle, auffaelligkeit, tageZwischen,
  stichtagVon, fokusPasst, tagVon, tagLabel, imZeitraum, clean,
  korrekturenAus, anlage, anlagenSammeln, personName, schwelle,
 tagen } from "./_gemeinsam.js";

export const KO_DOMAENEN = ["koordination", "anschlaege", "chat", "notifications", "notation"];
const dat = (x, ...felder) => { for (const f of felder) { const t = tagVon(x && x[f]); if (t) return t; } return ""; };
const ueberlappt = (von, bis, spanne) => (tagVon(von) || "0000") <= spanne.bis && (tagVon(bis) || "9999") >= spanne.von;

/**
 *  @param welt  { koordination: { todos, ziele, berichte }, anschlaege: { items }, lesungen, notation: { stellungnahmen, notenVorschlaege }, mitteilungen: [], verlauf }
 */
export function fuehrungsbuch(welt, { spanne, schwellen = {}, fokus = "", jetzt = new Date(), aktionName = (c) => c } = {}) {
  const buch = neuesBuch({ abteilungId: "koordination", spanne });
  const stichtag = stichtagVon(spanne, jetzt);
  const problemTage = schwelle(schwellen.problemTage, 7);
  const K = welt.koordination || {};
  const now = new Date(stichtag + "T12:00:00");
  // 16.10.2026 · BUGS-947 S112-4 — UN TODO SANS DATE ENTRAIT DANS TOUS LES
  // LIVRES. Le troisième motif (« encore ouvert, et né avant la fin de la
  // période ») lisait `dat(...) <= spanne.bis` : sans date, `dat` rend "", et
  // "" <= "2026-10-16" est VRAI. Une tâche ouverte dont le dépôt n'a gardé
  // aucun horodatage était donc portée par le livre du jour, de la semaine,
  // du mois et de l'année — y compris les périodes antérieures à sa
  // naissance. Un objet qu'on ne sait pas situer n'appartient à aucune
  // période : il faut une date POUR ÊTRE avant la fin.
  const offenSeit = (t) => { const d = dat(t, "ts", "createdAt"); return d && d <= spanne.bis; };
  const todos = (K.todos || []).filter((t) => t && (imZeitraum(dat(t, "ts", "createdAt"), spanne) || imZeitraum(dat(t, "faellig", "deadline"), spanne) || (!/erledigt|geprueft|abgebrochen/i.test(String(t.status)) && offenSeit(t))) && fokusPasst(fokus, t.titel, t.anName, t.vonName));
  const ziele = (K.ziele || []).filter((z) => z && (ueberlappt(z.von || z.zeitraumVon, z.bis || z.zeitraumBis, spanne) || imZeitraum(dat(z, "ts", "createdAt"), spanne)) && fokusPasst(fokus, z.titel, z.anName));
  const berichte = (K.berichte || []).filter((b) => b && imZeitraum(dat(b, "ts", "createdAt"), spanne) && fokusPasst(fokus, b.titel, b.abteilung, b.vonName));
  const aushaenge = ((welt.anschlaege && welt.anschlaege.items) || []).filter((a) => a && imZeitraum(dat(a, "ts", "createdAt"), spanne) && fokusPasst(fokus, a.titel, a.vonName));
  const lesungen = welt.lesungen || {};
  const stellungnahmen = ((welt.notation && welt.notation.stellungnahmen) || []).filter((s) => s && imZeitraum(dat(s, "erstellt", "ts", "datum"), spanne) && fokusPasst(fokus, s.name, s.mitarbeiterName, s.baustelle));
  const vorschlaege = ((welt.notation && welt.notation.notenVorschlaege) || []).filter((v) => v && imZeitraum(dat(v, "ts", "createdAt"), spanne));
  const mitteilungen = (welt.mitteilungen || []).filter((m) => m && imZeitraum(dat(m, "ts", "createdAt"), spanne));

  const objekte = [];
  const auff = [];
  const offen = [];
  const anlagen = [];

  if (todos.length) {
    const zeilen = todos.map((t) => ({ ...t, _datum: dat(t, "ts", "createdAt"), _faellig: tagVon(massgeblicheFrist(t)) || dat(t, "faellig", "deadline"), _ueber: istUeberfaellig(t, now) ? "ja" : "nein", _an: t.anName || personName(t), _von: t.vonName || "" }));
    const jePerson = new Map();
    for (const t of zeilen) { const k = t._an || "—"; if (!jePerson.has(k)) jePerson.set(k, { n: 0, erledigt: 0, ueber: 0 }); const x = jePerson.get(k); x.n += 1; if (/erledigt|geprueft/i.test(String(t.status))) x.erledigt += 1; if (t._ueber === "ja") x.ueber += 1; }
    objekte.push(objekt({ art: "aufgaben", id: "aufgaben", titel: "Aufgaben", bloecke: [
      tabelle(buch, { titel: "", spalten: [["Datum", "_datum", "datum"], ["Titel", "titel"], ["Zugewiesen an", "_an"], ["Von", "_von"], ["Fällig", "_faellig", "datum"], ["Status", "status"], ["Priorität", "prioritaet"], ["Überfällig", "_ueber"], ["Erledigt am", "erledigtAm", "datum"]], objekte: zeilen }),
      tabelle(buch, { titel: "Je Person", spalten: [["Person", "person"], ["Aufgaben", "n", "zahl"], ["Erledigt", "erledigt", "zahl"], ["Überfällig", "ueber", "zahl"]], objekte: [...jePerson.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([person, x]) => ({ person, ...x })) }),
    ] }));
    for (const t of zeilen) {
      if (/erledigt|geprueft|abgebrochen/i.test(String(t.status))) continue;
      if (t._ueber === "ja") auff.push(auffaelligkeit({ regel: "Aufgabe überfällig", objekt: `${t.titel} · ${t._an}`, tag: t._faellig, seit: t._faellig, text: `Fällig am ${tagLabel(t._faellig)}, Status ${t.status}.` }));
      offen.push({ was: `Aufgabe ${t.status || "offen"}`, objekt: t.titel, seit: t._datum, wer: t._an });
    }
  }
  if (ziele.length) {
    objekte.push(objekt({ art: "ziele", id: "ziele", titel: "Ziele", bloecke: [tabelle(buch, { titel: "", spalten: [["Datum", "_datum", "datum"], ["Titel", "titel"], ["Für", "_an"], ["Zeitraum", "_zr"], ["Status", "status"], ["Rückmeldung", "_rueck"], ["Entschieden von", "entschiedenVon"]],
      objekte: ziele.map((z) => ({ ...z, _datum: dat(z, "ts", "createdAt"), _an: z.anName || z.rolle || personName(z), _zr: z.zeitraum || (z.von ? `${tagLabel(tagVon(z.von))} – ${tagLabel(tagVon(z.bis))}` : ""), _rueck: clean(z.gemeldetNotiz || z.rueckmeldung) })) })] }));
    for (const z of ziele) {
      if (z.status === "verfehlt") auff.push(auffaelligkeit({ regel: "Ziel verfehlt", objekt: z.titel, tag: dat(z, "entschiedenAm", "ts"), seit: dat(z, "entschiedenAm", "ts"), text: clean(z.gemeldetNotiz || z.rueckmeldung).slice(0, 120) || "Ziel als verfehlt entschieden." }));
      if (/offen|gemeldet|unzureichend/i.test(String(z.status))) offen.push({ was: `Ziel ${z.status}`, objekt: z.titel, seit: dat(z, "ts", "createdAt"), wer: z.anName || z.rolle || "Teamleiter" });
    }
  }
  if (berichte.length) {
    objekte.push(objekt({ art: "berichte", id: "berichte", titel: "Berichte der Abteilungen", bloecke: [tabelle(buch, { titel: "", spalten: [["Datum", "_datum", "datum"], ["Abteilung", "abteilung"], ["Titel", "titel"], ["Von", "vonName"], ["Status", "status"], ["Anhang", "dateiName"]],
      objekte: berichte.map((b) => ({ ...b, _datum: dat(b, "ts", "createdAt") })) })] }));
    for (const b of berichte) {
      if (b.dateiId) anlagen.push(anlage({ name: b.dateiName || b.titel, art: "Bericht", datum: b.ts, wer: b.vonName, dateiId: b.dateiId, objekt: b.abteilung }));
      if (/neu/i.test(String(b.status || "neu"))) { const seit = dat(b, "ts", "createdAt"); const t = tageZwischen(seit, stichtag); if (t != null && t > problemTage) auff.push(auffaelligkeit({ regel: "Bericht ungelesen", objekt: `${b.abteilung || "—"} · ${b.titel}`, tag: seit, seit, text: `Seit ${tagen(t)} nicht gelesen (Schwelle ${problemTage}).` })); offen.push({ was: "Bericht ungelesen", objekt: `${b.abteilung || "—"} · ${b.titel}`, seit, wer: "Teamleiter" }); }
    }
  }
  if (aushaenge.length) {
    const zeilen = aushaenge.map((a) => { const les = lesungen[a.id] && typeof lesungen[a.id] === "object" ? Object.keys(lesungen[a.id]).length : 0; return { ...a, _datum: dat(a, "ts", "createdAt"), _gelesen: les, _pflicht: a.pflicht ? "ja" : "nein" }; });
    objekte.push(objekt({ art: "aushaenge", id: "aushaenge", titel: "Aushänge am Schwarzen Brett", bloecke: [tabelle(buch, { titel: "", spalten: [["Datum", "_datum", "datum"], ["Titel", "titel"], ["Von", "vonName"], ["Gültig bis", "gueltigBis", "datum"], ["Pflichtlektüre", "_pflicht"], ["Gelesen von", "_gelesen", "zahl"], ["Anhang", "dateiName"]], objekte: zeilen })] }));
    for (const a of zeilen) if (a.pflicht && !a._gelesen) auff.push(auffaelligkeit({ regel: "Pflichtaushang ungelesen", objekt: a.titel, tag: a._datum, seit: a._datum, text: "Pflichtlektüre, von niemandem bestätigt." }));
  }
  if (stellungnahmen.length) {
    objekte.push(objekt({ art: "stellungnahmen", id: "stellungnahmen", titel: "Stellungnahmen", bloecke: [tabelle(buch, { titel: "", spalten: [["Datum", "_datum", "datum"], ["Mitarbeiter", "_name"], ["Baustelle", "baustelle"], ["Anlass", "_text"], ["Status", "status"], ["Antwort", "_antwort"]],
      objekte: stellungnahmen.map((s) => ({ ...s, _datum: dat(s, "erstellt", "ts", "datum"), _name: clean(s.name || s.mitarbeiterName), _text: clean(s.text || s.beschreibung).slice(0, 160), _antwort: s.antwort ? clean(s.antwort.text || s.antwort).slice(0, 120) : "" })) })] }));
    for (const s of stellungnahmen) if (String(s.status || "offen") === "offen") { const seit = dat(s, "erstellt", "ts", "datum"); const t = tageZwischen(seit, stichtag); if (t != null && t > problemTage) auff.push(auffaelligkeit({ regel: "Stellungnahme unbeantwortet", objekt: clean(s.name || s.mitarbeiterName), tag: seit, seit, text: `Seit ${tagen(t)} ohne Antwort (Schwelle ${problemTage}).` })); offen.push({ was: "Stellungnahme offen", objekt: clean(s.name || s.mitarbeiterName), seit, wer: clean(s.name || s.mitarbeiterName) }); }
  }
  if (vorschlaege.length) objekte.push(objekt({ art: "noten", id: "noten", titel: "Notenvorschläge", bloecke: [tabelle(buch, { titel: "", spalten: [["Datum", "_datum", "datum"], ["Mitarbeiter", "_name"], ["Quelle", "quelle"], ["Delta", "delta", "zahl"], ["Status", "status"], ["Entschieden von", "entschiedenVon"]], objekte: vorschlaege.map((v) => ({ ...v, _datum: dat(v, "ts", "createdAt"), _name: clean(v.name || v.mitarbeiterName || v.mitarbeiterId) })) })] }));

  buch.objekte = objekte;
  buch.leer = !objekte.length;
  buch.kennzahlen = [
    { label: "Aufgaben", wert: todos.length, sub: `${todos.filter((t) => /erledigt|geprueft/i.test(String(t.status))).length} erledigt` },
    { label: "Aufgaben überfällig", wert: todos.filter((t) => !/erledigt|geprueft|abgebrochen/i.test(String(t.status)) && istUeberfaellig(t, now)).length },
    { label: "Ziele", wert: ziele.length, sub: `${ziele.filter((z) => z.status === "erreicht").length} erreicht · ${ziele.filter((z) => z.status === "verfehlt").length} verfehlt` },
    { label: "Berichte", wert: berichte.length, sub: `${berichte.filter((b) => /neu/i.test(String(b.status || "neu"))).length} ungelesen` },
    { label: "Aushänge", wert: aushaenge.length },
    { label: "Stellungnahmen offen", wert: stellungnahmen.filter((s) => String(s.status || "offen") === "offen").length },
    { label: "Mitteilungen (Anzahl)", wert: mitteilungen.length },
  ];
  buch.hinweise.push("Mitteilungen und Chats erscheinen nur als Anzahl, nie mit Text (Entscheidung ② vom 12.09.2026).");
  buch.eroeffnung = [{ posten: "Aufgaben offen", ...(() => { /* mod-dokumentation 7 (11.11.2026) : une date POUR être ouverte (S112-4), ouverte AU JOUR D par `erledigtAm` (S111-5), et sous le Fokus du livre (S114-3) */ const offenAm = (tag, vorTag) => (K.todos || []).filter((t) => { if (!t || !fokusPasst(fokus, t.titel, t.anName, t.vonName)) return false; const auf = dat(t, "ts", "createdAt"); if (!auf || (vorTag ? auf >= tag : auf > tag)) return false; const zu = dat(t, "erledigtAm", "geprueftAm"); return zu ? (vorTag ? zu >= tag : zu > tag) : !/erledigt|geprueft|abgebrochen/i.test(String(t.status)); }).length; return { anfang: offenAm(spanne.von, true), ende: offenAm(spanne.bis, false) }; })() }];
  buch.auffaelligkeiten = auff;
  buch.offen = offen;
  buch.korrekturen = korrekturenAus(welt.verlauf || [], spanne, { nurDomaenen: KO_DOMAENEN, aktionName });
  buch.anlagen = anlagenSammeln(anlagen);
  return { buch, maskieren: [] };
}
