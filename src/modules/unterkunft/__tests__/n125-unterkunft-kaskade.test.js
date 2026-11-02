// ============================================================
//  13.08 · DÉFAUT n°125 — LA MAISON PARTAIT SEULE.
//
//  Mesuré en finissant S-150. Après avoir supprimé les quatre
//  `FINALTEST-UK-*` par l'écran, l'inventaire des magasins montrait :
//
//      state:unterkunft            → 0   ✓
//      state:unterkunft_vertraege  → 4   ✗
//
//  Des contrats de location rattachés à un logement qui n'existe plus. C'est
//  la définition même d'un orphelin, et précisément ce que S-150 cherche :
//  « la suppression laisse-t-elle des orphelins ? »
//
//  ET LE DIALOGUE LE PROMETTAIT. Le n°124 venait d'écrire, une heure plus
//  tôt : « Verträge & Zuordnungen dieser Unterkunft gehen mit. » La promesse
//  était de MOI, et le code ne la tenait pas — la faute exacte que ce journal
//  traque depuis le S-087 : un libellé qui annonce plus que la règle.
//
//  CE QUI PART, ET CE QUI RESTE — corrigé APRÈS coup, et c'est le sujet.
//
//  Ma première cascade emportait aussi les CONTRATS et les PAIEMENTS. L'écran
//  Verträge énonce pourtant la règle, noir sur blanc :
//
//      « Ein Vertrag wird nie gelöscht — er wird beendet und bleibt lesbar. »
//
//  Un contrat porte un bailleur et des montants ; une échéance porte un loyer
//  versé. Ce sont des TRACES FINANCIÈRES, au même titre que le Verlauf : ce
//  qui a été engagé ne cesse pas de l'avoir été parce que la maison sort du
//  parc. Les effacer aurait détruit une comptabilité — précisément ce que le
//  n°121 interdit de faire par confusion, et je l'ai refait dans l'autre sens.
//
//  Seule l'AFFECTATION s'en va : elle logeait quelqu'un ICI, pour un chantier.
//  La maison partie, elle ne décrit plus rien.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { unterkunftRepository, UNTERKUNFT_KEY, UNTERKUNFT_VERTRAG_KEY,
  UNTERKUNFT_ZUORDNUNG_KEY, UNTERKUNFT_ZAHLUNG_KEY } from "../repository.js";

const UK_A = { id: "u-a", name: "FINALTEST-UK-01", plaetze: 12, belegungen: [] };
const UK_B = { id: "u-b", name: "ANDERE-UK", plaetze: 4, belegungen: [] };

beforeEach(async () => {
  setDemo(true);
  MEM[UNTERKUNFT_KEY] = { unterkuenfte: [UK_A, UK_B] };
  // LA FORME RÉELLE, lue en production le 13.08 : ces magasins sont des
  // ENVELOPPES, pas des tableaux. Mon premier fixture les écrivait à plat —
  // il passait, et la production ne bougeait pas. C'est la cinquième fois que
  // ce journal voit un banc recopier l'hypothèse au lieu de lire la donnée.
  MEM[UNTERKUNFT_VERTRAG_KEY] = { vertraege: [
    { id: "v1", unterkunftId: "u-a", betrag: 3000 },
    { id: "v2", unterkunftId: "u-a", betrag: 500 },
    { id: "v3", unterkunftId: "u-b", betrag: 900 },   // l'AUTRE maison
  ] };
  MEM[UNTERKUNFT_ZUORDNUNG_KEY] = { zuordnungen: [
    { id: "z1", unterkunftId: "u-a", baustelle: "BAU-1" },
    { id: "z2", unterkunftId: "u-b", baustelle: "BAU-2" },
  ] };
  MEM[UNTERKUNFT_ZAHLUNG_KEY] = { zahlungen: [
    { id: "uz:v1:2026-08", vertragId: "v1", monat: "2026-08", betragSoll: 3000 },
    { id: "uz:v3:2026-08", vertragId: "v3", monat: "2026-08", betragSoll: 900 },
    { id: "p-direct", unterkunftId: "u-a", monat: "2026-09", betragSoll: 100 },
  ] };
});

