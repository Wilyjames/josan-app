// ============================================================
//  W2 · 26.10.2026 — LA LN-VORBEREITUNG NE BLOQUE JAMAIS.
//
//  « on doit pouvoir faire le vorbereitung et corriger les erreurs dans la
//  suite pendant le vorbereitung..il doit plus avoir de blocage » et « on doit
//  toujours pouvoir alles vorbereiten dans tous les cas » (Proprietaire).
//
//  LE CAS DE PRODUCTION : FWD, 20.10.–01.11.2026, « Funktionscode 160 → FWD:
//  Dieser Code steht in keiner Legende des Musters » et la FA sans mètres sur
//  chaque jour ; pastille « blockiert », et le clic sur « Vorbereitung
//  anlegen » ne faisait RIEN.
//
//  LA CAUSE DU CLIC MORT (mesurée au banc ①) : la pièce SE RANGEAIT
//  (`nachfuehren` → « angelegt »), mais `normDokument` ne garde pas le champ
//  `baustellen`, et `abgelegteVorbereitung` exigeait ce tableau depuis S072-7.
//  La carte ne retrouvait donc jamais sa Vorbereitung : le bouton restait, et
//  chaque clic suivant rendait « unveraendert » — rien ne changeait à l'écran.
//
//  DONNÉES INVENTÉES : « Musterstrecke W2 », personnes « Muster ».
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";

const S = await import("../../../lib/storage.js");
S.setDemo(true);
const { dokumentAblage } = await import("../../../lib/dokument/ablage.js");
const { abgelegteVorbereitung } = await import("../../../lib/lnwStand.js");
const { lnwVorbereiten } = await import("../../../lib/lnw.js");
const { kundeEntscheidung } = await import("../../../lib/kunden.js");
const { offenePflicht } = await import("../../../lib/dokument/objekt.js");
const { pflichtAnleitung, pflichtGruppen, behobeneAnzahl, PFLICHT_TEXT } = await import("../pflichtHilfe.js");
const { default: LnwVorbereitung } = await import("../components/LnwVorbereitung.jsx");

const KEY = "kasten-w2";
const tage = ["2026-10-20", "2026-10-21", "2026-10-22"];
const einsatz = (name, funktion, i) => ({
  id: "EW2-" + i, name, funktion, zweitfunktion: "", status: "", weekTag: "19.10-25.10.26", block: 0, tag: i, sid: "sw2-" + i,
  datum: tage[i], von: "07:00", bis: "15:00", uhrzeit: "07:00-15:00",
  baustelle: "Musterstrecke W2", kunde: "FWD", anr: "A-MUSTER-W2",
});
const EINSAETZE = [einsatz("Zora Muster", "150 SA", 0), einsatz("Milo Muster", "160", 1), einsatz("Ida Muster", "150 SA", 2)];
const SD = { mitarbeiter: [{ id: "m1", name: "Zora Muster" }, { id: "m2", name: "Milo Muster" }, { id: "m3", name: "Ida Muster" }] };
const KOPF = { baustelle: "Musterstrecke W2", anr: "A-MUSTER-W2" };
const MATERIAL = [{ artikel: "fa", menge: 1, von: tage[0], bis: tage[2], modus: "aufenthalt" }];

const vorbereitung = () => {
  const kunde = kundeEntscheidung(SD, "FWD").kunde;
  return lnwVorbereiten({ kunde, einsaetze: EINSAETZE, kopf: KOPF, material: MATERIAL, baustelleKey: KEY }).vorbereitungen[0];
};
const props = (extra = {}) => ({
  stammdaten: SD, kundeName: "FWD", ist: null, kopf: KOPF, einsaetze: EINSAETZE, material: MATERIAL,
  baustelleKey: KEY, dokumente: [], darfSchreiben: true, sakra: "Zora Muster",
  onEntwurfAnlegen: () => null, onSenden: () => null, ...extra,
});

describe("W2 ① · la cause du clic mort : la pièce rangée se retrouve", () => {
  it("le cas de production porte bien des Pflichtangaben (code sans légende, FA sans mètres)", () => {
    const v = vorbereitung();
    const p = offenePflicht({ id: "x", ...v.entwurf });
    expect(p.length).toBeGreaterThan(0);
    expect(p.some((o) => String(o.feld).startsWith("material_") && /meter/.test(o.feld))).toBe(true);
  });

  it("nachfuehren range la Vorbereitung MALGRÉ les Pflichtangaben, et la carte la retrouve par son chantier", async () => {
    const v = vorbereitung();
    const r = await dokumentAblage.nachfuehren({ ...v.entwurf, baustellen: [KEY], von: "LN Muster" });
    expect(r.refus).toBeUndefined();
    expect(r.art).toBe("angelegt");
    const liste = await dokumentAblage.liste();
    // `baustellen` ne survit pas à normDokument : c'est `baustelle` qui nomme le chantier.
    expect(liste[0].baustellen).toBeUndefined();
    expect(liste[0].baustelle).toBe(KEY);
    const schon = abgelegteVorbereitung(liste, v.periode, KEY);
    expect(schon, "avant W2 : null — le bouton « anlegen » restait, clic mort").not.toBe(null);
    expect(schon.id).toBe(r.dokument.id);
    // Et la pièce d'un AUTRE chantier ne passe toujours pas pour la sienne (S072-7).
    expect(abgelegteVorbereitung(liste, v.periode, "kasten-autre")).toBe(null);
  });
});

