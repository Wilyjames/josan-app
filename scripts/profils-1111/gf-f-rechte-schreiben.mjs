// ============================================================
//  PROFILS 1111 · M2.p-gf-f · SONDE : la Geschäftsführung ÉCRIT-ELLE vraiment dans la matrice des droits ?
//  P019-F7 (supabase/seed.sql:158-163) sème `rechte.write` à geschaeftsfuehrung et teamleiter alors que
//  20261028030100 ④ et roles.js:1754 (DARF_RECHTE_AENDERN=["master"]) le réservent à l'admin.
//  Cette sonde ne lit pas le fichier : elle MESURE l'effet de bout en bout dans le monde de banc.
//    1. role_permissions avant ;  2. connexion en chefin, écran Stammdaten ;  3. la section est-elle là, les cases actives ?
//    4. un vrai clic Playwright sur une case ;  5. requêtes émises + toast ;  6. role_permissions après.
//  Monde de banc jetable, local, réseau coupé hors 127.0.0.1. Rien n'est écrit dans le dépôt.
//    TZ=UTC BANK_TMP=<tmp> node scripts/profils-1111/gf-f-rechte-schreiben.mjs [--rolle chefin]
// ============================================================
import { starten, warten } from "./gf-f-lib.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const rolle = arg("rolle", "chefin");
const h = await starten();
const q = async (sql) => (await h.db.query(sql)).rows;
const rapport = { rolle, tete: process.env.TETE || null };

rapport.rechte_write_vor = (await q("select rolle from public.role_permissions where permission='rechte.write' order by 1")).map((r) => r.rolle);
rapport.zeilen_vor = (await q("select count(*)::int n from public.role_permissions"))[0].n;
console.log("1. rechte.write en base :", JSON.stringify(rapport.rechte_write_vor), "· lignes :", rapport.zeilen_vor);

const c = await h.kontext(1440); const page = await c.newPage();
const fehler = []; page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text().slice(0, 160)); });
await h.anmelden(page, rolle);
await h.menue(page, "stamm"); await warten(4000);

rapport.sektion = await page.evaluate(() => {
  const s = document.querySelector('[data-anker="stammdaten.alle_rechte"]');
  if (!s) return null;
  const b = [...s.querySelectorAll("input[type=checkbox]")];
  const aktiv = b.filter((x) => !x.disabled);
  return { boxen: b.length, aktiv: aktiv.length, titel: (s.querySelector(".sec-t,h2,h3") || {}).innerText || null };
});
console.log("2. section « Alle Rechte » :", JSON.stringify(rapport.sektion));
if (!rapport.sektion || !rapport.sektion.aktiv) { console.log("pas de case active : rien à prouver ici"); await h.schluss(); process.exit(0); }

// quelle case : une VRAIE case de droit (data-anker="recht.<droit>.<profil>"), pas le filtre « Vorschau »
rapport.ziel = await page.evaluate(() => {
  const s = document.querySelector('[data-anker="stammdaten.alle_rechte"]');
  const b = [...s.querySelectorAll('input[type=checkbox][data-anker^="recht."]')].filter((x) => !x.disabled);
  if (!b.length) return { keine: true };
  const x = b.find((y) => y.checked) || b[0];     // décocher : le geste le plus parlant (retirer un droit)
  x.setAttribute("data-sonde", "1");
  return { anker: x.getAttribute("data-anker"), war_gehakt: x.checked, kasten_gesamt: s.querySelectorAll('input[type=checkbox][data-anker^="recht."]').length, kasten_aktiv: b.length };
});
console.log("3. case visée :", JSON.stringify(rapport.ziel));
if (rapport.ziel.keine) { console.log("aucune case de droit active : rien à prouver ici"); await h.schluss(); process.exit(0); }

const n0 = h.antworten.length;
// clic natif (la case est tout en bas d'un écran de ~22 000 px : Playwright la juge « non visible »)
await page.evaluate(() => { const x = document.querySelector('input[data-sonde="1"]'); x.scrollIntoView({ block: "center" }); x.click(); });
await warten(5000);

rapport.anfragen = h.antworten.slice(n0).filter((a) => a.m !== "GET").map((a) => `${a.m} ${a.pfad.slice(0, 110)} → ${a.status}`);
rapport.toast = await page.evaluate(() => [...document.querySelectorAll(".toast,[role=alert],[role=status],.tst")].map((e) => e.innerText.trim().replace(/\s+/g, " ").slice(0, 200)).filter(Boolean).slice(0, 6));
rapport.console_fehler = fehler.slice(0, 5);
console.log("4. requêtes non-GET après le clic :", JSON.stringify(rapport.anfragen));
console.log("5. toast :", JSON.stringify(rapport.toast), "· erreurs console :", JSON.stringify(rapport.console_fehler));

rapport.rechte_write_nach = (await q("select rolle from public.role_permissions where permission='rechte.write' order by 1")).map((r) => r.rolle);
rapport.zeilen_nach = (await q("select count(*)::int n from public.role_permissions"))[0].n;
const [art, grp, re, prof] = (() => { const t = rapport.ziel.anker.split("."); return [t[0], t[1], t.slice(1, -1).join("."), t[t.length - 1]]; })();
rapport.zeile_nach = (await q(`select rolle, permission from public.role_permissions where permission='${re}' order by 1`)).map((r) => r.rolle);
rapport.geschrieben = rapport.zeilen_nach !== rapport.zeilen_vor;
console.log("6. lignes après :", rapport.zeilen_nach, "· droit visé « " + re + " » après :", JSON.stringify(rapport.zeile_nach), "· la base a bougé :", rapport.geschrieben ? "OUI" : "non");

console.log("JSON " + JSON.stringify(rapport));
await h.schluss(); process.exit(0);
