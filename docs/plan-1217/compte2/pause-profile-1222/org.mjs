const R="/home/user/ma"; const { bankStarten } = await import(R+"/scripts/planspiel-abnahme-1222/bank.mjs"); const S=process.argv[2];
const b = await bankStarten({ karte: "/home/user/plan/docs/plan-1217/controle/CLES-CONTROLE-H94.tsv", an: ["planspiel:plan_konzept_1222"] });
for (const w of [1440, 390]) { const s = await b.sitzung({ drole: "chefin", breite: w, skala: 2 }), p = s.page; await p.waitForTimeout(9000);
  await p.click('button[data-kopf="rueckstand"]'); await p.waitForTimeout(900);
  for (let i = 0; i < 6; i++) { const t = await p.evaluate(() => { const l = [...document.querySelectorAll("[data-org]")]; return l.map((x) => x.innerText.replace(/\n+/g, " / ") + (x.tagName === "BUTTON" ? " >" : "")).join(" | ") + " ## " + ((document.querySelector("[data-org-weg]") || {}).innerText || ""); }); console.log(w, i, t);
    const q = await p.$("button[data-org]"); if (!q) break; await q.scrollIntoViewIfNeeded(); await s.bild(`${S}/org${i}-${w}.png`); await q.click(); await p.waitForTimeout(400); }
  await s.bild(`${S}/orgx-${w}.png`); const z = await p.$("[data-org-zurueck]"); if (z) { await z.click(); console.log("zurück", await p.evaluate(() => document.querySelectorAll("[data-org]").length)); }
  console.log("fehler", JSON.stringify(s.konsole).slice(0, 300), "breit", await p.evaluate(() => document.documentElement.scrollWidth)); }
process.exit(0);
