// JUMEAU-3 (24.12.2026) — la carte « Leistungsnachweise: wie schnell kommen sie zurück? » : clé éteinte, rien n'est lu ; allumée, les nombres des deux moteurs.
import { describe, it, expect, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { lnKarteBild, lnKarteLesen, LN_KARTE_SCHALTER } from "../modell.js";
import LnRuecklaufKarte, { LnRuecklaufBild } from "../LnRuecklaufKarte.jsx";

const AN = new Set([LN_KARTE_SCHALTER, "concept:v2_ln_ruecklauf_1219", "concept:v2_lernen_ln_1220"]);
const an = (k) => AN.has(k);
// trois pièces la semaine du 07.12. (remises après 1, 3 et 5 jours), une la semaine du 14.12. sans remise
const ROH = { zeilen: [
  { tag: "2026-12-07", eingereicht_am: "2026-12-08T09:00:00Z", version: 1, status: "eingereicht" },
  { tag: "2026-12-08", eingereicht_am: "2026-12-11T09:00:00Z", version: 1, status: "eingereicht" },
  { tag: "2026-12-09", eingereicht_am: "2026-12-14T09:00:00Z", version: 1, status: "eingereicht" },
  { tag: "2026-12-15", eingereicht_am: null, version: 1, status: "offen" },
] };
afterEach(() => { schalterLeserSetzen(null); });

describe("modèle", () => {
  it("les nombres : médiane 3 jours, 3 sur 3 dans les 7 jours, 1 sans remise ; par semaine, la plus récente d'abord", () => {
    const b = lnKarteBild(ROH, { heute: "2026-12-24", karte: an });
    expect(b.gelesen).toBe(true); expect(b.stuecke).toBe(4); expect(b.median).toBe(3); expect(b.medianText).toBe("3 Tage"); expect(b.offen).toBe(1);
    const h7 = b.horizonte.find((h) => h.tage === 7); expect([h7.drin, h7.bewertbar]).toEqual([3, 4]);
    expect(b.wochen.map((w) => w.kw)).toEqual(["KW 51/2026", "KW 50/2026"]);
    expect(b.wochen[1].satz).toBe("3 Nachweise, 3 eingegangen, Median 3 Tage"); expect(b.wochen[0].satz).toBe("1 Nachweis, 0 eingegangen, 1 ohne Eingang");
  });
  it("refus ou réponse illisible : « nicht gelesen », jamais un zéro", () => {
    expect(lnKarteBild({ fehler: true, text: "Der LN-Rücklauf ist am Server aus." })).toEqual({ gelesen: false, text: "Der LN-Rücklauf ist am Server aus." });
    expect(lnKarteBild(null)).toEqual({ gelesen: false, text: "nicht gelesen" });
  });
  it("clé éteinte : aucun appel", async () => {
    const rpc = vi.fn(); expect(await lnKarteLesen(rpc, { heute: "2026-12-24", an: () => false })).toBeNull(); expect(rpc).not.toHaveBeenCalled();
  });
});

describe("carte", () => {
  it("clé éteinte : rien, et rien n'est lu", () => {
    const rpc = vi.fn(); expect(renderToStaticMarkup(<LnRuecklaufKarte rpc={rpc} />)).toBe(""); expect(rpc).not.toHaveBeenCalled();
  });
  it("clé allumée, premier rendu : rien tant que la lecture n'est pas revenue (pas de faux zéro)", () => {
    schalterLeserSetzen(an); expect(renderToStaticMarkup(<LnRuecklaufKarte rpc={async () => ROH} />)).toBe("");
  });
  it("lecture revenue : trois nombres, les semaines repliées ; ni nom, ni montant", async () => {
    const rpc = vi.fn(async () => ROH), b = await lnKarteLesen(rpc, { heute: "2026-12-24", an });
    expect(rpc).toHaveBeenCalledTimes(1); expect(rpc.mock.calls[0][0]).toBe("v2_ln_ruecklauf_lesen");
    const html = renderToStaticMarkup(<LnRuecklaufBild b={b} />);
    for (const t of ["Wie schnell kommen sie zurück?", "3 Tage", "3 von 4", "Je Leistungswoche (2)", "KW 50/2026"]) expect(html).toContain(t);
    expect(html).toContain("<details"); expect(html).not.toMatch(/<details[^>]*open/); expect(html).not.toMatch(/€|<select/);
  });
  it("lu, mais aucune pièce : une phrase, pas « 0 von 0 »", async () => {
    const html = renderToStaticMarkup(<LnRuecklaufBild b={await lnKarteLesen(async () => ({ zeilen: [] }), { heute: "2026-12-24", an })} />);
    expect(html).toContain("noch kein Leistungsnachweis"); expect(html).not.toContain("lnr-zahlen");
  });
  it("serveur qui refuse : « nicht gelesen », pas de nombre", async () => {
    const b = await lnKarteLesen(async () => { const e = new Error("aus"); e.code = "55000"; throw e; }, { heute: "2026-12-24", an });
    const html = renderToStaticMarkup(<LnRuecklaufBild b={b} />);
    expect(html).toContain("Der LN-Rücklauf ist am Server aus."); expect(html).not.toContain("lnr-zahlen");
  });
});
