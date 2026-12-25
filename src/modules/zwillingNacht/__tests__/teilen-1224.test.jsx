// T3, lot 4a · LE PARTAGE côté navigateur : la lecture rend la forme du souvenir, la phrase est refaite des comptes, l'écriture ne part que si le résultat diffère.
import { describe, it, expect, afterEach } from "vitest";
import { geteiltLesen, geteiltSchreiben, gleichGeteilt, heuteVon } from "../teilen.js";
import { probeSatz } from "../probe.js";
import { gemerktFuer } from "../sofort.js";
import { kurz } from "../merken.js";
import { nachtProbeSetzen, nachtTeilenSetzen, nachtTeilenAn, NACHT_TEILEN_SCHALTER } from "../schalter.js";

afterEach(() => { nachtProbeSetzen(null); nachtTeilenSetzen(null); });
const JETZT = Date.parse("2026-12-24T17:00:00Z"), MORGEN = "2026-12-25", an = () => true;
const merk = (mehr = {}) => ({ v: 1, heute: "2026-12-24", tag: MORGEN, zahl: { bereit: 4, hand: 1, teil: 0, ohne: 0, ruhig: 8 }, geprueft: { person: 8, fahrzeug: 3, haus: 2 }, plaene: [{ art: "person", id: kurz("p1"), zustand: "bereit", plan: "zz81" }], ...mehr });

describe("lot 4a · le partage", () => {
  it("clé : éteinte ; ne compte jamais sans la clé du jour ; éteinte : aucun appel", async () => {
    expect(NACHT_TEILEN_SCHALTER).toBe("zwilling:nacht_teilen_1224"); expect(nachtTeilenAn()).toBe(false);
    nachtTeilenSetzen(true); expect(nachtTeilenAn()).toBe(false); nachtProbeSetzen(true); expect(nachtTeilenAn()).toBe(true);
    nachtTeilenSetzen(false); const rufe = [], rpc = async (...a) => { rufe.push(a); return { an: true }; };
    expect(await geteiltLesen(MORGEN, { rpc })).toBe(null); expect(await geteiltSchreiben(merk(), { rpc })).toBe(false); expect(rufe).toEqual([]);
  });
  it("la lecture : la forme du souvenir, la phrase refaite des comptes (le texte du calcul), l'heure du serveur", async () => {
    const rpc = async (n, a) => { expect([n, a]).toEqual(["zwilling_nacht_probe_lesen", { p_tag: MORGEN }]); return { an: true, tag: MORGEN, merk: merk(), gerechnet_am: "2026-12-24T16:40:00Z" }; };
    const m = await geteiltLesen(MORGEN, { rpc, jetzt: JETZT, an });
    expect(m.satz).toBe(probeSatz({ zahl: merk().zahl, von: 13, tag: MORGEN, heute: "2026-12-24" })); expect(m.satz).toMatch(/^Für morgen liegen 4 Ersatzpläne bereit\./);
    expect(m.um).toBe(Date.parse("2026-12-24T16:40:00Z")); expect(m.geteilt).toBe(true); expect(heuteVon(JETZT)).toBe("2026-12-24");
    expect(gemerktFuer(m, { art: "person", id: "p1", tag: MORGEN, bis: MORGEN })).toMatchObject({ zustand: "bereit", plan: "zz81" });   // la carte « hält seit der Nacht » sur un appareil qui n'a pas calculé
  });
  it("rien de gardé, serveur éteint, autre jour, refus, porte absente : null, jamais une erreur", async () => {
    for (const r of [{ an: true, tag: MORGEN, merk: null }, { an: false }, { an: true, merk: merk({ tag: "2026-12-26" }) }, null]) expect(await geteiltLesen(MORGEN, { rpc: async () => r, an })).toBe(null);
    expect(await geteiltLesen(MORGEN, { rpc: async () => { throw Object.assign(new Error("x"), { code: "42501" }); }, an })).toBe(null);
    expect(await geteiltSchreiben(merk(), { rpc: async () => { throw new Error("PGRST202"); }, an })).toBe(false);
  });
  it("l'écriture : seulement si le résultat dit autre chose ; sans nom, sans phrase", async () => {
    const rufe = [], rpc = async (n, a) => { rufe.push([n, a]); return { an: true, gespeichert: true }; };
    expect(gleichGeteilt(merk(), merk({ um: 5, satz: "x" }))).toBe(true); expect(gleichGeteilt(merk(), merk({ zahl: { ...merk().zahl, bereit: 5 } }))).toBe(false); expect(gleichGeteilt(null, merk())).toBe(false);
    expect(await geteiltSchreiben(merk({ satz: "Für morgen …", um: 1 }), { rpc, schon: merk(), an })).toBe(false); expect(rufe).toEqual([]);
    expect(await geteiltSchreiben(merk({ satz: "Für morgen …", um: 1 }), { rpc, schon: null, an })).toBe(true);
    expect(rufe).toEqual([["zwilling_nacht_probe_schreiben", { p_tag: MORGEN, p_merk: { tag: MORGEN, zahl: merk().zahl, geprueft: merk().geprueft, plaene: merk().plaene } }]]);
  });
});

describe("lot 4a · la ligne avec le résultat d'un autre bureau", () => {
  it("avant le calcul : la phrase gardée, son heure, « wird neu gerechnet » ; sans calcul possible : la phrase et son heure seulement", async () => {
    const { renderToStaticMarkup } = await import("react-dom/server"), { ErsatzplaeneBild } = await import("../ErsatzplaeneZeile.jsx"), { createElement: h } = await import("react");
    const m = { ...merk(), satz: "Für morgen liegen 4 Ersatzpläne bereit.", um: JETZT - 600000 };
    const a = renderToStaticMarkup(h(ErsatzplaeneBild, { sicht: null, merk: m, jetzt: JETZT }));
    expect(a).toContain("Für morgen liegen 4 Ersatzpläne bereit."); expect(a).toContain("Wird gerade neu gerechnet."); expect(a).not.toContain("ansehen<");
    const b = renderToStaticMarkup(h(ErsatzplaeneBild, { sicht: null, merk: m, jetzt: JETZT, laeuft: false }));
    expect(b).toContain("Gerechnet heute um"); expect(b).not.toContain("Wird gerade neu gerechnet.");
  });
});
