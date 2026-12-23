// C2-NICHT-GELESEN · 23.12.2026 — EINE QUELLE FÄLLT, WÄHREND DIE STADT OFFEN IST : l'app montée, monde inventé, vrais Teile.
//  Pour chaque source : ① ouverte, elle tombe → la page dit LAQUELLE, garde l'ancienne valeur avec son heure, puis revient seule ;
//  ② elle est tombée dès la première ouverture → jamais un 0 à sa place, puis la ville vient seule.
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/ausfall-app.mjs --dist <dist> --karte <CLES.tsv> [--breiten 1440,390] [--bilder d]
import fs from "node:fs"; import path from "node:path"; import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const bank = await bankStarten({ karte: arg("karte"), an: ["planspiel:fassung_1223", "planspiel:innen_modell_1222", "fix:v2_fahrzeug_kette_1223"], dist: arg("dist") }), db = bank.db;
let rot = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${d}` : ""}`); if (!w) rot++; return w; }, warte = (ms) => new Promise((r) => setTimeout(r, ms)), K = '[data-geste="planspiel-reiter-planspiel"]';
const bis = async (f, max) => { const t = Date.now(); while (Date.now() - t < max) { const x = await f().catch(() => null); if (x) return x; await warte(150); } return null; };
const stadt = async (p) => { for (const f of p.frames()) if (/\/stadt\.html/.test(f.url())) try { if (await f.evaluate(() => window.FERTIG === 1 && window.frameElement.className === "")) return f; } catch { /* il part */ } return null; };
// ce que la page dit : le bandeau, les nombres du haut, et la fenêtre « Woher kommen die Daten? »
const lies = async (p) => { const f = await stadt(p); return f && f.evaluate(() => { const t = (x) => (x ? x.innerText.replace(/\s+/g, " ").trim() : ""), z = {}; for (const w of document.querySelectorAll("#werte .wert")) z[t(w.querySelector("small"))] = t(w.querySelector("b")); return { band: t(document.getElementById("zband")), werte: z, ng: ((window.parent.PSBUEHNE.meta(window) || {}).ng || []).filter((y) => !/wird /.test(y.grund || "")).map((y) => y.was) }; }); };
const fenster = async (p) => { const f = await stadt(p); return f && f.evaluate(async () => { document.querySelector('[data-do="dstand"]').click(); await new Promise((r) => setTimeout(r, 500)); const d = document.getElementById("fenster"), t = d.innerText.replace(/\s+/g, " "); d.close && d.close(); return t; }); };
const sitzung = async (breite, vor) => { const s = await bank.sitzung({ drole: "chefin", breite, planspiel: false, skala: arg("bilder") ? 2 : 1 }); s.wo = vor || null;
  await s.ctx.route(/\/rest\/v1\//, (r) => { const q = r.request(), x = decodeURIComponent(q.url()) + " " + (q.postData() || ""); if (s.wo && s.wo.test(x)) { s.weg = (s.weg || 0) + 1; return r.fulfill({ status: 503, headers: { "content-type": "application/json", "access-control-allow-origin": "*" }, body: '{"message":"Störung (Bank)"}' }); } return r.fallback(); });
  await s.geh("/mein_zwilling"); await s.page.waitForSelector(K, { timeout: 60000 }); await s.ruhig(8000); await s.page.mouse.click(2, 2); await warte(3000); return s; };
const alles = (p) => p.evaluate(() => { dispatchEvent(new Event("offline")); dispatchEvent(new Event("online")); });   // l'app relit tout, comme au retour du réseau
const bild = async (p, n) => { if (arg("bilder")) { fs.mkdirSync(arg("bilder"), { recursive: true }); await p.screenshot({ path: path.join(arg("bilder"), n + ".jpg"), type: "jpeg", quality: 70 }); } };
const QUELLEN = [["Finanzen", /app_state\?.*state:finanzen/, "Finanzen"], ["Stufen der Abläufe", /rpc\/zwilling_ablauf_stufen_lesen/, "Stufen der Abläufe"], ["Büro", /rpc\/zwilling_buero_offen_lesen/, "offene Aufgaben des Büros"]];
for (const breite of String(arg("breiten", "1440,390")).split(",").map(Number)) {
  console.log(`——— ${breite}`); await db.query("delete from public.planspiel_fassung"); let s = await sitzung(breite), p = s.page; await p.click(K);
  // l'app mesure elle-même et range ses faits environ 50 s après l'ouverture (monde inventé, vide au départ) : la base d'abord au repos, puis les nombres à comparer
  const ganz = () => bis(async () => { const x = await lies(p); return x && /Direkt|Live/.test(x.band) && !/nicht gelesen|wird gelesen/.test(x.band) && !/läuft|wird gelesen/.test(JSON.stringify(x.werte)) && x; }, 120000); await ganz(); await warte(60000); await alles(p); await warte(15000); const gut = await ganz(); ok("offen, alles gelesen", !!gut, gut ? gut.band : JSON.stringify(await lies(p)));
  if (gut) for (const [name, re, wort] of QUELLEN) {
    s.weg = 0; s.wo = re; await alles(p); const a = await bis(async () => { const x = await lies(p); return x && (x.ng.length || /nicht gelesen/.test(x.band)) && x; }, 60000), w = a ? await fenster(p) : ""; await bild(p, `${breite}-${name}`);
    ok(`${name} fällt: der Host meldet sie`, !!a && a.ng.length > 0, a ? a.ng.join(", ") : `${s.weg} Absagen`); ok(`${name} fällt: das Band der Seite sagt es`, !!a && /nicht gelesen/.test(a.band), a ? a.band : `${s.weg} Absagen ; ${JSON.stringify(await lies(p))}`); if (!a) { s.wo = null; continue; }
    ok(`${name}: im Fenster steht welche, mit der Uhrzeit des alten Stands`, w.includes(wort) && /Du siehst dort den Stand von \d\d:\d\d/.test(w.replace(/\d\d\.\d\d\.\d{4}, /g, "")), w.slice(w.indexOf("Nicht gelesen"), w.indexOf("Nicht gelesen") + 260));
    ok(`${name}: kein Wert springt auf 0, der alte bleibt stehen`, Object.entries(a.werte).every(([k, v]) => v === gut.werte[k] || (k === "Gefährdet" && /läuft/.test(v))), JSON.stringify(a.werte));
    s.wo = null; const t = Date.now(), z = await bis(async () => { const x = await lies(p); return x && !x.ng.length && !/nicht gelesen/.test(x.band) && x; }, 90000); ok(`${name}: kommt von selbst zurück`, !!z, `${Math.round((Date.now() - t) / 1000)} s · ${z ? z.band : (await lies(p)).band}`);
  }
  await s.zu();
  for (const [name, re, wort, neben] of [...QUELLEN.slice(1), ["Auditmappen", /app_state\?.*state:auditmappen/, "Auditmappen", 1], ["Fotos", /app_state\?.*state:baustellenfotos/, "Fotos der Baustellen", 1]]) {
    await db.query("delete from public.planspiel_fassung"); s = await sitzung(breite, re); p = s.page; await p.click(K); await bis(async () => lies(p), 60000); await warte(12000); const a = await lies(p); if (neben) ok(`${name}: eine Nebensache verdeckt die Karte nicht`, !!a); const h = await p.evaluate(() => { const x = document.querySelector(".pfh"); return x ? x.innerText.replace(/\s+/g, " ").slice(0, 200) : ""; }), w = a ? await fenster(p) : ""; await bild(p, `${breite}-erst-${name}`);
    ok(`${name} fehlt schon beim ersten Öffnen: genannt oder noch zu, nie eine 0`, a ? /nicht gelesen|wird gelesen/.test(a.band) && w.includes(wort) && Object.entries(a.werte).every(([k, v]) => !gut || v === gut.werte[k] || !/^0\b/.test(v)) : /gelesen|Server|lädt|Lesung/i.test(h), a ? a.band + " · " + JSON.stringify(a.werte) + " · " + w.slice(w.indexOf("Nicht gelesen"), w.indexOf("Nicht gelesen") + 200) : h);
    s.wo = null; const z = await bis(async () => { const x = await lies(p); return x && /Direkt|Live/.test(x.band) && !/nicht gelesen|wird gelesen/.test(x.band) && x; }, 120000); ok(`${name}: danach alles da, dieselben Zahlen`, !!z && (!gut || JSON.stringify(Object.keys(z.werte)) === JSON.stringify(Object.keys(gut.werte))), z ? z.band : JSON.stringify(await lies(p))); await s.zu();
  }
}
await bank.zu(); console.log(rot ? `${rot} ROT` : "TOUT OK"); process.exit(rot ? 1 : 0);
