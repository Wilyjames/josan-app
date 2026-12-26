// Z4 · 23.12.2026 — perf:ma_vorlesen_1223 : le téléphone du Mitarbeiter relance ses lectures pendant que le code arrive.
import { beforeEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { vorLesenStarten, vorLesenVergessen, _vorLesenNeu, VORLESEN_ABLAGE as ABLAGE, KANAL, MA_LESER, HOECHSTENS, KANAL_GEDULD_MS, FENSTER_ZU_MS, ABLEGEN_NACH_MS, MERKEN_MS, OHNE_LISTE_MS, BUERO_HOECHSTENS, BUERO_PAKET, BUERO_VORLESEN_SCHALTER, MA_VORLESEN_SCHALTER, vorLesenSchalter } from "../../lib/vorLesen1223.js";
import { vorLesenNachKarte, vorLesenVorKarte, _vorKarteNeu } from "../../data/vorLesenKarte1223.js";
import { kanalStatusLeser, kanalRegisterLeeren } from "../../lib/kanalstatus.js";

const W = "https://x.supabase.co/rest/v1", warte = () => new Promise((r) => setTimeout(r, 0));
const speicher = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => void m.set(k, String(v)), removeItem: (k) => void m.delete(k), m }; };
/** Un client : `netz` note ce qui part vraiment. */
const klient = (antwort = () => "[1]") => { const netz = [], auth = []; const rest = { url: W, fetch: async (u, o = {}) => { netz.push(`${o.method || "GET"} ${u.slice(W.length)}${o.body ? " " + o.body : ""}`); return new Response(antwort(u, netz.length), { status: 200 }); } };
  return { rest, netz, auth: { onAuthStateChange: (f) => { auth.push(f); return { data: { subscription: { unsubscribe() {} } } }; }, getSession: async () => ({ data: { session: { user: { id: "k1" } } } }) }, melde: (e, s) => auth.forEach((f) => f(e, s)) }; };
const uhr = () => { const l = []; const f = (fn, ms) => { l.push([ms, fn]); return l.length; }; f.los = (ms) => { for (const x of l.splice(0).filter((y) => y[0] === ms)) x[1](); }; return f; };
const start = (c, sp, mehr = {}) => vorLesenStarten(c, "k1", { rolle: "mitarbeiter", speicher: sp, kanal: () => null, uhr: uhr(), ...mehr });
const H = { headers: { accept: "application/json" } }, lese = (c, p, o = {}) => c.rest.fetch(W + p, { ...H, ...o }).then((r) => r.text());
const verbinde = (name = KANAL) => kanalStatusLeser(name, () => {})("SUBSCRIBED");
/** Un premier démarrage qui demande `wege`, rangé. */
const gelernt = async (wege, sp = speicher()) => { _vorLesenNeu(); const c = klient(), v = start(c, sp); for (const w of wege) await lese(c, ...[].concat(w)); v.fertig(); v.zu(); _vorLesenNeu(); kanalRegisterLeeren(); return sp; };
beforeEach(() => { _vorLesenNeu(); _vorKarteNeu(); kanalRegisterLeeren(); });

