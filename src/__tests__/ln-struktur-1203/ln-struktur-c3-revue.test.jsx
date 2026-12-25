// ============================================================
//  M9 (03.12) LN-STRUKTUR C-3 — REVUE M3 (GO avec remarques) : les quatre retouches d'avant l'allumage.
//   ① l'Eingang monté dans « Zu prüfen » = la semaine seule (les autres semaines : retirées, comptées, lien → Postfach) ;
//   ② pendant le chargement, aucune pastille dans la bande (jamais les chiffres de la semaine d'avant) ;
//   ③ un jour « akzeptiert » sans rec accepté reste dans « Zu prüfen » (« Entscheidung fehlt ») — rien ne disparaît ;
//   ④ perf : listes stables d'un calcul à l'autre (useMemo tient), la clé de semaine calculée une fois.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { zuPruefenFile, ausDateien, ohneDateien, entscheidungFehlt } from "../../modules/ln/lnStruktur.js";
import LnStrukturSicht from "../../modules/ln/components/LnStrukturSicht.jsx";

const lmv = () => readFileSync("src/modules/ln/components/LnManagementView.jsx", "utf8");

describe("① Eingang de « Zu prüfen » = la semaine seule", () => {
  it("un dossier d'une autre semaine : hors file, gardé à part, et retiré de l'Eingang monté", () => {
    const d1 = { id: "d1", fileId: "f1", w: "2026-W49" }, d2 = { id: "d2", fileId: "f2", w: "2026-W47" };
    const f = zuPruefenFile({ dossiers: [d1, d2], inWoche: (d) => d.w === "2026-W49" });
    expect(f.dossiers).toEqual([d1]);
    expect(f.dossiersAndereWochen).toEqual([d2]);
    const aus = ausDateien(f);
    const lesung = { dossiers: [d1, d2] };
    expect(ohneDateien(lesung, aus).dossiers).toEqual([d1]);   // d2 (autre semaine) retiré ; d1 (la semaine) reste dans l Eingang
  });
  it("le lien « +N … → Postfach » reste affiché", () => {
    const f = { karten: [], anfragen: [], dossiers: [], dossiersAndereWochen: [{ id: "x" }], anzahl: 0, andereWochen: 0, postfachAndereWochen: 1 };
    const h = renderToStaticMarkup(createElement(LnStrukturSicht, { seg: "pruefen", wocheTag: "KW 49", file: f, karte: () => null, onSeg: () => {} }));
    expect(h).toContain('data-anker="ln.struktur.postfach-andere-wochen"');
    expect(h).toContain("Postfach");
  });
});

describe("② chargement : aucune pastille", () => {
  it("la vue annonce `zahlen` null tant que zaehlerLaedt", () => {
    expect(lmv()).toContain("const zb = mgmt.zaehlerLaedt ? null : { pruefen: strukturZahlen.pruefen, ausgabe: strukturZahlen.ausgabe, fehlend: strukturZahlen.fehlend, abrechnung: strukturZahlen.abrechnung };");
    expect(lmv()).toContain("...(strukturAn && strukturZahlenBand ? { zahlen: strukturZahlenBand } : {})");
  });
});

describe("③ « akzeptiert » sans rec accepté : dans « Zu prüfen », jamais nulle part", () => {
  const ohne = { key: "k1", bi: 0, title: "B1", d: 1, lnStatus: "akzeptiert", rec: { st: "offen" } };
  const mit = { key: "k2", bi: 0, title: "B1", d: 2, lnStatus: "akzeptiert", rec: { st: "geprueft" } };
  it("entscheidungFehlt juge comme lnRecAkzeptiert", () => {
    expect(entscheidungFehlt(ohne)).toBe(true);
    expect(entscheidungFehlt(mit)).toBe(false);
    expect(entscheidungFehlt({ lnStatus: "eingereicht" })).toBe(false);
  });
  it("il est dans la file (et le compte), avec « Entscheidung fehlt » ; l'accepté reste dans Erledigt", () => {
    const f = zuPruefenFile({ liste: [ohne, mit] });
    expect(f.karten).toEqual([ohne]);
    expect(f.anzahl).toBe(1);
    const h = renderToStaticMarkup(createElement(LnStrukturSicht, { seg: "pruefen", wocheTag: "KW 49", file: f, liste: [ohne, mit], karte: () => null }));
    expect(h).toContain("Entscheidung fehlt");
    expect(h.match(/data-key="k1"/g)).toHaveLength(1);   // une fois : dans la file, pas dans Erledigt
    expect(h).toContain('data-key="k2"');                // l'accepté : dans « ✓ Erledigt »
  });
});

