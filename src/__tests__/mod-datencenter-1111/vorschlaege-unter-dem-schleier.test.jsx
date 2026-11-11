// ============================================================
//  MOD-DATENCENTER 1111 · ⑤ — LE VOILE COUVRE AUSSI LES VORSCHLÄGE.
//
//  R3.3 a posé la règle : « DER SCHLEIER GILT AUCH FÜR DIE REGARDS » — les
//  entrées de la lecture passent par `nurSichtbareKategorien` avant Dossiers,
//  « Zu klären » et la fiche. Les ZEIGER, eux, n'y passaient pas : la file
//  « Zuordnungen zu bestätigen » montrait à QM, Material, Statistik … le
//  Vorschlag posé sur une Lohnabrechnung ou une Krankmeldung qu'ils ne
//  voient pas — son identifiant, la PERSONNE visée, et l'indice (« Der
//  vollständige Name dieser Person steht im Text des Dokuments »). Et le
//  compte de l'onglet « Zu klären » les comptait.
//
//  Ce qui ne bouge pas : un Zeiger dont la pièce n'est PAS dans la lecture
//  (source disparue) reste montré, comme avant ; qui voit la catégorie voit
//  tout, comme avant.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const welt = vi.hoisted(() => ({ lesung: null, zeiger: null }));
vi.mock("react", async (orig) => {
  const { reactDoppel } = await import("./_werkbank.js");
  return reactDoppel(await orig());
});
vi.mock("../../modules/datencenter/hooks.js", async () => {
  const { dzDoppel } = await import("./_werkbank.js");
  return { useDatencenter: () => dzDoppel(), QUELLEN_QK: ["datencenter", "quellen"] };
});
vi.mock("../../modules/datencenter/lesungHook.js", () => ({
  useDatencenterLesung: () => ({ lesung: welt.lesung, lage: null, zeiger: welt.zeiger, registerFehler: null, refresh: () => {} }),
}));

const { krochenNeu, rendern, mitAnker } = await import("./_werkbank.js");
const { zeigerUnterSchleier, situationenAus } = await import("../../modules/datencenter/blicke.js");
const { nurSichtbareKategorien } = await import("../../modules/datencenter/logic.js");
const { default: DatencenterView } = await import("../../modules/datencenter/components/DatencenterView.jsx");
const { default: DatencenterSituationen } = await import("../../modules/datencenter/components/DatencenterSituationen.jsx");

const E = (wurzel, kategorie, name) => ({ wurzel, kategorie, name, wurzelArt: "persistent", zeiger: [], herkunft: { quelleIds: [wurzel] } });
const EINTRAEGE = [E("reg:lohn-1", "lohn", "Lohnabrechnung 10/2026 Banc"), E("reg:au-1", "au", "Krankmeldung Banc"), E("reg:ln-1", "ln", "LN KW40")];
const Z = (wurzel) => ({ id: "z:" + wurzel, wurzel, ziel: { art: "person", id: "banc-ma-1" }, rolle: "betrifft", bestaetigt: false,
  gesetztAm: "2026-11-01T08:00:00Z", indizien: [{ art: "name_im_text", text: "Der vollständige Name dieser Person steht im Text des Dokuments" }] });
const ZEIGER = [Z("reg:lohn-1"), Z("reg:au-1"), Z("reg:ln-1"), Z("reg:verschwunden")];

beforeEach(() => { krochenNeu(); welt.lesung = { eintraege: EINTRAEGE, stand: { fehlendeQuellen: [] } }; welt.zeiger = ZEIGER; });

describe("la règle, seule", () => {
  it("un profil sans la paie ni la santé ne reçoit pas les Zeiger de ces pièces", () => {
    for (const rolle of ["qm", "material", "statistiker"]) {
      const sicht = nurSichtbareKategorien(EINTRAEGE, rolle);
      const z = zeigerUnterSchleier(ZEIGER, EINTRAEGE, sicht).map((x) => x.wurzel);
      expect(z, rolle).toEqual(["reg:ln-1", "reg:verschwunden"]);
      const s = situationenAus({ eintraege: sicht, zeiger: zeigerUnterSchleier(ZEIGER, EINTRAEGE, sicht), stand: { fehlendeQuellen: [] } });
      expect(s.vorschlaege.every((v) => v.eintrag || v.zeiger.wurzel === "reg:verschwunden"), rolle).toBe(true);
    }
  });

  it("la Chefin garde les quatre ; la paie garde SA paie mais pas la santé", () => {
    expect(zeigerUnterSchleier(ZEIGER, EINTRAEGE, nurSichtbareKategorien(EINTRAEGE, "chefin"))).toHaveLength(4);
    expect(zeigerUnterSchleier(ZEIGER, EINTRAEGE, nurSichtbareKategorien(EINTRAEGE, "lohn")).map((x) => x.wurzel))
      .toEqual(["reg:lohn-1", "reg:ln-1", "reg:verschwunden"]);
  });

  it("« non mesuré » reste « non mesuré » : null ne devient pas une liste vide", () => {
    expect(zeigerUnterSchleier(null, EINTRAEGE, [])).toBe(null);
  });
});

describe("à l'écran : « Zu klären » d'un profil Material", () => {
  const zuKlaeren = (drole) => {
    let k = rendern(DatencenterView, { data: { weeks: [] }, toast: () => {}, drole });
    mitAnker(k, "datencenter.blick.situationen")[0].el.props.onClick();
    k = rendern(DatencenterView, { data: { weeks: [] }, toast: () => {}, drole });
    const tab = mitAnker(k, "datencenter.blick.situationen")[0];
    const schirm = k.find((n) => n.tag === "#bauteil" && n.el.type === DatencenterSituationen);
    return { tab, vorschlaege: schirm.el.props.situationen.vorschlaege };
  };

  it("la file ne porte ni la Lohnabrechnung ni la Krankmeldung, et l'onglet ne les compte pas", () => {
    const { vorschlaege } = zuKlaeren("material");
    expect(vorschlaege.map((v) => v.zeiger.wurzel)).toEqual(["reg:ln-1", "reg:verschwunden"]);
  });

  it("la Chefin lit les quatre, comme avant", () => {
    expect(zuKlaeren("chefin").vorschlaege).toHaveLength(4);
  });
});
