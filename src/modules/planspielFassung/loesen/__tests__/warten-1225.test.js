// JUMEAU-3 (25.12.2026) · ein Druck ohne Netz : er wartet, geht einmal raus, nie zweimal. Données inventées, rien d'écrit au serveur.
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { empfangNeu, loesenAnschliessen } from "../empfang.js";
import { ANGEFANGEN, LOESEN_DA, LOESEN_WARTET, UNKLAR, loesenWarten, netzTraegt, wartenBench, wartenStatt, wartenWeg, wartetFuer } from "../warten1225.js";
import { dossierSetzen } from "../../../../lib/zwilling/loesen/beweis-lauf.js";
import { dossierMerken } from "../../../../lib/zwilling/dossierSpeicher1225.js";
import { ausDerStadt, erledigtLeer, erledigtLesen, schluessel } from "../../../../components/loesen/erledigt.js";
import { KANAL } from "../../../../lib/zwilling/loesen/vertrag.js";
import { LISTEN } from "../../../../data/wartelistenWecken.js";

const W = { drole: "kraftstoff", name: "Test", jetzt: new Date() }, D = [{ id: "anfrage:1", name: "Probe" }], P = { nr: "7", ursache: "beleg", loesung: "beleg-erinnern", dinge: D, eingabe: "" };
const lagerNeu = () => { const m = new Map(); return { get length() { return m.size; }, key: (i) => [...m.keys()][i] ?? null, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
let netz, laeufe, L, da, antwort;
beforeEach(() => { netz = false; laeufe = 0; da = []; antwort = (x) => ({ ok: true, getan: x.dinge.map((d) => d.id), nicht: [], text: "Erinnert", namen: [], zurueck: { porte: "p", args: {} } });
  L = lagerNeu(); vi.stubGlobal("localStorage", L); const F = new EventTarget(); vi.stubGlobal("window", F); F.addEventListener(LOESEN_DA, (e) => da.push(e.detail));
  loesenWarten._banc({ lager: L, uid: "u1", karte: async () => {} }); wartenBench({ netz: async () => netz, wer: () => W, tun: async (x) => { laeufe++; return antwort(x); } }); });

describe("Druck ohne Netz", () => {
  it("mit Netz : nichts wartet, der Druck läuft wie immer", async () => { netz = true; expect(await wartenStatt(P)).toBe(null); expect(L.length).toBe(0); });
  it("ohne Netz : er wartet, derselbe Druck nur einmal ; mit Netz geht er genau einmal raus", async () => {
    const a = await wartenStatt(P), b = await wartenStatt({ ...P, nr: "8" }); expect(a.text).toMatch(/^Wartet auf das Netz, \d\d:\d\d$/); expect(b.von).toBe(a.von); expect(laeufe).toBe(0); expect(await loesenWarten.wartende()).toHaveLength(1);
    await loesenWarten.nachholen(); expect(laeufe).toBe(0); netz = true; await loesenWarten.nachholen(); await loesenWarten.nachholen(); expect(laeufe).toBe(1); expect(await loesenWarten.wartende()).toEqual([]); expect(da).toHaveLength(1); expect(da[0].r.ok).toBe(true);
  });
  it("zwei Fenster holen dieselbe Liste nach : einmal geschrieben", async () => {
    await wartenStatt(P); const alt = L.getItem(LOESEN_WARTET + "u1"); netz = true; await loesenWarten.nachholen(); L.setItem(LOESEN_WARTET + "u1", alt); await loesenWarten.nachholen(); expect(laeufe).toBe(1);
  });
  it("mitten im Senden abgerissen : geht nie ein zweites Mal raus, und das wird gesagt", async () => {
    const a = await wartenStatt(P); L.setItem(ANGEFANGEN + a.von, JSON.stringify({ am: Date.now() })); netz = true; await loesenWarten.nachholen(); await loesenWarten.nachholen(); expect(laeufe).toBe(0); expect(da.map((x) => x.r.text)).toEqual([UNKLAR]);
    expect((await wartetFuer("beleg", D))[0].fehler).toBe(UNKLAR); expect(await loesenWarten.wartende()).toEqual([]);
  });
  it("die App sagt nein : der Grund kommt an, die nächsten Drücke gehen trotzdem raus", async () => {
    antwort = (x) => (x.dinge[0].id === "anfrage:1" ? { ok: false, getan: [], nicht: [["anfrage:1", "Keine Verbindung."]], text: "Keine Verbindung.", namen: [] } : { ok: true, getan: ["anfrage:2"], nicht: [], text: "Erinnert", namen: [] });
    await wartenStatt(P); await wartenStatt({ ...P, nr: "9", dinge: [{ id: "anfrage:2" }] }); netz = true; await loesenWarten.nachholen(); await loesenWarten.nachholen(); expect(laeufe).toBe(2); expect(da.map((x) => x.r.ok)).toEqual([false, true]);
  });
  it("Abbrechen : es geht nicht mehr raus ; angefangen lässt sich nicht mehr abbrechen", async () => {
    const a = await wartenStatt(P); expect(await wartenWeg(a.von)).toBe(true); netz = true; await loesenWarten.nachholen(); expect(laeufe).toBe(0); netz = false; const b = await wartenStatt({ ...P, nr: "10" }); L.setItem(ANGEFANGEN + b.von, "{\"am\":1}"); expect(await wartenWeg(b.von)).toBe(false);
  });
  it("ein anderes Konto auf demselben Telefon sendet ihn nicht", async () => { await wartenStatt(P); loesenWarten._banc({ lager: L, uid: "u2", karte: async () => {} }); netz = true; await loesenWarten.nachholen(); expect(laeufe).toBe(0); });
  it("das Telefon hält sich im Tunnel für verbunden : die kleine Frage merkt es", async () => {
    expect(await netzTraegt({ fenster: { navigator: { onLine: true }, storage: { aenderungenSeit: () => new Promise(() => {}) } }, frist: 5 })).toBe(false); expect(await netzTraegt({ fenster: { navigator: { onLine: true }, storage: { aenderungenSeit: async () => [] } } })).toBe(true); });
  it("auch wenn die Stadt zu ist : die App weckt diese Liste", () => { expect(LISTEN.map((x) => x[0])).toContain(LOESEN_WARTET); });
});

// ZWILLING-SMART-2 : der Druck lief erst nach dem Netz, er steht trotzdem in Smart
describe("Gesendet, wenn das Netz wieder da ist", () => {
  const wer = { drole: "chefin", id: "k1", name: "Testleitung", jetzt: new Date() }, S = [{ id: "schicht:1-2", name: "Süd" }], Q = { nr: "7", ursache: "absage", loesung: "x", dinge: S, eingabe: "" };
  beforeEach(() => { erledigtLeer(); wartenBench({ netz: async () => netz, wer: () => wer, tun: async (x) => antwort(x) }); dossierSetzen(true); dossierMerken({ art: "person", titel: "Süd: ein Posten fehlt", ort: "", dinge: S, zurueck: { view: "assistent", reiter: "smart", filter: { schritt: "eintrag:9" } } }, wer); });
  afterEach(() => { dossierMerken(null, wer); dossierSetzen(null); erledigtLeer(); });
  const senden = async () => { await wartenStatt(Q); expect(da).toEqual([]); netz = true; await loesenWarten.nachholen(); };
  it("die Stadt ist zu : das Ergebnis liegt an der Stelle des Dossiers", async () => { await senden(); const ort = schluessel("person", S, wer); expect(da[0].ort).toBe(ort); expect(erledigtLesen(ort)).toMatchObject({ ok: true, text: "Erinnert" }); expect(ausDerStadt(erledigtLesen(ort).stadt.dossier)).toHaveLength(1); });
  it("die Stadt ist offen : « Rückgängig » dort nimmt es auch in Smart weg", async () => {
    await senden(); const E = empfangNeu({ wer: () => wer, darf: () => true, ohneNetz: () => false, zurueck: async (_z, g) => ({ ok: true, getan: g, nicht: [], text: "Zurück" }) }), x = da[0]; await E.gesendet(x.id, x.r, () => {}, x.ort);
    await E({ kanal: KANAL, v: 1, art: "loesung-zurueck", nr: "9", von: x.id }, () => {}); expect(erledigtLesen(x.ort)).toBe(null); });
  it("die App hat nein gesagt, oder der Schalter ist aus : nichts steht als getan da", async () => {
    antwort = () => ({ ok: false, getan: [], nicht: [["schicht:1-2", "Süd"]], text: "Nein", namen: [], zurueck: null }); await senden(); expect(da[0].ort).toBe(""); expect(erledigtLesen(schluessel("person", S, wer))).toBe(null);
    antwort = (x) => ({ ok: true, getan: x.dinge.map((d) => d.id), nicht: [], text: "Erinnert", namen: [], zurueck: null }); dossierSetzen(false); netz = false; da.length = 0; await wartenStatt({ ...Q, nr: "8", loesung: "y" }); netz = true; await loesenWarten.nachholen(); expect(da.at(-1)).toMatchObject({ ort: "", r: { ok: true } }); });
});

describe("Die Post", () => {
  const ruf = (E, d) => { const l = []; return E({ kanal: KANAL, v: 1, ...d }, (m) => l.push(m)).then(() => l); }, teile = { wer: () => W, darf: () => true, erinnert: async () => ({}), machbar: async () => null, wissen: async () => false };
  it("tun ohne Netz → loesung-wartet ; lesen sagt es wieder ; weg nimmt es heraus", async () => {
    const E = empfangNeu({ ...teile, tun: async () => { laeufe++; return {}; }, ohneNetz: () => true }), [a] = await ruf(E, { art: "loesung-tun", ...P }); expect(a).toMatchObject({ art: "loesung-wartet", nr: "7" }); expect(laeufe).toBe(0);
    const l = await ruf(E, { art: "loesung-lesen", nr: 2, ursache: "beleg", dinge: D }); expect(l.map((x) => x.art)).toEqual(["loesung-knoepfe", "loesung-wartet", "loesung-schon"]); expect(l[1].von).toBe(a.von);
    expect((await ruf(E, { art: "loesung-wartet-weg", nr: 3, von: a.von }))[0]).toMatchObject({ wartetWeg: a.von, ok: false }); expect((await ruf(E, { art: "loesung-lesen", nr: 4, ursache: "beleg", dinge: D })).map((x) => x.art)).toEqual(["loesung-knoepfe", "loesung-schon"]);
  });
  it("ohne Netz : eine Auswahl heißt « nicht gelesen », nie « leer » ; ein Rückgängig bleibt möglich", async () => {
    let ohne = false; const E = empfangNeu({ ...teile, warten: async () => null, tun: async () => antwort({ dinge: D }), zurueck: async (_z, g) => ({ ok: true, getan: g, nicht: [], text: "Zurück" }), ohneNetz: () => ohne });
    await ruf(E, { art: "loesung-tun", ...P }); ohne = true; expect((await ruf(E, { art: "loesung-wahl", nr: 5, ursache: "beleg", loesung: "x", dinge: D }))[0]).toMatchObject({ ungelesen: true });
    expect((await ruf(E, { art: "loesung-zurueck", nr: 6, von: "7" }))[0]).toMatchObject({ ok: false, bleibt: "7", zurueck: true }); ohne = false; expect((await ruf(E, { art: "loesung-zurueck", nr: 8, von: "7" }))[0].zurueckgenommen).toBe(true);
  });
  it("gesendet : die offene Seite bekommt das Ergebnis unter der Nummer des Drucks, mit seinem Rückgängig", async () => {
    const F = new EventTarget(); F.location = { origin: "http://x" }; const post = [], q = { postMessage: (m) => post.push(m) }; F.document = {}; const E = empfangNeu({ ...teile, ohneNetz: () => false }); const seen = [];
    await E.gesendet("7-abc", { ok: true, getan: ["anfrage:1"], nicht: [], text: "Erinnert", namen: [], zurueck: { porte: "p", args: {} } }, (m) => seen.push(m)); expect(seen[0]).toMatchObject({ art: "loesung-stand", nr: "7-abc", ok: true, zurueck: true });
    expect(typeof loesenAnschliessen({ fenster: F, annehmen: E })).toBe("function"); expect(q && post).toEqual([]);
  });
  it("während das Netz gefragt wird (und wenn der Knopf erscheint), wird schon gelesen ; ohne Netz nicht, und geschrieben wird erst nach dem Ja", async () => {
    const lauf = []; let ohne = false; const E = empfangNeu({ ...teile, ohneNetz: () => ohne, vorab: async () => { lauf.push("vorab"); }, warten: async () => { lauf.push("netz"); return null; }, tun: async () => { lauf.push("tun"); return antwort({ dinge: D }); } });
    await ruf(E, { art: "loesung-tun", ...P }); expect(lauf).toEqual(["vorab", "netz", "tun"]); lauf.length = 0; ohne = true; await ruf(E, { art: "loesung-tun", ...P }); expect(lauf).not.toContain("vorab");
    const offen = [], L = empfangNeu({ ...teile, ohneNetz: () => ohne, vorabOffen: (x) => { offen.push(x.dinge.length); } }), { nr, ursache, dinge } = P; await ruf(L, { art: "loesung-lesen", nr, ursache, dinge }); expect(offen).toEqual([]); ohne = false; await ruf(L, { art: "loesung-lesen", nr, ursache, dinge }); expect(offen).toEqual([dinge.length]);
  });
});
