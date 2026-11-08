// ============================================================
//  T15-B · CHAPITRE 23 — S113 (consigne collective / Schwarzes Brett),
//  S114 (Teamleiter assigne), S115 (vérifier puis renvoyer), S116 (objectif,
//  échéance, rapport), S117 (Showroom et WhatsApp selon leur portée).
//  Lecture seule : on ouvre les écrans du chemin source avec le profil du
//  chemin source et on relève portes, gestes offerts et états vides.
//  Rien n'est publié, assigné, vérifié, envoyé ni partagé.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

const MOTS = ["Schwarzes Brett", "Aushang", "Aushänge", "Anschlag", "Zuweisen", "Koordination", "Aufgabe",
  "Ziele", "Überwachung", "Bericht", "Showroom", "WhatsApp", "Erledigt", "geprüft", "Prüfen", "Abschließen",
  "Nachbesserung", "Unzureichend", "gelesen", "Empfänger", "Reichweite", "öffentlich", "privat", "Keine", "leer"];
const mots = (t) => { const o = {}; for (const w of MOTS) o[w] = (t.match(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")) || []).length; return o; };

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const out = { chapitre: 23, quand: new Date().toISOString(), lot: "T15-B", ecrans: {} };
const dir = dossierPreuve("CH23");

async function ouvrirEtLire(c, anc, nom, rxAncre) {
  const loc = c.page.locator(`[data-anker="${anc}"]`).first();
  if (!await loc.count().then((n) => n > 0).catch(() => false)) return { entree_absente: true, anc };
  await loc.click({ timeout: 9000 }).catch(() => {});
  await c.page.waitForTimeout(7500);
  const t = await c.page.locator("body").innerText().then((x) => x.replace(/\n{2,}/g, "\n")).catch(() => "");
  const rec = { url: c.page.url(), mots: mots(t) };
  rec.ancres = await c.page.evaluate((s) => [...new Set(Array.from(document.querySelectorAll("[data-anker]"))
    .map((e) => e.getAttribute("data-anker")).filter((a) => a && new RegExp(s, "i").test(a)))], rxAncre).catch(() => []);
  rec.boutons = await c.page.evaluate(() => Array.from(document.querySelectorAll("button,[role=button]"))
    .map((e) => ({ t: (e.innerText || "").trim().slice(0, 44), off: e.disabled === true }))
    .filter((b) => b.t && /zuweis|erledig|prüf|pruef|abschl|nachbess|unzureich|aushang|anschlag|senden|teilen|whatsapp|ziel|bericht|neu|erfass|anleg/i.test(b.t)).slice(0, 22)).catch(() => []);
  const i = Math.max(t.indexOf("Nach Nutzung ordnen"), 0);
  rec.extrait = t.slice(i + 40, i + 1500);
  await c.page.screenshot({ path: join(dir, `${nom}.png`), fullPage: true }).catch(() => {});
  return rec;
}

try {
  // --- Teamleiter : Koordination / Aufgaben / Ziele / Überwachung (S114, S115, S116) ---
  nouveauGeste("CH23-teamleiter");
  let c = await ouvrirCompte(browser, "p-rolle-teamleiter", { pfad: "/" });
  try {
    await c.page.waitForTimeout(9000);
    out.menu_teamleiter = await c.page.evaluate(() => [...new Set(Array.from(document.querySelectorAll("[data-anker]"))
      .map((e) => e.getAttribute("data-anker")).filter((a) => a && /menue-eintrag/.test(a)))]).catch(() => []);
    console.log("menu teamleiter:", JSON.stringify(out.menu_teamleiter));
    for (const [anc, nom] of [["menue-eintrag-todos", "tl-aufgaben"], ["menue-eintrag-koordination", "tl-koordination"],
                              ["menue-eintrag-ziele", "tl-ziele"], ["menue-eintrag-ueberwachung", "tl-ueberwachung"]]) {
      out.ecrans[nom] = await ouvrirEtLire(c, anc, nom, "aufgab|todo|ziel|ueberw|zuweis|koord");
      const r = out.ecrans[nom];
      console.log(`\n=== ${nom} ${r.entree_absente ? "ENTREE ABSENTE" : "-> " + r.url}`);
      if (!r.entree_absente) { console.log(` mots: ${JSON.stringify(r.mots)}`); console.log(` ancres: ${JSON.stringify(r.ancres)}`); console.log(` boutons: ${JSON.stringify(r.boutons.map((b) => b.t + (b.off ? "[off]" : "")))}`); }
    }
  } finally { await fermerCompte(c).catch(() => {}); }

  // --- Einsatzleitung : Showroom, WhatsApp, Aushänge (S113, S117) ---
  nouveauGeste("CH23-einsatzleiter");
  c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/" });
  try {
    await c.page.waitForTimeout(9000);
    for (const [anc, nom] of [["menue-eintrag-showroom", "el-showroom"], ["menue-eintrag-whatsapp", "el-whatsapp"],
                              ["menue-eintrag-bestaetigungen", "el-bestaetigungen"]]) {
      out.ecrans[nom] = await ouvrirEtLire(c, anc, nom, "showroom|whatsapp|aushang|anschlag|bestaetig|reichweite");
      const r = out.ecrans[nom];
      console.log(`\n=== ${nom} ${r.entree_absente ? "ENTREE ABSENTE" : "-> " + r.url}`);
      if (!r.entree_absente) { console.log(` mots: ${JSON.stringify(r.mots)}`); console.log(` ancres: ${JSON.stringify(r.ancres)}`); console.log(` boutons: ${JSON.stringify(r.boutons.map((b) => b.t + (b.off ? "[off]" : "")))}`); }
    }
  } finally { await fermerCompte(c).catch(() => {}); }
} catch (e) { out.echec = String((e && e.message) || e); console.log("ECHEC " + out.echec); }
finally { await browser.close().catch(() => {}); }
writeFileSync(join(dir, "chap23.json"), JSON.stringify(out, null, 2));
console.log("\njournal écrit");
