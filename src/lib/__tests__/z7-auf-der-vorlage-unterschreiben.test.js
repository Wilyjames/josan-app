// ============================================================
//  Z7 · 02.10.2026 — SIGNER SUR LE TEMPLATE, ET UNE VERSION LIBÉRÉE SE SIGNE.
//
//  Deux décisions de Wilfrid, dans la même journée :
//   · « le Bauüberwacher signe à l'endroit indiqué… sur le template », avec
//     le pad du Übergabeprotokoll ;
//   · « tout ne doit pas être complet pour aller faire signer… dès que le
//     LN-Manager freigeben, ça doit être considéré comme complet ».
//
//  CE BANC TIENT :
//   ① la case se convertit en pourcentages de la feuille, origine PDF en bas ;
//   ② TÉMOIN : la table porte EXACTEMENT les rectangles que le PDF peignait
//     avant d'être déplacée : le PDF ne bouge pas d'un point ;
//   ③ le PDF lit la table et ne porte plus aucun rectangle de trait en dur ;
//   ④ la table n'importe RIEN : l'écran du téléphone ne tire pas pdf-lib ;
//   ⑤ sans feuille ou sans case connue, aucun calque : le pad seul, comme avant ;
//   ⑥ le mode client montre la feuille et sa case, et non plus un pad seul ;
//   ⑦ TÉMOIN : le document du banc porte bien une obligation ouverte, sinon
//     ⑧ et ⑨ ne prouveraient rien ;
//   ⑧ sans libération, cette obligation bloque la signature ;
//   ⑨ libérée par le LN-Manager, la même version se signe ;
//   ⑩ une libération RETIRÉE fait revenir le blocage.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { feldInProzent } from "../../components/VorlageUnterschrift.jsx";
import { UNTERSCHRIFT_FELDER, unterschriftFeld, lnwArt } from "../dokument/original/unterschriftFelder.js";
import { darfZoneUnterschreiben } from "../dokument/unterschrift.js";
import { offenePflicht, D_FREIGABE, D_FREIGABE_ZURUECK, letzteFreigabe } from "../dokument/objekt.js";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

describe("Z7 · la case sur la feuille", () => {
  it("① la case se convertit en pourcentages, l'origine PDF en bas", () => {
    // Une feuille de 800 × 600 points, une case de 100 × 50 posée à x=200, y=100.
    const p = feldInProzent({ pdfBreite: 800, pdfHoehe: 600 }, { x: 200, y: 100, w: 100, h: 50 });
    expect(p.left).toBe(25);
    expect(p.width).toBe(12.5);
    // Le haut de la case est à 600 - 100 - 50 = 450 points du haut, soit 75 %.
    expect(p.top).toBe(75);
    expect(p.height).toBeCloseTo(8.333, 2);
  });

  it("② TÉMOIN — la table porte exactement les rectangles que le PDF peignait", () => {
    expect(UNTERSCHRIFT_FELDER.infrago.auftraggeber).toEqual({ x: 683, y: 479, w: 124, h: 23 });
    expect(UNTERSCHRIFT_FELDER.infrago.sakra).toEqual({ x: 546, y: 479, w: 126, h: 23 });
    expect(UNTERSCHRIFT_FELDER.fwd.auftraggeber).toEqual({ x: 690, y: 448.5, w: 41, h: 17 });
    expect(UNTERSCHRIFT_FELDER.fwd.vorgesetzter).toEqual({ x: 678, y: 51, w: 122, h: 26 });
  });

  it("③ le PDF lit la table et ne porte plus de rectangle de trait en dur", () => {
    const src = lies("../dokument/original/lnw.js");
    const traits = [...src.matchAll(/s\.bild\("unterschrift\.[a-z]+\.bild",[^)]*\)/g)].map((m) => m[0]);
    expect(traits.length, "les quatre traits sont toujours peints").toBe(4);
    for (const t of traits) expect(t, "lu dans la table").toMatch(/UNTERSCHRIFT_FELDER\./);
    expect(src).toMatch(/from "\.\/unterschriftFelder\.js"/);
  });

  it("④ la table n'importe rien : le téléphone ne tire pas pdf-lib", () => {
    const src = lies("../dokument/original/unterschriftFelder.js");
    expect(src.match(/^import /gm), "aucun import").toBeNull();
  });

  it("⑤ sans feuille ou sans case connue, aucun calque", () => {
    expect(feldInProzent(null, { x: 1, y: 1, w: 1, h: 1 })).toBeNull();
    expect(feldInProzent({ pdfBreite: 800, pdfHoehe: 600 }, null)).toBeNull();
    expect(feldInProzent({ bild: "x" }, { x: 1, y: 1, w: 1, h: 1 }), "une feuille sans taille en points").toBeNull();
    expect(unterschriftFeld("baustellen-checkliste", "sa"), "modèle sans emplacements relevés").toBeNull();
    expect(lnwArt("LNW-FSG"), "FSG partage la feuille de FWD").toBe("fwd");
    expect(unterschriftFeld("LNW-INFRAGO", "auftraggeber")).toEqual({ x: 683, y: 479, w: 124, h: 23 });
  });

  it("⑥ le mode client montre la feuille et sa case, plus un pad seul", () => {
    const src = lies("../../components/KundenModus.jsx");
    expect(src).toMatch(/<VorlageUnterschrift /);
    expect(src).toMatch(/unterschriftFeld\(dokument\.vorlage, zone\.id\)/);
    expect(src, "plus de pad posé à côté de la feuille").not.toMatch(/<SignaturPad /);
  });

  it("⑥ bis — la Sakra aussi : l'écran de document signe sur la feuille", () => {
    // 06.10.2026 : seul le mode client du Bauüberwacher avait la feuille ; la
    // Sakra signait encore sa zone dans un pad sans feuille.
    const src = lies("../../modules/dateien/components/DokumentAnsicht.jsx");
    expect(src).toMatch(/<VorlageUnterschrift/);
    expect(src).toMatch(/unterschriftFeld\(d\.vorlage, z\.id\)/);
    expect(src, "un pad seul est revenu dans l'écran de document").not.toMatch(/<SignaturPad /);
  });
});

