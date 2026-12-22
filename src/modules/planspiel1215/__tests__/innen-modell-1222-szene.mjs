// C2-PS-INTERIEURS-3 · 22.12.2026 — l'Einsatzleitung (planspiel:innen_modell_1222) dessinée seule dans Chromium, avec la
// feuille de la ville, sur la semaine INVENTÉE (_szene1222.js) : les captures du Chef et le contrôle clavier / largeur / mouvement.
//   node src/modules/planspiel1215/__tests__/innen-modell-1222-szene.mjs --tmp <dir de travail> [--bilder docs/captures/interieurs-1222]
// Sortie 0 = tout tient. Aucun réseau hors 127.0.0.1.
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { chromium } from "playwright"; import { build } from "vite";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const HIER = path.dirname(fileURLToPath(import.meta.url)), W = path.resolve(HIER, ".."), DEPOT = path.resolve(W, "../../.."), TMP = path.resolve(arg("tmp", "/tmp/innen-modell-1222")), B = arg("bilder", null) && path.resolve(arg("bilder"));
fs.mkdirSync(TMP, { recursive: true }); if (B) fs.mkdirSync(B, { recursive: true });
fs.writeFileSync(path.join(TMP, "entry.jsx"), `import React from "react"; import { createRoot } from "react-dom/client";
import V from "${W}/lesen/innen/modell1222/bild/Ansicht.jsx"; import { basis, freigabe, mitEinweisung, modell } from "${W}/lesen/innen/modell1222/__tests__/_szene.js"; import { einsatzleitungModell } from "${W}/lesen/innen/modell1222/einsatzleitung.js"; import { nachbarn } from "${W}/lesen/innen/modell1222/register.js";
import { SCHICHT_CSS } from "${W}/host/innenSchicht.jsx"; import { PS_CSS } from "${W}/host/planspiel.gen.js";
const M = einsatzleitungModell(await modell({ basisWert: { ...basis(), weeks: [mitEinweisung()], diagnose: [] }, freigabe })), d = document.createElement("style"); d.textContent = PS_CSS + SCHICHT_CSS; document.head.append(d);
createRoot(document.getElementById("w")).render(<div className="pli" data-thema="dunkel"><div className="pli-rumpf"><V innen={{ modell1222: { ...M, ort: { schluessel: "profil:einsatzleiter", titel: "Einsatzleitung", ...nachbarn("profil", "einsatzleiter") } } }} pfad={[{ titel: "Stadt", ziel: "stadt" }, { titel: "Einsatzleitung" }]} onZiel={() => {}} onZurueck={() => {}} thema="dunkel" /></div></div>);`);
const nm = (n) => path.join(DEPOT, "node_modules", n);
await build({ configFile: false, logLevel: "error", root: TMP, resolve: { alias: { react: nm("react"), "react-dom": nm("react-dom") } }, define: { "process.env.NODE_ENV": '"production"', "import.meta.env.VITE_SUPABASE_URL": '"https://x.invalid"', "import.meta.env.VITE_SUPABASE_ANON_KEY": '"x"' },
  build: { target: "esnext", outDir: path.join(TMP, "out"), emptyOutDir: true, minify: false, rollupOptions: { input: path.join(TMP, "entry.jsx"), output: { entryFileNames: "e.js", format: "es" }, preserveEntrySignatures: false } } });