describe("retenir", () => {
  it("les demandes, jamais une réponse, jamais une écriture, jamais une photo ; le compte est noté", async () => {
    const sp = speicher(), c = klient(() => '{"geheim":"ANTWORT"}'), v = start(c, sp);
    await lese(c, "/app_state?key=eq.plan"); await lese(c, "/rpc/kv_tabellen_lesen", { method: "POST", body: '{"a":1}' }); await lese(c, "/app_state?key=in.(foto:enno)"); await lese(c, "/rpc/etwas_speichern", { method: "POST", body: "{}" });
    v.fertig(); const o = JSON.parse(sp.getItem(ABLAGE)); expect(o.konto).toBe("k1"); expect(o.liste.map((e) => e.m + e.u)).toEqual(["GET/app_state?key=eq.plan", "POST/rpc/kv_tabellen_lesen"]); expect(sp.getItem(ABLAGE)).not.toMatch(/ANTWORT|foto|https|authorization/i);
  });
  it("une ouverture courte retient aussi : au fil de l'eau et à la fermeture ; elle ne raccourcit pas la liste d'avant (MA-TELEFON 25.12.2026)", async () => {
    const wege = (sp) => JSON.parse(sp.getItem(ABLAGE)).liste.map((e) => e.u), sp = speicher(), c = klient(), t = uhr(), v = start(c, sp, { uhr: t });
    await lese(c, "/app_state?key=eq.a"); await lese(c, "/app_state?key=eq.b"); t.los(ABLEGEN_NACH_MS); expect(wege(sp)).toEqual(["/app_state?key=eq.a", "/app_state?key=eq.b"]); v.zu();   // sans fertig()
    _vorLesenNeu(); kanalRegisterLeeren(); const c2 = klient(), t2 = uhr(), v2 = start(c2, sp, { uhr: t2 }); await lese(c2, "/app_state?key=eq.b"); t2.los(ABLEGEN_NACH_MS); expect(wege(sp)).toEqual(["/app_state?key=eq.b", "/app_state?key=eq.a"]); v2.zu();
    if (typeof window !== "undefined") { _vorLesenNeu(); const s3 = speicher(), c3 = klient(), v3 = start(c3, s3); await lese(c3, "/app_state?key=eq.c"); expect(s3.getItem(ABLAGE)).toBeNull(); window.dispatchEvent(new Event("pagehide")); expect(wege(s3)).toEqual(["/app_state?key=eq.c"]); v3.zu(); }
  });
  it("au plus HOECHSTENS demandes", async () => { const sp = await gelernt(Array.from({ length: 70 }, (_, i) => `/app_state?key=eq.${i}`)); expect(JSON.parse(sp.getItem(ABLAGE)).liste).toHaveLength(HOECHSTENS); });
});

describe("relancer", () => {
  it("les droits tout de suite, le reste quand le canal du magasin se branche ; l'app reçoit la réponse déjà partie, une seule demande au réseau", async () => {
    const sp = await gelernt(["/rechte_katalog?select=recht", "/app_state?key=eq.plan", ["/rpc/plan_wochen_lesen", { method: "POST", body: "{}" }]]), c = klient(), hoeren = vi.fn(() => () => {}); start(c, sp, { hoeren });
    expect(c.netz).toEqual(["GET /rechte_katalog?select=recht"]); expect(hoeren).toHaveBeenCalledTimes(1); verbinde(); await warte();
    expect(c.netz).toEqual(["GET /rechte_katalog?select=recht", "GET /rechte_katalog?select=recht", "GET /app_state?key=eq.plan", "POST /rpc/plan_wochen_lesen {}"]);
    const n = c.netz.length; await lese(c, "/app_state?key=eq.plan"); await lese(c, "/rpc/plan_wochen_lesen", { method: "POST", body: "{}" }); expect(c.netz).toHaveLength(n);
    await lese(c, "/app_state?key=eq.anders"); expect(c.netz).toHaveLength(n + 1);
  });
  it("ce que l'app a déjà demandé n'est pas relancé ; pas de canal : tout part après la patience", async () => {
    const sp = await gelernt(["/app_state?key=eq.a", "/app_state?key=eq.b"]), c = klient(), t = uhr(); start(c, sp, { uhr: t }); await lese(c, "/app_state?key=eq.a"); expect(c.netz).toEqual(["GET /app_state?key=eq.a"]);
    t.los(KANAL_GEDULD_MS); await warte(); expect(c.netz).toEqual(["GET /app_state?key=eq.a", "GET /app_state?key=eq.b"]);
  });
  it("une écriture, un autre canal : ce qui était lu d'avance ne sert plus", async () => {
    for (const was of ["schreiben", "kanal"]) {
      kanalRegisterLeeren(); const sp = await gelernt(["/app_state?key=eq.a"]), c = klient((u, n) => `[${n}]`); start(c, sp); verbinde(); await warte(); expect(c.netz).toHaveLength(1);
      if (was === "schreiben") await lese(c, "/rpc/etwas_speichern", { method: "POST", body: "{}" }); else verbinde("anschlaege");
      const n = c.netz.length; await lese(c, "/app_state?key=eq.a"); expect(c.netz, was).toHaveLength(n + 1);
    }
  });
  it("une demande lancée pour rien ne l'est plus la fois d'après", async () => {
    const sp = await gelernt(["/app_state?key=eq.a", "/app_state?key=eq.alt"]); let c = klient(), v = start(c, sp); verbinde(); await warte(); await lese(c, "/app_state?key=eq.a"); v.fertig(); v.zu();
    _vorLesenNeu(); kanalRegisterLeeren(); c = klient(); start(c, sp); verbinde(); await warte(); expect(c.netz).toEqual(["GET /app_state?key=eq.a"]);
  });
  it("une liste falsifiée ne lance que des lectures, et seulement chez nous", async () => {
    const sp = speicher(); sp.setItem(ABLAGE, JSON.stringify({ v: 1, konto: "k1", liste: [{ m: "POST", u: "/rpc/plan_loeschen", b: "{}", h: [] }, { m: "DELETE", u: "/app_state", h: [] }, { m: "GET", u: "@boese.example/x", h: [] }, null, { m: "GET", u: "/app_state?key=eq.gut", h: [] }] }));
    const c = klient(); start(c, sp); verbinde(); await warte(); expect(c.netz).toEqual(["GET /app_state?key=eq.gut"]); sp.setItem(ABLAGE, "{kaputt"); _vorLesenNeu(); expect(start(klient(), sp)).not.toBeNull();
  });
});

