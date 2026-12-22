// C2-PLAN-QUELLEN 1222 : la ligne « Quellen » — cinq mots distincts, heure de Berlin, « Neu lesen ». Données inventées.
import { describe, it, expect, afterEach, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QuellenLeiste } from "../leiste.jsx";
import { quelleZeile, quellenSumme, standWort, LEISTE_CSS } from "../leisteText.js";
import { _haltenBanc, haltenLesen } from "../halten.js";

const J = new Date("2026-12-22T09:00:00Z");
beforeEach(() => _haltenBanc({ konto: () => "k", warten: async () => {}, da: () => false }));
afterEach(() => { _haltenBanc(null); });

describe("la ligne Quellen", () => {
  it("heure de Berlin, le jour seulement s'il est autre", () => { expect(standWort("2026-12-22T07:12:00Z", J)).toBe("08:12 Uhr"); expect(standWort("2026-12-21T07:12:00Z", J)).toBe("21.12.2026, 08:12 Uhr"); expect(standWort(null, J)).toBeNull(); });
  it("cinq états, cinq mots", () => {
    const w = (zustand, o = {}) => quelleZeile({ zustand, gelesenAm: "2026-12-22T07:12:00Z", ...o }, J).wort;
    expect([w("gelesen"), w("leer"), w("gehalten"), w("kein_recht"), w("nicht_gelesen")]).toEqual(["gelesen", "noch nichts erfasst", "Stand von 08:12 Uhr", "kein Recht", "nicht gelesen"]);
    expect(w("gehalten", { gelesenAm: null })).toBe("älterer Stand, Uhrzeit unbekannt");
  });
  it("la somme : une source sans droit n'est pas un manque", () => { expect(quellenSumme([{ zustand: "gelesen" }, { zustand: "leer" }, { zustand: "kein_recht" }])).toEqual({ heil: true, text: "alle 2 gelesen" }); expect(quellenSumme([{ zustand: "gelesen" }, { zustand: "nicht_gelesen" }]).text).toBe("1 nicht gelesen · 1 gelesen"); });
  it("rendue : rien avant la première lecture ; fermée la somme, ouverte chaque source avec son motif (clics réels : app montée)", async () => {
    expect(renderToStaticMarkup(<QuellenLeiste app={{}} />)).toBe("");
    await haltenLesen("soll", async () => ({ soll: [1] }), { profil: "chefin" }); await haltenLesen("regler", async () => ({ fehler: true, code: "57014" }), { profil: "chefin" });
    const zu = renderToStaticMarkup(<QuellenLeiste app={{}} />), auf = renderToStaticMarkup(<QuellenLeiste app={{}} offenStart />);
    expect(zu).toContain("1 nicht gelesen · 1 gelesen"); expect(zu).toContain('data-heil="nein"'); expect(zu).not.toContain("<ul");
    expect(auf).toContain("Der Server hat nicht rechtzeitig geantwortet."); expect(auf.indexOf("Regler und Fristen")).toBeLessThan(auf.indexOf("Soll der Leitung"));
  });
  it("aucune mesure en px sauf 1px", () => { expect((LEISTE_CSS.match(/\b\d+(\.\d+)?px/g) || []).filter((x) => x !== "1px")).toEqual([]); });
});
