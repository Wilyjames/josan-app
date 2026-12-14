// ============================================================
//  HF-TEXTE premium (14.12.2026) — hotfix:anzeige_1214, Leitstand « nur abgeschlossene Tage (bis gestern) », un LUNDI.
//  Capture DOK (pose2b) : le lundi, la semaine n'a aucun jour clos → « Noch keine beauftragte Stunde gemessen », « Lücke der
//  Woche » et « Engpass » valent « nicht gemessen » en grands chiffres VERTS, redits dessous ; la Prognose dit autre chose.
//   ① AN, un lundi : la dernière semaine close (KW précédente), dite par UNE ligne claire ;
//   ② AN, un mardi : la semaine en cours (jours clos), la phrase d'hier ;
//   ③ AN : une tuile sans valeur est neutre (ni verte ni rouge), « — », « nicht gemessen » dit une fois ;
//   ④ AUS (clé absente) : la vue d'avant, au caractère près (même balisage que sans ce correctif) ;
//  Les deux modes du héros : Q6 (zwilling:q6_konzept_1213) allumé et éteint.  DONNÉES INVENTÉES (hotfix-regler-1213.welt.js).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const LS = "zwilling:leitstand_voll_1213";
const PREM = "zwilling:leitstand_premium_1213";
const HF = "hotfix:anzeige_1214";
const Q6 = "zwilling:q6_konzept_1213";
const MONTAG = "2026-12-14", DIENSTAG = "2026-12-15";
const ZEILE = "Letzte abgeschlossene Woche (KW 50) — diese Woche hat noch keinen fertigen Tag.";

async function lade(karte, heute) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
  const W = await import("../../modules/zwillingRegler/__tests__/hotfix-regler-1213.welt.js");
  return W.leitstand(heute);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

async function ansicht(karte, heute, daten = null) {
  const d = daten || await lade(karte, heute);
  if (daten) await lade(karte, heute);
  const { LeitstandPremiumAnsicht } = await import("../../modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx");
  return r(h(LeitstandPremiumAnsicht, { daten: d, faelle: [], heute, jetzt: new Date(`${heute}T06:53:00Z`), darf: true, porten: { autonomieMelden: () => {} } }));
}
const kacheln = (html) => [...html.matchAll(/<li class="zpl-zahl"([^>]*)><span>([^<]*)<\/span><b>([^<]*)<\/b>(?:<small>([^<]*)<\/small>)?/g)].map((m) => ({ attr: m[1], label: m[2], wert: m[3], fuss: m[4] || "" }));

for (const q6 of [false, true]) {
  const basis = { [LS]: "an", [PREM]: "an", ...(q6 ? { [Q6]: "an" } : {}) };
  describe(`Leitstand un lundi — Q6 ${q6 ? "AN" : "AUS"}`, () => {
    it("① AN, un lundi : la dernière semaine close, dite une fois, en clair", async () => {
      const html = await ansicht({ ...basis, [HF]: "an" }, MONTAG);
      expect(html).toContain(ZEILE);
      expect(html.split(ZEILE)).toHaveLength(2);
      expect(html).not.toContain("Diese Woche, nur abgeschlossene Tage (bis gestern).");
    });
    it("② AN, un mardi : la semaine en cours, la phrase d'hier", async () => {
      const html = await ansicht({ ...basis, [HF]: "an" }, DIENSTAG);
      expect(html).not.toContain("Letzte abgeschlossene Woche");
      expect(html).toContain("Diese Woche, nur abgeschlossene Tage (bis gestern).");
    });
    it("③ AN : une tuile sans valeur est neutre, « — », « nicht gemessen » une seule fois", async () => {
      const leer = { ...(await lade({ ...basis, [HF]: "an" }, DIENSTAG)) };
      const html = await ansicht({ ...basis, [HF]: "an" }, DIENSTAG, { ...leer, weeks: [], wochen: [], plan: [] });
      for (const k of kacheln(html).filter((x) => x.wert === "—")) {
        expect(k.attr, k.label).not.toMatch(/data-ton="ok"/);
        expect(k.fuss, k.label).toBe("nicht gemessen");
      }
      expect(kacheln(html).filter((x) => x.wert === "nicht gemessen")).toEqual([]);
    });
    it("④ AUS : aucune ligne neuve, la vue d'avant", async () => {
      const html = await ansicht(basis, MONTAG);
      expect(html).not.toContain("Letzte abgeschlossene Woche");
      expect(html).not.toContain("Diese Woche, nur abgeschlossene Tage");
    });
  });
}
