// ============================================================
//  P-INNEN-WOCHE-BAU L4 · 20.12.2026 — banc de fix:planspiel_innen_sperren_1220 (host/innenSperrenLesen1220.js, innen.js, ansicht/wochenplan.jsx).
//  Pont et scène : ceux du banc de relevé scripts/c3-innen-releve-1220/releve.test.jsx (innenMotorBauen#lesen = ce que onZiel
//  ouvre, ansichtFuer = la vraie vue, renderToStaticMarkup ; scène KW 51 wocheKw51, chefin, heute 16.12.2026).
//   ① clé AUS : rien n'est lu ; le rendu de l'intérieur Wochenplan (3 profils) est identique À L'OCTET (toEqual) à la capture
//      faite sur la prod af681c95c5 AVANT le lot (fixtures/innen-sperren-1220.vorher.txt) ;
//   ② clé AN : state:antraege est lue, la Sperre de m1 est dans le modèle et à l'écran (« Abwesend », date TT.MM.JJJJ) ;
//   ③ PIÈGE : un motif inventé (grund, typ « krank », art) n'est NULLE PART — ni dans le DOM, ni dans les attributs, ni dans le modèle ;
//   ④ lecture tombée / absente → « nicht gelesen » (jamais 0) ; liste vide lue → « niemand abwesend » ;
//   ⑤ aucune écriture, seule state:antraege est lue ; non accordé / archivé / homonyme : pas une Sperre.
//  DONNÉES INVENTÉES.
// ============================================================
import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";

const gelesen = [], geschrieben = [];
let rohWert, leseFehler = false;
vi.mock("../../../../lib/storage.js", async (orig) => {
  const o = await orig();
  return {
    ...o,
    sGetStand: async (k, fb, ...rest) => {
      if (k === "state:antraege") { gelesen.push(k); if (leseFehler) return { wert: fb, gefallen: "x" }; return { wert: rohWert === undefined ? fb : JSON.parse(JSON.stringify(rohWert)), gefallen: null }; }
      return o.sGetStand(k, fb, ...rest);
    },
    sSet: async (k, ...rest) => { geschrieben.push(k); return o.sSet(k, ...rest); },
  };
});

const { innenQuellen } = await import("../innen.js");
const { innenMotorBauen } = await import("../innenMotor.jsx");
const { innenSperren1220 } = await import("../innenSperrenLesen1220.js");
const { ansichtFuer } = await import("../innenAnsichten.js");
const { wocheKw51 } = await import("../../lesen/innen/__tests__/_domaenen-hilfe.js");

const SCHALTER = "fix:planspiel_innen_sperren_1220";
const basisAn = (k) => !String(k).startsWith("concept:") && k !== "planspiel:innen_projekte_1218" && k !== "fix:planspiel_innen_meldungen_1220" && k !== "fix:planspiel_innen_grund_1222" && k !== "fix:planspiel_belege_heute_1222" && k !== "planspiel:innen_modell_1222";   // fusion prod e01dc77734 + P-INNEN-MELDUNGEN : la capture « vorher » date d'avant cette clé, elle reste hors de la carte
const AUS = (k) => k !== SCHALTER && basisAn(k);
const AN = (k) => basisAn(k);
const HEUTE = "2026-12-16";
const MA = [{ id: "m1", name: "Testperson 1" }, { id: "m2", name: "Testperson 2" }, { id: "m3", name: "Doppelname" }, { id: "m4", name: "Doppelname" }];
const MOTIV = "KUR-IN-BAD-TESTHEIM";
const ROH = () => [
  { id: "a1", mitarbeiterId: "m1", name: "Testperson 1", typ: "krank", status: "genehmigt", von: "2026-12-14", bis: "2026-12-15", grund: MOTIV, art: "Reha-Motiv", fileId: "AU-DATEI-GEHEIM", auVorhanden: true },
  { id: "a2", mitarbeiterId: "m2", typ: "urlaub", status: "beantragt", von: "2026-12-14", bis: "2026-12-18", grund: "BEANTRAGT-GRUND" },
  { id: "a3", mitarbeiterId: "m2", typ: "urlaub", status: "genehmigt", von: "2026-12-16", bis: "2026-12-16", deletedAt: "2026-12-17", grund: "ARCHIV-GRUND" },
  { id: "a4", name: "Testperson 2", typ: "abwesend", status: "genehmigt", von: "2026-12-17", grund: "NAMENS-GRUND" },
  { id: "a5", name: "Doppelname", typ: "urlaub", status: "genehmigt", von: "2026-12-15", grund: "HOMONYM-GRUND" },
  { id: "a6", mitarbeiterId: "m1", typ: "vorschuss", status: "genehmigt", von: "2026-12-16", betrag: 777, grund: "VORSCHUSS-GRUND" },
  { id: "a7", mitarbeiterId: "m2", typ: "urlaub", status: "genehmigt", von: "2027-01-04", bis: "2027-01-08", grund: "AUSSERHALB-GRUND" },
];

