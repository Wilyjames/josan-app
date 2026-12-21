// V2-MZ · COMPAT-IOS n° 1 (audit QUELLEN, docs/plan-1217/audit/COMPAT-IOS.md), 18.12.2026.
// `src/lib/pdfjsLaden.js` chargeait le worker legacy de pdf.js par `?url` : copié TEL QUEL, il porte un bloc `static {}`
// (Safari 16.4) → sur iOS 15.0–16.3 le worker ne se lit pas, le « fake worker » importe le même fichier : lecture des
// tickets de carburant PDF et aperçu des documents tombent. Correctif : `?worker&url` (le worker passe par le bundler,
// cible safari14 de vite.config.js).
// Ce banc construit DEUX fois une page minimale autour du VRAI pdfjsLaden.js (même cible que l'app) :
//   AVANT = la même source avec l'ancien `?url`, APRÈS = la source du dépôt. Puis :
//   ① scan (acorn, scripts/quellen-1218/compat-ios.mjs) : AVANT ≥ 1 `static {}` dans le worker, APRÈS 0 ;
//   ② Chromium ouvre un VRAI PDF (ticket d'exemple fabriqué ici, aucune donnée réelle) et lit le texte par le vrai
//      worker : AVANT et APRÈS rendent le même texte, sans « fake worker » ni erreur de page.
// Sans Chromium, ② le dit et se tait (comme les autres bancs navigateur de la maison).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import process from "node:process";
import { pruefen } from "../../../scripts/quellen-1218/compat-ios.mjs";

const WURZEL = process.cwd();
const LADEN = path.join(WURZEL, "src/lib/pdfjsLaden.js");
const NEU = 'pdf.worker.min.mjs?worker&url"';
const ALT = 'pdf.worker.min.mjs?url"';

/** La cible JS de l'app, lue dans vite.config.js (pas recopiée : si elle change, le banc suit). */
function appZiel() {
  const m = fs.readFileSync(path.join(WURZEL, "vite.config.js"), "utf8").match(/^\s*target:\s*(\[[^\]]*\])/m);
  return JSON.parse(m[1].replace(/'/g, '"'));
}

/** Un ticket d'exemple, PDF 1.4 valide (xref calculée), texte inventé. */
function beispielTicket() {
  const zeilen = ["TANKBELEG BEISPIEL", "Diesel 42,17 l", "Betrag 71,23 EUR", "Station Musterstrasse 1"];
  const strom = "BT /F1 14 Tf 50 750 Td 18 TL " + zeilen.map((z, i) => (i ? "T* " : "") + `(${z}) Tj`).join(" ") + " ET";
  const obj = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${strom.length} >>\nstream\n${strom}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
  ];
  let s = "%PDF-1.4\n";
  const off = [];
  obj.forEach((o, i) => { off.push(s.length); s += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const x = s.length;
  s += `xref\n0 ${obj.length + 1}\n0000000000 65535 f \n` + off.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("");
  s += `trailer\n<< /Size ${obj.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF\n`;
  return { bytes: Buffer.from(s, "latin1"), zeilen };
}

const EINSTIEG = `import { pdfjsLaden } from ${JSON.stringify(LADEN)};
window.lesen = async (b64) => {
  const roh = atob(b64); const data = new Uint8Array(roh.length); for (let i = 0; i < roh.length; i++) data[i] = roh.charCodeAt(i);
  const pdfjs = await pdfjsLaden();
  const aufgabe = pdfjs.getDocument({ data });
  const doc = await aufgabe.promise;
  const seite = await doc.getPage(1);
  const inhalt = await seite.getTextContent();
  const worker = pdfjs.GlobalWorkerOptions.workerSrc;
  const seiten = doc.numPages;
  await aufgabe.destroy();
  return { text: inhalt.items.map((t) => t.str).filter(Boolean), seiten, worker };
};
window.bereit = true;
`;

async function bauen(variante) {
  const { build } = await import("vite");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `pdf-ios-${variante}-`));
  const ein = path.join(dir, "ein");
  fs.mkdirSync(ein);
  fs.writeFileSync(path.join(ein, "einstieg.js"), EINSTIEG);
  fs.writeFileSync(path.join(ein, "index.html"), `<!doctype html><html><head><meta charset="utf-8"></head><body><script type="module" src="./einstieg.js"></script></body></html>`);
  const alt = {
    name: "pdf-ios-alt",
    enforce: "pre",
    transform(code, id) {
      if (variante !== "avant" || id.split("?")[0] !== LADEN) return null;
      if (!code.includes(NEU)) throw new Error("pdfjsLaden.js : la ligne ?worker&url a disparu");
      return { code: code.split(NEU).join(ALT), map: null };
    },
  };
  await build({
    configFile: false, root: ein, logLevel: "silent", plugins: [alt],
    resolve: { alias: [] }, server: { fs: { allow: [WURZEL] } },
    build: { target: appZiel(), outDir: path.join(dir, "dist"), emptyOutDir: true, minify: true, reportCompressedSize: false },
  });
  return path.join(dir, "dist");
}

