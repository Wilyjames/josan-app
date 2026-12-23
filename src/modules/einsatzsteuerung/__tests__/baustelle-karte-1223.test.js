// A1 · 23.12.2026 — la carte de la Baustelle : une cause = une ligne, le nombre = la liste, une source pas lue n'est jamais « fehlt ».
import { describe, it, expect } from "vitest";
import { baustelleKarte, standDerSchicht } from "../baustelleKarte1223.js";
import { antworten, zaehlen } from "../../gemeinsam/info/info.js";
import { tafel } from "../../projektierung/wochenplanBindung.js";

const leer = () => ({ uhrzeit: "", kunde: "", anr: "", ap: "", tp: "", status: "" });
const voll = (x = {}) => ({ uhrzeit: "06:00-14:00", kunde: "Kunde K", anr: "A-1", pnr: "P-1", ap: "Bauleitung", tp: "Tor 1", status: "Planung", marken: { ohneMaterial: true, ohneFahrzeug: true }, stand: { am: "2026-12-20T09:00:00Z" }, ...x });
// lundi 21.12.2026 ; heute = mercredi 23.12.
const woche = (tage, personen = [["Enno Muster", "140"]], mehr = {}) => {
  const days = Array.from({ length: 7 }, (_, d) => tage[d] || leer());
  const pers = personen.map(([name, fn]) => ({ perDay: Array.from({ length: 7 }, (_, d) => (tage[d] ? { gemeldet: name, abgerechnet: "", funktion: fn } : null)) }));
  return { tag: "21.12.-27.12.2026", monday: "2026-12-21", blocks: [{ titles: Array.from({ length: 7 }, (_, d) => (tage[d] ? "Bau Nord" : "")), addr: "Weg 1, 12345 Ort", days, pers, mat: [], ...mehr }] };
};
const eins = (w) => w.blocks[0].pers.flatMap((p, pi) => p.perDay.map((pd, d) => (pd && pd.gemeldet ? { id: `${w.tag}_0_${d}_${pi}`, block: 0, tag: d, pi, name: pd.gemeldet, funktion: pd.funktion } : null)).filter(Boolean));
const ja = (w) => new Map(eins(w).map((e) => [e.id, { st: "bestaetigt" }]));
const PROJEKT = { id: "p1", pnr: "P-1", titel: "Nord", kunde: "Kunde K", budget: { gesamt: 1000 }, preise: { 140: 40 } };
const lauf = (w, o = {}) => baustelleKarte({ week: w, bi: 0, heute: "2026-12-23", uhr: "05:00", einsaetze: eins(w), statusMap: ja(w), nichtGesendet: new Map(), wocheGesendet: true, box: null, projekte: [PROJEKT], kataloge: {}, ...o });
const ids = (k) => k.punkte.map((p) => p.id);

