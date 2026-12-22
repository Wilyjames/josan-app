// PLAN 1222 · DINGE — l'audit du Chef (§3, §4, §5) dans l'app montée (banc C2-PLAN-ABNAHME : base et semaine INVENTÉES), avec de vrais clics.
//  gare 3 → les Schichten et leur cause → une Schicht → sa fiche courte et son action → « Zurück » rend fiche, choix et cadrage ; un poste vide.
//  node scripts/planspiel-plan-1222/dinge-lage.mjs <CLES-PROD….tsv> <dossier de sortie> [--dist <build déjà fait>] [--skala 2]
import fs from "node:fs"; import path from "node:path"; import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : undefined; };
const [karte, aus] = process.argv.slice(2); fs.mkdirSync(aus, { recursive: true });
const bank = await bankStarten({ karte: path.resolve(karte), an: ["planspiel:plan_konzept_1222"], dist: arg("dist") }), erg = [];
for (const breite of [390, 1440]) await (async () => {
  const s = await bank.sitzung({ drole: "chefin", breite, skala: Number(arg("skala") || 1) }), p = s.page, was = {};
  const bild = (n) => p.screenshot({ path: path.join(aus, `dinge-lage-${n}-${breite}.png`), timeout: 150000 }).catch(() => { (was.ohneBild ||= []).push(n); }), eins = (t) => t.replace(/\s+/g, " ").trim();
  const stand = () => p.evaluate(() => { const z = window.PL.p22Dinge.zustand, c = window.PL.karte.kamera(), q = window.PL_SEITE.stand(); return { zoom: z.zoom, wahl: z.wahl, frage: q.frage, karte: q.karte, kamera: [c.x, c.y, c.k].map((x) => Math.round(x * 10) / 10), haeuser: document.querySelectorAll(".pdg-haus").length }; });
  const fiche = () => p.locator(".pdg-lage").first().innerText().then(eins);
  try {
    if (s.griff) throw new Error(s.griff);
    await p.waitForFunction(() => window.PL && window.PL.p22Dinge && window.PL.p22Dinge.graph(), null, { timeout: 90000 });
    await p.evaluate(() => window.PL_SEITE.frage("baustellen", true)); await p.waitForSelector(".pdg-vier", { timeout: 90000 }); await p.waitForTimeout(500);
    was.vier = eins(await p.locator(".pdg-vier").first().innerText()); await bild("vier");
    await p.evaluate(() => window.PL.karte.waehlen("g3")); await p.evaluate(() => window.PL_SEITE.oeffne("g3", "was"));
    const O = '[data-p22-dinge="ort"]'; await p.waitForSelector(`${O} .psd-zeile, ${O} li`, { timeout: 60000 }); await p.waitForTimeout(900);
    was.gare = eins(await p.locator(O).innerText()).slice(0, 420); await p.waitForFunction(() => document.querySelectorAll(".pdg-haus").length > 0, null, { timeout: 20000 }).catch(() => { was.ohneLicht = true; }); was.vorher = await stand(); await p.locator(O).scrollIntoViewIfNeeded(); await bild("bahnhof");
    was.ersteZeile = eins(await p.locator(`${O} li button`).first().innerText());
    for (let i = 0; i < 4 && !(await p.locator(`${O} li button`, { hasText: "Frist überschritten" }).count()); i += 1) { await p.locator(`${O} button`, { hasText: /weitere Schicht/ }).first().click(); await p.waitForTimeout(400); }
    await p.locator(`${O} li button`, { hasText: "Frist überschritten" }).first().click(); await p.waitForSelector(".pdg-lage", { timeout: 60000 }); await p.waitForTimeout(900);
    was.spaet = await fiche(); was.licht = await stand(); await bild("spaet");
    await p.locator(".pdg-lage .psd-knopf").first().click(); await p.waitForTimeout(700); was.offeneDetails = await p.locator("details.pdg-ersatz[open]").count(); was.seite = await p.evaluate(() => window.scrollY); await bild("antwort");
    await p.getByRole("button", { name: "Zurück", exact: true }).first().click(); await p.waitForTimeout(1200); was.nachher = await stand(); was.gleich = JSON.stringify(was.vorher) === JSON.stringify(was.nachher);
    // un poste vide de la semaine, à venir
    const leer = await p.evaluate(() => { const g = window.PL.p22Dinge.graph(); const l = [...g.dinge.values()].filter((d) => d.art === "schicht" && d.roh.posten.some((x) => !x.person) && d.roh.endeMs > g.welt.jetzt); return l.length ? l[0].id : null; }); was.leerId = !!leer;
    if (leer) {
      await p.evaluate(() => { window.PL_SEITE.frage("ueberblick"); window.PL_SEITE.frage("baustellen"); }); await p.waitForTimeout(500); await p.evaluate((id) => { Object.assign(window.PL.p22Dinge.zustand, { zoom: { stufe: "schicht", id }, wahl: id, sicht: "netz" }); window.PL_SEITE.frage("baustellen", true); window.PL.p22Dinge.licht(id); }, leer);
      await p.waitForTimeout(1200); was.leer = await fiche(); was.knoepfe = await p.locator(".pdg-lage .psd-knopf").count(); await bild("leer");
      was.bedingungen = eins(await p.locator('ul[aria-label="Bedingungen"], [aria-label="Bedingungen"]').first().innerText());
      was.knopf = eins(await p.locator(".pdg-lage .psd-knopf").first().innerText()); await p.locator(".pdg-lage .psd-knopf").first().click(); await p.waitForTimeout(900); await bild("ersatz"); was.nachKnopf = { stadt: await p.locator(".ps1215").count(), ersatz: await p.locator(".pdg-spalten li button").count() };
    }
  } catch (e) { was.abbruch = String(e).slice(0, 500); await bild("abbruch").catch(() => {}); }
  erg.push({ breite, ...was });
})();
fs.writeFileSync(path.join(aus, "dinge-lage.json"), JSON.stringify(erg, null, 1)); console.log(JSON.stringify(erg, null, 1));
await bank.zu(); process.exit(erg.some((e) => e.abbruch) ? 1 : 0);
