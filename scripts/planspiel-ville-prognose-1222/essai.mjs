// C4-PROGNOSE · essai dans l'app montée (vrais clics, base inventée) : node scripts/planspiel-ville-prognose-1222/essai.mjs <carte.tsv> <dossier> <largeur> [rolle]
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
import { vergangenheitSetzen } from "./vergangenheit.mjs";
const [,, karte, ziel, breite = "1440", drole = "chefin"] = process.argv, W = Number(breite), t0 = Date.now(), log = (...x) => console.log(breite, drole, `${Math.round((Date.now() - t0) / 1000)}s`, ...x);
const b = await bankStarten({ karte, an: ["planspiel:ville_prognose_1222"] }); log("passé", JSON.stringify(await vergangenheitSetzen(b.db)));
const s = await b.sitzung({ breite: W, drole }), p = s.page, L = { timeout: 60000 }, text = async (q) => (await p.locator(q).first().innerText(L)).replace(/\n+/g, " | "); p.setDefaultTimeout(60000);
let ok = true; const pruef = (n, x) => { ok = ok && !!x; log(x ? "OK  " : "FEHLT", n); };
const zahlen = () => p.evaluate(() => ["g2", "g3", "g4", "g5"].map((o) => { const e = document.querySelector(`.chips [data-o="${o}"]`); return e ? e.textContent : null; }).join(" / "));
const tippen = (q) => (W < 500 ? p.tap(q) : p.click(q)), bild = (n) => p.screenshot({ path: `${ziel}/${n}-${breite}.png` });
await p.emulateMedia({ reducedMotion: "reduce" }); await p.waitForSelector(".vpg-start", L); const vorher = await zahlen(), n0 = s.schreiben.length;
await tippen(".vpg-start");
await p.waitForSelector(".vpg-leiste [role=radiogroup], .vpg-leiste [role=status]", L); await p.waitForFunction(() => !/wird gerechnet/.test(document.querySelector(".vpg-leiste").innerText), null, L);
if (!(await p.locator(".vpg-strecke").count())) { log("sans prévision :", await text(".vpg-leiste")); await bild("karte"); await b.zu(); process.exit(0); }
await p.waitForTimeout(2500); log(await text(".vpg-leiste"));
for (const k of ["stunde", "heute", "wochen", "monat", "30t", "90t", "woche"]) {
  await tippen(`.vpg-leiste [data-horizont="${k}"]`); await p.waitForFunction((x) => document.querySelector(`.vpg-leiste [data-horizont="${x}"]`).getAttribute("aria-checked") === "true", k, L); await p.waitForTimeout(400);
  log(k, "|", await text(".vpg-leiste [aria-live]"), "| carte:", await p.evaluate(() => [...document.querySelectorAll(".vpg-marke")].map((e) => `${e.dataset.vpgMarke}:${e.textContent}`).join(" ")));
  if (k === "wochen" || k === "90t") await bild(`karte-${k}`);
}
await bild("karte"); pruef("l'horloge et le trait sont sur la carte", await p.locator(".vpg-uhr").count() === 1 && await p.locator(".vpg-weg").count() >= 1);
pruef("rien ne déborde", await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
await tippen('[data-geste="vorschau-haus"]'); await p.waitForSelector(".vpg .gb-svg", L); await p.waitForTimeout(800); await bild("haus-oben");
await p.locator(".vpg .gb-svg").first().scrollIntoViewIfNeeded(); await p.waitForTimeout(600); await bild("haus");
log("haus |", (await text(".vpg")).slice(0, 1500));
await tippen('.vpg [data-horizont="30t"]'); await p.waitForTimeout(800); pruef("le même horizon dans la maison et sur la carte", /30 Tage/.test(await text(".vpg .vpg-satz")));
// AU-9.3 : prévu contre arrivé, en minutes
await tippen('.vpg [data-ansicht="war"]'); await p.waitForSelector('.vpg [data-horizont="alle"]', L); await p.waitForSelector(".vpg .gb-svg", L); await p.waitForTimeout(800);
const satz = () => text(".vpg .vpg-satz"); const alle = await satz(); log("war |", alle, "|", await text(".vpg .vpg-zahlen"), "|", await text(".vpg .vpg-zahlen + .vpg-leise")); await p.locator(".vpg h3").first().scrollIntoViewIfNeeded(); await bild("war-oben");
log("wochen |", (await p.locator(".vpg .vpg-strecke button").allInnerTexts()).map((x) => x.replace(/\n+/g, " ")).join(" ; "));
await p.locator(".vpg .gb-svg").first().scrollIntoViewIfNeeded(); await p.waitForTimeout(500); await bild("war-baustelle");
await tippen('.vpg [data-nach="grund"]'); await p.waitForTimeout(900); await p.locator(".vpg .gb-svg").first().scrollIntoViewIfNeeded(); await bild("war-lage"); pruef("même bilan, autre classement", (await satz()) === alle);
const w1 = p.locator(".vpg .vpg-strecke button").first(); await w1.click(); await p.waitForTimeout(600); log("première semaine |", await satz()); pruef("une semaine seule change le bilan", (await satz()) !== alle);
// AU-1.6 : promesse contre résultat ; H4 : les besoins, service par service
await tippen('.vpg [data-ansicht="versprochen"]'); await p.waitForFunction(() => !/werden gelesen/.test(document.querySelector(".vpg").innerText), null, L); await p.waitForTimeout(800); log("versprochen |", (await text(".vpg")).slice(0, 1500)); pruef("des promesses jugées", await p.locator(".vpg .gb-svg").count() === 1); await bild("versprochen");
if (await p.locator(".vpg .vpg-lehre").count()) { log("lehre |", await text(".vpg .vpg-lehre")); await p.locator(".vpg .vpg-lehre").scrollIntoViewIfNeeded(); await bild("versprochen-lehre"); }
await tippen('.vpg [data-ansicht="bedarf"]'); await p.waitForSelector(".vpg .gb-svg", L); await p.waitForFunction(() => !/noch gelesen/.test(document.querySelector(".vpg").innerText), null, L).catch(() => log("Bildschirme nach 60 s noch nicht gelesen"));
const zahl = async (k) => p.locator(`.vpg [data-horizont="${k}"] small`).innerText(L); log("bedarf |", await zahl("heute"), await zahl("woche"), await zahl("30t"), await zahl("90t")); const n30 = await zahl("30t"), n1 = await zahl("heute"); pruef("plus loin, jamais moins", parseInt(n30, 10) >= parseInt(n1, 10));
await tippen('.vpg [data-horizont="90t"]'); await p.waitForTimeout(700); log("bedarf 90 |", (await text(".vpg")).slice(0, 1400)); await p.locator(".vpg .gb-svg").first().scrollIntoViewIfNeeded(); await bild("bedarf"); await tippen('.vpg [data-horizont="30t"]');
await tippen(".pl-innen button:has-text('Zurück')"); await p.waitForFunction(() => { const e = document.querySelector(".vpg-platz"); return e && e.getBoundingClientRect().width > 0; }, null, L); await p.waitForTimeout(1200);
pruef("retour en ville : toujours en Vorschau, au même horizon", await p.locator('.vpg-leiste [data-horizont="30t"][aria-checked=true]').count() === 1); await bild("karte-zurueck");
await tippen('[data-geste="vorschau-aus"]'); await p.waitForTimeout(800);
pruef("retour au direct : ni pastille ni trait", await p.locator(".vpg-karte").count() === 0); const nachher = await zahlen(), paare = vorher.split(" / ").map((v, i) => [v, nachher.split(" / ")[i]]).filter((x) => x.every((t) => /[A-Za-z]/.test(t)));
// la ville replie parfois une étiquette à son seul numéro : seules les étiquettes lisibles avant ET après se comparent
pruef(`les compteurs du direct sont les mêmes (${paare.length} étiquettes lisibles deux fois : ${vorher} → ${nachher})`, paare.length > 0 && paare.every(([v, n]) => v === n));
pruef("aucune écriture de la prévision", !s.schreiben.slice(n0).some((x) => /prognose|vorschau|voraus/i.test(x.pfad + x.body))); pruef("aucun hôte étranger", !s.fremd.length);
log("écritures de l'app pendant l'essai", [...new Set(s.schreiben.slice(n0).map((x) => x.pfad.split("/").pop()))].join(" ")); await b.zu(); process.exit(ok ? 0 : 1);
