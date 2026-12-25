// ZWILLING-SMART-4 · 25.12.2026 — SEULE L'EINSATZLEITUNG PLANIFIE, DANS L'APP MONTÉE (monde inventé) : la Geschäftsführung propose son plan (page et Wily), une tâche naît, le Wochenplan ne bouge pas, « Rückgängig » ; l'Einsatzleitung, elle, a « übernehmen ».
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/ziel-vorschlag-1225.mjs --karte <CLES.tsv> [--dist d] [--bilder d] [--breite 1440] [--dunkel]
import fs from "node:fs"; import path from "node:path"; import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, breite = Number(arg("breite", "1440")), ORT = "Neudorf Testfeld", HAUS = "Haus Nah (Übung)";
let rot = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${d}` : ""}`); if (!w) rot++; return w; }, warte = (ms) => new Promise((r) => setTimeout(r, ms));
const bis = async (f, max = 30000) => { const t = Date.now(); let x; while (Date.now() - t < max) { x = await f(); if (x) return x; await warte(200); } return x; };
/** Tout le monde habite loin du chantier neuf ; une maison avec de la place est tout près. */
async function welt(db) {
  await db.query("select set_config('request.jwt.claims', '', false)");
  const hol = async (k) => { const r = (await db.query("select value from public.app_state where key = $1", [k])).rows[0]; return typeof r.value === "string" ? JSON.parse(r.value) : r.value; };
  const setz = (k, v) => db.query("update public.app_state set value = $2, version = version + 1 where key = $1", [k, JSON.stringify(v)]);
  const sd = await hol("app:stammdaten"); sd.mitarbeiter = sd.mitarbeiter.map((m, i) => ({ ...m, start: `Erfundene Straße ${i + 1}, 90001 Musterstadt` })); await setz("app:stammdaten", sd);
  const u = await hol("state:unterkunft"); u.unterkuenfte.push({ ...u.unterkuenfte[0], id: "zj-uk", name: HAUS, adresse: "Erfundene Allee 9, 12345 Neudorf", baustelle: "", plaetze: 12, betten: Array.from({ length: 12 }, (_, i) => `Bett ${i + 1}`), vertragsEnde: "2027-12-31", belegungen: [] }); await setz("state:unterkunft", u);
  const sp = (await db.query("select value from public.app_config where key = 'kv_spiegel'")).rows[0]; for (const k of Object.keys((sp && sp.value) || {})) await db.query("select public.kv_spiegel_angleichen($1, true)", [k]).catch(() => {});
}
const bank = await bankStarten({ karte: arg("karte"), an: ["josan:zwilling_eins_1223", "zwilling:ziel_drei_plaene_1224", "zwilling:ein_gedaechtnis_1224", "planung:nur_einsatzleitung_1225", "josan:wily_plattform_1224"], ...(arg("quelle") ? { quelle: arg("quelle") } : arg("dist") ? { dist: arg("dist") } : {}), weltFertig: welt }), db = bank.db;
const frage = async (s, p) => (await db.query(s, p)).rows, json = (v) => (typeof v === "string" ? JSON.parse(v) : v);
const lage = async () => { const kv = async (k) => json(((await frage("select value from public.app_state where key = $1", [k]))[0] || {}).value) || {};
  const h = ((await kv("state:unterkunft")).unterkuenfte || []).find((x) => x.id === "zj-uk"), g = await frage("select * from public.notifications order by created_at"), v2 = await kv("state:notifv2"), v = (await kv("state:fahrgemeinschaft_vorschlaege")).vorschlaege || [];
  const wochen = (await frage("select key, value from public.app_state where key like 'plan:week:%'")).filter((w) => JSON.stringify(w.value).includes(ORT)).map((w) => w.key);
  return { betten: (h && h.belegungen) || [], glocken: [...g, ...v2].filter((n) => /^uk-|unterkunft|aufenthalt/i.test(`${n.id} ${n.typ} ${n.titel}`)).map((n) => ({ id: String(n.id), an: String(n.an || n.fuer || n.empfaenger || n.ma_id || n.mitarbeiter_id || ""), titel: n.titel || "", text: n.text || "" })), alle: [...v2], vorschlaege: v.filter((x) => x.baustelle === ORT), wochen }; };
