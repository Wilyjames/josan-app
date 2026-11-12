// T21 · le client de plan_woche_archivieren (src/lib/planWocheArchiv.js) :
// AUS = aucun appel ; EIN = un appel, arguments exacts ; erreur serveur remontée.
import { describe, it, expect } from "vitest";
import { wocheArchivieren, WOCHE_ARCHIV_SCHALTER, wocheArchivSchalterAn } from "../../lib/planWocheArchiv.js";

describe("T21 · client wocheArchivieren", () => {
  it("AUS (défaut) : aucun appel, schalter_aus", async () => {
    const rufe = []; const rpc = async (...a) => { rufe.push(a); return { data: { ok: true } }; };
    expect(WOCHE_ARCHIV_SCHALTER).toBe("planung:woche_archivieren");
    expect(wocheArchivSchalterAn()).toBe(false);
    expect(await wocheArchivieren("W2", { rpc })).toEqual({ ok: false, grund: "schalter_aus" });
    expect(rufe).toEqual([]);
  });
  it("EIN : un appel, arguments exacts", async () => {
    const rufe = []; const rpc = async (...a) => { rufe.push(a); return { data: { ok: true, tag: "W2" } }; };
    expect(await wocheArchivieren(" W2 ", { an: true, rpc, grund: "alt" })).toEqual({ ok: true, tag: "W2" });
    expect(rufe).toEqual([["plan_woche_archivieren", { p_tag: "W2", p_grund: "alt" }]]);
    expect(await wocheArchivieren("", { an: true, rpc })).toEqual({ ok: false, grund: "ohne_tag" });
    expect(rufe.length).toBe(1);
  });
  it("EIN : le refus du serveur remonte", async () => {
    const rpc = async () => ({ error: { code: "42501", message: "nein" } });
    await expect(wocheArchivieren("W2", { an: true, rpc })).rejects.toMatchObject({ code: "42501" });
  });
});
