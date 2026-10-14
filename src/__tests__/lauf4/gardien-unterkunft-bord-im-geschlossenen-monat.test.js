// ============================================================
//  LAUF 4 · LOT D3 · LE BORD QUI SE DÉPLACE À L'INTÉRIEUR DU MOIS CLOS.
//
//  CE BANC NE REDIT PAS LE CONSTAT ①. Il vit chez
//  `befunde-01-auszug-monat-geschlossen.test.js`, qui prouve en dix-sept
//  clauses que `freigeben` et `belegungAendern` refusent désormais un bord
//  posé dans un mois CLOS, et que le registre cite enfin un APPEL.
//
//  CE QUI RESTAIT OUVERT. La première correction lisait le non-geste sur le
//  MOIS : `if (altM === neuM) continue`. Un bord déplacé À L'INTÉRIEUR du
//  mois clos — le début d'un séjour qui passe du 02 au 05 novembre — a donc
//  le même mois avant et après, et passait sans un mot. Trois nuits
//  quittaient pourtant un mois dont la paie et la répartition du loyer ont
//  déjà été lues : exactement le dommage que le constat ① nomme, par la
//  porte d'à côté. Le non-geste se lit sur la VALEUR, pas sur le mois.
//
//  ET LE VERROU NE DOIT PAS REFUSER PLUS. Un verrou qu'on contourne ne
//  protège rien : la section ② borne la correction. Un bord reposé à
//  l'identique, un patch qui ne déplace aucune nuit (le lit, le nom) et un
//  mois ouvert passent — sinon le ✎ du séjour deviendrait inutilisable et le
//  geste se saisirait ailleurs, hors trace.
//
//  MÉTHODE. Les portes sont JOUÉES sur le magasin en mémoire (MEM/DEMO),
//  jamais lues : on ferme un mois, on pousse le geste, on regarde ce que le
//  magasin contient APRÈS.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

// Les cloches sont interceptées : on veut les LIRE, pas les livrer.
const GESENDET = [];
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GESENDET.push(n); return n; } } };
});

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { verlaufListe, setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { abschlussRepository, ABSCHLUSS_KEY } = await import("../../modules/abschluss/repository.js");
const { unterkunftRepository } = await import("../../modules/unterkunft/repository.js");

const MONAT_ZU = "2026-11";
const VON = "2026-11-02";
const VON_SPAETER = "2026-11-05";
const BIS_IM_MONAT = "2026-11-20";
const BIS_SPAETER = "2026-11-25";

async function monatSchliessen(monat) {
  const vorher = (await S.sGet(ABSCHLUSS_KEY)) || {};
  await S.sSet(ABSCHLUSS_KEY, { ...vorher, [monat]: { monat, status: "geschlossen",
    von: "Wilfrid", ts: new Date().toISOString() } });
  expect(await abschlussRepository.istGeschlossen(monat)).toBe(true);
}

async function hausMitBelegung({ von = VON, bis = "" } = {}) {
  const haus = await unterkunftRepository.anlegen({
    name: "D3 Haus Süd", adresse: "Lindenweg 7", plaetze: 4, kostenMonat: 1200,
    betten: ["B1", "B2", "B3", "B4"],
  }, "Wilfrid");
  await unterkunftRepository.belegen(haus.id, {
    maId: "M02", name: "Hasan Yildiz", von, bis, bett: "B1",
  }, "Wilfrid");
  const u = (await unterkunftRepository.liste()).find((x) => x.id === haus.id);
  return { haus: u, belegung: u.belegungen[0] };
}

const belegungLesen = async (hausId, belegungId) => {
  const u = (await unterkunftRepository.liste()).find((x) => x.id === hausId);
  return (u.belegungen || []).find((b) => b.id === belegungId);
};

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  GESENDET.length = 0;
  setVerlaufAkteur({ name: "Wilfrid", rolle: "Administrator" });
});