function bedienen(dist) {
  const typ = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript" };
  const srv = http.createServer((q, a) => {
    const f = path.join(dist, decodeURIComponent(q.url.split("?")[0]) === "/" ? "index.html" : decodeURIComponent(q.url.split("?")[0]));
    if (!f.startsWith(dist) || !fs.existsSync(f)) { a.writeHead(404); a.end(); return; }
    a.writeHead(200, { "content-type": typ[path.extname(f)] || "application/octet-stream" });
    a.end(fs.readFileSync(f));
  });
  return new Promise((r) => srv.listen(0, "127.0.0.1", () => r(srv)));
}

const syntaxImWorker = (dist) => pruefen(dist).befunde.filter((b) => /^pdf\.worker/.test(b.datei) && (b.art === "syntaxe" || b.art === "parse"));

let avant, apres;
const ordner = [];
beforeAll(async () => {
  avant = await bauen("avant"); ordner.push(path.dirname(avant));
  apres = await bauen("apres"); ordner.push(path.dirname(apres));
}, 300000);
afterAll(() => { for (const d of ordner) fs.rmSync(d, { recursive: true, force: true }); });

describe("COMPAT-IOS n° 1 · le worker de pdf.js passe par la cible safari14", () => {
  it("la source charge le worker par ?worker&url (plus jamais ?url tel quel)", () => {
    const code = fs.readFileSync(LADEN, "utf8").replace(/\/\/.*$/gm, "");
    expect(code).toContain(NEU);
    expect(code).not.toContain(ALT);
  });

  it("① scan : AVANT le worker porte `static {}` ; APRÈS 0 forme qui jette au parse", () => {
    const a = syntaxImWorker(avant), b = syntaxImWorker(apres);
    expect(a.some((x) => /^bloc static \{\}/.test(x.form)), "contre-épreuve : l'ancien ?url copie le worker tel quel").toBe(true);
    expect(b.map((x) => `${x.datei} · ${x.form}`)).toEqual([]);
    const w = fs.readdirSync(path.join(apres, "assets")).filter((n) => /^pdf\.worker/.test(n)).map((n) => fs.readFileSync(path.join(apres, "assets", n), "utf8")).join("\n");
    expect(w.length, "le worker est bien émis").toBeGreaterThan(500000);
    expect(w).toMatch(/pdfjsWorker/);
  });

  it("② Chromium : le même ticket PDF se lit pareil AVANT et APRÈS, par le vrai worker", async () => {
    let chromium;
    try { ({ chromium } = await import("playwright")); } catch { console.warn("[pdf-ios] Playwright absent : ② non joué"); return; }
    const pfad = [process.env.CHROME_PATH].find((p) => p && fs.existsSync(p));
    let browser;
    try { browser = await chromium.launch({ ...(pfad ? { executablePath: pfad } : {}), args: ["--headless", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"] }); }
    catch (e) { console.warn(`[pdf-ios] Chromium absent : ② non joué (${String(e.message).split("\n")[0]})`); return; }
    const { bytes, zeilen } = beispielTicket();
    const lesen = async (dist) => {
      const srv = await bedienen(dist);
      try {
        const page = await browser.newPage();
        const meldungen = [], fehler = [];
        page.on("console", (m) => meldungen.push(m.text()));
        page.on("pageerror", (e) => fehler.push(String(e && e.message)));
        await page.goto(`http://127.0.0.1:${srv.address().port}/`);
        await page.waitForFunction(() => window.bereit === true);
        const r = await page.evaluate((b64) => window.lesen(b64), bytes.toString("base64"));
        await page.close();
        return { ...r, meldungen, fehler };
      } finally { srv.close(); }
    };
    try {
      const a = await lesen(avant), b = await lesen(apres);
      expect(a.text).toEqual(zeilen);
      expect(b.text).toEqual(a.text);
      expect(b.seiten).toBe(1);
      expect(b.worker).toMatch(/^\/assets\/pdf\.worker\.min-[\w-]+\.js$/);
      for (const r of [a, b]) {
        expect(r.fehler).toEqual([]);
        expect(r.meldungen.filter((m) => /fake worker|Setting up fake/i.test(m)), "le vrai worker, pas le repli").toEqual([]);
      }
    } finally { await browser.close(); }
  }, 120000);
});
