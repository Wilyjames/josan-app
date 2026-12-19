// ============================================================
//  C2-I161g dans Chromium — « Heute zuerst » (audit104/HeuteZuerst.jsx, fichier du compte 1) et l'en-tête de « Mein Zwilling »
//  (V2MeinZwilling, zone mz) sous concept:v2_echte_daten_1217 = "an". Lecteur réel simulé : appStandMelden(echtStand()) ; droits
//  posés (alsProfil, copie locale _rechteLokal.js) ou non lus (rechteLeeren). Clé fix:v2_mz_rechte_ungelesen_1219 « an » ou absente.
//  Sans les patchs C1 (besoins/I161g/mz/01 + besoins/I161g/heute-zuerst/01) : le constat. I161G_STRENG=1 (arbre patché) :
//  « Eigene Aufgaben noch nicht vollständig geprüft ». Contre-épreuve : droits lus, lecture complète → les tâches comptées.
//  Règle A61 : la porte appTor remplie par espaces de noms (faul / hatRecht / meineProfile) ; « faul est une fonction » et « écran
//  monté non vide » vérifiés. Aucune requête réseau, aucune erreur de page.
//  RÈGLE C1 07:44Z — le surveillant (paie-garde.wache.mjs) ne voit pas l'assembleur : le greffon `paieHorsScene` (modèle
//  besoins/I160e/banc/02 @ b538bce972) remplace chaque module de paie PAR SON NOM (testé sur le chemin résolu, avant tout
//  chargement) par un module neutre qui n'exporte que les noms demandés par l'importeur (hors paie). styles.js n'est pas importé
//  (il tire styles/refonte/lohn.js) : page sans feuille de style. Ni _rechte.js ni _buehne.jsx.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { chromiumOeffnen, einSkript } from "../mod-gemeinsam-1111/_chromium.js";

const STRENG = process.env.I161G_STRENG !== "0";   // C3 docs-bancs-oublis-2 : patch I161g heute-zuerst/01 posé → Heute zuerst patché par défaut ; I161G_STRENG=0 = constat (tête sans patch)
const STRENG_MZ = process.env.I161G_MZ_STRENG !== "0";   // A7 c3/mz01-hors-epingle-1219 : mz/01 posé HORS de V2MeinZwilling.jsx (EchtAnsicht useV2Verdikte + mz/modell.js mzModell) → MZ patché par défaut ; I161G_MZ_STRENG=0 = constat
const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|^src\/modules\/lohn\/|^src\/lib\/lohn|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/;
const paie = (rel) => PAIE_NAME.test(rel) || /lohn/i.test(rel);
const NEUTRAL = { kontoProfile: "(d) => [String(d == null ? \"\" : d)]", istLohnRecht: "() => false" };
const PAIE_GESEHEN = new Set();
const paieHorsScene = () => {
  const namen = new Map();
  return {
    name: "paie-hors-scene",
    async resolveId(src, von) {
      if (!von || src.startsWith("\0")) return null;
      const r = await this.resolve(src, von, { skipSelf: true });
      if (!r || r.external) return null;
      const rel = path.relative(process.cwd(), r.id).split(path.sep).join("/");
      if (rel.startsWith("..") || rel.includes("node_modules/") || !paie(rel)) return null;
      if (paie(path.relative(process.cwd(), von))) throw new Error(`banc : importeur de paie (${von})`);
      const quelle = readFileSync(von, "utf8");   // l'importeur, hors paie
      const esc = src.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const n = namen.get(rel) || new Set();
      for (const m of quelle.matchAll(new RegExp(`(?:import|export)\\s*(?:[\\w$]+\\s*,\\s*)?\\{([^}]*)\\}\\s*from\\s*["']${esc}["']`, "gs")))
        for (const x of m[1].split(",")) { const k = x.trim().split(/\s+as\s+/)[0].trim(); if (k) n.add(k); }
      namen.set(rel, n); PAIE_GESEHEN.add(rel);
      return `\0paie:${rel}`;
    },
    load(id) {
      if (!id.startsWith("\0paie:")) return null;
      const n = [...(namen.get(id.slice(6)) || [])];
      return { code: n.map((k) => `export const ${k} = ${NEUTRAL[k] || "() => undefined"};`).join("\n") + "\nexport default {};", moduleType: "js" };
    },
  };
};
async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".i161g-"));
  const eingang = path.join(dir, "eingang.jsx");
  writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    return await einSkript((zusatz) => rolldown({
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [paieHorsScene(), { name: "css-leer", load(id) { return /\.css$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null; },
        resolveId: (src) => (/\?(url|raw|worker|inline)(&|$)/.test(src) ? "\0leer:" + src : null) }, ...zusatz],
      shimMissingExports: true,
      logLevel: "silent",
    }));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { appStandMelden, _appStandLeeren } from "src/modules/v2/anschluss/appStand.js";
