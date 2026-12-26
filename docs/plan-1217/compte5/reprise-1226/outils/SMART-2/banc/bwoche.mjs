const { WURZEL, KARTE, DIST, OUT } = process.env; const { bankStarten } = await import(WURZEL + "/scripts/planspiel-abnahme-1222/bank.mjs"), { weltFaelle } = await import(WURZEL + "/scripts/planspiel-abnahme-1222/welt-faelle.mjs");
const bank = await bankStarten({ karte: KARTE, dist: DIST, welt: weltFaelle({}) });
for (const wer of ["einsatzleiter", "chefin"]) for (const breite of [1440, 390]) { const s = await bank.sitzung({ drole: wer, breite, hoehe: 900, planspiel: false, uhr: new Date() }), p = s.page; const sag = (...a) => console.log("»", wer, breite, ...a);
  await s.geh("/unbest"); await s.ruhig(12000);
  const kopf = async () => (await p.evaluate(() => { const v = [...document.querySelectorAll("button,select")].filter((e) => /KW \d/.test(e.innerText || e.value)).map((e) => e.innerText.replace(/\s+/g, " ").slice(0, 50)); return v[0] + " | " + location.pathname + " | " + ([...document.querySelectorAll(".sec-t")].map((e) => e.innerText).join(" / ")); }));
  sag("start", await kopf());
  const k = await p.evaluate(() => { const w = [...document.querySelectorAll("button")].filter((e) => /KW \d/.test(e.innerText)).pop(); const r = w && w.parentElement; return r ? [...r.querySelectorAll("button")].map((b) => (b.getAttribute("aria-label") || b.title || b.innerText).slice(0, 40)) : []; }); sag("Knöpfe", JSON.stringify(k));
  for (const [i, was] of [[-1, "weiter"], [0, "zurück"], [0, "zurück"]]) { await p.evaluate((j) => { const w = [...document.querySelectorAll("button")].filter((e) => /KW \d/.test(e.innerText)).pop(), b = [...w.parentElement.querySelectorAll("button")]; b.at(j).click(); }, i); await p.waitForTimeout(5000); sag(was, await kopf()); }
  await s.geh("/unbest"); for (let t = 0; t < 8; t++) { await p.mouse.move(breite / 2, 600); await p.mouse.wheel(0, 9000); await p.waitForTimeout(5000); const x = await p.evaluate(() => (document.body.innerText.match(/Punkte warten\s+(\S+)\s+(\S+ ?\S*)/) || []).slice(1).join(" ")); sag("Punkte", (t + 1) * 5 + "s", x); if (x && !/geladen/.test(x)) break; }
  sag("Konsole", s.konsole.slice(0, 3).join(" | ").slice(0, 300)); await s.zu(); }
await bank.zu(); process.exit(0);
