// ============================================================
//  Z1 · C-reste (13.12.2026) — BANC « LE RESTE DU CONCEPT DANS LA KETTE PREMIUM » (clé zwilling:concept_reste_1213 ;
//  vue premium : zwilling:kette_premium_1213 + fix:stundenkette_wahrheit_1213). Monde inventé de HF1 (hotfix-kette-1213.welt.js).
//   ① clé éteinte (absente, « aus », « AN ») : la vue premium est À L'OCTET la référence rendue sur la fusion f3f33bb1ab,
//      avant le branchement (fixtures/conceptReste-premium-vorher.json, identique UTC et Berlin).
//   ② les deux clés allumées : rien en double — la colonne « Tempo des Regelkreises » (tendance + temps mort) une fois ;
//      ni la bande d'hier (KetteReste), ni ses feux, ni « Schwächstes Glied », ni un second « in Ordnung » ou « veraltet ».
//   ③ drill-down : pour chaque maillon mesuré qui perd, les heures perdues du drill = la perte affichée par la vue (même
//      règle : « noch nicht erfasst » n'est jamais perdu) ; profil et action ; une Baustelle choisie filtre.
//   ④ tendance sur la mesure de la vue (semaine contre semaine), prognose « geschätzt » ; temps mort sans médiane : la plus
//      ancienne attente, jamais « nicht gemessen » à côté de « über Grenze ».
//   ⑤ fix:stundenkette_wahrheit_1213 éteinte : le drill suit la mesure d'hier (verlorenAm).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import * as W from "./hotfix-kette-1213.welt.js";

