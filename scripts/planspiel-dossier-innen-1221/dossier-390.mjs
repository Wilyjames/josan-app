// ============================================================
//  P-V2-DOSSIER-INNEN 1221 — BANC DE CAPTURE 390 px du lot L4 (clé planspiel:v2_dossier_innen_1221). Le banc de la carte
//  (scripts/planspiel-carte-1221/carte-390.mjs @4db629b9e0) avec SA scène (szene/, reprise telle quelle) : serveur vite local
//  (127.0.0.1) + paie servie par son nom seulement (scripts/paie-attrappe), carte read_from de prod relevée + clés du Planspiel
//  simulées AN (?alle=1). DONNÉES INVENTÉES. Toute requête hors 127.0.0.1 est coupée. Jamais le site prod. Rien n'est écrit
//  hors du dossier de captures.
//   · « vorher » : la clé du lot AUS ; « nachher » : la clé AN + les clés de lecture des écrans montés simulées AN.
//   · chaque vue relève aussi l'état de chaque partie (data-psdi-zustand) : monté / aus / leer / fehler.
//  Usage : node scripts/planspiel-dossier-innen-1221/dossier-390.mjs [--nur=id1,id2]
//  Sortie : docs/plan-1217/compte3/captures-planspiel-dossier-innen-1221/<id>.jpg + texte.json.
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const HIER = path.dirname(new URL(import.meta.url).pathname);
const DEPOT = path.resolve(HIER, "../..");
const ARG = Object.fromEntries(process.argv.slice(2).map((a) => { const m = /^--([a-z-]+)(?:=(.*))?$/.exec(a); return m ? [m[1], m[2] ?? true] : [a, true]; }));
// HÔTES L4 (21.12, autorisation du Chef, LISTE-BLOQUE-HOTES-1221) : --sortie=<dossier> ; --fix=<clé> ajoute la clé aux vues APRÈS,
// --praefix=<p> préfixe les noms des captures (« avant- » sans --fix, « apres- » avec).
const AUS = path.join(DEPOT, typeof ARG.sortie === "string" ? ARG.sortie : "docs/plan-1217/compte3/captures-planspiel-dossier-innen-1221");
const FIX = typeof ARG.fix === "string" && /^fix:[a-z0-9_]+$/.test(ARG.fix) ? ARG.fix : null;
const PRAEFIX = typeof ARG.praefix === "string" && /^[a-z-]+$/.test(ARG.praefix) ? ARG.praefix : "";
const SZENE = "scripts/planspiel-dossier-innen-1221/szene/carte.html";
const { TEILE, V2_DOSSIER_INNEN_SCHALTER } = await import(path.join(DEPOT, "src/modules/planspiel1215/host/dossierInnen1221.js"));

const LESE = [...new Set(TEILE.flatMap((t) => [...t.pflicht, ...t.dazu]))];
const VORHER = `p=chefin&alle=1&aus=${V2_DOSSIER_INNEN_SCHALTER}`;
const NACHHER = `p=chefin&alle=1&an=${[V2_DOSSIER_INNEN_SCHALTER, ...LESE, ...(FIX ? [FIX] : [])].join(",")}`;

async function oeffnen(browser, basis, query, tz) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: "light", timezoneId: tz, locale: "de-DE", hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const page = await ctx.newPage(); const fehler = [];
  page.on("pageerror", (e) => fehler.push(e.message.slice(0, 200)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
  await page.goto(`${basis}/${SZENE}?${query}`, { timeout: 180000 });
  await page.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 180000 });
  await page.click('[data-geste="planspiel-reiter-planspiel"]');
  await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 180000 });
  await page.waitForFunction(() => !!(window.PL_APP && window.PL_APP.innen), null, { timeout: 180000 });   // le moteur des intérieurs posé (après la lecture du carnet)
  await page.waitForTimeout(1500);
  const start = await page.$(".pl-start:not([hidden]) .pl-zu"); if (start) { await start.click(); await page.waitForTimeout(200); }
  return { ctx, page, fehler };
}
const ort = async (p, id) => {
  const ok = await p.evaluate((i) => { const g = document.querySelector(`.ps1215 .o[data-o="${i}"]`); if (!g) return false;
    for (const t of ["pointerdown", "pointerup"]) g.dispatchEvent(new PointerEvent(t, { bubbles: true, isPrimary: true })); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); return true; }, id);
  if (!ok) throw new Error(`lieu ${id} introuvable`);
  await p.waitForTimeout(2500); await p.waitForSelector(".pli", { timeout: 30000, state: "attached" });
};
const tuer = async (p) => { await p.click('[data-geste="planspiel-v2-dossier"]'); await p.waitForSelector("[data-psdi]", { timeout: 60000 }); await p.waitForTimeout(3500); };
const zu = (id) => async (p) => { await p.evaluate((i) => { const z = document.getElementById(`psdi-${i}`); if (z) z.scrollIntoView({ block: "start" }); }, id); await p.waitForTimeout(800); };
const zustaende = (p) => p.evaluate(() => Object.fromEntries([...document.querySelectorAll("[data-psdi-teil]")].map((s) => {
  const z = s.querySelector(":scope > [data-psdi-zustand], :scope [data-psdi-zustand]");
  const blatt = s.querySelector("[data-psdi-blatt]");
  return [s.getAttribute("data-psdi-teil"), z ? z.getAttribute("data-psdi-zustand") : blatt && blatt.childElementCount ? "montiert" : "?"];
})));

