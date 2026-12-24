// 23.12.2026 : die Zahl kam erst nach Meldung und Nachlesung (14 s). Was hier gemessen ist, steht gleich darin ; ganz ist es nur, wenn der Server nichts anderes sagen kann. Erfundene Fälle.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GESCHUETZT } from "../../../zwillingZustand/zustand.js";
import { SCHUTZ, mitEigenen } from "../teilweise.js";
import { katalogLernen, katalogSagt, _katalogVergessen, MERK } from "../katalogMerk.js";
import { quellenBeobachten, quellenErwarten, quellenFertig, _quellenVergessen, LAENGSTENS_MS } from "../quellenStand.js";
import { berechnetNeu, vergessen } from "../faelle.js";

const mein = (id, m = {}) => ({ id, herkunft: "beleg_fehlt", regel: "beleg_fehlt", titel: id, daten: {}, frist: null, schwere: "rot", inhaber: ["einsatzleiter"], katalog_id: "k", ...m });
const srv = (id, m = {}) => ({ ...mein(id, m), id: `kompass:${id}`, quelle: "kompass", erste_am: "2026-12-20", ...m.nach });
const stand = (fakten = []) => ({ ich: ["einsatzleiter"], gelesenAm: "x", fakten }), M = (fakten, gemessen = ["beleg_fehlt"]) => ({ gemessen, fakten });
beforeEach(() => { _katalogVergessen(); _quellenVergessen(); vergessen(); try { localStorage.removeItem(MERK); } catch { /* node */ } });

describe("was dieses Gerät eben gemessen hat", () => {
  it("steht in der Liste, bevor der Server es zurückgibt ; ein bekannter Fakt behält sein Alter und bekommt den neuen Text", () => {
    const r = mitEigenen("einsatzleiter", stand([srv("a", { titel: "alt" })]), M([mein("a", { titel: "neu" }), mein("b")])); expect(r.gewiss).toBe(true);
    expect(r.stand.fakten.map((f) => [f.id, f.titel, f.erste_am, f.quelle])).toEqual([["kompass:a", "neu", "2026-12-20", "kompass"], ["kompass:b", "b", undefined, "kompass"]]);
  });
  it("ein Fakt derselben Regel, den es nicht gefunden hat : er bleibt stehen, die Zahl wartet auf den Server", () => { const r = mitEigenen("einsatzleiter", stand([srv("x")]), M([mein("a")])); expect(r.gewiss).toBe(false); expect(r.stand.fakten.length).toBe(2); });
  it("die Ersatzzahl eines früheren Augenblicks (« gesamt ») hält die Zahl nicht auf : sie zählt nicht mit", () => { const l = { herkunft: "ln_fehlt", regel: "ln_fehlt" }; expect(mitEigenen("einsatzleiter", stand([srv("ln_fehlt:gesamt", l)]), M([mein("ln_fehlt:s1", l)], ["ln_fehlt"])).gewiss).toBe(true); });
  it("andere Regeln und andere Quellen stören nicht", () => { const r = mitEigenen("einsatzleiter", stand([srv("x", { herkunft: "ln_fehlt", regel: "ln_fehlt" }), { ...srv("n"), id: "netz:1", quelle: "netz" }]), M([mein("a")])); expect(r.gewiss).toBe(true); expect(r.stand.fakten.length).toBe(3); });
  it("ein Fakt, den ein anderer trägt : ungewiss, bis der Server es einmal gezeigt hat ; danach gewiss, in beide Richtungen", () => {
    const f = mein("a", { inhaber: ["kraftstoff"] }), kat = (r) => katalogSagt(["einsatzleiter"], r); let r = mitEigenen("einsatzleiter", stand(), M([f]), { katalog: kat }); expect([r.gewiss, r.stand.fakten.length]).toEqual([false, 0]);
    katalogLernen(stand([srv("a")]), M([f])); r = mitEigenen("einsatzleiter", stand(), M([f]), { katalog: kat }); expect([r.gewiss, r.stand.fakten.length]).toEqual([true, 1]);
    katalogLernen(stand(), M([f])); r = mitEigenen("einsatzleiter", stand(), M([f]), { katalog: kat }); expect([r.gewiss, r.stand.fakten.length]).toEqual([true, 0]);
  });
  it("geschützte Fakten eines anderen kommen nie dazu ; die Liste ist die des Zustands", () => { const r = mitEigenen("einsatzleiter", stand(), M([mein("p", { regel: "lohn_pruefung", inhaber: ["lohn"] })], ["lohn_pruefung"]), { katalog: () => true }); expect([r.gewiss, r.stand.fakten.length]).toEqual([true, 0]); expect([...SCHUTZ]).toEqual([...GESCHUETZT]); });
  it("ein fremdes Profil, nichts gemessen, Server nicht gelesen : nichts wird gemischt", () => { expect([mitEigenen("lohn", stand(), M([mein("a")])), mitEigenen("einsatzleiter", stand(), null), mitEigenen("einsatzleiter", null, M([mein("a")]))]).toEqual([null, null, null]); });
});

