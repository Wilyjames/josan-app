// DER ERSATZPLAN ÜBER DEM GESPRÄCH (390) : ist « Ja, rückgängig machen » erreichbar, solange die Karte steht ? Gebaute App, PGlite, alles erfunden.
//   node scripts/wily-team-1226/ersatzplan-frei.mjs --karte <tsv> --dist <dist> --bild <png> [--an schalter,…]
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs");
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), bauen: false, an: ["josan:zwilling_eins_1223", "josan:wily_plattform_1224", "team:wily_buero_1225", "team:wily_alles_1226", ...(arg("an", "") || "").split(",").filter(Boolean)] });
const s = await bank.sitzung({ drole: "verwaltung", breite: 390, hoehe: 844, planspiel: false, skala: 2, dunkel: arg("dunkel") === "1" }), p = s.page; let rot = 1;
try {
  await s.ruhig(20000); await s.geh("/showroom"); await s.ruhig(12000, 1500); await p.locator("[data-anker='team.zeile.wily']").first().click(); await p.waitForSelector("[data-anker='team.wily'] [data-anker='assistent.eingabe']"); await s.ruhig(15000, 1500);
  await p.locator("[data-anker='assistent.eingabe']").last().fill("Trag Urlaub für Bruno Probst-Probe ein, vom 29.12.2026 bis 29.12.2026"); await p.locator("[data-anker='assistent.fragen']").last().click();
  const ja = p.locator("[data-anker='assistent.faden'] [data-anker='assistent.befehl.ja']").last(); await ja.waitFor({ timeout: 30000 }); await s.ruhig(9000, 1200); await ja.click(); await p.waitForSelector(".zes", { timeout: 40000 }); await s.ruhig(9000, 1500);
  if (arg("dunkel") === "1") await p.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
  const r = await p.evaluate(() => {
    const k = [...document.querySelectorAll("#wily-faden button")].filter((b) => /rückgängig/i.test(b.textContent)).pop(), z = document.querySelector(".zes").getBoundingClientRect(); if (!k) return { knopf: false };
    let e = k.parentElement; while (e && !(e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY))) e = e.parentElement; if (!e) return { knopf: true, rollt: false }; e.scrollTop = e.scrollHeight; const ende = [...e.querySelectorAll(".ja-wechsel")].pop().getBoundingClientRect().bottom, kasten = document.querySelector(".wily-weiter"), leer = kasten ? Math.round(kasten.getBoundingClientRect().bottom - kasten.lastElementChild.getBoundingClientRect().bottom) : 0;
    e.scrollTop += k.getBoundingClientRect().bottom - z.top + 24;   // der Knopf knapp über die Karte
    const b = k.getBoundingClientRect(), o = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return { ende: Math.round(ende), leer,  karte: [Math.round(z.top), Math.round(z.bottom)], knopf: [Math.round(b.top), Math.round(b.bottom)], frei: !!o && (o === k || k.contains(o)) };
  });
  console.log(JSON.stringify(r)); await p.screenshot({ path: arg("bild") }); if (r.frei && r.ende <= r.karte[0] && r.leer < 40) { rot = 0; await p.locator("#wily-faden button", { hasText: /rückgängig/i }).last().click({ timeout: 5000 }); await s.ruhig(12000, 1500); const weg = await p.waitForSelector(".zes", { state: "detached", timeout: 15000 }).then(() => true, () => false); console.log("nach « rückgängig »: Karte", weg ? "zu" : "noch da"); if (!weg) rot = 1; }
} catch (e) { console.log("Fehler", e.message.slice(0, 300)); await p.screenshot({ path: arg("bild") }).catch(() => {}); }
await bank.zu(); process.exit(rot);
