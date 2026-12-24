import { pathToFileURL } from "node:url";
const S = "/tmp/claude-0/s/626725422917/scratchpad/", [,, dist, karte] = process.argv;
const { bankStarten } = await import(pathToFileURL(S + "ziel/scripts/planspiel-abnahme-1222/bank.mjs").href);
const bank = await bankStarten({ karte: S + karte, dist: S + dist, bauen: false });
const les = (x) => x.page.evaluate(() => { const l = [...document.querySelectorAll("main *")].find((e) => !e.children.length && /^STEUERUNG$/i.test(e.textContent.trim())); if (!l) return "keine Steuerung"; let c = l; for (let i = 0; i < 6 && c.innerText.length < 60; i++) c = c.parentElement; return Math.round(l.getBoundingClientRect().top + scrollY) + " " + c.innerText.replace(/\s+/g, " ").slice(0, 260); });
for (const b of [1440, 390]) { const x = await bank.sitzung({ drole: "chefin", breite: b, planspiel: false, ruhig: 300 });
  for (const s of ["ziele", "todosall", "fzkosten"]) { await x.geh("/" + s); await x.page.waitForTimeout(6000); console.log(b, s, "ohne Rollen:", await les(x)); await x.page.evaluate(() => { const l = [...document.querySelectorAll("main *")].find((e) => !e.children.length && /^STEUERUNG$/i.test(e.textContent.trim())); l && l.scrollIntoView({ block: "center" }); }); await x.page.waitForTimeout(4000); console.log(b, s, "gesehen:", await les(x)); }
  if (b === 1440) { await x.geh("/berichte"); await x.page.waitForTimeout(3000); console.log("berichte", await x.page.evaluate(() => [...document.querySelectorAll("main button,main a")].map((e) => e.innerText.trim()).filter((t) => /Zwilling/.test(t)))); }
  await x.zu(); }
const m = await bank.sitzung({ drole: "mitarbeiter", breite: 390, planspiel: false, ruhig: 300 }); await m.geh("/ma/heute"); await m.page.waitForTimeout(6000); console.log("ma", await m.page.evaluate(() => { const t = document.body.innerText; return { komme: /Ich komme/.test(t), fahr: (t.match(/.*Fahrgemeinschaft.*/g) || []) }; })); await m.zu();
await bank.zu(); process.exit(0);
