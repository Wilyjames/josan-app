// FONCTIONS-2, 25.12.2026 — Wily hört und spricht in der Stadt (zwilling:stadt_stimme_1225) : die App-Seite des Vertrags.
import { describe, it, expect, vi } from "vitest";
import { stadtStimmeAnschliessen } from "../../modules/planspielFassung/stadtStimme/anschluss.js";
import { botschaft, grundWort, wahlAus, MARKE } from "../../modules/planspielFassung/stadtStimme/vertrag.js";

const ORT = "https://app.test", ruhig = () => new Promise((ok) => setTimeout(ok, 0));
function buehne({ an = true, da = true, darf = true, ohr, werk = {}, fragen } = {}) {
  const post = [], hoerer = new Set(), merk = new Map(), seite = { postMessage: (x) => post.push(x) };
  const fenster = { location: { origin: ORT }, sessionStorage: { setItem: (k, v) => merk.set(k, v), removeItem: (k) => merk.delete(k) }, addEventListener: (_, f) => hoerer.add(f), removeEventListener: (_, f) => hoerer.delete(f) };
  const d = { stop: vi.fn(), verwerfen: vi.fn() }, o = {}, m = { vorlesen: vi.fn((t, x) => { o.mund = x; return true; }), vorlesenStoppen: vi.fn(), vorlesenVorbereiten: vi.fn(), fuersOhr: (t) => t };
  const ab = stadtStimmeAnschliessen({ rahmen: () => seite, profil: "chefin", fenster, an: () => an, da: () => da, darf: () => darf, fragen, haus: () => ({ weeks: [1], stammdaten: 2, drole: "chefin" }),
    ohr: ohr || (async () => ({ hoeren: (x) => { o.ohr = x; return d; }, namenDerWelt: (w, r) => ({ w, r }), ...werk })), mund: async () => m });
  const sag = (data, { source = seite, origin = ORT } = {}) => hoerer.forEach((f) => f({ data, source, origin }));
  return { post, merk, hoerer, d, o, m, ab, sag, letzt: () => post.at(-1) };
}
describe("Wily in der Stadt : hören", () => {
  it("Schalter aus : keine Marke, niemand hört zu", () => { const b = buehne({ an: false }); expect(b.merk.size).toBe(0); expect(b.hoerer.size).toBe(0); });
  it("die Marke sagt der Seite, was das Gerät kann ; beim Gehen ist sie weg", () => { const b = buehne(); expect(b.merk.get(MARKE)).toBe("1"); b.ab(); expect(b.merk.size).toBe(0); expect(b.hoerer.size).toBe(0); expect(buehne({ da: false }).merk.get(MARKE)).toBe("mund"); });
  it("Teil, Text, Ende gehen an die Seite ; die Namen kommen aus dem Wochenplan", async () => {
    const b = buehne(); b.sag({ art: "stadt-ohr", nr: 7, tun: "hoeren" }); expect(b.letzt()).toMatchObject({ von: "josan-app", nr: 7, stand: "laedt" }); await ruhig();
    expect(b.o.ohr.darf).toBe(true); expect(b.o.ohr.namen()).toEqual({ w: { data: { weeks: [1], stammdaten: 2 } }, r: "chefin" });
    b.o.ohr.onZustand("hoert"); expect(b.letzt().stand).toBe("hoert"); b.o.ohr.onText("wer fehlt", false); expect(b.letzt()).toMatchObject({ stand: "teil", text: "wer fehlt" });
    b.o.ohr.onText("Wer fehlt morgen?", true); expect(b.letzt()).toEqual({ von: "josan-app", art: "stadt-ohr-stand", nr: 7, stand: "text", text: "Wer fehlt morgen?" });
    b.o.ohr.onEnde("ende"); expect(b.letzt()).toMatchObject({ stand: "ende", grund: "" }); const n = b.post.length; b.o.ohr.onText("zu spät", true); expect(b.post.length).toBe(n);
  });
  it("der zweite Tipp beendet, « still » verwirft, die nächste Aufnahme verdrängt die alte", async () => {
    const b = buehne(); b.sag({ art: "stadt-ohr", nr: 1, tun: "hoeren" }); await ruhig(); b.sag({ art: "stadt-ohr", nr: 1, tun: "fertig" }); expect(b.d.stop).toHaveBeenCalledTimes(1);
    b.sag({ art: "stadt-ohr", nr: 9, tun: "still" }); expect(b.d.verwerfen).not.toHaveBeenCalled(); b.sag({ art: "stadt-ohr", nr: 2, tun: "hoeren" }); expect(b.d.verwerfen).toHaveBeenCalledTimes(1);
  });
  it("lädt der Motor nicht, sagt die App es", async () => { const b = buehne({ ohr: async () => { throw new Error("x"); } }); b.sag({ art: "stadt-ohr", nr: 1, tun: "hoeren" }); await ruhig(); await ruhig(); expect(b.letzt()).toMatchObject({ stand: "ende", grund: "geraet" }); });
  it("eine fremde Seite, eine fremde Adresse, ein Profil ohne Recht : kein Mikrofon", async () => {
    const b = buehne(); b.sag({ art: "stadt-ohr", nr: 1, tun: "hoeren" }, { source: {} }); b.sag({ art: "stadt-ohr", nr: 1, tun: "hoeren" }, { origin: "https://x" }); await ruhig(); expect(b.o.ohr).toBeUndefined(); expect(b.post).toEqual([]);
    const c = buehne({ darf: false }); c.sag({ art: "stadt-ohr", nr: 1, tun: "hoeren" }); await ruhig(); expect(c.o.ohr).toBeUndefined(); expect(c.letzt().stand).toBe("ende");
  });
});
describe("Wily in der Stadt : dasselbe Ohr wie bei Wily (26.12.)", () => {
  const los = (offen, extra = {}) => { const f = { zu: vi.fn(() => f.ok(null)), ok: null }, entscheiden = vi.fn(), speicher = {}; const b = buehne({ werk: { speicher, frageOffen: () => offen, entscheiden }, fragen: vi.fn((ok) => { f.ok = ok; return f.zu; }), ...extra }); b.sag({ art: "stadt-ohr", nr: 1, tun: "hoeren" }); return { b, f, entscheiden, speicher }; };
  it("schon entschieden : keine Frage, und der Motor bekommt den Speicher der Erlaubnis (daran erkennt er, ob der Server zuhören darf)", async () => { const { b, f, speicher } = los(false); await ruhig(); expect(f.ok).toBe(null); expect(b.o.ohr.speicher).toBe(speicher); });
  it("noch nie entschieden : erst die Frage, dann das Mikrofon ; ja und « nur auf diesem Gerät » werden gemerkt", async () => { for (const ja of [true, false]) { const { b, f, entscheiden } = los(true); await ruhig(); expect(b.o.ohr).toBeUndefined(); f.ok(ja); await ruhig(); expect(entscheiden).toHaveBeenCalledWith(ja); expect(b.o.ohr).toBeTruthy(); } });
  it("« Nicht jetzt » : nichts gemerkt, kein Mikrofon, die Stadt erfährt das Ende ohne Fehler", async () => { const { b, f, entscheiden } = los(true); await ruhig(); f.ok(null); await ruhig(); expect(entscheiden).not.toHaveBeenCalled(); expect(b.o.ohr).toBeUndefined(); expect(b.post.at(-2)).toMatchObject({ stand: "text", text: "" }); expect(b.letzt()).toMatchObject({ stand: "ende", grund: "" }); });
  it("wer das Fenster schließt, noch einmal tippt oder geht, schließt auch die Frage", async () => { for (const tun of ["still", "fertig", "ab"]) { const { b, f, entscheiden } = los(true); await ruhig(); if (tun === "ab") b.ab(); else b.sag({ art: "stadt-ohr", nr: 1, tun }); await ruhig(); expect(f.zu).toHaveBeenCalledTimes(1); expect(entscheiden).not.toHaveBeenCalled(); expect(b.o.ohr).toBeUndefined(); } });
});
describe("Wily in der Stadt : sprechen", () => {
  it("liest vor, sagt das Ende, und schweigt, sobald jemand spricht", async () => {
    const b = buehne(); b.sag({ art: "stadt-mund", nr: 3, tun: "lesen", text: "Zwei Fälle sind offen." }); await ruhig(); expect(b.m.vorlesen.mock.calls[0][0]).toBe("Zwei Fälle sind offen."); expect(b.letzt()).toMatchObject({ art: "stadt-mund-stand", nr: 3, stand: "spricht" });
    b.o.mund.onEnde(); expect(b.letzt()).toMatchObject({ nr: 3, stand: "ende" });
    b.sag({ art: "stadt-mund", nr: 4, tun: "lesen", text: "Noch einmal." }); await ruhig(); b.sag({ art: "stadt-ohr", nr: 5, tun: "hoeren" }); await ruhig(); expect(b.m.vorlesenStoppen).toHaveBeenCalled(); expect(b.post.some((x) => x.nr === 4 && x.stand === "ende")).toBe(true);
  });
  it("wer die Stadt verlässt, hört nichts mehr", async () => { const b = buehne(); b.sag({ art: "stadt-mund", nr: 1, tun: "lesen", text: "Hallo." }); await ruhig(); b.m.vorlesenStoppen.mockClear(); b.ab(); await ruhig(); expect(b.m.vorlesenStoppen).toHaveBeenCalled(); });
});
describe("der Vertrag", () => {
  it("nimmt nur, was dazugehört", () => { for (const x of [null, {}, { art: "stadt-ohr", tun: "hoeren" }, { art: "stadt-ohr", nr: 1, tun: "x" }, { art: "stadt-mund", nr: 1, tun: "lesen", text: " " }]) expect(botschaft(x)).toBe(null); });
  it("nennt den Grund in einem Wort", () => { expect(["ende", "fehler:no-speech", "fehler:not-allowed", "fehler:audio-capture", "fehler:geraet"].map(grundWort)).toEqual(["", "stumm", "gesperrt", "kein_mikrofon", "geraet"]); });
  it("macht aus zwei Lesarten zwei ganze Sätze", () => { expect(wahlAus("Wo ist Meier?", { von: "Meier", namen: ["Meier", "Mayer"] })).toEqual(["Wo ist Meier?", "Wo ist Mayer?"]); expect(wahlAus("a", { meinst: ["b", "c"] })).toEqual(["b", "c"]); expect(wahlAus("a", null)).toBe(null); });
});
describe("der gehörte Satz, wie die Stadt ihn zeigt", () => {
  it("schreibt die Wörter des Hauses groß und die Frage mit Fragezeichen", async () => { const { gehoertLesbar } = await import("../../modules/assistent/namenDavor.js"); expect(gehoertLesbar("Welche schichten sind diese woche unbesetzt")).toBe("Welche Schichten sind diese Woche unbesetzt?"); });
});
describe("was die Stadt nicht weiß, fragt das Fenster « Wily » über ihr", () => {
  const seite = {}, los = async (o) => { const { josanAnschliessen } = await import("../../modules/planspielFassung/josan/anschluss.js"); const h = [], post = []; seite.postMessage = (x) => post.push(x);
    const ab = josanAnschliessen({ rahmen: () => seite, einsAn: () => false, fenster: { location: { origin: ORT }, addEventListener: (_, f) => h.push(f), removeEventListener: () => {} }, ...o }); h[0]({ origin: ORT, source: seite, data: { art: "josan-frage", nr: 1, text: "Wer hat Urlaub?", gesprochen: true } }); ab(); return post; };
  it("Schlüssel an, Fenster da : es fragt dort, mit der Stimme ; niemand verlässt die Stadt", async () => { const oeffnen = vi.fn(), ueberStadt = vi.fn(() => true); expect(await los({ stimmeAn: () => true, ueberStadt, oeffnen })).toMatchObject([{ art: "josan-antwort", ok: true }]); expect(ueberStadt).toHaveBeenCalledWith("Wer hat Urlaub?", true); expect(oeffnen).not.toHaveBeenCalled(); });
  it("kein Fenster, oder Schlüssel aus : der Weg von vorher", async () => { for (const o of [{ stimmeAn: () => true, ueberStadt: () => false }, { stimmeAn: () => false, ueberStadt: vi.fn(() => true) }]) { const oeffnen = vi.fn(() => true); await los({ ...o, oeffnen }); expect(oeffnen).toHaveBeenCalledTimes(1); } });
  it("die Frage wartet nur, solange ein Fenster da ist", async () => { const m = await import("../../modules/wilyPlattform1224/stadtFrage.js"); expect(m.stadtFrageStellen("Wer?")).toBe(false); const weg = m.stadtFensterMelden(); expect(m.stadtFrageStellen(" Wer? ", true)).toBe(true); expect(m.stadtFrage()).toMatchObject({ text: "Wer?", gesprochen: true }); weg(); expect(m.stadtFrage()).toBe(null); });
});
describe("der Atem nach der Frage", () => {
  it("« sein » am Ende fällt weg, wo es kein Satz ist", async () => { const { ordreRichten } = await import("../../modules/assistent/stimmeGeraet.js"); expect(ordreRichten("Welche Fahrzeuge sind heute unterwegs sein")).toBe("Welche Fahrzeuge sind heute unterwegs"); for (const t of ["Wer kann morgen dabei sein", "Wer ist das und wer soll dort sein", "Wo ist sein Auto", "Was ist sein"]) expect(ordreRichten(t)).toBe(t); });
});
