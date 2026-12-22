import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { probeStand } from "../../stunde/_probe.js";
import { stadtModell, ergebnisVon } from "../stadt.js";
import { lichtVon, stadtOrt } from "../licht.js";
import { bedWahl } from "../bedWahl.js";
import { PROFILE } from "../../stunde/_vertrag.js";

const mitZwilling = () => ({ ...probeStand(), zwilling: { selbst: 4, vorschlaege: 7 } });
const texte = (c) => [c.name, ...c.zeilen.map((z) => z[0])].join(" | ");

describe("la ville dit l'état commun", () => {
  it("gares : Ist, Soll et perte ; une seule Engpass ; les pertes font la Abweichung", () => {
    const s = mitZwilling(), M = stadtModell(s);
    expect(texte(M.chips.g3)).toMatch(/^Bestätigt \| 61,8 von 90,9 Std\. \| −24 Std\. · hier hakt es \| Einsatzleitung · bis heute 06:40$/);
    expect(Object.values(M.chips).filter((c) => c.art === "eng")).toHaveLength(1); expect(M.kette.engpass).toBe(3);
    expect(M.kette.glieder.reduce((a, g) => a + g.verlust, 0)).toBeCloseTo(s.summe.verlust, 5);
    expect(texte(M.chips.g7)).toBe("Bilanz | Ist nicht gelesen | Projektmanager"); expect(M.kette.glieder[6]).toMatchObject({ gemessen: false, ist: null });
    expect(texte(M.chips.g6)).toContain("Lohn · nur sichtbar");
  });
  it("8 conditions : heures bloquées, Fälle, frei, nicht gelesen", () => {
    const M = stadtModell(mitZwilling()), L = Object.keys(M.chips).filter((x) => x.startsWith("bed."));
    expect(L).toHaveLength(8); expect(texte(M.chips["bed.material"])).toBe("Material | 8 Std. blockiert"); expect(texte(M.chips["bed.kraftstoff"])).toBe("Kraftstoff | 2 Fälle offen");
    expect(texte(M.chips["bed.fahrt"])).toBe("Fahrt | frei"); expect(texte(M.chips["bed.system"])).toBe("System | nicht gelesen"); expect(M.bed["bed.system"]).toBe(null);
  });
  it("anneau : Ziel, Abweichung, Vorschläge, Maßnahmen, Ergebnis ; pas lu = nicht gelesen, jamais 0", () => {
    const M = stadtModell(mitZwilling());
    expect(texte(M.chips["zw.tuerme"])).toBe("Der Zwilling | Ziel: 93,8 Std. | Abweichung: −39,8 Std."); expect(texte(M.chips["org.vorschlag"])).toContain("7 in 7 Tagen");
    expect(texte(M.chips["org.haende"])).toContain("4 Maßnahmen"); expect(texte(M.chips["org.sinne"])).toContain("Ergebnis: 16 Std.");
    const s = mitZwilling(); for (const g of s.glieder) { g.messung = { ...g.messung, ist: null, nichtGelesen: "Wochenplan" }; g.verlustStunden = null; g.offenStunden = null; } s.summe = {}; delete s.zwilling;
    const leer = stadtModell(s), alles = ["zw.tuerme", "org.vorschlag", "org.haende", "org.sinne", "g1", "g4"].map((id) => texte(leer.chips[id])).join(" ");
    expect(alles).not.toMatch(/\b0\b/); expect(alles.match(/nicht gelesen/g)).toHaveLength(7); expect(stadtModell(null)).toBe(null); expect(ergebnisVon(s.glieder)).toBe(null);
  });
  it("fiche : Ziel avec origine, Gemessen avec source et heure, Abstand", () => {
    const f = stadtModell(mitZwilling()).fiche.g3;
    expect(f.kreis.ziel).toBe("90,9 Std. · Aus bekannten Fristen"); expect(f.kreis.gemessen).toMatch(/^61,8 Std\. · Bestätigungen · 06:40 Uhr$/); expect(f.kreis.abstand).toMatch(/fehlen$/);
    expect(stadtModell(mitZwilling()).fiche["bed.material"].kreis).toMatchObject({ abstand: "8 Std. zu viel" });
  });
});

describe("T1 : un choix allume ce qui est lié", () => {
  it("Schicht : ses maillons, sa condition et les profils ensemble ; ids de la ville", () => {
    const L = lichtVon(probeStand(), { stufe: "schicht", id: "s03" });
    expect(L.ids).toEqual(expect.arrayContaining(["g1", "g2", "g3", "g4", "bed.fahrzeug", "prof.fuhrpark", "prof.einsatzleiter"])); expect(L.ids).not.toContain("g5");
    expect(lichtVon(probeStand(), { stufe: "unternehmen" })).toBe(null); expect(lichtVon(null, { stufe: "schicht", id: "s03" })).toBe(null);
    expect(stadtOrt("regler")).toBe("org.vorschlag");
    expect(lichtVon(null, { stufe: "unternehmen" }, [{ von: "soll", nach: "summe", text: "x" }], "g1").linien).toEqual([{ von: "prof.chefin", nach: "zw.tuerme", text: "x", art: "bezug" }]);
  });
});

