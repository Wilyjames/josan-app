// DAS RADAR AM SCHIRM (Z4, 26.12.2026, Ordre des Chefs « die sieben Dimensionen ») — eine erfundene Welt mit echten Prüfungs-Risiken ; je Profil : was steht im Radar der Lage, mit Frist, Folge und Geste ?
// Danach wird jedes Risiko von einem zweiten Gerät geregelt : verschwindet es, ohne neu zu laden ?   KARTE=… DIST=… BANK_TMP=… [BREITE=390] node scripts/radar-1226/radar.mjs <bericht.json> [profil,profil]
import fs from "node:fs"; import { radarWelt } from "./welt.mjs";
const [aus = "radar.json", wer = "qm,chefin,master,teamleiter,einsatzleiter,verwaltung,lnb,projektmanager"] = process.argv.slice(2), B = Number(process.env.BREITE) || 1440;
const w = await radarWelt(), pause = (ms) => new Promise((r) => setTimeout(r, ms));
const { NK, nkSetzen, unfall } = w;
const lesen = (s) => s.page.evaluate(() => { const alle = [...document.querySelectorAll(".lgn-dims details[data-dimension]")]; return alle.map((d) => ({ id: d.dataset.dimension, gelesen: d.dataset.gelesen, kopf: d.querySelector("summary").innerText.replace(/\s+/g, " "), zeilen: [...d.querySelectorAll("li")].map((x) => x.innerText.replace(/\s+/g, " ").trim()) })); });
const L = {}, SCHAUER = {};
for (const d of wer.split(",")) {
  const s = await w.auf({ drole: d, breite: B }); await s.geh("/lage"); await s.ruhig(25000, 3000); await pause(6000);
  await s.page.evaluate(() => { for (let i = 0; i < 3; i++) document.querySelectorAll("details:not([open])").forEach((x) => { x.open = true; }); }); await s.ruhig(8000, 1500); await s.page.evaluate(() => document.querySelectorAll("details[data-dimension=radar] h4 button[aria-expanded=false]").forEach((x) => x.click())); await s.page.evaluate(() => document.querySelectorAll("details:not([open])").forEach((x) => { x.open = true; })); await pause(500);
  const x = await lesen(s); L[d] = x; console.log(`== ${d}`); const r = x.find((y) => y.id === "radar"); console.log(x.map((y) => y.kopf).join(" | ")); for (const z of (r && r.zeilen) || []) console.log("   ", z.slice(0, 230));
  if (process.env.BILD) { const el = s.page.locator(".lgn-dims details[data-dimension=radar]").first(); if (await el.count()) await el.screenshot({ path: `${process.env.BILD}/radar-${d}-${B}.png` }).catch(() => {}); } SCHAUER[d] = s; if (!["qm", "chefin"].includes(d)) await s.ab();
}
fs.writeFileSync(aus, JSON.stringify(L, null, 1));
if (L.qm) { const z = ((L.qm.find((y) => y.id === "radar") || {}).zeilen || []).join(" ## "), soll = ["Neu ohne Bewertung", "Massnahme zu spaet", "Wirkung nicht geprueft", ...(/nk_massnahme_fehlt_1226/.test(process.env.MEHR || "") ? ["Bewertet ohne Massnahme", "Massnahme ohne Frist", "Korrektur hat nicht gewirkt"] : [])];
  for (const x of soll) console.log(z.includes(x) ? "ok   " : "FEHLT", "steht da :", x); for (const x of ["Massnahme laeuft noch", "Geschlossen"]) console.log(z.includes(x) ? "FALSCH" : "ok   ", "steht nicht da :", x); }
if (SCHAUER.qm && !process.env.OHNE_LIVE) {
  const text = async (s) => ((await lesen(s)).find((y) => y.id === "radar") || { zeilen: [] }).zeilen.join(" ## "), weg = async (name, wen, wort, tun) => { const s = SCHAUER[wen]; if (!s) return; const da = (await text(s)).includes(wort); await tun(); const ms = da ? await w.warte(async () => !(await text(s)).includes(wort), 12000) : null; console.log(da && ms !== null && ms <= 3000 ? "ok   " : "FEHLT", "geregelt :", name, "→", wen, da ? ms : "stand nicht da"); };
  const ohne = async (id) => { const i = NK.findIndex((x) => x.id === id); NK.splice(i, 1); await nkSetzen(NK); };
  await weg("Abweichung bewertet und zu", "qm", "Neu ohne Bewertung", () => ohne("nk-neu")); await weg("Maßnahme erledigt", "qm", "Massnahme zu spaet", () => ohne("nk-frist")); await weg("Wirkung geprüft", "qm", "Wirkung nicht geprueft", () => ohne("nk-wirkt"));
  if (/nk_massnahme_fehlt_1226/.test(process.env.MEHR || "")) await weg("Maßnahme festgelegt", "qm", "Bewertet ohne Massnahme", async () => { const n = NK.find((x) => x.id === "nk-ohne"); n.massnahmen = [{ ...NK.find((x) => x.id === "nk-zukunft").massnahmen[0] }]; await nkSetzen(NK); });
  await weg("Unfallanzeige erstattet", "chefin", "nfallanzeige", () => w.q("update public.arbeitsunfaelle set bg_anzeige = 'erstattet', bg_anzeige_am = now() where id = $1", [unfall]));
}
await w.zu(); process.exit(0);
