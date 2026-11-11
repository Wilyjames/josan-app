// ============================================================
//  PROFILS 1111 · M2.p-gf-f · SONDE : qui voit et peut cocher « Alle Rechte » (stammdaten.alle_rechte) ?
//  Lit role_permissions (rechte.write) dans le monde de banc, puis, pour le rôle donné, la section de stamm :
//  présente ?, cases actives ?, et UN clic sur une case (monde de banc jetable, local) : que répond le serveur, que dit l'écran ?
//    node scripts/profils-1111/gf-f-rechte-probe.mjs [--rolle chefin] [--klick]
// ============================================================
import { starten, warten } from "./gf-f-lib.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const rolle = arg("rolle", "chefin");
const h = await starten();
const q = async (sql) => (await h.db.query(sql)).rows;
console.log("DB rechte.write :", JSON.stringify(await q("select rolle from public.role_permissions where permission='rechte.write' order by 1")));
const c = await h.kontext(1440); const page = await c.newPage(); await h.anmelden(page, rolle);
await h.menue(page, "stamm"); await warten(3500);
const sek = await page.evaluate(() => { const s = document.querySelector('[data-anker="stammdaten.alle_rechte"]'); if (!s) return null;
  const b = [...s.querySelectorAll("input[type=checkbox]")]; const first = b.find((x) => !x.disabled);
  return { kopf: s.innerText.replace(/\s+/g, " ").slice(0, 300), boxen: b.length, aktiv: b.filter((x) => !x.disabled).length, erste: first ? (first.getAttribute("aria-label") || first.title || first.closest("tr")?.innerText.replace(/\s+/g, " ").slice(0, 80)) : null }; });
console.log("SECTION Alle Rechte :", JSON.stringify(sek));
const mod = await page.evaluate(() => { const s = [...document.querySelectorAll("main h2,main h3,main .sec-t")].find((e) => /Module je Profil/.test(e.innerText)); const box = s && s.closest("[data-anker]"); return box ? { anker: box.getAttribute("data-anker"), aktiv: [...box.querySelectorAll("input,select,button")].filter((x) => !x.disabled).length } : null; });
console.log("SECTION Module je Profil :", JSON.stringify(mod));
if (process.argv.includes("--klick") && sek && sek.aktiv) {
  const n0 = h.antworten.length; const toasts = [];
  page.on("console", (m) => { if (m.type() === "error") toasts.push("console " + m.text().slice(0, 120)); });
  await page.evaluate(() => { const s = document.querySelector('[data-anker="stammdaten.alle_rechte"]'); const b = [...s.querySelectorAll("input[type=checkbox]")].find((x) => !x.disabled); b.scrollIntoView(); b.click(); });
  await warten(3000);
  console.log("APRÈS CLIC, requêtes :", JSON.stringify(h.antworten.slice(n0).filter((a) => a.m !== "GET").map((a) => `${a.m} ${a.pfad.slice(0, 80)} ${a.status}`)));
  console.log("ÉCRAN :", JSON.stringify(await page.evaluate(() => [...document.querySelectorAll(".toast,[role=alert],[role=status],.tst")].map((e) => e.innerText.trim().slice(0, 200)).filter(Boolean))), toasts.slice(0, 3));
}
await h.schluss(); process.exit(0);
