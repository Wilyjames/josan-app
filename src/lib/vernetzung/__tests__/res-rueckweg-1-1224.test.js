// ============================================================
//  JUMEAU-3 (24.12.2026) — famille B du relevé des plafonds, domaine res, lot 1 : sept gestes « un champ changé » reçoivent leur Rückgängig.
//  Essai aller-retour par geste : écrit → défait → l'état d'avant, à l'identique (même valeur, même type). Les portes sont des doubles
//  À MÉMOIRE (liste/lesen rendent l'état, aendern/setzen appliquent le patch) : ce qui est prouvé est l'aller-retour du geste par ses portes,
//  pas le stockage réel. Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
const { Z, tabelle, regeln } = vi.hoisted(() => {
  const Z = { rufe: [] };
  const tabelle = (name, zeilen) => { Z[name] = zeilen; return { liste: async () => Z[name].map((x) => ({ ...x })),
    aendern: async (id, patch, wer) => { Z.rufe.push([`${name}.aendern`, id, patch, wer]); const x = Z[name].find((y) => y.id === id); if (!x) throw new Error("nicht gefunden"); Object.assign(x, patch); return x; } }; };
  const regeln = (name, stand, schreiber) => { Z[name] = stand; return { lesen: async () => ({ ...Z[name] }),
    [schreiber]: async (patch, wer) => { Z.rufe.push([`${name}.${schreiber}`, patch, wer]); Object.assign(Z[name], patch); return Z[name]; } }; };
  return { Z, tabelle, regeln };
});
vi.mock("../../../modules/fahrgemeinschaft/repository.js", async (orig) => ({ ...(await orig()),
  fahrgemeinschaftRepository: tabelle("fahrten", [{ id: "f1", abfahrt: "05:30", plaetze: 4, notiz: null }]),
  fahrgemeinschaftenRepository: tabelle("gruppen", [{ id: "g1", name: "Gruppe Nord", aktiv: true }]),
  fgRegelnRepository: regeln("fgRegeln", { zeitToleranzMin: 15, umwegMaxKm: 12.5 }, "setzen") }));
vi.mock("../../../modules/unterkunft/repository.js", async (orig) => ({ ...(await orig()),
  unterkunftRepository: tabelle("haeuser", [{ id: "u1", betten: 2, ort: "Offenbach", adresse: { plz: "63065" } }]),
  unterkunftZuordnungRepository: tabelle("zuordnungen", [{ id: "z1", bis: "2026-12-31", zimmer: "2" }]),
  unterkunftRegelnRepository: regeln("ukRegeln", { vorlaufTage: 3 }, "setzen"),
  unterkunftEntscheidungRegelnRepository: regeln("ukParameter", { kandidatAbKm: 60, mindestTageInFolge: 3 }, "parameterSetzen") }));
import { gesteVon, gesteDeckel, _bancGestenLeeren } from "../gesten.js";
import { registrieren } from "../wirkung/res.js";
import { OHNE_VORWERT } from "../wirkung/resReprise.js";

const bild = () => JSON.stringify({ fahrten: Z.fahrten, gruppen: Z.gruppen, fgRegeln: Z.fgRegeln, haeuser: Z.haeuser, zuordnungen: Z.zuordnungen, ukRegeln: Z.ukRegeln, ukParameter: Z.ukParameter });
beforeEach(() => { Z.rufe = []; _bancGestenLeeren(); registrieren(); });

const FAELLE = [
  ["rs.fahrgemeinschaft.ablauf.einstellungen.setzen", { feld: "zeitToleranzMin", wert: 20 }, () => Z.fgRegeln.zeitToleranzMin, 15],
  ["rs.fahrgemeinschaft.ablauf.fahrten.fahrgemeinschaft.aendern", { id: "f1", feld: "plaetze", wert: 5 }, () => Z.fahrten[0].plaetze, 4],
  ["rs.fahrgemeinschaft.ablauf.pflege.fahrgemeinschaften.aendern", { id: "g1", feld: "name", wert: "Gruppe Süd" }, () => Z.gruppen[0].name, "Gruppe Nord"],
  ["rs.unterkunft.ablauf.einstellungen.unterkunftRegeln.setzen", { feld: "vorlaufTage", wert: 5 }, () => Z.ukRegeln.vorlaufTage, 3],
  ["rs.unterkunft.ablauf.einstellungen.parameterSetzen", { feld: "kandidatAbKm", wert: 80 }, () => Z.ukParameter.kandidatAbKm, 60],
  ["rs.unterkunft.ablauf.haus.unterkunft.aendern", { id: "u1", feld: "betten", wert: 4 }, () => Z.haeuser[0].betten, 2],
  ["rs.unterkunft.ablauf.zuordnung.unterkunftZuordnung.aendern", { id: "z1", feld: "bis", wert: "2027-01-15" }, () => Z.zuordnungen[0].bis, "2026-12-31"],
];