const srv = http.createServer((q, a) => { const f = path.join(TMP, "out", path.normalize(q.url.split("?")[0])); if (f.endsWith(".js") && fs.existsSync(f)) { a.setHeader("content-type", "text/javascript"); a.end(fs.readFileSync(f)); return; } a.setHeader("content-type", "text/html");
  a.end('<!doctype html><html lang=de><meta charset=utf-8><meta name=viewport content="width=device-width"><style>html,body{margin:0;height:100%;background:#08121B}.ps1215{--jf:Inter,system-ui,sans-serif;position:relative;height:100vh}</style><div class=ps1215 id=w></div><script type=module src=/e.js></script>'); });
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
const url = `http://127.0.0.1:${srv.address().port}/`, br = await chromium.launch(); let rot = 0;
const punkt = (n, ok, was = "") => { if (!ok) rot++; console.log(`${ok ? "ok  " : "ROT "} ${n} ${was}`); };
await Promise.all([1440, 390].map(async (w) => {
  const tel = w < 500, hoehe = tel ? 844 : 1000, p = await br.newPage({ viewport: { width: w, height: hoehe }, deviceScaleFactor: 2, reducedMotion: tel ? "reduce" : "no-preference" }), fehler = [];
  p.on("pageerror", (e) => fehler.push(e.message)); p.on("console", (m) => { if (m.type() === "error" && !/favicon|404/.test(m.text())) fehler.push(m.text().slice(0, 160)); });
  await p.goto(url); await p.waitForSelector(".gb-schild", { state: "attached", timeout: 10000 }).catch(() => { throw new Error("nicht gezeichnet: " + fehler.join(" | ")); }); await p.waitForTimeout(300);
  const bild = async (n, ganz) => { if (!B) return; if (ganz) { const h = await p.evaluate(() => document.querySelector(".pli-rumpf").scrollHeight); await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(150); } await p.screenshot({ path: path.join(B, `einsatzleitung-${n}-${w}.png`) }); if (ganz) await p.setViewportSize({ width: w, height: hoehe }); };
  const wer = () => p.evaluate(() => ({ fokus: document.activeElement.getAttribute("data-oid"), fiche: (document.querySelector("[data-el-fiche]") || { dataset: {} }).dataset.elFiche || null, inFiche: !!document.activeElement.closest(".el-fiche") }));
  await p.waitForTimeout(800);
  punkt(`${w} kein Überlauf der Seite`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector(".pli-rumpf").scrollWidth <= document.querySelector(".pli-rumpf").clientWidth));
  await bild("haus", !tel);
  const stoss = () => p.evaluate(() => { const l = [...document.querySelectorAll(".gb-schild,.gb-raum,.gb-tor")].map((e) => [e.textContent.slice(0, 24), e.getBoundingClientRect()]), aus = []; l.forEach(([a, x], i) => l.slice(i + 1).forEach(([b, y]) => { const w = Math.min(x.right, y.right) - Math.max(x.left, y.left), h = Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top); if (w > 2 && h > 2) aus.push(`${a} x ${b} ${Math.round(w)}/${Math.round(h)}`); })); return aus; });
  const st = await stoss(); punkt(`${w} kein Schild verdeckt ein anderes`, !st.length, st.join(" | "));
  const verdeckt = () => p.evaluate(() => { const l = [...document.querySelectorAll(".gb-schild")].map((e) => [e.dataset.oid, e.getBoundingClientRect()]), aus = []; for (const g of document.querySelectorAll(".gb-ding")) { const r = g.querySelector(".gb-ring").getBoundingClientRect(), mx = (r.left + r.right) / 2, my = (r.top + r.bottom) / 2; for (const [id, b] of l) if (id !== g.dataset.ding && b.left < mx + 18 && b.right > mx - 18 && b.top < my - 4 && b.bottom > my - 30) aus.push(`${id} vor ${g.dataset.ding}`); } return aus; });
  const vd = await verdeckt(); punkt(`${w} kein Schild steht vor einem Gegenstand`, !vd.length, vd.join(" | "));
  if (tel) punkt(`${w} ohne Bewegung (reduced-motion)`, await p.evaluate(() => document.getAnimations().length === 0));
  else {   // au clavier seul, le long du chemin
    await p.focus('.gb-raum[data-oid="bedarf"]'); await p.keyboard.press("ArrowDown"); await p.waitForTimeout(80); punkt(`${w} Pfeil runter: nächster Raum`, (await wer()).fokus === "besetzung", JSON.stringify(await wer()));
    await p.keyboard.press("ArrowRight"); await p.waitForTimeout(80); const a = (await wer()).fokus; await p.keyboard.press("ArrowRight"); await p.waitForTimeout(80); punkt(`${w} Pfeil rechts: zum nächsten auf dem Weg`, a && (await wer()).fokus !== a, a);
  }
  await p.focus('.gb-schild[data-oid="schicht:1-3"]'); await p.keyboard.press("Enter"); await p.waitForTimeout(120); let x = await wer(); punkt(`${w} Enter öffnet die Karte, der Fokus geht hinein`, x.fiche === "schicht:1-3" && x.inFiche, JSON.stringify(x));
  await p.keyboard.press("Escape"); await p.waitForTimeout(120); x = await wer(); punkt(`${w} Escape schließt, der Fokus kommt zurück`, !x.fiche && x.fokus === "schicht:1-3", JSON.stringify(x)); await p.keyboard.press("Enter"); await p.waitForTimeout(500);
  punkt(`${w} die Schicht zeigt ihre Verbindungen`, await p.evaluate(() => document.querySelectorAll(".gb-linie").length >= 2));
  await bild("schicht", !tel);
  // audit du Chef : porte = cause et rôle ; remplaçant depuis la Schicht, réponses reçues, conditions restantes ; au téléphone l'action au pouce
  const tueren = await p.evaluate(() => [...document.querySelectorAll(".gb-tuer")].map((e) => e.textContent)); punkt(`${w} jede geschlossene Tür sagt Grund und wer sie öffnet`, tueren.length === 3 && tueren.every((t) => /Tür zu: .+öffnet: (Einsatzleitung|Fuhrpark)/.test(t)), tueren.join(" | "));
  if (tel) { const d = await p.evaluate(() => { const b = document.querySelector("[data-ersatz]").getBoundingClientRect(), f = document.querySelector(".gb-rahmen"), F = f.getBoundingClientRect(), g = document.querySelector('.gb-ding[data-ding="schicht:1-3"] .gb-ring').getBoundingClientRect(), oben = document.elementFromPoint((b.left + b.right) / 2, (b.top + b.bottom) / 2); return { y: b.top, u: b.bottom, h: b.height, frei: !!oben.closest("[data-ersatz]"), kurz: document.querySelector(".el-fiche").hasAttribute("data-kurz"), objekt: g.top >= F.top && g.bottom <= F.bottom && g.left >= F.left && g.right <= F.right, quer: f.scrollWidth - f.clientWidth }; });
    punkt(`${w} Karte eingeklappt, Handlung in Reichweite des Daumens, der Ort im Blick, kein Querziehen`, d.kurz && d.y > 422 && d.u < 844 && d.h >= 44 && d.frei && d.objekt && d.quer <= 1, JSON.stringify(d)); }
  await p.locator("[data-ersatz]").click(); await p.waitForTimeout(250);
  const ers = await p.evaluate(() => { const e = document.querySelector(".el-ersatz"); return e ? e.textContent : ""; }); punkt(`${w} Ersatz suchen: wer kann, wer hat geantwortet, was bleibt offen`, /Wer kann einspringen\?/.test(ers) && /Laut Plan frei: \d/.test(ers) && /Bisherige Antworten.+(zugesagt|abwesend)/.test(ers) && /Danach noch offen/.test(ers), ers.slice(0, 160)); await bild("ersatz", !tel);
  if (tel) { await p.locator(".el-klapp").click(); await p.waitForTimeout(150); punkt(`${w} die Karte klappt auf und wieder zu`, await p.evaluate(async () => { const f = () => document.querySelector(".el-fiche").textContent.includes("Was ist geplant?"), a = f(); document.querySelector(".el-klapp").click(); await new Promise((x) => setTimeout(x, 100)); return a && !f(); })); }
  await p.locator(".el-zu").click(); await p.waitForTimeout(150); await p.locator('.gb-gruppe').last().click(); await p.waitForTimeout(400); punkt(`${w} der Raum öffnet sich ganz`, await p.evaluate(() => document.querySelectorAll(".gb-schild").length) > 12); await bild("raum", !tel);
  punkt(`${w} keine Fehler`, !fehler.length, fehler.join(" | ")); await p.close();
}));
await br.close(); srv.close(); process.exit(rot ? 1 : 0);
