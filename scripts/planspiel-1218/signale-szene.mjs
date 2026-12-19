// ============================================================
//  PLANSPIEL-2 · 19.12.2026 — RELEVÉ « TOUS LES SIGNALE VISIBLES » (ordre COORD) : chaque Signal de la ville (sig.*) a-t-il
//  sa maison sur la carte (PL.karte.haus), ouvre-t-il un intérieur (PL_APP.innen.was), l'intérieur Signale filtré sur SON
//  type touche-t-il exactement un objet (signaltyp:<type>), et suit-il le curseur KW (stand.kw = KW−1, KW, KW+1) ?
//  Chromium, scène du banc navigateur de l'hôte (DONNÉES INVENTÉES), clés des intérieurs AN. Rien n'est écrit, aucun clic d'écriture.
//  N.B. : les maisons sont des maisons du CANEVAS (p3-karte, viertelBauen) — les nœuds DOM `.o[data-o]` ne sont que les places.
//  Usage : node scripts/planspiel-1218/signale-szene.mjs [--profile=chefin,einsatzleiter,mitarbeiter] [--aus=<dossier>]
//  Sortie : <aus>/<profil>.json + <aus>/SIGNALE.md (défaut docs/plan-1217/signale-szene).
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const ARG = Object.fromEntries(process.argv.slice(2).map((a) => { const m = /^--([a-z-]+)(?:=(.*))?$/.exec(a); return m ? [m[1], m[2] ?? true] : [a, true]; }));
const SZENE = "/src/modules/planspiel1215/host/__tests__/browser/planspiel.html";
const PROFILE = (typeof ARG.profile === "string" ? ARG.profile : "chefin,einsatzleiter,mitarbeiter").split(",").map((s) => s.trim()).filter(Boolean);
const AUS = path.resolve(typeof ARG.aus === "string" ? ARG.aus : path.join(WURZEL, "docs/plan-1217/signale-szene"));

async function profilMessen(browser, basis, profil) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: "Europe/Berlin", locale: "de-DE" });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(e.message.slice(0, 200)));
  await page.route("**/*", (r) => (new URL(r.request().url()).hostname === "127.0.0.1" ? r.continue() : r.abort()));
  await page.goto(`${basis}${SZENE}?p=${encodeURIComponent(profil)}&an=1&bau=1&design=1&innen=1`, { timeout: 120000 });
  await page.waitForSelector('[data-anker="mein-zwilling"]', { timeout: 120000 });
  const reiter = await page.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 20000 }).then(() => true, () => false);
  if (!reiter) { await ctx.close(); return { profil, zeilen: [], fehler, ohnePlanspiel: true }; }
  await page.click('[data-geste="planspiel-reiter-planspiel"]');
  await page.waitForFunction(() => window.PL_BEREIT === true && window.PL_APP && window.PL_APP.innen && typeof window.PL_APP.innen.lesen === "function", null, { timeout: 120000 });
  await page.waitForTimeout(1200);
  const r = await page.evaluate(async () => {
    const A = window.PL_APP, I = A.innen, PL = window.PL;
    const iso = (d) => { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const w = (t.getUTCDay() + 6) % 7; t.setUTCDate(t.getUTCDate() - w + 3); const j = t.getUTCFullYear(); const e = new Date(Date.UTC(j, 0, 4)); return `${j}-W${String(1 + Math.round(((t - e) / 864e5 - 3 + ((e.getUTCDay() + 6) % 7)) / 7)).padStart(2, "0")}`; };
    const bw = PL && typeof PL.bauWoche === "function" ? PL.bauWoche() : null;
    const kw0 = typeof bw === "string" && /^\d{4}-W\d{2}$/.test(bw) ? bw : iso(new Date());
    const plus = (kw, n) => { const [j, w] = kw.split("-W").map(Number); const d = new Date(Date.UTC(j, 0, 4)); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7) + (w - 1 + n) * 7); return iso(new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())); };
    const KWS = [plus(kw0, -1), kw0, plus(kw0, 1)];
    // le même appariement que InnenAnsicht#trifft (objet : id = élément, ou se termine par « :<nu> »)
    const trifft = (f, x) => { const el = f && typeof f.element === "string" ? f.element : null; if (!el) return false; const n = el.replace(/^[a-z0-9]+\./, ""); return x.id === el || x.id === `element:${el}` || String(x.id || "").endsWith(`:${n}`); };
    const ids = (PL.ids ? PL.ids() : []).filter((id) => /^sig\./.test(id)).sort();
    const zeilen = [];
    for (const id of ids) {
      let w = null; try { w = I.was(id); } catch { w = null; }
      const haus = Boolean(PL.karte && typeof PL.karte.haus === "function" && PL.karte.haus(id));
      const z = { id, haus, oeffnet: !w ? "rien" : w.art, kein: w && w.art === "kein" ? w.text : null, je: {} };
      if (w && w.art === "innen") {
        for (const kw of KWS) {
          A._innenKw = kw;
          let x = null; try { x = await I.lesen(w.ref); } catch (e) { x = { art: "fehler", text: String(e && e.message) }; }
          const m = x && x.modell;
          z.domaene = x && x.domaene || null; z.anker = x && x.anker || null; z.filter = x && x.filter || null;
          const objekte = m && Array.isArray(m.objekte) ? m.objekte : [];
          z.je[kw] = { art: x ? x.art : null, standKw: m && m.stand ? (m.stand.kw ?? null) : null,
            treffer: z.anker === "objekte" ? objekte.filter((o) => trifft(z.filter, o)).map((o) => o.id) : null };
        }
        z.folgtKw = KWS.every((kw) => z.je[kw] && z.je[kw].standKw === kw);
      }
      zeilen.push(z);
    }
    return { kw: KWS, zeilen };
  });
  await ctx.close();
  return { profil, ...r, fehler };
}