describe("res · lot 1 · un champ changé, avec son retour", () => {
  it.each(FAELLE)("%s : écrit → défait → l'état d'avant, à l'identique ; le geste monte à 4", async (id, ctx, lies, vorher) => {
    const g = gesteVon(id); expect(g, id).toBeTruthy();
    expect(typeof g.rueckgaengig).toBe("function"); expect(gesteDeckel(g)).toBe(4); expect(g.deckel == null).toBe(true);
    const davor = bild(), e = g.entwurf(ctx);
    const erg = await g.ausfuehren(e, {});
    expect(lies()).toBe(String(ctx.wert)); expect(bild()).not.toBe(davor);                 // l'écriture a eu lieu (le brouillon porte un texte)
    expect(erg).toMatchObject({ feld: ctx.feld, vorherDa: true, vorher });
    await g.rueckgaengig(e, {}, erg);
    expect(lies()).toBe(vorher); expect(bild()).toBe(davor);                               // l'état d'avant, même valeur, même type
    expect(Z.rufe).toHaveLength(2);                                                        // deux écritures : l'aller et le retour, par la même porte
  });
  it("la valeur d'avant n'est pas simple (objet) ou le champ n'existait pas : le retour le dit et n'écrit rien", async () => {
    for (const [ctx, lies] of [[{ id: "u1", feld: "adresse", wert: "Hauptstraße 1" }, () => Z.haeuser[0].adresse], [{ id: "u1", feld: "stockwerk", wert: "2" }, () => Z.haeuser[0].stockwerk]]) {
      const g = gesteVon("rs.unterkunft.ablauf.haus.unterkunft.aendern"), e = g.entwurf(ctx), erg = await g.ausfuehren(e, {});
      expect(erg.vorherDa).toBe(false); expect("vorher" in erg).toBe(false);
      const n = Z.rufe.length, nach = lies();
      await expect(g.rueckgaengig(e, {}, erg)).rejects.toThrow(OHNE_VORWERT);
      expect(Z.rufe).toHaveLength(n); expect(lies()).toBe(nach);
    }
  });
  it("un résultat d'un autre champ, ou absent : rien n'est écrit ; un champ vide n'est jamais écrit", async () => {
    const g = gesteVon("rs.fahrgemeinschaft.ablauf.fahrten.fahrgemeinschaft.aendern"), e = g.entwurf({ id: "f1", feld: "plaetze", wert: 5 });
    await expect(g.rueckgaengig(e, {}, { feld: "abfahrt", vorherDa: true, vorher: "05:30" })).rejects.toThrow(OHNE_VORWERT);
    await expect(g.rueckgaengig(e, {}, {})).rejects.toThrow(OHNE_VORWERT);
    await expect(g.ausfuehren(g.entwurf({ id: "f1", wert: 5 }), {})).rejects.toThrow(/Feld/);
    expect(Z.rufe).toHaveLength(0);
  });
  it("la valeur d'avant « null » est une valeur : elle revient", async () => {
    const g = gesteVon("rs.fahrgemeinschaft.ablauf.fahrten.fahrgemeinschaft.aendern"), e = g.entwurf({ id: "f1", feld: "notiz", wert: "später" });
    const erg = await g.ausfuehren(e, {}); expect(erg).toMatchObject({ vorherDa: true, vorher: null });
    await g.rueckgaengig(e, {}, erg); expect(Z.fahrten[0].notiz).toBeNull();
  });
});
