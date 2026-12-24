// Z0 · 24.12.2026 — die einfache Phrase im Kopf von « Mein digitaler Zwilling » : je Profil die Phrase, die Zahlen darunter, und Bilder (1440 und 390, hell und dunkel). Erfundene Welt, nichts wird geschrieben.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> [DIST=…] node scripts/z0-einfach-satz.mjs <sortie.json> <bild-dossier> [profil,…] [bild-profil,…]
import fs from "node:fs";
import { bankStarten, KONTEN } from "./planspiel-abnahme-1222/bank.mjs";
const [aus, bilder, nur = "", mitBild = "einsatzleiter"] = process.argv.slice(2), bank = await bankStarten({ karte: process.env.KARTE, dist: process.env.DIST, an: [] }), z = [];
const lesen = (s) => s.page.evaluate(() => { const t = (n) => (n ? (n.innerText || "").replace(/\s+/g, " ").trim() : null), k = document.querySelector(".zn-tafel-kopf"), r = k ? k.getBoundingClientRect() : null, p = document.querySelector('[data-anker="zn.satz"]'), q = document.querySelector(".zn-tafel-zahl"); return { satz: t(p), zahl: t(q), zeilen: document.querySelectorAll(".zn-liste > li").length, kopfHoehe: r ? Math.round(r.height) : null, satzVorZahl: p && q ? p.getBoundingClientRect().top < q.getBoundingClientRect().top : null, quer: document.documentElement.scrollWidth > window.innerWidth }; });
for (const k of KONTEN.filter((x) => (nur ? nur.split(",").includes(x.drole) : x.drole !== "mitarbeiter"))) {
  const e = { p: k.drole };
  for (const [breite, dunkel] of mitBild.split(",").includes(k.drole) ? [[1440, false], [1440, true], [390, false], [390, true]] : [[1440, false]]) {
    let s; const name = `${breite}${dunkel ? "-dunkel" : ""}`;
    try {
      s = await bank.sitzung({ drole: k.drole, breite, hoehe: breite === 390 ? 844 : 1000, dunkel, planspiel: false }); await s.geh("/mein_zwilling"); await s.ruhig(25000, 1500);
      if (dunkel) { const k = s.page.locator('[aria-label="Hell / Dunkel"]:visible, [title="Hell / Dunkel"]:visible').first(); if (await k.count()) { await k.click(); await s.page.waitForTimeout(900); } else { try { await s.page.locator("header button, .m-kopf button, button").first().click({ timeout: 3000 }); await s.page.waitForTimeout(500); await s.page.locator(".m-dup").first().click({ timeout: 3000 }); await s.page.waitForTimeout(700); await s.page.keyboard.press("Escape"); await s.page.mouse.click(380, 500); await s.page.waitForTimeout(500); } catch { e[`${name}-knopf`] = "kein Knopf erreichbar"; } } }
      e[name] = await lesen(s); if (mitBild.split(",").includes(k.drole)) await s.page.screenshot({ path: `${bilder}/satz-${k.drole}-${name}.png` });
      await s.geh("/lage"); await s.ruhig(25000, 1500); e[`${name}-lage`] = await s.page.evaluate(() => { const t = (n) => (n ? (n.innerText || "").replace(/\s+/g, " ").trim() : null), b = document.querySelector('[data-anker="lage.liegt"]'); return { satz: t(document.querySelector('[data-anker="lage.satz"]')), kopf: b ? t(b).slice(0, 160) : null, quer: document.documentElement.scrollWidth > window.innerWidth }; }); if (mitBild.split(",").includes(k.drole)) await s.page.screenshot({ path: `${bilder}/lage-${k.drole}-${name}.png` });
    } catch (x) { e[name] = { fehler: String(x && x.message).slice(0, 200) }; }
    try { if (s) await s.zu(); } catch { /* fermé */ }
  }
  z.push(e); fs.writeFileSync(aus, JSON.stringify(z, null, 1));
}
await bank.zu?.(); process.exit(0);
