// « HEUTE » AM TELEFON : steht « Das entscheidet: … » unter seiner Zeile, links wie sie ? Misst jede solche Zeile (gebaute App, PGlite, alles erfunden).
//   node scripts/wily-team-1226/heute-390.mjs --karte <tsv> --dist <dist> --aus <ordner> [--profile a,b] [--breite 390] [--dunkel 1] [--probe 1] [--an schalter,…]
import fs from "node:fs"; import path from "node:path"; const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), { weltFaelle } = await import("../planspiel-abnahme-1222/welt-faelle.mjs");
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, AUS = arg("aus", "/tmp/heute-390"), dunkel = arg("dunkel") === "1", breite = Number(arg("breite", "390")); fs.mkdirSync(AUS, { recursive: true }); let rot = 0;
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), bauen: false, welt: weltFaelle({}), an: ["josan:zwilling_eins_1223", "josan:wily_plattform_1224", "team:wily_buero_1225", "team:wily_alles_1226", ...(arg("an", "") || "").split(",").filter(Boolean)] });
for (const drole of (arg("profile", "chefin,teamleiter")).split(",")) {
  const s = await bank.sitzung({ drole, breite, dunkel, planspiel: false, skala: 2 }), p = s.page, W = "[data-anker='team.wily']";
  try {
    await s.ruhig(20000); await s.geh("/showroom"); await s.ruhig(12000, 1500); await p.locator("[data-anker='team.zeile.wily']").first().click(); await p.waitForSelector(`${W} [data-anker='assistent.eingabe']`); await s.ruhig(20000, 2500);
    if (dunkel) await p.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
    await p.locator(`${W} [data-anker='team.wily.reiter-heute']`).click({ timeout: 8000 }); await s.ruhig(15000, 2500);
    for (let i = 0; i < 6; i += 1) { const k = p.locator(`${W} [data-anker='assistent.heute'] button`).filter({ hasText: /^Alle (zeigen|anzeigen)/ }).first(); if (!await k.count()) break; await k.click({ timeout: 4000 }).catch(() => {}); await p.waitForTimeout(500); }
    for (let i = 0; i < 12; i += 1) { const k = p.locator(`${W} [data-anker='assistent.heute'] .zn-gruppe>.zn-knopf[aria-expanded='false']`).first(); if (!await k.count()) break; await k.click().catch(() => {}); await p.waitForTimeout(250); }
    // der Satz kommt nur bei Notations-Fällen vor, die das Profil nicht öffnen darf : --probe 1 setzt ihn in der echten Liste an die Stelle zweier Knöpfe
    if (arg("probe") === "1") await p.evaluate(() => { for (const k of [...document.querySelectorAll("[data-anker='team.wily'] [data-anker='assistent.heute'] .zn-zeile>:is(.zn-knopf,.loes)")].slice(0, 2)) { const e = document.createElement("span"); e.className = "zn-entscheidet"; e.textContent = "Das entscheidet: Einsatzleitung"; k.replaceWith(e); } });
    const l = await p.evaluate(() => [...document.querySelectorAll("[data-anker='team.wily'] .zn-entscheidet, [data-anker='team.wily'] [data-anker='assistent.heute'] :is(button,p,b,span)")].filter((e) => e.classList.contains("zn-entscheidet") || (/quittier/i.test(e.textContent) && !e.children.length)).map((e) => {
      const z = e.closest(".zn-zeile,.zn-gruppe,li") || e.parentElement, a = e.getBoundingClientRect(), b = z.getBoundingClientRect(), r = document.createRange(); r.selectNodeContents(e); const t = r.getBoundingClientRect();
      return { text: e.textContent.slice(0, 60), zeile: z.className, inZeile: z.innerText.replace(/\s+/g, " ").slice(0, 90), links: Math.round(t.left - b.left), rechts: Math.round(b.right - t.right), breite: Math.round(b.width), hoch: Math.round(a.height), align: getComputedStyle(e).textAlign }; }));
    const schief = l.filter((x) => /entscheidet/.test(x.text) && x.links > 24); if (schief.length) rot = 1;
    const zeilen = await p.locator(`${W} [data-anker='assistent.heute'] :is(.zn-zeile,.zn-gruppe)`).count(); console.log(drole, "· Liste:", zeilen, "·", l.length, "Zeilen ·", schief.length, "nicht links"); for (const x of l.slice(0, 14)) console.log("   ·", JSON.stringify(x));
    const z = p.locator(`${W} .zn-entscheidet`).first(); if (await z.count()) await z.evaluate((e) => e.scrollIntoView({ block: "center" })); await p.waitForTimeout(400); await p.screenshot({ path: path.join(AUS, `${drole}-heute-${breite}${dunkel ? "-dunkel" : ""}.png`) });
  } catch (e) { rot = 1; console.log(drole, "· Fehler", e.message.slice(0, 200)); } await s.zu();
}
await bank.zu(); process.exit(rot);
