// ============================================================
//  C2-I161g dans Chromium — « Heute zuerst » (audit104/HeuteZuerst.jsx, fichier du compte 1) et l'en-tête de « Mein Zwilling »
//  (V2MeinZwilling, zone mz) sous concept:v2_echte_daten_1217 = "an". Lecteur réel simulé : appStandMelden(echtStand()) ; droits
//  posés (alsProfil) ou non lus (rechteLeeren). Clé fix:v2_mz_rechte_ungelesen_1219 « an » ou absente.
//  Sans les patchs C1 (I161f/01 + I161g/*) : le constat (faux « rien à faire » ; « N eigene Aufgaben offen » sur lecture incomplète).
//  I161G_STRENG=1 (arbre patché) : « Eigene Aufgaben noch nicht vollständig geprüft ». Contre-épreuve : droits lus → les tâches.
//  Règle A61 : la porte appTor remplie par espaces de noms (faul / hatRecht / meineProfile) ; « faul est une fonction » et « écran
//  monté non vide » vérifiés. Aucune requête réseau, aucune erreur de page.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../styles.js";
import { chromiumOeffnen, buendeln } from "../mod-gemeinsam-1111/_chromium.js";

const STRENG = process.env.I161G_STRENG === "1";
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { appStandMelden, _appStandLeeren } from "src/modules/v2/anschluss/appStand.js";
import { echtStand } from "src/modules/v2/anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "src/modules/v2/anschluss/__tests__/_rechte.js";
import { useV2Verdikte } from "src/modules/v2/anschluss/EchtAnsicht.jsx";
import { mitAudit104 } from "src/modules/v2/audit104/HeuteZuerst.jsx";
import { V2MeinZwilling } from "src/modules/v2/ansicht/mz/V2MeinZwilling.jsx";
import { appTorSetzen, appTorTeil } from "src/modules/v2/kern/appTor.js";
import * as _faul from "src/components/FaulerBildschirm.jsx"; import * as _rechte from "src/lib/rechte.js"; import * as _profile from "src/lib/fixProfileSicht1216.js";
appTorSetzen({ faul: _faul.default, hatRecht: _rechte.hatRecht, meineProfile: _profile.meineProfile });   // A61 : la porte, comme l'app
window.__faulTyp = () => typeof appTorTeil("faul");
const HZ = mitAudit104(() => h("p", { id: "alt" }, "hier"), { gemeinsamQuelle: { liste: () => [] }, useVerdikte: useV2Verdikte });
window.__zeigen = ({ schirm, rechte, an, qualis }) => {
  const karte = { "concept:v2_echte_daten_1217": "an", "concept:v2_audit_10_4_1219": "an", "concept:v2_ecran_mz_1217": "an", ...(an ? { "fix:v2_mz_rechte_ungelesen_1219": "an" } : {}) };
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  _appStandLeeren();
  appStandMelden(qualis ? echtStand() : echtStand({ qualis: null }), { an: () => true });
  if (rechte) alsProfil("einsatzleiter"); else rechteLeeren();
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(document.getElementById("wurzel"));
  window.__root.render(schirm === "hz"
    ? h(HZ, { ich: { drole: "einsatzleiter" }, start: { heute: "2026-12-16", schritte: [], auftraege: [] } })
    : h(V2MeinZwilling, { profile: ["einsatzleiter"], jetzt: 29000000 }));
};
`;
const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto}";
const KOPF = "Eigene Aufgaben noch nicht vollständig geprüft";
const NICHTS = "Heute keine eigenen Schritte oder Aufträge offen";
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function zeigen(fall) {
  const ctx = await c.browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (q) => { anfragen.push(q.request().url()); return q.abort(); });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html lang="de"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  await page.evaluate((f) => window.__zeigen(f), { qualis: true, rechte: true, an: false, ...fall });
  await page.locator("#wurzel section").first().waitFor({ timeout: 20000 });
  await page.waitForTimeout(200);
  const text = await page.locator("#wurzel").innerText();
  const satz = fall.schirm === "hz" ? await page.locator('[data-v2hz="satz"]').innerText() : await page.locator('[data-v2mz="satz"]').innerText();
  const faul = await page.evaluate(() => window.__faulTyp());
  await ctx.close();
  return { text, satz: satz.trim(), faul, anfragen, fehler };
}

describe("I161g · Heute zuerst et l'en-tête MZ, echte_daten « an »", () => {
  it("A61 : faul est une fonction ; écrans montés non vides ; aucun réseau, aucune erreur", async () => {
    expect(c.browser, c.grund).toBeTruthy();
    for (const schirm of ["hz", "mz"]) {
      const b = await zeigen({ schirm });
      expect(b.faul).toBe("function");
      expect(b.text.trim().length).toBeGreaterThan(80);
      expect(b.anfragen).toEqual([]); expect(b.fehler).toEqual([]);
    }
  }, 90000);
  it("① Heute zuerst, droits non lus : clé absente → le FAUX « rien à faire » ; clé AN → l'en-tête du concept (STRENG)", async () => {
    expect((await zeigen({ schirm: "hz", rechte: false })).satz).toBe(NICHTS);
    const an = await zeigen({ schirm: "hz", rechte: false, an: true });
    expect(an.satz).toBe(STRENG ? KOPF : NICHTS);
    if (STRENG) expect(an.text).toContain("Nicht gelesen: Dossiers");
  }, 90000);
  it("② MZ, Qualifikationen non lues : clé absente → « N eigene Aufgaben offen » ; clé AN → l'en-tête du concept (STRENG)", async () => {
    const aus = await zeigen({ schirm: "mz", qualis: false });
    expect(aus.satz).toMatch(/^\d+ eigene Aufgaben? offen$/);
    expect(aus.text).toContain("Noch nicht vollständig geprüft");
    const an = await zeigen({ schirm: "mz", qualis: false, an: true });
    expect(an.satz).toBe(STRENG ? KOPF : aus.satz);
  }, 90000);
  it("contre-épreuve : droits lus, lecture complète, clé AN → les tâches comptées (Heute zuerst et MZ)", async () => {
    expect((await zeigen({ schirm: "hz", an: true })).satz).toMatch(/^\d+ eigene Schritte? heute offen$/);
    expect((await zeigen({ schirm: "mz", an: true })).satz).toMatch(/^\d+ eigene Aufgaben? offen$/);
  }, 90000);
});