describe("la carte de la Baustelle", () => {
  it("tout va bien : aucune ligne, une phrase, ce qui va bien est nommé", () => {
    const k = lauf(woche({ 3: voll(), 4: voll() }));
    expect(ids(k)).toEqual([]);
    expect(k.satz).toBe("Nächste Schicht: Do 24.12.2026, 06:00 Uhr. 2 Schichten von Do 24.12.2026 bis Fr 25.12.2026, 1 Person. Hier ist nichts zu erledigen.");
    expect(k.gut).toContain("alle haben zugesagt"); expect(k.gut).toContain("Projekt, Budget und Preise sind da");
  });
  it("le nombre d'une ligne est celui de sa liste, et chaque ligne donne ses réponses", () => {
    const w = woche({ 2: voll({ tp: "" }), 3: voll({ kunde: "" }), 4: voll() }, [["", "140"], ["Enno Muster", "140"]], { addr: "" });
    const k = lauf(w, { statusMap: new Map(), projekte: [{ ...PROJEKT, budget: null, preise: {} }] });
    expect(ids(k)).toEqual(["team", "zusage", "angaben", "adresse", "budget-p1", "preis-p1"]);
    for (const p of k.punkte) { expect(p.eintraege.length, p.id).toBe(p.anzahl); expect(zaehlen(p), p.id).toBe(7); }
    expect(k.punkte.find((p) => p.id === "angaben").eintraege.map((e) => e.text)).toEqual(["Mi 23.12.2026: Treffpunkt", "Do 24.12.2026: Kunde"]);
    expect(k.satz).toContain("6 Punkte sind zu erledigen");
  });
  it("aucun mot interdit, aucun montant", () => {
    const w = woche({ 0: voll(), 2: voll({ tp: "", uhrzeit: "" }) }, [["", "140"]], { addr: "" });
    const t = JSON.stringify(lauf(w, { projekte: [], box: { needsLn: true, needsRe: true, zaehlendTage: [0, 2], tage: [{ d: 0, lnStatus: "fehlt" }] } }).punkte);
    expect(t).not.toMatch(/Problem|Hinweis|blockiert|Sonstiges|unvollständig|€/);
  });
  it("sans projet : une seule ligne, ni budget ni prix ; deux projets : dit", () => {
    expect(ids(lauf(woche({ 3: voll() }), { projekte: [] }))).toEqual(["projekt"]);
    const k = lauf(woche({ 3: voll() }), { projekte: [PROJEKT, { ...PROJEKT, id: "p2" }] });
    expect(k.punkte[0].was).toBe("Mehrere Projekte passen");
  });
  it("pas lu n'est jamais « manque » ; sans le droit, rien ne se dit", () => {
    const w = woche({ 3: voll() }), k = lauf(w, { projekte: null, kataloge: null, sipla: null, statusMap: null });
    expect(ids(k)).toEqual([]); expect(k.ungelesen).toEqual(["Zusagen", "Projekte", "Sicherungspläne"]); expect(k.satz).not.toContain("nichts zu erledigen");
    const o = lauf(w, { projekte: undefined, kataloge: undefined, sipla: undefined });
    expect(o.ungelesen).toEqual([]); expect(o.gut).not.toMatch(/Projekt|Sicherung/);
    expect(lauf(w, { kataloge: null }).ungelesen).toEqual(["Preise"]);
  });
  it("plan : jamais envoyé, pas chez tous, Absage", () => {
    const w = woche({ 3: voll() }), id = eins(w)[0].id;
    expect(lauf(w, { wocheGesendet: false, statusMap: new Map() }).punkte.map((p) => p.was)).toEqual(["Der Plan ist noch nicht gesendet"]);
    expect(lauf(w, { nichtGesendet: new Map([[id, "neu"]]), statusMap: new Map() }).punkte.map((p) => p.was)).toEqual(["Der aktuelle Plan ist nicht bei allen"]);
    expect(ids(lauf(w, { statusMap: new Map([[id, { st: "abgelehnt" }]]), ausser: () => true }))).toEqual(["absage"]);
  });
  it("Leistungsnachweis des jours passés, puis Rechnung quand tout est fini", () => {
    const w = woche({ 0: voll(), 1: voll(), 3: voll() }), box = { needsLn: true, needsRe: true, zaehlendTage: [0, 1, 3], tage: [{ d: 0, lnStatus: "akzeptiert" }, { d: 1, lnStatus: "fehlt" }, { d: 3, lnStatus: "fehlt" }] };
    const p = lauf(w, { box }).punkte; expect(p.map((x) => x.id)).toEqual(["ln"]); expect(p[0].eintraege.map((e) => e.text)).toEqual(["Di 22.12.2026: kein angenommener Nachweis"]);
    const w2 = woche({ 0: voll() }), b2 = { needsLn: false, needsRe: true, zaehlendTage: [0], tage: [{ d: 0, lnStatus: "akzeptiert" }] };
    expect(ids(lauf(w2, { box: b2 }))).toEqual(["rechnung"]);
    const reg = (x) => lauf(w2, { box: b2, rechnungen: [{ nr: "R-1", anr: "A-1", ...x }] }).punkte[0].was;
    expect([reg({}), reg({ anr: "A-2" }), reg({ status: "storniert" })]).toEqual(["Die Rechnung ist hier nicht eingetragen", "Die Rechnung fehlt", "Die Rechnung fehlt"]);
    expect(ids(lauf({ ...w2, blocks: [{ ...w2.blocks[0], rechnr: "R-1" }] }, { box: b2 }))).toEqual([]);
  });
  it("les plans de sécurité : absent, hors validité, Entwurf, valable", () => {
    const karte = (z, eintraege) => { const w = woche({ 3: voll({ z }) }); return lauf(w, { sipla: tafel({ weeks: [w], eintraege, heute: "2026-12-23" }) }); };
    const nr = "AB1-26-00001", ein = (zustand, bis) => [{ id: "d1", nummer: nr, zustand, geltung: { von: "2026-12-01", bis } }];
    expect(ids(karte({ sipla: "liegt vor" }, []))).toEqual(["sipla-fehlt"]);
    const wie = (z, b) => karte({ sipla: nr }, z ? ein(z, b) : []).punkte.map((p) => p.was);
    expect(wie(null)[0]).toMatch(/ist nicht eingelesen$/);
    expect(wie("entwurf", "2026-12-31")[0]).toMatch(/noch ein Entwurf$/);
    expect(wie("geprueft", "2026-12-23")[0]).toMatch(/gilt an diesem Tag nicht$/);
    expect(karte({ sipla: nr }, ein("geprueft", "2026-12-31")).gut).toContain("der Sicherungsplan ist geprüft und gilt");
  });
  it("finie aujourd'hui n'est plus à sauver ; la nuit de la veille court encore", () => {
    const st = (iso, von, ende, uhr) => standDerSchicht({ iso, von, ende }, "2026-12-23", uhr);
    expect([st("2026-12-23", "06:00", "14:00", "15:00"), st("2026-12-23", "06:00", "14:00", "13:00"), st("2026-12-23", "22:00", "06:00", "23:00"), st("2026-12-22", "22:00", "06:00", "03:00"), st("2026-12-22", "22:00", "06:00", "07:00"), st("2026-12-22", "06:00", "14:00", "07:00")]).toEqual(["fertig", "kommt", "kommt", "kommt", "fertig", "vorbei"]);
    const k = lauf(woche({ 2: voll({ tp: "" }) }), { uhr: "15:00", statusMap: new Map() }); expect(ids(k)).toEqual([]); expect(k.satz).toMatch(/^Die letzte Schicht dieser Woche ist beendet/);
  });
  it("avec une Absage, l'équipe n'est pas dite complète", () => {
    const w = woche({ 3: voll() }); expect(lauf(w, { statusMap: new Map([[eins(w)[0].id, { st: "abgelehnt" }]]) }).gut).not.toContain("Team");
  });
  it("une Schicht annulée n'attend plus rien", () => {
    expect(lauf(woche({ 3: voll({ status: "Storniert", tp: "" }) })).satz).toBe("In dieser Woche ist hier noch kein Tag geplant.");
  });
  it("sans date de dernier changement, la ligne le dit au lieu d'inventer", () => {
    const p = lauf(woche({ 3: voll({ tp: "", stand: null }) })).punkte[0];
    expect(antworten(p).antworten.find((a) => a.k === "zeit").text).toBe("Beginn nicht eingetragen, bis Do 24.12.2026, 06:00 Uhr");
  });
});
