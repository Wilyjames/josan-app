// ============================================================
//  VÉRIFICATION APRÈS PROD · R2 (V2, 19.12.2026, ordre COORD 09:02Z) — sur le code posé en prod, en lecture seule, sans
//  aucun identifiant ni réseau : l'assemblage de la maison (rolldown) des VRAIS écrans V2 de R2 dans Chromium, monde réel inventé
//  (_echtWelt.js : « Person A… », aucun nom réel), carte = echte_daten + namen_verdikt + R0 + R1 + les 20 clés de R2, R3 AUS.
//  Profils Büro (chefin), Master (master), Disponent (einsatzleiter), Mitarbeiter ; 390 et 1280 ; états null et voll.
//   (2) zéro mot de démo : erfunden, Kopie, Baustelle A/B/C, v2·36cd ;  (3) zéro texte technique : feuille de style, Kennung v2·, rechnung-… ;
//   (4) noms visibles au bureau (Wochenplan réel : au moins un « Person … ») ;  (5) état null : « nicht gelesen » sur chaque écran ;
//   + aucune erreur de page. Lancer : node scripts/nachprod-r2/nachprod-r2.mjs (UTC puis Europe/Berlin).
// ============================================================
import process from "node:process";
import fs from "node:fs";
import { it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../src/styles.js";
import { chromiumOeffnen, buendeln } from "../../src/__tests__/mod-gemeinsam-1111/_chromium.js";
const BREITEN = [390, 1280];
const UHR = new Date("2026-12-18T10:00:00Z");
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { akteurLeserSetzen } from "src/lib/akteurKarte.js";
import { setRechteZeilen } from "src/lib/rechteSpeicher.js";
import { standardZeilen } from "src/modules/v2/anschluss/__tests__/_rechte.js";
import { echtStand } from "src/modules/v2/anschluss/__tests__/_echtWelt.js";
import { appStandMelden, _appStandLeeren } from "src/modules/v2/anschluss/appStand.js";
import * as FAUL from "src/components/FaulerBildschirm.jsx";
import * as RECHTE from "src/lib/rechte.js";
import * as FIXSICHT from "src/lib/fixProfileSicht1216.js";
window.__geladen = [FAUL, RECHTE, FIXSICHT].map((m) => Object.keys(m).length);
import * as TOR from "src/modules/v2/kern/appTor.js";
if (typeof TOR.appTorTeil("faul") !== "function") TOR.appTorSetzen({ faul: FAUL.faul }); window.__faul = typeof TOR.appTorTeil("faul");
import { V2LageKopf } from "src/modules/v2/ansicht/V2LageKopf.jsx";
import { V2LageVoll, LageVollAnsicht } from "src/modules/v2/ansicht/lage/V2LageVoll.jsx";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "src/modules/v2/ansicht/lage/kopie.js";
import { V2WochenplanBand } from "src/modules/v2/ansicht/V2WochenplanBand.jsx";
import { V2Dossier } from "src/modules/v2/ansicht/V2Dossier.jsx";
import { V2Vergleich } from "src/modules/v2/ansicht/V2Vergleich.jsx";
import { V2Krise } from "src/modules/v2/ansicht/V2Krise.jsx";
import { V2Selbst } from "src/modules/v2/ansicht/V2Selbst.jsx";
import { V2Ueberwachung } from "src/modules/v2/ansicht/ueberwachung/V2Ueberwachung.jsx";
import { V2StadtSchicht } from "src/modules/v2/ansicht/stadt/V2StadtSchicht.jsx";
import { V2TerrainMa } from "src/modules/v2/ansicht/terrain/V2TerrainMa.jsx";
import { V2Ergebniskontrolle } from "src/modules/v2/ansicht/ergebnis/V2Ergebniskontrolle.jsx";
import { V2MeinZwilling } from "src/modules/v2/ansicht/mz/V2MeinZwilling.jsx";
import { V2Steuerung, V2Szenarien, V2Modi } from "src/modules/v2/ansicht/zwilling/V2Zwilling.jsx";
let ZUSTAND = "null";
const NICHTS = async () => { if (ZUSTAND === "leve") throw new Error("Porte kaputt"); if (ZUSTAND === "vide" || ZUSTAND === "vide0") return []; return null; };
// client de base factice : null (porte absente), vide (chaque requête rend data [] / 0), lève (from/rpc lèvent, requêtes rejetées)
const kette = (ergebnis) => { const p = new Proxy(function () {}, { get(t, k) { if (k === "then") return (ok, nein) => Promise.resolve(ergebnis()).then(ok, nein);
  if (k === Symbol.toPrimitive || k === "toJSON") return undefined; return () => p; }, apply() { return p; } }); return p; };
const LEER = () => ({ data: [], error: null, count: 0, status: 200 });
const CLIENT_VIDE = new Proxy({}, { get(t, k) { if (k === "then" || typeof k === "symbol") return undefined;
  if (k === "auth") return { getSession: async () => ({ data: { session: null }, error: null }), getUser: async () => ({ data: { user: null }, error: null }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) };
  if (k === "channel") return () => kette(LEER); if (k === "removeChannel") return () => {}; return () => kette(LEER); } });
const CLIENT_LEVE = new Proxy({}, { get(t, k) { if (k === "then" || typeof k === "symbol") return undefined; return () => { throw new Error("Base kaputt"); }; } });
// scène F : une lecture réelle qui casse (semaine illisible) — le chemin où datenWahl retombait sur la Kopie
const BOESE = () => new Proxy([], { get(t, k) { if (k === Symbol.toPrimitive || k === "toJSON") return undefined; throw new Error("Woche unlesbar"); } });
const KAPUTT = () => { const s = echtStand(); return { ...s, weeks: BOESE(), week: BOESE(), sd: BOESE(), verf: BOESE() }; };
const MUT = false;
const SZENEN = {
  lage: () => h(V2LageKopf, { daten: null, faelle: [], heute: "2026-12-18", onGehZu: () => {} }),
  lageVoll: () => MUT
    ? h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: KOPIE_STAND, kopf: null, quellen: {} }, kette: null, einsaetze: null, heute: "2026-12-18", onGehZu: () => {}, dossierAn: true })
    : h(V2LageVoll, { daten: null, faelle: [], heute: "2026-12-18", onGehZu: () => {} }),
  wochenplan: () => h(V2WochenplanBand),
  dossier: () => h(V2Dossier, null),
  vergleich: () => h(V2Vergleich, null),
  krise: () => h(V2Krise, null),
  selbst: () => h(V2Selbst, { porten: { lesen: NICHTS, faelle: NICHTS, heute: NICHTS, setzen: NICHTS } }),
  ueberwachung: () => h(V2Ueberwachung, { rpc: NICHTS }),
  stadt: () => h(V2StadtSchicht, null),
  terrainMa: () => h(V2TerrainMa, { q: null, name: "MA-T", zeit: new Date("2026-12-18T08:00:00Z") }),
  ergebnis: () => h(V2Ergebniskontrolle, { onGehZu: () => {} }),
  mz: () => h(V2MeinZwilling, { profile: ["einsatzleiter", "fuhrpark", "unterkunft", "material"] }),
  mzMa: () => h(V2MeinZwilling, { profile: ["mitarbeiter"] }),
  steuerung: () => h(V2Steuerung, { tabs: [], zuTab: () => {}, onGehZu: () => {} }),
  szenarien: () => h(V2Szenarien, { zuTab: () => {}, hier: true }),
  modi: () => h(V2Modi),
};
// Contre-épreuve « Kopie forcée » (hors liste des scènes) : la Lage complète reçoit la copie, comme la scène aus-octet.
SZENEN.kopieErzwungen = () => h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: KOPIE_STAND, kopf: null, quellen: {} }, kette: null, einsaetze: null, heute: "2026-12-18", onGehZu: () => {}, dossierAn: true });
window.__szenen = ["lage", "lageVoll", "wochenplan", "dossier", "mz", "mzMa"];
setRechteZeilen(standardZeilen());
window.__zeigen = (szene, karte, akteur, gefuellt) => {
  window.__akteur = akteur;
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte); akteurLeserSetzen(() => akteur);
  if (window.__root) { window.__root.unmount(); window.__root = null; }
  _appStandLeeren(); ZUSTAND = gefuellt;
  TOR.appTorSetzen({ supabase: gefuellt === "vide" || gefuellt === "vide0" ? () => CLIENT_VIDE : gefuellt === "leve" ? () => CLIENT_LEVE : null });
  if (gefuellt === "leve") appStandMelden(KAPUTT(), { an: () => true });
  else if (gefuellt === "voll") appStandMelden(echtStand(), { an: () => true });
  else if (gefuellt === "vide") { const s = echtStand(); const w = { ...s.week, blocks: [] }; appStandMelden({ ...s, weeks: [w], week: w, sd: { mitarbeiter: [] }, verf: {}, antraege: [], qualis: [] }, { an: () => true }); }
  else if (gefuellt === "vide0") appStandMelden({ weeks: [], week: null, sd: { mitarbeiter: [] }, verf: {}, antraege: [], qualis: [] }, { an: () => true });
  const w = document.getElementById("wurzel"); w.innerHTML = "";
  window.__root = createRoot(w);
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  flushSync(() => window.__root.render(h(QueryClientProvider, { client: qc }, SZENEN[szene]())));
};
`;

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
let B = null;
let SZENEN = [];
const STAND = {};

async function seite(breite) {
  const ctx = await B.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: 1,
    timezoneId: "Europe/Berlin", locale: "de-DE", colorScheme: "light" });
  await ctx.clock.setFixedTime(UHR);
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html lang="de" data-theme="light"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: B.skript });
  page.fehler = fehler; page.anfragen = anfragen;
  return page;
}

/** { "profil · scène · largeur": { html, text, knoten } } + erreurs/réseau. */
async function releve(karte, gefuellt) {
  const out = {}; const stoer = [];
  for (const breite of BREITEN) {
    const page = await seite(breite);
    if (!SZENEN.length) SZENEN = await page.evaluate(() => window.__szenen);
    for (const [profil, akteur] of Object.entries(PROFILE)) for (const szene of SZENEN) {
      const wo = `${profil} · ${szene} · ${breite}`;
      const f0 = page.fehler.length;
      await page.evaluate(([s, k, a, g]) => window.__zeigen(s, k, a, g), [szene, karte, akteur, gefuellt]);
      await page.waitForTimeout(350);
      out[wo] = await page.evaluate(() => { const w = document.getElementById("wurzel"); return { html: w.innerHTML, text: w.innerText, knoten: w.getElementsByTagName("*").length }; });
      for (const x of page.fehler.slice(f0)) stoer.push(`${wo} · erreur : ${x}`);
    }
    for (const x of page.anfragen) stoer.push(`${breite} · réseau : ${x}`);
    await page.context().close();
  }
  return { out, stoer };
}


export const GRUEN = [["100 %", /100\s?%/], ["alle bereit", /alle bereit/i], ["alle bestätigt", /alle (\S+ )?bestätigt/i], ["0 offen", /(^|[^\d,.])0 offen/],
  ["keine Lücken", /keine (offenen )?Lücken?/i], ["OK", /\bOK\b/], ["coche", /[✓✔☑✅]/]];
const ZUSTAENDE = ["null", "voll"];
const PROFILE = { "Büro": { role: "disposition", drole: "chefin" }, "Master": { role: "administration", rolle: "master", drole: "master" }, "Disponent": { role: "disposition", drole: "einsatzleiter" }, "Mitarbeiter": { role: "mitarbeiter", drole: "mitarbeiter" } };
const R0 = ["concept:v2_echte_daten_1217", "concept:v2_dossier_1216", "concept:v2_gedaechtnis_1216", "concept:v2_l0_1216", "concept:v2_personal_1216", "concept:v2_propagation_1216", "concept:v2_resilienz_1216", "concept:v2_ressourcen_1216", "concept:v2_szenario_1216", "concept:v2_zeit_1216", "concept:v2_ziel_1216", "concept:v2_ausfuehrung_1216", "concept:v2_quellen_1218", "concept:v2_modell_1218"];
const R1 = ["concept:v2_dossier_1218", "concept:v2_ausfuehrung_1218", "concept:v2_audit_19_1218", "concept:v2_ueberwachung_1218", "concept:v2_ecran_selbst_1217", "concept:v2_selbst_faelle_1217"];
const R2_20 = ["concept:v2_lage_kopf_details_1218", "concept:v2_lage_gesten_1218", "concept:v2_libellen_1218", "concept:v2_bedingungen_libell_1218", "concept:v2_signale_1218", "concept:v2_signal_zustaende_1218", "concept:v2_assistent_1218", "concept:v2_quellen_zeit_1218", "concept:v2_warum_1218",
  "concept:v2_ecran_lage_1217", "concept:v2_ecran_lage_voll_1218", "concept:v2_ecran_wochenplan_1217", "concept:v2_ecran_dossier_1217", "concept:v2_ecran_mz_1217", "concept:v2_ecran_terrain_1217", "concept:v2_zwilling_echt_1218", "fix:v2_leitung_kennung_1219",
  "fix:v2_bestaetigt_ungelesen_1219", "concept:v2_audit_terrain_1218", "concept:v2_terrain_l1_1218"];
export const SICHTBAR_TECHNISCH = [["mot de démo", /erfunden|(?<![\p{L}])Kopie(?![\p{L}])|Baustelle [ABC](?![\p{L}\p{N}])|v2·36cd/u], ["id de calcul", /rechnung-[0-9a-f]{6}/], ["feuille de style", /container-name|[.#][\w-]+\s*\{|\{\s*[a-z-]+\s*:[^}]*\}/], ["Kennung v2·", /v2·[0-9a-f]{4}/]];

beforeAll(async () => {
  const KARTE = { ...Object.fromEntries([...R0, ...R1, ...R2_20].map((k) => [k, "an"])), "fix:v2_namen_verdikt_1219": "an", "fix:v2_lage_null_1219": "an" };
  const c = await chromiumOeffnen();
  if (!c.browser) { B = { grund: c.grund }; return; }
  B = { browser: c.browser, skript: await buendeln(BUEHNE) };
  for (const z of ZUSTAENDE) STAND[z] = await releve(KARTE, z);
}, 1800000);
afterAll(async () => { if (B && B.browser) await B.browser.close(); });
it("Chromium disponible", () => { expect(B && B.browser, B && B.grund).toBeTruthy(); });
for (const z of ["null", "voll"]) {
  it(`${z} : aucune feuille de style ni Kennung v2· dans le texte visible, aucune erreur de page`, () => {
    const funde = [];
    for (const [wo, { text }] of Object.entries(STAND[z].out)) for (const [n, re] of SICHTBAR_TECHNISCH) { const m = re.exec(text); if (m) funde.push(`${wo} · ${n} : …${text.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\s+/g, " ")}…`); }
    expect(funde).toEqual([]);
    expect(STAND[z].stoer.filter((x) => !/réseau/.test(x))).toEqual([]);
    expect(Object.keys(STAND[z].out).length).toBe(2 * 4 * 6);
  });
}
it("(5) état null : chaque écran dit « nicht gelesen » (jamais un écran vide ni un chiffre inventé)", () => {
  const ohne = Object.entries(STAND.null.out).filter(([, { text }]) => !/nicht gelesen|Keine Woche gelesen|nicht verfügbar|keine Berechtigung/i.test(text)).map(([wo, { text }]) => `${wo} : ${text.replace(/\s+/g, " ").slice(0, 120)}`);
  expect(ohne).toEqual([]);
});
it("(4) état voll : les noms sont visibles au bureau sur le Wochenplan réel (Büro, Master, Disponent)", () => {
  const ohne = Object.entries(STAND.voll.out).filter(([wo]) => / · wochenplan · /.test(wo) && !/^Mitarbeiter/.test(wo)).filter(([, { text }]) => !/Person [A-Z]/.test(text)).map(([wo]) => wo);
  expect(ohne).toEqual([]);
  expect(Object.keys(STAND.voll.out).filter((wo) => / · wochenplan · /.test(wo) && !/^Mitarbeiter/.test(wo)).length).toBe(3 * 2);
});
it("contre-épreuve : le détecteur voit une feuille rendue en texte et une Kennung", () => {
  const t = ".v2e{container-name:v2e} .v2e *{box-sizing:border-box} Baustelle Nord v2·16b2 Baustelle A (erfunden) rechnung-0eadecafeb22";
  expect(SICHTBAR_TECHNISCH.map(([, re]) => re.test(t))).toEqual([true, true, true, true]);
  expect(SICHTBAR_TECHNISCH.some(([, re]) => re.test("Baustelle Nord · Mo 14.12., 7–15 Uhr · nicht gelesen"))).toBe(false);
});
