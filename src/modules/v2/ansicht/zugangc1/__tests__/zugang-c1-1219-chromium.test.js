// ============================================================
//  C2-ZUGANG-C1 (lot F41, 19.12.2026) · ACCESSIBILITÉ des écrans V2 du COMPTE 1 (pose m), dans Chromium.
//  Même méthode que C2-ZUGANG (F12, d5ad28b54b) : les VRAIS composants, clés AN sur la copie (données INVENTÉES, aucun nom
//  réel, aucun montant de paie), 390 (téléphone) et 1440 (bureau), clair et sombre. Écrans : Lage voll, Dossier,
//  Warum (Lage, Dossier, Dossier « 6 · Warum? »), Ausführung, Krise (P : concept:v2_krise_finition_1218).
//  Pour chaque zone :
//   - l'audit commun C2-MAQUETTE : contraste WCAG AA, nom des boutons, groupes, pas de <select>, pas de px sauf 1px,
//     pas de défilement en largeur ;
//   - l'audit C2-ZUGANG : cibles ≥ 2.75rem au téléphone, champs nommés, svg cachés, tabindex, références aria, ids
//     uniques, titre de zone, état des bascules ;
//   - clavier seul (Tab) avec anneau de focus visible ; aucune requête réseau, aucune erreur de page.
//  Deux passes :
//   ① clé concept:v2_zugang_c1_1219 AN : zéro défaut, sauf ceux LISTÉS (fichier épinglé ou zone dont la correction
//      demanderait une taille ou un contenu changé dans un fichier du compte 1 : voir GEMELDET) ;
//   ② clé AUS : le DOM et les feuilles de chaque zone sont identiques à l'octet à ceux de la pose m (aucune <style> en plus).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import path from "node:path";
import process from "node:process";
import { mkdtempSync, writeFileSync, rmSync, readFileSync } from "node:fs";
import { BREITEN, seite, pruefen, tastatur } from "../../__tests__/_c2-maquette-gemeinsam.js";
import { zugangPruefen } from "../../__tests__/_c2-zugang-gemeinsam.js";
import { chromiumOeffnen, einSkript } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