// ------------------------------------------------------------
//  ① LE BORD QUI BOUGE SANS CHANGER DE MOIS
// ------------------------------------------------------------
describe("① Déplacer un bord À L'INTÉRIEUR du mois clos", () => {
  it("le `von` qui passe du 02 au 05 novembre est REFUSÉ — trois nuits quittaient un mois payé", async () => {
    await monatSchliessen(MONAT_ZU);
    const { haus, belegung } = await hausMitBelegung();
    await expect(unterkunftRepository.belegungAendern(
      haus.id, belegung.id, { von: VON_SPAETER }, "Wilfrid",
    )).rejects.toThrow(new RegExp(MONAT_ZU));
    expect((await belegungLesen(haus.id, belegung.id)).von).toBe(VON);
  });

  it("le `bis` qui passe du 20 au 25 novembre est REFUSÉ — cinq nuits entraient dans un mois arrêté", async () => {
    await monatSchliessen(MONAT_ZU);
    const { haus, belegung } = await hausMitBelegung({ bis: BIS_IM_MONAT });
    await expect(unterkunftRepository.belegungAendern(
      haus.id, belegung.id, { bis: BIS_SPAETER }, "Wilfrid",
    )).rejects.toThrow(new RegExp(MONAT_ZU));
    expect((await belegungLesen(haus.id, belegung.id)).bis).toBe(BIS_IM_MONAT);
  });

  it("le refus nomme son mois dans `monatGeschlossen`, comme les treize autres portes", async () => {
    await monatSchliessen(MONAT_ZU);
    const { haus, belegung } = await hausMitBelegung();
    await expect(unterkunftRepository.belegungAendern(
      haus.id, belegung.id, { von: VON_SPAETER }, "Wilfrid",
    )).rejects.toMatchObject({ monatGeschlossen: MONAT_ZU });
  });

  it("ni Verlauf ni cloche : le refus précède l'écriture", async () => {
    await monatSchliessen(MONAT_ZU);
    const { haus, belegung } = await hausMitBelegung();
    // La pose du sejour a deja sonne « Unterkunft zugewiesen » : le temoin se
    // remet a zero, sinon il compterait la cloche du montage et non celle du
    // geste qu'on mesure.
    GESENDET.length = 0;
    await unterkunftRepository.belegungAendern(
      haus.id, belegung.id, { von: VON_SPAETER }, "Wilfrid").catch(() => {});
    expect((await verlaufListe()).filter((e) => e.aktion === "belegung_geaendert")).toHaveLength(0);
    expect(GESENDET).toHaveLength(0);
  });

  it("`freigeben` tenait déjà ce cas : raccourcir DANS le mois clos est refusé", async () => {
    // Elle juge le mois d'arrivée sans condition — ce banc le fige pour que
    // la correction du `continue` ne se perde pas en repassant par ici.
    await monatSchliessen(MONAT_ZU);
    const { haus, belegung } = await hausMitBelegung({ bis: BIS_SPAETER });
    await expect(unterkunftRepository.freigeben(
      haus.id, belegung.id, BIS_IM_MONAT, "Wilfrid",
    )).rejects.toThrow(new RegExp(MONAT_ZU));
    expect((await belegungLesen(haus.id, belegung.id)).bis).toBe(BIS_SPAETER);
  });
});

// ------------------------------------------------------------
//  ② CE QUE LE VERROU NE DOIT PAS REFUSER
// ------------------------------------------------------------
describe("② Les bornes du verrou", () => {
  it("un bord reposé à l'IDENTIQUE ne lève pas : on ne refuse pas un non-geste", async () => {
    await monatSchliessen(MONAT_ZU);
    const { haus, belegung } = await hausMitBelegung({ bis: BIS_IM_MONAT });
    const nb = await unterkunftRepository.belegungAendern(
      haus.id, belegung.id, { von: VON, bis: BIS_IM_MONAT }, "Wilfrid");
    expect(nb.von).toBe(VON);
    expect(nb.bis).toBe(BIS_IM_MONAT);
  });

  it("un patch qui ne touche ni `von` ni `bis` passe : le lit ne déplace aucune nuit", async () => {
    await monatSchliessen(MONAT_ZU);
    const { haus, belegung } = await hausMitBelegung();
    const nb = await unterkunftRepository.belegungAendern(
      haus.id, belegung.id, { bett: "B2", name: "Hasan Y." }, "Wilfrid");
    expect(nb.bett).toBe("B2");
    expect((await belegungLesen(haus.id, belegung.id)).bett).toBe("B2");
  });

  it("un bord déplacé dans un mois OUVERT passe, même sur un séjour né dans le mois clos", async () => {
    await monatSchliessen(MONAT_ZU);
    const { haus, belegung } = await hausMitBelegung({ bis: "2026-12-10" });
    // Seules des nuits de décembre bougent : novembre ne bouge pas.
    const nb = await unterkunftRepository.belegungAendern(
      haus.id, belegung.id, { bis: "2026-12-20" }, "Wilfrid");
    expect(nb.bis).toBe("2026-12-20");
    expect(await abschlussRepository.istGeschlossen("2026-12")).toBe(false);
  });

  it("TÉMOIN CONTRAIRE : sans clôture, le même déplacement intra-mois passe", async () => {
    const { haus, belegung } = await hausMitBelegung();
    const nb = await unterkunftRepository.belegungAendern(
      haus.id, belegung.id, { von: VON_SPAETER }, "Wilfrid");
    expect(nb.von).toBe(VON_SPAETER);
  });
});
