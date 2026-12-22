// C2-KONZEPT-RECHTE · AU-6.2, 6.22, 8.3 (22.12.2026) — le justificatif joué dans l'app montée, avec de vrais clics (base d'essai, INVENTÉ) :
//  ① la Geschäftsführung joue « Neuer Auftrag », lit le justificatif, le remet ; ② l'Einsatzleitung ouvre SON bâtiment, y lit exactement les
//  mêmes lignes, le rejoue sur le plan du jour, le refuse avec une raison (rien ne s'exécute) ; la raison est relue après rechargement ;
//  ③ un second justificatif : « Als neues Projekt vorbereiten » ouvre le formulaire de Projekte ; aucun projet n'existe avant « Anlegen ».
// node scripts/planspiel-rechte-1222/nachweis.mjs --dist <build> --karte <CLES.tsv> [--breite 1440,390] [--aus dir]
import fs from "node:fs"; import path from "node:path";
import { buehne } from "./buehne.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; }, AUS = arg("aus", ""); if (AUS) fs.mkdirSync(AUS, { recursive: true });
const B = await buehne({ dist: path.resolve(arg("dist")), karte: arg("karte") });
const plan = async () => JSON.stringify((await B.db.query("select key, md5(value) h from public.app_state where key like 'plan:week:%' or key in ('state:projekte','state:nachtraege') order by key")).rows);
const projekte = async () => (((await B.wert("state:projekte")) || []).length);
const zeilen = (page) => page.evaluate(() => { const n = document.querySelector("[data-nachweis-blatt]"); return n ? { kennung: n.getAttribute("data-nachweis-blatt"), text: n.innerText.replace(/\s+/g, " ").trim(), zeilen: n.querySelectorAll("[data-nachweis-zeile]").length } : null; });
for (const breite of arg("breite", "1440,390").split(",").map(Number)) {
  const R = { breite }, p0 = await plan(), n0 = await projekte();
  await B.sitzung("chefin", breite, async ({ page, S, netz, ruhig, anmelden, stadt, konsole }) => {
    const kl = (q, n = 0) => page.evaluate(({ q, n }) => { const b = document.querySelectorAll(q)[n]; if (b) { b.scrollIntoView({ block: "center" }); b.click(); } return !!b; }, { q, n });
    const bild = async (n) => { if (AUS) await page.screenshot({ path: path.join(AUS, `${n}-${breite}.png`) }); };
    await anmelden(); await stadt(); await page.keyboard.press("Escape");
    await page.evaluate(() => { const b = [...document.querySelectorAll(".ps1215 button")].find((x) => x.offsetParent && /^(Was wäre, wenn|Wenn)/.test((x.getAttribute("aria-label") || x.innerText).trim())); if (b) b.click(); });
    await page.waitForSelector("[data-wenn-eins]", { timeout: 90000 }); S.phase = "wenn"; await ruhig();
    for (let i = 0; i < 2; i += 1) {   // deux Aufträge, deux jours
      if (!(await page.$('[data-we-wahl="auftrag"]'))) await kl('[data-we-frage="auftrag"]'); await page.waitForTimeout(400); await page.waitForSelector('[data-we-wahl="auftrag"] [aria-label="Tag"] button', { timeout: 60000 }).catch(() => {}); const tage = await page.evaluate(() => [...document.querySelectorAll('[data-we-wahl="auftrag"] [aria-label="Tag"] button')].map((b) => (b.disabled ? null : b.innerText.trim())));
      const frei = tage.map((t, k) => (t ? k : -1)).filter((k) => k >= 0); R.tage = tage; await kl('[data-we-wahl="auftrag"] [aria-label="Tag"] button', frei[Math.min(frei.length - 1, 1 + i)]);
      await kl('[data-we-wahl="auftrag"] .we-posten button[aria-label$="einer mehr"]'); await page.waitForTimeout(200); await kl('[data-we-wahl="auftrag"] .we-haupt');
      await page.waitForFunction((k) => document.querySelectorAll("[data-nachweis]").length > k, i, { timeout: 90000 }).catch(() => {}); }
    await page.waitForFunction(() => !/Wird (neu )?gerechnet/.test((document.querySelector("[data-wenn-eins]") || {}).innerText || ""), null, { timeout: 90000 }).catch(() => {});
    R.nachweise = await page.evaluate(() => document.querySelectorAll("[data-nachweis]").length); await kl('[data-nachweis-knopf="nachweis-blatt"]'); await page.waitForTimeout(300); R.autor = await zeilen(page); await bild("1-geschaeftsfuehrung-nachweis");
    R.vorAbgabe = netz.filter((n) => n.phase === "wenn" && n.neu).map((n) => n.was); S.phase = "abgabe";
    for (let i = 0; i < R.nachweise; i += 1) { await kl('[data-nachweis-knopf="nachweis-geben"]', i); await page.waitForTimeout(700); await ruhig(); }
    R.abgegeben = await page.evaluate(() => [...document.querySelectorAll("[data-nachweis-gegeben]")].map((x) => x.innerText)); await bild("2-geschaeftsfuehrung-abgegeben"); R.abgabeNetz = netz.filter((n) => n.phase === "abgabe" && n.neu).map((n) => [n.was, n.status, n.body.slice(0, 200)]); R.glocke = (await B.db.query("select quelle_id, an, empfaenger_id is not null e from public.notifications where typ = 'mitteilung' order by created_at desc limit 5")).rows; R.fehlerAutor = konsole.slice(0, 3);
  });
  await B.sitzung("einsatzleiter", breite, async ({ page, netz, S, ruhig, anmelden, stadt, geh, konsole }) => {
    const bild = async (n) => { if (AUS) await page.screenshot({ path: path.join(AUS, `${n}-${breite}.png`) }); }, inOrt = (t) => page.locator("[data-planspiel-machbarkeit] li").nth(t);
    const auf = async () => { await stadt(); await page.keyboard.press("Escape"); await page.evaluate(() => { const g = document.querySelector('.ps1215 .o[data-o="prof.einsatzleiter"]'); for (const t of ["pointerdown", "pointerup"]) g.dispatchEvent(new PointerEvent(t, { bubbles: true, isPrimary: true })); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }); await page.waitForSelector("[data-planspiel-machbarkeit] [data-machbarkeit]", { timeout: 120000 }).catch(async (e) => { R.ortText = await page.evaluate(() => (document.querySelector("[data-planspiel-machbarkeit]") || {}).innerText || null); R.ortNetz = netz.filter((x) => /notification/.test(x.was)).slice(-4).map((x) => [x.art, x.was, x.status, x.frage]); throw e; }); await ruhig(); };
    await anmelden(); await auf(); R.liste = await page.evaluate(() => [...document.querySelectorAll("[data-machbarkeit]")].map((l) => [l.getAttribute("data-plan-gleich"), l.querySelector("h3").innerText]));
    // la même demande que l'auteur : même Kennung et même texte
    let gleich = false; for (let i = 0; i < R.liste.length && !gleich; i += 1) { await inOrt(i).getByRole("button", { name: "Ganzen Nachweis zeigen" }).click(); await page.waitForTimeout(200); const z = await zeilen(page); if (R.autor && z && z.text === R.autor.text) { gleich = true; R.leser = z; await page.locator("[data-nachweis-blatt]").scrollIntoViewIfNeeded(); await bild("3-einsatzleitung-selber-nachweis"); } else R.leserAnders = z && z.text.slice(0, 400); await inOrt(i).getByRole("button", { name: "Nachweis schließen" }).click(); }
    R.gleicheZeilen = gleich; const eins = inOrt(0);
    await eins.locator("[data-machbarkeit-pruefen]").click(); await eins.locator("[data-machbarkeit-neu]").waitFor({ timeout: 120000 }); R.neuGeprueft = await eins.locator("[data-machbarkeit-neu]").innerText(); if (/anders/.test(R.neuGeprueft)) R.neuText = (await eins.locator("[data-nachweis-blatt]").innerText()).replace(/\s+/g, " ");
    await eins.locator("[data-machbarkeit-ablehnen]").click(); await eins.locator("input").fill("Kein Bahnübergang frei"); await eins.getByRole("button", { name: "Ablehnen und Grund senden" }).click(); await page.waitForTimeout(1200); await ruhig(); R.neinZeile = (await B.db.query("select quelle_id, abgelehnt_am is not null nein, ablehnung_grund g, bestaetigt_am is not null b from public.notifications where quelle_id like 'machbarkeit-nachweis:%'")).rows; R.neinNetz = netz.filter((x) => /notifications/.test(x.was) && x.art !== "GET").map((x) => [x.art, x.was, x.status, x.frage.slice(0, 160), x.body.slice(0, 160)]); await bild("4-einsatzleitung-abgelehnt");
    await page.reload(); await page.waitForSelector("nav", { timeout: 60000 }); await ruhig(); await auf(); R.neinNachLaden = await page.evaluate(() => [...document.querySelectorAll("[data-machbarkeit-nein]")].map((x) => x.innerText));
    R.planUnveraendert = (await plan()) === p0; S.phase = "projekt"; const k = page.locator("[data-machbarkeit-projekt]").first(); R.projektKnopf = await k.count();
    if (R.projektKnopf) { await k.click(); await page.waitForTimeout(6000); await ruhig(); R.formular = await page.evaluate(() => ({ ort: location.pathname, text: ((document.querySelector("form,[role=dialog]") || document.body).innerText || "").replace(/\s+/g, " ").slice(0, 200) })); await bild("5-projekt-formular"); }
    R.projekteVorAnlegen = [n0, await projekte()]; R.fehlerLeser = konsole.slice(0, 3);
  }).catch((e) => { R.fehler = String(e).slice(0, 400); });
  // ③ AU-8.3 : depuis la même simulation, le geste à part ; le formulaire s'ouvre rempli, rien n'existe avant « Anlegen »
  await B.sitzung("chefin", breite, async ({ page, netz, S, ruhig, anmelden, stadt }) => {
    const kl = (q, n = 0) => page.evaluate(({ q, n }) => { const b = document.querySelectorAll(q)[n]; if (b) { b.scrollIntoView({ block: "center" }); b.click(); } return !!b; }, { q, n });
    await anmelden(); await stadt(); await page.keyboard.press("Escape"); await page.evaluate(() => { const b = [...document.querySelectorAll(".ps1215 button")].find((x) => x.offsetParent && /^(Was wäre, wenn|Wenn)/.test((x.getAttribute("aria-label") || x.innerText).trim())); if (b) b.click(); });
    await page.waitForSelector("[data-wenn-eins]", { timeout: 90000 }); await ruhig(); if (!(await page.$('[data-we-wahl="auftrag"]'))) await kl('[data-we-frage="auftrag"]'); await page.waitForSelector('[data-we-wahl="auftrag"] [aria-label="Tag"] button', { timeout: 60000 });
    await kl('[data-we-wahl="auftrag"] [aria-label="Tag"] button', 1); await kl('[data-we-wahl="auftrag"] .we-posten button[aria-label$="einer mehr"]'); await page.waitForTimeout(200); await kl('[data-we-wahl="auftrag"] .we-haupt'); await page.waitForSelector('[data-nachweis-knopf="nachweis-projekt"]', { timeout: 90000 });
    S.phase = "projekt"; await kl('[data-nachweis-knopf="nachweis-projekt"]'); await page.waitForTimeout(4000); await ruhig(); if (AUS) await page.screenshot({ path: path.join(AUS, `5-projekt-formular-${breite}.png`) });
    R.projekt = await page.evaluate(() => ({ ort: location.pathname, felder: [...document.querySelectorAll("main input, [role=dialog] input, form input")].filter((i) => i.offsetParent && i.value).map((i) => i.value).slice(0, 12) }));
    R.projekt.schreibenVorAnlegen = netz.filter((n) => n.phase === "projekt" && n.neu && /projekt|nachtrag|plan:week/.test(n.was + n.frage + n.body.slice(0, 200))).map((n) => n.was); R.projekt.vorherNachher = [n0, await projekte()]; R.projekt.planUnveraendert = (await plan()) === p0;
  }).catch((e) => { R.projektFehler = String(e).slice(0, 300); });
  console.log(JSON.stringify(R, null, 1));
}
B.ende(); process.exit(0);
