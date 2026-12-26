// WER= VIEWS=a,b[+anker] : passe en sombre par le bouton de l'entête, puis mesure le contraste de chaque texte visible
import fs from "node:fs";
import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs";
import { weltFaelle } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/welt-faelle.mjs";
const S = "/tmp/claude-0/s/419036702540/scratchpad", E = process.env, OUT = S + "/dunkel"; fs.mkdirSync(OUT, { recursive: true });
const b = await bankStarten({ karte: S + "/karte-prod.tsv", dist: E.DIST, bauen: false, welt: weltFaelle({}) });
const s = await b.sitzung({ drole: E.WER || "chefin", breite: +(E.BREITE || 1440), planspiel: false, skala: 1 }); const p = s.page;
await s.geh("/plan"); await p.waitForTimeout(1500);
await p.click('button[title="Hell / Dunkel"]').catch((e) => console.log("bouton:", e.message.slice(0, 80))); await p.waitForTimeout(800);
console.log("theme:", await p.evaluate(() => document.documentElement.dataset.theme));
for (const v of E.VIEWS.split(",")) { const [view, ...ank] = v.split("+");
  await s.geh("/" + view); await p.waitForTimeout(3000); for (const a of ank) { await p.click(a.startsWith("[") ? a : `[data-anker="${a}"]`).catch(() => {}); await p.waitForTimeout(2500); } await s.ruhig();
  const r = await p.evaluate(() => {
    const rgb = (c) => { const m = c.match(/[\d.]+/g); return m ? m.map(Number) : null; };
    const lum = ([r, g, b]) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const fond = (e) => { let acc = null; for (let x = e; x; x = x.parentElement) { const c = rgb(getComputedStyle(x).backgroundColor); if (c && (c[3] === undefined || c[3] > 0)) { const a = c[3] === undefined ? 1 : c[3]; if (!acc) acc = { c: c.slice(0, 3), a }; else acc = { c: acc.c.map((k, i) => k * acc.a + c[i] * (1 - acc.a)), a: acc.a + a * (1 - acc.a) }; if (acc.a >= 0.99) return acc.c; } } const base = [15, 15, 18]; return acc ? acc.c.map((k, i) => k * acc.a + base[i] * (1 - acc.a)) : base; };
    const w = document.querySelector("main") || document.body, raus = new Map(); let n = 0;
    for (const e of w.querySelectorAll("*")) { const t = [...e.childNodes].filter((k) => k.nodeType === 3).map((k) => k.textContent.trim()).join(" ").trim(); if (!t) continue; const q = e.getBoundingClientRect(); if (q.width < 2 || q.height < 2) continue; const cs = getComputedStyle(e); if (cs.visibility === "hidden" || +cs.opacity < 0.1) continue;
      const f = rgb(cs.color); if (!f) continue; const h = fond(e); const fa = f[3] === undefined ? 1 : f[3]; const fc = f.slice(0, 3).map((k, i) => k * fa + h[i] * (1 - fa)); const l1 = lum(fc), l2 = lum(h); const k = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); n++;
      if (k < 3) { const cle = (e.className || e.tagName).toString().slice(0, 50) + " | " + cs.color + " sur " + h.map(Math.round).join(","); const o = raus.get(cle) || { k: k.toFixed(2), n: 0, ex: t.slice(0, 60) }; o.n++; raus.set(cle, o); } }
    return { n, schwach: [...raus].map(([c, o]) => `${o.k} ×${o.n} ${c} « ${o.ex} »`) }; });
  console.log(`== ${v} : ${r.n} textes, ${r.schwach.length} sortes sous 3:1`); for (const z of r.schwach.slice(0, 25)) console.log("   " + z);
  await p.screenshot({ path: `${OUT}/${view}${ank.length ? "-" + ank.length : ""}-${E.WER || "chefin"}.png`, fullPage: true }).catch(() => {});
}
await s.zu(); await b.zu(); process.exit(0);
