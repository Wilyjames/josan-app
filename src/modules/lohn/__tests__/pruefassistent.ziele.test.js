// ============================================================
//  11.08 — « les cas qui remontent dans le Prüfassistent doivent pouvoir être
//  cliquables afin d'arriver à l'endroit où le problème se trouve. »
//
//  Deux pièges, et ce banc garde les deux :
//
//  ① UN CAS SANS DESTINATION. La ligne redevient du texte mort et l'utilisateur
//     repart chercher à la main. Chaque règle doit nommer son endroit.
//
//  ② UNE DESTINATION QUI N'EXISTE PAS. Le clic ne fait rien — pire qu'un texte,
//     parce qu'il a promis. On vérifie donc chaque `view` contre la liste RÉELLE
//     des vues de l'app, et chaque `lohnSeg` contre les onglets RÉELS du module.
//     C'est la même exigence que le banc `interaktion.notif-ziele-existent`
//     pose aux notifications — la destination y suit d'ailleurs la même
//     convention, pour que la cloche et le Prüfassistent n'aient qu'une porte.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { lohnAnomalien } from "../pruefassistent.js";

/** Les vues réellement montées par l'app — lues dans la source, jamais
 *  recopiées : une liste recopiée cesse d'être vraie au premier renommage. */
const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const VIEWS = new Set([...APP.matchAll(/\bview===\s*"([a-z0-9_]+)"/gi)].map((m) => m[1]));

/** Les onglets du module Lohn — même principe, lus dans LohnBereich. */
const LB = readFileSync(new URL("../components/LohnBereich.jsx", import.meta.url), "utf8");
const SEGS = new Set([...LB.matchAll(/setSeg\("([a-z]+)"\)/g)].map((m) => m[1]));

const schicht = (o = {}) => ({
  datum: "2026-08-10", baustelle: "BAU-1", stunden: 7.5,
  weekTag: "10.08-16.08.26", block: 0, tag: 0, ...o,
});

/** Une zeile par règle : chaque cas est déclenché isolément, pour que
 *  l'absence de `ziel` sur l'un ne soit pas masquée par la présence sur
 *  l'autre. */
const FAELLE = {
  zukunft_gezaehlt: { name: "A", schichten: [schicht({ datum: "2026-08-20" })] },
  stunden_ohne_durchfuehrung: { name: "B", schichten: [schicht({ durchgefuehrt: false })] },
  nicht_bestaetigt: { name: "C", schichten: [schicht({ bestaetigt: false })] },
  doppelte_stunden: { name: "D", schichten: [schicht(), schicht()] },
  stunden_tag_hoch: { name: "E", schichten: [schicht({ stunden: 9 }), schicht({ baustelle: "BAU-2", stunden: 8 })] },
  abwesend_mit_stunden: { name: "F", abwesend: true, schichten: [schicht()] },
  zuschlag_ungewoehnlich: { name: "G", brutto: 100, zuschlaege: 60, schichten: [] },
  azk_abweichung: { name: "H", azkSaldo: 50, azkErwartet: 10, schichten: [] },
  vorschuss_offen: { name: "I", vorschussOffen: 200, schichten: [] },
  kraftstoff_abzug_offen: { name: "J", kraftstoffAbzugOffen: 50, schichten: [] },
  vertrag_ueberschritten: { name: "K", stunden: 200, vertragStunden: 168, schichten: [] },
  zulage_falsch: { name: "L", funktion: "250 BE", zulageErwartet: 10, zulageGezahlt: 0, schichten: [] },
};

const HEUTE = "2026-08-11";
const anomalienVon = (z) => lohnAnomalien([z], null, HEUTE);

describe("le Prüfassistent mène à l'endroit du problème", () => {
  it("① les douze règles se déclenchent bien, une par une", () => {
    for (const [typ, zeile] of Object.entries(FAELLE)) {
      const typen = anomalienVon(zeile).map((a) => a.typ);
      expect(typen, `le cas « ${typ} » ne se déclenche pas`).toContain(typ);
    }
  });

  it("② AUCUN cas ne reste sans destination", () => {
    const ohne = [];
    for (const [typ, zeile] of Object.entries(FAELLE))
      for (const a of anomalienVon(zeile))
        if (a.typ === typ && !a.ziel) ohne.push(typ);
    expect(ohne, "ces cas seraient du texte mort").toEqual([]);
  });

  it("③ chaque `view` visée existe vraiment dans l'app", () => {
    const inconnues = [];
    for (const zeile of Object.values(FAELLE))
      for (const a of anomalienVon(zeile))
        if (a.ziel && a.ziel.view && !VIEWS.has(a.ziel.view))
          inconnues.push(`${a.typ} → ${a.ziel.view}`);
    expect(inconnues, "un clic qui ne mène nulle part est pire qu'un texte").toEqual([]);
  });

  it("④ chaque `lohnSeg` visé est un onglet réel du module Lohn", () => {
    const inconnus = [];
    for (const zeile of Object.values(FAELLE))
      for (const a of anomalienVon(zeile))
        if (a.ziel && a.ziel.lohnSeg && !SEGS.has(a.ziel.lohnSeg))
          inconnus.push(`${a.typ} → ${a.ziel.lohnSeg}`);
    expect(inconnus).toEqual([]);
  });

  it("⑤ une destination porte SOIT une vue, SOIT un onglet — jamais les deux", () => {
    for (const zeile of Object.values(FAELLE))
      for (const a of anomalienVon(zeile))
        if (a.ziel) expect(!!a.ziel.view && !!a.ziel.lohnSeg, a.typ).toBe(false);
  });

  it("⑥ un constat de Schicht ouvre SA semaine, pas une semaine au hasard", () => {
    const a = anomalienVon(FAELLE.nicht_bestaetigt).find((x) => x.typ === "nicht_bestaetigt");
    expect(a.ziel).toEqual({ view: "unbest", weekTag: "10.08-16.08.26" });
  });

  it("⑦ une Doppelerfassung ouvre SA case du Wochenplan (block + jour)", () => {
    const a = anomalienVon(FAELLE.doppelte_stunden).find((x) => x.typ === "doppelte_stunden");
    expect(a.ziel).toEqual({ view: "plan", weekTag: "10.08-16.08.26", bi: 0, tag: 0 });
  });

  it("⑧ sans coordonnées, on ouvre quand même le plan — jamais rien", () => {
    const nu = { name: "M", schichten: [
      { datum: "2026-08-10", baustelle: "X", stunden: 7.5 },
      { datum: "2026-08-10", baustelle: "X", stunden: 7.5 }] };
    const a = anomalienVon(nu).find((x) => x.typ === "doppelte_stunden");
    expect(a.ziel).toEqual({ view: "plan" });
  });

  it("⑨ les cas qui visent une personne emportent son nom (recherche du module)", () => {
    for (const typ of ["zuschlag_ungewoehnlich", "azk_abweichung", "vorschuss_offen"]) {
      const a = anomalienVon(FAELLE[typ]).find((x) => x.typ === typ);
      expect(a.ziel.name, typ).toBe(FAELLE[typ].name);
    }
  });

  it("⑩ le texte et la gravité des règles n'ont pas bougé", () => {
    const a = anomalienVon(FAELLE.vorschuss_offen).find((x) => x.typ === "vorschuss_offen");
    expect(a.schwere).toBe("hoch");
    expect(a.text).toContain("Vorschuss");
  });
});
