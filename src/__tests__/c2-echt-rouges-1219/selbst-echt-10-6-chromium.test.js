// ============================================================
//  C2-ECHT-ROUGES (I158f, compte 2, 19.12.2026) · §10.6 (Zwilling-Steuerung › Selbstständigkeit) sur VRAIES données,
//  dans Chromium. Clé des vraies données : concept:v2_echte_daten_1217 = "an" (une chaîne), posée par la scène, avec les
//  clés d'écran concept:v2_ecran_selbst_1217 + concept:v2_selbst_faelle_1217.
//  L'écran joué est celui de l'app, V2Selbst → SelbstFaelle (zone selbst, en LECTURE SEULE), avec ses VRAIS lecteurs :
//  selbstPorten (zwillingRegler/selbst/selbst.js : zwilling_selbststaendigkeit_lesen) et faellePorten (selbst/porten.js :
//  v2_selbst_faelle). Seul le SERVEUR est simulé : la fonction `rpc` injectée dans ces deux lecteurs (données inventées).
//   ① echte_daten « an » : les dossiers lus par le serveur sont à l'écran (Abläufe 12 Fälle, 6 von 12 …), 0 [data-v2-kopie] ;
//   ② source manquante : v2_selbst_faelle absente (42883) → « noch nicht lesbar », « nicht gemessen », jamais 0 ;
//      lecture de la page refusée → « Selbstständigkeit: nicht gelesen. », 0 [data-v2-kopie] ;
//   ③ contre-épreuve : les portes remplacées par une Kopie (chiffres fixes, hors lecteur) → le juge ROUGIT.
//  Règle A61 : la scène remplit la porte appTor (faul / hatRecht / meineProfile) avec les vraies fonctions, importées en
//  espace de noms ; « faul est une fonction » et « écran monté non vide » sont vérifiés.
//  Aucune requête réseau, aucune erreur de page. Lohn : jamais lu (ligne « ausgeschlossen », aucun chiffre).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
// I163j (C2-WACHE-TRANSITIF, recette docs/plan-1217/compte2/audit/BUEHNE-KERN.md) : la paie n'est jamais chargée — les modules
// de paie atteints (rechteKatalog → roles.js…) sont remplacés ; noms d'export relevés chez les importeurs.
vi.mock("../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));   // rechte.js:15, roles.js:1
vi.mock("../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));   // backendFlag.js:413, lnAbgleich.js:28, lnOptimierung.js:38, zeitbefund/*
vi.mock("../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));   // backendFlag.js:413
vi.mock("../../styles/refonte/lohn.js", () => ({ REFONTE_LOHN_CSS: "" }));   // styles/refonte/index.js:18
import { css } from "../../styles.js";
import { chromiumOeffnen, buendeln } from "../mod-gemeinsam-1111/_chromium.js";
import { echtPruefen } from "./_echt.js";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { V2Selbst } from "src/modules/v2/ansicht/V2Selbst.jsx";
import { selbstPorten } from "src/modules/zwillingRegler/selbst/selbst.js";
import { faellePorten } from "src/modules/v2/ansicht/selbst/porten.js";
import { appTorSetzen, appTorTeil } from "src/modules/v2/kern/appTor.js";
import * as _faul from "src/components/FaulerBildschirm.jsx"; import * as _rechte from "src/lib/rechte.js"; import * as _profile from "src/lib/fixProfileSicht1216.js";
appTorSetzen({ faul: _faul.default, hatRecht: _rechte.hatRecht, meineProfile: _profile.meineProfile });   // A61 : la porte, comme l'app
window.__faulTyp = () => typeof appTorTeil("faul");
const SEITE = { global: 3, darf: true, bereiche: [["planung", null], ["terrain", 4], ["leistung", null], ["ressourcen", null], ["konformitaet", null], ["kommunikation", 1], ["ablaeufe", null]]
  .map(([bereich, stufe]) => ({ bereich, stufe, wirksam: stufe == null ? 3 : stufe })) };
const FAELLE = { tage: 1, von: "2026-12-16", bis: "2026-12-16", bereiche: {
  ablaeufe: { losgeschickt: 12, versuche: 15, beantwortet: 6, geschlossen: 4 },
  kommunikation: { losgeschickt: 3, versuche: 6, beantwortet: 1, geschlossen: 2 } } };
// le serveur simulé : chaque nom de fonction → une réponse ; "42883" → fonction absente
const server = (antwort) => async (name) => { window.__rufe.push(name); const a = antwort[name]; if (a === "42883") throw Object.assign(new Error("fehlt"), { code: "42883" }); return a === undefined ? null : JSON.parse(JSON.stringify(a)); };
const KOPIE = { lesen: async () => ({ global: 3, darf: false, bereiche: [{ bereich: "ablaeufe", stufe: null, wirksam: 3 }] }), setzen: async () => ({}),
  faelle: async () => ({ tage: 1, bereiche: { ablaeufe: { losgeschickt: 77, versuche: 77, beantwortet: 7, geschlossen: 7 } } }) };
window.__zeigen = (fall, echte = "an") => {
  const karte = { "concept:v2_ecran_selbst_1217": "an", "concept:v2_selbst_faelle_1217": "an", ...(echte === undefined ? {} : { "concept:v2_echte_daten_1217": echte }) };
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  window.__rufe = [];
  const rpc = server(fall === "echt" ? { zwilling_selbststaendigkeit_lesen: SEITE, v2_selbst_faelle: FAELLE }
    : fall === "ohne_faelle" ? { zwilling_selbststaendigkeit_lesen: SEITE, v2_selbst_faelle: "42883" } : {});
  const porten = fall === "kopie" ? KOPIE : { ...selbstPorten(rpc), ...faellePorten(rpc) };   // les VRAIS lecteurs, seul rpc est simulé
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(document.getElementById("wurzel"));
  window.__root.render(h(V2Selbst, { porten }));
};
`;
const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto}";
const Z = '[data-anker="v2.selbst.faelle"]';
const ECHT = ["12 Fälle", "6 von 12", "4 von 12", "15 Versuche in 12 Fällen", "2 von 3"];
const KOPIE = ["77 Fälle", "7 von 77"];
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function zeigen(fall, echte = "an") {
  const ctx = await c.browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (q) => { anfragen.push(q.request().url()); return q.abort(); });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html lang="de"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  await page.evaluate(([f, e]) => window.__zeigen(f, e), [fall, echte]);
  await page.locator('[data-anker^="v2.selbst"]').first().waitFor({ timeout: 20000 });
  await page.waitForTimeout(200);
  const text = await page.locator("#wurzel").innerText();
  const kopie = await page.locator("[data-v2-kopie]").count();
  const rufe = await page.evaluate(() => window.__rufe);
  const faul = await page.evaluate(() => window.__faulTyp());
  await ctx.close();
  return { text, kopie, rufe, faul, anfragen, fehler };
}

describe("§10.6 — Selbstständigkeit, echte_daten « an » : les dossiers du serveur", () => {
  it("A61 : faul est une fonction ; écran monté non vide ; les deux lecteurs réels appelés ; aucun réseau, aucune erreur", async () => {
    expect(c.browser, c.grund).toBeTruthy();
    const b = await zeigen("echt");
    expect(b.faul).toBe("function");
    expect(b.text.trim().length).toBeGreaterThan(100);
    expect(b.rufe).toEqual(expect.arrayContaining(["zwilling_selbststaendigkeit_lesen", "v2_selbst_faelle"]));
    expect(b.anfragen).toEqual([]); expect(b.fehler).toEqual([]);
  }, 60000);
  it("valeurs réelles à l'écran, aucune de la Kopie, 0 [data-v2-kopie] ; Lohn exclu sans chiffre ; aucun montant", async () => {
    const b = await zeigen("echt");
    expect(echtPruefen(b, { zeigt: ECHT, nie: KOPIE })).toEqual([]);
    expect(b.text).toContain("Josan liest Lohn nicht, zählt nichts, schickt nichts.");
    expect(b.text).not.toMatch(/€/);
  }, 60000);
});

describe("§10.6 — source manquante : « nicht gelesen » / « nicht gemessen », jamais 0, 0 [data-v2-kopie]", () => {
  it("v2_selbst_faelle absente (42883) : « noch nicht lesbar », aucun chiffre réel ni de la copie", async () => {
    const b = await zeigen("ohne_faelle");
    expect(echtPruefen(b, { leer: "Die Fälle je Bereich sind noch nicht lesbar — überall „nicht gemessen“, nie 0.", nie: [...ECHT, ...KOPIE] })).toEqual([]);
    expect(b.text).toContain("nicht gemessen");
    expect(b.text).not.toMatch(/\b0 Fälle\b/);
    expect(b.fehler).toEqual([]);
  }, 60000);
  it("lecture de la page refusée : « Selbstständigkeit: nicht gelesen. »", async () => {
    const b = await zeigen("leer");
    expect(echtPruefen(b, { leer: "Selbstständigkeit: nicht gelesen. Bitte später erneut öffnen.", nie: [...ECHT, ...KOPIE] })).toEqual([]);
  }, 60000);
});

describe("contre-épreuve — Kopie forcée → le juge rougit", () => {
  for (const [name, w] of [["« an »", "an"], ["absente", undefined]]) {
    it(`portes remplacées par une Kopie (echte_daten ${name}) : les chiffres de la copie, pas ceux du serveur`, async () => {
      const b = await zeigen("kopie", w);
      expect(b.rufe).toEqual([]);   // aucun lecteur réel appelé
      const f = echtPruefen(b, { zeigt: ECHT, nie: KOPIE });
      expect(f.some((x) => /valeur de la Kopie/.test(x))).toBe(true);
      expect(f.some((x) => /valeur réelle absente/.test(x))).toBe(true);
    }, 60000);
  }
});
