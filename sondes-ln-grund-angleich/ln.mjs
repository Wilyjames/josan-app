// Sonde C.rel-dt — SakraLnBereich entier (page ln-sonde.html de B.dispo comme harnais), 8 tailles.
import { chromium } from "playwright";
import fs from "node:fs";
const BASIS = process.argv[2], AUS = process.argv[3];
const G = [[320, 568], [375, 812], [414, 896], [568, 320], [768, 1024], [844, 390], [1024, 768], [1440, 900]];
const b = await chromium.launch(); const res = {}; let rouge = 0;
for (const [w, h] of G) {
  const k = w + "x" + h;
  const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })).newPage();
  const fehler = []; p.on("pageerror", (e) => fehler.push(e.message));
  await p.goto(BASIS + "/scripts/css-mobil/ln-sonde.html", { waitUntil: "networkidle" }); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => {
    const W = document.documentElement.clientWidth, r = { quer: [], hors: [], coupe: [], ellipsis: [], petits: [] };
    const sw = document.scrollingElement.scrollWidth - W; if (sw > 0) r.quer.push(sw + "px");
    const root = document.querySelector(".maapp");
    const vis = (e) => { const b = e.getBoundingClientRect(), s = getComputedStyle(e); return b.width > 2 && b.height > 2 && s.display !== "none" && s.visibility !== "hidden"; };
    const nm = (e) => (e.getAttribute("data-anker") || e.tagName.toLowerCase() + "." + String(e.className || "").split(/\s+/)[0]) + "«" + (e.innerText || "").replace(/\s+/g, " ").trim().slice(0, 24) + "»";
    for (const e of root.querySelectorAll("*")) {
      if (!vis(e)) continue; const bb = e.getBoundingClientRect(), s = getComputedStyle(e);
      if (bb.right > W + 1 || bb.left < -1) r.hors.push(nm(e));
      if (s.textOverflow === "ellipsis" && e.scrollWidth > e.clientWidth + 1) r.ellipsis.push(nm(e));
      if (e.children.length === 0 && (e.innerText || "").trim() && e.scrollWidth > e.clientWidth + 2 && s.overflowX !== "visible") r.coupe.push(nm(e) + ` ${e.scrollWidth}>${e.clientWidth}`);
      if (/^(BUTTON|A)$/.test(e.tagName) && (bb.height < 32)) r.petits.push(nm(e) + ` ${Math.round(bb.width)}x${Math.round(bb.height)}`);
    }
    const nmG = document.querySelector("[data-anker='ln-sakra.nicht-moeglich']");
    r.nichtMoeglich = nmG ? nmG.querySelectorAll("[data-anker^='ln-sakra.nicht-moeglich.']").length : "absent";
    r.gruende = nmG ? [...new Set([...nmG.querySelectorAll("[data-anker^='ln-sakra.nicht-moeglich.']")].map((e) => e.getAttribute("data-anker").split(".").pop()))] : [];
    return r;
  });
  const loc = p.locator(".maapp button:visible, .maapp a:visible"); const n = await loc.count(); r.inatteignable = [];
  for (let i = 0; i < n; i++) { const l = loc.nth(i); if (await l.isDisabled().catch(() => false)) continue; try { await l.click({ trial: true, timeout: 2000 }); } catch (x) { r.inatteignable.push((await l.innerText().catch(() => "?")).slice(0, 20) + " : " + (String(x.message).split("\n").find((s) => /intercepts|viewport|not visible/.test(s)) || "échec").trim().slice(0, 90)); } }
  r.boutons = n; r.fehler = fehler.slice(0, 2);
  await p.screenshot({ path: `${AUS}/${k}-ln.png`, fullPage: false });
  res[k] = r; if (r.quer.length || r.hors.length || r.coupe.length || r.ellipsis.length || r.inatteignable.length || r.fehler.length) rouge++;
  await p.context().close();
}
await b.close(); fs.writeFileSync(`${AUS}/resultat.json`, JSON.stringify(res, null, 1));
for (const [k, r] of Object.entries(res)) console.log(k, JSON.stringify({ nm: r.nichtMoeglich, gr: r.gruende, quer: r.quer, hors: r.hors.slice(0, 2), coupe: r.coupe.slice(0, 2), ell: r.ellipsis.slice(0, 2), petits: r.petits.slice(0, 3), inat: r.inatteignable.slice(0, 2), boutons: r.boutons, err: r.fehler }));
console.log("ROUGE", rouge); process.exit(rouge ? 1 : 0);
