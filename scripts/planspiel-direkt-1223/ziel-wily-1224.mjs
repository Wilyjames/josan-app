// ZWILLING-SMART-4, T4 · 24.12.2026 — LE BUT DIT À WILY, DANS L'APP MONTÉE (monde inventé) : « Mach mir einen Plan für 3 Mann in … » → trois cartes → « Nimm Plan B » → Ja → « Mach es rückgängig » → Ja.
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/ziel-wily-1224.mjs --karte <CLES.tsv> [--dist d | --quelle http://127.0.0.1:5199] [--bilder d] [--breite 1440]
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
const bank = await bankStarten({ karte: arg("karte"), an: ["josan:zwilling_eins_1223", "zwilling:ziel_drei_plaene_1224", "zwilling:ein_gedaechtnis_1224"], ...(arg("quelle") ? { quelle: arg("quelle") } : arg("dist") ? { dist: arg("dist") } : {}), weltFertig: welt }), db = bank.db;
const frage = async (s, p) => (await db.query(s, p)).rows, json = (v) => (typeof v === "string" ? JSON.parse(v) : v);
const lage = async () => { const kv = async (k) => json(((await frage("select value from public.app_state where key = $1", [k]))[0] || {}).value) || {};
  const h = ((await kv("state:unterkunft")).unterkuenfte || []).find((x) => x.id === "zj-uk"), g = await frage("select * from public.notifications order by created_at"), v2 = await kv("state:notifv2"), v = (await kv("state:fahrgemeinschaft_vorschlaege")).vorschlaege || [];
  const wochen = (await frage("select key, value from public.app_state where key like 'plan:week:%'")).filter((w) => JSON.stringify(w.value).includes(ORT)).map((w) => w.key);
  return { betten: (h && h.belegungen) || [], glocken: [...g, ...v2].filter((n) => /^uk-|unterkunft|aufenthalt/i.test(`${n.id} ${n.typ} ${n.titel}`)).map((n) => ({ id: String(n.id), an: String(n.an || n.fuer || n.empfaenger || n.ma_id || n.mitarbeiter_id || ""), titel: n.titel || "", text: n.text || "" })), alle: [...v2], vorschlaege: v.filter((x) => x.baustelle === ORT), wochen }; };
const kurz = (l) => `lits ${l.betten.length} (muets ${l.betten.filter((b) => b.still).length}) · cloches logement ${l.glocken.length} · trajets proposés ${l.vorschlaege.length} · Wochenplan ${l.wochen.length ? "oui" : "non"}`;


const s = await bank.sitzung({ drole: "chefin", breite, planspiel: false, skala: arg("bilder") ? 2 : 1 }), p = s.page;
const bild = async (n) => { if (!arg("bilder")) return; fs.mkdirSync(arg("bilder"), { recursive: true }); for (const t of ["light", "dark"]) { await p.evaluate((x) => { document.documentElement.dataset.theme = x; }, t); await p.waitForTimeout(250); await p.screenshot({ path: path.join(arg("bilder"), `wily-${breite}-${t === "dark" ? "dunkel" : "hell"}-${n}.png`) }); } await p.evaluate(() => { document.documentElement.dataset.theme = "light"; }); };
const fehlerLog = []; p.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") fehlerLog.push(m.text().slice(0, 900)); }); p.on("pageerror", (e) => fehlerLog.push(String(e.stack).slice(0, 900)));
const sag = async (t) => { const e = p.locator("#assistent-eingabe").filter({ visible: true }).first(); await e.fill(t); await e.press("Enter"); };
const sicht = (sel) => p.evaluate((q) => { const l = [...document.querySelectorAll(q)].filter((e) => e.getClientRects().length); return l.length ? l.at(-1).innerText.replace(/[ \t]+/g, " ").trim() : ""; }, sel);
const faden = () => p.evaluate(() => [...document.querySelectorAll(".ja-antwort,[data-anker='assistent.befehl']")].filter((e) => e.getClientRects().length).map((e) => e.innerText.replace(/\s+/g, " ")).join(" || ").slice(-900));
try {
  await s.geh("/plan"); await s.ruhig(); await s.geh("/assistent"); await s.ruhig(12000, 1500);
  await sag(`Mach mir einen Plan für 3 Mann in ${ORT}`);
  const da = await bis(() => sicht('[data-block="zwilling_drei_plaene"]'), 90000); console.log("     " + da.replace(/\n+/g, "\n     "));
  if (!ok("trois plans dans le fil", (da.match(/Plan [ABC] ·/g) || []).length === 3)) console.log("     fil :", await faden(), "· Feld:", await p.evaluate(() => [...document.querySelectorAll("#assistent-eingabe")].map((e) => [e.value, e.getClientRects().length])), "· Schirm:", (await sicht(".ja")).slice(0, 700).replace(/\n+/g, " / "));
  await p.locator('[data-block="zwilling_drei_plaene"]').last().evaluate((e) => e.scrollIntoView({ block: "center" })).catch(() => {}); await bild("1-drei-plaene");
  let l = await lage(); ok("rien n'est écrit", !l.wochen.length && !l.betten.length);
  const knopf = p.getByRole("button", { name: "Nimm Plan B", exact: true }).filter({ visible: true }).last(), k = await knopf.boundingBox().catch(() => null); ok(`le bouton « Nimm Plan B » se touche (${breite < 700 ? 44 : 36} px)`, !!k && k.height >= (breite < 700 ? 43.5 : 35.5), k ? `${Math.round(k.width)} × ${Math.round(k.height)}` : "absent");
  await knopf.click(); await p.waitForSelector('[data-anker="assistent.befehl.ja"]:visible', { timeout: 60000 }).catch(async () => console.log("     fil :", await faden()));
  await p.locator('[data-anker="assistent.befehl"]').filter({ visible: true }).last().evaluate((e) => e.scrollIntoView({ block: "center" })); console.log("     carte :", (await sicht('[data-anker="assistent.befehl"]')).replace(/\s+/g, " ")); await bild("2-vor-dem-ja");
  await p.locator('[data-anker="assistent.befehl.ja"]').filter({ visible: true }).last().click(); await bis(async () => { l = await lage(); return l.wochen.length; }, 60000); await s.ruhig(8000); await bis(async () => { l = await lage(); return l.vorschlaege.length; }, 15000); await bild("3-eingetragen");
  ok("Ja : le Kasten est dans la semaine ; sans adresse, aucun lit n'est pris", l.wochen.length === 1 && !l.betten.length, kurz(l)); console.log("     fil :", await faden());
  await sag("Mach es rückgängig"); await p.waitForSelector('[data-anker="assistent.befehl.zurueck"]:visible', { timeout: 30000 }).catch(async () => console.log("     fil :", await faden())); await bild("4-rueckgaengig");
  await p.locator('[data-anker="assistent.befehl.zurueck"]').filter({ visible: true }).last().click(); await bis(async () => { l = await lage(); return !l.wochen.length; }, 60000); await s.ruhig(8000); l = await lage(); await bild("5-zurueck");
  ok("« Mach es rückgängig » + Ja : tout est reparti", !l.wochen.length && !l.betten.length && !l.vorschlaege.length, kurz(l)); console.log("     fil :", await faden());
  const rest = [...s.http4, ...s.konsole, ...fehlerLog.filter((x) => /Grenze|Rohtext/.test(x))].filter((x) => !/zwilling_neu_berechnet|assistent-ki|status of 40[04]/.test(x));   // la base du banc n'a pas les « neue Seiten » du Zwilling
  ok("aucune erreur du serveur ni de l'écran", !rest.length, rest.join(" | ").slice(0, 400));
} catch (e) { ok("parcours", false, e.stack.slice(0, 700)); await bild("fehler").catch(() => {}); }
await bank.zu(); console.log(rot ? `${rot} ROT` : "TOUT OK"); process.exit(rot ? 1 : 0);
