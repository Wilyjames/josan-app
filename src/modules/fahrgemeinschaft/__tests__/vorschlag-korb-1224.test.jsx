// JUMEAU-3 (24.12.2026) — fahrgemeinschaft:vorschlag_korb_1224 : retiré → corbeille → de retour. Vraies portes, magasin en mémoire, données inventées.
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _resetDemo } from "../../notifications/repository.js";
import { fahrgemeinschaftRepository, fgVorschlagRepository, FAHRG_PAPIERKORB_KEY, FAHRG_VORSCHLAG_KEY, FAHRGN_KEY } from "../repository.js";
import { vorschlagKorb, VORSCHLAG_KORB_KEY } from "../vorschlagKorb1224.js";
import { VorschlagKorbListe } from "../components/VorschlagKorb1224.jsx";
import { gesteVon, gesteDeckel, _bancGestenLeeren } from "../../../lib/vernetzung/gesten.js";
import { registrieren } from "../../../lib/vernetzung/wirkung/res.js";

const V = (n) => ({ id: "fgv:2026-12-28:banc:" + n, datum: "2026-12-28", baustelle: "Banc", status: "Vorschlag", fahrer: { maId: n, name: "P-" + n }, mitfahrer: [{ maId: "m" + n, name: "P-M" + n }], kmErsparnis: 12 });
const FAHRT = { id: "fahrt1", datum: "2026-12-20", baustelle: "Banc", deletedAt: "2026-12-21T08:00:00.000Z", geloescht: true };
const an = (ein) => schalterLeserSetzen(() => (ein ? { [VORSCHLAG_KORB_KEY]: "an" } : {}));
const ids = async () => (await fgVorschlagRepository.liste()).map((v) => v.id).sort();
beforeEach(async () => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); _resetDemo(); an(true);
  await sSet(FAHRG_VORSCHLAG_KEY, { vorschlaege: [V("a"), V("b")] }); await sSet(FAHRG_PAPIERKORB_KEY, [FAHRT]); });
afterAll(() => schalterLeserSetzen(null));

describe("ein entfernter Vorschlag", () => {
  it("liegt im Papierkorb, neben der Fahrt und ohne sie zu stören ; kommt gleich zurück", async () => {
    const am = await vorschlagKorb.entfernen(V("a").id, "P-BANC", "Probe");
    expect(await ids()).toEqual([V("b").id]); expect((await vorschlagKorb.liste())[0]).toMatchObject({ geloeschtVon: "P-BANC", geloeschtGrund: "Probe", deletedAt: am });
    expect((await fahrgemeinschaftRepository.papierkorb()).map((x) => x.id)).toEqual(["fahrt1"]);
    await expect(fahrgemeinschaftRepository.wiederherstellen(V("a").id, "P-BANC", "doch")).rejects.toThrow("nicht im Papierkorb");
    await vorschlagKorb.wiederherstellen({ id: V("a").id, grund: "doch", akteur: "P-BANC" });
    expect((await fgVorschlagRepository.liste()).find((v) => v.id === V("a").id)).toEqual(V("a")); expect(await sGet(FAHRG_PAPIERKORB_KEY, [])).toEqual([FAHRT]);
  });
  it("neu berechnet, entschieden, ohne Grund, ohne Recht, Schlüssel aus : die Tür sagt es und schreibt nichts", async () => {
    const id = V("a").id; await vorschlagKorb.entfernen(id, "P-BANC", "Probe"); const zu = (o = {}) => vorschlagKorb.wiederherstellen({ id, grund: "doch", ...o });
    await expect(zu({ grund: "" })).rejects.toThrow("Grund ist Pflicht"); await expect(zu({ rolle: "lohn" })).rejects.toThrow("Kein Schreibrecht");
    await sSet(FAHRGN_KEY, { fahrgemeinschaften: [{ id: "fg1", quelleVorschlagId: id, datum: "2026-12-28", baustelle: "Banc" }] }); await expect(zu()).rejects.toThrow("schon entschieden");
    await sSet(FAHRGN_KEY, { fahrgemeinschaften: [] }); await sSet(FAHRG_VORSCHLAG_KEY, { vorschlaege: [V("a")] }); await expect(zu()).rejects.toThrow("schon wieder da");
    an(false); await expect(zu()).rejects.toThrow("nicht eingeschaltet"); expect(await vorschlagKorb.liste()).toHaveLength(1);
  });
  it("der Zwilling : 4 mit Korb, 3 ohne ; Rückgängig bringt nur zurück, was dieser Schritt entfernt hat", async () => {
    _bancGestenLeeren(); registrieren(); const g = gesteVon("rs.fahrgemeinschaft.ablauf.vorschlag.entfernen"), e = g.entwurf({ id: V("b").id });
    an(false); expect(gesteDeckel(g, {})).toBe(3); expect(await g.ausfuehren(e, {})).toEqual({ id: V("b").id }); expect(await vorschlagKorb.liste()).toEqual([]);
    an(true); expect(gesteDeckel(g, {})).toBe(4); const e2 = g.entwurf({ id: V("a").id }), erg = await g.ausfuehren(e2, {}); expect(await ids()).toEqual([]);
    await expect(g.rueckgaengig(e2, {}, { id: e2.id })).rejects.toThrow("nicht im Papierkorb");
    await g.rueckgaengig(e2, {}, erg); expect(await ids()).toEqual([V("a").id]);
  });
  it("am Schirm : Tag, Baustelle, Fahrer, wer und warum ; ohne Recht kein Knopf ; leer nichts", async () => {
    await vorschlagKorb.entfernen(V("a").id, "P-BANC", "Probe"); const l = await vorschlagKorb.liste(), x = r(h(VorschlagKorbListe, { liste: l, darf: true }));
    expect(x).toContain("28.12.2026 · Banc · P-a"); expect(x).toMatch(/gelöscht am .* von P-BANC · Probe/); expect(x).toContain("Wiederherstellen");
    expect(r(h(VorschlagKorbListe, { liste: l }))).not.toContain("Wiederherstellen"); expect(r(h(VorschlagKorbListe, {}))).toBe("");
  });
});
