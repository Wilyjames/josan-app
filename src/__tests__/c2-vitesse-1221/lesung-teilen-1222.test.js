// C2-VITESSE P0 (22.12.2026) — perf:lesung_teilen_1222 : le partage des lectures au démarrage.
// Conditions COORD2 (22.12 07:08Z) : fenêtre de démarrage seule, réponse en vol ou toute fraîche (≤ 2 s), toute
// écriture / tout temps réel / tout changement de compte ou de rôle efface, erreurs jamais partagées, AUS = rien,
// « deux comptes de suite dans le même onglet ».
import { describe, it, expect } from "vitest";
import {
  lesungTeilenEinbauen, lesungTeilenLeeren, lesungTeilenZahlen, lesungTeilenAn, schreibtAnfrage,
  FENSTER_MS, MAX_ALTER_MS, LESUNG_TEILEN_SCHALTER,
} from "../../lib/lesungTeilen1222.js";
import { readFileSync } from "node:fs";

const tick = () => new Promise((r) => setTimeout(r, 0));

/** Un magasin de banc : compte chaque lecture serveur ; `aufgeschoben` garde les réponses en vol. */
function bankSpeicher() {
  const daten = new Map([["a", 1], ["b", 2], ["c", 3]]);
  const rufe = []; const offen = [];
  let fehler = null; let aufgeschoben = false;   // l'erreur est fixée au DÉPART de chaque lecture
  const antwort = (fn) => (aufgeschoben ? new Promise((ok, nein) => offen.push(() => { try { ok(fn()); } catch (e) { nein(e); } })) : Promise.resolve().then(fn));
  const zeile = (k) => (daten.has(k) ? { value: { n: daten.get(k) }, version: 1, da: true } : null);
  const s = {
    async get(key) { rufe.push(["get", key]); const f = fehler; return antwort(() => { if (f) throw f; return zeile(key); }); },
    async getViele(keys) { rufe.push(["getViele", [...keys]]); const f = fehler; return antwort(() => { if (f) throw f; const o = {}; for (const k of keys) { const z = zeile(k); if (z) o[k] = z; } return o; }); },
    async set(key, v) { rufe.push(["set", key]); daten.set(key, v); return { ok: true }; },
    async sitzungBeenden() { rufe.push(["ende"]); },
  };
  return {
    s, rufe, daten,
    fehler: (f) => { fehler = f; }, schieben: (an) => { aufgeschoben = an; },
    loslassen: () => { while (offen.length) offen.shift()(); },
    lesungen: () => rufe.filter((r) => r[0] !== "set" && r[0] !== "ende"),
  };
}

function bankSupabase() {
  const hoerer = []; const geholt = [];
  return {
    rest: { fetch: async (u, o) => { geholt.push([String(u), (o && o.method) || "GET"]); return { ok: true }; } },
    functions: { async invoke(name) { geholt.push(["fn:" + name, "POST"]); return {}; } },
    auth: { onAuthStateChange: (fn) => { hoerer.push(fn); return { data: { subscription: { unsubscribe() {} } } }; } },
    melden: (ereignis, id) => hoerer.forEach((fn) => fn(ereignis, id ? { user: { id } } : null)),
    geholt,
  };
}

function aufbauen({ an = true, konto = "k1", rolle = "chefin" } = {}) {
  const b = bankSpeicher(); const sb = bankSupabase();
  let uhr = 1_000_000; const st = { konto, rolle };
  const t = lesungTeilenEinbauen({ speicher: b.s, supabase: sb, konto: () => st.konto, rolle: () => st.rolle, an, jetzt: () => uhr });
  return { b, sb, t, st, uhr: { get: () => uhr, plus: (ms) => { uhr += ms; } } };
}

describe("perf:lesung_teilen_1222 — AUS : rien n'est posé", () => {
  it("AUS (défaut du build) : les méthodes restent celles d'hier, Leeren et Zahlen ne font rien", async () => {
    const b = bankSpeicher(); const sb = bankSupabase();
    const get = b.s.get, viele = b.s.getViele, set = b.s.set, fetch = sb.rest.fetch, inv = sb.functions.invoke;
    expect(lesungTeilenEinbauen({ speicher: b.s, supabase: sb, an: false })).toBe(null);
    expect(b.s.get).toBe(get); expect(b.s.getViele).toBe(viele); expect(b.s.set).toBe(set);
    expect(sb.rest.fetch).toBe(fetch); expect(sb.functions.invoke).toBe(inv);
    await b.s.get("a"); await b.s.get("a");
    expect(b.lesungen()).toHaveLength(2);
  });
  it("la clé ne s'allume que sur « an »", () => {
    expect(LESUNG_TEILEN_SCHALTER).toBe("VITE_PERF_LESUNG_TEILEN_1222");
    expect(lesungTeilenAn({})).toBe(false);
    expect(lesungTeilenAn({ VITE_PERF_LESUNG_TEILEN_1222: "1" })).toBe(false);
    expect(lesungTeilenAn({ VITE_PERF_LESUNG_TEILEN_1222: "an" })).toBe(true);
    expect(lesungTeilenAn()).toBe(false);   // l'environnement de test n'allume rien
  });
  it("les constantes écrites : fenêtre 15 s, âge maximal 2 s", () => {
    expect(FENSTER_MS).toBe(15000); expect(MAX_ALTER_MS).toBe(2000);
  });
});

