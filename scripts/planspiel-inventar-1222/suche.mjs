// C2-KONZEPT 22.12.2026 — ALLES FINDEN, par de vrais clics, sur la scène du banc (données INVENTÉES, aucun réseau) : vingt recherches, le lien
// dans les deux sens, et ce qui ne se joue pas. AUS : la recherche d'hier, sans l'inventaire.
//   node scripts/planspiel-inventar-1222/suche.mjs [--breiten 1440,390] [--aus <captures>]     (BANK_TMP : cache de vite)
import { createServer } from "vite"; import { chromium } from "playwright"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const W = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const AUS = arg("aus", null), BREITEN = arg("breiten", "1440,390").split(",").map(Number); if (AUS) fs.mkdirSync(AUS, { recursive: true });
/** [mot tapé, groupe attendu, ce que le premier résultat doit contenir] */
export const SUCHEN = [["Wochenplan", "ort|el|inv", /Wochenplan|Geplant/i], ["Fuhrpark", "ort", /Fuhrpark/], ["Fuhrpark von innen", "inv", /Fuhrpark/], ["Unterkunft von innen", "inv", /Unterkunft/], ["Autopilot der Planung", "inv", /Autopilot der Planung/],
  ["Regel Vertretung", "inv", /Vertretung/], ["Regel Fachprofil", "inv", /Fachprofil/], ["Alter Weg Kompass", "inv", /Kompass/], ["Modul Zeitbefund", "inv", /Zeitbefund/], ["Modul Bautagebuch", "inv", /Bautagebuch/],
  ["Krankmeldung", "el|kat", /Krank/i], ["Leistungsnachweis", "el|kat", /Leistungsnachweis|LN/i], ["Panne", "el|kat", /Panne/i], ["Führerschein", "el|kat", /Führerschein/i], ["Tankgeld", "el|kat|st", /Tank/i],
  ["Bestätigt", "ort", /Bestätigt/], ["Material", "ort", /Material/], ["Frist", "el|st|kat", /Frist/i], ["Qualitätsmanagement", "el|inv", /Qualit/], ["Signale von innen", "inv", /Signale/]];
