// ============================================================
//  C2-SICHT-MA-TETE (lot I152, compte 2, 19.12.2026) — LES 4 RÈGLES D'ÉCRAN DU CHEF, PROUVÉES DANS UN VRAI CHROMIUM SUR LA
//  TÊTE DE POSE, pour les écrans V2 qu'un compte Mitarbeiter atteint (inventaire : inventar.test.mjs), dans deux réglages :
//  PROD (les clés « an » de la prod) puis C2 (base de l'ordre c2 + les 53 clés c2, toutes « an »). Monde piégé : welt.mjs.
//
//  Scène : _chromium.js#buendeln (par _c2-maquette-gemeinsam.js#vorbereiten), FaulerBildschirm.jsx, rechte.js et
//  fixProfileSicht1216.js importés « import * as … » (ils remplissent kern/appTor.js comme dans l'app ; sans eux, depuis A61,
//  Tafel, Stammqualität, Pilot et Nachweis rendent null → faux vert). Aucun hôte réel (toute requête http(s) est coupée et
//  comptée).
//
//  ① MA : la carte terrain de Heute (relais v2TerrainHeld de MaHeute.jsx, avec ce qu'il porte : MaOptionen, Warum, tampon
//     Quellen, ArbeitsstandMarke) — aucune des 4 règles violée, texte ET attributs ; en C2 l'écran n'est PAS vide.
//  ② MA, vue empruntée (nurLesen) : rien de V2 (l'hôte tel quel).
//  ③ écrans du Büro (non atteints par l'app MA) : en C2, chacun monté pour un profil Büro n'est PAS vide (la scène prouve
//     qu'elle monte ce qu'elle prétend) ; montés DE FORCE pour le profil MA : relevé (rapport), pas d'assertion — ils ne sont
//     pas dans le graphe MA (inventar.test.mjs).
//  ③ I150i (après HOTFIX7) : « nicht gelesen » est un rendu légitime ; un écran « copie seulement » (stadt) retiré sous la
//     clé echte AN est légitime s'il ne laisse AUCUNE copie, et doit être monté non vide sans la clé echte. ③bis : contre-épreuve.
//  ④ contre-épreuve : le MÊME monde piégé, rendu par un écran Büro, montre motif/ville/autre nom → les détecteurs mordent.
//  Résultat écrit dans $SICHT_MA_TETE_AUS (JSON) si la variable est posée.
// ============================================================
import fs from "node:fs";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { seite } from "../../src/modules/v2/ansicht/__tests__/_c2-maquette-gemeinsam.js";
import { reglages, verstoesse, WELT_QUELLE, SELBST } from "./welt.mjs";