describe("perf:lesung_teilen_1222 — AN : partage", () => {
  it("une lecture EN VOL est reprise, pas relue", async () => {
    const { b } = aufbauen(); b.schieben(true);
    const p1 = b.s.get("a"); await tick(); const p2 = b.s.get("a"); await tick();
    b.loslassen();
    const [r1, r2] = await Promise.all([p1, p2]);
    expect(b.lesungen()).toEqual([["get", "a"]]);
    expect(r2).toEqual(r1);
  });
  it("une réponse toute fraîche (≤ 2 s) est reprise ; plus vieille, relue", async () => {
    const { b, uhr } = aufbauen();
    await b.s.get("a");
    uhr.plus(MAX_ALTER_MS); await b.s.get("a");
    expect(b.lesungen()).toHaveLength(1);
    uhr.plus(1); await b.s.get("a");
    expect(b.lesungen()).toHaveLength(2);
  });
  it("après la fenêtre de démarrage, plus rien n'est partagé", async () => {
    const { b, uhr } = aufbauen();
    uhr.plus(FENSTER_MS + 1);
    await b.s.get("a"); await b.s.get("a");
    expect(b.lesungen()).toHaveLength(2);
  });
  it("les copies sont indépendantes : modifier sa valeur ne touche pas celle d'un autre", async () => {
    const { b } = aufbauen();
    const r1 = await b.s.get("a"); r1.value.n = 99;
    const r2 = await b.s.get("a"); const r3 = await b.s.get("a");
    expect(b.lesungen()).toHaveLength(1);
    expect(r2.value.n).toBe(1); r2.value.n = 7; expect(r3.value.n).toBe(1);
  });
  it("une clé absente (null) est partagée comme absente", async () => {
    const { b } = aufbauen();
    expect(await b.s.get("x")).toBe(null); expect(await b.s.get("x")).toBe(null);
    expect(b.lesungen()).toHaveLength(1);
  });
  it("une lecture FRAÎCHE demandée (get(k, true)) n'est jamais servie du partage", async () => {
    const { b } = aufbauen();
    await b.s.get("a"); await b.s.get("a", true);
    expect(b.lesungen()).toHaveLength(2);
  });
  it("les erreurs ne sont jamais partagées : chaque demandeur relit pour lui", async () => {
    const { b } = aufbauen(); b.schieben(true); b.fehler(new Error("netz"));
    const p1 = b.s.get("a"); await tick(); const p2 = b.s.get("a"); await tick();
    b.schieben(false); b.fehler(null);
    b.loslassen();
    await expect(p1).rejects.toThrow("netz");
    expect(await p2).toEqual({ value: { n: 1 }, version: 1, da: true });   // p2 a relu lui-même, avec succès
    expect(b.lesungen()).toHaveLength(2);
    await b.s.get("a");                                                     // la relecture réussie, elle, se partage
    expect(b.lesungen()).toHaveLength(2);
  });
  it("une erreur terminée ne reste pas dans le partage", async () => {
    const { b, t } = aufbauen(); b.fehler(new Error("netz"));
    await expect(b.s.get("a")).rejects.toThrow("netz");
    expect(t.groesse()).toBe(0);
    b.fehler(null); await b.s.get("a");
    expect(b.lesungen()).toHaveLength(2);
  });
  it("un demandeur qui abandonne (signal) est libéré sans toucher la lecture d'un autre", async () => {
    const { b } = aufbauen(); b.schieben(true);
    const p1 = b.s.get("a"); await tick();
    const ac = new AbortController();
    const p2 = b.s.get("a", false, { signal: ac.signal }); await tick();
    ac.abort();
    await expect(p2).rejects.toMatchObject({ name: "AbortError" });
    b.loslassen();
    expect(await p1).toEqual({ value: { n: 1 }, version: 1, da: true });
  });
  it("getViele : sans rien à reprendre, l'appel d'hier tel quel ; ensuite get reprend ses clés", async () => {
    const { b } = aufbauen();
    const r = await b.s.getViele(["a", "b", "x"]);
    expect(Object.keys(r).sort()).toEqual(["a", "b"]);
    expect(b.lesungen()).toEqual([["getViele", ["a", "b", "x"]]]);
    expect(await b.s.get("b")).toEqual({ value: { n: 2 }, version: 1, da: true });
    expect(await b.s.get("x")).toBe(null);
    expect(b.lesungen()).toHaveLength(1);
  });
  it("getViele partiel : ne lit au serveur que les clés manquantes, puis fusionne", async () => {
    const { b } = aufbauen();
    await b.s.get("a");
    const r = await b.s.getViele(["a", "c"]);
    expect(b.lesungen()).toEqual([["get", "a"], ["getViele", ["c"]]]);
    expect(r).toEqual({ a: { value: { n: 1 }, version: 1, da: true }, c: { value: { n: 3 }, version: 1, da: true } });
  });
  it("getViele : tout repris, aucun appel serveur", async () => {
    const { b } = aufbauen();
    await b.s.getViele(["a", "b"]);
    const r = await b.s.getViele(["b", "a"]);
    expect(b.lesungen()).toHaveLength(1);
    expect(Object.keys(r).sort()).toEqual(["a", "b"]);
  });
});

