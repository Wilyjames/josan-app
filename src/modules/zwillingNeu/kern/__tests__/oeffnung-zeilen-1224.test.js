// Z1 · 24.12.2026 : die Zeilen (kv_zeilen_lesen, kv_zeilen_neu_lesen) gehen durch das Fenster der Öffnung, und das Bündel bringt sie mit.
import { describe, it, expect, afterEach } from "vitest";
import { buendelHolen, oeffnungsFenster, schluesselFensterAuf } from "../oeffnungsFenster.js";
import { BUENDEL, BUENDEL_RUFE, vorabNehmen } from "../../../../lib/oeffnungVorab.js";
import { FENSTER_MS } from "../../../planspielFassung/direkt/leseFenster.js";
import { frischEreignis } from "../../../../lib/frische.js";
import { rufArt } from "../../../../lib/versetzt1223.js";

const B = "http://bank/rest/v1/", H = { authorization: "Bearer a" }, jz = (d, status = 200) => new Response(JSON.stringify(d), { status });
let uhr = 0, auf = null, rufe = [], tot = false; const DB = new Map();   // Schlüssel → { w, v } ; ohne Zeilen : { w, v, blob: true }
const zeile = (k, st) => { const z = DB.get(k); return !z ? { key: k, value: null, da: false, quelle: "blob", grund: "fehlt", stand: null } : z.blob ? { key: k, value: null, da: false, quelle: "blob", grund: "aus", stand: null }
  : st === "s" + z.v ? { key: k, value: null, version: z.v, da: true, quelle: "unveraendert", stand: st } : { key: k, value: z.w, version: z.v, da: true, quelle: "zeilen", stand: "s" + z.v }; };
const fern = async (u, o = {}) => {
  const url = new URL(u), n = (/rpc\/(\w+)/.exec(url.pathname) || [])[1], b = o.body ? JSON.parse(o.body) : {}; rufe.push(n || url.searchParams.get("key")); if (b.p_keys) rufe.push(b.p_keys.join()); if (tot) return jz({ message: "weg" }, 500);
  if (n && b.p_keys) return jz(b.p_keys.map((k, i) => zeile(k, b.p_staende && b.p_staende[i])));
  const app = (ks) => ks.filter((k) => DB.has(k)).map((k) => ({ key: k, value: DB.get(k).w, version: DB.get(k).v, updated_at: 1 }));
  if (n === BUENDEL) { const da = []; return jz(b.p_rufe.map((r) => { const weg = r.ohne ? (r.k || []).filter((k) => da.includes(k)) : null, ks = (r.k || []).filter((k) => !weg || !weg.includes(k)); let d = {};
    if (r.f === "kv_zeilen_neu_lesen") { d = ks.map((k) => zeile(k)); da.push(...d.filter((z) => z.da).map((z) => z.key)); } else if (r.f === "app_state") d = app(ks); else if (r.f === "kv_tabellen_lesen") d = ks.map((k) => ({ key: k, da: false })); else if (r.f === "wochen") d = { tags: [], plan: {}, kv: [] };
    return { ok: true, d, ...(weg ? { ohne: weg } : null) }; })); }
  return jz(app((url.searchParams.get("key") || "").slice(4, -1).split(",")));
};
const auftun = () => { rufe = []; uhr = 0; tot = false; DB.clear(); for (const [k, w, v] of [["state:conf2", "C", 4], ["state:ln", "L", 5], ["state:msgs", "M", 6]]) DB.set(k, { w, v }); const sb = { rest: { fetch: fern } }; sb.rpc = (n, b) => sb.rest.fetch(`${B}rpc/${n}`, { method: "POST", body: JSON.stringify(b), headers: H }); return sb; };
const fenster = () => { const sb = auftun(); auf = schluesselFensterAuf(sb, { jetzt: () => uhr }); return sb.rest; };
const zl = (r, ks, st = ks.map(() => null)) => r.fetch(`${B}rpc/kv_zeilen_neu_lesen`, { method: "POST", body: JSON.stringify({ p_keys: ks, p_staende: st }), headers: H }).then((x) => x.json());
const app = (r, ks) => r.fetch(`${B}app_state?select=key,value,version,updated_at&key=in.(${ks})`, { headers: H }).then((x) => x.json());
afterEach(() => { if (auf) auf.zu(); auf = null; vorabNehmen(0); });

