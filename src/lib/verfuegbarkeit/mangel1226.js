// ============================================================
//  ES FEHLEN LEUTE · DER WAHRE MANGEL JE WOCHE UND FUNKTION (JUMEAU-2, 26.12.2026 ; clé plan:verfuegbarkeit_woche_1226) — PUR: kein React, kein Netz.
//  Auftrag des Chefs, 26.12. 17:18: « Bedarf 48 · verfügbar 34 · es fehlen 14 (9 Sakra, 5 Sicherungsposten) ». Nie ein Plan, der gedeckt aussieht mit Leuten, die nicht da sind.
//  Gezählt werden Schichten (eine Person, ein Tag), aus den Zeilen von bedarfsprognose, Tag für Tag, jede Person einmal am Tag. Wer nach der Liste der Mitarbeiter da ist, zählt mit
//  (17:23: ohne Wort der Einsatzleitung gilt die Liste) ; wie viele das nur nach der Liste sind, steht daneben. Hier wird nichts vorgeschlagen, was « nicht da » ist, und nichts geschrieben.
// ============================================================
import { dayDate, isoDay } from "../dates.js";
import { clean } from "../format.js";
import { funktionsCode } from "../funktionen.js";
import { tagGeplant } from "../tagMarken.js";
import { statusWirkung } from "../lohn.js";
import { zuteilenZweiStufen } from "../zwilling/paar1215.js";
import { qualifikationFuer } from "../planungsAssistent.js";
import { ohneFunktionUndTitel } from "../../modules/verwaltung/sperreFrage1223.js";
import { pruefStand, regelAm, wortAm, werDaStand } from "./wirksam1226.js";

const L = (x) => (Array.isArray(x) ? x : []), txt = (x) => String(x ?? "").trim(), wer = (x) => (x && (x.maId || `name:${x.name}`)) || null;
const montagVon = (iso) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
const NUR_NACHWEIS = new Set(["schein_fehlt", "schein_abgelaufen", "nachweis"]);
/** Die Plätze eines Tages: { iso, code, bi, wi, ort, uhrzeit, soll, da } je Schicht und Funktion. `da` zählt nur Leute, die an dem Tag da sind. */
function schichtenLesen(weeks, tage, personVon, verf) {
  const aus = [];
  L(weeks).forEach((w, wi) => L(w && w.blocks).forEach((b, bi) => { for (let t = 0; b && t < 7; t += 1) {
    const d = dayDate(w.monday, t), iso = d ? isoDay(d) : "", D = (b.days && b.days[t]) || {}; if (!iso || !tage.has(iso)) continue;
    if (!(tagGeplant(D) || (b.titles && b.titles[t])) || !statusWirkung(D.status).zaehlt) continue;
    const je = new Map();
    for (const p of L(b.pers)) { const z = (p && p.perDay && p.perDay[t]) || null, fn = z ? clean(z.funktion) : ""; if (!fn) continue;
      const code = funktionsCode(fn) || fn, name = clean(z.abgerechnet) || clean(z.gemeldet), s = je.get(code) || je.set(code, { iso, code, wi, bi, weekTag: txt(w.tag), ort: clean((b.titles && b.titles[t]) || L(b.titles).find(Boolean) || ""), uhrzeit: clean(D.uhrzeit), soll: 0, da: 0, nichtDa: [] }).get(code);
      s.soll += 1; if (!name) continue; const ma = personVon(z, name), r = ma ? wortAm(ma, iso, txt(((verf || {})[ma.id] || {})[iso])) : null;
      if (r && r.wort === "nein") s.nichtDa.push(name); else s.da += 1; }
    aus.push(...je.values());
  } }));
  return aus;
}

/**
 *  @param {Array} arg.zeilen       bedarfsprognose(…).zeilen
 *  @param {Array} arg.weeks        dieselben Wochen (für die Schichten)
 *  @param {Array} arg.mitarbeiter  sd.mitarbeiter
 *  @param {object|null} arg.verf   state:verf
 *  @param {object|null} arg.maFunktionen, arg.qualis  wer welche Funktion hat: ein Sicherungsposten füllt keine Lücke beim Sakra. null: nicht gelesen, dann zählt er mit.
 *  @returns {Array|null} je Woche { kw, isoJahr, montag, bedarf, verfuegbar, fehlen, nurListe, offen, geprueft, funktionen, schichten, satz } ; null: Schlüssel aus, nichts gelesen oder keine Zeilen
 */
