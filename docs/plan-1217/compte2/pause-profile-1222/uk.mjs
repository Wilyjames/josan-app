const R="/home/user/kopf"; const { bankStarten } = await import(R+"/scripts/planspiel-abnahme-1222/bank.mjs"); const S=process.argv[2];
const b = await bankStarten({ karte: "/home/user/plan/docs/plan-1217/controle/CLES-CONTROLE-H94.tsv", an: ["planspiel:plan_konzept_1222"] });
for (const d of ["unterkunft","chefin","qm"]) { const s = await b.sitzung({ drole: d, breite: 1440, skala: 1 }), p = s.page; await p.waitForTimeout(6000);
  console.log("== "+d, "griff", s.griff || "", "url", p.url(), "http", JSON.stringify([...new Set(s.http4)].slice(0,8)), "konsole", JSON.stringify(s.konsole.filter((x)=>/pageerror|Error/.test(x)).slice(0,5)));
  await s.bild(`${S}/uk-${d}.png`); if (s.griff) { console.log((await p.evaluate(() => document.body.innerText)).replace(/\n+/g," / ").slice(0,900)); continue; }
  const id = await p.evaluate(() => { const c = [...document.querySelectorAll(".ps1215 [data-o]")].filter((e) => /Unterkunft/.test(e.textContent)); return c.map((e) => [e.getAttribute("data-o"), e.textContent.slice(0,120)]); }); console.log(JSON.stringify(id));
  await p.evaluate(() => window.PL_SEITE.oeffne("bed.unterkunft")); await p.waitForTimeout(2000); console.log("BED", (await p.evaluate(() => (document.querySelector(".pl-blatt") || {innerText:""}).innerText)).replace(/\n+/g," / ").slice(0,2500)); await s.bild(`${S}/uk2-${d}.png`);
  if (d === "unterkunft") { await p.evaluate(() => window.PL_SEITE.frage("platz", true)); await p.waitForTimeout(1500); console.log("PLATZ", (await p.evaluate(() => (document.querySelector(".p22-stadt") || {innerText:""}).innerText)).replace(/\n+/g," / ").slice(0,2500)); } }
process.exit(0);
