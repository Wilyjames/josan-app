import fs from "node:fs";
import { weltStarten, PROJEKTE, kasten, projektId, wochenTagVon } from "/home/user/wt/c-circuit-chromium/src/__tests__/offenbach-circuit-1204/offenbach-circuit-1204-browser-welt.mjs";
import { lnMailEdge, postausgang, K } from "/home/user/wt/c-circuit-chromium/src/__tests__/offenbach-circuit-1204/offenbach-circuit-1204-browser-edge.mjs";
import { SP, LOGF, log, warten, klick, klickText, dump, schritt } from "/tmp/claude-0/s/978880248723/scratchpad/explo-lib.mjs";
fs.mkdirSync(SP + "/explo", { recursive: true }); fs.writeFileSync(LOGF, "");
const t0 = Date.now(); const T = () => ((Date.now() - t0) / 1000).toFixed(1) + "s";
const plan0 = K.planNormal({}); const termin = K.letzterTermin({ ...plan0, pausiert: false }, new Date()); const periode = K.periodeFuer(termin.tag, plan0.periode);
const zielTag = wochenTagVon(new Date(periode.von + "T12:00:00")).tag;
log("periode", periode, "zielTag", zielTag);
const post = postausgang();
const w = await weltStarten({ dist: SP + "/c2-dist", plan: PROJEKTE.map((p, i) => kasten(p, { nr: i })), planTag: zielTag, edge: lnMailEdge({ post }), log: (s) => log("[welt]", s) });
log("welt", T(), w.tag);
const doks = async () => { const d = (await w.kvLesen("state:dokumente")) || []; return (Array.isArray(d) ? d : []).filter((x) => JSON.stringify(x).includes("BS TEST")).map((x) => ({ id: x.id, vorlage: x.vorlage, version: x.version, status: x.status, lnNummer: x.lnNummer, variante: x.variante, lnProjekt: x.lnProjekt, baustelle: x.baustelle, zeitraum: x.zeitraum, keys: Object.keys(x).join(",") })); };

// ---------- S1 chefin : Projekte, lettres
let s = await w.anmelden("chefin", { breite: 1280 });
log("chefin angemeldet", T());
await warten(5000);
log("menu:", await s.page.evaluate(() => [...document.querySelectorAll('[data-anker^="menue-eintrag-"]')].map((e) => e.getAttribute("data-anker").slice(14)).join(" ")));
await schritt("nav projekte", async () => { const ok = await klick(s.page, '[data-anker="menue-eintrag-projekte"]'); await warten(4000); return ok; });
await dump(s.page, "s1-projekte-liste");
for (const p of PROJEKTE) {
  await schritt("projekt öffnen " + p.titel, async () => { const r = await klickText(s.page, p.titel, { tags: "[role=button],button,tr,li,div.card,.pj-zeile" }); await warten(2500); return r; });
  if (p.buchstabe === "F") await dump(s.page, "s1-projekt-F-detail", { textMax: 6000 });
  await schritt("buchstabe " + p.buchstabe, async () => {
    const inp = s.page.locator('input[aria-label="LN-Buchstabe"]'); await inp.waitFor({ timeout: 8000 }); const vor = await inp.inputValue();
    await inp.fill(p.buchstabe); await warten(300); const k = await klickText(s.page, "Buchstabe speichern"); await warten(2500);
    return { vor, k };
  });
  if (p.buchstabe === "F") await dump(s.page, "s1-projekt-F-nach-buchstabe", { textMax: 1500 });
  await schritt("zurück", async () => { const ok = await klick(s.page, '[data-anker="projekte.zurueck"]'); await warten(1200); return ok; });
}
log("projekte DB:", ((await w.kvLesen("state:projekte")) || []).map((p) => [p.id, p.ln_buchstabe, p.ln_modus, p.nachtragModell]));
// Nachtrag-Modell / LV & Lose : découverte sur le projet F
await schritt("projekt F wieder", async () => { const r = await klickText(s.page, PROJEKTE[0].titel, { tags: "[role=button]" }); await warten(2500); return r; });
await schritt("LV & Lose suchen", async () => { const r = (await klickText(s.page, "LV & Lose")) || (await klickText(s.page, "Lose")); await warten(2500); return r; });
await dump(s.page, "s1-projekt-F-lv-lose", { textMax: 5000 });
await schritt("Parameter", async () => { const r = await klickText(s.page, "Parameter"); await warten(2000); return r; });
await dump(s.page, "s1-projekt-F-parameter", { textMax: 5000 });
log("chefin konsole:", s.konsole.slice(0, 12)); log("chefin fremd:", s.fremd.slice(0, 8));
await s.ctx.close();