export function mangelJeWoche({ zeilen = null, weeks = null, mitarbeiter = null, verf = null, maFunktionen = null, qualis = null } = {}) {
  if (!werDaStand() || !Array.isArray(zeilen)) return null;
  const leute = L(mitarbeiter).filter((m) => m && m.id), jeId = new Map(leute.map((m) => [txt(m.id), m])), jeName = new Map(); for (const m of leute) { const n = clean(m.name); jeName.set(n, jeName.has(n) ? null : m); }
  const personVon = (z, name) => jeId.get(txt(clean(z.abgerechnet) ? z.abMaId : z.maId)) || jeName.get(name) || null;
  const kannMerk = new Map(), kann = (id, code, iso) => { const k = `${id}|${code}`; if (!kannMerk.has(k)) { const ma = jeId.get(txt(id)); kannMerk.set(k, !ma || !Array.isArray(qualis) || !ohneFunktionUndTitel(qualifikationFuer(qualis, ma.name, code, new Date(`${iso}T12:00:00`), ma.id), ma, maFunktionen, code)); } return kannMerk.get(k); };
  const gruppen = new Map(); for (const z of zeilen) { const k = `${z.isoJahr}-${String(z.kw).padStart(2, "0")}`; (gruppen.get(k) || gruppen.set(k, []).get(k)).push(z); }
  return [...gruppen].sort(([a], [b]) => (a < b ? -1 : 1)).map(([, rows]) => {
    const tage = [...new Set(rows.flatMap((z) => z.tage))].sort(), schichten = schichtenLesen(weeks, new Set(tage), personVon, verf);
    const f = new Map(rows.map((z) => [z.funktion, { code: z.funktion, kurz: z.funktionKurz, bedarf: 0, verfuegbar: 0, fehlen: 0, nurListe: 0, jeTag: [] }])), verplant = new Set();
    for (const iso of tage) {
      const plaetze = new Map(), sicher = new Map(), liste = new Map(), dazu = (m, k, c) => { const l = m.get(k) || m.set(k, []).get(k); if (!l.includes(c)) l.push(c); };
      for (const z of rows) { plaetze.set(z.funktion, schichten.reduce((n, s) => n + (s.iso === iso && s.code === z.funktion ? s.soll : 0), 0));
        for (const x of L(z.detail && z.detail.mobilisierbar)) if (x.tage.includes(iso)) dazu(sicher, wer(x), z.funktion);
        for (const x of L(z.detail && z.detail.unsicher)) if (x.tage.includes(iso) && kann(x.maId, z.funktion, iso)) dazu(liste, wer(x), z.funktion); }
      const ordnen = (m, ohne) => new Map([...m].filter(([k]) => !ohne || !ohne.has(k)).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, l]) => [k, [...l].sort()]));
      const r = zuteilenZweiStufen(plaetze, ordnen(sicher), ordnen(liste, sicher));
      for (const m of [r.sicher, r.offen]) for (const l of m.values()) for (const k of l) verplant.add(`${k}|${iso}`);
      for (const z of rows) { const x = f.get(z.funktion), b = plaetze.get(z.funktion) || 0, s = L(r.sicher.get(z.funktion)).length, o = L(r.offen.get(z.funktion)).length, fehlt = Math.max(0, b - s - o);
        x.bedarf += b; x.verfuegbar += b - fehlt; x.fehlen += fehlt; x.nurListe += o; x.jeTag.push({ iso, bedarf: b, verfuegbar: b - fehlt, fehlen: fehlt }); }
    }
    // Welche Schichten zuerst: nur an Tagen und in Funktionen, in denen wirklich jemand fehlt ; der frühere Tag, dann die größere Lücke.
    const lueckeAm = new Map([...f.values()].flatMap((x) => x.jeTag.filter((t) => t.fehlen > 0).map((t) => [`${x.code}|${t.iso}`, t.fehlen])));
    const zuerst = schichten.filter((s) => s.soll > s.da && lueckeAm.has(`${s.code}|${s.iso}`)).map((s) => ({ ...s, kurz: f.get(s.code) ? f.get(s.code).kurz : s.code, offen: s.soll - s.da }))
      .sort((a, b) => (a.iso < b.iso ? -1 : a.iso > b.iso ? 1 : b.offen - a.offen || (a.uhrzeit < b.uhrzeit ? -1 : a.uhrzeit > b.uhrzeit ? 1 : a.bi - b.bi)));
    const montag = montagVon(tage[0]), p = pruefStand(montag, mitarbeiter, verf) || { offen: 0, geprueft: false, gesagt: false }, funktionen = [...f.values()].sort((a, b) => b.fehlen - a.fehlen || (a.code < b.code ? -1 : 1)), summe = (k) => funktionen.reduce((n, x) => n + x[k], 0);
    const w = { kw: rows[0].kw, isoJahr: rows[0].isoJahr, montag, tage, bedarf: summe("bedarf"), verfuegbar: summe("verfuegbar"), fehlen: summe("fehlen"), nurListe: summe("nurListe"), offen: p.offen, geprueft: p.geprueft, gesagt: p.gesagt, funktionen, schichten: zuerst };
    return { ...w, satz: mangelSatz(w), koenntenNoch: koenntenNoch({ rows, lueckeAm, leute, verf, verplant, kann }) };
  });
}

