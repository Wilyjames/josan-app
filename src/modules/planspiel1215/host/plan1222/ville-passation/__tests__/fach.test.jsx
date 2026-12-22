// K5 : les preuves propres aux métiers (concept 14.7, tableau). Données inventées.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { fachLesen, fahrtNachweise, lnNachweise, tankNachweise, tauschNachweise } from "../fach.js";
import { Fach, Treppe } from "../Nachweis.jsx";

const heute = "2026-12-22";
describe("échange", () => {
  it("zugesagt n'est pas eingetragen ; la confirmation n'est jamais inventée", () => {
    const z = tauschNachweise([{ id: "a", typ: "tausch", status: "genehmigt", schichtRef: { datum: "2026-12-23" } }, { id: "b", typ: "tausch", status: "umgesetzt" }, { id: "c", typ: "tausch", status: "kollege" }, { id: "d", typ: "krank", status: "genehmigt" }, { id: "e", typ: "tausch", status: "genehmigt", geloescht: true }]);
    expect(z.map((x) => [x.id, x.stufe])).toEqual([["a", 1], ["b", 2], ["c", 0]]); expect(z[0].text).toMatch(/einzutragen/); expect(z[1].fehlt).toMatch(/nicht gelesen/); expect(tauschNachweise(null)).toBe(null);
  });
});
describe("covoiturage", () => {
  const fp = { zuordnungen: [{ fahrzeugId: "f1", mitarbeiterId: "m2", von: "2026-01-01" }] };
  it("proposé, confirmé, roulé ; un conducteur changé annule la confirmation", () => {
    const x = (id, status, ma, datum = "2026-12-23") => ({ id, status, datum, baustelle: "Probe", fahrzeugId: "f1", fahrer: { maId: ma } });
    const z = fahrtNachweise({ vorschlaege: { vorschlaege: [{ datum: "2026-12-23", baustelle: "Probe", fahrer: { maId: "m2" }, fahrzeugId: "f1" }] }, fahrten: [x("1", "Bestätigt", "m2"), x("2", "bestaetigt", "m1"), x("3", "durchgefuehrt", "m2", "2026-12-21"), x("4", "bestaetigt", "m2", "2026-12-30")], fuhrpark: fp, heute });
    expect(z.map((q) => [q.id, q.stufe, q.eng])).toEqual([["v0", 2, false], ["f1", 3, false], ["f2", 1, true], ["f3", 4, false]]); expect(fahrtNachweise({ heute })).toBe(null);
  });
});
describe("Leistungsnachweis", () => {
  it("arrivé peut rester à corriger ; les Schichten couvertes ne sont pas inventées", () => {
    const w = [{ tag: "KW", monday: new Date("2026-12-20T23:00:00Z"), blocks: [{ titles: Array(7).fill("Probe") }] }];
    const z = lnNachweise({ "KW|0|0": { st: "abgelehnt", motiv: "Unterschrift fehlt", fileId: "x" }, "KW|0|1": { st: "geprueft", fileId: "y" }, "KW|0|4": { st: "hochgeladen" }, "XX|0|0": { st: "hochgeladen" } }, w, { heute });
    expect(z.map((q) => [q.titel, q.stufe, q.eng])).toEqual([["Probe, 21.12.2026", 2, true], ["Probe, 22.12.2026", 3, false]]); expect(z[0].text).toMatch(/zu korrigieren: Unterschrift fehlt/); expect(z[1].fehlt).toMatch(/nicht gelesen/); expect(lnNachweise(null, w, { heute })).toBe(null);
  });
});
describe("carburant", () => {
  const F = { belege: [{ id: "1", status: "fehlt", createdAt: "2026-12-20T08:00:00Z" }, { id: "2", status: "geprueft", createdAt: "2026-12-20T08:00:00Z" }, { id: "3", status: "abgelehnt" }] };
  it("prêt n'est pas libéré, libéré n'est pas envoyé, envoyé n'est pas rapproché", () => {
    const s = (st) => tankNachweise(F, new Map(st ? [["2", [{ status: st }]]] : [])).find((x) => x.id === "2").stufe;
    expect([s(null), s("wartet_freigabe"), s("wartet"), s("fehler"), s("gesendet")]).toEqual([1, 1, 2, 2, 3]); expect(tankNachweise(F, new Map())).toHaveLength(2); expect(tankNachweise(F).find((x) => x.id === "2").text).toMatch(/Lexoffice: nicht gelesen/); expect(tankNachweise(null)).toBe(null);
  });
});
describe("lecture et écran", () => {
  it("sans droit rien n'est lu ; une panne se dit", async () => {
    const lesen = vi.fn(async () => { throw new Error("x"); }); expect(await fachLesen("kraftstoff", { ich: "qm", heute, lesen })).toEqual({ art: "tank", recht: false, zeilen: null }); expect(lesen).not.toHaveBeenCalled();
    expect(await fachLesen("einsatzleiter", { ich: "teamleiter", heute, lesen })).toEqual({ art: "tausch", recht: true, zeilen: null }); expect(await fachLesen("qm", { ich: "qm", heute })).toBe(null);
    const h = (fach) => renderToStaticMarkup(<Fach fach={fach} art="tausch" />); expect(h({ recht: true, zeilen: null })).toMatch(/nicht gelesen/); expect(h({ recht: false })).toMatch(/darf das hier nicht sehen/); expect(h({ recht: true, zeilen: [] })).toMatch(/gerade ist nichts da/);
  });
  it("une marche sans source se dit « nicht gelesen », jamais 0", () => { const h = renderToStaticMarkup(<Fach fach={{ recht: true, zeilen: [{ id: "a", titel: "t", text: "x", stufe: 3 }] }} art="ln" />); expect(h).toMatch(/Abgedeckt: nicht gelesen/); expect(h).not.toMatch(/Abgedeckt 0/); });
  it("au-delà de trois caisses par marche, un bouton montre les suivantes", () => { const h = renderToStaticMarkup(<Treppe stufen={["a", "b", "c", "d"]} zeilen={[1, 2, 3, 4, 5].map((i) => ({ id: `${i}`, titel: "t", text: "x", stufe: 2 }))} waehlen={() => {}} titel="T" />); expect(h.match(/data-vp-nachweis/g)).toHaveLength(3); expect(h).toMatch(/\+2/); });
});
