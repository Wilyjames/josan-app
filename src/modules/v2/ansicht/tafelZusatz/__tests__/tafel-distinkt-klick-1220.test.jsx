// ============================================================
//  K-CONCEPT-TAFEL T2 (compte 3, 20.12.2026) — concept 6.7 l.460, clé concept:v2_distinkt_klick_1220 (AUS).
//  « 8 Std. menacées · 2 causes · 0 Std. rétablie par une seule intervention · 8 Std. si les deux sont levées ». Au clic, les deux
//  responsables voient les MÊMES vacations.
//  ① AUS = octet : tafelBild et le HTML de TafelAnsicht gardent les empreintes de la base 437ee538df (relevées AVANT le lot,
//    UTC et Europe/Berlin, 3 sources × 2 jeux d'options) ; la clé ne se lit « an » que pour la chaîne exacte « an ».
//  ② AN : la phrase de 6.7, la liste de chaque service, les mêmes libellés d'un service à l'autre, « nicht geprüft » pour un
//    domaine non jugé, « nicht gelesen » sans Einsatz ; aucun id, aucune Baustelle, TT.MM.JJJJ, « Std. ».
//  ③ règles d'écran sur les fichiers du lot.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { tafelBild } from "../../tafel/tafelWelt.js";
import { TafelAnsicht } from "../../tafel/V2Tafel.jsx";
import { V2_DISTINKT_KLICK, distinktKlickAn, distinktKlick, einsatzZeit, DIENST_JE_DOMAENE } from "../distinktKlick.js";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "../../lage/kopie.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const sha = (x) => createHash("sha256").update(typeof x === "string" ? x : JSON.stringify(x)).digest("hex").slice(0, 16);
afterEach(() => schalterLeserSetzen(null));

const DOM = [{ personal: "nicht_moeglich", fahrzeug: "nicht_moeglich", bett: "bereit" }, { personal: "nicht_moeglich", material: "nicht_moeglich" }];
const Q = {
  kopie: () => ({ verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, stand: KOPIE_STAND, quellen: {} }),
  echt: () => ({ verdikte: kopieVerdikte().map((v, i) => ({ ...v, engagementId: `e${i}`, domaenen: DOM[i % 2] })), kopie: false, jetzt: KOPIE_JETZT, stand: KOPIE_STAND, quellen: {}, gelesenAm: KOPIE_JETZT - 2 }),
  leer: () => ({ verdikte: [], kopie: false, stand: null, quellen: {}, gelesenAm: null }),
};
const O = { aus: {}, alle: { luecke: true, umfang54: true, quellenFrische: true } };
// empreintes relevées sur la base 437ee538df (tafelWelt.js / V2Tafel.jsx SANS ce lot), identiques en UTC et Europe/Berlin
const BASIS = {
  "kopie/aus": { bild: "8d9b99e29799815c", html: "70f5c506b33932fd" },
  "kopie/alle": { bild: "48fe85421238cd89", html: "0c31b07a902352f2" },
  "echt/aus": { bild: "c9d657131ff2aa09", html: "da996a19f493fe76" },
  "echt/alle": { bild: "d70c3d1ed899987a", html: "f35dfd5c808db9c9" },
  "leer/aus": { bild: "1f87f3398a52d2fe", html: "93867de5b6df0417" },
  "leer/alle": { bild: "29456726626ad56a", html: "4714ec62bc41517e" },
};