describe("qui, et quand ça s'arrête", () => {
  it("profil inconnu : rien ; un autre compte : la liste du premier n'est pas jouée ; une fois par page", async () => {
    const sp = await gelernt(["/app_state?key=eq.a"]); expect(vorLesenStarten(klient(), "k1", { rolle: null, speicher: sp })).toBeNull();
    const c = klient(); expect(vorLesenStarten(c, "k2", { rolle: "mitarbeiter", speicher: sp, kanal: () => ({ status: "SUBSCRIBED" }), uhr: uhr() })).not.toBeNull(); await warte(); expect(c.netz).toEqual([]);
    expect(start(klient(), sp)).toBeNull();
  });
  it("déconnexion ou autre personne : la fenêtre se vide, rien n'est rangé", async () => {
    for (const s of [null, { user: { id: "k2" } }]) { const sp = speicher(); _vorLesenNeu(); const c = klient(), v = start(c, sp); await lese(c, "/app_state?key=eq.a"); c.melde("X", s); v.fertig(); expect(sp.getItem(ABLAGE)).toBeNull(); await lese(c, "/app_state?key=eq.a"); expect(c.netz).toHaveLength(2); }
  });
  it("après la fenêtre : le client d'origine, l'abonnement rendu", async () => {
    const sp = await gelernt(["/app_state?key=eq.a"]), c = klient(), echt = c.rest.fetch, t = uhr(), ab = vi.fn(); start(c, sp, { uhr: t, hoeren: () => ab }); expect(c.rest.fetch).not.toBe(echt); t.los(FENSTER_ZU_MS); expect(c.rest.fetch).toBe(echt); expect(ab).toHaveBeenCalledTimes(1);
  });
  it("clé éteinte : rien ne démarre et la liste quitte l'appareil ; carte illisible : on n'y touche pas", async () => {
    const sp = await gelernt(["/app_state?key=eq.a"]); vi.stubGlobal("localStorage", sp); const c = klient(), echt = c.rest.fetch;
    try { expect(vorLesenNachKarte(c, null)).toBeNull(); expect(sp.getItem(ABLAGE)).not.toBeNull(); expect(vorLesenNachKarte(c, { "perf:ma_vorlesen_1223": "aus" })).toBeNull(); expect(sp.getItem(ABLAGE)).toBeNull(); expect(c.rest.fetch).toBe(echt); vorLesenVergessen(); } finally { vi.unstubAllGlobals(); }
  });
  it("Z1 24.12 : le démarrage entier tient dans la liste (une quarantaine de demandes) ; la carte et le profil, que la porte demande elle-même, n'y entrent pas", async () => {
    expect(HOECHSTENS).toBeGreaterThanOrEqual(45); const sp = await gelernt(["/app_config?select=key,value", "/profiles?id=eq.k1", "/app_state?key=eq.a"]); expect(JSON.parse(sp.getItem(ABLAGE)).liste.map((e) => e.u)).toEqual(["/app_state?key=eq.a"]);
    sp.setItem(ABLAGE, JSON.stringify({ v: 1, konto: "k1", liste: [{ m: "GET", u: "/app_config?select=key,value", h: [] }, { m: "GET", u: "/app_state?key=eq.a", h: [] }] })); const c = klient(); start(c, sp); verbinde(); await warte(); expect(c.netz).toEqual(["GET /app_state?key=eq.a"]);
  });
  it("Z1 24.12 : avant la carte, si l'appareil a lu la clé « an » ; la carte « an » n'ajoute rien ; éteinte : tout s'arrête, la liste quitte l'appareil et n'y revient pas", async () => {
    for (const wert of ["an", "aus"]) {
      const sp = await gelernt(["/rechte_katalog?select=recht", "/app_state?key=eq.a"]); _vorKarteNeu(); sp.setItem("v2:letzte_rolle", "mitarbeiter"); vi.stubGlobal("localStorage", sp); vi.stubGlobal("window", { storage: { subscribe: () => () => {} } }); const c = klient(), echt = c.rest.fetch;
      try {
        const { letzteRolleMerken } = await import("../../lib/letzteRolle.js"); letzteRolleMerken("mitarbeiter");
        expect(vorLesenVorKarte(c, undefined)).toBeNull(); expect(vorLesenVorKarte(c, "aus")).toBeNull(); expect(c.netz).toEqual([]); expect(await vorLesenVorKarte(c, "an")).not.toBeNull(); expect(c.netz).toEqual(["GET /rechte_katalog?select=recht"]); expect(vorLesenVorKarte(c, "an")).toBeNull();
        const nach = await vorLesenNachKarte(c, { "perf:ma_vorlesen_1223": wert }); await warte(); if (wert === "an") { expect(nach).not.toBeNull(); expect(c.netz).toHaveLength(1); expect(c.rest.fetch).not.toBe(echt); expect(sp.getItem(ABLAGE)).not.toBeNull(); nach.zu(); }
        else { expect(nach).toBeNull(); expect(sp.getItem(ABLAGE)).toBeNull(); expect(c.rest.fetch).toBe(echt); verbinde(); await warte(); expect(c.netz).toHaveLength(1); expect(sp.getItem(ABLAGE)).toBeNull(); }
      } finally { vi.unstubAllGlobals(); }
    }
  });
  it("A5 26.12 : le bureau a sa clé ; celle du téléphone ne l'allume pas, et l'inverse non plus", async () => {
    expect([vorLesenSchalter("mitarbeiter"), vorLesenSchalter(null), vorLesenSchalter("disposition")]).toEqual([MA_VORLESEN_SCHALTER, MA_VORLESEN_SCHALTER, BUERO_VORLESEN_SCHALTER]);
    for (const [rolle, karte, an] of [["disposition", { [MA_VORLESEN_SCHALTER]: "an" }, false], ["disposition", { [BUERO_VORLESEN_SCHALTER]: "an" }, true], ["mitarbeiter", { [BUERO_VORLESEN_SCHALTER]: "an" }, false]]) {
      _vorLesenNeu(); _vorKarteNeu(); const sp = speicher(); sp.setItem("josan:letzteRolle", rolle); vi.stubGlobal("localStorage", sp); vi.stubGlobal("window", { storage: { subscribe: () => () => {} } });
      try { const v = await vorLesenNachKarte(klient(), karte); expect(!!v, rolle).toBe(an); if (v) v.zu(); } finally { vi.unstubAllGlobals(); }
    }
  });
  it("A5 26.12 : premier démarrage, profil pas encore lu : on l'attend, puis la bonne clé décide", async () => {
    for (const [rolle, an] of [["disposition", true], ["mitarbeiter", false]]) {
      _vorLesenNeu(); _vorKarteNeu(); const sp = speicher(); vi.stubGlobal("localStorage", sp); vi.stubGlobal("window", { storage: { subscribe: () => () => {} } });
      try { const p = vorLesenNachKarte(klient(), { [BUERO_VORLESEN_SCHALTER]: "an" }); expect(p).toBeInstanceOf(Promise); setTimeout(() => sp.setItem("josan:letzteRolle", rolle), 50); const v = await p; expect(!!v, rolle).toBe(an); if (v) v.zu(); } finally { vi.unstubAllGlobals(); }
    }
  });
  it("A5 26.12 : au bureau, une écriture du Zwilling laisse le plan lu d'avance ; toute autre écriture l'oublie ; la liste tient tout son démarrage", async () => {
    const B = { rolle: "disposition" }, sp = speicher(); let c = klient(), v = start(c, sp, B); for (let i = 0; i < 80; i++) await lese(c, `/app_state?key=eq.${i}`); v.fertig(); v.zu(); expect(JSON.parse(sp.getItem(ABLAGE)).liste).toHaveLength(80); expect(BUERO_HOECHSTENS).toBeGreaterThan(80);
    _vorLesenNeu(); kanalRegisterLeeren(); c = klient(); start(c, sp, B); verbinde(); expect(c.netz).toHaveLength(BUERO_PAKET); expect(c.netz[0]).toBe("GET /app_state?key=eq.0"); for (let i = 0; i < 80 && c.netz.length < 80; i++) await warte(); const n = c.netz.length; expect(n).toBe(80);   // par paquets, dans l'ordre de l'app
    await lese(c, "/rpc/zwilling_fakten_melden", { method: "POST", body: "{}" }); await lese(c, "/app_state?key=eq.3"); expect(c.netz).toHaveLength(n + 1); await lese(c, "/rpc/etwas_speichern", { method: "POST", body: "{}" }); await lese(c, "/app_state?key=eq.3"); expect(c.netz).toHaveLength(n + 3);
  });
  it("A5 26.12 : ligne lente, rien de retenu encore : le temps compte depuis la première lecture de l'app, pas depuis l'ouverture ; les droits seuls ne comptent pas", async () => {
    const sp = speicher(), c = klient(), echt = c.rest.fetch, l = [], t = (fn, ms) => { l.push(ms); return l.length; }; start(c, sp, { uhr: t }); expect(l).toEqual([OHNE_LISTE_MS]); await lese(c, "/rechte_katalog?select=recht"); expect(l).not.toContain(MERKEN_MS); expect(c.rest.fetch).not.toBe(echt);
    await lese(c, "/app_state?key=eq.a"); expect(l.filter((x) => x === MERKEN_MS || x === FENSTER_ZU_MS).sort()).toEqual([MERKEN_MS, FENSTER_ZU_MS].sort()); await lese(c, "/app_state?key=eq.b"); expect(l.filter((x) => x === FENSTER_ZU_MS)).toHaveLength(1);
  });
  it("les lectures ajoutées à la règle « _lesen » sont STABLE en base", () => {
    const d = path.resolve(import.meta.dirname, "../../../supabase/migrations"), alle = fs.readdirSync(d).filter((f) => f.endsWith(".sql")).sort();
    for (const n of MA_LESER) { const letzte = alle.map((f) => fs.readFileSync(path.join(d, f), "utf8")).filter((t) => new RegExp(`create (or replace )?function public\\.${n}\\(`, "i").test(t)).at(-1); expect(letzte, n).toBeTruthy(); expect(letzte.slice(letzte.search(new RegExp(`function public\\.${n}\\(`, "i"))).split("$$")[0], n).toMatch(/\bstable\b/i); }
  });
});
