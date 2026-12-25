// ============================================================
//  VERNETZUNG V6.reprise · res (17.12.2026) — recadrage de la Chefin : le plafond d'un pas = ce que le code permet.
//   ① paires inverses ≤ 4 : einsteigen ↔ aussteigen, löschen ↔ wiederherstellen, geklärt ↔ wieder öffnen, Beleg prüfen ↔
//     Prüfung wieder öffnen, Aufrechnung an ↔ aus, Abzug vorschlagen ↔ zurückziehen, Miete archivieren ↔ wiederherstellen,
//     Zuordnung beenden ↔ wieder öffnen
//   ② sans rückweg ≤ 3 : un champ de patch (jamais vide), montants lus comme nombres, Lexoffice, Belegung
//   ③ les plafonds restants disent une raison technique ou légale ; plus aucune « nur von Hand » par prudence
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
const { R, porte } = vi.hoisted(() => { const R = { rufe: [] };
  const porte = (praefix, namen) => Object.fromEntries(namen.map((n) => [n, async (...a) => { R.rufe.push([`${praefix}.${n}`, ...a]); return {}; }]));
  return { R, porte }; });
vi.mock("../../../modules/fahrgemeinschaft/repository.js", async (orig) => ({ ...(await orig()),
  fahrgemeinschaftRepository: porte("fg", ["einsteigen", "aussteigen", "loeschen", "wiederherstellen", "aendern"]),
  fgVorschlagRepository: porte("fgv", ["entfernen"]), fahrgemeinschaftenRepository: porte("fgs", ["aendern"]),
  fgRegelnRepository: porte("fgr", ["setzen"]), fgProblemRepository: porte("fgp", ["geklaert", "wiederOeffnen"]) }));
vi.mock("../../../modules/fuhrpark/abzugTuer.js", async (orig) => ({ ...(await orig()), fuhrparkAbzugTuer: porte("abzug", ["abzugVorschlagen", "abzugZurueckziehen"]) }));
vi.mock("../../../modules/kraftstoff/repository.js", async (orig) => ({ ...(await orig()),
  kraftstoffRepository: porte("ks", ["belegPruefen", "pruefungWiederOeffnen", "aufrechnungFreischalten", "annehmen", "tankbelegDirektLoeschen", "tankbelegWiederherstellen"]) }));
vi.mock("../../../modules/kraftstoff/lexofficeStatus.js", async (orig) => ({ ...(await orig()), lexofficeFreigeben: async (...a) => { R.rufe.push(["lex.freigeben", ...a]); return {}; } }));
vi.mock("../../../modules/material/repository.js", async (orig) => ({ ...(await orig()), materialRepository: porte("mat", ["mieteArchivieren", "mieteWiederherstellen"]) }));
vi.mock("../../../modules/unterkunft/repository.js", async (orig) => ({ ...(await orig()),
  unterkunftRepository: { ...porte("uk", ["belegen", "aendern"]), liste: async () => [{ id: "u1", betten: 2 }] }, unterkunftZuordnungRepository: porte("ukz", ["beenden", "wiederOeffnen"]) }));
import { gesteVon, gesteDeckel, _bancGestenLeeren } from "../gesten.js";
import { registrieren, RES_GESTEN } from "../wirkung/res.js";
import { RES_REPRISE, RES_GRUENDE } from "../wirkung/resReprise.js";

const g = (id) => gesteVon(id);
async function lauf(id, ctx) { const x = g(id); const e = x.entwurf(ctx); const erg = await x.ausfuehren(e, {}); return { x, e, erg }; }
const letzter = () => R.rufe.at(-1);
beforeEach(() => { R.rufe = []; _bancGestenLeeren(); registrieren(); });

