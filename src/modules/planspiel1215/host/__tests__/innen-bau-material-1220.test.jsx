// ============================================================
//  P-INNEN-WOCHE-BAU L5 · 20.12.2026 — banc de fix:planspiel_innen_bau_material_1220 (host/innenBauMaterial1220.js, innen.js).
//  Pont et scène : ceux du banc de relevé scripts/c3-innen-releve-1220/releve.test.jsx (innenMotorBauen#lesen, ansichtFuer,
//  renderToStaticMarkup ; scène KW 51 wocheKw51 + du matériel inventé dans les Kästen, heute 16.12.2026).
//   ① clé AUS : rendu de l'intérieur Baustelle (3 profils) identique À L'OCTET (toEqual) à la capture de la prod af681c95c5 faite
//      AVANT le lot (fixtures/innen-bau-material-1220.vorher.txt) ;
//   ② clé AN : material et lager sont lus (depuis block.mat du Wochenplan), au modèle et à l'écran ;
//   ③ PIÈGE : un prix / montant / standort inventé n'est NULLE PART (DOM, attributs, modèle) ;
//   ④ weeks absent → « nicht gelesen » ; semaines sans matériel → liste vide lue (pas « nicht gelesen ») ;
//   ⑤ module pur : aucun import réseau, aucune paie ; liste blanche ; jour storniert et ligne vide exclus.
//  DONNÉES INVENTÉES.
// ============================================================
import React from "react";
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { innenQuellen } from "../innen.js";
import { innenMotorBauen } from "../innenMotor.jsx";
import { ansichtFuer } from "../innenAnsichten.js";
import { wocheKw51 } from "../../lesen/innen/__tests__/_domaenen-hilfe.js";

const SCHALTER = "fix:planspiel_innen_bau_material_1220";
const basisAn = (k) => !String(k).startsWith("concept:") && k !== "planspiel:innen_projekte_1218" && k !== "fix:planspiel_innen_meldungen_1220" && k !== "fix:planspiel_innen_grund_1222" && k !== "fix:planspiel_belege_heute_1222" && k !== "planspiel:innen_modell_1222";   // fusion prod e01dc77734 + P-INNEN-MELDUNGEN : la capture « vorher » date d'avant cette clé, elle reste hors de la carte
const AUS = (k) => k !== SCHALTER && basisAn(k);
const AN = (k) => basisAn(k);
const HEUTE = "2026-12-16";
const MA = [{ id: "m1", name: "Testperson 1" }, { id: "m2", name: "Testperson 2" }];
const FALLE = ["PREIS-GEHEIM", "999.99", "999,99", "4711", "BETRAG-GEHEIM", "Geheimlager", "WERT-GEHEIM", "KOSTEN-GEHEIM", "€", "EUR"];

/** La scène du relevé + du matériel dans les Kästen (forme de App.jsx : block.mat = [{ tag, artikelId, name, menge, einheit, status, standort }]). */
function szene({ mitMat = true } = {}) {
  const w = wocheKw51();
  if (mitMat) {
    w[0].blocks[0].mat = [
      { tag: 0, artikelId: "art-1", name: "Absperrbake", menge: "12", einheit: "Stk", status: "bestellt", standort: "Geheimlager", preis: 999.99, ek: "4711", vk: "PREIS-GEHEIM", betrag: "BETRAG-GEHEIM", wert: "WERT-GEHEIM", kosten: "KOSTEN-GEHEIM" },
      { tag: 1, artikelId: "", name: "Kabelbinder", menge: "2,5", einheit: "kg", preis: "PREIS-GEHEIM €" },
      { tag: 2, artikelId: "", name: "", menge: "", status: "", standort: "" },
    ];
    w[0].blocks[1].mat = [{ tag: 3, artikelId: "art-2", name: "Storno-Material", menge: "1", einheit: "Stk", preis: 999.99 }];
  }
  return w;
}

async function rendern(profil, an, { weeks = szene() } = {}) {
  const quellen = innenQuellen({ karte: {}, schalter: {}, dossiers: { ketten: [] }, leitstand: weeks ? { weeks, projekte: [] } : null }, { stammdatenMitarbeiter: MA, baustellenNamen: ["BS Nord"], an });
  const bau = quellen.baustellen ? quellen.baustellen[0].id : "BS Nord";
  const motor = innenMotorBauen({ app: { _innenQ: quellen, baustellen: null }, profil, heute: HEUTE, ansichtLaden: ansichtFuer, an });
  const r = await motor.lesen({ domaene: "baustelle", ziel: bau });
  const A = await ansichtFuer("baustelle");
  const html = r && r.modell && A ? renderToStaticMarkup(React.createElement(A, { innen: r.modell, pfad: [{ titel: "Stadt", ziel: "stadt" }, { titel: "baustelle" }], onZiel: () => {}, onZurueck: () => {}, nacht: true, thema: "dunkel", alle: [], onAlle: () => {} })) : "-";
  return { r, html };
}
const PROFILE = ["chefin", "einsatzleiter", "mitarbeiter"];
const FIX = path.resolve(__dirname, "fixtures/innen-bau-material-1220.vorher.txt");
const ng = (r) => ((r && r.modell && r.modell.nichtGelesen) || []).map((x) => x.id);

