// V9 : die Knöpfe lernen aus den Drücken (gelernt.js, gelernt-speicher.js ; Schlüssel zwilling:dossier_1225).
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { anwenden, druckVon, folgeNach, HOECHSTENS } from "../gelernt.js";
import { druckMerken, druckPlan, druckVergessen, druckZurueck, merkzettel, speicherSetzen, speicherWarten } from "../gelernt-speicher.js";
import { alleLoesungen, knoepfeFuer, loesungenFuer, loesungenSetzen } from "../register.js";
import { dossierSetzen } from "../beweis-lauf.js";
import { empfangNeu } from "../../../../modules/planspielFassung/loesen/empfang.js";

const wer = { drole: "chefin", id: "k1", name: "", schreibRechte: null, jetzt: new Date("2026-12-24T22:12:00Z") };
const l = (id, x = {}) => ({ id, ursache: "zusage", recht: null, knopf: () => `Knopf ${id}`, kurz: id, wirkung: () => "Wirkung.", porte: `p-${id}`, einzeln: true, ...x });
const dinge = [{ id: "schicht:0-1" }], echt = alleLoesungen();
/** Ein Server wie der echte : eine Liste, ein Stand, ein Zusammenstoß auf Wunsch. */
function server({ stoss = 0, ohne = false } = {}) {
  const s = { wert: [], stand: 0, rufe: [], stoss, ohne };
  s.rpc = async (name, a) => { s.rufe.push(name); if (s.ohne) throw Object.assign(new Error("Unbekannte Liste"), { code: "22023" }); if (name.endsWith("lesen")) return { wert: s.wert, stand: s.stand }; if (s.stoss) { s.stoss -= 1; s.stand += 1; throw Object.assign(new Error("Stand veraltet"), { code: "PT409" }); } if (a.p_stand !== s.stand) throw Object.assign(new Error("x"), { code: "PT409" }); s.wert = a.p_wert; s.stand += 1; return { stand: s.stand }; };
  return s;
}
const MEM = new Map();
beforeEach(() => { MEM.clear(); globalThis.localStorage = { getItem: (k) => (MEM.has(k) ? MEM.get(k) : null), setItem: (k, v) => MEM.set(k, String(v)) }; dossierSetzen(true); loesungenSetzen([l("a", { haupt: true }), l("b"), l("c")]); });
afterEach(() => { dossierSetzen(null); loesungenSetzen(echt); speicherSetzen(); delete globalThis.localStorage; });
const druck = (loesung, n = 1, w = wer) => { let a = null; for (let i = 0; i < n; i += 1) a = druckMerken(druckPlan({ ursache: "zusage", loesung, dinge, wer: w }), w); return a; };
const eigen = (l) => l.filter((k) => !k.id.startsWith("aufgabe-")), reihe = (w = wer) => eigen(knoepfeFuer("zusage", dinge, w, { gelernt: merkzettel(w) }).knoepfe);

