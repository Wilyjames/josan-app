//  S056-4 (LOW) — un lien SANS date de pose comptait comme un lien qui
//  existait.
//
//  Le filtre de `zeigerDamals` laissait passer `!z.gesetztAm` : un
//  rattachement dont on ignore QUAND il a ete pose etait traite comme pose
//  avant le Stichtag. Or la maison juge l'inconnu autrement partout ailleurs :
//  un dossier dont la reception est inconnue rend « nicht bewertet » et ne
//  compte pas comme present (`zumStichtag.eingangUnbekannt`). Deux ignorances
//  de la meme nature se jugeaient donc differemment, et celle-ci au benefice
//  d'un vert.
import { describe, it, expect, vi } from "vitest";

vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));
import { schichtDeckung } from "../../../lib/dokument/schichtDeckung.js";
import { DECKUNG } from "../../../lib/dokument/deckung.js";
import { postfachLesen, attentenAusPlan } from "../../../modules/ln/postfach.js";
import { LNW_VORLAGE_ID } from "../../../lib/lnwVordruck.js";
import { LNW_INFRAGO } from "../../../lib/kunden.js";
import { D_ANGENOMMEN } from "../../../lib/dokument/objekt.js";

const KASTEN = { key: "28.09-04.10.26|0", weekTag: "28.09-04.10.26", bi: 0,
  titel: "Baustelle Muster", kunde: "Kunde Muster", anr: "A-MUSTER-40",
  tage: { 3: "2026-10-01", 4: "2026-10-02" } };
const VOLL = { fehlendeQuellen: [] };
const ln = (id, over = {}) => ({
  id, wurzel: id, version: 1, vorlage: LNW_VORLAGE_ID(LNW_INFRAGO), vorlageVersion: "1",
  baustelle: "fremd|9", zeitraum: null, zustand: "zurück erhalten",
  rueckgabe: { dateiId: "r-1", name: "scan.pdf", woche: "", version: 1, am: "2026-10-02T09:00:00.000Z", von: null },
  entscheidungen: [{ art: D_ANGENOMMEN, am: "2026-10-02T10:00:00.000Z", von: "Muster Manager", version: 1 }],
  erstelltAm: "2026-10-02T08:00:00.000Z", eingang: { art: "digital", am: "2026-10-02T09:00:00.000Z" },
  ...over,
});
const SCHICHT = { sid: "s1", datum: "2026-10-01", baustelleKey: KASTEN.key, baustelle: KASTEN.titel,
  kunde: "Kunde Muster", bestaetigt: true, bestaetigtDurch: "befund" };
const fremd = () => postfachLesen({ dokumente: [ln("ln-z")], klassisch: {}, kaesten: [KASTEN] }).dossiers;

const zeiger = (over = {}) => ({
  id: "z1", wurzel: "ln-z", ziel: { art: "schicht", id: "s1" }, rolle: "decktSchichten",
  bestaetigt: true, herkunft: "hand",
  gesetztAm: "2026-10-02T09:30:00.000Z", gesetztVon: "Muster Manager", ...over,
});
const lis = (z, bekanntAm) => schichtDeckung({
  erwartungen: attentenAusPlan([SCHICHT]), dossiers: fremd(), zeiger: z, stand: VOLL, bekanntAm,
});

describe("S056-4 — un lien sans date ne prouve pas qu'il existait au Stichtag", () => {
  it("au Stichtag, un lien sans date de pose rend NICHT_BEWERTET", () => {
    const r = lis([zeiger({ gesetztAm: null })], "2026-10-05T00:00:00.000Z");
    expect(r.ergebnis).toBe(DECKUNG.NICHT_BEWERTET);
    expect(r.ergebnisse[0].fehlend.map((f) => f.art)).toContain("zeiger");
  });

  it("avec sa date, le meme lien couvre", () => {
    expect(lis([zeiger()], "2026-10-05T00:00:00.000Z").ergebnis).toBe(DECKUNG.GEDECKT);
  });

  it("sans Stichtag, la date de pose ne decide de rien : le lien couvre", () => {
    expect(lis([zeiger({ gesetztAm: null })], null).ergebnis).toBe(DECKUNG.GEDECKT);
  });

  it("un lien sans date qui ne change RIEN au verdict ne le trouble pas", () => {
    //  Il vise une autre Schicht : la lecture reste celle d'avant.
    const r = lis([zeiger(), zeiger({ id: "z2", ziel: { art: "schicht", id: "s9" }, gesetztAm: null })],
      "2026-10-05T00:00:00.000Z");
    expect(r.ergebnis).toBe(DECKUNG.GEDECKT);
  });
});