fs.mkdirSync(AUS, { recursive: true });
const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const alle = [];
try {
  for (const p of PROFILE) { const r = await profilMessen(browser, basis, p); alle.push(r); fs.writeFileSync(path.join(AUS, `${p}.json`), JSON.stringify(r, null, 1) + "\n"); }
} finally { await browser.close(); await server.close(); }

const md = ["# Signale der Stadt — Relevé Chromium (PLANSPIEL-2, 19.12.2026)", "",
  "Erzeugt von `scripts/planspiel-1218/signale-szene.mjs` (Szene des Browser-Bancs, ERFUNDENE Daten, Schlüssel der Innenansichten AN). Nichts geschrieben.", "",
  "| Profil | sig.* | mit Haus | öffnet Innen | kein Inneres | Signale auf eigenen Typ (1 Treffer) | folgt KW | verweigert | Seitenfehler |", "|---|---|---|---|---|---|---|---|---|"];
for (const r of alle) {
  if (r.ohnePlanspiel) { md.push(`| ${r.profil} | — | — | — | — | — | — | — | Planspiel nicht offen |`); continue; }
  const Z = r.zeilen, innen = Z.filter((z) => z.oeffnet === "innen");
  const eigen = innen.filter((z) => z.domaene === "signale" && z.anker === "objekte" && Object.values(z.je).every((j) => j.art === "innen" && j.treffer && j.treffer.length === 1));
  const verw = innen.filter((z) => Object.values(z.je).some((j) => j.art === "verweigert"));
  md.push(`| ${r.profil} | ${Z.length} | ${Z.filter((z) => z.haus).length} | ${innen.length} | ${Z.filter((z) => z.oeffnet === "kein").length} | ${eigen.length} | ${innen.filter((z) => z.folgtKw).length} | ${verw.length} | ${r.fehler.length} |`);
}
md.push("", "KW gemessen : " + (alle.find((r) => r.kw) || {}).kw?.join(" · "), "", "## Je Signal (Profil chefin)", "", "| Element | Haus | öffnet | Innen | Filter | Treffer | folgt KW |", "|---|---|---|---|---|---|---|");
const c = alle.find((r) => r.profil === "chefin" && !r.ohnePlanspiel);
for (const z of c ? c.zeilen : []) {
  const j = Object.values(z.je)[1] || {};
  md.push(`| ${z.id} | ${z.haus ? "ja" : "nein"} | ${z.oeffnet === "kein" ? z.kein : z.oeffnet} | ${z.domaene ? `${z.domaene} · ${z.anker}` : "—"} | ${z.filter ? (z.filter.code || z.filter.titel || "") : "—"} | ${j.treffer ? j.treffer.join(", ") : "—"} | ${z.oeffnet === "innen" ? (z.folgtKw ? "ja" : "nein") : "—"} |`);
}
fs.writeFileSync(path.join(AUS, "SIGNALE.md"), md.join("\n") + "\n");
console.log(md.slice(0, 4 + alle.length + 2).join("\n"));
