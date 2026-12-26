// ZWILLING-SMART-4 · 26.12.2026 — LES TROIS PLANS ET LES NACHWEISE, DANS L'APP CONSTRUITE (monde inventé) : une pièce ordinaire et une pièce médicale échues, trois profils,
// la page et Wily. Ne doit placer aucune des deux personnes ; qui ne peut pas savoir la part médicale le lit écrit.
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/ziel-nachweise-1226.mjs --karte <CLES.tsv> --dist <dist> [--aus 1 : clé éteinte, pour comparer] [--bilder d] [--breite 390] [--profile a,b]
import fs from "node:fs"; import path from "node:path"; import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, breite = Number(arg("breite", "1440")), ORT = "Neudorf Testfeld", KEY = "zwilling:ziel_nachweise_1226", an = arg("aus") !== "1";
let rot = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${d}` : ""}`); if (!w) rot++; return w; };
const bis = async (f, max = 30000) => { const t = Date.now(); let x; while (Date.now() - t < max) { x = await f(); if (x) return x; await new Promise((r) => setTimeout(r, 200)); } return x; };
const WER = {};
async function welt(db) {
  await db.query("select set_config('request.jwt.claims', '', false)"); await db.exec("set session_replication_role = replica");
  const hol = async (k) => { const r = (await db.query("select value from public.app_state where key = $1", [k])).rows[0]; return typeof r.value === "string" ? JSON.parse(r.value) : r.value; };
  const sd = await hol("app:stammdaten"), v = await hol("state:verwaltung"), l = sd.mitarbeiter.filter((m) => m && m.id), fn = ["100", "150", "200", "300"];
  WER.schein = l[Number(arg("schein", "1"))]; WER.medizin = l[Number(arg("medizin", "2"))];
  v.dokumentTypen = [...(v.dokumentTypen || []), { id: "zn-s", name: "Schein (Übung)", kategorie: "schein", voraussetzungFuerFunktionen: fn }, { id: "zn-m", name: "Eignung (Übung)", kategorie: "medizinisch", voraussetzungFuerFunktionen: fn }];
  v.maDokumente = [...(v.maDokumente || []), ...[["zn-s", WER.schein], ["zn-m", WER.medizin]].map(([typId, m]) => ({ id: `${typId}-1`, mitarbeiterId: m.id, typId, ablaufAm: "2026-12-01", createdAt: "2026-01-10T08:00:00Z", pruefung: { status: "geprueft" } }))];
  await db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:verwaltung'", [JSON.stringify(v)]); await db.exec("set session_replication_role = origin");
}
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), bauen: false, an: ["josan:zwilling_eins_1223", "zwilling:ziel_drei_plaene_1224", ...(an ? [KEY] : [])], weltFertig: welt });
for (const drole of arg("profile", "chefin,einsatzleiter,fuhrpark").split(",")) {
  const s = await bank.sitzung({ drole, breite, planspiel: false, skala: arg("bilder") ? 2 : 1 }), p = s.page;
  const bild = async (n) => { if (!arg("bilder")) return; fs.mkdirSync(arg("bilder"), { recursive: true }); for (const t of ["light", "dark"]) { await p.evaluate((x) => { document.documentElement.dataset.theme = x; }, t); await p.waitForTimeout(250); await p.screenshot({ path: path.join(arg("bilder"), `${breite}-${t === "dark" ? "dunkel" : "hell"}-${drole}-${n}.png`) }); } await p.evaluate(() => { document.documentElement.dataset.theme = "light"; }); };
  try {
    await s.geh("/plan"); await s.ruhig(); await s.geh("/zwilling_regler"); await s.ruhig();
    const reiter = await p.waitForSelector('[data-tab="vergleich"]', { timeout: 20000 }).catch(() => null);
    if (!reiter) { console.log(`     ${drole} : cette page n'est pas à ce profil`); await s.zu(); continue; }
    await reiter.click(); await p.waitForSelector("[data-ziel-aendern] summary", { timeout: 60000 }); await p.click("[data-ziel-aendern] summary");
    await p.fill("[data-ziel-baustelle]", ORT); await p.press("[data-ziel-baustelle]", "Tab");
    await p.waitForFunction((o) => { const t = document.querySelector("[data-ziel-titel]"); return t && t.textContent.includes(o) && document.querySelector("[data-plan]") && !document.querySelector(".zp [aria-busy=true]"); }, ORT, { timeout: 90000 });
    await p.evaluate(() => document.querySelectorAll(".zp details").forEach((d) => { d.open = true; }));
    const t = (await p.innerText(".zp")).replace(/\s+/g, " "), satz = await p.locator("[data-ziel-nachweis]").innerText().catch(() => ""), da = (m) => t.includes(m.name) || (m.kuerzel && new RegExp(`(?:^|[\\s,·])${m.kuerzel}(?=[\\s,·])`).test(t));
    console.log(`     ${drole} · ${satz || "(aucune phrase)"} · Schein placé : ${da(WER.schein)} · médical placé : ${da(WER.medizin)} · ${t.slice(0, 260)}`);
    if (an) { ok(`${drole} : la pièce ordinaire échue, personne pas placée`, !da(WER.schein)); ok(`${drole} : la part médicale : pas placée, ou dit « nicht geprüft »`, !da(WER.medizin) || /Medizinische Nachweise sind nicht geprüft/.test(satz)); ok(`${drole} : la phrase est là, sans nom`, /^Nachweise geprüft/.test(satz) && !satz.includes(WER.schein.name)); }
    await p.locator("[data-ziel-nachweis]").evaluate((e) => e.scrollIntoView({ block: "center" })).catch(() => {}); await bild("plan");
  } catch (e) { ok(`${drole} : parcours`, false, e.message.slice(0, 300)); await bild("fehler").catch(() => {}); }
  await s.zu();
}
await bank.zu(); console.log(rot ? `${rot} ROT` : "TOUT OK"); process.exit(rot ? 1 : 0);
