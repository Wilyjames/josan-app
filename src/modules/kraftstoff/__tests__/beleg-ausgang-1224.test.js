// MA-3 · 24.12.2026 — tout le serveur en panne : le Beleg attend sur le téléphone, part seul, une fois, au nom de sa personne.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const ort = new Map(); globalThis.localStorage = { getItem: (k) => (ort.has(k) ? ort.get(k) : null), setItem: (k, v) => { if (welt.voll) throw new Error("QuotaExceededError"); ort.set(k, String(v)); }, removeItem: (k) => ort.delete(k) };
const welt = { konto: "k1", an: true, tot: new Set(), voll: false };
vi.mock("../../../lib/storage.js", async (o) => ({ ...(await o()), kontoAktuell: () => welt.konto }));
vi.mock("../../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterWertGemerkt: (k) => (k === "tank:beleg_ausgang_1224" && welt.an ? "an" : undefined) }));
vi.mock("../../../lib/leseFehler.js", async (o) => ({ ...(await o()), leseFehlerFuer: (k) => (welt.tot.has(k) ? { key: k } : null) }));
const A = await import("../belegAusgang.js");
let bilder; const lager = () => { bilder = new Map(); return { get: async (k) => bilder.get(k), set: async (k, v) => { if (welt.fotoVoll) throw new Error("QuotaExceededError"); bilder.set(k, v); }, del: async (k) => { bilder.delete(k); }, keys: async () => [...bilder.keys()] }; };
const paket = (n = 1) => ({ schluessel: "beleg-f" + n, art: "neu", maId: "m1", args: { transaktionId: "t" + n, dateiId: "f" + n, belegBetrag: 40, clientRequestId: "beleg-f" + n }, fotos: [{ name: "b.jpg", data: "data:," + n }], jetzt: n });
const anfragen = () => [1, 2].map((n) => ({ id: "a" + n, status: "angenommen", transaktion: { id: "t" + n } }));
const panne = () => Object.assign(new Error("weg"), { status: 503 }), bild = () => A.ausgangMarkieren(anfragen(), A.ausgangText());
beforeEach(() => { vi.useFakeTimers(); ort.clear(); Object.assign(welt, { konto: "k1", an: true, voll: false, fotoVoll: false }); welt.tot.clear(); A._ausgangLager(lager()); A.ausgangVerbinden(async () => { throw panne(); }); });
afterEach(async () => { await A.belegeNachholen(); vi.clearAllTimers(); vi.useRealTimers(); });

describe("tank:beleg_ausgang_1224", () => {
  it("gelegt, Panne, App zu, wieder auf: der Beleg geht genau einmal raus, dann ist nichts mehr da", async () => {
    expect(await A.belegLegen(paket())).toBe(true); expect(A.ausgangText()).toBe("");   // die offene Feuille spricht selbst
    A._ausgangLager({ ...lagerBleibt() });   // die App startet neu: der Speicher bleibt, das Gedächtnis nicht
    expect(bild()[0]).toMatchObject({ status: "beleg_erhalten", belegWartet: true, beleg: { status: "unterwegs", belegBetrag: 40 } }); expect(bild()[1].belegWartet).toBeUndefined();
    const weg = []; A.ausgangVerbinden(async (x) => { weg.push(x); }); await A.belegeNachholen(); await A.belegeNachholen();
    expect(weg).toHaveLength(1); expect(weg[0]).toMatchObject({ art: "neu", maId: "m1", args: paket().args, fotos: paket().fotos }); expect(ort.size).toBe(0); expect(bilder.size).toBe(0);
  });
  it("solange die Panne dauert, bleibt alles; alle 30 s ein Versuch", async () => {
    let n = 0; A.ausgangVerbinden(async () => { n += 1; throw panne(); }); await A.belegLegen(paket()); A.belegWartenLassen("beleg-f1");
    await vi.advanceTimersByTimeAsync(95000); expect(n).toBe(3); expect(bild()[0].belegWartet).toBe(true); expect(bilder.size).toBe(1);
  });
  it("zwei Belege: der Reihe nach, der ältere zuerst", async () => {
    await A.belegLegen(paket(2)); await A.belegLegen(paket(1)); A.belegWartenLassen("beleg-f1"); A.belegWartenLassen("beleg-f2"); expect(bild().every((a) => a.belegWartet)).toBe(true);
    const weg = []; A.ausgangVerbinden(async (x) => { weg.push(x.args.transaktionId); }); await A.belegeNachholen(); expect(weg).toEqual(["t1", "t2"]);
  });
  it("eine andere Person am selben Telefon sieht nichts und sendet nichts; er geht raus, wenn seine Person zurück ist", async () => {
    await A.belegLegen(paket()); A.belegWartenLassen("beleg-f1"); const weg = []; welt.konto = "k2"; A.ausgangVerbinden(async (x) => { weg.push(x); });
    await A.belegeNachholen(); expect([A.ausgangText(), weg.length]).toEqual(["", 0]); welt.konto = null; await A.belegeNachholen(); expect(weg).toHaveLength(0);
    welt.konto = "k1"; await A.belegeNachholen(); expect(weg).toHaveLength(1);
  });
  it("eine echte Absage wird gesagt, nicht wiederholt; der neue Versuch räumt sie weg", async () => {
    let n = 0; await A.belegLegen(paket()); A.belegWartenLassen("beleg-f1"); A.ausgangVerbinden(async () => { n += 1; throw new Error("Monat 2026-12 ist abgeschlossen"); }); await A.belegeNachholen(); await A.belegeNachholen();
    expect(n).toBe(1); expect(bild()[0]).toMatchObject({ status: "angenommen", belegAbgewiesen: "Der Monat ist schon abgeschlossen" }); expect(await A.belegAbgelehntHolen("t1")).toEqual({ args: paket().args, fotos: paket().fotos });
    await A.belegLegen({ ...paket(), schluessel: "beleg-neu" }); expect(Object.keys(JSON.parse(ort.get(A.AUSGANG_KEY)))).toEqual(["beleg-neu"]); expect([...bilder.keys()]).toEqual(["beleg-neu"]);
  });
  it("schon beim Server: still weg", async () => { await A.belegLegen(paket()); A.belegWartenLassen("beleg-f1"); A.ausgangVerbinden(async () => { throw new Error("Tankbeleg bereits eingereicht"); }); await A.belegeNachholen(); expect(ort.size).toBe(0); expect(bild()[0]).toEqual(anfragen()[0]); });
  it("kein Platz (Foto oder Zeile), Schalter aus, niemand angemeldet: nichts bleibt halb liegen", async () => {
    welt.fotoVoll = true; expect(await A.belegLegen(paket())).toBe(false); welt.fotoVoll = false; welt.voll = true; expect(await A.belegLegen(paket())).toBe(false); expect([ort.size, bilder.size]).toEqual([0, 0]);
    welt.voll = false; welt.an = false; expect(await A.belegLegen(paket())).toBe(false); welt.an = true; welt.konto = null; expect(await A.belegLegen(paket())).toBe(false); expect(bilder.size).toBe(0);
  });
  // MA-1 24.12 : la demande elle-même (Neue Anfrage, Notfall-Tankung)
  const frage = (n = 1, mehr) => ({ schluessel: "anfrage-c" + n, art: "anfrage", maId: "m1", args: { maId: "m1", clientRequestId: "c" + n, betragVorschlag: 30, besonderheit: true, besonderheitGrund: "Werkstatt", dateiIds: [], ...mehr }, fotos: [], jetzt: n });
  it("Anfrage ohne Foto: bleibt, steht oben in der Liste, geht nach dem Neustart einmal raus", async () => {
    expect(await A.belegLegen(frage())).toBe(true); expect(bild()).toHaveLength(2); A._ausgangLager({ ...lagerBleibt() });
    expect(bild()).toHaveLength(3); expect(bild()[0]).toMatchObject({ clientRequestId: "c1", status: "eingereicht", offlineWartend: true, imAusgang: true, betragVorschlag: 30 });
    expect(A.ausgangMarkieren([{ id: "s", clientRequestId: "c1", status: "eingereicht" }], A.ausgangText())).toEqual([{ id: "s", clientRequestId: "c1", status: "eingereicht" }]);   // der Server hat sie schon: nur einmal
    const weg = []; A.ausgangVerbinden(async (x) => { weg.push(x); }); await A.belegeNachholen(); await A.belegeNachholen(); expect(weg).toHaveLength(1); expect(weg[0]).toMatchObject({ art: "anfrage", maId: "m1", args: frage().args }); expect([ort.size, bilder.size]).toEqual([0, 0]);
  });
  it("Anfrage abgelehnt beim Senden: der Grund steht da; ein abgelehnter Beleg bleibt davon unberührt", async () => {
    await A.belegLegen(paket()); await A.belegLegen(frage()); A.belegWartenLassen("beleg-f1"); A.belegWartenLassen("anfrage-c1"); A.ausgangVerbinden(async () => { throw new Error("Schicht findet nicht statt."); }); await A.belegeNachholen();
    expect(bild()[0]).toMatchObject({ status: "abgelehnt", ablehnungsgrund: "Schicht findet nicht statt. Deine Anfrage ist nicht angekommen" }); expect(bild()[0].offlineWartend).toBeUndefined();
    await A.belegLegen(frage(2)); expect(Object.keys(JSON.parse(ort.get(A.AUSGANG_KEY))).sort()).toEqual(["anfrage-c2", "beleg-f1"]);
  });
  it("eine Anfrage im Ausgang lässt sich nicht korrigieren oder zurückziehen: der Server kennt sie nicht", async () => {
    const { offenFuerMa } = await import("../maNachtraeglich.js"), { korrigierbar } = await import("../anfrageKorrektur.js");
    expect([offenFuerMa({ status: "eingereicht" }), korrigierbar({ status: "eingereicht" })]).toEqual([true, true]); expect([offenFuerMa({ status: "eingereicht", imAusgang: true }), korrigierbar({ status: "eingereicht", imAusgang: true })]).toEqual([false, false]);
  });
  it("Bestätigungen nicht gelesen: warten; gelesen: eine Antwort", () => {
    const e = new Error("Erst bestätigen, dann Kraftstoff anfragen"); expect(A.belegSollWarten(e)).toBe(false); welt.tot.add("state:conf"); expect(A.belegSollWarten(e)).toBe(true);
  });
  it("was wartet und was eine Antwort ist", () => {
    const w = (m, x) => A.belegSollWarten(Object.assign(new Error(m), x));
    expect([w("x", { status: 503 }), w("Monatsabschluss nicht gelesen", { monatUngelesen: true }), w("Failed to fetch")]).toEqual([true, true, true]);
    expect([w("Keine Berechtigung", { status: 403 }), w("Monat 2026-12 ist abgeschlossen"), w("Transaktion nicht gefunden"), w("Tankbeleg bereits eingereicht")]).toEqual([false, false, false, false]);
    welt.tot.add("state:fuelreq").add("state:monatsabschluss"); expect([w("Transaktion nicht gefunden"), w("Monat 2026-12 ist abgeschlossen")]).toEqual([true, true]);
  });
});
function lagerBleibt() { const b = bilder; return { get: async (k) => b.get(k), set: async (k, v) => { b.set(k, v); }, del: async (k) => { b.delete(k); }, keys: async () => [...b.keys()] }; }