describe("die Zeilen im Fenster der Öffnung", () => {
  it("jeder Schlüssel einmal, in jeder Zusammenstellung ; nur der fehlende Teil geht hinaus ; « wie gestern » nimmt mit", async () => {
    const r = fenster(); const [a, b] = await Promise.all([zl(r, ["state:conf2", "state:ln"]), zl(r, ["state:ln", "state:msgs"])]);
    expect(a.map((z) => z.value)).toEqual(["C", "L"]); expect(b.map((z) => z.value)).toEqual(["L", "M"]); expect(rufe).toEqual(["kv_zeilen_neu_lesen", "state:conf2,state:ln", "kv_zeilen_neu_lesen", "state:msgs"]);
    expect(await zl(r, ["state:msgs", "state:conf2"])).toEqual([b[1], a[0]]); const alt = await r.fetch(`${B}rpc/kv_zeilen_lesen`, { method: "POST", body: '{"p_keys":["state:ln"]}', headers: H }).then((x) => x.json()); expect(alt[0].value).toBe("L"); expect(rufe.length).toBe(4);
  });
  it("« unveraendert » nur für den, der denselben Stand hat ; der Nächste ohne Stand bekommt den Wert", async () => {
    const r = fenster(); expect((await zl(r, ["state:conf2"], ["s4"]))[0].quelle).toBe("unveraendert"); expect((await zl(r, ["state:conf2"], ["s4"]))[0].quelle).toBe("unveraendert"); expect(rufe.length).toBe(2);
    expect((await zl(r, ["state:conf2"]))[0].value).toBe("C"); expect((await zl(r, ["state:conf2"], ["s3"]))[0].value).toBe("C"); expect(rufe.length).toBe(4);
    uhr = FENSTER_MS + 1; expect((await zl(r, ["state:conf2"], ["s4"]))[0].quelle).toBe("unveraendert"); expect((await zl(r, ["state:conf2"]))[0].value).toBe("C"); expect(rufe.length).toBe(6);   // der Wert von eben gilt weiter : derselbe Stand
  });
  it("Schreibung, Ereignis, Fehler, anderes Konto : nie etwas Altes", async () => {
    const r = fenster(); await zl(r, ["state:conf2"]); DB.set("state:conf2", { w: "C2", v: 9 }); frischEreignis({ key: "state:conf2" }); expect((await zl(r, ["state:conf2", "state:ln"])).map((z) => z.value)).toEqual(["C2", "L"]);
    DB.set("state:conf2", { w: "C3", v: 10 }); await r.fetch(`${B}rpc/kv_zeilen_setzen`, { method: "POST", body: "{}", headers: H }); expect((await zl(r, ["state:conf2"]))[0].value).toBe("C3");
    tot = true; expect(await zl(r, ["state:conf2", "state:msgs"])).toEqual({ message: "weg" }); tot = false; expect((await zl(r, ["state:conf2", "state:msgs"])).map((z) => z.value)).toEqual(["C3", "M"]);
    const n = rufe.length; await r.fetch(`${B}rpc/kv_zeilen_neu_lesen`, { method: "POST", body: '{"p_keys":["state:conf2"],"p_staende":[null]}', headers: { authorization: "Bearer b" } }); expect(rufe.length).toBe(n + 2);
  });
  it("das Bündel bringt sie mit ; was dort fehlt, liest die andere Tür ; was es ausließ, geht hinaus und gilt nie als leer", async () => {
    const sb = auftun(); DB.set("state:ketten", { w: "K", v: 2, blob: true }); auf = oeffnungsFenster(sb); expect(buendelHolen(sb, () => true)).toBe(true);
    const [z, k] = await Promise.all([zl(sb.rest, ["state:conf2", "state:ketten", "state:ln"]), app(sb.rest, "state:ketten")]); expect(z.map((x) => [x.value, x.grund])).toEqual([["C", undefined], [null, "aus"], ["L", undefined]]); expect(k[0].value).toBe("K"); expect(rufe).toEqual([BUENDEL, BUENDEL, BUENDEL]);
    expect((await app(sb.rest, "state:conf2"))[0].value).toBe("C"); expect(rufe).toEqual([BUENDEL, BUENDEL, BUENDEL, "in.(state:conf2)"]);
  });
  it("der eigene Teil (« ganz », 20261224010100) : fehlt er in der Antwort, heißt das « kein Teil », und niemand fragt noch einmal", async () => {
    const sb = auftun(); auf = oeffnungsFenster(sb); expect(buendelHolen(sb, () => true)).toBe(true); expect(BUENDEL_RUFE.filter((r) => r.ganz).map((r) => r.f)).toEqual(["app_state_eigen_viele_lesen", "app_state_eigen_viele_lesen"]);
    const eigen = (n, b) => sb.rest.fetch(`${B}rpc/${n}`, { method: "POST", body: JSON.stringify(b), headers: H }).then((x) => x.json());
    expect(await eigen("app_state_eigen_viele_lesen", { p_keys: ["app:stammdaten", "state:verwaltung"] })).toEqual({}); expect(await eigen("app_state_eigen_lesen", { p_key: "state:fuhrpark" })).toBe(null); expect(rufe).toEqual([BUENDEL, BUENDEL, BUENDEL]);
  });
  it("die Liste : genau was die App durch diese Tür liest ; ein Chat im Hintergrund auch durch diese Tür", async () => {
    const z = BUENDEL_RUFE.filter((r) => r.f === "kv_zeilen_neu_lesen"), ks = z.flatMap((r) => r.k); expect(z.length).toBe(1); expect(new Set(ks).size).toBe(ks.length); expect(ks.length).toBeLessThan(61); for (const r of BUENDEL_RUFE) if (r.k && !z.includes(r)) expect(r.ohne).toBe(true);
    const { liesZeileDomaene } = await import("../../../../lib/liesZeile.js"); await Promise.all([import("../../../material/schreibZeile.js"), import("../../../kraftstoff/schreibZeile.js"), import("../../../notifications/repository.js"), import("../../../../lib/kaskade-journal.js"), import("../../../../lib/lohnsaetze.js"),
      import("../../../../lib/umzug/d5Zeilen.js"), import("../../../../lib/umzug/d6Anmelden.js"), import("../../../../lib/umzug/d7Zeilen.js"), import("../../../../lib/umzug/d9.js"), import("../../../../lib/umzug/u8Domaenen.js")]);
    // die zwei meldet die App erst nach ihrer ersten Lesung an : beim Öffnen kommen sie durch die alte Tür
    const alle = [...new Set(BUENDEL_RUFE.flatMap((r) => r.k || []))]; expect(alle.filter((k) => liesZeileDomaene(k) && !ks.includes(k)).sort()).toEqual(["state:datencenter", "state:fahrgemeinschaft"]); expect(ks.filter((k) => !liesZeileDomaene(k))).toEqual([]);
    const o = (k) => ({ method: "POST", body: JSON.stringify({ p_keys: k, p_staende: k.map(() => null) }) }); expect(rufArt(B + "rpc/kv_zeilen_neu_lesen", o(["chat:konv:x"]))).toBe("hintergrund"); expect(rufArt(B + "rpc/kv_zeilen_neu_lesen", o(["state:ln"]))).toBe("lesen"); expect(rufArt(B + "rpc/kv_zeilen_setzen", o(["state:ln"]))).toBe(null);
  }, 60000);
});
