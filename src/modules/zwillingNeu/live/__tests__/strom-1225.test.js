// ZWILLING-SMART-2 (25.12.2026) · Live : eine Zeile je Aktion, nichts doppelt, nichts verloren, die Rechte des Verlaufs. Erfundene Welt.
import fs from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { buendeln, dazu, metadaten, ORT, passt, sicht, wahlen, zeileVon } from "../strom.js";
import { DOMAENE_LABEL } from "../../../verlauf/bereiche.js"; import { ansichtenVon } from "../../../../lib/roles.js"; import { HAUS } from "../../../../components/loesen/ImZwilling.jsx";
const T = vi.hoisted(() => ({ zeilen: [], fragen: [] })); vi.mock("../../../../lib/verlaufTabelle.js", async (o) => ({ ...(await o()), tabelleLesen: async (a) => { T.fragen.push(a); return { eintraege: T.zeilen, abgeschnitten: false }; } }));
import { BEREICHE, EIGENE, enger, rechtVon, VERLAUF } from "../quelle.js"; import { klingel } from "../klingel.js"; import { setVerlaufAkteur } from "../../../../lib/verlauf.js"; import { BUERO_PROFILE } from "../../../zwillingRegler/stand.js";
const e = (id, uhr, x = {}) => ({ id, ts: `2026-12-25T${uhr}:00.000Z`, domaene: "plan", aktion: "uhrzeit_geaendert", akteur: "Ada Beispiel", rolle: "einsatzleiter", ref: null, details: null, ...x }), z = (...a) => zeileVon(e(...a));
describe("Live · der Strom", () => {
  it("eine Zeile sagt wann, wer, wo, was, vorher und nachher, und was sie auslöst ; ihre Metadaten fehlen nicht", () => {
    const x = z("a1", "10:00", { vorher: "07:00", nachher: "06:00", ref: { weekTag: "2026-12-21", bi: 2, tag: 4 }, details: { ort: "Musterstadt Gbf", wirkung: ["Nachricht an das Team"] }, grund: "Sperrpause" });
    expect(x).toMatchObject({ konto: "Ada Beispiel", modul: "planung", modulWort: "Einsatzplanung", vorher: "07:00", nachher: "06:00", folgen: ["Nachricht an das Team"], montag: "2026-12-21", bi: 2, ok: true, grund: "Sperrpause" }); expect(x.profil).not.toBe(""); expect(x.was).not.toMatch(/_/);
    const m = Object.fromEntries(metadaten(x)); expect(m).toMatchObject({ Bereich: "Einsatzplanung", Aktion: x.was, Woche: "21.12.2026", "Baustelle Nr.": "3", Tag: "Freitag", Ort: "Musterstadt Gbf", Zeitpunkt: "25.12.2026, 11:00:00", Kennung: "uhrzeit_geaendert · plan · a1" }); expect(m.Wirkung).toBe(undefined);
    // in Worten : kein Feldname, kein ISO, kein JSON ; die Nummern der App stehen nur in der Kennung, und keine fehlt
    const y = metadaten(z("ev-1", "17:31", { aktion: "schicht_bestaetigt", domaene: "bestaetigung", ref: "r-9", details: { fahrzeugId: "f-3", gesendetAm: "2026-12-25T17:31:24.662Z", geaendert_von: "Ben Beispiel", ganz: true, zeiten: { von: "06:00", bis: "14:00" }, felder: ["name", "ort"] } }));
    expect(y.slice(3, -1).filter(([k]) => k !== "Bezug")).toEqual([["Gesendet am", "25.12.2026, 18:31:24"], ["Geändert von", "Ben Beispiel"], ["Ganz", "ja"], ["Zeiten", "Von: 06:00 · Bis: 14:00"], ["Felder", "name, ort"]]); expect(y.at(-1)).toEqual(["Kennung", "schicht_bestaetigt · bestaetigung · ev-1 · fahrzeugId f-3"]); expect(y[3]).toEqual(["Bezug", "r-9"]);
    expect(z("a2", "10:00", { aktion: "zugriff_verweigert" }).ok).toBe(false); expect(z("a3", "10:00", { akteur: null, rolle: null }).konto).toBe("System"); expect([zeileVon(null), zeileVon({ id: "x", ts: "?" }), zeileVon({ ts: "2026-12-25T10:00:00Z" })]).toEqual([null, null, null]);
  });
  it("dieselbe Zeile kommt nur einmal, die jüngste steht oben, eine verspätete an ihrem Platz ; nichts Neues : dieselbe Liste", () => {
    const l = dazu([], [z("a", "10:00"), z("b", "10:05"), z("a", "10:00")]); expect(l.map((x) => x.id)).toEqual(["b", "a"]); expect(dazu(l, [z("a", "10:00")])).toBe(l); expect(dazu(l, [z("c", "10:02")]).map((x) => x.id)).toEqual(["b", "c", "a"]);
  });
  it("angehalten geht nichts verloren : was danach kam, wird gezählt ; der Filter zählt mit", () => {
    const l = dazu([], [z("a", "10:00"), z("b", "10:05", { rolle: "fuhrpark", akteur: "Ben Beispiel", domaene: "fuhrpark" }), z("c", "10:10")]), k = Date.parse("2026-12-25T10:03:00Z");
    expect(sicht(l, undefined, k)).toMatchObject({ zeilen: [{ id: "a" }], danach: 2 }); expect(sicht(l).danach).toBe(0); const f = { rolle: "fuhrpark", modul: "", konto: "" }; expect(sicht(l, f, k)).toEqual({ zeilen: [], danach: 1 }); expect(l.filter((x) => passt(x, { rolle: "", modul: "planung", konto: "Ada Beispiel" }))).toHaveLength(2);
    expect(wahlen(l)).toMatchObject({ modul: [["planung", "Einsatzplanung"], ["fuhrpark", "Fuhrpark"]], konto: [["Ada Beispiel", "Ada Beispiel"], ["Ben Beispiel", "Ben Beispiel"]] });
  });
  it("gleiche Aktionen in einem Zug sind eine Zeile, und keine fehlt", () => {
    const l = dazu([], [z("a", "10:00"), z("b", "10:00"), z("c", "10:00", { akteur: "Ben Beispiel" }), z("d", "10:01")]), b = buendeln(l); expect(b.map((x) => [x.id, x.weitere.length])).toEqual([["d", 0], ["c", 0], ["b", 1]]); expect(b.flatMap((x) => [x, ...x.weitere])).toHaveLength(4);
  });
  it("jeder Knopf führt zu einem Schirm und einem Haus, die es gibt", () => { const da = ansichtenVon("master"), h = Object.values(HAUS); for (const [m, [view, haus]] of Object.entries(ORT)) { expect(Object.hasOwn(DOMAENE_LABEL, m), m).toBe(true); expect(da, m).toContain(view); if (haus) expect(h, m).toContain(haus); } });
  it("jedes Büroprofil hat die Bereiche seiner eigenen Schirme, dieselben Paare wie der Server ; niemand mehr", () => {
    expect(["master", "chefin", "teamleiter"].map(rechtVon)).toEqual(["alles", "alles", "alles"]); expect(["", null].map(rechtVon)).toEqual([null, null]); expect(fs.readFileSync("src/legacy/App.jsx", "utf8")).toContain(`verwaltung:${JSON.stringify(EIGENE.verwaltung)}`);
    const sql = fs.readFileSync("supabase/migrations/20261029180400_r35_verlauf_je_domaene.sql", "utf8"), paare = [...sql.matchAll(/\('([a-z]+)', 'ansicht\.([a-z]+)'\)/g)].map((m) => `${m[1]}:${m[2]}`); expect(paare.length).toBeGreaterThan(50);
    expect(Object.entries(BEREICHE).flatMap(([b, v]) => v.map((x) => `${b}:${x}`)).sort()).toEqual([...new Set(paare)].sort());
    for (const p of BUERO_PROFILE) { const r = rechtVon(p); if (r !== "alles") for (const b of r) expect(BEREICHE[b].some((x) => ansichtenVon(p).includes(x)) || (EIGENE[p] || []).includes(b), `${p} ${b}`).toBe(true); expect(r === "alles" || r.length > 0, p).toBe(true); }
    expect(rechtVon("fuhrpark")).toContain("fuhrpark"); for (const p of ["fuhrpark", "material", "unterkunft", "fahrgemeinschaft", "einsatzleiter"]) if (!["lohn", "lohnmonat", "loehne", "lohnauto"].some((x) => ansichtenVon(p).includes(x))) expect(rechtVon(p), p).not.toContain("lohn");
  });
  it("was der Server zu viel schickt, bleibt draußen : fremde Bereiche, Gehalt, Krankheit ; das Eigene bleibt", async () => {
    T.zeilen = [e("p", "10:00"), e("s", "10:01", { domaene: "stammdaten", aktion: "mitarbeiter_entfernt", details: { stundenlohn: 21 } }), e("v", "10:02", { domaene: "verwaltung" }), e("g", "10:03", { domaene: "verwaltung", aktion: "buero_kondition", nachher: "3500" }), e("l", "10:04", { domaene: "lohn" })];
    const l = (await VERLAUF.lesen({ von: "x", profil: "verwaltung" })).eintraege, ids = l.map((x) => x.id); expect(ids).toEqual(expect.arrayContaining(["v", "g"])); expect(ids).not.toContain("s"); expect(ids.includes("l")).toBe(rechtVon("verwaltung").includes("lohn")); expect(l.find((x) => x.id === "g").nachher).not.toMatch(/3500/);
    const f = [e("f", "10:00", { domaene: "fuhrpark" }), e("a", "10:01", { domaene: "antraege", details: { typ: "krank" } }), e("ich", "10:02", { domaene: "lohn", akteur: "Ich Selbst" }), e("w", "10:03", { domaene: "lohn" }), e("k", "10:04", { domaene: "plan", nachher: "krank" })];
    expect(enger(f, ["fuhrpark", "antraege", "plan"], { ich: "Ich Selbst" }).map((x) => x.id)).toEqual(["f", "ich", "k"]); expect(enger(f, ["antraege"], { gesundheit: true }).map((x) => x.id)).toEqual(["a"]); expect(enger(f, []).length).toBe(0);
    setVerlaufAkteur({ name: "Ich Selbst", rolle: "Fuhrpark", drole: "fuhrpark" }); T.zeilen = [e("ich", "10:00", { domaene: "lohn", akteur: "Ich Selbst" }), e("w", "10:01", { domaene: "lohn" })]; expect((await VERLAUF.lesen({ von: "x", profil: "fuhrpark" })).eintraege.map((x) => x.id)).toEqual(["ich"]); setVerlaufAkteur(null);
    T.fragen = []; expect((await VERLAUF.lesen({ von: "x", profil: null })).eintraege).toEqual([]); expect(T.fragen).toEqual([]);
  });
});
describe("Live · die Klingel", () => {
  const welt = () => {
    let t = 0, n = 0; const uhr = new Map(), P = {}, rufe = [], ab = [], hoer = (k) => (f) => { P[k] = f; return () => ab.push(k); };
    const porten = { eigene: hoer("eigene"), thema: hoer("thema"), speicher: () => ({ subscribe: hoer("app") }), fenster: () => null, offen: () => P.offen !== false, jetzt: () => t, planen: (f, ms) => { uhr.set(++n, [t + ms, f]); return n; }, abbrechen: (x) => uhr.delete(x), zufall: () => 0 };
    const vor = (ms) => { const bis = t + ms; for (;;) { const x = [...uhr].filter(([, [w]]) => w <= bis).sort((a, b) => a[1][0] - b[1][0])[0]; if (!x) break; uhr.delete(x[0]); t = x[1][0]; x[1][1](); } t = bis; };
    return { P, vor, rufe, ab, uhr, aus: klingel(() => rufe.push(t), porten) };
  };
  it("nichts geschieht : eine Lesung je Minute, sonst keine ; das Signal ist nachweislich da : eine in fünf Minuten", () => {
    const w = welt(); w.vor(59000); expect(w.rufe).toEqual([]); w.vor(1000); expect(w.rufe).toEqual([60000]); w.vor(5000); w.P.thema(); w.vor(10); expect(w.rufe.length).toBe(2); w.vor(299000); expect(w.rufe.length).toBe(2); w.vor(1000); expect(w.rufe.length).toBe(3);
  });
  it("hundert Zeilen in zehn Sekunden : die erste sofort, höchstens eine Lesung je zwei Sekunden, und die letzte geht nicht verloren", () => {
    const w = welt(); for (let i = 0; i < 100; i++) { w.P.thema(); w.vor(100); } const letzte = 9900; w.vor(3000); expect(w.rufe[0]).toBe(0); expect(w.rufe.length).toBeLessThanOrEqual(7); expect(w.rufe.at(-1)).toBeGreaterThanOrEqual(letzte); w.rufe.slice(1).forEach((x, i) => expect(x - w.rufe[i]).toBeGreaterThanOrEqual(2000));
  });
  it("ohne Signal hilft die Klingel der App ; mit Signal weckt sie niemanden mehr ; bricht der Kanal ab, hilft sie wieder", () => {
    const w = welt(); w.P.app({ key: "state:plan" }); w.vor(699); expect(w.rufe).toEqual([]); w.vor(1); expect(w.rufe).toEqual([700]); w.vor(5000); w.P.thema(); w.vor(1); expect(w.rufe.length).toBe(2); w.vor(5000); w.P.app({}); w.vor(5000); expect(w.rufe.length).toBe(2); w.P.offen = false; w.P.app({}); w.vor(700); expect(w.rufe.length).toBe(3);
  });
  it("aufhören : jeder Hörer ist weg, keine Uhr läuft weiter", () => { const w = welt(); w.P.eigene(); w.aus(); expect(w.uhr.size).toBe(0); expect(w.ab.sort()).toEqual(["app", "eigene", "thema"]); w.P.thema(); w.vor(9e5); expect(w.rufe).toEqual([]); });
});
it("ein Tag als Bezug steht deutsch da ; eine Nummer bleibt, wie sie ist", () => {
  const z = (ref) => zeileVon({ id: "1", ts: "2026-12-25T18:48:25Z", domaene: "koordination", aktion: "tagesbericht_gespeichert", akteur: "Ada Beispiel", ref }).sache; expect([z("2026-12-25"), z("f-2026-12-25")]).toEqual(["25.12.2026", "f-2026-12-25"]);
});
