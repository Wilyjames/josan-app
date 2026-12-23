// A2-TERRAIN · lot 20 (23.12.2026, demande de COORD4 d'après ABNAHME-3) — un lien vers les Leistungsnachweise amène la Baustelle sous les yeux ;
//  un fichier qui ne s'ouvre pas n'est pas « lu ».
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { lnZielElement, zielZeigen } from "../modules/ln/zielZeigen.js";
import { eintragKarte } from "../modules/ln/components/EintragKarte.jsx";
import { lnGesten } from "../modules/planspiel1215/lesen/innen/modell1222/domaenen/_w1.js";
import { lnZielReiter } from "../modules/ln/lnBereiche.js";
import { adresseLesen } from "../lib/navigation/adresse.js";
const APP = readFileSync("src/legacy/App.jsx", "utf8"), VUE = readFileSync("src/modules/ln/components/LnManagementView.jsx", "utf8");

describe("LN : la cible sous les yeux", () => {
  it("la Baustelle nommée, sinon le début de la liste, sinon rien", () => {
    const wurzel = { querySelector: (q) => q };
    expect(lnZielElement(wurzel, 2)).toContain('.ln-struktur-box[data-bi="2"]'); expect(lnZielElement(wurzel)).toContain("ln.struktur.fehlend"); expect(lnZielElement(null, 1)).toBe(null);
  });
  it("attend la carte, ouvre son repli, la suit quand la liste bouge, s'arrête au premier geste", () => {
    const warten = [], hoert = new Map(), w = { setTimeout: (f) => warten.push(f), clearTimeout: () => {}, addEventListener: (g, f) => hoert.set(g, f), removeEventListener: (g) => hoert.delete(g) };
    const takte = (n) => { for (let i = 0; i < n && warten.length; i++) warten.shift()(); };
    let oben = 900, rollt = 0, da = null; const falte = { tagName: "DETAILS", open: false, parentElement: null };
    const karte = { parentElement: falte, style: {}, getBoundingClientRect: () => ({ top: oben }), scrollIntoView: () => { rollt += 1; oben = 80; } };
    zielZeigen(() => da, { fenster: w }); takte(3); expect(rollt).toBe(0);
    da = karte; takte(1); expect(rollt).toBe(1); expect(falte.open).toBe(true); takte(3); expect(rollt).toBe(1);
    oben = 600; takte(1); expect(rollt).toBe(2);
    hoert.get("wheel")(); oben = 600; takte(5); expect(rollt).toBe(2); expect(hoert.size).toBe(0);
  });
  it("sans onglet : ce qui attend une décision sous « Zu prüfen », sinon « Fehlend »", () => {
    const da = { zeitraum: true, zuPruefen: (bi) => bi === 1 };
    expect(lnZielReiter({ key: "", bi: 1 }, da)).toBe("offen"); expect(lnZielReiter({ key: "", bi: 0 }, da)).toBe("zeitraum"); expect(lnZielReiter({ key: "", bi: 1, unteransicht: "zeitraum" }, da)).toBe("zeitraum");
  });
  it("« Korrektur nachfassen » nomme la semaine ET la Baustelle ; l'app la passe à l'écran LN", () => {
    const K = { darf: () => true }, [g] = lnGesten(K, { montag: "2026-12-14", bi: 2, ln: { st: "abgelehnt" } });
    expect(g.name).toBe("Korrektur nachfassen");
    const ort = new URL(g.ziel, "https://app.invalid").searchParams.get("ort"); expect(ort).toBe("/ln/kw51-2026/kasten-2");
    expect(adresseLesen(ort)).toMatchObject({ view: "ln", kw: "kw51-2026", objekt: { art: "kasten", bi: 2 } });
    expect(APP).toContain('else if(a.view==="ln"&&w&&w.blocks&&w.blocks[o.bi])setLnZiel({key:"",weekTag:w.tag,bi:o.bi');
    expect(VUE).toContain("return zielZeigen(() => lnZielElement(document, zielBi))");
  });
});

describe("LN : ein Nachweis, der sich nicht öffnen lässt, ist nicht gelesen", () => {
  it("die Marke kommt nach dem Öffnen", () => {
    const b = VUE.slice(VUE.indexOf("const oeffnen = async (e, d) => {"), VUE.indexOf("const ungelesen ="));
    expect(b.indexOf("await ansicht.oeffnen(")).toBeLessThan(b.indexOf("geoeffnet.current.add(")); expect(b).toContain("if (da) { geoeffnet.current.add(");
  });
  it("beide Tore : annehmen verlangt gelesen, ablehnen geht auch mit unlesbarer Datei", () => {
    const tor = (n) => { const a = VUE.indexOf(`const ${n} = async (e) => {`); return VUE.slice(a, a + 160); };
    expect(tor("akzeptieren")).toContain("if (mussOeffnen(e)) return"); expect(tor("ablehnenSenden")).toContain("if (mussOeffnen(e) && !nichtLesbar(e)) return");
    expect(typeof eintragKarte).toBe("function");
  });
});