describe("① clé AUS = à l'octet", () => {
  for (const [q, quelle] of Object.entries(Q)) for (const [o, opt] of Object.entries(O)) {
    it(`${q}/${o} : données et HTML = base ; option absente ou klick:false`, () => {
      for (const extra of [{}, { klick: false }, { klick: "an" }, { klick: 1 }]) {
        const b = tafelBild(quelle(), { ...opt, ...extra });
        expect(b).not.toHaveProperty("distinkt");
        expect(sha(b)).toBe(BASIS[`${q}/${o}`].bild);
        const html = r(h(TafelAnsicht, { bild: b }));
        expect(sha(html)).toBe(BASIS[`${q}/${o}`].html);
        expect(html).not.toMatch(/data-v2t-distinkt/);
      }
    });
  }
  it("la clé ne se lit « an » que pour la chaîne exacte « an »", () => {
    expect(V2_DISTINKT_KLICK).toBe("concept:v2_distinkt_klick_1220");
    expect(distinktKlickAn()).toBe(false);
    for (const w of [undefined, "aus", "AN", "true", true, 1, ""]) {
      schalterLeserSetzen(() => ({ [V2_DISTINKT_KLICK]: w }));
      expect(distinktKlickAn()).toBe(false);
    }
    schalterLeserSetzen(() => ({ [V2_DISTINKT_KLICK]: "an" }));
    expect(distinktKlickAn()).toBe(true);
    schalterLeserSetzen(() => { throw new Error("Karte kaputt"); });
    expect(distinktKlickAn()).toBe(false);
  });
  it("V2Tafel.jsx : l'option n'est passée que si la clé est AN ; rien d'autre ne change", () => {
    const s = lies("src/modules/v2/ansicht/tafel/V2Tafel.jsx");
    expect(s).toMatch(/const klick = distinktKlickAn\(\);/);
    expect(s).toMatch(/\.\.\.\(klick \? \{ klick \} : \{\}\)/);
    expect(s).toMatch(/\{b\.distinkt \? <DistinktTeil d=\{b\.distinkt\} \/> : null\}/);
    expect(lies("src/modules/v2/ansicht/tafel/tafelWelt.js")).toMatch(/const extraKlick = klick === true \? \{ distinkt: distinktKlick\(verdikte\) \} : \{\};/);
  });
});