import { echtStand } from "src/modules/v2/anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "src/__tests__/c2-i161g-1219/_rechteLokal.js";
import { useV2Verdikte } from "src/modules/v2/anschluss/EchtAnsicht.jsx";
import { mitAudit104 } from "src/modules/v2/audit104/HeuteZuerst.jsx";
import { V2MeinZwilling } from "src/modules/v2/ansicht/mz/V2MeinZwilling.jsx";
import { appTorSetzen, appTorTeil } from "src/modules/v2/kern/appTor.js";
import * as _faul from "src/components/FaulerBildschirm.jsx"; import * as _rechte from "src/lib/rechte.js"; import * as _profile from "src/lib/fixProfileSicht1216.js";
appTorSetzen({ faul: _faul.faul || _faul.default, hatRecht: _rechte.hatRecht, meineProfile: _profile.meineProfile });   // A61 : la porte, comme l'app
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
const KOPF = "Eigene Aufgaben noch nicht vollständig geprüft";
const NICHTS = "Heute keine eigenen Schritte oder Aufträge offen";
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function zeigen(fall) {
  const ctx = await c.browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, timezoneId: "Europe/Berlin" });
  const anfragen = [];
  await ctx.route(/^(https?|wss?):\/\//, (q) => { anfragen.push(q.request().url()); return q.abort(); });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html lang="de" data-theme="light"><head></head><body><div id="wurzel"></div></body></html>`);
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
  it("paie : les modules de paie tirés par la scène sont remplacés par leur nom, aucun n'est chargé", () => {
    expect(c.browser, c.grund).toBeTruthy();
    expect(PAIE_GESEHEN.size).toBeGreaterThan(0);
    expect([...PAIE_GESEHEN].filter((p) => !paie(p))).toEqual([]);
    expect(skript).not.toMatch(/\[buendeln\]|__buendelFehler/);
  });
  it("A61 : faul est une fonction ; écrans montés non vides ; aucun réseau, aucune erreur", async () => {
    for (const schirm of ["hz", "mz"]) {
      const b = await zeigen({ schirm });
      expect(b.faul).toBe("function");
      expect(b.text.trim().length).toBeGreaterThan(80);
      expect(b.anfragen).toEqual([]); expect(b.fehler).toEqual([]);
    }
  }, 90000);
  it("⓪ MZ, droits non lus : clé absente → « Keine eigene Aufgabe offen » ; clé AN → « Noch nicht vollständig geprüft » (STRENG)", async () => {
    expect((await zeigen({ schirm: "mz", rechte: false })).satz).toMatch(/^Keine eigene Aufgabe offen/);
    const an = await zeigen({ schirm: "mz", rechte: false, an: true });
    if (STRENG_MZ) expect(an.satz).toBe("Noch nicht vollständig geprüft");
    else expect(an.satz).toMatch(/^Keine eigene Aufgabe offen/);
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
    expect(an.satz).toBe(STRENG_MZ ? KOPF : aus.satz);
  }, 90000);
  it("contre-épreuve : droits lus, lecture complète, clé AN → les tâches comptées (Heute zuerst et MZ)", async () => {
    expect((await zeigen({ schirm: "hz", an: true })).satz).toMatch(/^\d+ eigene Schritte? heute offen$/);
    expect((await zeigen({ schirm: "mz", an: true })).satz).toMatch(/^\d+ eigene Aufgaben? offen$/);
  }, 90000);
});
