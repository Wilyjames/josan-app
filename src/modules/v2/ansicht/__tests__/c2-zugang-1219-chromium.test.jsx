// ============================================================
//  C2-ZUGANG (lot F12, 19.12.2026) · ACCESSIBILITÉ de TOUS les écrans V2, dans Chromium. Les VRAIS composants,
//  toutes les clés V2 AN sur la copie (données INVENTÉES, aucun nom réel, aucun montant de paie), 390 (téléphone) et
//  1440 (bureau), clair et sombre. Pour chaque écran :
//   - l'audit commun C2-MAQUETTE (_c2-maquette-gemeinsam.js) : contraste WCAG AA du texte, nom de chaque bouton,
//     aria-label des groupes, pas de <select>, pas de px sauf 1px, pas de défilement en largeur ;
//   - l'audit C2-ZUGANG (_c2-zugang-gemeinsam.js) : cibles ≥ 2.75rem (44 CSS-px) au téléphone, champs nommés,
//     svg décoratifs cachés, pas de tabindex positif, références aria valides, ids uniques, un titre par zone,
//     état des bascules annoncé ;
//   - clavier seul : chaque élément focalisable est atteint par Tab, chacun avec un anneau de focus visible ;
//   - aucune requête réseau, aucune erreur de page.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
// I177 : sous wache, la feuille de paie ne se charge pas côté vitest (remède I163h/I163i) — la scène Chromium passe par le greffon paieHorsScene.
vi.mock("../../../../styles/refonte/lohn.js", () => ({ REFONTE_LOHN_CSS: "" }));
import { BREITEN, vorbereiten, seite, pruefen, tastatur } from "./_c2-maquette-gemeinsam.js";
import { zugangPruefen } from "./_c2-zugang-gemeinsam.js";

// I170d (C2) : la scène est un gabarit `…` — un accent grave dans un de ses commentaires le refermait (PARSE_ERROR l. 27:240,
// fusion a010c3965f) : « lage » à la place. ZugangC1Stil n'est PAS monté ici : sans lui 21/22 (+1 it.fails), comme avec.
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { akteurLeserSetzen } from "src/lib/akteurKarte.js";
import __faul from "src/components/FaulerBildschirm.jsx"; import { hatRecht as __hatRecht } from "src/lib/rechte.js"; import { meineProfile as __meineProfile } from "src/lib/fixProfileSicht1216.js"; import { appTorSetzen, appTorTeil } from "src/modules/v2/kern/appTor.js"; appTorSetzen({ faul: __faul, hatRecht: __hatRecht, meineProfile: __meineProfile });   // I155 (comme I149 b0c9bbfc60) : la porte A61 (kern/appTor.js) remplie avec les VRAIES fonctions de l'app ; dans l'iife de la scène, leur dépôt en effet de bord ne s'exécute pas (faul vide → tafel, nachweis, pilot, nutzen jamais montés)
window.__tor = () => ({ faul: typeof appTorTeil("faul"), hatRecht: typeof appTorTeil("hatRecht"), meineProfile: typeof appTorTeil("meineProfile") });
import * as KW from "src/modules/zwillingRegler/__tests__/hotfix-kette-1213.welt.js";
import * as RW from "src/modules/zwillingRegler/__tests__/hotfix-regler-1213.welt.js";
import { V2LageKopf } from "src/modules/v2/ansicht/V2LageKopf.jsx"; import { lageErgebnis } from "src/modules/zwillingRegler/leitstandPremium/lageErgebnis.js";   // I163f : QUELLEN-T4 (ad570cf45f) — la Lage reçoit le RÉSULTAT par la prop « lage » (l'hôte Leitstand.jsx le calcule) ; la scène le calcule comme l'hôte
import { LageVollAnsicht } from "src/modules/v2/ansicht/lage/V2LageVoll.jsx";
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
const ALLE = ["chiffres_1219", "ecran_dossier_1217", "ecran_krise_1217", "ecran_lage_1217", "ecran_lage_voll_1218", "ecran_mz_1217", "ecran_nutzen_1219",
  "ecran_selbst_1217", "ecran_stadt_1217", "ecran_tafel_1219", "ecran_terrain_1217", "ecran_vergleich_1217", "ecran_wochenplan_1217", "ergebnis_1218",
  "inverse_1219", "krise_voll_1218", "libellen_1218", "messen_1219", "niveau4_1219", "pilot_1219", "ressourcen_1219", "selbst_faelle_1217", "warum_1218"];
