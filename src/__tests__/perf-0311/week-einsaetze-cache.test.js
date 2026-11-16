// ============================================================
//  PERF 03.11 · LE CACHE DE weekEinsaetze, ET CE QUI L'INVALIDE.
//
//  Une semaine (objet) → ses Einsätze, tant que le monde qu'ils lisent ne
//  bouge pas : la porte de confirmation (conf/conf2), la Durchführung, la
//  règle de pause, le catalogue des fonctions. Chaque appel rend une copie.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { weekEinsaetze, setBestaetigungsTor, setDurchfuehrung, emptyBlock } from "../../lib/woche.js";
import { setPausenregel } from "../../lib/lohn.js";
import { weekEinsaetzeGemerkt, weekEinsaetzeCacheZaehler } from "../../lib/weekEinsaetzeCache.js";
import { einsatzWeltStand } from "../../lib/einsatzWelt.js";
import { wocheAendern } from "../../lib/wocheEntwurf.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

function woche(tag = "2026-W45") {
  const b = emptyBlock();
  b.titles[0] = "Baustelle A";
  b.days[0] = { ...b.days[0], uhrzeit: "06:00-16:00", status: "" };
  b.pers = [{ perDay: Array.from({ length: 7 }, () => ({})) }];
  b.pers[0].perDay[0] = { gemeldet: "Anna Muster", funktion: "300 SAS" };
  return { tag, monday: "02.11.2026", blocks: [b] };
}

afterEach(() => { setBestaetigungsTor(null); setPausenregel([{ h: 5, min: 30 }, { h: 9, min: 45 }, { h: 10, min: 60 }]); });

describe("PERF 03.11 · weekEinsaetzeGemerkt", () => {
  it("même semaine, même monde : un seul calcul, même résultat que l'appel frais", () => {
    const w = woche();
    const z0 = weekEinsaetzeCacheZaehler();
    const a = weekEinsaetzeGemerkt(w), b = weekEinsaetzeGemerkt(w);
    const z1 = weekEinsaetzeCacheZaehler();
    expect(z1.rechnungen - z0.rechnungen).toBe(1);
    expect(z1.treffer - z0.treffer).toBe(1);
    expect(a).toEqual(weekEinsaetze(w));
    expect(b).toEqual(a);
    expect(a.length).toBe(1);
  });

  it("chaque appel rend sa propre liste : trier ou annoter ne touche pas le suivant", () => {
    const w = woche();
    const a = weekEinsaetzeGemerkt(w);
    a[0].name = "Bricolé"; a[0].wirk.zaehlt = "x"; a.push({});
    const b = weekEinsaetzeGemerkt(w);
    expect(b.length).toBe(1);
    expect(b[0].name).toBe("Anna Muster");
    expect(b[0].wirk.zaehlt).toBe(true);
  });

  it("la porte de confirmation change (conf2) : le cache est jeté", () => {
    const w = woche();
    expect(weekEinsaetzeGemerkt(w)[0].unbestaetigt).toBeUndefined();
    const s0 = einsatzWeltStand();
    setBestaetigungsTor({ conf: {}, conf2: {}, ab: "2026-01-01" });
    expect(einsatzWeltStand()).toBeGreaterThan(s0);
    const nachher = weekEinsaetzeGemerkt(w);
    expect(nachher[0].unbestaetigt).toBe(true);
    expect(nachher).toEqual(weekEinsaetze(w));
  });

  it("le même conf reposé (même objet) ne jette rien", () => {
    const conf = {}, conf2 = {};
    setBestaetigungsTor({ conf, conf2, ab: "2026-01-01" });
    const s = einsatzWeltStand();
    setBestaetigungsTor({ conf, conf2 });
    expect(einsatzWeltStand()).toBe(s);
  });

  it("la Durchführung et la règle de pause invalident aussi", () => {
    const w = woche();
    const net0 = weekEinsaetzeGemerkt(w)[0].net;
    setPausenregel([{ h: 5, min: 90 }]);
    const net1 = weekEinsaetzeGemerkt(w)[0].net;
    expect(net1).not.toBe(net0);
    expect(net1).toBe(weekEinsaetze(w)[0].net);
    const s = einsatzWeltStand();
    setDurchfuehrung({ "2026-W45_anna muster": { schichten: { "b0:t0:p0": { st: "nicht_durchgefuehrt" } } } });
    expect(einsatzWeltStand()).toBeGreaterThan(s);
    expect(weekEinsaetzeGemerkt(w)).toEqual(weekEinsaetze(w));
    setDurchfuehrung({});
  });

  it("un geste (updateWeek → wocheAendern) rend une semaine NEUVE : le cache la recalcule", () => {
    const w0 = woche();
    expect(weekEinsaetzeGemerkt(w0).length).toBe(1);
    const w1 = wocheAendern(w0, (w) => { w.blocks[0].pers[0].perDay[0].gemeldet = "Bert Beispiel"; });
    expect(w1).not.toBe(w0);
    expect(weekEinsaetzeGemerkt(w1)[0].name).toBe("Bert Beispiel");
    expect(weekEinsaetzeGemerkt(w0)[0].name).toBe("Anna Muster");
  });

  it("une semaine dont on remplace les blocs en place est recalculée (garde)", () => {
    const w = woche();
    expect(weekEinsaetzeGemerkt(w).length).toBe(1);
    w.blocks = [];
    expect(weekEinsaetzeGemerkt(w).length).toBe(0);
  });

  it("App.jsx lit la version gardée sous le même nom", () => {
    expect(APP).toContain('import { weekEinsaetzeGemerkt as weekEinsaetze } from "../lib/weekEinsaetzeCache.js";');
    expect(APP).not.toMatch(/import \{[^}]*\bweekEinsaetze,[^}]*\} from "\.\.\/lib\/woche\.js"/);
  });
});