const VUES = [
  { id: "00-netz-vorher", titel: "AVANT (clé AUS) · Planspiel › Karte › « Netz der Abläufe » : pas de bouton « Dossier » (vaut pour les 9 parties)", query: VORHER,
    tun: async (p) => { await ort(p, "netz"); const n = await p.$$('[data-geste="planspiel-v2-dossier"]'); return `Dossier-Knöpfe: ${n.length}`; } },
  { id: "01-netz-nachher", titel: "APRÈS (clé AN) · « Netz der Abläufe » : bouton « Dossier » dans la barre", query: NACHHER,
    tun: async (p) => { await ort(p, "netz"); const n = await p.$$('[data-geste="planspiel-v2-dossier"]'); return `Dossier-Knöpfe: ${n.length}`; } },
  { id: "02-dossier-oben", titel: "APRÈS · « Netz der Abläufe › Dossier » : le niveau, ses 6 écrans (9 parties)", query: NACHHER,
    tun: async (p) => { await ort(p, "netz"); await tuer(p); return JSON.stringify(await zustaende(p)); } },
  ...TEILE.map((t, i) => ({ id: `${String(i + 3).padStart(2, "0")}-${t.id}`, titel: `APRÈS · « Netz der Abläufe › Dossier » › ${t.titel} (§${t.paragraphen.join(", §")})`, query: NACHHER, teil: t.id,
    tun: async (p) => { await ort(p, "netz"); await tuer(p); await zu(t.id)(p); return JSON.stringify((await zustaende(p))[t.id]); } })),
  { id: "09-zurueck", titel: "APRÈS · « Dossier » › Zurück : retour à « Netz der Abläufe »", query: NACHHER,
    tun: async (p) => { await ort(p, "netz"); await tuer(p); await p.click("[data-psdi] .pli-kopf .pli-kn"); await p.waitForTimeout(2000); return (await p.$("[data-psdi]")) ? "noch im Dossier" : "zurück im Netz"; } },
];

async function main() {
  fs.mkdirSync(AUS, { recursive: true });
  const { paieAttrappe } = await import(path.join(DEPOT, "scripts/paie-attrappe/vite-plugin.mjs"));
  const server = await createServer({ root: DEPOT, plugins: [paieAttrappe()], configFile: path.join(DEPOT, "vite.config.js"), server: { port: 0, host: "127.0.0.1" }, logLevel: "error", clearScreen: false });
  await server.listen();
  const basis = `http://127.0.0.1:${server.httpServer.address().port}`;
  const browser = await chromium.launch();
  const texte = {};
  const nur = typeof ARG.nur === "string" ? new Set(ARG.nur.split(",")) : null;
  const zonen = typeof ARG.tz === "string" ? ARG.tz.split(",") : ["Europe/Berlin", "UTC"];
  try {
    for (const tz of zonen) for (const v of VUES) {
      if (nur && !nur.has(v.id)) continue;
      const { ctx, page, fehler } = await oeffnen(browser, basis, v.query, tz);
      let ok = true, notiz = "";
      try { notiz = (await v.tun(page)) || ""; } catch (e) { ok = false; notiz = String(e.message).slice(0, 200); }
      await page.waitForTimeout(500);
      const bild = tz === "Europe/Berlin" ? `${PRAEFIX}${v.id}.jpg` : null;   // l'image : Berlin ; UTC : le texte seul (comparé)
      if (bild) await page.screenshot({ path: path.join(AUS, bild), type: "jpeg", quality: 60 });
      const text = await page.evaluate(() => { const x = document.querySelector(".pli"); return ((x || document.body).innerText || "").replace(/\s+/g, " ").trim().slice(0, 1500); });
      texte[`${PRAEFIX}${v.id}@${tz}`] = { titel: v.titel, ok, notiz, fehler, text };
      process.stderr.write(`${tz} ${v.id} : ${ok ? "ok" : "ÉCHEC"} ${notiz}\n`);
      await ctx.close();
    }
    const alt = PRAEFIX && fs.existsSync(path.join(AUS, "texte.json")) ? JSON.parse(fs.readFileSync(path.join(AUS, "texte.json"), "utf8")) : {};
    fs.writeFileSync(path.join(AUS, "texte.json"), JSON.stringify({ ...alt, ...texte }, null, 1) + "\n");
  } finally { await browser.close(); await server.close(); }
}
await main();