const KARTE = { ...Object.fromEntries(ALLE.map((k) => ["concept:v2_" + k, "an"])), "concept:v2_zugang_c1_1219": "an", "fix:v2_daumen_ziel_1219": "an" };   // I163f : TERRAIN aus-octet voie 1 (9f027c75d4) — les cibles 2.75rem au doigt (F12/F17) vivent sous cette clé (ZUGANG_C1_CSS) ; AUS = V2E_CSS de la prod à l'octet   ; I154p : + fix:v2_daumen_ziel_1219 (cibles au doigt de V2Stil, besoin I154p)
const KETTE = { glieder: [{ nr: 1, gemessen: true, wirksam: 280.5 }, { nr: 2, gemessen: true, wirksam: 280.5 }, { nr: 3, gemessen: true, wirksam: 211.5 },
  { nr: 4, gemessen: true, geschaetzt: true, wirksam: 96 }, { nr: 5, gemessen: false }, { nr: 6, gemessen: false }, { nr: 7, gemessen: false }] };
const EINS = [["a", "2026-12-14", 8, "A", false], ["b", "2026-12-14", 8, "B", true], ["c", "2026-12-15", 8, "A", false], ["d", "2026-12-16", 6, "B", false], ["e", "2026-12-17", 8, "A", true]]
  .map(([sid, iso, stunden, baustelle, ok]) => ({ sid, iso, stunden, baustelle, geplant: true, stufen: { 3: ok } }));
const SEITE = { global: 3, darf: true, vorschau: [{ stufe: 3, aktionen: 1483, allein: 2, nach_ja: 1467, bleiben: 1481 }, { stufe: 4, aktionen: 1483, allein: 1469, nach_ja: 0, bleiben: 14 }],
  bereiche: [["planung", null], ["terrain", 4], ["leistung", null], ["ressourcen", null], ["konformitaet", null], ["kommunikation", 1], ["ablaeufe", null], ["projekte", 2], ["geld", 1]].map(([bereich, stufe]) => ({ bereich, stufe, wirksam: stufe == null ? 3 : stufe })) };
const FAELLE = (tage) => ({ tage, von: "2026-12-18", bis: "2026-12-18", bereiche: { ablaeufe: { losgeschickt: 12, versuche: 15, beantwortet: 6, geschlossen: 4 },
  terrain: { losgeschickt: 9, versuche: 9, beantwortet: null, geschlossen: null } } });
const selbstBank = () => { const d = JSON.parse(JSON.stringify(SEITE));
  return { lesen: async () => JSON.parse(JSON.stringify(d)), faelle: async (t) => FAELLE(t), heute: async () => ({ automatisch_heute: 3, alle: { terrain: 44 } }),
    setzen: async ({ stufe, bereich }) => { const b = d.bereiche.find((x) => x.bereich === bereich); const vorher = b.stufe; b.stufe = stufe; b.wirksam = stufe == null ? d.global : stufe; return { bereich, stufe, vorher }; } }; };
const UEB = { stand: "2026-12-18T18:00:00Z", quellen: [{ quelle: "kompass", herkunft: "kraftstoff_offen", zuletzt: "2026-12-18T17:30:00Z", offen: 2, nicht_mehr_gemeldet: 3, geschlossen: 0, ohne_grund: 0 }],
  jobs: [{ name: "vernetzung-tick", zeitplan: "* * * * *", aktiv: true, zuletzt: "2026-12-18T17:59:00Z", status: "succeeded" }] };
