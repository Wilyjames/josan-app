// ============================================================
//  fix:v2_lage_schnell4_1221 — LA LAGE ENTIÈRE DANS CHROMIUM, clé AN contre clé AUS (n°130, 4e lot).
//  Scène : le vrai écran Lage (smart/components/Lage.jsx), profil chefin AVEC sa table de droits standard, la carte des clés
//  de la prod du 20.12 (_karte-prod-1220-lage4.json : docs/plan-1217/controle/CLES-PROD-1330.tsv de la branche
//  reprise/plan-1217, plus fix:v2_lage_schnell_1220 et fix:v2_lage_schnell2_1220 AN, en prod depuis) ; une semaine DENSE
//  inventée (150 personnes, 60 Kästen jour et nuit, des postes vides) déposée par le relais (appStand), puis 20 rendus de
//  l'hôte (App.jsx reconstruit `lage` à chaque rendu). Le Worker du moteur est le vrai (corps de laufWorker.js, en Blob).
//  La semaine est celle du jour de la page. Égalité : horloge figée (2026-12-16 09:00 Berlin) ; mesure : horloge réelle.
//  Fuseau du navigateur = celui du banc (UTC ou Europe/Berlin).
//   ① AN = AUS : le texte ET le HTML final de l'écran, à l'octet (les comptes du jour sont bien LUS) ;
//   ② AN : le travail du fil principal (CDP, TaskDuration) est au moins quatre fois moindre qu'AUS (calculs gardés).
//  Mesure (LAGE4_MESSUNG=<fichier.json>) : 3 essais AUS et 3 AN alternés : plus long bloc, somme des tâches longues,
//  instant du calme (fin de la dernière tâche longue depuis le premier rendu).
//  Ni paie ni montant ; aucune requête (tout est coupé). Sans Chromium : le banc le dit et se tait.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { chromiumOeffnen, buendeln } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const KARTE = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "src/modules/v2/anschluss/__tests__/_karte-prod-1220-lage4.json"), "utf8"));
const SCHALTER = "fix:v2_lage_schnell4_1221";
const UHR = new Date("2026-12-16T08:00:00.000Z");
const TZ = process.env.TZ || "Europe/Berlin";
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import * as FB from "src/components/FaulerBildschirm.jsx"; import * as RE from "src/lib/rechte.js"; import * as FP from "src/lib/fixProfileSicht1216.js";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import Lage from "src/modules/smart/components/Lage.jsx";
import { lageFuer } from "src/lib/smart/lage.js";
import { appStandMelden } from "src/modules/v2/anschluss/appStand.js";
import { _laufWorkerFabrik } from "src/modules/v2/anschluss/laufHintergrund.js";
import { alsProfil } from "src/modules/v2/anschluss/__tests__/_rechte.js";
alsProfil("chefin");   // la session : chefin, table des droits standard (comme les bancs V2)
window.__teile = [FB, RE, FP];
const KARTE = window.__KARTE;
_readFromFuerBank(KARTE); schalterLeserSetzen(() => KARTE);
window.__post = 0; window.__antwort = 0;
const url = URL.createObjectURL(new Blob([window.__WORKER], { type: "text/javascript" }));
_laufWorkerFabrik(() => { const w = new Worker(url); const p = w.postMessage.bind(w); w.postMessage = (m) => { window.__post++; p(m); }; w.addEventListener("message", () => { window.__antwort++; }); return w; });
const N = 150, F = ["SIPO", "SAKRA", "SIPO", "BüP"];
const MA = Array.from({ length: N }, (_, i) => ({ id: "e" + i, name: "Person " + i + " (erfunden)", kuerzel: "MA-" + i }));
const kasten = (titel, uhr, b0) => ({ titles: Array(7).fill(titel), days: Array.from({ length: 7 }, () => ({ uhrzeit: uhr })), soll: F.map((f) => ({ funktion: f, anzahl: 1 })),
  pers: F.map((funktion, j) => ({ perDay: Array.from({ length: 7 }, (_, t) => { if ((b0 + j + t) % 9 === 0) return { funktion }; const m = MA[(b0 * 4 + j + t) % N]; return { gemeldet: m.name, maId: m.id, funktion }; }) })) });
