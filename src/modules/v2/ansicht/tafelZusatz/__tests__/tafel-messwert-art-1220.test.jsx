// ============================================================
//  K-CONCEPT-TAFEL lot messwert-art (compte 3, 20.12.2026) — concept 6.2, l.388-394 : chaque valeur dit si elle est mesurée,
//  estimée (≈, méthode, intervalle s'il existe), prévue, simulée ou inconnue ; clé concept:v2_messwert_art_1220 (AUS).
//  ① AUS = octet, référence calculée À L'EXÉCUTION (clé absente = référence, aucune empreinte figée, aucun git show) : 4 cartes ×
//    4 profils, le HTML du composant COMPLET V2Tafel ; « aus », « AN », true = même HTML ; identité : useTafelZusatz rend null.
//  ② AN : la nature de chaque valeur (Gemessen / Unbekannt / Simuliert), « nicht gelesen » jamais 0 ; estimée ≈ avec ou sans
//    intervalle, prévue ; aucune écriture appelée.
//  ③ écran : aucun nom, id, montant ; règles d'interface sur les fichiers du lot.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../../lib/akteurKarte.js";
import { V2Tafel, TafelAnsicht } from "../../tafel/V2Tafel.jsx";
import { useTafelZusatz, ZusatzTeile } from "../TafelZusatz.jsx";
import { tafelBild } from "../../tafel/tafelWelt.js";
import { V2_MESSWERT_ART, messwertArtAn, artZeile, artTafel, ART_WORT } from "../artTafel.js";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "../../lage/kopie.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); });

const KARTEN = {
  leer: {},
  tafel: { "concept:v2_ecran_tafel_1219": "an", "concept:v2_chiffres_1219": "an" },
  tafelEcht: { "concept:v2_ecran_tafel_1219": "an", "concept:v2_chiffres_1219": "an", "concept:v2_echte_daten_1217": "an" },
  alle: { "concept:v2_ecran_tafel_1219": "an", "concept:v2_chiffres_1219": "an", "concept:v2_wahrheit06_1219": "an", "concept:v2_audit54_1219": "an", "fix:v2_tafel_quellen_frische_1219": "an", "fix:datum_anzeige_1219": "an" },
};
const PROFILE = ["chefin", "disposition", "mitarbeiter", null];
const zeige = (karte, d) => { schalterLeserSetzen(() => karte); akteurLeserSetzen(() => (d ? { drole: d } : null)); return r(h(V2Tafel)); };

describe("① clé AUS = à l'octet (référence calculée à l'exécution)", () => {
  for (const [k, karte] of Object.entries(KARTEN)) {
    it(`V2Tafel complet, carte « ${k} » : clé absente = référence ; « aus », « AN », true = même HTML`, () => {
      for (const d of PROFILE) {
        const ref = zeige(karte, d);
        expect(ref).not.toMatch(/data-v2t-art/);
        for (const w of ["aus", "AN", true, "true"]) expect(zeige({ ...karte, [V2_MESSWERT_ART]: w }, d), `${k}/${d}/${w}`).toBe(ref);
      }
    });
  }
  it("identité : clé AUS → useTafelZusatz rend null (bild non recopié) ; ZusatzTeile rend « » ; contre-épreuve AN", () => {
    let wert = "pas appelé";
    const Sonde = () => { wert = useTafelZusatz({ quelle: { verdikte: [], kopie: false }, stand: null, an: true, leser: { darf: {} } }); return null; };
    for (const karte of [{}, { [V2_MESSWERT_ART]: "aus" }, { [V2_MESSWERT_ART]: "AN" }]) { schalterLeserSetzen(() => karte); wert = "pas appelé"; r(h(Sonde)); expect(wert).toBe(null); }
    schalterLeserSetzen(() => { throw new Error("Karte kaputt"); }); wert = "pas appelé"; r(h(Sonde)); expect(wert).toBe(null);
    schalterLeserSetzen(() => ({ [V2_MESSWERT_ART]: "an" })); r(h(Sonde)); expect(wert).toEqual({ artAn: true });
    const Kopie = () => { wert = useTafelZusatz({ quelle: { verdikte: kopieVerdikte(), kopie: true }, stand: null, an: false, leser: null }); return null; };
    r(h(Kopie)); expect(wert).toBe(null);   // la copie 17.2 : rien
    expect(r(h(ZusatzTeile, { b: tafelBild({ verdikte: [], kopie: false, stand: null, quellen: {} }) }))).toBe("");
  });
  it("la clé ne se lit « an » que pour la chaîne exacte « an »", () => {
    expect(V2_MESSWERT_ART).toBe("concept:v2_messwert_art_1220");
    expect(messwertArtAn()).toBe(false);
    for (const w of [undefined, "aus", "AN", "true", true, 1, ""]) { schalterLeserSetzen(() => ({ [V2_MESSWERT_ART]: w })); expect(messwertArtAn()).toBe(false); }
    schalterLeserSetzen(() => ({ [V2_MESSWERT_ART]: "an" })); expect(messwertArtAn()).toBe(true);
    schalterLeserSetzen(() => { throw new Error("Karte kaputt"); }); expect(messwertArtAn()).toBe(false);
  });
  it("hôtes V2Tafel.jsx et tafelWelt.js : aucune mention du lot (rien d'ajouté)", () => {
    for (const p of ["src/modules/v2/ansicht/tafel/V2Tafel.jsx", "src/modules/v2/ansicht/tafel/tafelWelt.js"]) expect(lies(p)).not.toMatch(/messwert_art|artTafel|messwertArt/);
  });
});