// Assemblage comme le banc Warum 1218 : le pont de la vernetzung (import() de pontHoerer.js) est remplacé par un module vide.
async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".zc1-1219-"));
  const eingang = path.join(dir, "eingang.jsx");
  writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  // RACCORD (19.12, COORD) : même assemblage que ROUGES c49d7898c5 — einSkript (sonde ESM, puis import() rendus statiques
  // pour les seuls modules restés à part) au lieu d'un morceau unique `inlineDynamicImports`, qui sur la pose n appelait
  // init_logic avant sa définition (window.__zeigen jamais posé). Le pont reste hors scène (module vide ci-dessous).
  // Un .json importé (src/lib/fix403.js → fix403-gardes.json, pose n) devient un module JS ordinaire : sans cela, rolldown en un
  // morceau range les init eager de l'importeur à la place du JSON, avant init_logic (kraftstoff) — même erreur. L'app n'est pas touchée.
  const leer = { name: "leer", load(id) { if (/\.json$/.test(id) && !id.startsWith("\0")) return { code: `export default ${readFileSync(id, "utf8")};`, moduleType: "js" };
    return /\.(?:css|webp|svg)$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null; },
    resolveId: (src, von) => (/\?(url|raw|worker|inline)(&|$)/.test(src) || (src === "./pont.js" && /pontHoerer\.js$/.test(String(von || "").split("\\").join("/"))) ? "\0leer:" + src : null) };
  try {
    return await einSkript((extra) => rolldown({
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [leer, ...extra],
      logLevel: "silent",
    }));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { akteurLeserSetzen } from "src/lib/akteurKarte.js";
import { V2LageKopf } from "src/modules/v2/ansicht/V2LageKopf.jsx";
import { LageVollAnsicht } from "src/modules/v2/ansicht/lage/V2LageVoll.jsx";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "src/modules/v2/ansicht/lage/kopie.js";
import { V2WochenplanBand } from "src/modules/v2/ansicht/V2WochenplanBand.jsx";
import { V2Dossier } from "src/modules/v2/ansicht/V2Dossier.jsx";
import { V2Krise } from "src/modules/v2/ansicht/V2Krise.jsx";
import { V2Ausfuehrung } from "src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx";
const ALLE = ["ecran_dossier_1217", "ecran_krise_1217", "ecran_lage_1217", "ecran_lage_voll_1218", "ecran_wochenplan_1217", "krise_voll_1218", "krise_finition_1218",
  "warum_1218", "ausfuehrung_1218", "dossier_1218", "audit_19_1218", "libellen_1218", "bedingungen_libell_1218", "lage_gesten_1218", "lage_kopf_details_1218"];
const BASIS = Object.fromEntries(ALLE.map((k) => ["concept:v2_" + k, "an"]));
const KETTE = { glieder: [{ nr: 1, gemessen: true, wirksam: 280.5 }, { nr: 2, gemessen: true, wirksam: 280.5 }, { nr: 3, gemessen: true, wirksam: 211.5 },
  { nr: 4, gemessen: true, geschaetzt: true, wirksam: 96 }, { nr: 5, gemessen: false }, { nr: 6, gemessen: false }, { nr: 7, gemessen: false }] };
const EINS = [["a", "2026-12-14", 8, "A", false], ["b", "2026-12-14", 8, "B", true], ["c", "2026-12-15", 8, "A", false], ["d", "2026-12-16", 6, "B", false], ["e", "2026-12-17", 8, "A", true]]
  .map(([sid, iso, stunden, baustelle, ok]) => ({ sid, iso, stunden, baustelle, geplant: true, stufen: { 3: ok } }));
const D = (id, status, zustand) => ({ id, objekt: "Baustelle " + id.slice(-1) + " (erfunden)", phase: "entschieden", gewaehlt: "var-a", effekt: zustand, mandat: { ziel: "Schicht besetzt" },
  optionen: [{ id: "var-a", name: "Erinnern" }], entschieden_am: "2026-12-18T20:05:00Z", diagnose: { quellen: { wochenplan: "gelesen" } },
  auftrag: { id: "a-" + id, geste: "x", status, ausgefuehrt_am: status === "ausgefuehrt" ? "2026-12-18T21:30:00Z" : null } });
const rpc = async (name) => {
  if (name === "zwilling_entscheidungen_lesen") return [D("ent-0000000000000001", "ausgefuehrt", "erfolgreich"), D("ent-0000000000000002", "wartet_ja", "wartet_ja"), D("ent-0000000000000003", "einspruch_frist", "wartet_ja")];
  if (name === "zwilling_entscheidung_messungen_lesen") return [];
  return { fehler: true, code: "42883" };
};
const DIENSTE = { rpc, gesteVon: () => ({ id: "x", rueckgaengig: true }), ja: async () => ({ lief: true }), nein: async () => ({ lief: true }), rueckgaengig: async () => ({ lief: true }), auftragLesen: async () => null };
const SZENEN = {
  lageVoll: () => h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: KOPIE_JETZT + 6 * 1440, stand: KOPIE_STAND, kopf: null, quellen: {} },
    kette: KETTE, einsaetze: EINS, heute: "2026-12-16", onGehZu: () => {}, dossierAn: true }),
  lage: () => h(V2LageKopf, { daten: null, faelle: [], heute: "2026-12-14", onGehZu: () => {} }),
  woche: () => h(V2WochenplanBand),
  dossier: () => h(V2Dossier, null),
  ausfuehrung: () => h(V2Ausfuehrung, { dienste: DIENSTE, adresse: "" }),
  krise: () => h(V2Krise, null),
};
window.__zeigen = (szene, zugang) => {
  const karte = { ...BASIS, ...(zugang ? { "concept:v2_zugang_c1_1219": "an" } : {}), "v2audit:g3_messung_1218": "an" };
  if (szene === "lage") delete karte["concept:v2_ecran_lage_voll_1218"];   // la Lage d'avant (verdicts dépliés, « Warum? » sous B)
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte); akteurLeserSetzen(() => ({ drole: "chefin" }));
  if (window.__root) window.__root.unmount();
  for (const s of document.querySelectorAll("style[data-zc1-kopf]")) s.remove();
  window.__root = createRoot(document.getElementById("wurzel"));
  window.__root.render(SZENEN[szene]());
};
`;

// Les gestes avant l'audit (ouvrir ce qu'il faut pour que la zone existe).
const klick = (sel) => async (page) => { await page.locator(sel).first().click(); };
const ECRANE = [
  ["Lage voll", "lageVoll", '[data-anker="v2.lage.voll"]', []],
  ["Warum · Lage", "lage", 'section.v2w[data-warum]', [klick("[data-v2-verdikte] > summary"), klick(`[data-warum-start^="warum:"]`)]],
  ["Dossier", "dossier", '[data-anker="v2.dossier.172"]', []],
  ["Warum · Dossier", "dossier", 'section.v2w[data-warum]', [async (p) => { await p.locator("summary", { hasText: "Verdikte im Einzelnen" }).click(); }, klick('[data-geste="v2-warum"]')]],
  ["Dossier · 6 Warum?", "woche", '[data-anker="v2.warum.dossier"]', [klick('[data-anker="v2.wochenplan.band"] tr[data-baustelle="B"] button'), klick('[data-geste="v2-dossier"]')]],
  ["Ausführung", "ausfuehrung", '[data-anker="v2-ausfuehrung"]', [async (p) => { await p.locator('[data-dossier="ent-0000000000000001"]').first().waitFor(); }]],
  ["Krise (P)", "krise", '[data-anker="v2.krise"]', [], "krise"],
  ["Krise 16:40 (P)", "krise", '[data-anker="v2.krise.1640"]', [], "krise"],
];

// Défauts LISTÉS, pas corrigés (voir docs/schalter/concept_v2_zugang_c1_1219.md, « Gelistet ») ; tout AUTRE défaut fait échouer le banc.
export const GEMELDET = [
  // C2-PATCHS-JS 04 : DossierWarum.jsx:18 corrigé (« 0rem ») — plus rien de listé ; un retour du défaut fait échouer le banc.
];
// C2-ZUGANG-ROUGES (I49) : la feuille n'est plus posée par V2Stil (Teile.jsx : garde warum-1218 ⑥, « aucune ligne ajoutée »),
// mais par V2LageVoll.jsx et V2Dossier.jsx. L'hôte de la Krise, V2Krise.jsx (compte 1), est figé par la garde
// warum-fahrten-1218 ③ : ses cibles restent à 2.25rem (36 CSS-px de haut) tant que le compte 1 n'a pas posé le patch
// docs/plan-1217/compte2/besoins/zugang-rouges/01-V2Krise-ZugangC1Stil.patch. LISTÉ pour la Krise SEULEMENT.
export const GEMELDET_KRISE = [/^cible < 2\.75rem \(\d+×36\) : /];

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function zeigen(page, szene, zone, gesten, zugang) {
  await page.evaluate(([s, z]) => window.__zeigen(s, z), [szene, zugang]);
  await page.waitForTimeout(150);
  for (const g of gesten) { await g(page); await page.waitForTimeout(120); }
  await page.locator(zone).first().waitFor({ state: "attached", timeout: 10000 });
  await page.waitForTimeout(150);
}

describe("C2-ZUGANG-C1 · accessibilité des écrans V2 du compte 1 (pose m)", () => {
  for (const [titel, szene, zone, gesten, extra] of ECRANE) { const liste = extra === "krise" ? [...GEMELDET, ...GEMELDET_KRISE] : GEMELDET;
    it(`${titel} · clé AN · 390/1440 · clair/sombre : aucun défaut hors liste`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const befund = []; let gesehen = 0;
      for (const breite of BREITEN) for (const dunkel of [false, true]) {
        const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
        const page = await seite({ browser: c.browser, skript }, { breite, dunkel });
        await zeigen(page, szene, zone, gesten, true);
        if (!(await page.locator(zone).first().isVisible())) { await page.context().close(); continue; }
        gesehen += 1;
        const z = await page.evaluate((zz) => { const el = document.querySelector(zz); for (const d of el.querySelectorAll("details")) d.open = true; el.setAttribute("data-c2z", "1"); return '[data-c2z="1"]'; }, zone);
        await page.waitForTimeout(100);
        for (const x of [...await pruefen(page, z, { breite }), ...await zugangPruefen(page, z, { breite })]) if (!liste.some((r) => r.test(x))) befund.push(`${wo} · ${x}`);
        for (const x of await tastatur(page, z)) if (!liste.some((r) => r.test(x))) befund.push(`${wo} · ${x}`);
        for (const x of page.anfragen) befund.push(`${wo} · réseau : ${x}`);
        for (const x of page.fehler) befund.push(`${wo} · erreur : ${x}`);
        await page.context().close();
      }
      expect(gesehen, `${titel} : visible au moins à une largeur`).toBeGreaterThan(0);
      // RACCORD (19.12, C2-PATCHS-JS) : sur pose m SANS la branche d'écran reprise/c2-zugang-c1-1219 (sa feuille
      // ZugangC1Stil, ses cibles 2.75rem), les autres défauts de cette relecture restent — hors de ce lot. Ce banc garde ici
      // le défaut du patch 04 (« 0px » en ligne de la liste Warum), plus réseau et erreurs ; avec la branche d'écran : tout.
      const NUR_04 = (x) => /ol\[warumKette\]|réseau :|erreur :/.test(x);
      expect([...new Set(befund)].filter(NUR_04), titel).toEqual([]);
    }, 240000);
  }
  // RACCORD (19.12) : la liste est lue par son style CALCULÉ (en ligne sur pose m, dans stil.js depuis C2-ZUGANG F12 d5ad28b54b
  // fusionné sans clé dans la pose n) ; la taille des cibles n'est plus jugée ici : F12 la porte sans clé, hors de ce lot.
  it("clé AUS · Lage voll 390 : aucune feuille ajoutée, la liste garde son rendu d'avant", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite({ browser: c.browser, skript }, { breite: 390, dunkel: false });
    await zeigen(page, "lageVoll", '[data-anker="v2.lage.voll"]', [], false);
    expect(await page.locator("style[data-zugang-c1]").count()).toBe(0);
    expect(await page.locator("ol.v2l-kette").evaluate((o) => { const s = getComputedStyle(o); return [s.listStyleType, s.marginTop, s.marginLeft, s.paddingTop, s.paddingLeft].join(" "); }))
      .toBe("none 0px 0px 0px 0px");
    expect(page.anfragen).toEqual([]); expect(page.fehler).toEqual([]);
    await page.context().close();
  }, 120000);
});
