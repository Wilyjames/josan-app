// BUGS-947 · L06 · S176-5 — LE SIGNALEMENT RESTAIT OUVERT POUR TOUJOURS.
//
// `uebergabeFuer` cherche la remise qui FERME un « Material nicht erhalten ».
// Elle compare l'article : par id quand les deux en portent un, par NOM sinon.
// Or un `ausgabe` deja en base ne porte QUE son `artikelId` — ni `name`, ni
// `artikel`. Quand le signalement, lui, n'a pas d'`artikelId` (une saisie
// faite depuis l'ecran de la Schicht), la comparaison mettait un nom en face
// de du VIDE : elle ne pouvait JAMAIS etre vraie. Aucune remise ne fermait
// plus ces signalements, et la cloche de la Materialverwaltung restait
// allumee indefiniment.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { uebergabeFuer, meldungStand, offeneMeldungen, NICHT_ERHALTEN_STAND }
  from "../../../modules/material/nichterhalten.js";
import { materialRepository, MATERIAL_KEY } from "../../../modules/material/repository.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";

const BAU = "Bf Altona";
const INVENTAR = [{ id: "a1", name: "Leitkegel 75 cm", bestand: 20 }];
/** Un signalement SANS artikelId : il ne porte que le NOM de l'article. */
const MELDUNG = {
  id: "m1", datum: "2026-10-12", baustelle: BAU,
  artikel: "Leitkegel 75 cm", artikelId: null, menge: 2, person: "Marek",
  gemeldetAm: "2026-10-12T07:00:00Z", zurueckgezogen: false,
};
/** La remise qui le ferme : stockee comme la base le fait — artikelId SEUL. */
const UEBERGABE = {
  id: "b1", artikelId: "a1", typ: "ausgabe", baustelle: BAU, menge: 2,
  empfaenger: "Marek", empfaengerId: "ma-marek", ts: "2026-10-12T09:00:00Z",
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "P-L06", rolle: "Material" });
});

describe("S176-5 · la remise ferme le signalement, nom resolu par le catalogue", () => {
  it("SANS le catalogue, le juge se comporte comme avant — on ne DEVINE pas un nom", () => {
    expect(uebergabeFuer(MELDUNG, [UEBERGABE]), "aucun nom lisible sur le mouvement").toBe(null);
  });

  it("AVEC le catalogue, la remise est reconnue et ferme le signalement", () => {
    const treffer = uebergabeFuer(MELDUNG, [UEBERGABE], { inventar: INVENTAR });
    expect(treffer, "la remise est trouvee").toBeTruthy();
    expect(treffer.id).toBe("b1");
    expect(meldungStand(MELDUNG, [UEBERGABE], { inventar: INVENTAR }))
      .toBe(NICHT_ERHALTEN_STAND.ERLEDIGT);
  });

  it("LE COMPTE DES SIGNALEMENTS OUVERTS : un avant, zero apres", () => {
    // AVANT la remise : le signalement est ouvert.
    expect(offeneMeldungen([MELDUNG], [], { inventar: INVENTAR })).toHaveLength(1);
    // APRES : il est ferme par un FAIT du magasin, pas par un clic.
    expect(offeneMeldungen([MELDUNG], [UEBERGABE], { inventar: INVENTAR })).toHaveLength(0);
  });

  it("une remise d'un AUTRE article ne ferme rien", () => {
    const autre = { ...UEBERGABE, artikelId: "a2" };
    const inv = [...INVENTAR, { id: "a2", name: "Absperrgitter", bestand: 5 }];
    expect(uebergabeFuer(MELDUNG, [autre], { inventar: inv })).toBe(null);
  });

  it("une remise ANTERIEURE au signalement ne ferme rien — c'est celle qu'il conteste", () => {
    const vorher = { ...UEBERGABE, ts: "2026-10-12T05:00:00Z" };
    expect(uebergabeFuer(MELDUNG, [vorher], { inventar: INVENTAR })).toBe(null);
  });

  it("une remise a une AUTRE personne ne ferme rien", () => {
    const anderer = { ...UEBERGABE, empfaenger: "Jonas", empfaengerId: "ma-jonas" };
    expect(uebergabeFuer(MELDUNG, [anderer], { inventar: INVENTAR })).toBe(null);
  });

  it("quand les DEUX portent un artikelId, le catalogue ne change rien", () => {
    const mitId = { ...MELDUNG, artikelId: "a1" };
    expect(uebergabeFuer(mitId, [UEBERGABE])).toBeTruthy();
    expect(uebergabeFuer(mitId, [UEBERGABE], { inventar: INVENTAR })).toBeTruthy();
  });

  it("LA PORTE : le repository passe son catalogue, donc un signalement ferme ne se reouvre pas", async () => {
    MEM[MATERIAL_KEY] = {
      inventar: INVENTAR.map((a) => ({ ...a })),
      bewegungen: [{ ...UEBERGABE }],
      rueckgaben: [], vorschlagEntscheidungen: [],
      nichtErhalten: [{ ...MELDUNG }], audit: [],
    };
    // Le signalement en base est DEJA ferme par la remise : un second
    // signalement de meme cle doit donc etre un signalement NEUF, et non le
    // premier rendu « wiederholt ».
    const neu = await materialRepository.nichtErhaltenMelden({
      datum: MELDUNG.datum, baustelle: BAU, artikel: MELDUNG.artikel,
      menge: 2, person: "Marek", wer: "P-L06" });
    expect(neu.wiederholt, "l'ancien est clos : celui-ci est un fait neuf").toBeFalsy();
    expect(neu.id).not.toBe("m1");
  });
});