// ---------- S2 einsatzleiter : le plan → planFolger
s = await w.anmelden("einsatzleiter", { breite: 1280 });
log("einsatzleiter angemeldet", T());
await schritt("planFolger abwarten", async () => { for (let i = 0; i < 45; i++) { if (s.konsole.some((x) => x.startsWith("[planFolger]"))) return s.konsole.filter((x) => x.startsWith("[planFolger]")); await warten(1000); } return "kein [planFolger] in 45 s"; }, 60000);
await warten(6000);
log("doks nach EL:", await doks());
await schritt("nav plan", async () => { const ok = await klick(s.page, '[data-anker="menue-eintrag-plan"]'); await warten(4000); return ok; });
await dump(s.page, "s2-plan", { textMax: 3000 });
log("EL konsole:", s.konsole.slice(0, 20)); log("EL fremd:", s.fremd.slice(0, 8));
log("rufe (rpc/edge) bisher:", [...new Set(w.rufe.map((r) => r.wer + ":" + r.art + ":" + r.name + (r.fehler ? "!" + r.fehler.slice(0, 120) : "")))].filter((x) => /ln_|nummer|edge|!/.test(x)));
await s.ctx.close();

// ---------- S3 lnb : module LN
s = await w.anmelden("lnb", { breite: 1280 });
log("lnb angemeldet", T());
await warten(8000);
log("doks nach lnb:", await doks());
log("menu lnb:", await s.page.evaluate(() => [...document.querySelectorAll('[data-anker^="menue-eintrag-"]')].map((e) => e.getAttribute("data-anker").slice(14)).join(" ")));
await schritt("nav ln", async () => { const ok = await klick(s.page, '[data-anker="menue-eintrag-ln"]'); await warten(5000); return ok; });
await dump(s.page, "s3-ln-start", { textMax: 4000 });
for (const zone of ["Woche", "Archiv", "Fehlend", "Zu prüfen"]) {
  await schritt("zone " + zone, async () => { const r = await klickText(s.page, zone, { tags: "button,[role=tab],[role=button],a" }); await warten(3000); return r; });
  await dump(s.page, "s3-ln-zone-" + zone.replace(/\W+/g, ""), { textMax: 3500 });
  if (zone === "Woche") { await schritt("reiter Vorbereitung", async () => { const r = (await klickText(s.page, "Vorbereitung")) || (await klickText(s.page, "LN-Vorbereitung")); await warten(3000); return r; }); await dump(s.page, "s3-ln-woche-vorbereitung", { textMax: 4000 }); }
  if (zone === "Archiv") { await schritt("reiter Postfach", async () => { const r = await klickText(s.page, "Postfach"); await warten(3500); return r; }); await dump(s.page, "s3-ln-archiv-postfach", { textMax: 5000 }); }
}
// ouvrir le document F s'il est visible quelque part : on cherche un bouton « Öffnen » dans une ligne qui nomme le projet
await schritt("dokument F öffnen", async () => s.page.evaluate((titel) => {
  const zeilen = [...document.querySelectorAll("li,tr,article,section,div")].filter((e) => (e.innerText || "").includes(titel) && e.querySelector("button"));
  zeilen.sort((a, b) => (a.innerText || "").length - (b.innerText || "").length);
  for (const z of zeilen) { const b = [...z.querySelectorAll("button")].find((x) => /Öffnen|Dokument öffnen|Ansehen/.test(x.innerText || "")); if (b) { b.click(); return (z.innerText || "").replace(/\s+/g, " ").slice(0, 200); } }
  return null; }, PROJEKTE[0].titel));
await warten(5000);
await dump(s.page, "s3-dokument-F", { textMax: 6000 });
log("lnb konsole:", s.konsole.slice(0, 20)); log("lnb fremd:", s.fremd.slice(0, 8));
// LN-Versand : découverte
await schritt("nav projekte (lnb)", async () => { const ok = await klick(s.page, '[data-anker="menue-eintrag-projekte"]'); await warten(4000); return ok; });
await schritt("LN-Versand", async () => { const r = await klickText(s.page, "LN-Versand"); await warten(3500); return r; });
await dump(s.page, "s3-ln-versand-lnb", { textMax: 4000 });
await s.ctx.close();
log("rufe fehler:", w.rufe.filter((r) => r.fehler).map((r) => r.wer + ":" + r.name + " " + r.fehler.slice(0, 160)).slice(0, 20));
log("fremdAlle:", [...new Set(w.fremdAlle)].slice(0, 10));
await w.schliessen(); log("fin", T()); process.exit(0);
