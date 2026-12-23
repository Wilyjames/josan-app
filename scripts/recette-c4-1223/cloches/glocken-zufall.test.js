// RECETTE · au hasard : une ou deux fenêtres, app_config et la porte des cloches tombent et reviennent, l'app se ferme et se rouvre. Chaque cloche arrive une fois, dans la table.
import { it, vi } from "vitest"; import fs from "node:fs";
const S = vi.hoisted(() => ({ app: 503, tuer: 200, roh: "json", tisch: new Map(), kling: [], rufe: [], antwortWeg: 0 }));
vi.mock("../../../supabase.js", () => {
  const f = (st) => ({ data: null, error: st === 500 ? { code: "XX000", message: "kaputt" } : { code: "PGRST002", message: "Could not query the database for the schema cache. Retrying." }, status: st });
  const antwort = async () => (S.app === 200 ? { data: [{ key: "read_from", value: { notifications: "tables", "notifications:kv": "aus" } }], error: null, status: 200 } : f(503));
  const frage = { select: () => frage, in: () => frage, eq: () => frage, abortSignal: () => frage, maybeSingle: () => frage, then: (a, b) => antwort().then(a, b) };
  return { supabase: { from: () => frage, auth: { getSession: async () => ({ data: { session: { user: { id: "u1" } } } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    functions: { invoke: async (nom, { body }) => { S.rufe.push([Date.now(), "notify"]); if (S.tuer !== 200) return { data: null, error: { context: { status: S.tuer } } }; for (const n of body.ids ? [] : [body]) legen(n); return { data: {}, error: null }; } },
    rpc: async (nom, a) => { if (nom === "push_kette_bereit") return S.tuer === 200 ? { data: { bereit: true, eingerichtet: true }, error: null, status: 200 } : f(S.tuer);
      if (nom === "glocke_senden") { S.rufe.push([Date.now(), nom]); if (S.tuer !== 200) return f(S.tuer); a.p_liste.forEach(legen); if (S.antwortWeg > 0) { S.antwortWeg--; return f(504); } }
      if (nom === "glocke_zurueckziehen") { if (S.tuer !== 200) return f(S.tuer); a.p_ids.forEach((i) => S.tisch.delete(i)); }
      return { data: nom === "glocke_unveraendert_lesen" ? {} : { geschrieben: (a && a.p_liste || []).length, empfaenger: (a && a.p_liste || []).length }, error: null, status: 200 }; } } };
  function legen(n) { const i = [n.an, n.typ, n.titel, n.text].join("|"); if (S.tisch.get(String(n.id)) !== i) { S.tisch.set(String(n.id), i); S.kling.push(String(n.id)); } }
});
const SP = {}; let hoerer = [];
let saat = 1; const z = () => { saat = (saat * 48271) % 2147483647; return saat / 2147483647; }; const w = (l) => l[Math.floor(z() * l.length)];
const vor = (ms) => vi.advanceTimersByTimeAsync(ms);
async function fenster() { vi.resetModules(); const s = await import("../../../lib/storage.js"); s.setDemo(false); for (const k of Object.keys(s.MEM)) delete s.MEM[k]; const r = await import("../repository.js"); try { r.notificationsBackend(); } catch { /* */ } await vor(50); return r; }
it("Zufall", async () => {
  vi.stubEnv("VITE_VAPID_PUBLIC_KEY", "B" + "A".repeat(86)); const ls = { getItem: (k) => SP[k] ?? null, setItem: (k, v) => { SP[k] = String(v); }, removeItem: (k) => { delete SP[k]; } };
  vi.stubGlobal("localStorage", ls); vi.stubGlobal("window", { localStorage: ls, storage: {}, location: { hostname: "x" }, addEventListener: (n, f) => hoerer.push([n, f]), removeEventListener() {}, dispatchEvent() {} });
  vi.spyOn(console, "warn").mockImplementation(() => {}); vi.spyOn(console, "error").mockImplementation(() => {});
  const aus = { laeufe: 0, gesendet: 0, fehlerGezeigt: 0, verloren: 0, doppelt: 0, zurueckgeblieben: 0, maxProMinute: 0, maxFall: "", voll: 0, faelle: [] };
  for (let L = Number(process.env.VON || 0); L < Number(process.env.N || 150); L++) {
    saat = 1000 + L * 7919; vi.useFakeTimers({ now: Date.UTC(2026, 11, 23, 8) }); for (const k of Object.keys(SP)) delete SP[k]; hoerer = []; S.tisch.clear(); S.kling = []; S.rufe = []; S.antwortWeg = 0; S.app = w([200, 503, 503]); S.tuer = w([200, 200, 503, 500, 429]);
    let f = [await fenster()]; const soll = new Set(), weg = new Set(), spur = [`app${S.app} tuer${S.tuer}`]; let nr = 0;
    for (let s = 0; s < 9; s++) { const a = z(), N = () => w(f).notificationsRepository;
      if (a < 0.4) { const n = w([1, 1, 3, 40, 106]), l = Array.from({ length: n }, () => ({ id: "b" + L + ":" + nr++, an: "ma:m" + (nr % 20), typ: "zuweisung", titel: "Neue Schicht " + nr, text: "t" })); const art = z() < 0.5; spur.push("sende" + n + (art ? "alle" : "einzeln") + "[" + l[0].id + "]"); const p = (art ? N().sendeAlle(l) : Promise.all(l.map((x) => N().sende(x)))).then(() => l.forEach((x) => soll.add(x.id)), () => { aus.fehlerGezeigt++; l.forEach((x) => weg.add(x.id)); }); await vor(6000); await Promise.race([p, vor(30000)]); aus.gesendet += n; }
      else if (a < 0.55) { S.app = S.app === 200 ? 503 : 200; spur.push("app" + S.app); }
      else if (a < 0.72) { S.tuer = w([200, 200, 503, 500, 504, 429]); if (z() < 0.3) S.antwortWeg = 1; spur.push("tuer" + S.tuer + (S.antwortWeg ? " Antwort weg" : "")); }
      else if (a < 0.82 && f.length < 2) { f.push(await fenster()); spur.push("2. Fenster"); }
      else if (a < 0.92) { hoerer.filter(([n]) => n === "pagehide").forEach(([, g]) => { try { g(); } catch { /* */ } }); await vor(5); vi.clearAllTimers(); hoerer = []; f = [await fenster()]; f[0].glockenNachholen().catch(() => {}); spur.push("zu+auf"); }
      else if (soll.size) { const id = w([...soll]); soll.delete(id); weg.add(id); await Promise.race([N().zurueckziehen(id).then(() => { soll.delete(id); weg.add(id); }, () => {}), vor(20000)]); spur.push("zurück " + id); }
      await vor(w([20, 500, 5000, 70000])); }
    if (JSON.parse(SP["josan.glocke.warteschlange"] || "[]").length >= 200) { aus.voll++; soll.clear(); } S.app = 200; S.tuer = 200; S.antwortWeg = 0; spur.push("Ende"); hoerer.filter(([n]) => n === "pagehide").forEach(([, g]) => { try { g(); } catch { /* */ } }); await vor(5); vi.clearAllTimers(); hoerer = [];
    const b = await fenster(); await vor(2000); b.glockenNachholen().catch(() => {}); await vor(200000); b.glockenNachholen().catch(() => {}); await vor(60000);
    const verl = [...soll].filter((i) => !S.tisch.has(i)), zahl = {}; S.kling.forEach((i) => { zahl[i] = (zahl[i] || 0) + 1; }); const dop = Object.keys(zahl).filter((i) => zahl[i] > 1 && !weg.has(i));
    aus.verloren += verl.length; aus.doppelt += dop.length; if ((SP["josan.glocke.warteschlange"] || "[]") !== "[]") aus.zurueckgeblieben++; for (const [t] of S.rufe) { const m = S.rufe.filter(([u]) => u >= t && u < t + 60000).length; if (m > aus.maxProMinute) { aus.maxProMinute = m; aus.maxFall = L + ": " + spur.join(" > "); } }
    if ((verl.length || dop.length) && aus.faelle.length < 5) aus.faelle.push({ L, verl: verl.length, ids: verl.slice(0, 6), rufe: S.rufe.length, dop: dop.length, spur: spur.join(" > ") }); aus.laeufe++; vi.useRealTimers();
  }
  fs.writeFileSync(process.env.PROBE, JSON.stringify(aus, null, 1));
}, 240000);
