// ============================================================
//  HF-TEXTE · AUTO-LN groupe 2 (14.12.2026) — concept:leitstand_kette_reste_1214 : ce que la StundenKette montrait et que le
//  Leitstand premium (zwilling:leitstand_voll_1213 + leitstand_premium_1213, AN en prod) ne montrait plus.
//   ① AUS (clé absente) : le Leitstand premium d'hier — aucune carte, aucun texte d'effet ; les 3 lignes touchées de
//      LeitstandPremium.jsx ne font que COMPLÉTER une ligne d'hier, derrière ketteResteAn().
//   ② AN · #15 : un feu par maillon mesuré (vert / orange / rouge), contre le Soll de la chaîne du Leitstand ;
//   ③ AN · #26 : le Soll du contrat par projet et par fonction en face du plan (VertragListe) ;
//   ④ AN · #30 : les étapes du LN (heures par étape, leur Quelle) ;
//   ⑤ AN · #54 : la source de chaque maillon, « nicht gemessen » sinon ; la période de la mesure dite en clair ;
//   ⑥ AN · #24 : la carte passe la chaîne du Leitstand à useEngpassMelden ;
//   ⑦ AN · #48 : le texte de l'effet de chaque option qui en porte un ;
//   ⑧ ni px (sauf 1px), ni #000, ni <select>, ni date à saisir dans les fichiers neufs.
//  DONNÉES INVENTÉES (hotfix-kette-1213.welt.js, hotfix-regler-1213.welt.js), aucun nom réel, aucune donnée de paie.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import * as KW from "../../__tests__/hotfix-kette-1213.welt.js";

vi.setConfig({ testTimeout: 120000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.doUnmock("../../q2rest/engpassFuehrt.js"); });

const MIN = "concept:leitstand_kette_reste_1214";
const BASIS = {
  "zwilling:leitstand_voll_1213": "an", "zwilling:leitstand_premium_1213": "an", "zwilling:q1_konzept_1213": "an",
  "zwilling:stundenkette_1213": "an", "fix:stundenkette_wahrheit_1213": "an", "zwilling:messung_alles_1213": "an", "n3:q2_reste_1213": "an",
};
const AN = { ...BASIS, [MIN]: "an" };
const HEUTE = KW.HEUTE;

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  const woche = await import("../../../../lib/woche.js");
  woche.setBestaetigungsTor(KW.bestaetigungsTor());
  woche.setDurchfuehrung({});
}
const sid = (w, k, d) => `${w}-${k}-${d}`;
const stufen = () => {
  const s = {};
  for (let d = 0; d <= 4; d++) s[sid(KW.W49, "A", d)] = "akzeptiert";
  for (let d = 0; d <= 2; d++) s[sid(KW.W49, "B", d)] = "versendet";
  s[sid(KW.W50, "A", 0)] = "unterschrieben";
  return { sids: s, dokumente: 4, stand: "2026-12-13T07:00:00.000Z" };
};
const PA = { id: "pa", titel: "Projekt Nordkopf (erfunden)", baustellen: [KW.BAUSTELLEN.A], zeitraum: { von: "2026-11-30", bis: "2026-12-11" }, sollStunden: { 150: 400, 200: 20 } };
const sk = () => ({ weeks: KW.wochen(), lnState: KW.lnState(), soll: null, stand: KW.JETZT, ...KW.erfasst(), zukunft: KW.zukunft(), projekte: [PA], lnStufen: stufen() });

async function ansicht(karte) {
  await lade(karte);
  const RW = await import("../../__tests__/hotfix-regler-1213.welt.js");
  const { LeitstandPremiumAnsicht } = await import("../../leitstandPremium/LeitstandPremium.jsx");
  return r(h(LeitstandPremiumAnsicht, { daten: RW.leitstand(HEUTE), faelle: [], heute: HEUTE, jetzt: new Date(KW.JETZT), darf: true, porten: { autonomieMelden: () => {} } }));
}
async function karte(extra = {}) {
  await lade(AN);
  const RW = await import("../../__tests__/hotfix-regler-1213.welt.js");
  const { leitstandRechnen } = await import("../../leitstandPremium/modell.js");
  const daten = RW.leitstand(HEUTE);
  const rr = leitstandRechnen(daten, [], HEUTE, "woche");
  const { default: K } = await import("../KetteResteKarte.jsx");
  return { html: r(h(K, { daten, faelle: KW.faelle(), heute: HEUTE, jetzt: new Date(KW.JETZT), kette: rr.kette, soll: rr.soll, sk: sk(), ...extra })), rr };
}
const ohneStil = (html) => html.replace(/<style>[\s\S]*?<\/style>/g, "");

