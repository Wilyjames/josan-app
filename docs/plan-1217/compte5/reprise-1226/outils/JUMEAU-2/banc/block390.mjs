import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs"; import { weltUrsachen } from "/home/user/josan-app/scripts/zwilling-loest-1224/welt-ursachen.mjs";
const S = "/tmp/claude-0/s/419036702540/scratchpad";
const bank = await bankStarten({ karte: process.env.KARTE, dist: process.env.DIST, bauen: false, welt: weltUrsachen(), an: [] });
for (const drole of process.env.WER.split(",")) { const s = await bank.sitzung({ drole, breite: 390, planspiel: false, skala: 1 }), p = s.page;
 for (const v of ["postfach", "todosall"]) try { await s.geh("/" + v); await s.ruhig(8000); await p.waitForTimeout(5000);
  const lies = () => p.evaluate(() => { const e = [...document.querySelectorAll("section,div,details")].filter((x) => /^Hier wartet:/.test((x.innerText || "").trim())).sort((a, b) => a.innerText.length - b.innerText.length); const g = e.at(-1); if (!g) return null; g.setAttribute("data-mein", "1"); return { cls: g.className, t: g.innerText.slice(0, 1800), k: [...g.querySelectorAll("button,summary,a")].map((b) => (b.innerText || b.getAttribute("aria-label") || "").trim().slice(0, 70) + (b.getAttribute("aria-expanded") ? `[${b.getAttribute("aria-expanded")}]` : "")), br: document.documentElement.scrollWidth }; });
  console.log("##", drole, v, JSON.stringify(await lies(), null, 1));
  const n = await p.evaluate(() => { const l = [...document.querySelectorAll("[data-mein] button[aria-expanded=false],[data-mein] summary")]; l.slice(0, 1).forEach((b) => b.click()); return l.length; }); await p.waitForTimeout(1500);
  console.log("offen", n, JSON.stringify(await lies(), null, 1)); const el = await p.$("[data-mein]"); if (el) await el.screenshot({ path: `${S}/komm/block-${drole}-${v}.png` });
 } catch (e) { console.log(drole, v, "FEHLER", e.message.slice(0, 200)); } await s.zu().catch(() => {}); }
await bank.zu(); process.exit(0);
