// 23.12 : le Zwilling d'un Kasten suit SON Kasten, et « fertig » dit tout ce qui a changé.
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { blaseAusrichten, kastenMerken, zwillingZellen } from "../zwillingAbschluss1223.js";
import { zwillingNeuBestaetigen } from "../personen.js";
import { zwillingBlaseSetzen, zwillingBlaseLesen, zwillingBlaseNachruecken } from "../zwillingBlase.js";

const kasten = (n) => ({ titles: ["", "Baustelle " + n], days: Array.from({ length: 7 }, (_, d) => ({ sid: `s${n}-${d}` })) });
const woche = (...n) => ({ tag: "2026-12-21", blocks: n.map(kasten) });
const blase = (w, kaesten, seit = {}) => ({ tag: w.tag, kaesten, d: null, seit, zahl: 0, kasten: kastenMerken(w, kaesten) });
const Z = (o = {}) => ({ name: "A", maId: "m1", uhrzeit: "07:00-15:00", funktion: "Sipo", ort: "Halle", tp: "Tor 1", ...o });

describe("le Zwilling suit son Kasten", () => {
  it("un Kasten effacé plus haut : la position recule, la photo aussi", () => {
    const r = blaseAusrichten(blase(woche(1, 2, 3), [2], { "2|0|1": Z() }), woche(1, 3));
    expect(r.kaesten).toEqual([1]);
    expect(Object.keys(r.seit)).toEqual(["1|0|1"]);
  });
  it("un Kasten copié plus haut : la position avance", () => {
    expect(blaseAusrichten(blase(woche(1, 2, 3), [1, 2]), woche(1, 9, 2, 3)).kaesten).toEqual([2, 3]);
  });
  it("un effacé et un ajouté : même nombre, le Kasten est quand même retrouvé", () => {
    expect(blaseAusrichten(blase(woche(1, 2, 3), [1]), woche(2, 3, 4)).kaesten).toEqual([0]);
  });
  it("son propre Kasten effacé : le Zwilling s'arrête au lieu de couvrir le voisin", () => {
    expect(blaseAusrichten(blase(woche(1, 2, 3), [1]), woche(1, 3))).toBe(null);
  });
  it("rien n'a bougé, autre semaine, semaine pas chargée, ancien Zwilling : rien ne change", () => {
    const w = woche(1, 2), b = blase(w, [1]);
    expect(blaseAusrichten(b, w)).toBe(b);
    expect(blaseAusrichten(b, { ...woche(2), tag: "2026-12-28" })).toBe(b);
    expect(blaseAusrichten(b, null)).toBe(b);
    const alt = { tag: w.tag, kaesten: [1], seit: {} };
    expect(blaseAusrichten(alt, woche(2))).toBe(alt);
  });
  it("tous les jours refaits dans le Kasten lui-même : c'est toujours lui", () => {
    const w = woche(1, 2), b = blase(w, [1]);
    const neu = { ...w, blocks: [w.blocks[0], { titles: ["Neu"], days: [{ sid: "x" }] }] };
    expect(blaseAusrichten(b, neu)).toBe(b);
  });
  it("au hasard, 500 fois : jamais le Kasten d'un autre", () => {
    let z = 7; const zufall = (n) => { z = (z * 1103515245 + 12345) % 2147483648; return z % n; };
    for (let i = 0; i < 500; i++) {
      let nr = 6; const n = [1, 2, 3, 4, 5]; const mein = 1 + zufall(5);
      let b = blase(woche(...n), [n.indexOf(mein)]);
      for (let k = 0; k < 6 && b; k++) {
        if (zufall(2) && n.length > 1) n.splice(zufall(n.length), 1); else n.splice(zufall(n.length + 1), 0, nr++);
        b = blaseAusrichten(b, woche(...n));
        expect(b ? b.kaesten : null).toEqual(n.includes(mein) ? [n.indexOf(mein)] : null);
      }
    }
  });
  describe("dans le navigateur", () => {
    beforeEach(() => zwillingBlaseSetzen(null));
    it("la mémoire suit", () => {
      zwillingBlaseSetzen(blase(woche(1, 2, 3), [2]));
      zwillingBlaseNachruecken(woche(2, 3));
      expect(zwillingBlaseLesen().kaesten).toEqual([1]);
    });
  });
});

describe("« Zwilling fertig » dit tout ce qui a changé", () => {
  it("un autre lieu ou un autre Treffpunkt compte comme un changement", () => {
    for (const neu of [{ ort: "Werk" }, { tp: "Tor 2" }]) {
      const a = { "0|0|1": Z() }, b = { "0|0|1": Z(neu) };
      expect([...zwillingNeuBestaetigen(a, b).keys()]).toEqual(["m1"]);
      expect(zwillingZellen(a, b)).toMatchObject([{ maId: "m1", tag: 1, nurZeit: false }]);
    }
  });
  it("seulement l'heure : on la dit, on ne redemande pas de confirmer", () => {
    expect(zwillingZellen({ "0|0|1": Z() }, { "0|0|1": Z({ uhrzeit: "08:00-16:00" }) }))
      .toEqual([{ maId: "m1", block: 0, tag: 1, nurZeit: true, alt: "07:00-15:00", neu: "08:00-16:00" }]);
  });
  it("deux jours changés : les deux jours, une fois chacun", () => {
    const b = { "0|0|2": Z({ tp: "x" }), "0|0|1": Z({ tp: "x" }), "0|1|1": Z({ tp: "x" }) };
    expect(zwillingZellen({}, b).map((z) => z.tag)).toEqual([1, 2]);
  });
  it("rien de changé, ou un Zwilling commencé avant la mise à jour : personne", () => {
    const alt = Z(); delete alt.ort; delete alt.tp;
    for (const seit of [{ "0|0|1": Z() }, { "0|0|1": alt }]) {
      expect(zwillingZellen(seit, { "0|0|1": Z() })).toEqual([]);
      expect(zwillingNeuBestaetigen(seit, { "0|0|1": Z() }).size).toBe(0);
    }
  });
});

describe("l'écran du plan", () => {
  const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
  const teil = (a, b) => { const i = APP.indexOf(a); return APP.slice(i, APP.indexOf(b, i)); };
  it("ne retient que les messages aux Mitarbeiter : « Problem » part au bureau", () => {
    expect(teil("const melde=(n)=>{", "return Promise.resolve(false)")).toContain('String(n.an||"").startsWith("ma:")');
  });
  it("ne remplace pas en silence un Zwilling resté ouvert dans une autre semaine", () => {
    const t = teil("const zwillingAuftrag=", "setZwillingBlase({tag");
    expect(t).toContain("Ein Zwilling läuft noch in der Woche");
    expect(t).toContain("weekLabel(wo9)");
  });
  it("ne dit « benachrichtigt » qu'une fois les messages partis", () => {
    const t = teil("const zwillingFertig=", "const zwillingAuftrag=");
    expect(t.indexOf("Promise.all(post)")).toBeLessThan(t.indexOf("Person(en) benachrichtigt"));
    expect(t).toContain("nicht erreicht");
  });
});
