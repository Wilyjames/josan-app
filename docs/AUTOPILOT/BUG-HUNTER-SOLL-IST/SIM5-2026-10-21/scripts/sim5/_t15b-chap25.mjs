// ============================================================
//  T15-B · CHAPITRE 25 — S121 (dépense manuelle Verwaltung), S122 (Eigene
//  Kosten du Statistiker), S123 (Kosten-Zuordnung : proposition vs
//  décision), S124 (Kosten-Inventar : origines chargées vs absentes),
//  S125 (résultat de A/B/C + Wirtschaft/DATEV).
//  Lecture seule : aucune Kostenposition saisie, aucune affectation decidee,
//  aucun export produit.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

const MOTS = ["Kostenposition", "Kosten", "Verpflegung", "Eigene Kosten", "Kostenmodell", "Zuordnung",
  "Vorschlag", "Entscheidung", "entschieden", "Pauschal", "Zurücksetzen", "Inventar", "geladen",
  "nicht geladen", "Quelle", "Rentabilität", "Wirtschaft", "DATEV", "Export", "Erlös", "Ergebnis",
  "Muster A", "Muster B", "Muster C", "SIM-A", "SIM-B", "SIM-C", "Keine", "nicht gemessen"];
const mots = (t) => { const o = {}; for (const w of MOTS) o[w] = (t.match(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")) || []).length; return o; };

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const out = { chapitre: 25, quand: new Date().toISOString(), lot: "T15-B", ecrans: {} };
const dir = dossierPreuve("CH25");

async function ecran(c, anc, nom, rx) {
  const loc = c.page.locator(`[data-anker="${anc}"]`).first();
  if (!await loc.count().then((n) => n > 0).catch(() => false)) return { entree_absente: true, anc };
  await loc.click({ timeout: 9000 }).catch(() => {});
  await c.page.waitForTimeout(8000);
  const t = await c.page.locator("body").innerText().then((x) => x.replace(/\n{2,}/g, "\n")).catch(() => "");
  const rec = { url: c.page.url(), mots: mots(t) };
  rec.ancres = await c.page.evaluate((s) => [...new Set(Array.from(document.querySelectorAll("[data-anker]"))
    .map((e) => e.getAttribute("data-anker")).filter((a) => a && new RegExp(s, "i").test(a)))], rx).catch(() => []);
  rec.boutons = await c.page.evaluate(() => Array.from(document.querySelectorAll("button,[role=button]"))
    .map((e) => ({ t: (e.innerText || "").trim().slice(0, 44), off: e.disabled === true }))
    .filter((b) => b.t && /erfass|neu|anleg|zuordn|entscheid|pauschal|zuruecks|zurücks|export|datev|korrig|wiederherst/i.test(b.t)).slice(0, 22)).catch(() => []);
  const i = Math.max(t.indexOf("Nach Nutzung ordnen"), 0);
  rec.extrait = t.slice(i + 40, i + 2000);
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
  nouveauGeste("CH25-verwaltung");
  let c = await ouvrirCompte(browser, "p-rolle-verwaltung", { pfad: "/" });
  try {
    await c.page.waitForTimeout(9000);
    out.ecrans["vw-kosten"] = await ecran(c, "menue-eintrag-kosten", "vw-kosten", "kosten|position|verpfleg");
    dire("vw-kosten", out.ecrans["vw-kosten"]);
  } finally { await fermerCompte(c).catch(() => {}); }

  nouveauGeste("CH25-statistiker");
  c = await ouvrirCompte(browser, "p-rolle-statistiker", { pfad: "/" });
  try {
    await c.page.waitForTimeout(9000);
    out.menu_statistiker = await c.page.evaluate(() => [...new Set(Array.from(document.querySelectorAll("[data-anker]"))
      .map((e) => e.getAttribute("data-anker")).filter((a) => a && /menue-eintrag/.test(a)))]).catch(() => []);
    console.log("menu statistiker:", JSON.stringify(out.menu_statistiker));
    for (const [anc, nom, rx] of [["menue-eintrag-statkosten", "st-kostenmodell", "kosten|eigene|modell"],
                                  ["menue-eintrag-statzuord", "st-zuordnung", "zuordn|vorschlag|entscheid|pauschal"],
                                  ["menue-eintrag-rentab", "st-rentab", "renta|wirtschaft|datev|export"]]) {
      out.ecrans[nom] = await ecran(c, anc, nom, rx); dire(nom, out.ecrans[nom]);
    }
  } finally { await fermerCompte(c).catch(() => {}); }
} catch (e) { out.echec = String((e && e.message) || e); console.log("ECHEC " + out.echec); }
finally { await browser.close().catch(() => {}); }
writeFileSync(join(dir, "chap25.json"), JSON.stringify(out, null, 2));
console.log("\njournal écrit");
