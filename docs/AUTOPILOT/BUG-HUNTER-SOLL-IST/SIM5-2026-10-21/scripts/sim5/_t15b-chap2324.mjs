// T15-B · CH23 reste (Koordination, WhatsApp, Berichte) + CH24 (Notation &
// Stellungnahme, et la garde S118.N02 : le QM n'y decide pas a la place du
// metier). Lecture seule.
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

const MOTS = ["Koordination", "WhatsApp", "Reichweite", "öffentlich", "privat", "Kopie", "senden", "Abbrechen",
  "Bericht", "Notation", "Stellungnahme", "Erfassen", "Antwort erfassen", "Frist", "Schuldfrage", "Keine",
  "gelesen", "bearbeitet", "Zuweisen", "Entwurf"];
const mots = (t) => { const o = {}; for (const w of MOTS) o[w] = (t.match(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")) || []).length; return o; };

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const out = { quand: new Date().toISOString(), lot: "T15-B", ecrans: {} };
const dir = dossierPreuve("CH23-CH24");

async function ecran(c, anc, nom, rx) {
  const loc = c.page.locator(`[data-anker="${anc}"]`).first();
  if (!await loc.count().then((n) => n > 0).catch(() => false)) return { entree_absente: true, anc };
  await loc.click({ timeout: 9000 }).catch(() => {});
  await c.page.waitForTimeout(7500);
  const t = await c.page.locator("body").innerText().then((x) => x.replace(/\n{2,}/g, "\n")).catch(() => "");
  const rec = { url: c.page.url(), mots: mots(t) };
  rec.ancres = await c.page.evaluate((s) => [...new Set(Array.from(document.querySelectorAll("[data-anker]"))
    .map((e) => e.getAttribute("data-anker")).filter((a) => a && new RegExp(s, "i").test(a)))], rx).catch(() => []);
  rec.boutons = await c.page.evaluate(() => Array.from(document.querySelectorAll("button,[role=button]"))
    .map((e) => ({ t: (e.innerText || "").trim().slice(0, 46), off: e.disabled === true }))
    .filter((b) => b.t && /erfass|antwort|senden|teilen|kopie|zuweis|bericht|notation|stellung|neu|anleg|whatsapp|abbrech/i.test(b.t)).slice(0, 22)).catch(() => []);
  const i = Math.max(t.indexOf("Nach Nutzung ordnen"), 0);
  rec.extrait = t.slice(i + 40, i + 1600);
  await c.page.screenshot({ path: join(dir, `${nom}.png`), fullPage: true }).catch(() => {});
  return rec;
}
const dire = (nom, r) => {
  console.log(`\n=== ${nom} ${r.entree_absente ? "ENTREE ABSENTE (" + r.anc + ")" : "-> " + r.url}`);
  if (r.entree_absente) return;
  console.log(` mots: ${JSON.stringify(r.mots)}`);
  console.log(` ancres: ${JSON.stringify(r.ancres)}`);
  console.log(` boutons: ${JSON.stringify(r.boutons.map((b) => b.t + (b.off ? "[off]" : "")))}`);
};

try {
  nouveauGeste("CH23-24-tl");
  let c = await ouvrirCompte(browser, "p-rolle-teamleiter", { pfad: "/" });
  try {
    await c.page.waitForTimeout(9000);
    for (const [anc, nom, rx] of [["menue-eintrag-koord", "tl-koord", "koord|zuweis|aufgab"],
                                  ["menue-eintrag-wa", "tl-whatsapp", "wa|whats|reichweite|kopie"],
                                  ["menue-eintrag-notation", "tl-notation", "notation|stellung|erfass|frist"]]) {
      out.ecrans[nom] = await ecran(c, anc, nom, rx); dire(nom, out.ecrans[nom]);
    }
  } finally { await fermerCompte(c).catch(() => {}); }

  nouveauGeste("CH23-24-chefin");
  c = await ouvrirCompte(browser, "p-rolle-chefin", { pfad: "/" });
  try {
    await c.page.waitForTimeout(9000);
    out.menu_chefin = await c.page.evaluate(() => [...new Set(Array.from(document.querySelectorAll("[data-anker]"))
      .map((e) => e.getAttribute("data-anker")).filter((a) => a && /menue-eintrag/.test(a)))]).catch(() => []);
    console.log("\nmenu chefin:", JSON.stringify(out.menu_chefin));
    for (const [anc, nom, rx] of [["menue-eintrag-berichte", "gf-berichte", "bericht"],
                                  ["menue-eintrag-notation", "gf-notation", "notation|stellung|erfass"]]) {
      out.ecrans[nom] = await ecran(c, anc, nom, rx); dire(nom, out.ecrans[nom]);
    }
  } finally { await fermerCompte(c).catch(() => {}); }

  // S118.N02 : le QM a-t-il Notation & Stellungnahme ?
  nouveauGeste("S118-N02-qm");
  c = await ouvrirCompte(browser, "p-rolle-qm", { pfad: "/" });
  try {
    await c.page.waitForTimeout(9000);
    out.qm_a_notation = await c.page.evaluate(() => !!document.querySelector('[data-anker="menue-eintrag-notation"]')).catch(() => null);
    out.ecrans["qm-notation"] = await ecran(c, "menue-eintrag-notation", "qm-notation", "notation|stellung|erfass");
    dire("qm-notation", out.ecrans["qm-notation"]);
    console.log("QM a l entree Notation ?", out.qm_a_notation);
  } finally { await fermerCompte(c).catch(() => {}); }
} catch (e) { out.echec = String((e && e.message) || e); console.log("ECHEC " + out.echec); }
finally { await browser.close().catch(() => {}); }
writeFileSync(join(dir, "chap23-24.json"), JSON.stringify(out, null, 2));
console.log("\njournal écrit");