describe("① AUS", () => {
  it("clé absente : aucune carte, aucun texte d'effet", async () => {
    const html = await ansicht(BASIS);
    expect(html).toContain("zwilling.leitstand.kette");
    expect(html).not.toContain("zwilling.leitstand.kette-reste");
    expect(html).not.toContain("zwilling.leitstand.wirkung");
    expect(html).not.toContain("Ampel, Vertrag, LN-Schritte und Quellen");
    expect(await ansicht({ ...BASIS, [MIN]: "aus" })).toBe(html);
  });
  it("LeitstandPremium.jsx : 3 lignes d'hier complétées, la partie neuve derrière ketteResteAn()", () => {
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx"), "utf8");
    const L = src.split("\n");
    expect(src.endsWith("\n") ? L.length - 1 : L.length).toBe(236);   // aucune ligne ajoutée
    expect(L[192]).toMatch(/^ {18}<\/div>\{ketteResteAn\(\) \? <WirkungZeilen /);
    expect(L[230]).toMatch(/^ {6}<\/div>\{ketteResteAn\(\) \? <KetteResteKarte /);
    expect(L[234].startsWith('import { RegelSchleife } from "../q1Konzept/RegelSchleife.jsx"; import { ketteResteAn }')).toBe(true);
    expect(L[234].indexOf("//")).toBeGreaterThan(L[234].lastIndexOf('KetteResteKarte.jsx";'));   // les imports jamais derrière le « // » de fin de ligne
  });
});

describe("AN · la carte sous la chaîne", () => {
  it("le Leitstand monte la carte, une seule fois, après la chaîne", async () => {
    const html = await ansicht(AN);
    expect(html.split('data-anker="zwilling.leitstand.kette-reste"')).toHaveLength(2);
    expect(html.indexOf("zwilling.leitstand.kette-reste")).toBeGreaterThan(html.indexOf('data-anker="zwilling.leitstand.kette"'));
  });
  it("② #15 : un feu par maillon mesuré, contre le Soll du Leitstand", async () => {
    const { html, rr } = await karte();
    const { feuer } = await import("../KetteResteKarte.jsx");
    const f = feuer(rr.kette, rr.soll);
    const feux = [...html.matchAll(/class="zkr4-feu" data-feu="(gruen|orange|rot)" data-glied="([a-z_]+)"/g)].map((m) => [m[2], m[1]]);
    expect(feux.length).toBe(f.gemessen.length);
    expect(feux.length).toBeGreaterThan(0);
    expect(feux).toEqual(f.gemessen.map(({ g, a }) => [g.key, a.feu]));
  });
  it("③ #26 : le Soll du contrat par projet et par fonction, en face du plan", async () => {
    const { html } = await karte();
    expect(html).toContain('data-anker="zwilling.stundenkette.vertrag"');
    expect(html).toContain("Soll je Projekt und Funktion");
    expect(html).toContain('data-projekt="Projekt Nordkopf (erfunden)"');
    expect(html).toMatch(/Soll 400 Std\. · geplant/);
  });
  it("④ #30 : les étapes du LN, en heures, avec leur Quelle", async () => {
    const { html } = await karte();
    const st = [...html.matchAll(/<li data-stufe="([a-z_]+)"><span>([^<]+)<\/span><b>([^<]+)<\/b>/g)].map((m) => m[1]);
    expect(st).toEqual(expect.arrayContaining(["akzeptiert", "versendet"]));
    expect(html).toContain("LN-Dokumente (Freigabe, Versand, Rücklauf, Prüfung)");
  });
  it("⑤ #54 : la source de chaque maillon (7), la période de la mesure dite", async () => {
    const { html } = await karte();
    const q = ohneStil(html).split('data-anker="zwilling.leitstand.quellen"')[1];
    expect([...q.matchAll(/<li data-glied="/g)]).toHaveLength(7);
    expect(html).toContain("Gemessen wie die Kette der Stunde");
    expect(html).toMatch(/KW 49|KW 50/);
  });
  it("⑤ bis : sans lecture de la StundenKette, un squelette ; plan non lu, une phrase — jamais de chiffre inventé", async () => {
    const leer = await karte({ sk: null });
    expect(leer.html).not.toContain("zwilling.leitstand.vertrag");
    expect(leer.html).toContain("zwilling.leitstand.ampel");
    const ohne = await karte({ sk: { stand: KW.JETZT } });
    expect(ohne.html).toContain("Der Wochenplan ist nicht gelesen");
  });
  it("⑥ #24 : la carte passe la chaîne du Leitstand à useEngpassMelden", async () => {
    const gesehen = [];
    vi.doMock("../../q2rest/engpassFuehrt.js", async (orig) => ({ ...(await orig()), useEngpassMelden: (k) => { gesehen.push(k); } }));
    const { rr } = await karte();
    expect(gesehen).toContain(rr.kette);
  });
  it("⑦ #48 : le texte de l'effet de chaque option qui en porte un", async () => {
    await lade(AN);
    const { WirkungZeilen } = await import("../KetteResteKarte.jsx");
    const html = r(h(WirkungZeilen, { optionen: [{ text: "Ersatz einplanen", wirkung: { direkt: [2], quer: [{ art: "belastet", glied: 4 }] } }, { text: "ohne Wirkung" }] }));
    expect(ohneStil(html)).toContain("<b>Ersatz einplanen</b> — Wirkt auf Geplant · belastet");
    expect(html).not.toContain("ohne Wirkung");
    expect(r(h(WirkungZeilen, { optionen: [{ text: "x" }] }))).toBe("");
  });
});

describe("⑧ les règles", () => {
  it("ni px (sauf 1px), ni #000, ni <select>, ni input date/time dans les fichiers neufs", () => {
    for (const f of ["KetteResteKarte.jsx", "schalter.js"]) {
      const s = fs.readFileSync(path.resolve(process.cwd(), "src/modules/zwillingRegler/ketteReste1214", f), "utf8");
      expect(s.replace(/\b1px\b/g, ""), f).not.toMatch(/\d+px/);
      expect(s, f).not.toMatch(/#000\b/);
      expect(s, f).not.toMatch(/<select|type="(date|time)"/);
    }
  });
});