async function rendern(profil, an) {
  const quellen = innenQuellen({ karte: {}, schalter: {}, dossiers: { ketten: [] }, leitstand: { weeks: wocheKw51(), projekte: [] } }, { stammdatenMitarbeiter: MA, baustellenNamen: ["BS Nord"], an });
  const motor = innenMotorBauen({ app: { _innenQ: quellen, baustellen: null }, profil, heute: HEUTE, ansichtLaden: ansichtFuer, an });
  const r = await motor.lesen({ domaene: "wochenplan", ziel: null });
  const A = await ansichtFuer("wochenplan");
  const html = r && r.modell && A ? renderToStaticMarkup(React.createElement(A, { innen: r.modell, pfad: [{ titel: "Stadt", ziel: "stadt" }, { titel: "wochenplan" }], onZiel: () => {}, onZurueck: () => {}, nacht: true, thema: "dunkel", alle: [], onAlle: () => {} })) : "-";
  return { r, html };
}
const PROFILE = ["chefin", "einsatzleiter", "mitarbeiter"];
const FIX = path.resolve(__dirname, "fixtures/innen-sperren-1220.vorher.txt");

beforeEach(() => { gelesen.length = 0; geschrieben.length = 0; rohWert = ROH(); leseFehler = false; });

describe("① clé AUS : octet", () => {
  it("rendu identique à la capture de la prod af681c95c5 (3 profils), rien n'est lu", async () => {
    const out = [];
    for (const p of PROFILE) { const { r, html } = await rendern(p, AUS); out.push(p + "\n" + JSON.stringify(r) + "\n" + html); }
    const text = out.join("\n=====\n");
    if (process.env.SPERREN_CAPTURE) { fs.writeFileSync(process.env.SPERREN_CAPTURE, text); return; }
    expect(text).toEqual(fs.readFileSync(FIX, "utf8"));
    expect(gelesen).toEqual([]);
    expect(geschrieben).toEqual([]);
  });
});

describe("② clé AN : la source est lue", () => {
  it("chefin : la Sperre de m1 (14. et 15.12.2026) est au modèle et à l'écran, « Abwesend » seulement", async () => {
    const { r, html } = await rendern("chefin", AN);
    if (process.env.SPERREN_BILD) { fs.writeFileSync(`${process.env.SPERREN_BILD}/an.html`, html); fs.writeFileSync(`${process.env.SPERREN_BILD}/aus.html`, (await rendern("chefin", AUS)).html); gelesen.length = 1; }   // captures (scratchpad)
    expect(gelesen).toEqual(["state:antraege"]);
    const m = r.modell;
    expect(m.nichtGelesen.map((x) => x.id)).not.toContain("sperren");
    const sp = m.objekte.filter((o) => o.art === "sperre");
    expect(sp.map((o) => o.id).sort()).toEqual(["sperre:m1-2026-12-14", "sperre:m1-2026-12-15", "sperre:m2-2026-12-17"]);
    expect(sp.every((o) => o.zustandText === "Abwesend" && /^Abwesend am \d{2}\.\d{2}\.\d{4}$/.test(o.titel))).toBe(true);
    expect(html).toContain("<h4>Abwesend</h4>");
    expect(html).toContain("14.12.2026 · ");
    expect(html).toContain('data-z="abwesend">Abwesend</span>');
    const ohneCss = html.replace(/<style>[\s\S]*?<\/style>/g, "");   // la feuille de style existante (SPEZIAL_CSS) nomme data-z=gesperrt : un sélecteur, pas un contenu
    expect(ohneCss).not.toMatch(/gesperrt|Gesperrt|Sperren: nicht gelesen/);
    expect(html).toContain('data-art="eingeteilt_abwesend"');
    // la Schicht du lundi : m1 eingeteilt et abwesend
    const mo = m.objekte.find((o) => o.id === "schicht:0-0");
    expect(mo.werte.abwesend).toBe(1);
    expect("gesperrt" in mo.werte).toBe(false);
  });

  it("mitarbeiter : la règle du lecteur décide (aucun nom d'un autre)", async () => {
    const { html } = await rendern("mitarbeiter", AN);
    expect(html).not.toContain("Testperson 2");
  });
});

describe("③ PIÈGE : le motif inventé n'est nulle part", () => {
  it("ni grund, ni typ, ni art, ni fichier : DOM, attributs, modèle", async () => {
    for (const p of PROFILE) {
      const { r, html } = await rendern(p, AN);
      const tout = html + JSON.stringify(r);
      for (const x of [MOTIV, "Reha", "AU-DATEI", "BEANTRAGT-GRUND", "ARCHIV-GRUND", "NAMENS-GRUND", "HOMONYM-GRUND", "VORSCHUSS", "777", "AUSSERHALB"]) expect(tout, `${p} ${x}`).not.toContain(x);
      expect(html, p).not.toMatch(/krank|Krank|urlaub|Urlaub/);
      expect(JSON.stringify(((r.modell && r.modell.objekte) || []).filter((o) => o.art === "sperre")), p).not.toMatch(/krank|urlaub|grund/i);
    }
  });
});