describe("une Schicht choisie : les huit conditions (bedWahl.js)", () => {
  it("dit nötig (gesichert, wartet, blockiert), nicht nötig, Bedarf unbekannt ; jamais « nicht nötig » sans l'avoir lu", () => {
    const w = bedWahl({ fahrzeug: { zustand: "ok" }, fahrt: { zustand: "offen" }, unterkunft: { zustand: "ohne" }, material: { zustand: "rot" }, kraftstoff: { zustand: "unbekannt" } });
    expect(Object.keys(w)).toHaveLength(8); expect(Object.fromEntries(Object.entries(w).map(([k, x]) => [k.slice(4), x.wort]))).toEqual({ person_regel: "Bedarf unbekannt", einweisung: "Bedarf unbekannt", fahrzeug: "nötig · gesichert", fahrt: "nötig · wartet", unterkunft: "nicht nötig", material: "nötig · blockiert", kraftstoff: "Bedarf unbekannt", system: "Bedarf unbekannt" });
    expect(bedWahl(null)).toBe(null);
  });
});
describe("la silhouette dit le métier (p3c-bauten.js, pur)", () => {
  it("chaque profil a sa forme, toutes différentes, sans NaN ; un inconnu garde le bloc d'hier", () => {
    const PL = {}; new Function("window", fs.readFileSync("docs/planspiel-1215/plan/p3c-bauten.js", "utf8"))({ PL });
    const bau = (p) => PL.planBau(p, { x: 100, y: 200, h: 60, f: "#abcdef", a: 26, b: 13, quader: (x, y, p1, q, h) => `<path d="M${x} ${y}h${p1}v${q}v${h}"/>` }), alle = PROFILE.map(bau);
    expect(alle.every(Boolean)).toBe(true); expect(new Set(alle).size).toBe(15); expect(alle.join("")).not.toMatch(/NaN|undefined/); expect(bau("unbekannt")).toBe(null); expect(bau("constructor")).toBe(null);
  });
});
describe("la place des étiquettes (p3a-platz.js, pur)", () => {
  const PL = {}; new Function("window", fs.readFileSync("docs/planspiel-1215/plan/p3a-platz.js", "utf8"))({ PL });
  const rnd = (() => { let s = 7; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
  it("200 tirages : jamais deux étiquettes l'une sur l'autre, ni hors de l'écran, ni sous un panneau", () => {
    const schirm = { l: 0, o: 0, r: 1000, u: 700 }, hart = [{ l: 0, o: 0, r: 300, u: 80 }], tr = (a, b) => a.l < b.r && a.r > b.l && a.o < b.u && a.u > b.o;
    for (let t = 0; t < 200; t += 1) {
      const L = Array.from({ length: 40 }, (_, i) => { const x = rnd() * 1000, y = rnd() * 700; return { id: String(i), muss: i < 5, stellen: ["o", "u", "l", "r"].map((lg) => ({ lg, ax: x, ay: y })), formen: [{ w: 150, h: 50 }, { w: 90, h: 30 }, { w: 34, h: 31 }] }; });
      const W = PL.platzWaehlen(L, { schirm, hart, luft: 4 }), B = L.filter((e) => W.get(e.id)).map((e) => { const w = W.get(e.id); return PL.platzKasten(e.stellen[w.stelle], e.formen[w.form]); });
      B.forEach((b, i) => { expect(b.l >= 0 && b.o >= 0 && b.r <= 1000 && b.u <= 700 && !tr(b, hart[0])).toBe(true); for (let j = 0; j < i; j += 1) expect(tr(b, B[j])).toBe(false); });
    }
  });
  it("obligatoire : passe devant en version courte, sans prendre la place de l'Engpass", () => {
    const e = (id, x, o) => ({ id, stellen: [{ lg: "o", ax: x, ay: 60 }], formen: [{ w: 80, h: 40 }, { w: 34, h: 31 }], ...o }), schirm = { l: 0, o: 0, r: 200, u: 100 };
    const W = PL.platzWaehlen([e("eng", 50, { fest: 2, muss: true }), e("gross", 140, { muss: true }), e("bed", 160, { pflicht: true })], { schirm });
    expect(W.get("eng")).toEqual({ stelle: 0, form: 0 }); expect(W.get("bed")).not.toBe(null); expect(W.get("gross")).toBe(null);
  });
  it("la première de la liste garde la forme complète ; sans place : null", () => {
    const e = (id) => ({ id, stellen: [{ lg: "o", ax: 50, ay: 60 }], formen: [{ w: 80, h: 40 }, { w: 34, h: 31 }] }), W = PL.platzWaehlen([e("a"), e("b")], { schirm: { l: 0, o: 0, r: 100, u: 100 } });
    expect(W.get("a")).toEqual({ stelle: 0, form: 0 }); expect(W.get("b")).toBe(null);
  });
});
