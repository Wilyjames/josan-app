// C2-ROLLEN16 · INFO-STANDARD §5 : je Profil der erste Schirm (Text oben, Bild) und die Klicks bis zu jeder täglichen Arbeit.
//   KARTE=<CLES> BANK_TMP=<Ordner> node scripts/c2-rollen16/ankunft.mjs <Ausgabe> [Breite] [Profil,Profil]
import path from "node:path"; import fs from "node:fs";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs"; import { prodRechtePosen } from "./prod-rechte.mjs";
const [aus, breite = "1440", nur = ""] = process.argv.slice(2); fs.mkdirSync(aus, { recursive: true });
export const TAEGLICH = { master: "plan,stamm,verlauf,mein_zwilling", chefin: "cockpit,plan,entscheidungen,finanzen,rentab,ln", teamleiter: "koord,todosall,ziele,rentab,plan", einsatzleiter: "plan,unbest,wa,antr,fzzuord", verwaltung: "dokumente,schulungen,psakleidung,urlaubverw,stamm",
  lnb: "ln,projekte,plan", material: "material,matverfolgung,postfach", lohn: "lohn,lohnauto,lohnmonat,durchfuehrung,urlaubverw,loehne", projektmanager: "projekte,ln,plan", qm: "qmcockpit,abweichungen,auditmappe,dokumentation", fahrgemeinschaft: "fahrgemeinschaft,plan",
  fuhrpark: "fzliste,fzkosten,fzwartung,fzzuord", kraftstoff: "fuel", unterkunft: "unterkunft", statistiker: "statzuord,statkosten,finanzen,projekte" };
const bank = await bankStarten({ karte: process.env.KARTE, welt: prodRechtePosen }); const alles = [];
for (const [drole, liste] of Object.entries(TAEGLICH)) {
  if (nur && !nur.split(",").includes(drole)) continue;
  const s = await bank.sitzung({ drole, breite: Number(breite), planspiel: false }), P = s.page; await s.ruhig(15000, 900);
  const oben = await P.evaluate(() => { const m = document.querySelector("main") || document.body, h = innerHeight; const aus = [], w = document.createTreeWalker(m, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) { const t = n.textContent.trim(); if (!t) continue; const r = n.parentElement.getBoundingClientRect(); if (r.width && r.height && r.top < h && r.bottom > 0 && getComputedStyle(n.parentElement).visibility !== "hidden") aus.push(t); } return aus.join(" | ").slice(0, 2500); });
  await s.bild(path.join(aus, `ankunft-${drole}-${breite}.jpg`));
  const ort = new URL(P.url()).pathname, menue = async () => P.evaluate(() => [...document.querySelectorAll('[data-anker^="menue-eintrag-"]')].filter((e) => e.checkVisibility && e.checkVisibility() && e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().right > 0 && e.getBoundingClientRect().left < innerWidth).map((e) => e.getAttribute("data-anker").slice(14)));
  const offen0 = await menue(), leiste = await P.evaluate(() => [...document.querySelectorAll("nav button, nav a, .bottomnav button, [data-anker^=menue]")].filter((e) => e.checkVisibility() && e.getBoundingClientRect().width).map((e) => (e.getAttribute("data-anker") || "") + "~" + e.innerText.trim().replace(/\s+/g, " ").slice(0, 40)));
  // Wege : ein Klick = Eintrag des Menüs, zwei = Eintrag, dann Reiter des dunklen Bandes. Gezählt wird die Adresse, die wirklich aufgeht.
  const wege = { [ort.split("/")[1]]: 0 }; const merke = (n) => { const v = new URL(P.url()).pathname.split("/")[1]; if (!(v in wege) || wege[v] > n) wege[v] = n; };
  const schmal = Number(breite) < 900, auf = async () => { if (schmal) { await P.locator('[data-anker="menue-oeffnen"]:visible').first().click({ timeout: 4000 }).catch(() => {}); await P.waitForTimeout(350); } };
  await auf(); const eintraege = await menue(); if (schmal) await P.keyboard.press("Escape");
  const BAND = 'nav [data-anker^="zentrale."], nav[data-anker^="zentrale"] button', band = () => P.evaluate((q) => [...document.querySelectorAll(q)].filter((e) => e.checkVisibility() && e.getBoundingClientRect().width && /^(BUTTON|A)$/.test(e.tagName)).map((e) => e.getAttribute("data-anker")).filter(Boolean), BAND);
  for (const id of eintraege) {
    const hin = async () => { if (!(await P.locator(schmal ? '[data-anker="menue-oeffnen"]:visible' : `[data-anker="menue-eintrag-${id}"]:visible`).count())) { await s.geh(ort); await s.ruhig(8000, 500); } if (schmal) await auf(); await P.locator(`[data-anker="menue-eintrag-${id}"]:visible`).first().click({ timeout: 5000 }); await P.waitForTimeout(450); };
    try { await hin(); merke(schmal ? 2 : 1); const b = [...new Set(await band())];
      for (const t of b) { try { if (!(await P.locator(`nav [data-anker="${t}"]:visible`).count())) await hin(); await P.locator(`nav [data-anker="${t}"]:visible`).first().click({ timeout: 2500 }); await P.waitForTimeout(350); merke(schmal ? 3 : 2); } catch { /* der Reiter ist weg */ } }
    } catch (e) { if (!alles.fehlbild) { alles.fehlbild = 1; await s.bild(path.join(aus, "fehl.jpg")); } console.log("  !", drole, id, String(e.message).replace(/\s+/g, " ").slice(0, 700)); }
  }
  alles.push({ drole, ort, oben, offen0, leiste, wege, gesucht: liste.split(",") }); fs.writeFileSync(path.join(aus, `ankunft-${breite}${nur ? "-" + nur.replace(/,/g, "_") : ""}.json`), JSON.stringify(alles, null, 1)); console.log(drole, ort, offen0.length); await s.zu();
}
await bank.zu?.(); process.exit(0);