/** On relit comme l'app relit — par l'enveloppe. */
const reste = (k) => {
  const v = MEM[k];
  if (Array.isArray(v)) return v;
  const premier = v && Object.values(v)[0];
  return Array.isArray(premier) ? premier : [];
};

describe("n°125 · supprimer une maison emporte ce qui n'a plus d'objet", () => {
  it("① le défaut, reproduit : l'affectation de CETTE maison part", async () => {
    await unterkunftRepository.loeschen("u-a", "Test", "Testdaten");
    expect(reste(UNTERKUNFT_ZUORDNUNG_KEY).filter((z) => z.unterkunftId === "u-a"),
      "elle logeait quelqu'un ICI — la maison partie, elle ne décrit plus rien").toEqual([]);
  });

  it("② LES CONTRATS RESTENT — « Ein Vertrag wird nie gelöscht »", async () => {
    await unterkunftRepository.loeschen("u-a", "Test", "Testdaten");
    const ids = reste(UNTERKUNFT_VERTRAG_KEY).map((v) => v.id);
    expect(ids, "un contrat porte un bailleur et des montants : c'est de la comptabilité")
      .toEqual(["v1", "v2", "v3"]);
  });

  it("③ les paiements restent aussi — un loyer versé l'a été", async () => {
    await unterkunftRepository.loeschen("u-a", "Test", "Testdaten");
    const ids = reste(UNTERKUNFT_ZAHLUNG_KEY).map((z) => z.id);
    expect(ids).toContain("uz:v1:2026-08");
    expect(ids).toContain("p-direct");
  });

  it("④ L'AUTRE MAISON N'EST PAS TOUCHÉE — le point qui compte", async () => {
    await unterkunftRepository.loeschen("u-a", "Test", "Testdaten");
    expect(reste(UNTERKUNFT_ZUORDNUNG_KEY).map((z) => z.id), "l'affectation de UK-B reste").toEqual(["z2"]);
    expect((MEM[UNTERKUNFT_KEY].unterkuenfte || []).map((u) => u.id)).toEqual(["u-b"]);
  });

  it("⑤ ce que le dialogue promet, le code le fait — ET RIEN DE PLUS", async () => {
    // Le texte annonce « Zuordnungen … gehen mit » et « Verträge & Zahlungen
    // bleiben lesbar ». Les deux moitiés doivent être vraies : un dialogue qui
    // promet une destruction qui n'a pas lieu est aussi faux que l'inverse.
    await unterkunftRepository.loeschen("u-a", "Test", "Testdaten");
    expect(reste(UNTERKUNFT_ZUORDNUNG_KEY).filter((z) => z.unterkunftId === "u-a")).toEqual([]);
    expect(reste(UNTERKUNFT_VERTRAG_KEY).filter((v) => v.unterkunftId === "u-a").length,
      "les deux contrats de u-a sont toujours lisibles").toBe(2);
  });

  it("⑥ supprimer une maison SANS contrat ne casse rien", async () => {
    MEM[UNTERKUNFT_VERTRAG_KEY] = { vertraege: [] };
    MEM[UNTERKUNFT_ZAHLUNG_KEY] = { zahlungen: [] };
    await expect(unterkunftRepository.loeschen("u-a", "Test", "Testdaten")).resolves.toBe(true);
  });

  it("⑧ LA FORME : les magasins restent des enveloppes après la cascade", async () => {
    // Si la cascade réécrivait un tableau nu, tout le reste du module —
    // `_vertraege.liste()` et consorts — lirait zéro contrat le lendemain.
    await unterkunftRepository.loeschen("u-a", "Test", "Testdaten");
    expect(Array.isArray(MEM[UNTERKUNFT_ZUORDNUNG_KEY]), "jamais un tableau nu").toBe(false);
    expect(Array.isArray(MEM[UNTERKUNFT_ZUORDNUNG_KEY].zuordnungen)).toBe(true);
  });

  it("⑦ une maison inconnue ne détruit rien au passage", async () => {
    const avant = JSON.stringify(MEM[UNTERKUNFT_ZUORDNUNG_KEY]);
    expect(await unterkunftRepository.loeschen("u-inconnue", "Test", "x")).toBe(false);
    expect(JSON.stringify(MEM[UNTERKUNFT_ZUORDNUNG_KEY])).toBe(avant);
  });
});