const ALLE = JSON.parse(fs.readFileSync(path.join(W, "docs/planspiel-1215/INVENTAR-1222.json"), "utf8")).eintraege.filter((e) => !e.schalter).map((e) => [e.id, e.ort]);
const NICHT = ["mod.plan", "sig.kraftstoff_anfrage", "ber.1", "schutz.1", "ring", "lex.bruecke"];
const server = await createServer({ root: W, configFile: path.join(W, "vite.config.js"), logLevel: "error", cacheDir: process.env.BANK_TMP ? path.join(process.env.BANK_TMP, "vite-suche") : undefined, server: { port: 0, host: "127.0.0.1", hmr: false, watch: null } }); await server.listen();
const basis = `http://127.0.0.1:${server.httpServer.address().port}/src/modules/planspiel1215/host/__tests__/browser/planspiel.html`, browser = await chromium.launch(), rot = [];
const pruefe = (ok, was) => { if (!ok) { rot.push(was); console.log("  ROUGE", was); } return ok; };
async function stadt(breite, an) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: breite < 500 ? 844 : 900 }, hasTouch: breite < 500, timezoneId: "Europe/Berlin", locale: "de-DE" }), p = await ctx.newPage(), fehler = []; let netz = 0;
  p.on("pageerror", (e) => fehler.push(e.message.slice(0, 200))); await p.route("**/*", (r) => { if (new URL(r.request().url()).hostname === "127.0.0.1") return r.continue(); netz++; return r.abort(); });
  await p.goto(`${basis}?p=chefin&an=1&bau=1&design=1&innen=1&schalter=fix:planspiel_stand_heute_1222${an ? ",planspiel:inventar_1222" : ""}`, { timeout: 180000 });
  await p.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 180000 }); await p.click('[data-geste="planspiel-reiter-planspiel"]');
  await p.waitForFunction(() => window.PL_BEREIT === true && window.PL_APP && window.PL_SEITE && window.PL_INVENTAR, null, { timeout: 180000 }); await p.waitForTimeout(1500);
  return { p, ctx, fehler, netz: () => netz };
}
const zu = async (p) => { await p.evaluate(() => { window.PL_SEITE.innenZu(); if (window.PL.blatt.id()) window.PL.blatt.schliessen(); }); };
const suchen = async (p, wort) => { if (!await p.locator(".pl-dialog.finden").count()) await p.locator('[data-auf="finden"]').first().evaluate((b) => b.click()); await p.fill(".pl-dialog.finden input", wort); };
const gruppen = (p) => p.evaluate(() => { const aus = { ort: [], el: [], st: [], kat: [], inv: [] }; for (const b of document.querySelectorAll(".pl-fund button.pl-z")) { const d = b.dataset, a = d.finv ? "inv" : d.stgeh ? "st" : d.fzeile ? "kat" : window.PL.ORT.has(d.fgeh) ? "ort" : "el"; aus[a].push(b.textContent); } return aus; });
for (const breite of BREITEN) {
  { const { p, ctx } = await stadt(breite, false); await suchen(p, "Fuhrpark von innen"); const g = await gruppen(p); pruefe(!g.inv.length && !Object.values(g).flat().length, `${breite} AUS : l'inventaire ne doit rien ajouter`);
    await suchen(p, "Fuhrpark"); pruefe(!await p.locator("[data-falles],[data-finv]").count(), `${breite} AUS : un bouton de plus`); await ctx.close(); }
  const { p, ctx, fehler, netz } = await stadt(breite, true); let gut = 0;
  for (const [wort, soll, muster] of SUCHEN) {
    await suchen(p, wort); const g = await gruppen(p), a = soll.split("|").find((x) => g[x].some((t) => muster.test(t)));
    if (!pruefe(a, `${breite} « ${wort} » : rien dans ${soll} (${JSON.stringify(Object.fromEntries(Object.entries(g).map(([k, v]) => [k, v.length])))})`)) continue;
    if (AUS && wort === "Fuhrpark von innen") await p.screenshot({ path: path.join(AUS, `suche-${breite}.png`) });
    const text = g[a].find((t) => muster.test(t)); await p.locator(".pl-fund button.pl-z", { hasText: text }).first().click(); await p.waitForTimeout(500);
    const da = await p.evaluate(() => ({ innen: !!document.querySelector(".pl-innen"), id: window.PL.blatt.id(), zeile: window.PL.blatt.zeile(), decke: !!document.querySelector(".pl-dialog.finden") }));
    if (pruefe((da.innen || da.id || da.zeile != null) && !da.decke, `${breite} « ${wort} » : le clic n'ouvre rien`)) gut++;
    if (/von innen/.test(wort)) pruefe(da.innen, `${breite} « ${wort} » : le bâtiment ne s'ouvre pas`);
    await zu(p);
  }
  await suchen(p, "Fuhrpark"); if (await p.locator("[data-falles]").count()) { const v = await p.locator(".pl-fund button.pl-z").count(); await p.locator("[data-falles]").first().click(); pruefe(await p.locator(".pl-fund button.pl-z").count() > v, `${breite} « Alle zeigen » ne montre pas plus`); } else pruefe(false, `${breite} « Alle zeigen » absent`);
  await p.keyboard.press("Escape"); await p.locator("[data-dzu]").first().click().catch(() => {});
  // le lien dans les deux sens : A nomme B ⇒ la fiche de B montre A (lu dans les fiches ouvertes, pas dans les données)
  const paare = await p.evaluate(() => { const aus = [], P = window.PL; for (const id of P.ids()) { if (P.ORT.has(id) || (P.info(id) || {}).lohn) continue; const z = P.bezug(id).find((x) => !P.ORT.has(x) && P.info(x) && !P.bezug(x).includes(id) && !(P.info(x) || {}).lohn); if (z) aus.push([id, z]); } const n = aus.length; return { n, wahl: [0, .2, .4, .6, .8].map((q) => aus[Math.floor(q * n)]) }; });
  for (const [a, b] of paare.wahl.filter(Boolean)) { const r = await p.evaluate(([x, y]) => { window.PL_SEITE.oeffne(y, "passiert"); return [...document.querySelectorAll(".pl-blatt [data-geh]")].some((e) => e.dataset.geh === x); }, [a, b]); pruefe(r, `${breite} ${a} → ${b} : pas de lien de retour`); await zu(p); }
  for (const id of NICHT) { const t = await p.evaluate((x) => { window.PL_SEITE.oeffne(x, "wenn"); const e = document.querySelector(".pl-blatt [data-inv-grund]"); return { t: e ? e.textContent : null, kn: e ? e.nextElementSibling.querySelectorAll("button").length : 0 }; }, id); pruefe(t.t && t.t.length > 30 && t.kn > 0, `${breite} ${id} : ne dit pas pourquoi il ne se joue pas (${t.t})`); if (AUS && id === "mod.plan") await p.screenshot({ path: path.join(AUS, `nicht-${breite}.png`) }); await zu(p); }
  const tot = await p.evaluate((l) => l.filter(([, ort]) => !window.PL.info(ort)).map(([id, ort]) => `${id}→${ort}`), ALLE); pruefe(!tot.length, `${breite} ${tot.length} lignes de l'inventaire mènent à un lieu absent de la ville : ${tot.slice(0, 12).join(", ")}`);
  const breit = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); pruefe(breit <= 0, `${breite} : ${breit} px de débordement`);
  pruefe(!fehler.length, `${breite} : ${fehler.join(" | ")}`); console.log(`${breite} : ${gut}/${SUCHEN.length} recherches, ${paare.n} liens à sens unique hier, ${NICHT.length} choses qui ne se jouent pas, réseau ${netz()}`); await ctx.close();
}
await browser.close(); await server.close(); console.log(rot.length ? `ROUGE ${rot.length}` : "VERT"); process.exit(rot.length ? 1 : 0);
