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
    expect(x.N.lesen(post("zwilling_katalog_lesen", {}), x.f)).toBeNull(); x.vor(RUHE_MS);
    expect(await (await x.N.lesen(t, x.f)).json()).toEqual({ n: 1, gelesen_am: "1" }); expect(await (await x.N.lesen(t, x.f)).json()).toEqual({ n: 1, gelesen_am: "2" }); expect(await (await x.N.lesen(t, x.f)).json()).toEqual({ n: 2 });
    expect(x.rufe.map((r) => r[1].p_h)).toEqual([null, H1, H1]); expect(x.rufe[0][0]).toBe(B + "rpc/nur_neues_lesen_1225");
  });
  it("porte absente : la lecture d'origine, et on ne la redemande plus ; un refus reste un refus ; compte changé : rien ne reste", async () => {
    const a = bau([res("{}", 404), res("[7]")]), t = post("zwilling_fakten_lesen", {}); a.vor(RUHE_MS); expect(await (await a.N.lesen(t, a.f, "ORIG", {})).json()).toEqual([7]); expect(a.rufe[1][0]).toBe("ORIG"); expect(a.N.lesen(t, a.f)).toBeNull();
    const b = bau([res('{"code":"42501"}', 403), res(`{"h":"${H1}","d":1}`)]); b.vor(RUHE_MS); expect((await b.N.lesen(t, b.f)).status).toBe(403); expect(b.N.zahl()).toBe(0);
    const p = b.N.lesen(t, b.f); b.N.leeren(); expect(await (await p).json()).toBe(1); expect(b.N.zahl()).toBe(0);
  });
});

describe("à l'ouverture (25.12., lot « ouverture »)", () => {
  const jeton = (sub) => `Bearer x.${btoa(JSON.stringify({ sub }))}.y`, karte = (sub = "u1") => ({ ...get("app_config?select=key,value&key=in.(read_from,kv_spiegel)"), headers: { Authorization: jeton(sub) } });
  const magazin = () => { const m = new Map(); let g = 0; return { m, neu: () => { g += 1; }, laden: async (k, f) => new Map(m.get(k + f) || []), merken: async (k, f, teile, gen) => { if (gen !== g) return false; m.set(k + f, teile); return true; }, generation: () => g }; };
  const seite = (antworten, geraet, an = () => true) => { const rufe = [], f = (u, o) => { rufe.push([u, o && o.body && JSON.parse(o.body)]); return Promise.resolve(antworten.shift()); }; return { rufe, f, N: nurNeues({ an, geraet, uhr: () => 0, start: 0, antwort: (t) => new Response(t) }) }; };
  const still = () => new Promise((r) => setTimeout(r, 0));

  it("la carte des clés reste sur l'appareil : la page suivante n'envoie que l'empreinte, une carte changée arrive entière", async () => {
    const g = magazin(), a = seite([res(`{"h":"${H1}","d":[1]}`)], g); expect(await (await a.N.lesen(karte(), a.f)).json()).toEqual([1]); await still();
    const b = seite([res(`{"h":"${H1}","am":null}`), res(`{"h":"${H2}","d":[2]}`)], g); expect(await (await b.N.lesen(karte(), b.f)).json()).toEqual([1]); expect(await (await b.N.lesen(karte(), b.f)).json()).toEqual([2]); await still();
    expect([a, b].flatMap((x) => x.rufe.map((r) => r[1].p_h))).toEqual([null, H1, H1]);
    const c = seite([res(`{"h":"${H2}","am":null}`)], g); expect(await (await c.N.lesen(karte(), c.f)).json()).toEqual([2]);
  });
  it("un autre compte, une sortie entre-temps, un magasin qui pend ou qui ment : la réponse vient entière", async () => {
    const g = magazin(), a = seite([res(`{"h":"${H1}","d":[1]}`)], g), p = a.N.lesen(karte(), a.f); await (await p).json(); await still();
    const b = seite([res(`{"h":"${H1}","d":[1]}`)], g); await b.N.lesen(karte("u2"), b.f); expect(b.rufe[0][1].p_h).toBeNull();
    const h = magazin(), c = seite([], h), q = c.N.lesen(karte(), () => { h.neu(); return Promise.resolve(res(`{"h":"${H1}","d":[1]}`)); }); await q; await still(); expect(h.m.size).toBe(0);
    const d = seite([res(`{"h":"${H1}","d":[3]}`)], { ...magazin(), laden: () => new Promise(() => {}) }); expect(await (await d.N.lesen(karte(), d.f)).json()).toEqual([3]);
    const e = seite([res(`{"h":"${H1}","d":[4]}`)], { ...magazin(), laden: async () => { throw new Error("zu"); } }); expect(await (await e.N.lesen(karte(), e.f)).json()).toEqual([4]);
  });
  it("le serveur en panne sur la porte : la lecture d'origine de la carte ; la clé éteinte : rien ne passe par la porte", async () => {
    const a = seite([res("{}", 503), res("[9]")], magazin()); expect(await (await a.N.lesen(karte(), a.f, "ORIG", {})).json()).toEqual([9]); expect(a.rufe[1][0]).toBe("ORIG");
    const b = seite([], magazin(), () => false); expect(b.N.lesen(karte(), b.f)).toBeNull();
  });
  it("la file et « Mein Zwilling » tout de suite ; les autres lectures attendent la fin de l'ouverture", async () => {
    const a = seite([res(`{"h":"${H1}","d":{"n":1}}`), res(`{"h":"${H1}","am":"2"}`)], magazin()), t = post("zwilling_fakten_lesen", {});
    await a.N.lesen(t, a.f); expect(await (await a.N.lesen(t, a.f)).json()).toEqual({ n: 1 }); expect(a.rufe[1][1].p_h).toBe(H1);
    expect(a.N.lesen(post("zwilling_katalog_lesen", {}), a.f)).toBeNull(); expect(a.N.lesen(post("plan_wochen_lesen", { p_tags: ["a"] }), a.f)).toBeNull();
  });
});