const ECHT = () => ({ verdikte: kopieVerdikte().map((v, i) => ({ ...v, engagementId: `e${i}` })), kopie: false, jetzt: KOPIE_JETZT, stand: KOPIE_STAND, quellen: {}, gelesenAm: KOPIE_JETZT - 2 });

describe("② clé AN : la nature de chaque valeur", () => {
  it("gemessen : valeur, Quelle, Stand (TT.MM.JJJJ), Umfang ; Unbekannt : tiret, Grund, zuständig, nächste Prüfung ; jamais 0", () => {
    const b = tafelBild(ECHT());
    const a = artTafel(b);
    expect(a.zeilen.length).toBe(b.prozente.length);
    const nicht = a.zeilen.filter((z) => z.art === "nicht_gemessen");
    const gem = a.zeilen.filter((z) => z.art === "gemessen");
    expect(nicht.length + gem.length).toBe(a.zeilen.length);
    for (const z of nicht) { expect(z.wort).toBe("Unbekannt"); expect(z.text).toMatch(/^— \(/); expect(z.text).toContain("zuständig: Disposition"); expect(z.text).toContain("nächste Prüfung:"); expect(z.text).not.toMatch(/^0/); }
    for (const z of gem) { expect(z.wort).toBe("Gemessen"); expect(z.text).toMatch(/ %/); expect(z.text).toContain("Quelle:"); expect(z.text).toContain("Umfang:"); expect(z.text).toMatch(/Stand: \d\d\.\d\d\.\d{4}|Stand: [^·]+/); }
  });
  it("source non lue : « nicht gelesen », tiret, aucune valeur 0 ; rien lu → chaque valeur « Unbekannt »", () => {
    const b = tafelBild({ verdikte: [], kopie: false, stand: null, quellen: {} });
    const a = artTafel(b);
    expect(a.zeilen.length).toBeGreaterThan(0);
    for (const z of a.zeilen) { expect(z.art).toBe("nicht_gemessen"); expect(z.text).toMatch(/^— \(/); expect(z.text).not.toMatch(/\b0 %/); }
  });
  it("estimée : ≈, Methode, Intervall s'il existe ; sans intervalle ce n'est pas un manque (A06-1) ; intervalle hors valeur = manque", () => {
    const mit = artZeile({ wert: 7.5, einheit: "Std.", art: "geschaetzt", methode: "Mittel der letzten Wochen", intervall: { unten: 6, oben: 9 } });
    expect(mit.wort).toBe("Geschätzt"); expect(mit.text).toBe("≈ 7,5 Std. (6–9) · Methode: Mittel der letzten Wochen · Intervall: 6–9"); expect(mit.vollstaendig).toBe(true);
    const ohne = artZeile({ wert: 7.5, einheit: "Std.", art: "geschaetzt", methode: "Mittel der letzten Wochen" });
    expect(ohne.text).toBe("≈ 7,5 Std. · Methode: Mittel der letzten Wochen · Intervall: nicht verfügbar"); expect(ohne.vollstaendig).toBe(true);
    const keine = artZeile({ wert: 7.5, einheit: "Std.", art: "geschaetzt" });
    expect(keine.vollstaendig).toBe(false); expect(keine.text).toContain("Methode: nicht gelesen"); expect(keine.text).toContain("es fehlt: Methode");
    expect(artZeile({ wert: 12, einheit: "Std.", art: "geschaetzt", methode: "m", intervall: { unten: 6, oben: 9 } }).fehlt).toContain("Wert liegt außerhalb des Intervalls");
  });
  it("prévue et simulée : ce que la nature exige ; ce qui manque est dit", () => {
    const p = artZeile({ wert: 80, einheit: "%", art: "prognose", horizont: "nächste Woche", berechnetAm: "2026-12-18", annahmen: ["Plan unverändert"] });
    expect(p.wort).toBe("Prognose"); expect(p.text).toContain("Horizont: nächste Woche"); expect(p.text).toContain("Annahmen: Plan unverändert");
    const s = artZeile({ wert: 16, einheit: "Std.", art: "simuliert", szenario: "Renfort akzeptiert", abhaengigkeiten: ["Bett", "Material"] });
    expect(s.wort).toBe("Simuliert"); expect(s.text).toBe("16 Std. (Simulation) · Szenario: Renfort akzeptiert · Abhängigkeiten: Bett; Material");
    const leer = artZeile({ wert: 16, einheit: "Std.", art: "simuliert" });
    expect(leer.vollstaendig).toBe(false); expect(leer.text).toContain("es fehlt: Szenario, Abhängigkeiten");
    expect(Object.values(ART_WORT)).toEqual(["Gemessen", "Geschätzt", "Prognose", "Simuliert", "Unbekannt"]);
  });
  it("gain de chaque mesure (T5) : Simuliert, Szenario, Abhängigkeiten ; un gain de 0 Std. calculé reste 0, un gain non lu est « Unbekannt »", () => {
    const gewinn = { gelesen: true, fenster: "heute und morgen (23.11.2026, 24.11.2026) · 16 Einsätze · 4 Orte", massnahmen: [
      { label: "1 Person mehr (300 SAS)", netto: 24, text: "x", verlagert: [], verworfen: false },
      { label: "1 Person mehr (100 SI)", netto: 0, text: "y", verlagert: [], verworfen: false },
      { label: "1 Person mehr (150 SA)", text: "z", verlagert: [], verworfen: false }] };
    const z = artTafel({ ...tafelBild(ECHT()), gewinn }).zeilen.filter((x) => x.key.startsWith("gewinn:"));
    expect(z.map((x) => x.art)).toEqual(["simuliert", "simuliert", "nicht_gemessen"]);
    expect(z[0].text).toBe("24 Std. (Simulation) · Szenario: nur diese Maßnahme auf dem gelesenen Plan, heute und morgen (23.11.2026, 24.11.2026) · 16 Einsätze · 4 Orte · Abhängigkeiten: 1 Person mehr (300 SAS): noch nicht bestätigt");
    expect(z[1].text).toMatch(/^0 Std\. \(Simulation\)/);
    expect(z[2].text).toMatch(/^— \(Gewinn nicht gelesen\)/);
    expect(artTafel({ ...tafelBild(ECHT()), gewinn: { gelesen: false, grund: "nicht gelesen: x" } }).zeilen.some((x) => x.key.startsWith("gewinn:"))).toBe(false);
  });
  it("à l'écran : « Art jedes Werts » avec une ligne par valeur ; aucune écriture appelée", () => {
    const b = { ...tafelBild(ECHT()), artAn: true };
    const html = r(h(TafelAnsicht, { bild: b }));
    expect(html).toContain("data-v2t-art=\"\"");
    expect((html.match(/data-v2t-art-zeile=/g) || []).length).toBe(b.prozente.length);
    expect(html).toContain("Art jedes Werts");
    const alt = r(h(TafelAnsicht, { bild: tafelBild(ECHT()) }));
    expect(alt).not.toContain("data-v2t-art");
  });
});

describe("③ règles d'écran sur les fichiers du lot", () => {
  it("pas de px (sauf 1px), pas de <select>, pas de lookbehind, pas d'écriture, pas de paie ni de projet", () => {
    for (const p of ["src/modules/v2/ansicht/tafelZusatz/artTafel.js", "src/modules/v2/ansicht/tafelZusatz/TafelZusatz.jsx"]) {
      const s = lies(p);
      expect(s.replace(/\b1px\b/g, "")).not.toMatch(/\d+px\b/);
      expect(s).not.toMatch(/<select/i);
      expect(s).not.toMatch(/\(\?<[=!]/);
      expect(s).not.toMatch(/\d\s?h\b["'` <]/);
      expect(s).not.toMatch(/supabase|\b(sSet|sDel|\.rpc\(|\.insert\(|\.upsert\()/);
    }
    const art = lies("src/modules/v2/ansicht/tafelZusatz/artTafel.js");
    expect(art).not.toMatch(/Projekt|Abwesen|Gehalt/);
  });
  it("aucun nom, ville ni id à l'écran de la scène AN", () => {
    const html = r(h(TafelAnsicht, { bild: { ...tafelBild(ECHT()), artAn: true } }));
    const art = html.slice(html.indexOf("data-v2t-art=\"\""));
    expect(art).not.toMatch(/engagementId|e\d+\b|undefined|NaN|null/);
  });
});
