// ZWILLING-SMART-4 · 26.12.2026 — die Türen des Sakra in der App : wann sie gelten, was geschieht, wenn der Server sie nicht kennt (alles erfunden).
import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { queryClient } from "../../data/queryClient.js";
import TeamSakra from "../../modules/maTeamB2/TeamSakra.jsx";
import { heldOhneEinsatz, heldPlanFehlt, sakraHeuteAuf } from "../../modules/maTeamB1/heldImmer.js";
import { NUR_MITLESEN, nurFuerAlle, rufMerker, sakraGelesen, sakraSchreiben, sakraTuerGilt, tuerZu, zuGemerkt, zuMerken } from "../../modules/ln/sakraTuer1226.js";

const ICH = { name: "Enno Sandmark", id: "m1", istSakra: true }, FREI = { da: true, demo: false };
describe("wann die Tür gilt", () => {
  it("nur für den Sakra in der App, mit Schalter, außerhalb der Vorführung", () => {
    expect(sakraTuerGilt(ICH, FREI)).toBe(true);
    expect(sakraTuerGilt(ICH, { ...FREI, da: false })).toBe(false);
    expect(sakraTuerGilt(ICH, { ...FREI, demo: true })).toBe(false);
    expect(sakraTuerGilt({ ...ICH, drole: "teamleiter" }, FREI)).toBe(false);
    expect(sakraTuerGilt({ name: "Nele Farnholt", id: "m9" }, FREI)).toBe(false);
    expect(sakraTuerGilt({ ...ICH, id: null }, FREI)).toBe(false);
    expect(sakraTuerGilt(ICH)).toBe(false);   // Schalter fehlt : wie gestern
  });
  it("eine Nachricht an eine Person geht nie als Nachricht an alle hinaus", () => {
    expect(nurFuerAlle({})).toBe(true); expect(nurFuerAlle({ an: [], dateien: [{ id: "x" }] })).toBe(true);
    expect(nurFuerAlle({ an: { id: "m2" } })).toBe(false); expect(nurFuerAlle({ an: [{ id: "m2" }] })).toBe(false); expect(nurFuerAlle({ schichtRef: { bi: 0 } })).toBe(false);
  });
  it("fehlende Funktion und verweigertes Recht schließen, eine Panne nicht", () => {
    for (const e of [{ code: "PGRST202" }, { code: "42883" }, { code: "42501" }, { status: 404 }]) expect(tuerZu(e)).toBe(true);
    for (const e of [null, new Error("Failed to fetch"), { code: "22023" }, { status: 503 }]) expect(tuerZu(e)).toBe(false);
  });
});
it("ein Nein des Servers bleibt gemerkt, je Person, bis er wieder Ja sagt", () => { expect(zuGemerkt("m1")).toBe(false); expect(zuMerken("m1", true)).toBe(true); expect([zuGemerkt("m1"), zuGemerkt("m2"), zuGemerkt(null)]).toEqual([true, false, false]); zuMerken("m2", false); expect(zuGemerkt("m1")).toBe(true); expect(zuMerken("m1", false)).toBe(false); expect(zuGemerkt("m1")).toBe(false); });
describe("senden und gelesen", () => {
  it("schickt Text, Kennung und nur die Kennung der Datei ; die Nachricht steht sofort da ; ein Eintrag im Verlauf", async () => {
    const qk = ["probe", "kanal"], msg = { id: "k-1", text: "Bin da", vonName: "Enno Sandmark", dateien: [{ id: "d1" }] }, ruft = vi.fn(async () => ({ msg, doppelt: false })), journal = vi.fn(async () => {});
    queryClient.setQueryData(qk, { messages: [{ id: "alt" }] });
    await sakraSchreiben({ text: " Bin da ", dateien: [{ id: "d1", name: "a.jpg" }], ruf: "ruf-00000001" }, { ruft, qk, journal });
    expect(ruft).toHaveBeenCalledWith("sakra_kanal_schreiben", { p_ruf: "ruf-00000001", p_text: "Bin da", p_dateien: [{ id: "d1" }] });
    expect(queryClient.getQueryData(qk).messages.map((m) => m.id)).toEqual(["alt", "k-1"]);
    expect(journal).toHaveBeenCalledTimes(1);
    ruft.mockResolvedValue({ msg, doppelt: true }); await sakraSchreiben({ text: "Bin da", ruf: "ruf-00000001" }, { ruft, qk, journal });
    expect(queryClient.getQueryData(qk).messages).toHaveLength(2); expect(journal).toHaveBeenCalledTimes(1);
  });
  it("ein stummer Verlauf macht aus einer gesendeten Nachricht keine gescheiterte ; ein Nein des Servers bleibt ein Nein", async () => {
    const msg = { id: "k-2", text: "x" };
    await expect(sakraSchreiben({ text: "x" }, { ruft: async () => ({ msg }), journal: async () => { throw new Error("zu"); } })).resolves.toEqual({ msg });
    await expect(sakraSchreiben({ text: "x" }, { ruft: async () => { throw Object.assign(new Error("nein"), { code: "42501" }); } })).rejects.toMatchObject({ code: "42501" });
    expect(await sakraGelesen({ ruft: async () => ({ gelesen: 3 }) })).toBe(3); expect(await sakraGelesen({ ruft: async () => ({}) })).toBe(0);
  });
  it("dieselbe Kennung, solange dieselbe Nachricht wartet ; danach eine neue", () => {
    let n = 0; const r = rufMerker(() => "ruf-" + (n += 1)), f = {};
    expect([r.fuer("Hallo"), r.fuer("Hallo "), r.fuer("Hallo!"), r.fuer("Hallo!", f), r.fuer("Hallo!", f)]).toEqual(["ruf-1", "ruf-1", "ruf-2", "ruf-3", "ruf-3"]);
    r.fertig(); expect(r.fuer("Hallo!", f)).toBe("ruf-4");
  });
});
it("« Du bist Sakra auf … » nur, wer es heute ist", () => {
  expect(sakraHeuteAuf({ titel: "Musterstadt Gbf", ort: "150 SA" })).toBe("Musterstadt Gbf");
  for (const h of [null, heldOhneEinsatz(null), { ...heldOhneEinsatz(null), ...heldPlanFehlt("") }, { titel: "Musterstadt Gbf", ort: "100 SIPO" }]) expect(sakraHeuteAuf(h)).toBe(null);
});
describe("der Bildschirm", () => {
  const A = { name: "Sakra-Kanal", untertitel: "", hinweis: "", nachrichten: [{ id: "a", text: "Guten Morgen", wer: "Büro", erste: true, zeit: "08:00" }] }, wily = () => {};
  it("ohne Tür : kein Feld, das scheitert, sondern ein Satz ; lesen und Wily bleiben", () => {
    const h = renderToStaticMarkup(<TeamSakra ansicht={A} nurMitlesen={NUR_MITLESEN} onWily={wily} onDatei={() => {}} />);
    expect(h).toContain(NUR_MITLESEN); expect(h).not.toContain("<form"); expect(h).toContain("Guten Morgen"); expect(h).toContain("Wily damit beauftragen");
  });
  it("mit Tür : das Feld wie gestern", () => { const h = renderToStaticMarkup(<TeamSakra ansicht={A} onDatei={() => {}} />); expect(h).toContain("<form"); expect(h).not.toContain("Nur lesen"); });
});