describe("④ nicht gelesen ≠ 0", () => {
  it("lecture tombée → « Abwesend: nicht gelesen » ; valeur absente → idem ; liste vide lue → « niemand abwesend »", async () => {
    leseFehler = true;
    let { r, html } = await rendern("chefin", AN);
    expect(r.modell.nichtGelesen.map((x) => x.id)).toContain("sperren");
    expect(html).toContain("Abwesend: nicht gelesen");
    expect(html).not.toContain("Sperren: nicht gelesen");
    expect(html).not.toContain("niemand abwesend");
    leseFehler = false; rohWert = undefined;
    ({ r, html } = await rendern("chefin", AN));
    expect(r.modell.nichtGelesen.map((x) => x.id)).toContain("sperren");
    rohWert = [];
    ({ r, html } = await rendern("chefin", AN));
    expect(r.modell.nichtGelesen.map((x) => x.id)).not.toContain("sperren");
    expect(html).toContain("niemand abwesend");
  });
});

describe("⑤ lecture pure", () => {
  it("aucune écriture ; la source n'importe ni paie ni dépôt ; règle : accordé, non archivé, nom unique, semaines du plan", async () => {
    await rendern("chefin", AN);
    expect(geschrieben).toEqual([]);
    const src = fs.readFileSync(path.resolve(__dirname, "../innenSperrenLesen1220.js"), "utf8");
    const imp = [...src.matchAll(/(?:from\s+|import\()"([^"]+)"/g)].map((x) => x[1]);
    expect(imp).toEqual(["../../abwesenheit/regeln.js", "../lesen/innen/_schichten.js", "../lesen/innen/kw.js", "../lesen/innen/_innen.js", "../../../lib/storage.js"]);
    expect(src).not.toMatch(/sSet\(|rpc\(|supabase\./);
    const { sperrenAufbereiten } = await import("../innenSperrenLesen1220.js");
    expect(sperrenAufbereiten(ROH(), { weeks: wocheKw51(), mitarbeiter: MA })).toEqual([
      { maId: "m1", datum: "2026-12-14" }, { maId: "m1", datum: "2026-12-15" }, { maId: "m2", datum: "2026-12-17" }]);
    expect(sperrenAufbereiten(null)).toBe(null);
    expect(sperrenAufbereiten({ antraege: [] })).toBe(null);
  });

  it("un autre domaine n'est pas touché par la clé AN", async () => {
    const { innenSperren1220, sperrenModell1220 } = await import("../innenSperrenLesen1220.js");
    const q = { weeks: [] };
    expect(await innenSperren1220("baustelle", q, { an: AN, rechte: ["plan"] })).toBe(q);
    expect(await innenSperren1220("wochenplan", q, { an: AN, rechte: [] })).toBe(q);
    const m = { objekte: [] };
    expect(sperrenModell1220("mitarbeiter", m, { an: AN })).toBe(m);
    expect(gelesen).toEqual([]);
  });
});

describe("⑥ Fahrgemeinschaft et Unterkunft : l'absence arrive jusqu'aux Schichten", () => {
  const S = [{ ma: "m1", datum: "2026-12-15", baustelle: "b1", abwesend: null }, { ma: "m1", datum: "2026-12-16", baustelle: "b1", abwesend: null }, { ma: null, datum: "2026-12-15", abwesend: null }];
  const Q = () => ({ weeks: wocheKw51(), mitarbeiter: MA, schichten: S.map((x) => ({ ...x })) });
  for (const d of ["fahrgemeinschaft", "unterkunft"]) it(`${d} : clé AN et Wochenplan ouvert → vrai ou faux, sans motif ni liste de Sperren`, async () => {
    const r = await innenSperren1220(d, Q(), { an: AN, rechte: ["plan"] });
    expect(r.schichten.map((s) => s.abwesend)).toEqual([true, false, null]);
    expect(r.sperren).toBeUndefined(); expect(JSON.stringify(r)).not.toMatch(/KUR-IN|Reha|krank/);
  });
  it("clé AUS, Wochenplan fermé à ce profil, lecture tombée, autre domaine : les sources telles quelles", async () => {
    const q = Q();
    expect(await innenSperren1220("fahrgemeinschaft", q, { an: AUS, rechte: ["plan"] })).toBe(q);
    expect(await innenSperren1220("fahrgemeinschaft", q, { an: AN, rechte: ["fahrgemeinschaft"] })).toBe(q);
    expect(await innenSperren1220("kraftstoff", q, { an: AN, rechte: ["plan"] })).toBe(q); expect(gelesen).toEqual([]);
    leseFehler = true; expect(await innenSperren1220("fahrgemeinschaft", q, { an: AN, rechte: ["plan"] })).toBe(q);
    expect(geschrieben).toEqual([]);
  });
});
