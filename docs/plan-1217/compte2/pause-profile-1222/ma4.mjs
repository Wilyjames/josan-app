const R="/home/user/kopf"; const { bankStarten } = await import(R+"/scripts/planspiel-abnahme-1222/bank.mjs");
const O = process.argv[2], W = (process.argv[3] || "390").split(","), AUS = process.argv[4] === "aus";
const b = await bankStarten({ karte: "/home/user/plan/docs/plan-1217/controle/CLES-CONTROLE-H94.tsv", an: AUS ? ["planspiel:ville_terrain_1222"] : ["planspiel:plan_konzept_1222","planspiel:ville_terrain_1222"], ...(AUS ? { ohne: ["planspiel:plan_konzept_1222"] } : {}) });
for (const w of W) { const s = await b.sitzung({ drole: "mitarbeiter", breite: +w, skala: 2, planspiel: false }), p = s.page;
  const t = (q) => p.evaluate((q) => { const e = document.querySelector(q); return e ? e.innerText.replace(/\n+/g, " / ").slice(0, 1800) : "KEIN " + q; }, q);
  try { await p.waitForTimeout(2000); await p.getByRole("button",{name:/^Heute/}).first().click().catch(async()=>{ await p.getByText("Heute",{exact:true}).first().click(); }); await p.waitForTimeout(9000);
    console.log("== ", w); console.log("HEUTE", await t('[data-anker="start.ma.heute"]')); console.log("STAND", await t('[data-anker="dein-stand"]'));
    await p.screenshot({ path: `${O}/heute-${w}.png`, fullPage: true });
    const k = await p.$('[data-anker="mein-zwilling.alles"]'); if (k) { await k.click(); await p.waitForTimeout(4000); console.log("BLATT", await t('[data-anker="zwilling-ma.mein-stand"]')); await p.screenshot({ path: `${O}/blatt-${w}.png` });
      const n = await p.$('[data-geste="ein-stand.naechste"]'); if (n) { await n.click(); await p.waitForTimeout(2500); await p.screenshot({ path: `${O}/tun-${w}.png` }); console.log("NACH KLICK", (await p.evaluate(() => [...document.querySelectorAll('[role=dialog]')].map((e) => e.innerText.replace(/\n+/g," / ").slice(0,500)).join(" || "))) || "kein Dialog"); } } else console.log("kein Knopf");
    console.log("breit", await p.evaluate(() => document.documentElement.scrollWidth), "fehler", JSON.stringify(s.fehler || []).slice(0, 500), "schreiben", s.schreiben && s.schreiben.length);
  } catch (e) { console.log("FEHLER", e.message.slice(0, 300)); await p.screenshot({ path: `${O}/f-${w}.png` }).catch(()=>{}); } }
process.exit(0);
