// S5-LAGE · 23.12.2026 — de vrais clics dans l'app montée : le bouton de la Lage ouvre l'endroit exact ; « Später » dans la bande
//  fait disparaître la chose de la Lage, de la bande et du bouton J, aussi après un rechargement ; l'ancienne Lage s'ouvre entière.
import fs from "node:fs";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [aus, drole = "chefin", breite = "360"] = process.argv.slice(2);
fs.mkdirSync(aus, { recursive: true });
const bank = await bankStarten({ karte: process.env.KARTE, an: ["josan:zwilling_eins_1223"] }), r = [];
const ok = (was, gut, ist) => { r.push(!!gut); console.log(`${gut ? "OK " : "ROT"} ${was}${ist === undefined ? "" : ` → ${JSON.stringify(ist)}`}`); };
const s = await bank.sitzung({ drole, breite: +breite, hoehe: 780, planspiel: false }), P = s.page;
const stand = () => P.evaluate(() => { const t = (x) => { const e = document.querySelector(x); return e ? e.innerText.replace(/\s+/g, " ").trim() : null; };
  return { ort: location.pathname, lage: !!document.querySelector('[data-anker="lage.neu"]'), schirm: t(".topbar h1, .kopf h1, header h1"), offen: parseInt((t('[data-anker="lage.liegt"] h3 small') || "").match(/\d+/) || "-1", 10), kompass: t('[data-dimension="kompass"] summary span'), knopf: t('[data-anker="josan-knopf-zahl"]'), ids: [...document.querySelectorAll('[data-anker="lage.liegt"] [data-eintrag]')].map((e) => e.dataset.eintrag), spaeter: t('[data-anker="lage.liegt"] > p.zn-satz') }; });
await s.geh("/lage"); const a = await stand();
ok("un seul chiffre : la tête, le Kompass et le bouton J", a.offen > 0 && String(a.offen) === a.knopf && a.offen <= +a.kompass, a);
const ziel = await P.evaluate(() => document.querySelector('[data-anker="lage.liegt"] .zn-karte .zn-knopf').innerText);
await P.click('[data-anker="lage.liegt"] .zn-karte .zn-knopf'); await s.ruhig(8000, 700);
const b = await stand(); ok(`« ${ziel} » quitte la Lage pour l'endroit exact`, !b.lage, b.ort); await s.bild(`${aus}/ziel-${drole}.jpg`);
const zeile = '[data-anker="josan-band-zeile"]';
if (await P.$(zeile)) {
  await P.locator(zeile).scrollIntoViewIfNeeded(); await P.click(zeile); await P.waitForTimeout(200);
  await P.locator('[data-anker="josan-band"]').scrollIntoViewIfNeeded(); await s.bild(`${aus}/band-${drole}.jpg`);
  const id = await P.evaluate((ids) => { const e = [...document.querySelectorAll('[data-anker="josan-satz"]')].find((x) => ids.includes(x.dataset.entscheidung)); return e ? e.dataset.entscheidung : null; }, a.ids);
  ok("la bande dit une chose de la même liste", !!id, id);
  if (id) {
    await P.click(`[data-anker="josan-satz"][data-entscheidung="${id}"] [data-anker="josan-spaeter"]`); await s.ruhig(5000, 600);
    ok("« Später » : partie de la bande", !(await P.$(`[data-anker="josan-satz"][data-entscheidung="${id}"]`)));
    await s.geh("/lage"); const c = await stand(); ok("partie de la Lage, et le nombre baisse partout", !c.ids.includes(id) && c.offen < a.offen && String(c.offen) === c.knopf, c);
    await P.reload({ waitUntil: "domcontentloaded" }); await P.waitForSelector('[data-anker="lage.liegt"] [data-eintrag]', { timeout: 60000 }).catch(() => {}); await s.ruhig(12000, 900);
    const d = await stand(); ok("après un rechargement : toujours partie", d.offen > 0 && !d.ids.includes(id), d);
  }
} else ok("la bande est là", false);
await s.geh("/lage"); await P.click('[data-anker="lage.alles"] .zn-knopf'); await s.ruhig(8000, 700);
ok("l'ancienne Lage est entière, un clic plus loin", await P.evaluate(() => !!document.querySelector('[data-anker="lage.schirm"] [data-anker="lage.kompass"]')));
// la mesure du §12 : le paquet part 15 s après l'ouverture ; la direction lit les comptes, sans nom
await P.waitForTimeout(12000); await s.ruhig(5000, 600); const zaehl = s.rufe.filter(([, p]) => /josan_band_zaehlen/.test(p)).length; ok("les gestes comptés partent en un paquet", zaehl >= 1 && zaehl <= 3, zaehl);
if (["chefin", "master"].includes(drole)) {
  await P.click('[data-anker="lage.hilfe"] summary'); await P.waitForFunction(() => /Hinweis|nicht gelesen|gezählt\./.test(document.querySelector('[data-anker="lage.hilfe"]').innerText), null, { timeout: 15000 }).catch(() => {});
  const h = await P.evaluate(() => document.querySelector('[data-anker="lage.hilfe"]').innerText.replace(/\s+/g, " ")); ok("« Hilft Josan? » montre les nombres du serveur", /Von \d+ Hinweisen/.test(h) && /Gesehen [1-9]/.test(h), h.slice(0, 260));
  await P.locator('[data-anker="lage.hilfe"]').scrollIntoViewIfNeeded(); await s.bild(`${aus}/hilfe-${drole}.jpg`);
}
ok("aucune erreur de page", !s.konsole.some((x) => /pageerror/.test(x)), s.konsole.filter((x) => /pageerror/.test(x)));
await bank.zu(); console.log(`${r.filter(Boolean).length}/${r.length}`); process.exit(r.every(Boolean) ? 0 : 1);
