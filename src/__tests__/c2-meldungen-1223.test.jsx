// 23.12.2026 : une ligne qui reste à l'écran dit quoi faire, ou n'est pas là. Données inventées.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import KatalogSchirm from "../modules/smart/components/KatalogSchirm.jsx";
import BandPremium from "../modules/zwillingRegler/premium/BandPremium.jsx";
import { zaehlen } from "../modules/v2/ansicht/quellenUnten1221Schalter.js";

describe("messages qui restaient sans geste", () => {
  it("catalogue : aucune phrase « noch nicht lesbar » hors du pli, et aucune phrase perdue", () => {
    const html = renderToStaticMarkup(h(KatalogSchirm, { profil: "chefin", onFrage: () => {} }));
    const ohnePli = html.replace(/<details data-anker="katalog-spaeter-[^]*?<\/details>/g, "");
    expect(html).toContain("katalog-spaeter-");
    expect(ohnePli).not.toContain("noch nicht lesbar");
    expect(ohnePli).not.toContain("kat-hinweis");
    const ids = [...html.matchAll(/data-anker="katalog-satz-([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThan(100);
  });
  it("bande du module : sans heures, la tuile reste et dit « nicht gemessen » (Chef, 24.12. : les écrans comme avant), jamais un faux 0", () => {
    const s = { anzahl: 2, stunden: null, ungemessen: 0, schwere: "gelb", modul: "Quartal", satz: "Test", faelle: [] };
    const r = (x) => renderToStaticMarkup(h(BandPremium, { s: { ...s, ...x }, view: "quartal", drole: "verwaltung" }));
    expect(r({})).toContain("<span>Stunden im Spiel</span><b>nicht gemessen</b>");
    expect(r({ stunden: 0 })).toContain("Stunden im Spiel");
    expect(r({ stunden: 7.5 })).toContain("7,5");
  });
  it("sources de la V2 : la petite ligne porte un bouton qui ouvre le pli", () => {
    const q = fs.readFileSync("src/modules/v2/ansicht/quellenUnten1221.jsx", "utf8");
    expect(q).toMatch(/data-v2-quellen-zeigen="" onClick=\{zeigen\}/);
    expect(q).toContain('d.setAttribute("open", "")');
  });
  it("sources de la V2 : lue mais contradictoire ou ancienne n'est pas « nicht gelesen »", () => {
    const p = (g, z, q) => ({ getAttribute: (n) => ({ "data-gelesen": g, "data-zustand": z, "data-quelle": q })[n] ?? null });
    const w = (l) => ({ querySelectorAll: () => l });
    expect(zaehlen(w([p("ja", "gelesen", "A"), p("nein", "widerspruch", "Wochenplan"), p("nein", "veraltet", "B"), p("nein", "nicht gelesen", "C")])))
      .toEqual({ gelesen: 3, nicht: 1, pruefen: [["Wochenplan", "Widerspruch"], ["B", "veraltet"]] });
    expect(zaehlen(w([p("nein", "nicht gelesen", "C")]))).toEqual({ gelesen: 0, nicht: 1 });
  });
});
