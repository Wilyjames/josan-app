// ZWILLING-SMART-4, T6 · 24.12.2026 — « Das habe ich gelernt » DANS L'APP MONTÉE (monde inventé) : la même ligne et le même nombre chez Smart, chez Wily et dans la ville.
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/gelernt-1224.mjs --karte <CLES.tsv> [--dist d | --quelle http://127.0.0.1:5199] --bilder d [--breiten 1440,390]
import fs from "node:fs"; import path from "node:path"; import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, aus = arg("bilder", "."); fs.mkdirSync(aus, { recursive: true });
let rot = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${d}` : ""}`); if (!w) rot++; return w; };
const lehre = (id, text, bereich, geltung) => ({ id, text, bereich, geltung, aktion: null, quelle: { verlaufIds: [], dokumente: [] }, autor: "Übungsleitung", autorRolle: "chefin", am: "2026-12-18T09:00:00.000Z", ereignisse: [] });
const LEHREN = [lehre("zg-1", "Am Güterbahnhof Musterstadt braucht das Team zwei Handlampen mehr.", "material", { kunde: "Kunde Eins" }), lehre("zg-2", "Beim Kunden Zwei unterschreibt nur die Bauleitung.", "ln", { kunde: "Kunde Zwei" }), lehre("zg-3", "Haus Übungsblick gibt den Schlüssel erst ab 16 Uhr aus.", "unterkunft", { unterkunft: "Haus Übungsblick" })];
async function welt(db) { await db.query("select set_config('request.jwt.claims', '', false)"); await db.query("insert into public.app_state (key, value, version) values ('state:lehren', $1, 900001) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [JSON.stringify(LEHREN)]); }
const bank = await bankStarten({ karte: arg("karte"), an: ["josan:zwilling_eins_1223", "zwilling:ein_gedaechtnis_1224", "zwilling:ziel_drei_plaene_1224"], ...(arg("quelle") ? { quelle: arg("quelle") } : { dist: arg("dist") }), weltFertig: welt });
const TUER = "[data-gelernt-tuer]", zeile = (p, wo) => p.evaluate(([t, w]) => [...document.querySelectorAll(t)].filter((e) => e.getClientRects().length && (!w || e.getAttribute("data-gelernt-tuer") === w)).map((e) => e.innerText.replace(/\s+/g, " ").trim()), [TUER, wo]);
const bis = async (f, max) => { const t = Date.now(); let x; while (Date.now() - t < max) { x = await f(); if (x) return x; await new Promise((r) => setTimeout(r, 300)); } return x; };
for (const breite of arg("breiten", "1440,390").split(",").map(Number)) {
  const s = await bank.sitzung({ drole: "chefin", breite, planspiel: false, skala: 2 }), p = s.page, bild = async (n) => { for (const t of ["light", "dark"]) { await p.evaluate((x) => { document.documentElement.dataset.theme = x; }, t); await p.waitForTimeout(250); await p.screenshot({ path: path.join(aus, `app-${breite}-${t === "dark" ? "dunkel" : "hell"}-${n}.png`) }); } await p.evaluate(() => { document.documentElement.dataset.theme = "light"; }); };   // le thème est un réglage du compte
  try {
    await s.ruhig(20000, 2000);
    for (const [n, wo, ort] of [["Lage", "lage", "/lage"], ["Wily", "wily", "/assistent"]]) {
      await s.geh(ort); await s.ruhig(12000, 1500); const da = await bis(async () => (await zeile(p, wo))[0], 25000); ok(`${breite} · ${n} : la ligne est là`, !!da, da || ""); if (!da) { await bild(`${wo}-fehlt`); continue; }
      const t = p.locator(`[data-gelernt-tuer="${wo}"]`).filter({ visible: true }).first(); await t.evaluate((e) => e.scrollIntoView({ block: "center" })); await p.waitForTimeout(400); await bild(wo); await t.locator("button").first().click(); await p.waitForTimeout(1200); await t.evaluate((e) => e.scrollIntoView({ block: "start" })); await p.evaluate(() => scrollBy(0, -90)); await bild(`${wo}-offen`);
    }
  } catch (e) { ok(`${breite}`, false, e.message.slice(0, 300)); }
  await s.zu();
}
// la troisième porte : la maison de la mémoire dans l'ancienne ville (390 : à 1440 la barre du haut couvre la maison)
await bank.kartePosen(["zwilling:ein_gedaechtnis_1224"], ["josan:zwilling_eins_1223", "planspiel:fassung_1223"]);
for (const breite of [390]) {
  const s = await bank.sitzung({ drole: "chefin", breite, skala: 2 }), p = s.page;
  try { const k = s.griff ? s.griff : await s.klick("org.gedaechtnis"); const da = k === true && await bis(async () => (await zeile(p, "stadt"))[0], 20000); ok(`${breite} · ville, maison de la mémoire : la ligne est là`, !!da, da || String(k));
    if (da) { const t = p.locator('[data-gelernt-tuer="stadt"]').filter({ visible: true }).first(); await t.scrollIntoViewIfNeeded(); await p.waitForTimeout(400); } await p.screenshot({ path: path.join(aus, `app-${breite}-hell-stadt.png`) }); await s.geh("/assistent"); const w = await bis(async () => (await zeile(p, "wily"))[0], 20000); ok(`${breite} · mêmes clés : Wily dit le même nombre que la ville`, !!da && w === da, `${da} / ${w}`); } catch (e) { ok(`${breite} ville`, false, e.message.slice(0, 300)); }
  await s.zu();
}
await bank.zu(); console.log(rot ? `${rot} ROT` : "TOUT OK"); process.exit(rot ? 1 : 0);
