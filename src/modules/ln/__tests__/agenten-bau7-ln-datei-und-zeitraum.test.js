// ============================================================
//  04.09.2026 — BANC DE CONSTRUCTION (ronde 7) · LE LN NE DÉTRUIT PLUS,
//  ET SON ZEITRAUM SE RETIRE.
//
//  CE QUI ÉTAIT MESURÉ (audit SZENARIEN-100-BILDSCHIRME) :
//   · ligne 97 — `dateiLoeschen` (managementRepository.js) faisait
//     `sSet("file:" + fileId, null)` : le BINAIRE de la preuve était détruit,
//     et les deux boutons 🗑 de `LnManagementView` l'appelaient sans la
//     moindre confirmation. Rien ne le ramenait ;
//   · ligne 95 — un Leistungszeitraum confirmé pose le LN sur TOUS les jours
//     de la box, et n'avait pas de porte de retrait : la seule sortie était
//     la RÉAFFECTATION à une autre Baustelle.
//
//  Les deux portes construites ici : corbeille + restauration pour le
//  fichier ; rôle, motif, verrou du mois, trace n°158 pour le Zeitraum.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { LN_KEY } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { lnManagementRepository } from "../managementRepository.js";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});

const TAG = "2026-08-24";
const KEY = `${TAG}|0|1`;
const MONAT = "2026-08";

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setActiveLang("de");
});

describe("dateiLoeschen — la corbeille du Nachweis", () => {
  async function mitDatei() {
    await lnManagementRepository.lnHochladen({ key: KEY, fileId: "f-ln-7",
      fname: "LN-KW35.pdf", akteur: "Tobias", baustelle: "Homburg" });
    // Le binaire vit sous sa propre clé — c'est LUI que l'ancienne porte
    // écrasait à `null`.
    MEM["file:f-ln-7"] = { name: "LN-KW35.pdf", data: "data:application/pdf;base64,AAA" };
    return (await sGet(LN_KEY, {}))[KEY];
  }

  it("le LN ne désigne plus le fichier — mais le BINAIRE est toujours là", async () => {
    const rec = await mitDatei();
    const r = await lnManagementRepository.dateiLoeschen({ key: KEY, rec,
      akteur: "Tobias", baustelle: "Homburg", art: "ln", grund: "Falsche Seite" });
    expect(r.rec.fileId, "les lecteurs voient exactement ce qu'ils voyaient").toBeFalsy();
    expect(MEM["file:f-ln-7"], "la preuve n'est pas détruite").toBeTruthy();
    expect(r.rec.dateiPapierkorb.fileId).toBe("f-ln-7");
    expect(r.rec.dateiPapierkorb.fname).toBe("LN-KW35.pdf");
    expect(r.rec.dateiPapierkorb.grund).toBe("Falsche Seite");
    expect(r.rec.dateiPapierkorb.von).toBe("Tobias");
  });

  it("wiederherstellen raccroche le fichier au Nachweis", async () => {
    const rec = await mitDatei();
    const weg = await lnManagementRepository.dateiLoeschen({ key: KEY, rec,
      akteur: "Tobias", baustelle: "Homburg", grund: "Irrtum" });
    const zurueck = await lnManagementRepository.dateiWiederherstellen({ key: KEY,
      rec: weg.rec, akteur: "Tobias", baustelle: "Homburg" });
    expect(zurueck.rec.fileId).toBe("f-ln-7");
    expect(zurueck.rec.fname).toBe("LN-KW35.pdf");
    expect(zurueck.rec.dateiPapierkorb).toBeNull();
    expect((await sGet(LN_KEY, {}))[KEY].fileId).toBe("f-ln-7");
  });

  it("il n'y a rien à restaurer quand rien n'a été jeté", async () => {
    await mitDatei();
    await expect(lnManagementRepository.dateiWiederherstellen({ key: KEY, akteur: "Tobias" }))
      .rejects.toThrow();
  });

  it("la trace nomme le fichier retiré, son motif et son retour", async () => {
    const rec = await mitDatei();
    const weg = await lnManagementRepository.dateiLoeschen({ key: KEY, rec,
      akteur: "Tobias", baustelle: "Homburg", grund: "Falsche Seite" });
    await lnManagementRepository.dateiWiederherstellen({ key: KEY, rec: weg.rec, akteur: "Tobias" });
    const sp = await verlaufListe();
    const l = sp.find((x) => x.aktion === "datei_geloescht");
    expect(l.vorher).toBe("f-ln-7");
    expect(l.grund).toBe("Falsche Seite");
    expect(sp.find((x) => x.aktion === "datei_wiederhergestellt").nachher).toBe("f-ln-7");
  });
});

