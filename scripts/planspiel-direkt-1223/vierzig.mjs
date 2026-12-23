// ============================================================
//  K11 · 23.12.2026 — QUARANTE TÉLÉPHONES POUR DE VRAI (banc local, base inventée ; aucune requête hors 127.0.0.1).
//  Une personne inventée par appareil, sa propre connexion. On compte ce que l'app DEMANDE, à la milliseconde où elle le demande.
//   solo  : un appareil seul (la machine n'est pas chargée) ; posé quarante fois sur lui-même = la même seconde parfaite.
//   alle  : les N appareils ensemble. La machine de banc étale les départs : son pic est un MINIMUM.
//  Usage : node vierzig.mjs <cles.tsv> <ausgabe.json> [N=40] [Szenen=ruhe,netz130,morgen,wach]   (AN=clé,clé ; OHNE=clé,clé)
// ============================================================
import fs from "node:fs"; import path from "node:path";
const { zweiStarten, KONTEN } = await import(path.resolve(path.dirname(new URL(import.meta.url).pathname), "zwei.mjs"));
const [karte, aus, nRoh = "40", szRoh = "ruhe,netz130,morgen,wach"] = process.argv.slice(2), N = +nRoh, SZ = szRoh.split(","), L = (x) => (process.env[x] || "").split(",").filter(Boolean);
const sag = (...x) => console.log(new Date().toISOString().slice(11, 19), ...x), warte = (ms) => new Promise((r) => setTimeout(r, ms));
const welt = async (db) => {
  const v = (await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0].value, st = typeof v === "string" ? JSON.parse(v) : v, da = new Set(KONTEN.map((k) => k.person));
  const ma = st.mitarbeiter.filter((m) => m && m.id && !da.has(m.id)); for (let i = 0; i < N; i++) { const m = ma[i % ma.length], k = { id: `00000000-0000-4000-8000-0000000e${String(i).padStart(4, "0")}`, email: `geraet-${i}@bank.test`, rolle: "Mitarbeiter", drole: "mitarbeiter", role: "mitarbeiter", person: `geraet-${i}` };
    KONTEN.push(k); await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [k.id, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, aktiv) values ($1, $2, 'mitarbeiter', null, $3, true) on conflict (id) do update set mitarbeiter_id = excluded.mitarbeiter_id", [k.id, k.email, String(m.id)]); }
  return `vierzig : ${N} comptes, ${Math.min(N, ma.length)} personnes différentes`;
};
const bank = await zweiStarten({ karte, an: L("AN"), ohne: L("OHNE"), welt });
const kurz = (r) => { const u = new URL(r.url()), q = decodeURIComponent(u.search), b = r.postData() || "", k = (q.match(/key=([^&]+)/) || [])[1]; return `${r.method()} ${u.pathname.replace("/rest/v1/", "").replace("/functions/v1/", "fn:")}${k ? " " + k.slice(0, 70) : /\/rpc\//.test(u.pathname) && b.length < 90 ? " " + b : ""}`; };
const geraete = [], buch = []; let sammeln = false;
const horchen = (g) => g.s.ctx.on("request", (r) => { if (sammeln && /bank\.supabase\.co/.test(r.url())) buch.push([Date.now(), g.i, kurz(r)]); });
const dichte = (t, ms) => { t = t.slice().sort((a, b) => a - b); let j = 0, max = 0, wo = 0; t.forEach((x, i) => { while (x - t[j] >= ms) j++; if (i - j + 1 > max) { max = i - j + 1; wo = t[j]; } }); return [max, wo]; };
const zaehl = (l, n = 25) => { const m = {}; for (const x of l) m[x] = (m[x] || 0) + 1; return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, n); };
const messen = async (name, tun, ms) => {
  buch.length = 0; sammeln = true; const t0 = Date.now(); await tun(); const t1 = Date.now(); await warte(ms); sammeln = false;
  const e = buch.map(([t, i, k]) => [t - t0, i, k]), zeit = e.map((x) => x[0]), [sek, wo] = dichte(zeit, 1000), [zehn, wo10] = dichte(zeit, 10000), pro = {}; for (const x of e) pro[x[1]] = (pro[x[1]] || 0) + 1;
  const r = { name, geraete: geraete.length, gestartetIn: t1 - t0, n: e.length, proGeraet: [Math.min(...Object.values(pro)), Math.max(...Object.values(pro))], spitze1s: sek, spitzeAb: wo, spitze10s: zehn, spitze10Ab: wo10, letzte: Math.max(0, ...zeit), wer: zaehl(e.map((x) => x[2])), werSpitze: zaehl(e.filter((x) => x[0] >= wo && x[0] < wo + 1000).map((x) => x[2]), 15), roh: e };
  if (geraete.length === 1) { const v = [1000, 3000, 10000].map((w) => dichte(zeit, w)[0]); r.solo = v; }
  const { roh, ...o } = r; sag(JSON.stringify(o)); alles.push(r); fs.writeFileSync(aus, JSON.stringify(alles)); return r;
};
const alles = [];
const neueSeite = async (g) => { const p = await g.s.ctx.newPage(); g.s.page = p; return p; };
const szenen = {
  ruhe: () => messen("ruhe", async () => {}, 30000),
  netz130: async () => { await Promise.all(geraete.map((g) => g.s.netz.aus())); await warte(130000); await messen("netz130", () => Promise.all(geraete.map((g) => g.s.netz.an())), geraete.length > 1 ? 90000 : 45000); },
  // 6 h : l'app était fermée ; chacun l'ouvre, la session et la copie de l'appareil sont là.
  morgen: async () => { for (const g of geraete) { await g.s.page.goto("about:blank"); } await warte(3000);
    await messen("morgen", () => Promise.all(geraete.map((g) => g.s.page.goto(bank.APP + "/", { waitUntil: "commit", timeout: 180000 }).catch((e) => sag("goto", g.i, e.message.slice(0, 80))))), geraete.length > 1 ? 150000 : 45000);
    const da = await Promise.all(geraete.map((g) => g.s.page.evaluate(() => document.body.innerText.length > 200 && !document.querySelector("input[type=password]")).catch(() => false))); sag("ouverts après la mesure :", da.filter(Boolean).length, "sur", geraete.length); if (geraete.length === 1) await geraete[0].s.page.screenshot({ path: aus.replace(/\.json$/, ".png") }); },
  // 6 h, l'autre cas : l'app dormait dans la poche (page cachée 130 s), chacun la rallume.
  wach: async () => { const sicht = (v) => Promise.all(geraete.map((g) => g.s.page.evaluate((x) => { Object.defineProperty(document, "visibilityState", { configurable: true, get: () => x }); Object.defineProperty(document, "hidden", { configurable: true, get: () => x === "hidden" }); document.dispatchEvent(new Event("visibilitychange")); if (x === "visible") window.dispatchEvent(new Event("focus")); }, v).catch(() => {})));
    await sicht("hidden"); await warte(130000); await messen("wach", () => sicht("visible"), geraete.length > 1 ? 60000 : 30000); },
};
const dazu = async (i) => { const s = await bank.sitzung({ person: `geraet-${i}`, breite: 390, planspiel: false, ruhig: 400 }); const g = { i, s }; horchen(g); geraete.push(g); };
await dazu(0); await geraete[0].s.ruhig(20000); await warte(5000); sag("solo");
for (const z of SZ) await szenen[z]();
for (let i = 1; i < N; i++) { const t = Date.now(); await dazu(i); if (i % 5 === 0 || i === 1) sag("appareil", i, Date.now() - t, "ms"); }
await warte(15000); sag("alle", geraete.length);
for (const z of SZ) await szenen[z]();
sag("FERTIG"); await bank.zu(); process.exit(0);
