// K2 · 23.12.2026 : UNE ABSAGE, DU GESTE À L'ÉCRAN, dans l'app entière (d'après kette.mjs de K5 : même montage, monde inventé). Une personne refuse sa Schicht (state:conf2),
// la sonnette sonne, et le banc note : le premier « stand » reçu par la page, l'instant où le texte de la ville change, et tous les « stand » (le dernier : tout est relu).
//   BANK_TMP=<d> node scripts/planspiel-direkt-tempo-1223/absage-schirm.mjs --dist <d> --karte <CLES.tsv> --huelle <…/ausfuhr/huelle.mjs> --an planspiel:fassung_1223 [--breiten 1440] [--bremse 4] [--mal 3]
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { AsyncLocalStorage } from "node:async_hooks";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }; process.env.TZ = "Europe/Berlin"; const FAKE = "https://bank.supabase.co", TOT = "http://127.0.0.1:9";
Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_SUPABASE_URL_PRODUKTION: TOT, VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: TOT, VITE_SUPABASE_KEY: "bidon" });
const { bankStarten, KONTEN, WURZEL } = await import("../planspiel-abnahme-1222/bank.mjs"), { PgRest } = await import("../r33/boot-bank/pgrest.mjs"), { PASSWORT } = await import("../r33/boot-bank/welt.mjs");
const bank = await bankStarten({ karte: arg("karte"), an: ["planspiel:fassung_direkt_1223", ...String(arg("an", "")).split(",").filter(Boolean)], dist: arg("dist") }), db = bank.db;
db.parsers[1082] = (x) => x;   // le vrai serveur rend une colonne « date » en JJJJ-MM-TT ; le double, sans cela, en horodatage
let rot = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${d}` : ""}`); if (!w) rot++; return w; }, warte = (ms) => new Promise((r) => setTimeout(r, ms));
// ——— le collègue : ses propres modules de l'app, son propre magasin, la même base
const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k]))), als = new AsyncLocalStorage(); let fremd = 0;
globalThis.fetch = async (url, init = {}) => {
  const u = typeof url === "string" ? url : url.url || String(url); if (!u.startsWith(FAKE)) { fremd++; throw new TypeError("kein Netz"); }
  const h = {}; new Headers(init.headers || url.headers || {}).forEach((v, k) => { h[k] = v; }); let b = init.body; if (b && typeof b !== "string") b = Buffer.from(await new Response(b).arrayBuffer()).toString();
  let a; try { a = await rest.behandeln({ method: init.method || "GET", url: u, headers: h, body: b || null }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e.message) }) }; }
  return new Response([204, 304].includes(a.status) ? null : a.body, { status: a.status, headers: { "content-type": "application/json", ...(a.headers || {}) } });
};
await import(path.resolve(arg("huelle"))); globalThis.location = new URL("http://bank.staging.localhost/");
for (const n of ["localStorage", "sessionStorage"]) { const Art = globalThis[n].constructor; Object.defineProperty(globalThis, n, { configurable: true, value: new Proxy({}, { get: (_t, k) => { const st = als.getStore() || (als.leer ||= {}), sp = (st[n] ||= new Art()), v = sp[k]; return typeof v === "function" ? v.bind(sp) : v; } }) }); }
const { createServer } = await import("vite"), offen = [];
async function kollege(drole) {
  const st = { name: drole }, vite = await createServer({ root: WURZEL, logLevel: "error", mode: "development", cacheDir: path.join(os.tmpdir(), "kette-vite-" + drole + process.pid), server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: "custom", optimizeDeps: { noDiscovery: true, include: [] } }); offen.push(vite);
  const tu = (f) => als.run(st, f), L = (p) => vite.ssrLoadModule("/src/" + p);
  return tu(async () => {
    const { supabase } = await L("supabase.js"), k = KONTEN.find((x) => x.drole === drole), an = await supabase.auth.signInWithPassword({ email: k.email, password: PASSWORT }); if (!an.data || !an.data.session) throw new Error(drole + " nicht angemeldet");
    await (await L("modules/planspielFassung/direkt/kontext.js")).kontextNeu({ sb: supabase, profil: drole }); return { tu, L };
  });
}
const signal = async () => new Map((await db.query("select key, version::text v, updated_at::text u from app_state_signal")).rows.map((z) => [z.key, z.v + z.u]));
try {
  const B = await kollege("master"), R = (await B.L("modules/koordination/repository.js")).koordinationRepository, F = (await B.L("modules/fuhrpark/repository.js")).fuhrparkRepository, stamp = Date.now();
  const rolleVon = async () => { const v = (await db.query("select value from public.app_state where key = 'state:koordination'")).rows[0].value, t = (typeof v === "string" ? JSON.parse(v) : v).todos.find((x) => x.id === "pa-td-3"); return t && t.besitzerRolle; };
  for (const breite of String(arg("breiten", "1440")).split(",").map(Number)) {
    console.log(`——— ${breite}`); const s = await bank.sitzung({ drole: "chefin", breite, planspiel: false, skala: arg("bilder") ? 2 : 1 }), p = s.page;
    // l'écoute du banc : chaque message que la page reçoit, à son heure
    await s.ctx.addInitScript(() => { if (!/direkt\.html/.test(location.pathname)) return; window.__m = []; addEventListener("message", (e) => { const d = e.data; if (d && d.von === "josan-app") window.__m.push({ t: Date.now(), art: d.art, verbunden: d.verbunden, laeuft: d.laeuft, gelesen: d.gelesen, quelle: d.quelle, ng: (d.nichtGelesen || []).map((x) => x.was), b: ["d1", "d2", "d3"].filter((k) => d[k] != null), h: d.dran && d.dran.h ? d.dran.h.length : null, w: d.wege && d.wege.l ? d.wege.l.length : null }); }); });
    await p.reload({ waitUntil: "domcontentloaded" }); await p.waitForSelector("nav", { timeout: 90000 }); await s.ruhig(15000); await s.geh("/mein_zwilling");
    const K = '[data-geste="planspiel-reiter-planspiel"]'; await p.waitForSelector(K, { timeout: 60000 }); await s.ruhig(6000); await p.mouse.click(2, 2); await warte(6000);
    const buehne = () => p.frames().find((f) => /direkt\.html/.test(f.url())), stadt = async () => { for (const f of p.frames()) if (/\/stadt\.html/.test(f.url())) try { if (await f.evaluate(() => window.FERTIG === 1 && window.frameElement.className === "")) return f; } catch { /* il part */ } return null; };
    const post = async () => { const f = buehne(); return f ? f.evaluate(() => window.__m || []).catch(() => []) : []; }, bild = async (n) => { if (arg("bilder")) { fs.mkdirSync(arg("bilder"), { recursive: true }); await p.screenshot({ path: path.join(arg("bilder"), `kette-${breite}-${n}.jpg`), type: "jpeg", quality: 70 }); } };
    const laeufe = async () => (await p.evaluate(() => window.__lauf || [])).map((q) => `${q.ms} ms (${q.b.filter((b) => b[1] === 'fertig').length} Teile${q.b.filter((b) => !['fertig', 'behalten'].includes(b[1])).map((b) => ' · ' + b.join(' ')).join('')} · lents : ${q.b.slice().sort((a, b) => b[2] - a[2]).slice(0, 4).map((b) => b[0] + ' ' + b[2]).join(', ')})`).join('\n       ');
    const sagt = async () => { const f = await stadt(); if (!f) return ""; return f.evaluate(() => { const t = document.getElementById("toast"), da = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && c.visibility !== "hidden" && +c.opacity > .1; }; return { toast: t && da(t) ? t.innerText.replace(/\s+/g, " ").trim() : "", alles: document.body.innerText.replace(/\s+/g, " ") }; }).catch(() => ({ toast: "", alles: "" })); };
    const bis = async (f, max) => { const t = Date.now(); while (Date.now() - t < max) { const x = await f().catch(() => null); if (x) return x; await warte(40); } return null; };
    // ① première lecture
    const n0 = s.rufe.length, t0 = Date.now(); await p.click(K); const auf = await bis(async () => (await p.evaluate(() => document.querySelector(".pfh")?.dataset.phase)) === "seite" && (await stadt()), 60000), ms0 = Date.now() - t0; await bild("offen");
    if (!ok("la ville est à l'écran, première lecture", !!auf, `${ms0} ms, ${s.rufe.length - n0} demandes · ${await p.evaluate(() => (document.querySelector(".pfh")?.innerText || "").slice(0, 200))}`)) { for (const q of await p.evaluate(() => window.__lauf || [])) console.log('LAUF', q.ms, q.gescheitert, q.b.filter((b) => b[1] !== 'fertig').map((b) => b.join(' ')).join('\n   ')); console.log((await post()).length, s.konsole.slice(-12).join("\n").slice(0, 3000), s.http4.slice(-6)); await s.zu(); continue; }
    const m0 = await post(), st0 = m0.filter((x) => x.art === "stand"); ok("lecture directe, trois blocs entiers", st0.some((x) => x.quelle === "direkt" && x.b.length === 3), `reçu : ${m0.map((x) => x.art).filter((x, i, a) => a.indexOf(x) === i).join(", ")} · nicht gelesen : ${(st0.at(-1) || { ng: [] }).ng.join(", ") || "rien"}`); console.log("     consol :", [...new Set(s.konsole)].slice(0, 6).join(" | ").slice(0, 900));
    await s.ruhig(20000); await warte(5000); console.log('     passages :', await laeufe());
    /** Un geste du collègue, puis seulement la sonnette du serveur. */
    const geste = async (tun) => { const v = await signal(), n = (await post()).length; const r = await B.tu(tun), t = Date.now(), k = []; for (const [key, x] of await signal()) if (v.get(key) !== x) { k.push(key); s.klingel(key); } return { r, t, n, k }; };
    const danach = async (g, art, wahr = () => true, max = 25000) => bis(async () => (await post()).slice(g.n).find((x) => x.art === art && wahr(x)), max);
    if (+arg("bremse", 0) > 1) { const c = await s.ctx.newCDPSession(p); await c.send("Emulation.setCPUThrottlingRate", { rate: +arg("bremse") }); }
    const lies = async () => { const v = (await db.query("select value from public.app_state where key = 'state:conf2'")).rows[0].value; return typeof v === "string" ? JSON.parse(v) : v; };
    const mo = new Date(); mo.setDate(mo.getDate() - ((mo.getDay() + 6) % 7)); const tag = `${String(mo.getDate()).padStart(2, "0")}.${String(mo.getMonth() + 1).padStart(2, "0")}`;
    for (let n = 0; n < +arg("mal", 3); n++) {
      const c = await lies(), z = Object.entries(c).filter(([k]) => k.startsWith(tag)).flatMap(([, x]) => Object.values((x && x.schichten) || {})).filter((y) => y && y.st === "bestaetigt").at(-1); if (!z) { ok("eine bestätigte Schicht dieser Woche", false, Object.keys(c).slice(0, 5).join(" ")); break; }
      z.st = "abgelehnt"; z.grund = "Probe " + n; const text0 = (await sagt()).alles, g = await geste(() => db.query("update public.app_state set value = $1, version = version + 1, updated_at = now() where key = 'state:conf2'", [JSON.stringify(c)]));
      const erst = await danach(g, "stand", (q) => q.quelle === "direkt" && q.b.includes("d2"), 120000), wo = erst && await bis(async () => { const t = (await sagt()).alles; return t && t !== text0; }, 30000), msS = Date.now() - g.t;
      await bis(async () => { const pu = (await post()).filter((q) => q.art === "puls").at(-1); return pu && !pu.laeuft && Date.now() - pu.t > 2500; }, 180000);
      const st = (await post()).slice(g.n).filter((q) => q.art === "stand" && q.quelle === "direkt"); ok("Absage " + (n + 1), !!erst, JSON.stringify({ glocke: g.k.join(" "), ersterStand: erst && erst.t - g.t, schirm: wo ? msS : null, staende: st.map((q) => [q.t - g.t, q.b.join("+"), q.ng.length]) }));
    }
    await s.zu();
  }
} catch (e) { ok("déroulé complet", false, String((e && e.stack) || e).slice(0, 1200)); }
for (const v of offen) await v.close(); await bank.zu(); console.log("hôtes étrangers côté collègue :", fremd, "·", rot ? `${rot} ROT` : "TOUT OK"); process.exit(rot ? 1 : 0);
