// ============================================================
//  K-CONCEPT-TAFEL T2 (compte 3, 20.12.2026) — concept 6.7 l.460, clé concept:v2_distinkt_klick_1220 (AUS).
//  « 8 Std. menacées · 2 causes · 0 Std. rétablie par une seule intervention · 8 Std. si les deux sont levées ». Au clic, les deux
//  responsables voient les MÊMES vacations.
//  ① AUS = octet : tafelBild et le HTML de TafelAnsicht gardent les empreintes de la base 437ee538df (relevées AVANT le lot,
//    UTC et Europe/Berlin, 3 sources × 2 jeux d'options) ; le composant COMPLET V2Tafel aussi (4 cartes × 4 profils) ; la clé
//    ne se lit « an » que pour « an » ; sur la copie 17.2 (echte_daten AUS) rien n'est calculé même clé AN. Hôtes : lignes
//    COMPLÉTÉES seulement (aucune ajoutée, banc datum-anzeige-1219).
//  ② AN : la phrase de 6.7, la liste de chaque service, les mêmes libellés d'un service à l'autre, « nicht geprüft » pour un
//    domaine non jugé, « nicht gelesen » sans Einsatz ; aucun id, aucune Baustelle, TT.MM.JJJJ, « Std. ».
//  ③ règles d'écran sur les fichiers du lot.
// ============================================================
import { vorMa3Tafel } from "../../../../../__tests__/_ma3-nicht-gelesen-1223.js"; import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { execFileSync } from "node:child_process";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../../lib/akteurKarte.js";
import { tafelBild } from "../../tafel/tafelWelt.js";
import { TafelAnsicht, V2Tafel } from "../../tafel/V2Tafel.jsx";
import { ZusatzTeile } from "../TafelZusatz.jsx";
import { V2_DISTINKT_KLICK, distinktKlickAn, distinktKlick, einsatzZeit, DIENST_JE_DOMAENE } from "../distinktKlick.js";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "../../lage/kopie.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const sha = (x) => createHash("sha256").update(typeof x === "string" ? x : JSON.stringify(x)).digest("hex").slice(0, 16);
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); });
const basis = (p) => execFileSync("git", ["show", `437ee538df:${p}`], { cwd: WURZEL, maxBuffer: 1 << 26 }).toString("utf8");
const mitKlick = (q) => ({ ...tafelBild(q), distinkt: distinktKlick(q.verdikte) });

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
      for (const extra of [{}, { klick: true }, { klick: "an" }]) {   // une option inconnue de tafelBild ne change rien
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
  it("hôtes V2Tafel.jsx et tafelWelt.js : même nombre de lignes que la base, seules des lignes COMPLÉTÉES", () => {
    for (const p of ["src/modules/v2/ansicht/tafel/V2Tafel.jsx", "src/modules/v2/ansicht/tafel/tafelWelt.js"]) {
      const neu = lies(p).split("\n").map(vorMa3Tafel), alt = basis(p).split("\n");
      expect(neu.length, p).toBe(alt.length);
      const anders = neu.map((l, i) => (l === alt[i] ? null : i)).filter((i) => i != null);
      // C2-VITESSE (perf:app_tempo_1223) : UNE ligne nommée, `stand` passe par useLaufRuhig (AUS : le même objet)
      const ruhig = (i) => neu[i].replace("useLaufRuhig(useAppStand(), heuteIso())", "useAppStand()") === alt[i];
      for (const i of anders) if (!/return <TafelAnsicht bild=/.test(alt[i]) && !ruhig(i)) expect(neu[i].startsWith(alt[i]), `${p}:${i + 1}`).toBe(true);
    }
    const s = lies("src/modules/v2/ansicht/tafel/V2Tafel.jsx");
    expect(s).toContain("tafelBild(quelle, { ...(umfang54 ? { luecke, umfang54 } : { luecke }), ...(quellenFrische ? { quellenFrische } : {}) })");   // banc audit06-1219
    expect(s).toMatch(/const zusatz = useTafelZusatz\(\{ quelle, stand, an, leser \}\);/);
    expect(s).toMatch(/return <TafelAnsicht bild=\{zusatz \? \{ \.\.\.bild, \.\.\.zusatz \} : bild\} \/>;/);
    expect(s).toMatch(/: null\}<ZusatzTeile b=\{b\} \/>/);
    const z = lies("src/modules/v2/ansicht/tafelZusatz/TafelZusatz.jsx");
    expect(z).toMatch(/klick && quelle && !quelle\.kopie \? distinktKlick\(quelle\.verdikte\) : null/);
    expect(r(h(ZusatzTeile, { b: tafelBild(Q.kopie()) }))).toBe("");
  });
  it("composant COMPLET V2Tafel : clé T2 absente, « aus », « AN », « an » = empreinte de la base (copie : rien calculé ; réel sans plan : « nicht gelesen » seulement si AN)", () => {
    const K = { leer: {}, tafel: { "concept:v2_ecran_tafel_1219": "an", "concept:v2_chiffres_1219": "an" },
      alle: { "concept:v2_ecran_tafel_1219": "an", "concept:v2_chiffres_1219": "an", "concept:v2_wahrheit06_1219": "an", "concept:v2_audit54_1219": "an", "fix:v2_tafel_quellen_frische_1219": "an", "fix:datum_anzeige_1219": "an" } };
    const VOLL = { leer: "70f5c506b33932fd", tafel: "70f5c506b33932fd", alle: "0c31b07a902352f2" };   // relevées sur la base (copie)
    for (const [k, karte] of Object.entries(K)) for (const d of ["chefin", "disposition", "mitarbeiter", null]) for (const w of [undefined, "aus", "AN", "an"]) {
      schalterLeserSetzen(() => (w === undefined ? karte : { ...karte, [V2_DISTINKT_KLICK]: w })); akteurLeserSetzen(() => (d ? { drole: d } : null));
      expect(sha(r(h(V2Tafel)))).toBe(VOLL[k]);
    }
  });
});

