//  S056-2 (MEDIUM) — un lien ferme APRES le Stichtag disparaissait de ce
//  jour-la.
//
//  `zeigerDamals` ne filtre que sur la date de POSE : un Zeiger pose avant le
//  Stichtag passait. Mais il gardait son `geschlossenAm`, et `postfachDeckung`
//  l'ecarte ensuite par `zeigerOffen`. Un rattachement valable au Stichtag et
//  ferme la semaine suivante sortait donc de la lecture « ce qui etait connu
//  ce jour-la », et la couverture a cette date se lisait SOUS-ESTIMEE : la
//  maison s'accusait d'un manque qu'elle n'avait pas.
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
  tage: { 3: "2026-10-01", 4: "2026-10-02", 5: "2026-10-03" } };
const VOLL = { fehlendeQuellen: [] };
const ln = (id, von, bis, over = {}) => ({
  id, wurzel: id, version: 1, vorlage: LNW_VORLAGE_ID(LNW_INFRAGO), vorlageVersion: "1",
  baustelle: KASTEN.key, zeitraum: { von, bis },
  zustand: "zurück erhalten",
  rueckgabe: { dateiId: "r-1", name: "scan.pdf", woche: "", version: 1, am: "2026-10-02T09:00:00.000Z", von: null },
  entscheidungen: [{ art: D_ANGENOMMEN, am: "2026-10-02T10:00:00.000Z", von: "Muster Manager", version: 1 }],
  erstelltAm: "2026-10-02T08:00:00.000Z", eingang: { art: "digital", am: "2026-10-02T09:00:00.000Z" },
  ...over,
});
const SCHICHT = { sid: "s1", datum: "2026-10-01", baustelleKey: KASTEN.key, baustelle: KASTEN.titel,
  kunde: "Kunde Muster", bestaetigt: true, bestaetigtDurch: "befund" };
//  Une piece rangee sur un AUTRE Kasten : seul le Zeiger la relie a s1.
const fremd = () => postfachLesen({
  dokumente: [ln("ln-z", "2026-10-01", "2026-10-01", { baustelle: "fremd|9", zeitraum: null })],
  klassisch: {}, kaesten: [KASTEN],
}).dossiers;

const STICHTAG = "2026-10-05T00:00:00.000Z";
const zeiger = (over = {}) => ({
  id: "z1", wurzel: "ln-z", ziel: { art: "schicht", id: "s1" }, rolle: "decktSchichten",
  bestaetigt: true, herkunft: "hand",
  gesetztAm: "2026-10-02T09:30:00.000Z", gesetztVon: "Muster Manager", ...over,
});
const deckung = (z, bekanntAm = STICHTAG) => schichtDeckung({
  erwartungen: attentenAusPlan([SCHICHT]), dossiers: fremd(), zeiger: z, stand: VOLL, bekanntAm,
}).ergebnis;

describe("S056-2 — un lien ferme apres le Stichtag comptait encore ce jour-la", () => {
  it("pose avant, ferme APRES : au Stichtag la Schicht etait couverte", () => {
    expect(deckung([zeiger({ geschlossenAm: "2026-10-09T08:00:00.000Z" })])).toBe(DECKUNG.GEDECKT);
  });

  it("pose avant, ferme AVANT : au Stichtag elle ne l'etait plus", () => {
    expect(deckung([zeiger({ geschlossenAm: "2026-10-03T08:00:00.000Z" })])).toBe(DECKUNG.FEHLT);
  });

  it("pose APRES le Stichtag : il ne comptait pas, et ne compte toujours pas", () => {
    expect(deckung([zeiger({ gesetztAm: "2026-10-09T08:00:00.000Z" })])).toBe(DECKUNG.FEHLT);
  });

  it("sans Stichtag, un lien ferme reste ferme", () => {
    expect(deckung([zeiger({ geschlossenAm: "2026-10-09T08:00:00.000Z" })], null)).toBe(DECKUNG.FEHLT);
    expect(deckung([zeiger()], null)).toBe(DECKUNG.GEDECKT);
  });

  it("un lien ouvert pose avant couvre, comme avant", () => {
    expect(deckung([zeiger()])).toBe(DECKUNG.GEDECKT);
  });
});
