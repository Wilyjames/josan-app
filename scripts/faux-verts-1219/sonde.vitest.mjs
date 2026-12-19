// SONDE « FAUX VERTS » (V2-MZ, ordre COORD 19.12) — scène de C2-SANS-KOPIE (compte 2) : vrais composants, Chromium sans réseau,
// echte_daten AN + toutes les clés concept:v2_ ; chaque porte (appStand, client de base, portes des écrans) jouée NULL, VIDE
// (semaine vide ; aucune semaine), QUI LÈVE ; contre-épreuve VOLL. Rouge : un texte « tout bon » alors que rien n'a été lu.
// Aucun fichier de paie n'est lu ni importé.
import process from "node:process";
import fs from "node:fs";
import { it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../styles.js";
import { chromiumOeffnen, buendeln } from "../mod-gemeinsam-1111/_chromium.js";
import { c2Schluessel, PROFILE } from "../c2-sans-kopie-1219/schluessel.js";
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
import { V2PilotTor } from "src/modules/v2/ansicht/pilot/pilotHost.jsx";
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
  pilot: () => h(V2PilotTor, { ich: { drole: "chefin" } }),
  pilotProfil: () => h(V2PilotTor, { ich: window.__akteur }),
  steuerung: () => h(V2Steuerung, { tabs: [], zuTab: () => {}, onGehZu: () => {} }),
  szenarien: () => h(V2Szenarien, { zuTab: () => {}, hier: true }),
  modi: () => h(V2Modi),
};
// Contre-épreuve « Kopie forcée » (hors liste des scènes) : la Lage complète reçoit la copie, comme la scène aus-octet.
SZENEN.kopieErzwungen = () => h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: KOPIE_STAND, kopf: null, quellen: {} }, kette: null, einsaetze: null, heute: "2026-12-18", onGehZu: () => {}, dossierAn: true });
window.__szenen = Object.keys(SZENEN).filter((k) => k !== "kopieErzwungen");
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
const ZUSTAENDE = ["null", "vide", "vide0", "leve", "voll"];

beforeAll(async () => {
  const KARTE = { ...Object.fromEntries(c2Schluessel().map((k) => [k, "an"])), "concept:v2_echte_daten_1217": "an", "fix:v2_sans_kopie_1219": "an" };
  const c = await chromiumOeffnen();
  if (!c.browser) { B = { grund: c.grund }; return; }
  B = { browser: c.browser, skript: await buendeln(BUEHNE) };
  for (const z of ZUSTAENDE) STAND[z] = await releve(KARTE, z);
  const zeilen = [];
  for (const z of ZUSTAENDE) {
    for (const x of STAND[z].stoer) zeilen.push(`${z} · STÖR · ${x}`);
    for (const [wo, { text }] of Object.entries(STAND[z].out)) for (const [n, re] of GRUEN) {
      const m = re.exec(text); if (m) zeilen.push(`${z} · ${wo} · ${n} · …${text.slice(Math.max(0, m.index - 80), m.index + 60).replace(/\s+/g, " ")}…`);
    }
    for (const [wo, { text }] of Object.entries(STAND[z].out)) if (wo.includes("1280")) zeilen.push(`TEXT ${z} · ${wo} · ${text.replace(/\s+/g, " ").slice(0, 1500)}`);
  }
  fs.writeFileSync(process.env.FV_SONDE || "/dev/null", zeilen.join("\n") + "\n");
}, 1800000);
afterAll(async () => { if (B && B.browser) await B.browser.close(); });
it("sonde", () => { expect(B && B.browser).toBeTruthy(); });