describe("boxZuordnungAufheben — le Leistungszeitraum se retire", () => {
  async function bestaetigt() {
    await lnManagementRepository.boxAkzeptieren({ tag: TAG, bi: 0,
      von: `${MONAT}-24`, bis: `${MONAT}-28`, vonD: 0, bisD: 4, tage: [0, 1, 2, 3, 4],
      baustelle: "Homburg", akteur: "Tobias" });
    const ln = await sGet(LN_KEY, {});
    return ln[`${TAG}|0|box`];
  }

  it("la box confirmée redevient ouverte — et garde son histoire", async () => {
    const vor = await bestaetigt();
    expect(vor.bestaetigt).toBe(true);
    const r = await lnManagementRepository.boxZuordnungAufheben({ tag: TAG, bi: 0,
      grund: "LN gehört zur Nachbarbaustelle", akteur: "Tobias", rolle: "lnb",
      monat: MONAT, baustelle: "Homburg" });
    expect(r.rec.bestaetigt).toBe(false);
    expect(r.rec.tage, "aucun jour n'est plus couvert").toEqual([]);
    expect(r.rec.zuordnungZurueck.warTage).toEqual([0, 1, 2, 3, 4]);
    expect(r.rec.zuordnungZurueck.grund).toBe("LN gehört zur Nachbarbaustelle");
    expect(r.rec.von, "la période d'origine reste lisible").toBe(`${MONAT}-24`);
  });

  it("sans motif, sans rôle, ou pour un rôle sans droit : refus, et rien ne bouge", async () => {
    await bestaetigt();
    const basis = { tag: TAG, bi: 0, akteur: "Tobias", monat: MONAT, baustelle: "Homburg" };
    await expect(lnManagementRepository.boxZuordnungAufheben({ ...basis, grund: " ", rolle: "lnb" }))
      .rejects.toThrow(/Grund/);
    await expect(lnManagementRepository.boxZuordnungAufheben({ ...basis, grund: "x", rolle: null }))
      .rejects.toThrow(/Rolle/);
    await expect(lnManagementRepository.boxZuordnungAufheben({ ...basis, grund: "x", rolle: "sakra" }))
      .rejects.toThrow(/Nur/);
    expect((await sGet(LN_KEY, {}))[`${TAG}|0|box`].bestaetigt).toBe(true);
  });

  it("une box qui n'a AUCUN Zeitraum confirmé ne se retire pas", async () => {
    await expect(lnManagementRepository.boxZuordnungAufheben({ tag: TAG, bi: 7,
      grund: "x", akteur: "Tobias", rolle: "lnb" })).rejects.toThrow();
  });

  // 28.10.2026 · R3.5.1 L-B1 — ZUSICHERUNG ANGEPASST, Inhaber-Entscheid
  // 28.10 14:5xZ : Rücknahmen erlaubt, ohne Lohnwirkung (Wortlaut PR #20,
  // 6472256730, point 3). La reprise passe dans le mois clos, NOTE le mois
  // (« nach Abschluss ») et la clôture reste intacte. Avant : `.rejects.
  // toThrow(/geschlossen/)` .
  it("le mois clos passe et se NOTE — ohne Lohnwirkung", async () => {
    await bestaetigt();
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Chefin", rolle: "chefin" });
    expect(await abschlussRepository.istGeschlossen(MONAT)).toBe(true);
    const r = await lnManagementRepository.boxZuordnungAufheben({ tag: TAG, bi: 0,
      grund: "Irrtum", akteur: "Tobias", rolle: "lnb", monat: MONAT, baustelle: "Homburg" });
    expect(r.rec.bestaetigt).toBe(false);
    expect(r.lohnMonatZu).toBe(MONAT);
    expect(await abschlussRepository.istGeschlossen(MONAT)).toBe(true);
  });

  it("la trace porte l'avant, l'après et le motif (n°158)", async () => {
    await bestaetigt();
    await lnManagementRepository.boxZuordnungAufheben({ tag: TAG, bi: 0,
      grund: "Falsche Baustelle", akteur: "Tobias", rolle: "lnb", monat: MONAT, baustelle: "Homburg" });
    const sp = (await verlaufListe()).find((x) => x.aktion === "ln_zeitraum_aufgehoben");
    expect(sp).toBeTruthy();
    expect(sp.vorher).toBe("bestaetigt");
    expect(sp.nachher).toBe("offen");
    expect(sp.grund).toBe("Falsche Baustelle");
    expect(sp.details.anzahl).toBe(5);
  });
});
