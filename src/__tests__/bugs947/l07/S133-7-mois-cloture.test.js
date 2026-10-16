// ============================================================
//  BUGS-947 · L07 — LE MOIS CLOTURE, ET LE SECOND CLIC.
//
//  Quatre portes du covoiturage, un meme reproche : une garde de mois
//  cloture ne se pose jamais sur une SEULE date.
//
//  S133-7      `fahrgemeinschaften.aendern` ne lisait que `fg.datum`. Un
//              `patch.datum` deplacait donc la Fahrgemeinschaft DANS un mois
//              deja ferme, avec son economie et ses cloches.
//  L07-MOIS-1  `fahrten.aendern` : la meme, sur la Fahrt.
//  L07-MOIS-2  `durchgefuehrtSetzen` ecrivait l economie REELLE d un
//              covoiturage dans un mois arrete. Toutes ses voisines portaient
//              la garde (`statusSetzen`, `empfangBestaetigen`, `aendern`),
//              celle-ci non.
//  S133-6      `stornoKaskade` reecrivait les statuts d un mois ferme.
//
//  Et le piege du double clic (L07-IDEM-1) : `bestaetigen` est idempotent par
//  `quelleVorschlagId` — mais son test d idempotence vivait APRES
//  `pruefeKollision`. Or la piece posee par le PREMIER clic est justement une
//  FG confirmee du meme jour avec le meme equipage : le second clic levait
//  donc une Kollision au lieu de rendre la confirmation deja posee. Un geste
//  idempotent rend son acte, il ne crie pas.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { abschlussRepository } from "../../../modules/abschluss/repository.js";
import {
  fahrgemeinschaftRepository, fahrgemeinschaftenRepository,
} from "../../../modules/fahrgemeinschaft/repository.js";

// Deux mois de BANC : l un ferme, l autre ouvert. Jamais le mois reel.
const ZU = "2026-04";
const OFFEN = "2026-05";
const IM_ZU = ZU + "-15";
const IM_OFFEN = OFFEN + "-12";
const CHEFIN = "P-DP-CH Chefin";

const schliesse = (monat) => abschlussRepository.schliessen({
  monat, akteur: CHEFIN, rolle: "chefin", notiz: "BUGS-947 L07 · banc" });

const FAHRER = { maId: "ma-a", name: "Anna Muster" };
const MITFAHRER = [{ maId: "ma-b", name: "Bernd Klein" }];

const fgDaten = (datum, id = null) => ({
  id, datum, baustelle: "Speyer Bf", treffpunkt: "Netto Speyer",
  abfahrtZeit: "05:30", fahrer: { ...FAHRER }, mitfahrer: MITFAHRER.map((m) => ({ ...m })),
  fahrzeugId: null, privatAuto: true, kmGesamt: 80, ersparnis: 24,
});

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("S133-7 — `aendern` juge l ANCIENNE et la NOUVELLE date", () => {
  it("un mois OUVERT vers un mois OUVERT passe, comme avant", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(fgDaten(IM_OFFEN), CHEFIN);
    const neu = await fahrgemeinschaftenRepository.aendern(fg.id, { datum: OFFEN + "-13" }, CHEFIN);
    expect(neu.datum).toBe(OFFEN + "-13");
  });

  it("une Fahrgemeinschaft ne se deplace pas DANS un mois ferme", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(fgDaten(IM_OFFEN), CHEFIN);
    await schliesse(ZU);
    await expect(fahrgemeinschaftenRepository.aendern(fg.id, { datum: IM_ZU }, CHEFIN))
      .rejects.toThrow(new RegExp(ZU + ".*geschlossen"));
    const liste = await fahrgemeinschaftenRepository.liste();
    expect((liste.find((x) => x.id === fg.id) || {}).datum, "rien n a bouge").toBe(IM_OFFEN);
  });

  it("et elle ne sort pas d un mois ferme non plus (la garde d avant tient)", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(fgDaten(IM_ZU), CHEFIN);
    await schliesse(ZU);
    await expect(fahrgemeinschaftenRepository.aendern(fg.id, { datum: IM_OFFEN }, CHEFIN))
      .rejects.toThrow(/geschlossen/);
  });
});