describe("die Regel", () => {
  it("ab dem dritten Mal steht die eigene Wahl vorn, mit Grund ; kein Knopf fehlt", () => {
    speicherSetzen({ kontoAn: () => false }); druck("b", 2); expect(reihe().map((k) => k.id)).toEqual(["a", "b", "c"]);
    druck("b"); const k = reihe(); expect(k.map((x) => [x.id, x.haupt])).toEqual([["b", true], ["a", false], ["c", false]]); expect(k[0].gelernt).toBe("Du nimmst hier meist „b“."); expect(k[1].gelernt).toBeUndefined();
  });
  it("nur « meist » : gleich oft oder verteilt ändert nichts, und der Vorschlag kommt zurück, wenn er wieder genommen wird", () => {
    speicherSetzen({ kontoAn: () => false }); druck("b", 3); druck("a", 3); expect(reihe()[0].id).toBe("a"); druck("b"); expect(reihe()[0].id).toBe("b"); druck("c"); expect(reihe()[0].id).toBe("a");
  });
  it("eine andere Person, ein anderes Profil und eine andere Ursache merken nichts davon", () => {
    speicherSetzen({ kontoAn: () => false }); druck("b", 3); expect(reihe({ ...wer, id: "k2" })[0].id).toBe("a"); expect(reihe({ ...wer, drole: "master" })[0].id).toBe("a"); expect(folgeNach(loesungenFuer("zusage", dinge, wer), merkzettel(wer), "ln", wer)[0].loesung.id).toBe("a");
  });
  it("ein Vorschlag, der gar nicht zu sehen war, gilt nicht als abgelehnt ; ohne Wahl wird nichts gemerkt", () => {
    speicherSetzen({ kontoAn: () => false }); for (let i = 0; i < 3; i += 1) druckMerken(druckPlan({ ursache: "zusage", loesung: "b", dinge, wer, geht: (x) => x.id !== "a" }), wer); expect(reihe()[0].id).toBe("a");
    loesungenSetzen([l("a", { haupt: true })]); expect(druckVon(loesungenFuer("zusage", dinge, wer), "a", "zusage", wer)).toBeNull();
  });
  it("der Zettel bleibt endlich, und eine Null fällt weg", () => {
    let m = []; for (let i = 0; i < HOECHSTENS + 5; i += 1) m = anwenden(m, { id: `x~${i}`, um: 1 }, "t"); expect(m).toHaveLength(HOECHSTENS); expect(m[0].id).toBe(`x~${HOECHSTENS + 4}`); expect(anwenden([{ id: "x", n: 1 }], { id: "x", um: -1 }, "t")).toEqual([]);
  });
});
describe("der Speicher", () => {
  it("« Rückgängig » nimmt die Wahl zurück, « Vergessen » alle", async () => {
    const s = server(); speicherSetzen({ rpc: s.rpc, kontoAn: () => true }); const a = druck("b", 3); expect(reihe()[0].id).toBe("b"); druckZurueck(a, wer); expect(reihe()[0].id).toBe("a"); druck("b"); expect(reihe()[0].id).toBe("b");
    druckVergessen({ ursache: "zusage", dinge, wer }); expect(reihe()[0].id).toBe("a"); expect(reihe()[0].gelernt).toBeUndefined(); await speicherWarten(); expect(s.wert).toEqual([]);
  });
  it("die Sitzung trägt kein Konto (so ist es in der App) : es kommt aus dem Speicher der App ; ganz ohne Konto wird nichts gemerkt", () => {
    speicherSetzen({ kontoAn: () => false }); const ohne = { ...wer, id: null }; expect(druck("b", 3, ohne)).toBeNull(); const hatte = globalThis.window; globalThis.window = { storage: { kontoId: () => "k9" } };
    try { druck("b", 3, ohne); expect(reihe(ohne)[0].id).toBe("b"); expect([...MEM.keys()]).toEqual(["josan:zwilling:loesungen@konto:k9"]); } finally { if (hatte === undefined) delete globalThis.window; else globalThis.window = hatte; }
  });
  it("zwei Geräte zählen zusammen, auch bei einem Zusammenstoß ; gemerkt ist keine Sache", async () => {
    const s = server({ stoss: 2 }); speicherSetzen({ rpc: s.rpc, kontoAn: () => true }); druck("b", 2); await speicherWarten(); expect(s.wert[0]).toMatchObject({ id: "chefin~zusage~a~b", n: 2 }); expect(JSON.stringify([...MEM.values(), s.wert])).not.toContain("schicht:");
    MEM.clear(); speicherSetzen({ rpc: s.rpc, kontoAn: () => true }); druck("b"); await speicherWarten(); expect(s.wert[0].n).toBe(3); expect(reihe()[0].id).toBe("b");
  });
  it("ohne die Migration bleibt es auf dem Gerät und geht später einmal mit", async () => {
    const s = server({ ohne: true }); speicherSetzen({ rpc: s.rpc, kontoAn: () => true }); druck("b", 3); await speicherWarten(); expect(reihe()[0].id).toBe("b"); s.ohne = false; druck("b"); await speicherWarten(); expect(s.wert[0].n).toBe(4); druck("b"); await speicherWarten(); expect(s.wert[0].n).toBe(5);
  });
  it("Schlüssel aus : nichts gelesen, nichts gemerkt", async () => {
    dossierSetzen(false); const s = server(); speicherSetzen({ rpc: s.rpc, kontoAn: () => true }); expect(druck("b", 3)).toBeNull(); expect(merkzettel(wer)).toBeNull(); await speicherWarten(); expect(s.rufe).toEqual([]); expect(MEM.size).toBe(0);
  });
});
describe("die Stadt", () => {
  const fahren = async (lernt) => { const m = [], auf = empfangNeu({ wer: () => wer, darf: () => true, wissen: async () => false, machbar: async () => null, erinnert: async () => ({}), tun: async () => ({ ok: true, getan: ["schicht:0-1"], nicht: [], text: "Getan.", namen: [], zurueck: null }) }); const s = (d) => auf({ v: 1, nr: "1", ursache: "zusage", dinge, ...(lernt ? { lernt } : {}), ...d }, (x) => m.push(x)); await s({ art: "loesung-lesen" }); for (let i = 0; i < 3; i += 1) await s({ art: "loesung-tun", loesung: "b" }); m.length = 0; await s({ art: "loesung-lesen" }); return { m, s }; };
  it("eine Seite, die den Grund zeigen kann, bekommt die gelernte Reihe und « Vergessen »", async () => {
    speicherSetzen({ kontoAn: () => false }); const { m, s } = await fahren(true); expect(m[0].knoepfe[0]).toMatchObject({ id: "b", gelernt: "Du nimmst hier meist „b“." }); expect(m[0].zeilen["schicht:0-1"][0].id).toBe("b"); m.length = 0; await s({ art: "loesung-vergessen", loesung: "b" }); expect(m[0].knoepfe[0].id).toBe("a");
  });
  it("die Wahl zählt auch, wenn es die Lösung nach dem Druck nicht mehr gibt (die Sache ist gelöst) ; ein Druck, der nichts tat, zählt nicht", async () => {
    speicherSetzen({ kontoAn: () => false }); let gut = false; const auf = empfangNeu({ wer: () => wer, darf: () => true, wissen: async () => false, machbar: async () => null, erinnert: async () => ({}), tun: async () => { if (gut) loesungenSetzen([l("a", { haupt: true })]); return { ok: gut, getan: gut ? ["schicht:0-1"] : [], nicht: [], text: "x", namen: [], zurueck: null }; } }), s = (d) => auf({ v: 1, nr: "1", ursache: "zusage", dinge, lernt: true, ...d }, () => {});
    await s({ art: "loesung-lesen" }); await s({ art: "loesung-tun", loesung: "b" }); expect(merkzettel(wer)).toEqual([]); gut = true; await s({ art: "loesung-tun", loesung: "b" }); expect(merkzettel(wer)).toMatchObject([{ id: "chefin~zusage~a~b", n: 1 }]);
  });
  it("die Seite von gestern bleibt wie gestern", async () => { speicherSetzen({ kontoAn: () => false }); const { m } = await fahren(false); expect(eigen(m[0].knoepfe).map((k) => k.id)).toEqual(["a", "b", "c"]); expect(merkzettel(wer)).toEqual([]); });
});
describe("das eine Gedächtnis", () => {
  it("nennt die gelernte Reihe in Worten und vergisst sie dort ; Schlüssel aus : nicht gefragt", async () => {
    speicherSetzen({ kontoAn: () => false }); druck("b", 4); const { gelerntesLesen, gelerntesWeg } = await import("../gelernt-speicher.js"), { gedaechtnisEins } = await import("../../../gedaechtnisEins1224/eins.js"), { gedaechtnisLeserNeu } = await import("../../../gedaechtnisEins1224/lesen.js");
    const L = gedaechtnisLeserNeu({ wer: () => "k1", lehren: async () => [], stadt: async () => undefined, wily: async () => [], plan: async () => [], darfKorrigieren: async () => false, knoepfe: () => gelerntesLesen(wer), knoepfeWeg: (id) => gelerntesWeg(id, wer) }, { an: () => true });
    const g = await L.holen({ profil: "chefin" }), e = g.eintraege[0]; expect(g.zahl).toBe(1); expect(e.text).toBe("„b“ steht vor „a“, weil du es 4-mal genommen hast."); expect(await L.korrigieren(e, { profil: "chefin" })).toMatchObject({ ok: true }); expect((await L.holen({ profil: "chefin" })).zahl).toBe(0); expect(reihe()[0].id).toBe("a");
    dossierSetzen(false); expect(await gelerntesLesen(wer)).toBeUndefined(); expect(gedaechtnisEins({ knoepfe: undefined }).gelesen).toEqual([]);
  });
  it("wo der Knopf eine Person nennt, sagt der Grund die Wahl und nie den Namen", async () => {
    loesungenSetzen([l("e1", { haupt: true, lernwort: "die beste Lösung" }), l("e2", { lernwort: "die zweite Lösung", kurz: "Alba Testmann" })]); speicherSetzen({ kontoAn: () => false }); druck("e2", 3); expect(reihe()[0]).toMatchObject({ id: "e2", kurz: "Alba Testmann", gelernt: "Du nimmst hier meist die zweite Lösung." });
    const { gelerntesLesen } = await import("../gelernt-speicher.js"), { gedaechtnisEins } = await import("../../../gedaechtnisEins1224/eins.js"); expect(gedaechtnisEins({ knoepfe: await gelerntesLesen(wer) }).eintraege[0].text).toBe("Die zweite Lösung steht vor der besten Lösung, weil du sie 3-mal genommen hast.");
  });
  it("jede echte Lösung hat dafür ein Wort", async () => { loesungenSetzen(echt); speicherSetzen({ kontoAn: () => false }); const { gelerntesLesen } = await import("../gelernt-speicher.js"), ohne = []; for (const x of echt) { MEM.set("josan:zwilling:loesungen@konto:k1", JSON.stringify({ merk: [{ id: `chefin~${x.ursache}~${x.id}~${x.id === echt[0].id ? echt[1].id : echt[0].id}`, n: 3 }], offen: [] })); if ((await gelerntesLesen(wer)).length !== 1) ohne.push(x.id); } expect(ohne).toEqual([]); });
});