const H = new Date(); const M0 = Date.UTC(H.getUTCFullYear(), H.getUTCMonth(), H.getUTCDate() - ((H.getUTCDay() + 6) % 7), 11);   // la semaine du jour de la page (horloge figée : celle du 14.12.2026)
const montag = (k) => new Date(M0 + 7 * k * 864e5).toISOString();
const weeks = Array.from({ length: 1 }, (_, k) => ({ tag: "KW" + (51 + k), monday: montag(k), blocks: [...Array.from({ length: 40 }, (_, b) => kasten("Baustelle " + b, "06:00-14:00", b + k)), ...Array.from({ length: 20 }, (_, b) => kasten("Nacht " + b, "22:00-06:00", b + 7 + k))] }));
const tage = Array.from({ length: 7 }, (_, i) => new Date(M0 + i * 864e5).toISOString().slice(0, 10));
const welt = { weeks, week: weeks[0], sd: { mitarbeiter: MA }, verf: Object.fromEntries(MA.map((m) => [m.id, Object.fromEntries(tage.map((d) => [d, "ja"]))])), antraege: [], qualis: MA.map((m, i) => ({ maId: m.id, name: "Prüfungsschein " + F[i % 4], ablauf: "2027-06-30" })) };
const JETZT = new Date().toISOString();
const aufgaben = Array.from({ length: 60 }, (_, i) => ({ id: "u" + i, regel: i % 2 ? "unterkunft_fehlt" : "einweisung_fehlt", schwere: "orange", text: "Fall " + i + " (erfunden)", baustelle: "Baustelle " + (i % 40), sid: "s" + i, tag: tage[i % 7], rang: i, person: "e" + (i % N), aktion: { view: "plan", anker: null } }));
const lageNeu = () => { const b = lageFuer("chefin", {}, { jetzt: JETZT, aufschuebe: [], erlaubt: ["lage", "plan"], quellen: {} }); return { ...b, kompass: { ...(b.kompass || {}), gelesen: true, aufgaben: aufgaben.slice(), stumm: [] } }; };
const root = createRoot(document.getElementById("wurzel"));
const malen = () => root.render(h(Lage, { drole: "chefin", jetzt: JETZT, name: "", lage: lageNeu(), radarLaden: async () => null, relaisLaden: async () => null }));
window.__start = async () => {
  window.__t0 = performance.now();
  flushSync(malen);
  appStandMelden({ ...welt });
  for (let i = 0; i < 20; i++) { await new Promise((r) => setTimeout(r, 30)); malen(); }
};
`;

let c, skript, wskript;
beforeAll(async () => {
  c = await chromiumOeffnen();
  if (!c.browser) return;
  skript = await buendeln(BUEHNE);
  wskript = await buendeln('import * as W from "src/modules/v2/anschluss/laufWorker.js"; self.__laufWorker = W;');   // le corps de laufWorker.js, tel quel
}, 300000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function lauf(modus, { uhr = true } = {}) {
  const karte = modus === "an" ? { ...KARTE, [SCHALTER]: "an" } : { ...KARTE };
  const ctx = await c.browser.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: TZ, locale: "de-DE" });
  if (uhr) await ctx.clock.setFixedTime(UHR);   // l'égalité à l'octet (les textes disent l'heure) ; la mesure tourne sans (l'horloge simulée fausse les tâches longues)
  await ctx.route(/^https?:\/\//, (r) => r.abort());
  const page = await ctx.newPage(); const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent("<!doctype html><html><body><div id=\"wurzel\"></div></body></html>");
  await page.evaluate(([k, w]) => { window.__KARTE = k; window.__WORKER = w; window.__lt = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push([e.startTime, e.duration]); }).observe({ type: "longtask", buffered: true }); }, [karte, wskript]);
  await page.addScriptTag({ content: skript });
  const cdp = await ctx.newCDPSession(page); await cdp.send("Performance.enable");
  const arbeit = async () => { const { metrics } = await cdp.send("Performance.getMetrics"); return (metrics.find((m) => m.name === "TaskDuration") || { value: 0 }).value * 1000; };
  const a0 = await arbeit();
  await page.evaluate(() => window.__start());
  // le calme : plus de réponse attendue du Worker, et le HTML inchangé pendant 1,5 s
  let vorher = null, gleich = 0;
  for (let i = 0; i < 120 && gleich < 3; i++) {
    await page.waitForTimeout(500);
    const z = await page.evaluate(() => [window.__post - window.__antwort, document.getElementById("wurzel").innerHTML]);
    if (z[0] === 0 && z[1] === vorher) gleich++; else gleich = 0;
    vorher = z[1];
  }
  const fil = (await arbeit()) - a0;   // temps de travail du fil principal, du premier rendu au calme (sondes comprises, les mêmes AUS et AN)
  const r = await page.evaluate(() => { const t0 = window.__t0; const lt = window.__lt.filter(([s]) => s >= t0 - 1); const w = document.getElementById("wurzel");
    return { html: w.innerHTML, text: w.innerText, post: window.__post, antwort: window.__antwort, laengste: lt.reduce((m, [, d]) => Math.max(m, d), 0), summe: lt.reduce((a, [, d]) => a + d, 0), ruhig: lt.reduce((m, [s, d]) => Math.max(m, s + d - t0), 0) }; });
  await ctx.close();
  return { ...r, fil, fehler, stabil: gleich >= 3 };
}

describe(`fix:v2_lage_schnell4_1221 · Lage dans Chromium (TZ ${TZ})`, () => {
  it("① AN = AUS à l'octet ; ② bien moins de travail du fil principal AN", async () => {
    if (!c.browser) { console.warn(`Chromium absent : ${c.grund}`); return; }   // comme les autres bancs Chromium : le banc le dit et se tait
    const erg = [];
    for (const m of ["aus", "an"]) erg.push({ modus: m, ...(await lauf(m)) });
    const aus = erg.filter((e) => e.modus === "aus"), an = erg.filter((e) => e.modus === "an");
    for (const e of erg) { expect(e.stabil, e.modus).toBe(true); expect(e.fehler, e.modus).toEqual([]); }
    expect(aus[0].text.length).toBeGreaterThan(2000);
    expect(aus[0].html).toMatch(/data-anker="lage\.heute\.buero"/);
    expect(aus[0].html).toMatch(/data-heute-buero="schichten" data-gelesen="ja"/);   // le compte du jour est bien LU (le moteur a tourné)
    for (const e of [...aus.slice(1), ...an]) { expect(e.text, e.modus).toBe(aus[0].text); expect(e.html, e.modus).toBe(aus[0].html); }
    for (const e of an) expect(e.fil * 4, "AN : travail du fil principal au moins quatre fois moindre").toBeLessThan(Math.min(...aus.map((x) => x.fil)));
    if (process.env.LAGE4_MESSUNG) {   // 3 essais AUS et 3 AN alternés, horloge réelle
      const mess = [];
      for (const m of ["aus", "an", "aus", "an", "aus", "an"]) { const e = await lauf(m, { uhr: false }); expect(e.fehler, m).toEqual([]); mess.push({ modus: m, laengste: Math.round(e.laengste), summe: Math.round(e.summe), ruhig: Math.round(e.ruhig), fil: Math.round(e.fil) }); }
      fs.writeFileSync(process.env.LAGE4_MESSUNG, JSON.stringify({ tz: TZ, gleichheit: erg.map(({ modus, fil }) => ({ modus, fil: Math.round(fil) })), essais: mess }, null, 1));
    }
  }, 600000);
});
