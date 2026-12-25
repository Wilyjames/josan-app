// Das Wort nach dem Druck kommt vom Knopf : jeder hat eins, und « erledigt » steht nur, wo die Sache wirklich fertig ist.
import { describe, expect, it } from "vitest";
import { alleLoesungen } from "../register.js";
import { aufgabeFuer } from "../u-aufgabe.js";
import { OHNE_WORT, wortDanach } from "../danach.js";
import { ausfuehren, tuerenSetzen } from "../ausfuehren.js";
const wer = { drole: "chefin", name: "Test" }, d = { id: "x:1", name: "Ding", dran: "Verwaltung" };
describe("danach", () => {
  it("jeder Knopf hat sein Wort, kurz genug für die Zeile", () => {
    const l = alleLoesungen().map((q) => [q.id, wortDanach(q, d, { wer })]); expect(l.length).toBeGreaterThan(150);
    expect(l.filter(([, w]) => !w).map(([id]) => id)).toEqual([]); const ohne = l.filter(([, w]) => w === OHNE_WORT).map(([id]) => id); if (ohne.length) console.info("noch ohne eigenes Wort (danach.js):", ohne.join(", "));   // hält keinen Zug auf : sie sagen « Angestoßen » expect(l.filter(([, w]) => w.length > 44)).toEqual([]);
    expect(l.filter(([, w]) => /erledigt/i.test(w)).map(([id]) => id).filter((id) => !/-vorgang-(doch-)?erledigt$/.test(id))).toEqual(["ablauf-erledigen"]);   // „als erledigt gemeldet“: die Aufgabe ist fertig
  });
  it("die Aufgabe nennt, wer sie jetzt hat", () => {
    const w = (u, drole, id = "x:1") => { const q = { ...d, id }, p = { drole }; return wortDanach(aufgabeFuer(u, [q], p), q, { wer: p }); };
    expect(w("lohn", "chefin")).toBe("An die Lohnbuchhaltung übergeben"); expect(w("pruefen", "chefin", "anfrage:1")).toBe("An Kraftstoff übergeben"); expect(w("lohn", "lohn")).toBe("In deinen Aufgaben"); expect(w("lohn", "qm")).toBe("Hinweis an die Lohnbuchhaltung");
    const m = alleLoesungen().find((q) => q.id === "anders-aufgabe-dran"); expect(wortDanach(m, d, { wer })).toBe("An die Verwaltung übergeben"); expect(wortDanach(m, { ...d, dran: "Verwaltung und Fuhrpark" }, { wer })).toBe("An 2 Abteilungen übergeben");
  });
  it("der Druck gibt je Sache ihr Wort zurück ; die Tür darf genauer sein", async () => {
    const porte = alleLoesungen().find((q) => q.id === "zahlung-nachfassen").porte; tuerenSetzen({ [porte]: async () => ({ getan: ["rechnung:1", "rechnung:2"], nicht: [], text: "ok", worte: { "rechnung:2": "genauer" } }) });
    const r = await ausfuehren({ ursache: "zahlung", loesung: "zahlung-nachfassen", dinge: ["rechnung:1", "rechnung:2", "rechnung:3"], wer: { ...wer, drole: "master" } }); tuerenSetzen(null);
    expect(r.text).toBe("ok"); expect(r.worte).toEqual({ "rechnung:1": "An die Verwaltung übergeben", "rechnung:2": "genauer" });
  });
});