// Un document de LN dont une obligation reste ouverte.
const JETZT = "2026-10-02T09:00:00.000Z";
const DOK = {
  id: "ln1", wurzel: "ln1", version: 1, vorlage: "LNW-INFRAGO", zustand: "zu ergänzen",
  baustelle: "KW40|0", felder: {}, tabellen: {}, unterschriften: [], entscheidungen: [],
  zuErgaenzen: [{ feld: "sakra_30_09", label: "Sakra — 30.09.2026", pflicht: true, grund: "keine Sakra benannt" }],
};
const ZONE = { id: "sakra", label: "Sachlich richtig durch SAKRA", recht: { art: "funktion", codes: ["150"] } };
const PERSON = { name: "Fabian Nack", maId: "" };
const frei = (d, art = D_FREIGABE) => ({ ...d, entscheidungen: [...d.entscheidungen,
  { art, am: JETZT, von: "LN-Manager", version: d.version, grund: "geprueft" }] });

describe("Z7 · une version libérée se signe", () => {
  it("⑦ TÉMOIN — le document du banc porte bien une obligation ouverte", () => {
    expect(offenePflicht(DOK).length, "sans elle, ⑧ et ⑨ ne prouveraient rien").toBeGreaterThan(0);
    expect(letzteFreigabe(DOK)).toBeNull();
  });

  it("⑧ sans libération, l'obligation ouverte bloque la signature", () => {
    const r = darfZoneUnterschreiben(ZONE, PERSON, DOK, []);
    expect(r && r.code).toBe("pflicht_vor_unterschrift");
  });

  it("⑨ libérée par le LN-Manager, la même version se signe", () => {
    const d = frei(DOK);
    expect(letzteFreigabe(d), "la libération est bien lue").not.toBeNull();
    const r = darfZoneUnterschreiben(ZONE, PERSON, d, []);
    expect(r && r.code, "le blocage des obligations est levé").not.toBe("pflicht_vor_unterschrift");
  });

  it("⑩ une libération retirée fait revenir le blocage", () => {
    const d = frei(frei(DOK), D_FREIGABE_ZURUECK);
    expect(letzteFreigabe(d)).toBeNull();
    const r = darfZoneUnterschreiben(ZONE, PERSON, d, []);
    expect(r && r.code).toBe("pflicht_vor_unterschrift");
  });
});