describe("L07-MOIS-1 — une Fahrt ne se deplace pas DANS un mois ferme", () => {
  const fahrtDaten = (datum) => ({
    datum, baustelle: "Speyer Bf", fahrerId: "ma-a", fahrerName: "Anna Muster",
    fahrzeugId: "", privatAuto: true, abfahrtZeit: "05:30", abfahrtOrt: "Netto Speyer",
  });

  it("mois ouvert vers mois ouvert : rien ne change", async () => {
    const f = await fahrgemeinschaftRepository.anlegen(fahrtDaten(IM_OFFEN), CHEFIN);
    const neu = await fahrgemeinschaftRepository.aendern(f.id, { datum: OFFEN + "-13" }, CHEFIN);
    expect(neu.datum).toBe(OFFEN + "-13");
  });

  it("vers un mois ferme : refus, et la Fahrt reste ou elle etait", async () => {
    const f = await fahrgemeinschaftRepository.anlegen(fahrtDaten(IM_OFFEN), CHEFIN);
    await schliesse(ZU);
    await expect(fahrgemeinschaftRepository.aendern(f.id, { datum: IM_ZU }, CHEFIN))
      .rejects.toThrow(new RegExp(ZU + ".*geschlossen"));
    const liste = await fahrgemeinschaftRepository.liste();
    expect((liste.find((x) => x.id === f.id) || {}).datum).toBe(IM_OFFEN);
  });
});

describe("L07-MOIS-2 — l economie reelle n entre plus dans un mois arrete", () => {
  it("mois ouvert : le geste passe", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(fgDaten(IM_OFFEN), CHEFIN);
    const neu = await fahrgemeinschaftenRepository.durchgefuehrtSetzen(fg.id, true, CHEFIN, {});
    expect(neu.durchgefuehrt).toBe(true);
  });

  it("mois ferme : `durchgefuehrtSetzen` refuse", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(fgDaten(IM_ZU), CHEFIN);
    await schliesse(ZU);
    await expect(fahrgemeinschaftenRepository.durchgefuehrtSetzen(fg.id, true, CHEFIN, {}))
      .rejects.toThrow(/geschlossen/);
    const liste = await fahrgemeinschaftenRepository.liste();
    expect((liste.find((x) => x.id === fg.id) || {}).durchgefuehrt, "l economie reste estimee").toBeFalsy();
  });

  it("et on ne REPREND pas davantage une economie d un mois arrete", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(fgDaten(IM_ZU), CHEFIN);
    await fahrgemeinschaftenRepository.durchgefuehrtSetzen(fg.id, true, CHEFIN, {});
    await schliesse(ZU);
    await expect(fahrgemeinschaftenRepository.durchgefuehrtSetzen(fg.id, false, CHEFIN, {}))
      .rejects.toThrow(/geschlossen/);
  });
});

describe("S133-6 — la cascade de storno ecarte le mois ferme", () => {
  const eintraege = [{ name: FAHRER.name, baustelle: "Speyer Bf", status: "Storniert" },
    { name: MITFAHRER[0].name, baustelle: "Speyer Bf", status: "Storniert" }];

  it("mois ouvert : la cascade agit", async () => {
    await fahrgemeinschaftenRepository.bestaetigen(fgDaten(IM_OFFEN), CHEFIN);
    const r = await fahrgemeinschaftenRepository.stornoKaskade(
      { datum: IM_OFFEN, baustelle: "Speyer Bf", eintraege }, CHEFIN);
    expect(r.length, "la FG touchee est traitee").toBeGreaterThan(0);
  });

  it("mois ferme : la cascade ne reecrit RIEN", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(fgDaten(IM_ZU), CHEFIN);
    await schliesse(ZU);
    const r = await fahrgemeinschaftenRepository.stornoKaskade(
      { datum: IM_ZU, baustelle: "Speyer Bf", eintraege }, CHEFIN);
    expect(r, "best-effort : elle n a pas leve, elle s est abstenue").toEqual([]);
    const liste = await fahrgemeinschaftenRepository.liste();
    expect((liste.find((x) => x.id === fg.id) || {}).status).toBe("Bestätigt");
  });
});

describe("L07-IDEM-1 — le second clic sur bestaetigen rend la confirmation", () => {
  it("deux clics sur le MEME Vorschlag rendent la MEME piece, sans Kollision", async () => {
    const vorschlag = fgDaten(IM_OFFEN, "vs-1");
    const a = await fahrgemeinschaftenRepository.bestaetigen(vorschlag, CHEFIN);
    const b = await fahrgemeinschaftenRepository.bestaetigen(fgDaten(IM_OFFEN, "vs-1"), CHEFIN);
    expect(b.id, "la seconde fois rend la piece deja posee").toBe(a.id);
    const liste = await fahrgemeinschaftenRepository.liste();
    expect(liste.filter((x) => x.quelleVorschlagId === "vs-1"), "une seule FG").toHaveLength(1);
  });

  it("mais un AUTRE Vorschlag avec le meme equipage leve bien la Kollision", async () => {
    await fahrgemeinschaftenRepository.bestaetigen(fgDaten(IM_OFFEN, "vs-1"), CHEFIN);
    await expect(fahrgemeinschaftenRepository.bestaetigen(
      { ...fgDaten(IM_OFFEN, "vs-2"), baustelle: "Karlsruhe Gbf" }, CHEFIN))
      .rejects.toThrow(/bestätigten Fahrgemeinschaft/);
  });
});