describe("perf:lesung_teilen_1222 — ce qui efface le partage", () => {
  it("une écriture par le magasin (set) pendant le démarrage : la lecture suivante relit le serveur", async () => {
    const { b } = aufbauen();
    expect((await b.s.get("a")).value).toEqual({ n: 1 });
    await b.s.set("a", 5);
    expect((await b.s.get("a")).value).toEqual({ n: 5 });
    expect(b.lesungen()).toHaveLength(2);
  });
  it("une écriture REST (POST/PATCH/DELETE, RPC non `_lesen`) efface ; GET et RPC `_lesen` non", async () => {
    const { b, sb } = aufbauen();
    await b.s.get("a");
    await sb.rest.fetch("https://x.test/rest/v1/app_state?key=eq.a", { method: "GET" });
    await sb.rest.fetch("https://x.test/rest/v1/rpc/lage_lesen", { method: "POST" });
    await b.s.get("a"); expect(b.lesungen()).toHaveLength(1);
    await sb.rest.fetch("https://x.test/rest/v1/rpc/zeit_buchen", { method: "POST" });
    await b.s.get("a"); expect(b.lesungen()).toHaveLength(2);
    expect(sb.geholt).toHaveLength(3);   // les requêtes passent toujours, inchangées
  });
  it("schreibtAnfrage : la règle", () => {
    expect(schreibtAnfrage("https://x.test/rest/v1/t", { method: "GET" })).toBe(false);
    expect(schreibtAnfrage("https://x.test/rest/v1/t")).toBe(false);
    expect(schreibtAnfrage("https://x.test/rest/v1/t", { method: "HEAD" })).toBe(false);
    expect(schreibtAnfrage("https://x.test/rest/v1/rpc/woche_lesen", { method: "POST" })).toBe(false);
    for (const m of ["POST", "PATCH", "PUT", "DELETE"]) expect(schreibtAnfrage("https://x.test/rest/v1/app_state", { method: m })).toBe(true);
    expect(schreibtAnfrage("https://x.test/rest/v1/rpc/client_fehler_zaehlen", { method: "POST" })).toBe(true);
  });
  it("une fonction serveur (functions.invoke) efface", async () => {
    const { b, sb } = aufbauen();
    await b.s.get("a"); await sb.functions.invoke("notify");
    await b.s.get("a"); expect(b.lesungen()).toHaveLength(2);
  });
  it("un événement temps réel (lesungTeilenLeeren) efface", async () => {
    const { b } = aufbauen();
    await b.s.get("a"); lesungTeilenLeeren();
    await b.s.get("a"); expect(b.lesungen()).toHaveLength(2);
    expect(lesungTeilenZahlen()).toMatchObject({ geteilt: 0, gelesen: 2, geleert: 1 });
  });
  it("une lecture EN VOL au moment d'une écriture n'est pas reprise par la suivante", async () => {
    const { b } = aufbauen(); b.schieben(true);
    const p1 = b.s.get("a"); await tick();
    const w = b.s.set("a", 8); await w;
    const p2 = b.s.get("a"); await tick();
    b.loslassen(); await p1;
    expect((await p2).value).toEqual({ n: 8 });
    expect(b.lesungen()).toHaveLength(2);
  });
  it("tout événement d'authentification efface (jeton rafraîchi, déconnexion)", async () => {
    const { b, sb } = aufbauen();
    sb.melden("INITIAL_SESSION", "k1");
    await b.s.get("a"); sb.melden("TOKEN_REFRESHED", "k1");
    await b.s.get("a"); sb.melden("SIGNED_IN", "k1");   // retour d'onglet, même compte : efface, ne rouvre pas
    await b.s.get("a"); sb.melden("SIGNED_OUT", null);
    await b.s.get("a");
    expect(b.lesungen()).toHaveLength(4);
  });
  it("SIGNED_IN répété pour le même compte ne prolonge pas la fenêtre de démarrage", async () => {
    const { b, sb, uhr } = aufbauen();
    sb.melden("INITIAL_SESSION", "k1");
    uhr.plus(FENSTER_MS - 1000); sb.melden("SIGNED_IN", "k1");
    uhr.plus(2000);
    await b.s.get("a"); await b.s.get("a");
    expect(b.lesungen()).toHaveLength(2);
  });
  it("une entrée ne sert pas un autre rôle du même compte", async () => {
    const { b, st } = aufbauen();
    await b.s.get("a"); st.rolle = "mitarbeiter";
    await b.s.get("a"); expect(b.lesungen()).toHaveLength(2);
  });
  it("une entrée ne sert pas un autre compte", async () => {
    const { b, st } = aufbauen();
    await b.s.get("a"); st.konto = "k2";
    await b.s.get("a"); expect(b.lesungen()).toHaveLength(2);
  });
});