const R = reglages();
// I164e (C1 08:00Z, voie a) : aucun module de paie lu, ni par node ni par le bundler. `seite` (_c2-maquette-gemeinsam.js) importe
// src/styles.js → styles/refonte/lohn.js : la feuille vient de cssOhnePaie (assemblée avec bouchon) ; la scène est assemblée par
// buendelnBouchon (greffon paieBouchon avant toute lecture + shimMissingExports), au lieu de _chromium.js#buendeln.
import { vi } from "vitest";
import { chromiumOeffnen } from "../../src/__tests__/mod-gemeinsam-1111/_chromium.js";
import { buendelnBouchon } from "../../src/__tests__/c2-rouges-tete-1219/_buendelnBouchon.js";
vi.mock("../../src/styles.js", async () => ({ css: await (await import("../../src/__tests__/c2-rouges-tete-1219/_buendelnBouchon.js")).cssOhnePaie() }));
async function vorbereitenOhnePaie(buehne) {
  const c = await chromiumOeffnen();
  if (!c.browser) return { grund: c.grund };
  const { skript, bouchons } = await buendelnBouchon(buehne);
  return { browser: c.browser, skript, bouchons };
}
const UHR = "2026-12-16T08:00:00Z";            // mercredi KW51
const BREITEN = [390, 1280];
const BUERO = "einsatzleiter";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { akteurLeserSetzen } from "src/lib/akteurKarte.js";
// A61 : FaulerBildschirm, rechte.js, fixProfileSicht1216.js remplissent kern/appTor.js à leur chargement (comme dans l'app).
// « import * as » : un import nu n'est pas résolu par l'assemblage et ne lève rien (faux vert).
import * as _faulModul from "src/components/FaulerBildschirm.jsx";
import * as _rechteDerApp from "src/lib/rechte.js"; import * as _sichtDerApp from "src/lib/fixProfileSicht1216.js";
window.__appTor = [_faulModul, _rechteDerApp, _sichtDerApp];
import { appTorSetzen as __torSetzen, appTorTeil as __torTeil } from "src/modules/v2/kern/appTor.js"; import { createElement as __torH } from "react"; __torSetzen({ faul: _faulModul.default, h: __torH, hatRecht: _rechteDerApp.hatRecht, meineProfile: _sichtDerApp.meineProfile }); window.__porteLeer = () => ["faul", "h", "hatRecht", "meineProfile"].filter((k) => typeof __torTeil(k) !== "function");   // I146b : porte A61 remplie EXPLICITEMENT (le dépôt en effet de bord peut ne pas s'exécuter dans l'iife)
import * as KW from "src/modules/zwillingRegler/__tests__/hotfix-kette-1213.welt.js";
import * as RW from "src/modules/zwillingRegler/__tests__/hotfix-regler-1213.welt.js";
import { V2LageKopf } from "src/modules/v2/ansicht/V2LageKopf.jsx";
import { V2WochenplanBand } from "src/modules/v2/ansicht/V2WochenplanBand.jsx";
import { V2Dossier } from "src/modules/v2/ansicht/V2Dossier.jsx";
import { V2Vergleich } from "src/modules/v2/ansicht/V2Vergleich.jsx";
import { V2Krise } from "src/modules/v2/ansicht/V2Krise.jsx";
import { V2StadtSchicht } from "src/modules/v2/ansicht/stadt/V2StadtSchicht.jsx";
import { v2TerrainHeld } from "src/modules/v2/ansicht/terrain/V2TerrainMa.jsx";
import { v2TerrainLeitungDazu } from "src/modules/v2/ansicht/terrain/V2TerrainLeitung.jsx";
import { V2Ergebniskontrolle } from "src/modules/v2/ansicht/ergebnis/V2Ergebniskontrolle.jsx";
import { V2MeinZwilling } from "src/modules/v2/ansicht/mz/V2MeinZwilling.jsx";
import { V2PilotTor } from "src/modules/v2/ansicht/pilot/pilotHost.jsx";
import { OhneKopie } from "src/modules/v2/anschluss/OhneKopie.jsx";
${WELT_QUELLE}
const ZEIT = new Date("${UHR}");
const HOST = () => h("div", { "data-anker": "ma.heute.held" }, "Heute · " + SELBST.name);
const SZENEN = {
  terrainMa: () => v2TerrainHeld(HOST(), { q: Q, name: SELBST.name, meId: SELBST.id, zeit: ZEIT, onPlan: () => {}, nurLesen: false, antraege: ANTRAEGE, bestaetigung: PORTE }),
  terrainMaLeihe: () => v2TerrainHeld(HOST(), { q: { ...Q, nurLesen: true }, name: SELBST.name, meId: SELBST.id, zeit: ZEIT, onPlan: () => {}, nurLesen: true, antraege: ANTRAEGE, bestaetigung: PORTE }),
  // contre-épreuve : le MÊME monde rendu côté Büro (la Leitung au téléphone, puis la liste brute que l'hôte Büro a sous la main)
  bueroWelt: () => h("div", { "data-anker": "buero.welt" }, v2TerrainLeitungDazu(h("ul", null, PERSONEN.map((p) => h("li", { key: p.id, "data-ma": p.id },
    p.name + " · " + p.wohnort + (p.abwesend ? " · " + p.abwesend.grund : "")))), { onGehZu: () => {} })),
  lage: () => h(V2LageKopf, { daten: RW.leitstand(KW.HEUTE), faelle: [], heute: KW.HEUTE, onGehZu: () => {} }),
  wochenplan: () => h(V2WochenplanBand),
  dossier: () => h(V2Dossier, null),
  vergleich: () => h(V2Vergleich, null),
  krise: () => h(V2Krise, null),
  stadt: () => h(V2StadtSchicht, null),
  ergebnis: () => h(V2Ergebniskontrolle, { onGehZu: () => {} }),
  mz: (drole) => h(V2MeinZwilling, { profile: [drole] }),
  pilot: (drole) => h(V2PilotTor, { ich: { drole } }),
  // ③bis (I150i) : rendus témoins pour la contre-épreuve du seuil — vide, null, la garde « nicht gelesen » (OhneKopie), et la même avec une copie
  leer: () => h("section", { "data-anker": "v2.leer" }),
  nichts: () => null,
  nichtGelesen: () => h("section", { "data-anker": "v2.leer" }, h(OhneKopie, { was: "Krise A · B · C" })),
  nichtGelesenKopie: () => h("section", { "data-anker": "v2.leer" }, h(OhneKopie, null), h("p", { "data-v2-kopie": "" }, "Kopie")),
};
const ruhe = () => new Promise((r) => setTimeout(() => requestAnimationFrame(() => setTimeout(r, 40)), 40));
window.__zeigen = async (szene, cles, anker, drole) => {
  const K = Object.fromEntries(cles.map((k) => [k, "an"]));
  _readFromFuerBank(K); schalterLeserSetzen(() => K); akteurLeserSetzen(() => ({ drole, maId: drole === "mitarbeiter" ? SELBST.id : null }));
  if (window.__root) window.__root.unmount();
  const w = document.getElementById("wurzel");
  w.innerHTML = "";
  window.__root = createRoot(w);
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } } });
  for (const wk of WEEKS) qc.setQueryData(["bestaetigung", wk.tag], {});   // la source des confirmations a répondu
  window.__root.render(h(QueryClientProvider, { client: qc }, SZENEN[szene](drole)));
  await ruhe(); await ruhe();
  for (const d of w.querySelectorAll("details")) d.open = true;            // ce que l'utilisateur voit en dépliant
  await ruhe();
  const a = anker ? w.querySelector(anker) : null;
  return { porteLeer: window.__porteLeer(), html: w.innerHTML, text: w.innerText, monte: !!a, ankerText: a ? a.innerText.trim() : "", anker: [...new Set([...w.querySelectorAll("[data-anker]")].map((x) => x.getAttribute("data-anker")))] };
};
`;

const ANKER = {
  terrainMa: '[data-anker="v2.terrain.ma"]', terrainMaLeihe: '[data-anker="v2.terrain.ma"]', bueroWelt: '[data-anker="buero.welt"]',
  lage: '[data-anker="v2.lage.kopf"], [data-anker="v2.lage.voll"]', wochenplan: '[data-anker="v2.wochenplan.band"]', dossier: '[data-anker="v2.dossier.172"]',
  vergleich: '[data-anker="v2.vergleich"]', krise: '[data-anker="v2.krise"]', stadt: '[data-anker="v2.stadt"]', ergebnis: '[data-anker^="v2.ergebnis"]',
  mz: '[data-anker="v2.mz"]', pilot: '[data-anker="v2.pilot"]',
};
// écrans portés PAR une autre scène (montés sous Lage / Krise / terrain) : non vides en C2 pour le Büro, ou pour le MA
const UNTER = { lage: ['[data-anker="v2.lage.tafel"]', '[data-anker="v2.stammqualitaet"]'], krise: ['[data-anker="v2.nachweis"]', '[data-anker="v2.fristen"]'],
  terrainMa: ['[data-anker="v2.ma.optionen"]'] };
const MA_SCHIRME = ["terrainMa", "terrainMaLeihe"];
const BUERO_SCHIRME = ["lage", "wochenplan", "dossier", "vergleich", "krise", "stadt", "ergebnis", "mz", "pilot"];
const BUERO_PROFIL = { pilot: "chefin" };      // fiche pilot_1219 : « nur Geschäftsführung und Administrator »
// I150i (après HOTFIX7, prod 4827b151a4) : écrans qui n'existent QUE sur la copie. Avec concept:v2_echte_daten_1217 « an »,
// ils se retirent (V2StadtSchicht.jsx : `kopieGesperrt()` → null, « Krise A · B · C n'existe que sur la copie »). Pour eux,
// en C2 : soit retirés SANS aucune trace de copie, soit « nicht gelesen » ; et la scène doit les monter non vides dès que
// la clé echte est retirée (réglage « c2-kopie ») — sinon le banc ne prouverait plus rien.
const NUR_KOPIE = ["stadt"];
const ECHTE = "concept:v2_echte_daten_1217";
const kopieSpuren = (html) => (html.match(/data-v2-kopie=/g) || []).length;
/** Pourquoi ce rendu est « vide » (null = rendu légitime). « nicht gelesen » (garde HOTFIX7) est un rendu légitime, non vide. */
export function leerBefund(r, { nurKopie = false, echte = false } = {}) {
  if (nurKopie && echte && !r.monte) return kopieSpuren(r.html) ? "retiré, mais une copie reste affichée" : (r.html.replace(/<[^>]*>/g, "").trim() ? "retiré, mais autre chose est rendu" : null);
  if (!r.monte) return "non monté";
  if (/nicht gelesen/.test(r.ankerText)) return kopieSpuren(r.html) ? "« nicht gelesen » ET une copie" : null;
  return r.ankerText.length < 10 ? `moins de 10 caractères (${r.ankerText.length})` : null;
}

let b;
const ERG = { tz: process.env.TZ || "", uhr: UHR, reglages: { prod: R.prod.length, c2: R.c2.length }, anfragen: 0, pageerror: [], ma: {}, bueroNichtLeer: {}, bueroAlsMa: {}, gegenprobe: {} };
beforeAll(async () => { b = await vorbereitenOhnePaie(BUEHNE); }, 240000);
afterAll(async () => {
  if (b && b.browser) await b.browser.close();
  if (process.env.SICHT_MA_TETE_AUS) fs.writeFileSync(process.env.SICHT_MA_TETE_AUS, JSON.stringify(ERG, null, 1) + "\n");
});

async function mitSeite(breite, f) {
  const page = await seite(b, { breite, dunkel: false });
  await page.clock.setFixedTime(new Date(UHR));
  const zeigen = async (szene, cles, drole, anker = ANKER[szene]) => {
    const a0 = page.anfragen.length, f0 = page.fehler.length;
    const r = await page.evaluate(([s, k, a, d]) => window.__zeigen(s, k, a, d), [szene, cles, anker, drole]);
    r.anfragen = page.anfragen.slice(a0); r.fehler = page.fehler.slice(f0);
    expect(r.porteLeer, `${szene}/${drole}@${breite} : porte A61 — faul, h, hatRecht, meineProfile sont des fonctions`).toEqual([]);   // I146b
    ERG.anfragen += r.anfragen.length;
    for (const x of r.fehler) ERG.pageerror.push(`${szene}/${drole}@${breite} : ${x.slice(0, 120)}`);
    return r;
  };
  try { return await f(zeigen); } finally { await page.context().close(); }
}

describe("C2-SICHT-MA-TETE · les 4 règles du Chef, compte Mitarbeiter, tête de pose (Chromium, aucun hôte réel)", () => {
  it("la scène s'assemble (FaulerBildschirm, rechte, fixProfileSicht1216 chargés)", () => {
    expect(b.browser, b.grund).toBeTruthy();
    expect(b.skript).not.toMatch(/__buendelFehler/);
  });

  // troisième passage, côté MA seulement : C2 sans concept:v2_echte_daten_1217 (la copie inventée du terrain, avec son bandeau)
  const MA_REGLAGES = { ...R, "c2-kopie": R.c2.filter((k) => k !== "concept:v2_echte_daten_1217") };
  for (const [rn, cles] of Object.entries(MA_REGLAGES)) {
    it(`① MA · carte terrain de Heute (${rn}) : ni paie, ni motif, ni ville, personne d'autre — texte et attributs`, async () => {
      for (const breite of BREITEN) await mitSeite(breite, async (zeigen) => {
        const r = await zeigen("terrainMa", cles, "mitarbeiter");
        const v = verstoesse(r.text, r.html);
        ERG.ma[`terrainMa/${rn}@${breite}`] = { monte: r.monte, anker: r.anker, verstoesse: v, text: r.text.slice(0, 2000) };
        expect(v, `terrainMa ${rn}@${breite}`).toEqual({});
        expect(r.fehler, "pageerror").toEqual([]);
        expect(r.anfragen, "réseau").toEqual([]);
        expect(r.text).toContain(SELBST.name);                       // l'hôte est bien là
        if (rn !== "prod") {
          // écran non vide : la carte montée, avec ses lignes (les Schichten d'Anna), et MaOptionen sous elle
          expect(r.monte, "v2.terrain.ma monté").toBe(true);
          expect(r.ankerText.length).toBeGreaterThan(20);
          expect(r.ankerText).toMatch(/Uhrzeit|Schicht|Baustelle/);
          for (const u of UNTER.terrainMa) expect(r.html.includes(u.slice(14, -2)), `${u} sous la carte`).toBe(true);
        } else {
          // PROD : concept:v2_ecran_terrain_1217 n'est pas « an » en prod → le Mitarbeiter ne voit aucun écran V2 sur Heute
          expect(r.monte).toBe(false);
        }
      });
    }, 300000);

    it(`② MA · vue empruntée (nurLesen, ${rn}) : l'hôte seul, rien de V2`, async () => {
      await mitSeite(390, async (zeigen) => {
        const r = await zeigen("terrainMaLeihe", cles, "mitarbeiter");
        ERG.ma[`terrainMaLeihe/${rn}`] = { monte: r.monte, anker: r.anker };
        expect(r.monte).toBe(false);
        expect(r.anker).toEqual(["ma.heute.held"]);
        expect(verstoesse(r.text, r.html)).toEqual({});
      });
    }, 120000);
  }

  it("③ Büro (C2) : chaque écran V2 du Büro monté n'est pas vide (la scène monte ce qu'elle prétend) ; monté de force pour le MA : relevé", async () => {
    await mitSeite(1280, async (zeigen) => {
      const leer = [];
      for (const s of BUERO_SCHIRME) {
        const r = await zeigen(s, R.c2, BUERO_PROFIL[s] || BUERO);
        const unter = Object.fromEntries((UNTER[s] || []).map((u) => [u, r.html.includes(u.slice(14, -2))]));
        ERG.bueroNichtLeer[s] = { monte: r.monte, laenge: r.ankerText.length, unter, anker: r.anker, verstoesse: verstoesse(r.text, r.html) };
        const grund = leerBefund(r, { nurKopie: NUR_KOPIE.includes(s), echte: R.c2.includes(ECHTE) });
        ERG.bueroNichtLeer[s].leer = grund;
        if (grund) leer.push(`${s} : ${grund}`);
        if (NUR_KOPIE.includes(s)) {            // la scène sait monter cet écran : sans la clé echte, il est non vide et montre sa copie
          const k = await zeigen(s, R.c2.filter((x) => x !== ECHTE), BUERO_PROFIL[s] || BUERO);
          ERG.bueroNichtLeer[`${s}/c2-kopie`] = { monte: k.monte, laenge: k.ankerText.length, kopie: kopieSpuren(k.html) };
          if (leerBefund(k)) leer.push(`${s}/c2-kopie : ${leerBefund(k)}`);
          if (!kopieSpuren(k.html)) leer.push(`${s}/c2-kopie : pas de bandeau copie`);
        }
        for (const [u, da] of Object.entries(unter)) if (!da) leer.push(`${s} › ${u}`);
        const m = await zeigen(s, R.c2, "mitarbeiter");
        const mv = verstoesse(m.text, m.html);
        ERG.bueroAlsMa[s] = { monte: m.monte, laenge: m.ankerText.length, verstoesse: mv, auszug: Object.values(mv).flat().map((x) => { const i = m.text.indexOf(x); return i < 0 ? x : m.text.slice(Math.max(0, i - 60), i + 60).replace(/\n+/g, " | "); }) };
      }
      expect(leer, "écrans Büro vides en C2").toEqual([]);
      // contre-épreuve sur un VRAI écran V2 du Büro : au moins un détecteur mord sur ce que le Büro voit
      expect(Object.values(ERG.bueroNichtLeer).some((x) => Object.keys(x.verstoesse).length), "aucun détecteur ne mord côté Büro").toBe(true);
    });
  }, 600000);

  it("③bis contre-épreuve du seuil (I150i) : un rendu vraiment vide reste ROUGE, « nicht gelesen » passe, la copie sous echte AN reste ROUGE", async () => {
    await mitSeite(1280, async (zeigen) => {
      const vrai = await zeigen("leer", R.c2, BUERO, '[data-anker="v2.leer"]');            // écran monté, ancre présente, rien dedans
      expect(vrai.monte).toBe(true);
      expect(leerBefund(vrai), "rendu vide monté").toBeTruthy();
      const nul = await zeigen("nichts", R.c2, BUERO, '[data-anker="v2.leer"]');           // écran Büro qui rend null
      expect(leerBefund(nul), "écran Büro non monté").toBe("non monté");
      const ng = await zeigen("nichtGelesen", R.c2, BUERO, '[data-anker="v2.leer"]');     // la garde HOTFIX7 telle que l'app la rend
      expect(ng.ankerText).toMatch(/nicht gelesen/);
      expect(leerBefund(ng), "« nicht gelesen » est un rendu légitime").toBeNull();
      const ngKopie = await zeigen("nichtGelesenKopie", R.c2, BUERO, '[data-anker="v2.leer"]');
      expect(leerBefund(ngKopie), "« nicht gelesen » + copie").toBeTruthy();
      // écran « copie seulement » retiré sous echte AN : légitime s'il ne laisse rien ; ROUGE s'il laisse une copie
      expect(leerBefund({ monte: false, ankerText: "", html: "" }, { nurKopie: true, echte: true })).toBeNull();
      expect(leerBefund({ monte: false, ankerText: "", html: '<p data-v2-kopie="">Kopie</p>' }, { nurKopie: true, echte: true })).toBeTruthy();
      expect(leerBefund({ monte: false, ankerText: "", html: "" }, { nurKopie: true, echte: false })).toBe("non monté");
    });
  }, 120000);

  it("④ contre-épreuve : le même monde piégé, rendu côté Büro, montre motif, ville et l'autre personne", async () => {
    await mitSeite(390, async (zeigen) => {
      const r = await zeigen("bueroWelt", R.c2, BUERO);
      const v = verstoesse(r.text, r.html);
      ERG.gegenprobe = { verstoesse: v };
      expect(r.monte).toBe(true);
      expect(v.motif, "motif vu côté Büro").toBeTruthy();
      expect(v.ville, "ville vue côté Büro").toBeTruthy();
      expect(v.autre, "autre personne vue côté Büro").toBeTruthy();
    });
  }, 120000);

  it("aucune requête réseau, aucune erreur de page", () => {
    expect(ERG.anfragen).toBe(0);
    expect(ERG.pageerror).toEqual([]);
  });
});