describe("V6.reprise · res · ① paires inverses ≤ 4", () => {
  it("chaque exécution est défaite par la porte inverse", async () => {
    const faelle = [
      ["rs.fahrgemeinschaft.ablauf.fahrten.einsteigen", { id: "f1", maId: "m1", name: "M. Muster" }, "fg.einsteigen", "fg.aussteigen"],
      ["rs.fahrgemeinschaft.ablauf.fahrten.loeschen", { id: "f1" }, "fg.loeschen", "fg.wiederherstellen"],
      ["rs.fahrgemeinschaft.ablauf.probleme.geklaert", { id: "p1" }, "fgp.geklaert", "fgp.wiederOeffnen"],
      ["rs.kraftstoff.ablauf.leitstandPruefung.belegPruefen", { belegId: "b1", betragFinal: "41,90" }, "ks.belegPruefen", "ks.pruefungWiederOeffnen"],
      ["rs.kraftstoff.ablauf.leitstandEntscheidung.aufrechnungFreischalten", { maId: "m1", an: true }, "ks.aufrechnungFreischalten", "ks.aufrechnungFreischalten"],
      ["rs.kraftstoff.ablauf.postfachTankbeleg.tankbelegDirektLoeschen", { belegId: "b2" }, "ks.tankbelegDirektLoeschen", "ks.tankbelegWiederherstellen"],
      ["rs.fuhrpark.ablauf.schaden.abzugVorschlagen", { ereignisId: "e1", betrag: "120", monat: "2026-12" }, "abzug.abzugVorschlagen", "abzug.abzugZurueckziehen"],
      ["rs.material.ablauf.miete.mieteArchivieren", { id: "mi1" }, "mat.mieteArchivieren", "mat.mieteWiederherstellen"],
      ["rs.unterkunft.ablauf.zuordnung.unterkunftZuordnung.beenden", { id: "z1", bis: "2026-12-31" }, "ukz.beenden", "ukz.wiederOeffnen"],
    ];
    for (const [id, ctx, hin, zurueck] of faelle) {
      const r = await lauf(id, ctx); expect(letzter()[0], id).toBe(hin);
      await r.x.rueckgaengig(r.e, {}, r.erg); expect(letzter()[0], id).toBe(zurueck);
      expect(gesteDeckel(r.x), id).toBe(4);
    }
    const a = await lauf("rs.kraftstoff.ablauf.leitstandEntscheidung.aufrechnungFreischalten", { maId: "m1", an: true });
    await a.x.rueckgaengig(a.e, {}, a.erg); expect(letzter()[1]).toMatchObject({ maId: "m1", an: false });
    await lauf("rs.kraftstoff.ablauf.leitstandPruefung.belegPruefen", { belegId: "b1", betragFinal: "41,90" });
    expect(R.rufe.at(-1)[1].betragFinal).toBe(41.9);
  });
});

describe("V6.reprise · res · ② sans rückweg ≤ 3", () => {
  it("un champ de patch (jamais vide) ; Lexoffice ; Belegung", async () => {
    const feldLauf = await lauf("rs.unterkunft.ablauf.haus.unterkunft.aendern", { id: "u1", feld: "betten", wert: 4 });
    expect(letzter()).toEqual(["uk.aendern", "u1", { betten: "4" }, "Zwilling"]);
    expect(feldLauf.erg).toEqual({ id: "u1", feld: "betten", vorherDa: true, vorher: 2 });   // JUMEAU-3 24.12.2026 (famille B) : la valeur d'avant est gardée
    await feldLauf.x.rueckgaengig(feldLauf.e, {}, feldLauf.erg); expect(letzter()).toEqual(["uk.aendern", "u1", { betten: 2 }, "Zwilling"]);
    await expect(lauf("rs.unterkunft.ablauf.haus.unterkunft.aendern", { id: "u1", wert: 4 })).rejects.toThrow(/Feld/);
    await lauf("rs.kraftstoff.ablauf.lexoffice.lexofficeFreigeben", { belegId: "b1" }); expect(letzter()).toEqual(["lex.freigeben", "b1", null]);
    await lauf("rs.unterkunft.ablauf.belegung.belegen", { id: "u1", maId: "m1", name: "M. Muster", von: "2027-01-04" }); expect(letzter()[0]).toBe("uk.belegen");
    expect(gesteDeckel(g("rs.unterkunft.ablauf.haus.unterkunft.aendern"))).toBe(4);   // avec son retour, le champ monte à ce que le code permet
    expect(gesteDeckel(g("rs.kraftstoff.ablauf.lexoffice.lexofficeFreigeben"))).toBe(3); expect([{ von: "2020-01-04" }, { von: "2099-01-04" }].map((c) => gesteDeckel(g("rs.unterkunft.ablauf.belegung.belegen"), c))).toEqual([3, 4]);   // JUMEAU-3 25.12.2026 : un séjour à venir se retire, un séjour commencé non
    expect(RES_GESTEN.filter((x) => gesteDeckel(x, {}) === 3).every((x) => typeof x.ausfuehren === "function" && (!x.rueckgaengig || !!x.deckelFuer))).toBe(true);   // deckelFuer : le retour existe quand la corbeille est allumée (papierkorb-1224.test.js)
  });
});

describe("V6.reprise · res · ③ raisons", () => {
  it("chaque plafond sans exécuteur a sa raison nommée ; plus aucune raison de prudence", () => {
    for (const [id, r] of Object.entries(RES_REPRISE)) { const x = g(id); expect(x, id).toBeTruthy(); if (!r.ausfuehren) expect(Object.values(RES_GRUENDE)).toContain(x.deckelGrund); }
    const erlaubt = new Set(["Ein begonnener Aufenthalt wird nicht entfernt: nur nach Ja", ...Object.values(RES_GRUENDE), "Ohne Rückweg in der Porte: nur nach Ja", "Handlung des Mitarbeiters selbst", "Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an"]);
    expect(RES_GESTEN.filter((x) => gesteDeckel(x, {}) < 4 && !erlaubt.has(x.deckelGrund || x.deckelFuerGrund)).map((x) => [x.id, x.deckelGrund])).toEqual([]);
    expect(g("rs.kraftstoff.ablauf.lexofficeSchluessel.lexofficeSchluesselSetzen").deckelGrund).toBe(RES_GRUENDE.GEHEIMNIS);
  });
});
