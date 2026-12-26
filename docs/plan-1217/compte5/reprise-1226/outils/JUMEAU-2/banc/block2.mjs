import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs"; import { weltUrsachen } from "/home/user/josan-app/scripts/zwilling-loest-1224/welt-ursachen.mjs";
const S = "/tmp/claude-0/s/419036702540/scratchpad", N = process.env.NAME || "x", B = Number(process.env.BREITE || 1440);
const bank = await bankStarten({ karte: S + "/karte-prod.tsv", dist: process.env.DIST, bauen: false, welt: weltUrsachen(), an: ["zwilling:loest_alles_1224"] });
const s = await bank.sitzung({ drole: "chefin", breite: B, planspiel: false, skala: 1 }), p = s.page; await s.geh("/"); await p.waitForTimeout(25000);
for (const k of ["Mehr zur Lage", "Mehr dazu"]) { const b = p.getByRole("button", { name: k }).first(); if (await b.count()) { await b.click().catch(() => {}); await p.waitForTimeout(3000); } else { const d = p.locator("summary", { hasText: k }).first(); if (await d.count()) { await d.click().catch(() => {}); await p.waitForTimeout(3000); } } }
console.log(await p.evaluate(() => [...document.querySelectorAll("[data-gruppe]")].map((g) => g.dataset.gruppe + " " + (g.offsetParent !== null) + " | " + g.innerText.replace(/\n+/g, " · ").slice(0, 700)).join("\n")));
console.log(await p.evaluate(() => [...document.querySelectorAll("*")].filter((e) => !e.children.length && /gilt nicht als besetzt|nicht möglich|Schichten? offen|^zu prüfen/i.test(e.textContent)).map((e) => e.offsetParent !== null ? "SICHTBAR " + e.textContent.slice(0, 200) : "zu " + e.textContent.slice(0, 200)).filter((x,i,a)=>a.indexOf(x)===i).join("\n")));
const g = p.locator('[data-gruppe="blockiert"]').first(); if (await g.count()) { await g.scrollIntoViewIfNeeded().catch(() => {}); await p.waitForTimeout(800); }
await p.screenshot({ path: `${S}/block-${N}-${B}.png` });
await s.zu(); await bank.zu(); process.exit(0);
