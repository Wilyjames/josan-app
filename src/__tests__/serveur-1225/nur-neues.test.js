// Z1, 25.12.2026 · lesen:nur_neues_1225 : la porte reçoit les mêmes arguments ; une réponse identique est rendue de mémoire, au caractère, avec l'heure du serveur.
import { describe, it, expect } from "vitest";
import { antwortLesen, mitZeit, nurNeues, rufDer, RUHE_MS } from "../../lib/nurNeues1225.js";

const B = "https://x.supabase.co/rest/v1/", post = (n, b) => ({ methode: "POST", url: B + "rpc/" + n, body: JSON.stringify(b), headers: { Authorization: "Bearer j" } }), get = (p) => ({ methode: "GET", url: B + p });
const H1 = "a".repeat(32), H2 = "b".repeat(32), res = (text, status = 200) => new Response(text, { status });
describe("nur_neues_lesen_1225, côté app", () => {
  it("quelles demandes passent par la porte", () => {
    expect(rufDer(post("zwilling_schirm_mein_lesen", {}))).toEqual({ f: "zwilling_schirm_mein_lesen", a: {} });
    expect(rufDer(get("app_config?select=key%2Cvalue&key=in.(read_from%2Ckv_spiegel)"))).toEqual({ f: "app_config", a: { keys: ["read_from", "kv_spiegel"] } });
    expect(rufDer(get("role_permissions?select=rolle%2Cpermission&order=rolle.asc%2Cpermission.asc&offset=1000&limit=1000"))).toEqual({ f: "role_permissions", a: { von: 1000, zahl: 1000 } });
    for (const t of [post("zwilling_schirm_mein_lesen", { p_x: 1 }), post("plan_wochen_lesen", {}), post("kv_zeilen_setzen", {}), post("constructor", {}), get("app_config?select=value&key=eq.read_from"), get("app_config?select=key,value&key=in.(a)&limit=1"), get("profiles?select=*")]) expect(rufDer(t)).toBeNull();
  });
  it("la réponse est coupée au caractère ; l'heure de lecture est celle du serveur", () => {
    const d = '{"a": "}","gelesen_am": "2026-01-01"}'; expect(antwortLesen(`{"h":"${H1}","d":${d}}`)).toEqual({ h: H1, text: d });
    expect(antwortLesen(`{"h" : "${H1}", "am" : null}`)).toEqual({ h: H1, am: null, gleich: true }); expect(antwortLesen("kaputt")).toBeNull();
    expect(mitZeit(d, "2026-02-02")).toBe('{"a": "}","gelesen_am": "2026-02-02"}');
  });
  const bau = (antworten) => { const rufe = []; let zeit = 0; const f = (u, o) => { rufe.push([u, o && o.body && JSON.parse(o.body)]); return Promise.resolve(antworten.shift()); }; return { rufe, vor: (ms) => { zeit += ms; }, f, N: nurNeues({ an: () => true, uhr: () => zeit, start: 0 }) }; };
  it("d'abord entière, puis « pareil », puis neuve ; pendant l'ouverture rien ne change", async () => {
    const x = bau([res(`{"h":"${H1}","d":{"n":1,"gelesen_am":"1"}}`), res(`{"h":"${H1}","am":"2"}`), res(`{"h":"${H2}","d":{"n":2}}`)]), t = post("zwilling_schirm_mein_lesen", {});
    expect(x.N.lesen(t, x.f)).toBeNull(); x.vor(RUHE_MS);
    expect(await (await x.N.lesen(t, x.f)).json()).toEqual({ n: 1, gelesen_am: "1" }); expect(await (await x.N.lesen(t, x.f)).json()).toEqual({ n: 1, gelesen_am: "2" }); expect(await (await x.N.lesen(t, x.f)).json()).toEqual({ n: 2 });
    expect(x.rufe.map((r) => r[1].p_h)).toEqual([null, H1, H1]); expect(x.rufe[0][0]).toBe(B + "rpc/nur_neues_lesen_1225");
  });
  it("porte absente : la lecture d'origine, et on ne la redemande plus ; un refus reste un refus ; compte changé : rien ne reste", async () => {
    const a = bau([res("{}", 404), res("[7]")]), t = post("zwilling_fakten_lesen", {}); a.vor(RUHE_MS); expect(await (await a.N.lesen(t, a.f, "ORIG", {})).json()).toEqual([7]); expect(a.rufe[1][0]).toBe("ORIG"); expect(a.N.lesen(t, a.f)).toBeNull();
    const b = bau([res('{"code":"42501"}', 403), res(`{"h":"${H1}","d":1}`)]); b.vor(RUHE_MS); expect((await b.N.lesen(t, b.f)).status).toBe(403); expect(b.N.zahl()).toBe(0);
    const p = b.N.lesen(t, b.f); b.N.leeren(); expect(await (await p).json()).toBe(1); expect(b.N.zahl()).toBe(0);
  });
});
