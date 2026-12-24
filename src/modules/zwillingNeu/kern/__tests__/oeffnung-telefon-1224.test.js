// Z1 · 24.12.2026 : das Telefon des Mitarbeiters öffnet in einer Anfrage (lib/oeffnungMa1224.js, Schlüssel ma:oeffnung_buendel_1224).
import { describe, it, expect, afterEach, vi } from "vitest";
import { oeffnungsFenster } from "../oeffnungsFenster.js";
import { MA_RUFE, maOeffnen, maRufe } from "../../../../lib/oeffnungMa1224.js";
import { BUENDEL, MA_BUENDEL_SCHALTER, oeffnungVorab, vorabNehmen } from "../../../../lib/oeffnungVorab.js";
import { frischEreignis } from "../../../../lib/frische.js";

const B = "http://bank/rest/v1/", H = { authorization: "Bearer a" }, jz = (d, status = 200) => new Response(JSON.stringify(d), { status }), W1 = "21.12-27.12.26", W2 = "28.12-03.01.27", KW = "plan:week:";
let rufe = [], teilWeg = null, f = null;
/** Der Server für ein Konto ohne Recht auf den Plan : keine Zeile, der eigene Teil je Schlüssel. */
const EIGEN = { "state:conf": { value: "conf-mein", version: 3 }, [KW + W1]: { value: "w1-mein", version: 5 }, [KW + W2]: { value: "w2-mein", version: 6 } };
const lesung = (n, b, url) => n === "app_state_eigen_viele_lesen" ? Object.fromEntries(b.p_keys.filter((k) => EIGEN[k]).map((k) => [k, EIGEN[k]])) : n === "kv_zeilen_neu_lesen" ? b.p_keys.map((k) => ({ key: k, value: null, da: false, quelle: "blob", grund: "verweigert", stand: null }))
  : n === "kv_tabellen_lesen" ? b.p_keys.map((k) => ({ key: k, value: "T" + k, version: 1, da: true, quelle: "eigen", abweichung: null })) : n === "plan_wochen_lesen" ? Object.fromEntries(b.p_tags.map((t) => [t, { woche: null, gelesen: null, version: null, grund: "kein_recht" }])) : n === "netz_signal_regler_waechter_tage" ? { tage: 3 }
  : url && url.includes("plan%3Aindex") ? [{ key: "plan:index", value: JSON.stringify([W1, W2]), version: 1, updated_at: 1 }] : [];
const fern = async (u, o = {}) => { const url = String(u), n = (/rpc\/(\w+)/.exec(url) || [])[1], b = o.body ? JSON.parse(o.body) : {}; rufe.push(n || url.slice(B.length).split("?")[0]);
  if (n !== BUENDEL) return jz(lesung(n, b, url));
  return jz(b.p_rufe.map((r) => r.f === teilWeg ? { ok: false, code: "42883" } : { ok: true, d: r.f === "wochen_teil" ? { tags: [W1, W2], plan: lesung("plan_wochen_lesen", { p_tags: [W1, W2] }), kv: [], eigen: lesung("app_state_eigen_viele_lesen", { p_keys: [KW + W1, KW + W2] }) }
    : r.f === "app_state" ? lesung(null, {}, "plan%3Aindex") : lesung(r.f, { p_keys: r.k }) })); };
const klient = () => { rufe = []; teilWeg = null; const sb = { rest: { fetch: fern } }; sb.rpc = (n, b = {}) => sb.rest.fetch(`${B}rpc/${n}`, { method: "POST", body: JSON.stringify(b), headers: H }); return sb; };
const rpc = (sb, n, b) => sb.rpc(n, b).then((x) => x.json()), app = (sb, ks) => sb.rest.fetch(`${B}app_state?select=key%2Cvalue%2Cversion%2Cupdated_at&key=${encodeURIComponent(`in.(${ks})`)}`, { headers: H }).then((x) => x.json());
/** Die Wellen der App, wie in der montierten App gemessen. */
const oeffnen = async (sb) => ({ zeilen: await rpc(sb, "kv_zeilen_neu_lesen", { p_keys: ["state:conf2", "state:ln"], p_staende: [null, null] }), index: await app(sb, ["app:demoglobal", "plan:index"]), conf: await app(sb, ["state:conf", "state:anwesen"]), confTeil: await rpc(sb, "app_state_eigen_viele_lesen", { p_keys: ["state:conf", "state:anwesen"] }),
  wochenTeil: await rpc(sb, "app_state_eigen_viele_lesen", { p_keys: [KW + W1, KW + W2] }), wochen: await app(sb, [KW + W1, KW + W2]), plan: await rpc(sb, "plan_wochen_lesen", { p_tags: [W1, W2] }), tab: await rpc(sb, "kv_tabellen_lesen", { p_keys: ["state:ln", "state:personalakte"] }), tage: await rpc(sb, "netz_signal_regler_waechter_tage", {}) });