/** Wer könnte noch: an einem Tag mit Lücke da und frei, nur fehlt die Funktion oder der Nachweis dafür. Wer nicht da ist, steht hier nie. */
function koenntenNoch({ rows, lueckeAm, leute, verf, verplant, kann }) {
  const je = new Map(leute.map((m) => [txt(m.id), m])), aus = [], weg = new Set();
  for (const z of rows) for (const x of L(z.detail && z.detail.ausgenommen)) if (!NUR_NACHWEIS.has(x.grund)) for (const t of x.tage) weg.add(`${x.maId}|${t}`);
  for (const z of rows) for (const x of [...L(z.detail && z.detail.ausgenommen), ...L(z.detail && z.detail.unsicher).filter((u) => !kann(u.maId, z.funktion, u.tage[0])).map((u) => ({ ...u, grund: "schein_fehlt" }))]) {
    const ma = NUR_NACHWEIS.has(x.grund) ? je.get(txt(x.maId)) : null; if (!ma) continue;
    const tage = x.tage.filter((t) => lueckeAm.has(`${z.funktion}|${t}`) && !weg.has(`${x.maId}|${t}`) && !verplant.has(`${x.maId}|${t}`) && (regelAm(ma, t, txt(((verf || {})[ma.id] || {})[t])) || {}).wort !== "nein");
    if (tage.length) aus.push({ maId: x.maId, name: x.name, funktion: z.funktion, kurz: z.funktionKurz, grund: x.grund, tage });
  }
  return aus.sort((a, b) => b.tage.length - a.tage.length || a.name.localeCompare(b.name, "de"));
}

/** « Bedarf 48 · verfügbar 34 · es fehlen 14 (9 SA, 5 SI) » */
export function mangelSatz(w) {
  const teile = L(w && w.funktionen).filter((x) => x.fehlen > 0).map((x) => `${x.fehlen} ${x.kurz}`);
  return `Bedarf ${w.bedarf} · verfügbar ${w.verfuegbar} · ${w.fehlen ? `es fehlen ${w.fehlen} (${teile.join(", ")})` : "niemand fehlt"}`;
}
/** Neben der Zahl, solange die Woche nicht geprüft ist: « 54 Personen nicht geprüft, laut Mitarbeiterliste gezählt ». Sonst "". */
export const pruefSatz = (w) => (!w || w.geprueft || !w.offen ? "" : `${w.offen} ${w.offen === 1 ? "Person" : "Personen"} nicht geprüft, laut Mitarbeiterliste gezählt`);
/** Wie viele an einem Tag mit Lücke da und frei sind, aber die Funktion nicht haben: « 2 da, aber ohne passende Funktion ». */
export const ohneFunktion = (w) => (w && w.fehlen ? new Set(w.koenntenNoch.filter((x) => x.grund !== "nachweis").map((x) => x.maId || x.name)).size : 0);
export const ohneFunktionSatz = (w) => { const n = ohneFunktion(w); return n ? `${n} da, aber ohne passende Funktion` : ""; };
/** Kurz, für Blatt und Karten: { summe, jeFunktion: [{ funktion, kurz, anzahl }], ohneFunktion, gesagt } ; null: nicht gerechnet. `gesagt` falsch: niemand hat für diese Woche etwas gesagt, dann bleiben die Zahlen von heute stehen. */
export const mangelKurz = (w) => (w ? { summe: w.fehlen, jeFunktion: w.funktionen.filter((x) => x.fehlen > 0).map((x) => ({ funktion: x.code, kurz: x.kurz, anzahl: x.fehlen })), ohneFunktion: ohneFunktion(w), gesagt: w.gesagt } : null);
