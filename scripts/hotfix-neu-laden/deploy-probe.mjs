// ============================================================
//  HOTFIX NEU-LADEN · 11.11.2026 — SONDE NAVIGATEUR : UN DÉPLOIEMENT SOUS UNE PAGE OUVERTE.
//
//  Deux builds de la fixture (le fichier de l'écran à la demande change de nom), servis en
//  local sur 127.0.0.1 comme un SPA (un /assets inconnu → index.html en text/html, comme
//  l'hébergeur). La page s'ouvre sur le build 1, le « déploiement » bascule sur le build 2,
//  puis on ouvre l'écran jamais visité :
//   A · après un CLIC : la page doit se recharger seule et montrer l'écran du build 2, sans
//       jamais afficher « Neue Version verfügbar » ;
//   B · un champ texte a le focus avec une valeur : PAS de rechargement tant qu'il l'a, ni
//       après le blur tant que le texte tapé reste dans la page (entwurfLiegt, rev-pwa D1) ;
//       au changement de vue (le champ quitte la page), le rechargement part seul ;
//   C · le chunk manque encore après le rechargement automatique (build cassé) : le texte
//       et son bouton, et une seule recharge (pas de boucle).
//  Code : 0 vert ; 1 rouge ; 2 banc cassé. Réseau : seulement 127.0.0.1.
//  node scripts/hotfix-neu-laden/deploy-probe.mjs
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { build } from "vite";
import react from "@vitejs/plugin-react";
import { chromium } from "../lib/playwright-garde.mjs";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HIER, "fixture");
const TMP = fs.mkdtempSync(path.join(process.env.BANK_TMP || os.tmpdir(), "neu-laden-"));
const kaputt = (w, e) => { console.error(`BANK KAPUTT (${w}): ${e && e.message ? e.message : e}`); process.exit(2); };
const warten = (ms) => new Promise((r) => setTimeout(r, ms));

async function bauen(bau) {
  const outDir = path.join(TMP, "dist-" + bau);
  await build({ root: ROOT, configFile: false, logLevel: "error", plugins: [react()],
    define: { __BAU__: JSON.stringify(String(bau)) }, build: { outDir, emptyOutDir: true } });
  return outDir;
}

let dist = null;
const TYP = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html" };
const server = http.createServer((req, res) => {
  const p = path.join(dist, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (p.startsWith(dist) && fs.existsSync(p) && fs.statSync(p).isFile()) {
    res.writeHead(200, { "content-type": TYP[path.extname(p)] || "application/octet-stream", "cache-control": "no-store" });
    return res.end(fs.readFileSync(p));
  }
  res.writeHead(200, { "content-type": "text/html", "cache-control": "no-store" });   // SPA : index.html pour tout
  res.end(fs.readFileSync(path.join(dist, "index.html")));
});

const fehler = [];
const pruefe = (ok, was) => { console.log(`${ok ? "✓" : "✗"} ${was}`); if (!ok) fehler.push(was); };

async function seite(browser, url) {
  const ctx = await browser.newContext();
  await ctx.route((u) => !/^http:\/\/127\.0\.0\.1[:/]/.test(String(u)), (r) => r.abort());
  const page = await ctx.newPage();
  let ladungen = 0;
  page.on("load", () => { ladungen += 1; });
  // Tout affichage du texte bloquant est noté, même s'il ne dure qu'un instant.
  await page.addInitScript(() => {
    window.__gesehen = sessionStorage.getItem("__gesehen") === "1";
    new MutationObserver(() => {
      if (document.body && document.body.textContent.includes("Neue Version verfügbar")) { window.__gesehen = true; sessionStorage.setItem("__gesehen", "1"); }
    }).observe(document, { subtree: true, childList: true, characterData: true });
  });
  await page.goto(url);
  await page.waitForSelector("#oeffnen");
  return { ctx, page, ladungen: () => ladungen };
}

let b1, b2;
try { b1 = await bauen(1); b2 = await bauen(2); } catch (e) { kaputt("build", e); }
const n1 = fs.readdirSync(path.join(b1, "assets")).filter((f) => f.startsWith("Schirm"));
const n2 = fs.readdirSync(path.join(b2, "assets")).filter((f) => f.startsWith("Schirm"));
if (!n1.length || n1.some((f) => n2.includes(f.replace(/\.css$/, "")) && f.endsWith(".js"))) kaputt("hash", `${n1} / ${n2}`);
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const URL0 = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch();

try {
  // A · le clic
  dist = b1;
  let s = await seite(browser, URL0);
  dist = b2;   // déploiement
  await s.page.click("#oeffnen");
  const a = await s.page.waitForSelector("#schirm", { timeout: 10000 }).then(() => s.page.textContent("#schirm")).catch(() => null);
  pruefe(a === "Schirm 2", `A · après un clic, la page se recharge seule et montre le build 2 (vu : ${a})`);
  pruefe(s.ladungen() === 2, `A · exactement un rechargement (chargements : ${s.ladungen()})`);
  pruefe(!(await s.page.evaluate(() => window.__gesehen)), "A · « Neue Version verfügbar » jamais affiché");
  await s.ctx.close();

  // B · un champ texte a le focus avec une valeur
  dist = b1;
  s = await seite(browser, URL0);
  dist = b2;
  await s.page.fill("#feld", "3 Std");
  await s.page.evaluate(() => { document.getElementById("feld").focus(); document.getElementById("oeffnen").click(); });
  await warten(4000);
  pruefe(s.ladungen() === 1, `B · pas de rechargement tant que le champ a le focus (chargements : ${s.ladungen()})`);
  await s.page.evaluate(() => document.getElementById("feld").blur());
  await warten(4000);
  pruefe(s.ladungen() === 1, `B · après le blur, le texte tapé reste dans la page : toujours pas de rechargement (chargements : ${s.ladungen()})`);
  await s.page.evaluate(() => document.getElementById("feld").remove());   // changement de vue : le champ quitte la page
  const b = await s.page.waitForFunction(() => document.getElementById("schirm")?.textContent, null, { timeout: 15000 }).then((h) => h.jsonValue()).catch(() => null);
  pruefe(b === "Schirm 2", `B · au changement de vue, rechargement seul vers le build 2 (vu : ${b})`);
  await s.ctx.close();

  // C · le chunk manque encore après le rechargement (build cassé) : texte + bouton, pas de boucle
  dist = b1;
  s = await seite(browser, URL0);
  for (const f of fs.readdirSync(path.join(b1, "assets"))) if (f.startsWith("Schirm") && f.endsWith(".js")) fs.renameSync(path.join(b1, "assets", f), path.join(b1, "assets", "weg-" + f));
  await s.page.click("#oeffnen");
  const c = await s.page.waitForFunction(() => document.body.textContent.includes("Neue Version verfügbar"), null, { timeout: 15000 }).then(() => true).catch(() => false);
  await warten(3000);
  pruefe(c, "C · chunk toujours absent après le rechargement : le texte et le bouton");
  pruefe(s.ladungen() === 2, `C · un seul rechargement automatique, pas de boucle (chargements : ${s.ladungen()})`);
  pruefe(await s.page.isVisible("text=Neu laden"), "C · le bouton « Neu laden » est là");
  await s.ctx.close();
} catch (e) {
  await browser.close(); server.close(); kaputt("sonde", e);
}
await browser.close();
server.close();
fs.rmSync(TMP, { recursive: true, force: true });
console.log(fehler.length ? `ROUGE : ${fehler.length}` : "VERT");
process.exit(fehler.length ? 1 : 0);