describe("① clé AUS : octet", () => {
  it("rendu identique à la capture de la prod af681c95c5 (3 profils)", async () => {
    const out = [];
    for (const p of PROFILE) { const { r, html } = await rendern(p, AUS); out.push(p + "\n" + JSON.stringify(r) + "\n" + html); }
    const text = out.join("\n=====\n").replace(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z/g, "<ZEIT>");   // l'heure de lecture des AUTRES sources (quellenAm) : seul champ neutralisé
    if (process.env.MATERIAL_CAPTURE) { fs.writeFileSync(process.env.MATERIAL_CAPTURE, text); return; }
    expect(text).toEqual(fs.readFileSync(FIX, "utf8"));
  });
});

describe("② clé AN : la source est lue", () => {
  it("chefin : material et lager au modèle et à l'écran", async () => {
    const { r, html } = await rendern("chefin", AN);
    if (process.env.MATERIAL_BILD) { fs.writeFileSync(`${process.env.MATERIAL_BILD}/an.html`, html); fs.writeFileSync(`${process.env.MATERIAL_BILD}/aus.html`, (await rendern("chefin", AUS)).html); }
    expect(ng(r)).not.toContain("material");
    expect(ng(r)).not.toContain("lager");
    const S = r.modell.objekte ? JSON.stringify(r.modell) : "";
    expect(S).toContain("Absperrbake");
    expect(S).toContain("Kabelbinder");
    expect(html).toContain("Absperrbake");
    expect(html).toContain("12 Stk");
    expect(html).toContain("2,5 kg");
    expect(html).toContain("Lager");
    expect(html).not.toContain("Storno-Material");
  });
});

describe("③ PIÈGE : aucun prix, aucun montant", () => {
  it("prix, montant, standort inventés : absents du DOM, des attributs et du modèle (3 profils)", async () => {
    for (const p of PROFILE) {
      const { r, html } = await rendern(p, AN);
      const tout = html + JSON.stringify(r);
      for (const x of FALLE) expect(tout, `${p} ${x}`).not.toContain(x);
      expect(tout, p).not.toMatch(/preis|betrag|kosten|"ek"|"vk"|"wert"|standort/i);
    }
  });
});

describe("④ nicht gelesen ≠ 0", () => {
  it("sans semaines : material / lager « nicht gelesen » ; semaines sans matériel : liste vide lue", async () => {
    let { r } = await rendern("chefin", AN, { weeks: null });
    expect(ng(r)).toEqual(expect.arrayContaining(["material", "lager"]));
    ({ r } = await rendern("chefin", AN, { weeks: szene({ mitMat: false }) }));
    expect(ng(r)).not.toContain("material");
    expect(ng(r)).not.toContain("lager");
  });
});

describe("⑤ module pur, liste blanche", () => {
  it("imports nommés ; sortie = champs permis seulement ; storniert et ligne vide exclus ; autre domaine intact", async () => {
    const src = fs.readFileSync(path.resolve(__dirname, "../innenBauMaterial1220.js"), "utf8");
    expect([...src.matchAll(/(?:from\s+|import\()"([^"]+)"/g)].map((x) => x[1])).toEqual(["../lesen/innen/kw.js", "../lesen/innen/_innen.js"]);
    const { materialAusWeeks, innenBauMaterial1220 } = await import("../innenBauMaterial1220.js");
    const r = materialAusWeeks(szene(), { baustellen: [{ id: "bau-n", name: "BS Nord" }] });
    expect(r).toEqual({
      material: [
        { baustelle: "bau-n", datum: "2026-12-14", kasten: 0, artikel: "art-1", text: "Absperrbake", menge: "12", einheit: "Stk" },
        { baustelle: "bau-n", datum: "2026-12-15", kasten: 0, artikel: null, text: "Kabelbinder", menge: "2.5", einheit: "kg" },
      ],
      lager: [{ id: "art-1", name: "Absperrbake" }],
    });
    expect(materialAusWeeks(null)).toBe(null);
    const q = { weeks: szene() };
    expect(innenBauMaterial1220("wochenplan", q, { an: AN })).toBe(q);
    expect(innenBauMaterial1220("baustelle", q, { an: AUS })).toBe(q);
  });
});
