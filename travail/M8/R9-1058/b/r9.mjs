// R9 n°1058-b : node r9.mjs <arbre> <sortie.json> <carte-prod.json> [nurAus]
import { start, seite, geh, oben } from "./lib.mjs"; import fs from "node:fs"; import crypto from "node:crypto";
const [W, OUT, CARTE, NUR] = process.argv.slice(2);
const prod = JSON.parse(fs.readFileSync(CARTE, "utf8")); const an = { ...prod, "ui:entete_alle_1123": "an" };
const ERLAUBT = /^(josan:navigation|spiegel:|spiegelstand:|lswt-|josan:ui|ui:)/;
const SCHIRME = [
  { id: "fahrgemeinschaft", profil: "Fahrgemeinschaft", view: "fahrgemeinschaft", root: "[data-anker=fahrgemeinschaft]", inh: ".fg-bereich .seg2", gruppe: () => document.querySelector(".fg-bereich")?.getAttribute("data-fg-gruppe") },
  { id: "fuel", profil: "Kraftstoff", view: "fuel", root: "[data-anker=fuel]", inh: ".rf-kraft .seg2", gruppe: () => document.querySelector("[data-kf-zentrale]")?.getAttribute("data-kf-gruppe") || (document.querySelector(".ks-ansicht .on") ? "ks-ansicht:" + document.querySelector(".ks-ansicht .on").innerText.trim() : (document.querySelector("[data-anker=fuel]") && !document.querySelector("[data-kf-zentrale]") ? "auswertung" : null)) },
  { id: "unterkunft", profil: "Unterkunft", view: "unterkunft", root: ".uk-bereich", inh: ".uk-bereich .seg2", gruppe: () => document.querySelector(".uk-bereich")?.getAttribute("data-uk-gruppe") },
];
const env = await start(W); const res = { baum: W, blockiert: 0, schirme: {} };
for (const s of SCHIRME) for (const [modus, karte] of (NUR ? [["AUS", prod]] : [["AUS", prod], ["AN", an]])) for (const [w, h] of [[2560, 1080], [390, 844]]) {
  const { ctx, page, fehler } = await seite(env, w, h, s.profil, karte); await geh(page, s.view);
  const o = await oben(page, s.root, s.inh);
  o.neueAnfragenVorReitern = await page.evaluate(() => { const a = document.querySelector("[data-anker='unterkunft.neue-anfragen']"), b = document.querySelector("[data-reiter=uk]"); return a && b ? !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) : null; });
  o.ksAnsicht = await page.evaluate(() => !!document.querySelector(".ks-ansicht"));
  o.domSha = await page.evaluate((sel) => { const e = document.querySelector(sel); return e ? e.outerHTML.replace(/\d{1,2}:\d{2}/g, "hh:mm") : ""; }, s.root).then((x) => crypto.createHash("sha256").update(x).digest("hex").slice(0, 12));
  const fallW = `${s.id}-${modus}-${w}`; await page.screenshot({ path: `R9-${fallW}.png` });
  // un clic par pastille : le bon Bereich, 0 écriture
  await page.evaluate(() => { window.__schreib = []; window.__mess = true; });
  const klicks = []; const n = await page.locator("section.zentrale .zentrale-glied").count();
  for (let i = 0; i < n; i++) {
    const g = page.locator("section.zentrale .zentrale-glied").nth(i); const label = (await g.innerText()).split("\n")[0]; const anker = await g.getAttribute("data-anker");
    if (!(await g.isVisible())) { klicks.push({ anker: anker.split(".").pop(), sichtbar: false }); continue; }
    await g.click(); await page.waitForTimeout(1800);
    klicks.push({ label, anker: anker.split(".").pop(), danach: await page.evaluate(s.gruppe), an: await page.evaluate((a) => !!document.querySelector(`[data-anker='${a}']`)?.classList.contains("an"), anker) });
  }
  // Kraftstoff AN : depuis l'Auswertung, retour au Leitstand par une pastille
  if (s.id === "fuel" && modus === "AN") {
    const zur = page.locator("section.zentrale [data-anker='zentrale.kraftstoff.belege']");
    if (await zur.count()) { await zur.click(); await page.waitForTimeout(2500); klicks.push({ label: "← depuis Auswertung", anker: "belege", danach: await page.evaluate(s.gruppe) }); }
  }
  const schreib = (await page.evaluate(() => window.__schreib)).filter((k) => !ERLAUBT.test(k));
  res.schirme[fallW] = { ...o, klicks, schreib: [...new Set(schreib)], fehler: [...new Set(fehler)].slice(0, 4) };
  await ctx.close();
}
res.blockiert = env.blockiert; fs.writeFileSync(OUT, JSON.stringify(res, null, 1)); console.log("OK blockiert=" + env.blockiert);
await env.browser.close(); await env.server.close(); process.exit(0);