describe("② clé AN = l'exigence 6.7 l.460", () => {
  it("deux services sur les mêmes Einsätze : la phrase de 6.7, et les MÊMES libellés dans chaque liste", () => {
    const b = tafelBild(Q.echt(), { klick: true });
    const d = b.distinkt;
    expect(d.gelesen).toBe(true);
    expect(d.text).toBe("16 Std. bedroht · 3 Ursachen · 0 Std. durch eine einzelne Maßnahme · 16 Std., wenn alle behoben sind · 2 Einsätze gelesen");
    expect(d.dienste.map((x) => [x.dienst, x.ursache, x.stunden])).toEqual([["Disposition", "Personal", "16 Std."], ["Fuhrpark", "Fahrzeug", "8 Std."], ["Material", "Material", "8 Std."]]);
    const E1 = "Einsatz 1 · 14.12.2026, 22:00–06:00 Uhr", E2 = "Einsatz 2 · 14.12.2026, 22:00–06:00 Uhr";
    expect(d.dienste[0].einsaetze).toEqual([E1, E2]);
    expect(d.dienste[1].einsaetze).toEqual([E2]);
    expect(d.dienste[2].einsaetze).toEqual([E1]);
    expect(d.gemeinsam).toEqual([E1, E2]);
    for (const x of d.dienste.slice(1)) for (const e of x.einsaetze) expect(d.dienste[0].einsaetze).toContain(e);   // le même libellé chez Disposition
    expect(d.nichtGeprueft).toEqual([]);
    const { distinkt, ...rest } = b;
    expect(rest).toEqual(tafelBild(Q.echt()));   // le reste du tableau ne bouge pas
  });
  it("HTML : un <details> par service (le clic), les mêmes libellés, la liste commune", () => {
    const html = r(h(TafelAnsicht, { bild: tafelBild(Q.echt(), { klick: true }) }));
    expect(html).toContain('data-v2t-distinkt="gelesen"');
    expect((html.match(/data-v2t-dienst="/g) || []).length).toBe(3);
    expect((html.match(/<details><summary>/g) || []).length).toBe(3);
    expect(html).toContain("<summary>Fuhrpark · Fahrzeug · 8 Std. · 1 Einsatz</summary>");
    expect(html).toContain("Dieselben Einsätze für mehrere Dienste: Einsatz 1 · 14.12.2026, 22:00–06:00 Uhr · Einsatz 2 · 14.12.2026, 22:00–06:00 Uhr");
  });
  it("copie 17.2 (Personal seul jugé) : 8 Std., Disposition, les autres domaines « nicht geprüft », jamais 0", () => {
    const d = tafelBild(Q.kopie(), { klick: true }).distinkt;
    expect(d.text).toBe("8 Std. bedroht · 1 Ursache · 8 Std. durch eine einzelne Maßnahme · 8 Std., wenn alle behoben sind · 2 Einsätze gelesen");
    expect(d.dienste.map((x) => x.dienst)).toEqual(["Disposition"]);
    expect(d.nichtGeprueft).toEqual(["Fahrzeug", "Unterkunft", "Material"]);
    expect(r(h(TafelAnsicht, { bild: tafelBild(Q.kopie(), { klick: true }) }))).toContain("nicht geprüft: Fahrzeug, Unterkunft, Material");
  });
  it("aucun Einsatz lu : « nicht gelesen » ; rien de bloqué : « 0 Std. bedroht » (mesuré)", () => {
    expect(tafelBild(Q.leer(), { klick: true }).distinkt).toEqual({ gelesen: false, text: "Bedrohte Stunden: nicht gelesen", niveau: null, dienste: [], gemeinsam: [], nichtGeprueft: [] });
    const ok = kopieVerdikte().map((v) => ({ ...v, zustand: "bereit", domaenen: { personal: "bereit" } }));
    const d = distinktKlick(ok);
    expect(d.text).toBe("0 Std. bedroht · 2 Einsätze gelesen");
    expect(d.dienste).toEqual([]);
  });
  it("aucun id technique, aucune Baustelle, TT.MM.JJJJ, « Std. »", () => {
    const html = r(h(TafelAnsicht, { bild: tafelBild(Q.echt(), { klick: true }) }));
    const teil = html.slice(html.indexOf("data-v2t-distinkt"), html.indexOf("Wie belastbar"));
    for (const v of Q.echt().verdikte) { expect(teil).not.toContain(v.id); expect(teil).not.toContain(v.kurz); expect(teil).not.toContain(v.engagementId); }
    expect(teil).not.toMatch(/Baustelle|\bA\b|\bB\b/);
    expect(teil).not.toMatch(/\d h\b/);
    expect(teil).toMatch(/\b\d{2}\.\d{2}\.\d{4}\b/);
    expect(einsatzZeit({ von: KOPIE_JETZT, bis: KOPIE_JETZT + 60 })).toBe("14.12.2026, 18:00–19:00 Uhr");
    expect(Object.keys(DIENST_JE_DOMAENE)).toEqual(["personal", "fahrzeug", "bett", "material"]);
  });
});

describe("③ règles d'écran sur les fichiers du lot", () => {
  it("pas de px (sauf 1px), pas de <select>, pas de lookbehind", () => {
    for (const p of ["src/modules/v2/ansicht/tafelZusatz/distinktKlick.js", "src/modules/v2/ansicht/tafel/V2Tafel.jsx", "src/modules/v2/ansicht/tafel/tafelWelt.js"]) {
      const s = lies(p);
      expect(s.replace(/\b1px\b/g, "")).not.toMatch(/\d+px\b/);
      expect(s).not.toMatch(/<select/i);
      expect(s).not.toMatch(/\(\?<[=!]/);
      expect(s).not.toMatch(/\d\s?h\b["'` <]/);
      expect(s).not.toMatch(/supabase|\b(sSet|sDel|\.rpc\(|\.insert\(|\.upsert\()/);
    }
  });
});