describe("perf:lesung_teilen_1222 — deux comptes de suite dans le même onglet", () => {
  it("compte A démarre, se déconnecte, compte B démarre : B ne reçoit jamais une valeur lue pour A", async () => {
    const { b, sb, st, uhr } = aufbauen({ konto: null, rolle: null });
    // A
    st.konto = "konto-a"; st.rolle = "chefin"; sb.melden("INITIAL_SESSION", "konto-a");
    b.daten.set("a", "pour-A");
    b.schieben(true);
    const lA = b.s.get("a"); await tick();                  // la lecture de A est encore EN VOL…
    // … A se déconnecte et B se connecte dans le même onglet, avant la réponse
    sb.melden("SIGNED_OUT", null); st.konto = null;
    st.konto = "konto-b"; st.rolle = "mitarbeiter"; sb.melden("SIGNED_IN", "konto-b");
    b.daten.set("a", "pour-B");
    const lB = b.s.get("a"); await tick();
    b.loslassen();
    await lA;   // la lecture de A se termine ; elle n'est pas servie à B (clé compte|rôle, partage effacé)
    expect((await lB).value).toEqual({ n: "pour-B" });
    expect(b.lesungen()).toEqual([["get", "a"], ["get", "a"]]);   // B a lu pour lui
    // B obtient sa propre fenêtre de démarrage : ses relectures à lui sont partagées entre elles
    b.schieben(false);
    uhr.plus(100); await b.s.get("a");
    expect(b.lesungen()).toHaveLength(2);
    // Retour de A (même onglet) : nouvelle fenêtre, rien de B n'est servi
    sb.melden("SIGNED_OUT", null); st.konto = "konto-a"; st.rolle = "chefin"; sb.melden("SIGNED_IN", "konto-a");
    b.daten.set("a", "pour-A2");
    expect((await b.s.get("a")).value).toEqual({ n: "pour-A2" });
    expect(b.lesungen()).toHaveLength(3);
  });
  it("même sans événement d'authentification (compte changé seul), la clé compte|rôle protège", async () => {
    const { b, st } = aufbauen({ konto: "konto-a" });
    b.schieben(true);
    const lA = b.s.get("a"); await tick();
    st.konto = "konto-b";
    const lB = b.s.get("a"); await tick();
    b.loslassen(); await lA; await lB;
    expect(b.lesungen()).toHaveLength(2);
  });
});

describe("perf:lesung_teilen_1222 — branchement", () => {
  const quelle = readFileSync(new URL("../../supabase.js", import.meta.url), "utf8");
  it("src/supabase.js pose le partage sur SUPABASE_SPEICHER et l'efface au temps réel app_state", () => {
    expect(quelle).toMatch(/lesungTeilenEinbauen\(\{ speicher: SUPABASE_SPEICHER, supabase, konto: \(\) => aktuellesKonto \}\)/);
    const rt = quelle.slice(quelle.indexOf('.channel("app_state_rt")'), quelle.indexOf('.subscribe(kanalStatusLeser("app_state_rt"))'));
    expect(rt).toContain("lesungTeilenLeeren();");
  });
  it("la clé est lue DIRECTEMENT (import.meta.env.VITE_PERF_LESUNG_TEILEN_1222) : l'objet env n'entre pas dans le paquet", () => {
    const mod = readFileSync(new URL("../../lib/lesungTeilen1222.js", import.meta.url), "utf8").replace(/^\s*\/\/.*$/gm, "");
    const treffer = mod.match(/import\.meta\.env[.\w]*/g) || [];
    expect(treffer).toEqual(["import.meta.env.VITE_PERF_LESUNG_TEILEN_1222"]);
  });
  it("App.jsx n'est pas touché par P0", () => {
    const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app).not.toMatch(/lesungTeilen/);
  });
});