vi.setConfig({ testTimeout: 120000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const VORHER = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures/conceptReste-premium-vorher.json"), "utf8"));
const PREM = { "zwilling:stundenkette_1213": "an", "fix:stundenkette_wahrheit_1213": "an", "zwilling:kette_premium_1213": "an" };
const AN = { ...PREM, "zwilling:concept_reste_1213": "an" };
const text = (html) => html.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const zahl = (html, s) => text(html).split(s).length - 1;

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  const woche = await import("../../../lib/woche.js");
  woche.setBestaetigungsTor(W.bestaetigungsTor()); woche.setDurchfuehrung({});
  return {
    ...(await import("../components/StundenKette.jsx")), ...(await import("../kettePremium/wahrheit.js")),
    P: await import("../conceptReste/premium.js"), R: await import("../conceptReste/PremiumReste.jsx"),
  };
}
const daten = () => ({ weeks: W.wochen(), lnState: W.lnState(), soll: { soll: [] }, stand: W.JETZT, ...W.erfasst(), zukunft: W.zukunft() });
const ansicht = (M, d = daten()) => r(h(M.StundenKetteAnsicht, { daten: d, faelle: W.faelle(), heute: W.HEUTE, jetzt: new Date(W.JETZT), darf: true }));

describe("① clé éteinte : la vue premium d'avant, à l'octet", () => {
  for (const [name, wert] of [["absente", undefined], ["aus", "aus"], ["AN mal écrit", "AN"]]) {
    it(`clé ${name}`, async () => {
      const M = await lade(wert === undefined ? PREM : { ...PREM, "zwilling:concept_reste_1213": wert });
      const html = ansicht(M);
      expect(html).toBe(VORHER.premium);
      expect(html).not.toContain("zcp");
    });
  }
});

describe("② les deux clés : ajouté une fois, rien en double", () => {
  it("colonne Tempo une fois, sans la bande d'hier ni ses feux", async () => {
    const M = await lade(AN);
    const html = ansicht(M);
    expect(html.match(/data-anker="zwilling\.kette\.reste"/g)).toHaveLength(1);
    expect(zahl(html, "Tempo des Regelkreises")).toBe(1);
    expect(zahl(html, "Tendenz der Lücke")).toBe(1);
    expect(html).not.toContain("zkr");                       // KetteReste (vue d'hier) jamais montée dans la vue premium
    expect(html).not.toContain("Schwächstes Glied");
    expect(zahl(html, "Bedingungen in Ordnung")).toBe(1);   // celle de la vue premium, seule
    expect(zahl(html, "Messung veraltet")).toBe(0);
    expect(html.match(/class="zkp-glied"/g)).toHaveLength(7);
    // ce que la vue premium montrait reste là : chiffres, Engpass, conditions
    for (const s of ["1.052 Std.", "103,2 Std.", "Engpass", "64 Std. blockiert"]) expect(text(html)).toContain(s);
  });
});

describe("③ drill-down : profil et action, mêmes heures que la vue", () => {
  it("perte du drill = perte affichée, pour chaque maillon mesuré qui perd", async () => {
    const M = await lade(AN);
    const d = daten();
    const rech = M.ketteBerechnen(d, W.faelle(), W.HEUTE);
    const sch = M.P.premiumSchichten(d, { wahr: true });
    let geprueft = 0;
    for (const g of rech.kette.glieder.filter((x) => x.gemessen && x.nr >= 2 && x.nr <= 5)) {
      const dr = M.P.premiumDrill(g.nr, { schichten: sch, faelle: W.faelle(), heute: W.HEUTE, von: rech.zeitraum.von });
      expect(dr.verlustPlan).toBe(g.verlust);
      for (const t of g.teile.filter((x) => x.verlust > 0)) expect(dr.baustellen.find((b) => b.projekt === t.projekt).stunden).toBe(t.verlust);
      if (g.verlust > 0) { expect(dr.profile[0].profil).toBe(g.profil); expect(dr.profile[0].aktionen[0].view).toBeTruthy(); geprueft += 1; }
    }
    expect(geprueft).toBe(3);   // Geplant 20 h, Bestätigt 67,2 h, Durchgeführt 16 h
  });
  it("le détail rendu : chiffre, profil, action principale, Schichten avec leur fil", async () => {
    const M = await lade(AN);
    const d = daten();
    const rech = M.ketteBerechnen(d, W.faelle(), W.HEUTE);
    const g = rech.kette.glieder[2];
    const html = r(h(M.R.PremiumDrill, { g, daten: d, faelle: W.faelle(), heute: W.HEUTE, von: rech.zeitraum.von, wahr: true, jetzt: W.JETZT, onGehZu: () => {}, durchState: d.durch }));
    const t = text(html);
    expect(t).toContain("Wer holt die Stunden zurück");
    expect(t).toContain("67,2 Std.");
    expect(t).toContain("8 Schichten");
    expect(t).toContain("Bestätigungen einholen");
    expect(html.match(/data-haupt=""/g)).toHaveLength(1);
    expect(html.match(/data-geste="drill-faden"/g)).toHaveLength(4);
    expect(t).toContain("und 4 weitere Schichten");
    expect(t).not.toContain("noch nicht erfasst");
  });
  it("un maillon sans perte ou non mesuré : pas de drill", async () => {
    const M = await lade(AN);
    const d = daten();
    const rech = M.ketteBerechnen(d, W.faelle(), W.HEUTE);
    for (const nr of [1, 5, 6, 7]) expect(r(h(M.R.PremiumDrill, { g: rech.kette.glieder[nr - 1], daten: d, heute: W.HEUTE, wahr: true, durchState: d.durch }))).toBe("");
  });
  it("une Baustelle choisie filtre le drill", async () => {
    const M = await lade(AN);
    const d = daten();
    const sch = M.P.premiumSchichten(d, { wahr: true });
    const alle = M.P.premiumDrill(4, { schichten: sch, heute: W.HEUTE, von: "2026-11-30" });
    const b = alle.baustellen[0];
    const eine = M.P.premiumDrill(4, { schichten: sch, heute: W.HEUTE, von: "2026-11-30", projekt: b.projekt });
    expect(eine.verlustPlan).toBe(b.stunden);
    expect(eine.verloren.every((s) => s.baustelle === b.projekt)).toBe(true);
  });
});

describe("④ tendance et temps mort", () => {
  it("tendance semaine contre semaine sur la mesure de la vue, prognose geschätzt", async () => {
    const M = await lade(AN);
    const tr = M.P.premiumTrend(daten(), { wahr: true, heute: W.HEUTE, von: "2026-11-30" });
    expect(tr.werte.map((w) => w.montag)).toEqual(["2026-11-30", "2026-12-07"]);
    expect(tr.tendenz).toBe("steigt");
    expect(tr.geschaetzt).toBe(true);
    const html = ansicht(M);
    expect(text(html)).toContain("Lücke wächst");
    expect(text(html)).toContain("KW 49: 4,1 %");
    expect(text(html)).toContain("KW 50: 14,8 %");
  });
  it("temps mort sans médiane : la plus ancienne attente, pas « nicht gemessen » à côté de « über Grenze »", async () => {
    const M = await lade(AN);
    const html = ansicht(M);
    const li = (html.split('data-totzeit="durchfuehrung"')[1] || "").split("</li>")[0];
    expect(text(li)).toContain("über Grenze");
    expect(text(li)).not.toContain("nicht gemessen");
    expect(text(li)).toMatch(/\d+,?\d* Tage/);
  });
});

describe("⑤ vérité éteinte : le drill suit la mesure d'hier", () => {
  it("verlorenAm : un constat manquant est une perte au maillon 4", async () => {
    const M = await lade({ ...AN, "fix:stundenkette_wahrheit_1213": "aus" });
    const d = daten();
    const sch = M.P.premiumSchichten(d, { wahr: false, durchState: {} });
    expect(sch.every((s) => s.weg[1] === "ja")).toBe(true);
    const dr = M.P.premiumDrill(4, { schichten: sch, heute: W.HEUTE });
    expect(dr.verlustPlan).toBeGreaterThan(0);
  });
});