describe("24.12.2026 (ordre du Chef) : la carte entière acceptée vaut décision, jour par jour", () => {
  const boxRec = { bestaetigt: true, akteur: "LNB", ts: "2026-12-24T10:00:00.000Z", tage: [0, 1, 2] };
  const mitDatei = { key: "k1", bi: 0, title: "B1", d: 1, lnStatus: "akzeptiert", rec: { st: "hochgeladen" }, durchBox: boxRec };
  const kommt = { key: "k2", bi: 0, title: "B1", d: 2, lnStatus: "akzeptiert", rec: null, durchBox: boxRec };
  it("ni « Zu prüfen » ni « Entscheidung fehlt » ; les jours sont dans « ✓ Erledigt », avec qui et quand", () => {
    const liste = [mitDatei, kommt], f = zuPruefenFile({ liste });
    expect(f.anzahl).toBe(0);
    const h = renderToStaticMarkup(createElement(LnStrukturSicht, { seg: "pruefen", wocheTag: "KW 52", file: f, liste, karte: () => null, postfachGelesen: true }));
    expect(h).not.toContain("Entscheidung fehlt");
    for (const k of ["k1", "k2"]) expect(h.match(new RegExp(`data-key="${k}"`, "g"))).toHaveLength(1);
    expect(h).toContain("LNB");
  });
  it("une pièce déjà décidée ne revient pas par l'Eingang ; une autre pièce, si", () => {
    const liste = [{ ...mitDatei, rec: { st: "hochgeladen", fileId: "f1" } }, { key: "k3", bi: 0, d: 3, lnStatus: "abgelehnt", fileId: "f3", rec: { st: "abgelehnt", fileId: "f3" } }];
    const f = zuPruefenFile({ liste, dossiers: [{ id: "a", fileId: "f1" }, { id: "b", fileId: "f3" }, { id: "c", fileId: "neu" }] });
    expect(f.dossiers.map((d) => d.id)).toEqual(["c"]);
    expect(f.anzahl).toBe(1);
  });
  it("sans carte acceptée, la croix du plan seule reste « Entscheidung fehlt »", () => {
    expect(entscheidungFehlt({ ...kommt, durchBox: null })).toBe(true);
  });
});

describe("④ perf", () => {
  it("même contenu → mêmes tableaux d'un calcul à l'autre", () => {
    const e = { key: "k", lnStatus: "eingereicht" }; const d = { id: "d", fileId: "f" }; const liste = [e];
    const a = zuPruefenFile({ liste, dossiers: [d] }); const b = zuPruefenFile({ liste, dossiers: [d] });
    expect(b.karten).toBe(a.karten); expect(b.dossiers).toBe(a.dossiers); expect(b.anfragen).toBe(a.anfragen);
    const c = zuPruefenFile({ liste: [e, { key: "k3", lnStatus: "eingereicht" }], dossiers: [d] });
    expect(c.karten).not.toBe(a.karten);
  });
  it("la clé de semaine est calculée une fois, hors de inWoche ; ausDateien sous useMemo", () => {
    expect(lmv()).toContain("inWoche: (d) => dossierInWoche(kwsVonDossier(d), strukturWocheKw) })");
    expect(readFileSync("src/modules/ln/components/LnStrukturSicht.jsx", "utf8")).toContain("useMemo(() => ausDateien(f, zurueckDossiers)");
  });
});
