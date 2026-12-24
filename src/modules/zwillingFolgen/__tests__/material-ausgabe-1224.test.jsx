// T2 · lot 13 · « Material ausgeben » : le manque = l'article sorti contre le besoin des Schichten du jour. Le stock est celui du module Material
// (artikelStand, le vrai), le besoin celui du plan, le verdict celui du juge de la maison. Monde inventé (simkern/__tests__/_woche.js).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { voll, KARTE, MI, DO, materialWerkzeuge } from "../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { artikelStand } from "../../material/logic.js";
import { ausgabeSicht } from "../material.js";
import { materialRechnen } from "../rechnen.js";
import { FolgenZeile } from "../FolgenVorGeste.jsx";

beforeAll(() => { _readFromFuerBank(KARTE); });
afterAll(() => { _readFromFuerBank({}); });
const W = { ...materialWerkzeuge, artikelStand };   // le plan : Süd a besoin de 2 Funkgeräte mercredi ; le stock : 3
const sicht = (ausgabe, mehr = {}) => { const st = voll(); return ausgabeSicht({ material: st.material, weeks: st.weeks, werkzeuge: W, ausgabe: { artikelId: "A1", baustelle: "West", datum: MI, ...ausgabe }, ...mehr }); };

describe("T2 · lot 13 · Material ausgeben", () => {
  it("1 sur 3 part ailleurs : il en reste 2 pour Süd, la ligne est calme et le dit", () => {
    expect(sicht({ menge: 1 })).toEqual({ art: "ruhig", satz: expect.stringMatching(/^Der Bestand reicht weiter: 1 Schicht braucht „Funkgerät“ am Mi 23\.12\., sie bleibt versorgt\.$/) });
  });
  it("2 sur 3 partent ailleurs : Süd n'en a plus assez ; la phrase du juge de la maison, par Schicht", () => {
    const s = sicht({ menge: 2 });
    expect(s.art).toBe("folgen"); expect(s.zahl).toBe("1 Schicht");
    expect(s.was).toMatch(/^bekommt am Mi 23\.12\. danach nicht mehr genug „Funkgerät“$/);
    expect(s.loesung).toEqual({ da: false, satz: "Es fehlt 1 Stück (Süd)." });
    expect(s.teile).toEqual([{ key: "material-0", label: "Süd", text: "Funkgerät: 2 gebraucht, 1 frei, 1 fehlt." }]);
    expect(s.wer).toEqual([]);
    expect(sicht({ menge: 3 }).loesung.satz).toBe("Es fehlen 2 Stück (Süd).");
  });
  it("la sortie va à la Baustelle qui en a besoin : elle est servie sur place, rien ne manque", () => {
    expect(sicht({ menge: 3, baustelle: "Süd" }).art).toBe("ruhig");
  });
  it("un jour où aucune Schicht n'a besoin de l'article : dit, sans chiffre", () => {
    expect(sicht({ menge: 3, datum: DO })).toEqual({ art: "ruhig", satz: expect.stringMatching(/^Keine geplante Schicht braucht „Funkgerät“ am Do 24\.12\.$/) });
  });
  it("pas lu, article inconnu, quantité vide, outils absents : la ligne se tait (null), jamais « rien ne manque »", () => {
    expect(sicht({ menge: 2 }, { material: null })).toBe(null);
    expect(sicht({ menge: 2, artikelId: "X9" })).toBe(null);
    expect(sicht({ menge: "" })).toBe(null); expect(sicht({ menge: 0 })).toBe(null);
    expect(sicht({ menge: 2, datum: "" })).toBe(null);
    expect(sicht({ menge: 2 }, { werkzeuge: {} })).toBe(null);
  });
  it("le stock de l'app n'est pas touché : la sortie vit dans une copie", () => {
    const st = voll(), vor = JSON.stringify(st.material);
    ausgabeSicht({ material: st.material, weeks: st.weeks, werkzeuge: W, ausgabe: { artikelId: "A1", menge: 2, baustelle: "West", datum: MI } });
    expect(JSON.stringify(st.material)).toBe(vor);
  });
  it("par la porte de calcul (état de l'app, ses outils) : la même phrase ; état absent : null", async () => {
    const s = await materialRechnen({ artikelId: "A1", menge: 2, baustelle: "West", datum: MI }, { standVon: () => voll(), werkzeugeVon: () => W });
    expect(s.satz).toBe(sicht({ menge: 2 }).satz);
    expect(await materialRechnen({ artikelId: "A1", menge: 2, baustelle: "West", datum: MI }, { standVon: () => null, werkzeugeVon: () => W })).toBe(null);
  });
  it("à l'écran : la même ligne que les autres gestes, « Ansehen » ouvre la Schicht touchée ; aucun bouton d'écriture", () => {
    const s = sicht({ menge: 2 }), zu = renderToStaticMarkup(h(FolgenZeile, { sicht: s, geste: "material_ausgabe", onAuf: () => {} }));
    expect(zu).toContain('data-geste="material_ausgabe"'); expect(zu).toContain("Es fehlt 1 Stück (Süd).");
    expect(zu).not.toContain("folgen-uebernehmen"); expect(zu).not.toContain("folgen-weitergeben");
    const auf = renderToStaticMarkup(h(FolgenZeile, { sicht: s, geste: "material_ausgabe", auf: true, onAuf: () => {} }));
    expect(auf).toContain("Funkgerät: 2 gebraucht, 1 frei, 1 fehlt.");
  });
});