describe("② clé AN = l'exigence 6.7 l.460", () => {
  it("deux services sur les mêmes Einsätze : la phrase de 6.7, et les MÊMES libellés dans chaque liste", () => {
    const b = mitKlick(Q.echt());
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
    const html = r(h(TafelAnsicht, { bild: mitKlick(Q.echt()) }));
    expect(html).toContain('data-v2t-distinkt="gelesen"');
    expect((html.match(/data-v2t-dienst="/g) || []).length).toBe(3);
    expect((html.match(/<details><summary>/g) || []).length).toBe(3);
    expect(html).toContain("<summary>Fuhrpark · Fahrzeug · 8 Std. · 1 Einsatz</summary>");
    expect(html).toContain("Dieselben Einsätze für mehrere Dienste: Einsatz 1 · 14.12.2026, 22:00–06:00 Uhr · Einsatz 2 · 14.12.2026, 22:00–06:00 Uhr");
  });
  it("verdicts de la copie 17.2 (Personal seul jugé ; à l'écran la copie ne calcule rien) : 8 Std., Disposition, les autres domaines « nicht geprüft », jamais 0", () => {
    const d = distinktKlick(Q.kopie().verdikte);
    expect(d.text).toBe("8 Std. bedroht · 1 Ursache · 8 Std. durch eine einzelne Maßnahme · 8 Std., wenn alle behoben sind · 2 Einsätze gelesen");
    expect(d.dienste.map((x) => x.dienst)).toEqual(["Disposition"]);
    expect(d.nichtGeprueft).toEqual(["Fahrzeug", "Unterkunft", "Material"]);
    expect(r(h(TafelAnsicht, { bild: mitKlick(Q.kopie()) }))).toContain("nicht geprüft: Fahrzeug, Unterkunft, Material");
  });
  it("aucun Einsatz lu : « nicht gelesen » ; rien de bloqué : « 0 Std. bedroht » (mesuré)", () => {
    expect(distinktKlick(Q.leer().verdikte)).toEqual({ gelesen: false, text: "Bedrohte Stunden: nicht gelesen", niveau: null, dienste: [], gemeinsam: [], nichtGeprueft: [] });
    const ok = kopieVerdikte().map((v) => ({ ...v, zustand: "bereit", domaenen: { personal: "bereit" } }));
    const d = distinktKlick(ok);
    expect(d.text).toBe("0 Std. bedroht · 2 Einsätze gelesen");
    expect(d.dienste).toEqual([]);
  });
  it("aucun id technique, aucune Baustelle, TT.MM.JJJJ, « Std. »", () => {
    const html = r(h(TafelAnsicht, { bild: mitKlick(Q.echt()) }));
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
    for (const p of ["src/modules/v2/ansicht/tafelZusatz/distinktKlick.js", "src/modules/v2/ansicht/tafelZusatz/TafelZusatz.jsx", "src/modules/v2/ansicht/tafel/V2Tafel.jsx", "src/modules/v2/ansicht/tafel/tafelWelt.js"]) {
      const s = lies(p);
      expect(s.replace(/\b1px\b/g, "")).not.toMatch(/\d+px\b/);
      expect(s).not.toMatch(/<select/i);
      expect(s).not.toMatch(/\(\?<[=!]/);
      expect(s).not.toMatch(/\d\s?h\b["'` <]/);
      expect(s).not.toMatch(/supabase|\b(sSet|sDel|\.rpc\(|\.insert\(|\.upsert\()/);
    }
  });
});
