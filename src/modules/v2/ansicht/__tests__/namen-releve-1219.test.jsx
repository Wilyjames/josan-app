// AUDIT-NOMS (COORD 05:02Z) — relevé : écrans V2 en données réelles inventées (noms réels fictifs, ids uuid, SANS Kürzel comme en prod),
//  15 profils du bureau. Rendu serveur → Chromium 390/1280 → texte visible. Relevé seulement (NAMEN_RELEVE=<fichier> écrit le JSON) ;
//  aucune assertion sur les défauts (docs/plan-1217/AUDIT-NOMS.md) : la garde viendra avec le correctif.
import { it, vi, expect } from "vitest";
import fs from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { appStandMelden, _appStandLeeren } from "../../anschluss/appStand.js";
import { echtStand } from "../../anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "../../anschluss/__tests__/_rechte.js";
import { css } from "../../../../styles.js";
import { chromiumOeffnen } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";
// I157e (A61) : la porte kern/appTor.js remplie comme dans l'app — « import * as » des trois modules qui s'y déposent, puis dépôt
// explicite (alerte I149) ; le banc vérifie que faul / hatRecht / meineProfile y sont des fonctions et que chaque écran rendu
// au profil master n'est pas vide (un écran « faul » muet passerait sinon pour un relevé propre).
import * as FAUL from "../../../../components/FaulerBildschirm.jsx";
import * as RECHTE from "../../../../lib/rechte.js";
import * as FIXSICHT from "../../../../lib/fixProfileSicht1216.js";
import { appTorSetzen, appTorTeil } from "../../kern/appTor.js";

vi.mock("../../../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), from: () => ({ select: () => ({ order: () => ({ limit: async () => ({ data: [], error: null }) }) }) }) } }));
const NAMEN = ["Erika Beispiel", "Hans Muster", "Lena Probe", "Omar Testmann", "Ida Fiktiv", "Kai Erfunden"];
const UUID = (i) => `0b0c0d0e-0000-4000-8000-00000000000${i + 1}`;
function stand() {
  let s = JSON.stringify(echtStand());
  for (let i = 0; i < 6; i++) { s = s.split(`"e0${i + 1}"`).join(`"${UUID(i)}"`).split(`"MA-0${i + 1}"`).join(`"${NAMEN[i]}"`); }
  const o = JSON.parse(s); o.sd.mitarbeiter = o.sd.mitarbeiter.map((m, i) => { const x = { ...m, name: NAMEN[i] }; delete x.kuerzel; return x; });
  return o;
}
const BUERO = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"];
const KARTE = { "concept:v2_echte_daten_1217": "an", "concept:v2_ecran_mz_1217": "an", "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_wochenplan_1217": "an", "concept:v2_ecran_dossier_1217": "an",
  "concept:v2_ecran_krise_1217": "an", "concept:v2_ecran_vergleich_1217": "an", "concept:v2_warum_1218": "an", "concept:v2_libellen_1218": "an", "fix:v2_a53_rueckweg_1219": "an", "fix:v2_leitung_kennung_1219": "an", ...(process.env.NAMEN_AUS ? {} : { "fix:v2_namen_verdikt_1219": "an" }) };
it("relevé", async () => {
  const S = stand();
  appTorSetzen({ faul: FAUL.faul, h, hatRecht: RECHTE.hatRecht, meineProfile: FIXSICHT.meineProfile });
  expect(["faul", "hatRecht", "meineProfile"].map((k) => typeof appTorTeil(k)), "porte A61 : faul est une fonction (et hatRecht, meineProfile)").toEqual(["function", "function", "function"]);
  const schirme = {
    mz: async () => h((await import("../mz/V2MeinZwilling.jsx")).V2MeinZwilling, { profile: undefined, daten: { heute: "2026-12-16" } }),
    wochenplan: async () => h((await import("../../anschluss/EchtAnsicht.jsx")).EchtWochenplan),
    dossier: async () => h((await import("../../anschluss/EchtAnsicht.jsx")).EchtDossier),
    krise: async () => h((await import("../V2Krise.jsx")).V2Krise),
    vergleich: async () => h((await import("../V2Vergleich.jsx")).V2Vergleich),
    fristen: async () => h((await import("../fristen/V2Fristen.jsx")).V2Fristen),
    ergebnis: async () => h((await import("../ergebnis/V2Ergebniskontrolle.jsx")).V2Ergebniskontrolle),
  };
  const out = [];
  for (const p of BUERO) {
    alsProfil(p); _readFromFuerBank(KARTE); schalterLeserSetzen(() => KARTE); _appStandLeeren(); appStandMelden(S, { an: () => true });
    for (const [n, f] of Object.entries(schirme)) {
      let html = ""; let fehler = null;
      try { html = r(await f()); } catch (e) { fehler = String(e && e.message).slice(0, 160); }
      out.push({ profil: p, schirm: n, html, fehler });
    }
  }
  // I157e : écran monté, non vide — au profil master, chaque écran rend du HTML, sans erreur
  expect(out.filter((o) => o.profil === "master" && (o.fehler || !o.html.length)).map((o) => o.schirm), "écrans vides ou en échec (master)").toEqual([]);
  rechteLeeren(); schalterLeserSetzen(null);
  const c = await chromiumOeffnen();
  const ergebnis = [];
  if (c.browser) for (const breite of [390, 1280]) {
    const page = await (await c.browser.newContext({ viewport: { width: breite, height: 900 } })).newPage();
    for (const o of out) {
      await page.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body>${o.html}</body></html>`);
      const t = await page.evaluate(() => document.body.innerText);
      const sw = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
      ergebnis.push({ breite, profil: o.profil, schirm: o.schirm, fehler: o.fehler, laenge: t.length,
        namen: NAMEN.filter((x) => t.includes(x)), uuid: (t.match(/0b0c0d0e-[0-9a-f-]{20,}/g) || []).length, schluessel: [...new Set(t.match(/KW\d+-\d{4}\|\d+\|\d+/g) || [])].slice(0, 3),
        nameKey: /name:[a-zäöüß]/.test(t), stellen: (t.match(/.{0,90}0b0c0d0e-[0-9a-f-]{20,}.{0,30}/g) || []).slice(0, 2), ueberlauf: sw[0] > sw[1] });
    }
  }
  // I157e : et dans Chromium, le texte visible de chaque écran au profil master n'est pas vide (390 et 1280)
  if (c.browser) expect(ergebnis.filter((e) => e.profil === "master" && !(e.laenge > 0)).map((e) => `${e.schirm}@${e.breite}`), "écran visible vide (master)").toEqual([]);
  if (c.browser) await c.browser.close();
  if (process.env.NAMEN_RELEVE) fs.writeFileSync(process.env.NAMEN_RELEVE, JSON.stringify(ergebnis, null, 1));   // relevé seulement : NAMEN_RELEVE=<fichier>
}, 600000);
