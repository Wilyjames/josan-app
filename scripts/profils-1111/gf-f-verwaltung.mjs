// ============================================================
//  PROFILS 1111 · M2.p-gf-f · SONDE : Verwaltung & System (stamm), Rechte, Papierkorb, Diagnose — par rôle.
//  Relève les sections (data-anker) de stamm, la présence de la matrice des droits et de ses cases actives,
//  le Papierkorb (dokumente), l'état d'erreur de Diagnose. Lecture seule.
//    node scripts/profils-1111/gf-f-verwaltung.mjs [--rolle chefin|master] [--taille 1440]
// ============================================================
import { starten, warten } from "./gf-f-lib.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const rolle = arg("rolle", "chefin"); const taille = Number(arg("taille", "1440"));
const h = await starten(); const c = await h.kontext(taille); const page = await c.newPage(); await h.anmelden(page, rolle);
await h.menue(page, "stamm"); await warten(3000);
console.log("STAMM", JSON.stringify(await page.evaluate(() => {
  const m = document.querySelector("main"); const anker = [...m.querySelectorAll("[data-anker]")].map((e) => e.getAttribute("data-anker")).filter((a, i, x) => x.indexOf(a) === i);
  const rechte = m.querySelector('[data-anker="stammdaten.alle_rechte"]');
  const boxen = rechte ? [...rechte.querySelectorAll("input[type=checkbox]")] : [];
  return { anker: anker.slice(0, 60), nAnker: anker.length, rechte: !!rechte, boxen: boxen.length, aktiv: boxen.filter((b) => !b.disabled).length, titres: [...m.querySelectorAll("h2,h3,.sec-t")].map((e) => e.innerText.trim().slice(0, 40)).slice(0, 40) };
})));
await h.menue(page, "dokumente"); await warten(2500);
console.log("DOKUMENTE", JSON.stringify(await page.evaluate(() => { const m = document.querySelector("main"); const t = m.innerText; return { papierkorb: /Papierkorb/.test(t), um: (t.match(/.{0,60}Papierkorb.{0,80}/) || [""])[0].replace(/\s+/g, " ") }; })));
await h.menue(page, "diagnose"); await warten(3000);
console.log("DIAGNOSE", JSON.stringify(await page.evaluate(() => { const m = document.querySelector("main"); const t = m.innerText.replace(/\s+/g, " "); return { pfad: location.pathname, len: t.length, speicher: (t.match(/.{0,80}(Speicher|Server nicht erreichbar|Nicht berechtigt|Fehler).{0,120}/) || [""])[0] }; })));
await h.schluss(); process.exit(0);