const kurz = (l) => `lits ${l.betten.length} (muets ${l.betten.filter((b) => b.still).length}) · cloches logement ${l.glocken.length} · trajets proposés ${l.vorschlaege.length} · Wochenplan ${l.wochen.length ? "oui" : "non"}`;


const todos = async () => { const v = json(((await frage("select value from public.app_state where key = 'state:koordination'"))[0] || {}).value) || {}; return (v.todos || []).filter((t) => t && !t.deletedAt && /^Vorschlag prüfen/.test(t.titel || "")); };
const seite = async (drole) => {
  const s = await bank.sitzung({ drole, breite, planspiel: false, skala: arg("bilder") ? 2 : 1 }), p = s.page; if (process.argv.includes("--dunkel")) await p.addInitScript(() => { const f = () => { if (document.documentElement) document.documentElement.dataset.theme = "dark"; }; f(); document.addEventListener("DOMContentLoaded", f); });
  await s.geh("/plan"); await s.ruhig(); 
  if (drole === "chefin") { await s.geh("/zwilling_regler"); await s.ruhig(); await p.waitForSelector('[data-tab="vergleich"]', { timeout: 30000 }); await p.click('[data-tab="vergleich"]'); }
  else { await s.geh("/assistent"); await s.ruhig(8000); await p.click('[data-anker="assistent.reiter-smart"]'); await p.getByText("Ziel nennen").filter({ visible: true }).first().click({ timeout: 60000 }); }   // l'Einsatzleitung n'a pas l'écran des réglages : son chemin est Smart
  await p.waitForSelector("[data-ziel-aendern] summary", { timeout: 90000 }); if (process.argv.includes("--dunkel")) await p.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
  if (!(await p.$("[data-ziel-wahl]:visible"))) await p.click("[data-ziel-aendern] summary"); await p.fill("[data-ziel-baustelle]", ORT); await p.press("[data-ziel-baustelle]", "Tab");
  await p.waitForFunction((o) => { const t = document.querySelector("[data-ziel-titel]"); return t && t.textContent.includes(o) && document.querySelector('[data-plan="B"]') && !document.querySelector(".zp [aria-busy=true]"); }, ORT, { timeout: 90000 });
  if (!(await p.$("[data-gewaehlt-fuss]"))) await p.click('[data-plan="B"] button'); await p.waitForSelector("[data-gewaehlt-fuss]", { timeout: 20000 }); return s;
};
const bild = async (s, n) => { if (!arg("bilder")) return; fs.mkdirSync(arg("bilder"), { recursive: true }); const e = await s.page.$(".zp"); await (e || s.page).screenshot({ path: path.join(arg("bilder"), `vorschlag-${breite}-${n}.png`) }); };
const sicht = (p, sel) => p.evaluate((q) => { const l = [...document.querySelectorAll(q)].filter((e) => e.getClientRects().length); return l.length ? l.at(-1).innerText.replace(/\s+/g, " ").trim() : ""; }, sel);
try {
  const s = await seite("chefin"), p = s.page; console.log("     unter dem Plan:", await sicht(p, "[data-gewaehlt-fuss]"));
  ok("Geschäftsführung : « Das entscheidet: Einsatzleitung. », « vorschlagen » statt « übernehmen »", !!(await p.$("[data-plan-vorschlagen]")) && !(await p.$("[data-plan-uebernehmen]")) && (await sicht(p, "[data-entscheidet]")) === "Das entscheidet: Einsatzleitung."); await bild(s, "1-wahl");
  const k = await p.locator("[data-plan-vorschlagen]").boundingBox(); ok("le bouton se touche", !!k && k.height >= (breite < 700 ? 43.5 : 35.5), k ? `${Math.round(k.width)} × ${Math.round(k.height)}` : "");
  await p.click("[data-plan-vorschlagen]"); await p.waitForSelector("[data-vorgeschlagen], [data-gewaehlt-fuss] [data-fehler]", { timeout: 30000 }); console.log("     danach:", await sicht(p, "[data-gewaehlt-fuss]")); await bild(s, "2-vorgeschlagen");
  let t = []; await bis(async () => { t = await todos(); return t.length; }, 20000); console.log("     Aufgabe:", t[0] && t[0].titel, "|", t[0] && (t[0].beschreibung || "").replace(/\n/g, " / "));
  ok("une tâche à l'Einsatzleitung, avec l'équipe ; le Wochenplan n'a pas bougé", t.length === 1 && t[0].besitzerRolle === "einsatzleiter" && t[0].beschreibung.includes(ORT) && !(await lage()).wochen.length);
  await p.click("[data-vorschlag-zurueck]"); await p.waitForSelector("[data-plan-vorschlagen], [data-gewaehlt-fuss] [data-fehler]", { timeout: 30000 }); await bis(async () => !(await todos()).length, 15000); ok("« Rückgängig » reprend la tâche", !(await todos()).length, await sicht(p, "[data-gewaehlt-fuss]"));
  // la même chose par Wily
  await s.geh("/assistent"); await s.ruhig(12000, 1500); const sag = async (x) => { const e = p.locator("#assistent-eingabe").filter({ visible: true }).first(); await e.fill(x); await e.press("Enter"); };
  await sag(`Mach mir einen Plan für 3 Mann in ${ORT}`); const da = await bis(() => sicht(p, '[data-block="zwilling_drei_plaene"]'), 90000); ok("Wily : trois plans", (da.match(/Plan [ABC] ·/g) || []).length === 3); await sag("Nimm Plan B");
  await p.waitForSelector('[data-anker="assistent.befehl.ja"]:visible', { timeout: 60000 }); console.log("     Karte:", await sicht(p, '[data-anker="assistent.befehl"]')); await p.locator('[data-anker="assistent.befehl.ja"]').filter({ visible: true }).last().click();
  await bis(async () => { t = await todos(); return t.length; }, 30000); ok("Wily : la même tâche, avec l'équipe ; le Wochenplan n'a pas bougé", t.length === 1 && t[0].besitzerRolle === "einsatzleiter" && /Noch nicht im Wochenplan/.test(t[0].beschreibung || "") && !(await lage()).wochen.length, t[0] && t[0].titel);
  const rest = [...s.http4, ...s.konsole].filter((x) => !/zwilling_neu_berechnet|assistent-ki|status of 40[04]/.test(x)); ok("aucune erreur", !rest.length, rest.join(" | ").slice(0, 400));
  const e = await seite("einsatzleiter"); ok("Einsatzleitung : « übernehmen », sans « vorschlagen »", !!(await e.page.$("[data-plan-uebernehmen]")) && !(await e.page.$("[data-plan-vorschlagen]"))); await bild(e, "3-einsatzleitung");
  await e.page.click("[data-plan-uebernehmen]"); await e.page.waitForSelector("[data-ja]", { timeout: 60000 }); await e.page.click("[data-ja]"); await e.page.waitForSelector('[data-getan="eingetragen"], [data-fehler]', { timeout: 90000 }); ok("Einsatzleitung : son « Ja » écrit la semaine", (await lage()).wochen.length === 1, await sicht(e.page, "[data-fehler]"));
} catch (e) { ok("parcours", false, e.stack.slice(0, 900)); }
await bank.zu(); console.log(rot ? `${rot} ROT` : "TOUT OK"); process.exit(rot ? 1 : 0);