describe("alle Quellen da ?", () => {
  const q = (name, status, am = 0) => ({ queryKey: [name], state: { status, fetchStatus: status === "pending" ? "fetching" : "idle", dataUpdatedAt: am, errorUpdatedAt: 0 } });
  const bau = (liste) => { let t = 1000, f = null; const melden = vi.fn(), st = quellenBeobachten("chefin", { getAll: () => liste }, melden, { jetzt: () => t, offen: () => false, uhr: (g) => { f = g; return 1; }, halt: () => { f = null; } }); return { melden, st, weiter(ms) { t += ms; const g = f; f = null; if (g) g(); } }; };
  it("schon vor dem ersten Bild wird gewartet ; eine offene Lesung hält die Zahl, der Chat nicht", () => {
    quellenErwarten("chefin"); expect(quellenFertig("chefin")).toBe(false); const l = [q("material", "pending"), q("chat-abt-buero", "pending")], b = bau(l); b.weiter(400); expect(b.melden).not.toHaveBeenCalled();
    l[0] = q("material", "success", 1400); b.weiter(100); expect(quellenFertig("chefin")).toBe(false); b.weiter(400); expect(b.melden).toHaveBeenCalledTimes(1); expect(quellenFertig("chefin")).toBe(true);
    quellenErwarten("chefin"); expect(quellenFertig("chefin")).toBe(true); quellenErwarten("qm"); expect(quellenFertig("qm")).toBe(false);
  });
  it("eine Lesung, die nie kommt, hält sie nicht für immer ; wer geht, lässt nichts zurück", () => { const b = bau([q("material", "pending")]); b.weiter(LAENGSTENS_MS); expect(quellenFertig("chefin")).toBe(true); _quellenVergessen(); const c = bau([q("material", "pending")]); c.st(); expect(quellenFertig("chefin")).toBe(true); });
});

it("die gehaltene Rechnung kommt spät (langsames Netz) : sie gilt noch, solange nichts gerechnet ist", async () => {
  vi.useFakeTimers(); let gib; const B = berechnetNeu({ wer: "k|p", laden: () => new Promise(() => {}), lauf: () => ({}), ruhe: (f) => { f(); return () => {}; }, sicht: { da: () => true, hoeren: () => () => {} }, jetzt: () => 5000000, ablage: { holen: () => new Promise((ok) => { gib = ok; }), ablegen: () => {} } });
  await vi.advanceTimersByTimeAsync(4000); expect(B.stand().FAELLE).toBe(null); gib({ FAELLE: { faelle: [] }, DRAN: { vorgaenge: [] }, gelesen: 4900000 }); await vi.advanceTimersByTimeAsync(0); expect(B.stand().gelesen).toBe(4900000); expect(B.stand().rechnet).toBe(true); B.halt(); vi.useRealTimers();
});