const SZENEN = {
  lage: () => h(V2LageKopf, { lage: lageErgebnis(RW.leitstand(KW.HEUTE), [], KW.HEUTE), onGehZu: () => {} }),
  terrainLeitung: () => h(V2LageKopf, { lage: lageErgebnis(null, [], "2026-12-18"), onGehZu: () => {} }),
  lageVoll: () => h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: KOPIE_JETZT + 6 * 1440, stand: KOPIE_STAND, kopf: null, quellen: {} },
    kette: KETTE, einsaetze: EINS, heute: "2026-12-16", onGehZu: () => {}, dossierAn: true }),
  wochenplan: () => h(V2WochenplanBand),
  dossier: () => h(V2Dossier, null),
  vergleich: () => h(V2Vergleich, null),
  krise: () => h(V2Krise, null),
  selbst: () => h(V2Selbst, { porten: selbstBank() }),
  ueberwachung: () => h(V2Ueberwachung, { rpc: async () => UEB }),
  stadt: () => h(V2StadtSchicht, null),
  terrainMa: () => h(V2TerrainMa, { q: null, name: "MA-T", zeit: new Date("2026-12-18T08:00:00Z") }),
  ergebnis: () => h(V2Ergebniskontrolle, { onGehZu: () => {} }),
  mz: () => h(V2MeinZwilling, { profile: ["einsatzleiter", "fuhrpark", "unterkunft", "material"] }),
  pilot: () => h(V2PilotTor, { ich: { drole: "chefin" } }),
  // I155b C2-ZUGANG-ECHT : Lage voll sur les VRAIES données (concept:v2_echte_daten_1217 AN), rien de fourni, aucune Kopie passée en prop
  lageEcht: () => h(V2LageKopf, { lage: lageErgebnis(null, [], "2026-12-18"), onGehZu: () => {} }),
};
const KARTE_ECHT = { ...KARTE, "concept:v2_echte_daten_1217": "an" };
window.__zeigen = (szene, echt = false) => { const karte = echt ? KARTE_ECHT : KARTE;
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte); akteurLeserSetzen(() => ({ drole: "chefin" }));
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(document.getElementById("wurzel"));
  window.__root.render(SZENEN[szene]());
};
`;

// écran → [scène, zone auditée (data-anker)]
export const ECRANE = [
  ["Lage (Leitstand-Welt)", "lage", '[data-anker="v2.lage.voll"]'],
  ["Lage · Tafel", "lage", '[data-anker="v2.lage.tafel"]'],
  ["Terrain · Leitung", "terrainLeitung", '[data-anker="v2.terrain.leitung"]'],
  ["Lage voll", "lageVoll", '[data-anker="v2.lage.voll"]'],
  ["Wochenplan", "wochenplan", '[data-anker="v2.wochenplan.band"]'],
  ["Dossier", "dossier", '[data-anker="v2.dossier.172"]'],
  ["Vergleich", "vergleich", '[data-anker="v2.vergleich"]'],
  ["Strategie GF", "vergleich", '[data-anker="v2.strategie"]'],
  ["Krise", "krise", '[data-anker="v2.krise"]'],
  ["Krise 16 h 40", "krise", '[data-anker="v2.krise.1640"]'],
  ["Nachweis", "krise", '[data-anker="v2.nachweis"]'],
  ["Selbst", "selbst", '[data-anker="v2.selbst.faelle"]'],
  ["Überwachung", "ueberwachung", '[data-anker="v2.ueberwachung"]'],
  ["Stadt", "stadt", '[data-anker="v2.stadt"]'],
  ["Terrain · Mitarbeiter", "terrainMa", '[data-anker="v2.terrain.ma"]'],
  ["Ergebniskontrolle", "ergebnis", "[data-anker^=\"v2.ergebnis\"]"],
  ["Mein Zwilling", "mz", '[data-anker="v2.mz"]'],
  ["Pilot", "pilot", '[data-anker="v2.pilot"]'],
  ["Nutzen", "pilot", '[data-anker="v2.nutzen"]'],
];

// Défauts trouvés dans une zone du compte 1 (§3 du PROMPT-COMPTE-2 : signaler seulement) — « BESOIN COMPTE 1 » du PRÊT C2-ZUGANG.
// Ils sont listés ici, pas corrigés ; tout AUTRE défaut fait échouer le banc.
export const GEMELDET = [
  // src/modules/v2/ansicht/warum/DossierWarum.jsx:18 — LISTE = { paddingLeft: 0, … } en style en ligne → « padding-left: 0px » (px en ligne)
  /^px en ligne \(0px\) : ol\[warumKette\]/,
  // src/modules/v2/ansicht/selbst/stil.js:10 — [data-v2s-zeitraum] button{min-height:2.25rem} : « Heute » / « 7 Tage » à 36 CSS-px au téléphone
  /^cible < 2\.75rem \(\d+×36\) : button\[geste\] « (Heute|7 Tage) »$/,
];

// I155b : ce que doit montrer un écran V2 sur les vraies données absentes — « nicht gelesen », 0 bandeau Kopie, écran non vide.
export const echtPruefen = (page, zone) => page.evaluate((zz) => {
  const el = document.querySelector(zz); const f = [];
  if (!el || el.innerHTML.length === 0) return ["écran vide"];
  const kopie = document.querySelectorAll("[data-v2-kopie]").length; if (kopie) f.push(`${kopie} bandeau(x) [data-v2-kopie]`);
  if (!/nicht gelesen/.test(el.textContent)) f.push("« nicht gelesen » absent");
  return f;
}, zone);

let b;
beforeAll(async () => { b = await vorbereiten(BUEHNE); }, 240000);
afterAll(async () => { if (b && b.browser) await b.browser.close(); });

describe("C2-ZUGANG · accessibilité de tous les écrans V2 (cibles 2.75rem, focus, contrastes AA, aria, clavier)", () => {
  for (const [titel, szene, zone] of ECRANE) {
    it(`${titel} · 390/1440 · clair/sombre`, async (ctx) => {
      if (!b.browser) return ctx.skip(b.grund);
      const befund = []; let gesehen = 0;
      for (const breite of BREITEN) for (const dunkel of [false, true]) {
        const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
        const page = await seite(b, { breite, dunkel });
        await page.evaluate((s) => window.__zeigen(s), szene);
        expect(await page.evaluate(() => window.__tor()), "porte A61 remplie dans la scène").toEqual({ faul: "function", hatRecht: "function", meineProfile: "function" });
        await page.locator(zone).first().waitFor({ state: "attached", timeout: 10000 });
        await page.waitForTimeout(150);
        expect((await page.evaluate((zz) => document.querySelector(zz).innerHTML.length, zone)) > 0, `${titel} : écran monté, non vide`).toBe(true);
        // une zone réservée à une largeur (ex. Terrain · Leitung : téléphone seulement) n'est auditée que là où elle se montre
        if (!(await page.locator(zone).first().isVisible())) { await page.context().close(); continue; }
        gesehen += 1;
        // tout ce qui est replié (<details>) est ouvert : l'audit et le clavier couvrent aussi le détail
        const z = await page.evaluate((zz) => { const el = document.querySelector(zz); for (const d of el.querySelectorAll("details")) d.open = true; el.setAttribute("data-c2z", "1"); return '[data-c2z="1"]'; }, zone);
        await page.waitForTimeout(100);
        for (const x of [...await pruefen(page, z, { breite }), ...await zugangPruefen(page, z, { breite })]) if (!GEMELDET.some((r) => r.test(x))) befund.push(`${wo} · ${x}`);
        for (const x of await tastatur(page, z)) befund.push(`${wo} · ${x}`);
        for (const x of page.anfragen) befund.push(`${wo} · réseau : ${x}`);
        for (const x of page.fehler) befund.push(`${wo} · erreur : ${x}`);
        await page.context().close();
      }
      expect(gesehen, `${titel} : visible au moins à une largeur`).toBeGreaterThan(0);
      expect([...new Set(befund)], titel).toEqual([]);
    }, 180000);
  }
});

describe("C2-ZUGANG-ECHT (I155b) · Lage voll sur les vraies données : « nicht gelesen », aucune Kopie, accessible", () => {
  const ZONE = '[data-anker="v2.lage.voll"]';
  const zeigen = async (breite, dunkel, echt) => {
    const page = await seite(b, { breite, dunkel });
    await page.evaluate(([s, e]) => window.__zeigen(s, e), ["lageEcht", echt]);
    expect(await page.evaluate(() => window.__tor()), "porte A61 remplie dans la scène").toEqual({ faul: "function", hatRecht: "function", meineProfile: "function" });
    await page.locator(ZONE).first().waitFor({ state: "attached", timeout: 10000 });
    await page.waitForTimeout(150);
    expect((await page.evaluate((zz) => document.querySelector(zz).innerHTML.length, ZONE)) > 0, "écran monté, non vide").toBe(true);
    return page;
  };
  it("echte_daten AN · 390/1440 · clair/sombre : « nicht gelesen », 0 [data-v2-kopie], audit a11y vide", async (ctx) => {
    if (!b.browser) return ctx.skip(b.grund);
    const befund = [];
    for (const breite of BREITEN) for (const dunkel of [false, true]) {
      const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
      const page = await zeigen(breite, dunkel, true);
      for (const x of await echtPruefen(page, ZONE)) befund.push(`${wo} · ${x}`);
      const z = await page.evaluate((zz) => { const el = document.querySelector(zz); for (const d of el.querySelectorAll("details")) d.open = true; el.setAttribute("data-c2z", "1"); return '[data-c2z="1"]'; }, ZONE);
      await page.waitForTimeout(100);
      // seul écart admis ici, et seulement s'il porte exactement sur la date du Stand : l'it.fails ci-dessous le tient (BESOIN I155b)
      const standIso = await page.evaluate(() => ((document.querySelector("[data-v2l-stand]") || {}).textContent || "").match(/\d{4}-\d\d-\d\d/)?.[0] || null);
      const nurStand = (x) => { const m = x.match(/^date AAAA-MM-JJ à l'écran \(maquette : TT\.MM\.JJJJ\) : (.+)$/); return !!(m && standIso && m[1].split(", ").every((d) => d === standIso)); };
      for (const x of [...await pruefen(page, z, { breite }), ...await zugangPruefen(page, z, { breite })]) if (!GEMELDET.some((r) => r.test(x)) && !nurStand(x)) befund.push(`${wo} · ${x}`);
      for (const x of await tastatur(page, z)) befund.push(`${wo} · ${x}`);
      for (const x of page.anfragen) befund.push(`${wo} · réseau : ${x}`);
      for (const x of page.fehler) befund.push(`${wo} · erreur : ${x}`);
      await page.context().close();
    }
    expect([...new Set(befund)]).toEqual([]);
  }, 180000);
  // BESOIN I155b (app, hors de ce lot) : sur les vraies données, lage/V2LageVoll.jsx:153 passe `stand: l.kopf.datum` (ISO) ;
  // l'écran le montre en AAAA-MM-JJ dans [data-v2l-stand] (l.56) et dans le <dd> « Stand » de l'expert (l.133). Kopie : TT.MM.JJJJ.
  // it.fails : vert tant que le défaut existe ; ROUGE le jour où il est corrigé → retirer alors ce bloc et la tolérance nurStand.
  it.fails("BESOIN : Stand en TT.MM.JJJJ sur les vraies données (aujourd'hui AAAA-MM-JJ)", async (ctx) => {
    if (!b.browser) return ctx.skip(b.grund);
    const page = await zeigen(1440, false, true);
    const t = await page.evaluate(() => (document.querySelector("[data-v2l-stand]") || {}).textContent || "");
    await page.context().close();
    expect(t).not.toMatch(/\d{4}-\d\d-\d\d/);
  }, 60000);
  it("contre-épreuve : Kopie forcée (echte_daten AUS) → echtPruefen DÉNONCE le bandeau Kopie", async (ctx) => {
    if (!b.browser) return ctx.skip(b.grund);
    const page = await zeigen(1440, false, false);
    const f = await echtPruefen(page, ZONE);
    await page.context().close();
    expect(f.some((x) => /\[data-v2-kopie\]/.test(x)), JSON.stringify(f)).toBe(true);
  }, 60000);
});