afterEach(() => { if (f) f.zu(); f = null; vorabNehmen(0); vi.restoreAllMocks(); });

describe("das Telefon des Mitarbeiters, eine Anfrage", () => {
  it("dieselben Antworten wie einzeln, und nichts geht ein zweites Mal hinaus", async () => {
    const soll = await oeffnen(klient()); expect(rufe.length).toBe(9); const sb = klient(); expect(maOeffnen(sb)).toBe(true); f = oeffnungsFenster(sb); expect(maOeffnen(sb)).toBe(false);
    expect(await oeffnen(sb)).toEqual(soll); expect(rufe).toEqual([BUENDEL]); expect(soll.wochenTeil[KW + W1].value).toBe("w1-mein"); expect(soll.conf).toEqual([]);
  });
  it("fehlt der Teil der Wochen (alter Server), liest die App sie wie bisher ; nach einem Ereignis auch alles andere", async () => {
    const soll = await oeffnen(klient()), sb = klient(); teilWeg = "wochen_teil"; maOeffnen(sb); f = oeffnungsFenster(sb); expect(await oeffnen(sb)).toEqual(soll); expect(rufe).toEqual([BUENDEL, "app_state_eigen_viele_lesen", "app_state", "plan_wochen_lesen"]);
    frischEreignis({ key: "state:conf" }); rufe = []; expect(await oeffnen(sb)).toEqual(soll); expect(rufe.length).toBe(9);
  });
  it("das Tor : nur mit dem Schlüssel, nur ein Mitarbeiter-Konto bekommt diese Liste ; ein anderes Konto dazwischen, nichts geht hinaus", async () => {
    const los = vi.fn(() => true), mit = (profil, an, mehr = {}) => oeffnungVorab(profil, { karte: async () => {}, client: async () => klient(), an: () => false, maAn: () => an, maCode: async () => ({ maOeffnen: los }), ...mehr });
    expect(MA_BUENDEL_SCHALTER).toBe("ma:oeffnung_buendel_1224"); expect(await mit({ role: "mitarbeiter" }, false)).toBe(false); expect(await mit({ role: "disposition" }, true)).toBe(false); expect(await mit(null, true)).toBe(false); expect(los).not.toHaveBeenCalled();
    expect(await mit({ role: "mitarbeiter" }, true)).toBe(true); expect(los).toHaveBeenCalledTimes(1);
    let weiter; const erst = mit({ role: "mitarbeiter" }, true, { maCode: () => new Promise((r) => { weiter = () => r({ maOeffnen: los }); }) }); await new Promise((r) => setTimeout(r, 5)); await mit({ role: "disposition" }, true); weiter(); expect(await erst).toBe(false); expect(los).toHaveBeenCalledTimes(1);
  });
  it("die Liste : jeder Schlüssel einmal je Tür, höchstens sechzig ; keine Liste des Büros", () => {
    for (const r of MA_RUFE) if (r.k) { expect(new Set(r.k).size).toBe(r.k.length); expect(r.k.length).toBeLessThan(61); expect(r.ohne).toBeUndefined(); }
    expect(maRufe(Date.parse("2026-12-24T12:00:00Z")).at(-1)).toEqual({ f: "wochen_teil", von: "2026-04-27", bis: "2028-02-18" });
    const k = (f0) => MA_RUFE.find((r) => r.f === f0).k; expect(k("app_state_eigen_viele_lesen").filter((x) => !k("app_state").includes(x))).toEqual([]);   // der Teil nur, wo auch die Zeile gefragt wird
  });
});