describe("W2 ② · l'écran : jamais une impasse", () => {
  it("sans pièce : « Vorbereitung anlegen » est offert, actif, et chaque point dit comment le lever", () => {
    const html = renderToStaticMarkup(createElement(LnwVorbereitung, props()));
    const b = (html.match(/<button[^>]*data-testid="lnwv-anlegen-[^"]*"[^>]*>/) || [""])[0];
    expect(b).not.toBe("");
    expect(b).not.toContain("disabled");
    expect(html).toContain('data-testid="lnwv-pflicht"');
    expect(html).toContain("So beheben Sie das:");
    expect(html).toContain(PFLICHT_TEXT.trotzdem);
    expect(html).not.toMatch(/wchip red[^<]*>blockiert</);
  });

  it("avec la pièce déposée : « Öffnen » est là, « anlegen » a disparu, les points restent marqués", () => {
    const v = vorbereitung();
    const dok = { id: "dok-w2", ...v.entwurf, baustelle: KEY, version: 1, zustand: "zu ergänzen", erstelltAm: "2026-10-26T10:00:00.000Z" };
    const html = renderToStaticMarkup(createElement(LnwVorbereitung, props({ dokumente: [dok], onOeffnen: () => {} })));
    expect(html).toContain('data-testid="lnwv-oeffnen-' + v.periode.von + '"');
    expect(html).not.toContain('data-testid="lnwv-anlegen-');
    expect(html).toContain("So beheben Sie das:");
  });

  it("ce que la source a déjà levé se reprend d'un geste (« Behobene Angaben übernehmen »)", () => {
    const v = vorbereitung();
    const extra = { feld: "funktion_160", label: "Funktionscode 160 → FWD", pflicht: true, grund: "Dieser Code steht in keiner Legende des Musters." };
    const dok = { id: "dok-w2b", ...v.entwurf, zuErgaenzen: [...(v.entwurf.zuErgaenzen || []), extra], baustelle: KEY, version: 1, zustand: "zu ergänzen", erstelltAm: "2026-10-26T10:00:00.000Z" };
    const html = renderToStaticMarkup(createElement(LnwVorbereitung, props({ dokumente: [dok] })));
    expect(html).toContain('data-testid="lnwv-uebernehmen-' + v.periode.von + '"');
  });

  it("la pièce rangée SANS les points du plan (dépôt du planFolger, sans matériel) : les points se montrent quand même, et « Vorbereitung aktualisieren » est offert", () => {
    const v = vorbereitung();
    const dok = { id: "dok-w2c", ...v.entwurf, zuErgaenzen: (v.entwurf.zuErgaenzen || []).filter((o) => !o.pflicht), baustelle: KEY, version: 1, zustand: "Entwurf", erstelltAm: "2026-10-26T10:00:00.000Z" };
    const html = renderToStaticMarkup(createElement(LnwVorbereitung, props({ dokumente: [dok] })));
    expect(html).toContain("Material FA — material.meter");
    expect(html).toContain(PFLICHT_TEXT.neuHinweis);
    expect(html).toMatch(/data-testid="lnwv-uebernehmen-[^"]*"[^>]*>Vorbereitung aktualisieren</);
    expect(html).toMatch(/wchip red[^<]*>Pflichtangaben offen \(\d+\)</);
    // et l'envoi reste fermé : le plan dit qu'il manque quelque chose
    expect(html).not.toContain('data-testid="lnwv-senden-');
  });

  it("un refus de la porte se dit dans la carte ET en toast — jamais muet (source)", () => {
    const VUE = readFileSync(new URL("../components/LnwVorbereitung.jsx", import.meta.url), "utf8");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(VUE).toMatch(/toast && toast\(tt\(text\), "err"\)/);
    expect(VUE).toMatch(/data-testid=\{"lnwv-refus-" \+ v\.periode\.von\}/);
    expect(VUE).toMatch(/PFLICHT_TEXT\.laeuftSchon/);
  });
});

describe("W2 ③ · les consignes", () => {
  it("Funktionscode : Stammdaten, Rollencodes, avec le code", () => {
    const t = pflichtAnleitung({ feld: "funktion_160", label: "Funktionscode 160 → FWD" });
    expect(t).toMatch(/^So beheben Sie das: /);
    expect(t).toContain("Funktionscode 160");
    expect(t).toContain("Rollencodes");
  });
  it("FA-Meter : le Wochenplan, la Sakra, ou à la main", () => {
    const t = pflichtAnleitung({ feld: "material_fa_material.meter", label: "Material FA — material.meter" });
    expect(t).toContain("Material FA");
    expect(t).toContain("Meter");
    expect(t).toContain("von Hand");
  });
  it("14 fois le même point se dit une fois, avec son nombre", () => {
    const o = { feld: "material_fa_material.meter", label: "Material FA — material.meter", grund: "x", pflicht: true };
    const g = pflichtGruppen(Array.from({ length: 14 }, () => o));
    expect(g).toHaveLength(1);
    expect(g[0].anzahl).toBe(14);
  });
  it("behobeneAnzahl compte ce que le plan ne porte plus", () => {
    const a = { feld: "a", label: "A" }; const b = { feld: "b", label: "B" };
    expect(behobeneAnzahl([a, b], [b])).toBe(1);
    expect(behobeneAnzahl([a], [a])).toBe(0);
  });
});
