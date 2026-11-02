//  S056-3 (MEDIUM) — zero couvert se disait « il manque », meme quand une
//  preuve existait.
//
//  Avec `gedeckt === 0` et PLUSIEURS sortes de resultats — une Schicht dont le
//  LN attend le controle du LN-Management (`pruefung`), une autre dont le
//  retour signe est attendu (`teilweise`) — le verdict d'ensemble tombait sur
//  FEHLT : « Kein zulaessiger Nachweis ». Cela CACHE qu'une preuve existe, ou
//  qu'elle est en cours d'examen. Un dossier qu'on croit vide n'appelle pas la
//  meme action qu'un dossier dont on attend une signature.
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
const zurueck = { dateiId: "r-1", name: "scan.pdf", woche: "", version: 1, am: "2026-10-02T09:00:00.000Z", von: null };

const ln = (id, von, bis, over = {}) => ({
  id, wurzel: id, version: 1, vorlage: LNW_VORLAGE_ID(LNW_INFRAGO), vorlageVersion: "1",
  baustelle: KASTEN.key, zeitraum: { von, bis },
  erstelltAm: "2026-10-02T08:00:00.000Z", eingang: { art: "digital", am: "2026-10-02T09:00:00.000Z" },
  ...over,
});
//  ① revenu signe mais PAS encore accepte → pruefung
const inPruefung = (id, tag) => ln(id, tag, tag, { zustand: "zurück erhalten", rueckgabe: zurueck, entscheidungen: [] });
//  ② encore un brouillon chez nous → teilweise (en preparation)
const inVorbereitung = (id, tag) => ln(id, tag, tag, { zustand: "Entwurf", rueckgabe: null, entscheidungen: [] });
//  ③ revenu et accepte → gedeckt
const fertig = (id, tag) => ln(id, tag, tag, {
  zustand: "zurück erhalten", rueckgabe: zurueck,
  entscheidungen: [{ art: D_ANGENOMMEN, am: "2026-10-02T10:00:00.000Z", von: "Muster Manager", version: 1 }],
});

const schicht = (sid, datum) => ({ sid, datum, baustelleKey: KASTEN.key, baustelle: KASTEN.titel,
  kunde: "Kunde Muster", bestaetigt: true, bestaetigtDurch: "befund" });
const lis = (dokumente, schichten) => schichtDeckung({
  erwartungen: attentenAusPlan(schichten),
  dossiers: postfachLesen({ dokumente, klassisch: {}, kaesten: [KASTEN] }).dossiers,
  stand: VOLL,
});

describe("S056-3 — zero couvert ne cache plus la preuve qui existe", () => {
  it("melange pruefung + teilweise : TEILWEISE, pas FEHLT", () => {
    const r = lis([inPruefung("ln-1", "2026-10-01"), inVorbereitung("ln-2", "2026-10-02")],
      [schicht("s1", "2026-10-01"), schicht("s2", "2026-10-02")]);
    const arten = r.ergebnisse.map((x) => x.ergebnis);
    expect(arten).toContain(DECKUNG.PRUEFUNG);
    expect(arten).toContain(DECKUNG.TEILWEISE);
    expect(r.anteil.gedeckt).toBe(0);
    expect(r.ergebnis).toBe(DECKUNG.TEILWEISE);
  });

  it("melange pruefung + fehlt : PRUEFUNG, pas FEHLT", () => {
    const r = lis([inPruefung("ln-1", "2026-10-01")],
      [schicht("s1", "2026-10-01"), schicht("s3", "2026-10-03")]);
    const arten = r.ergebnisse.map((x) => x.ergebnis);
    expect(arten).toContain(DECKUNG.PRUEFUNG);
    expect(arten).toContain(DECKUNG.FEHLT);
    expect(r.anteil.gedeckt).toBe(0);
    expect(r.ergebnis).toBe(DECKUNG.PRUEFUNG);
  });

  it("vraiment rien : FEHLT, et c'est toujours la verite", () => {
    const r = lis([], [schicht("s1", "2026-10-01"), schicht("s2", "2026-10-02")]);
    expect(r.ergebnis).toBe(DECKUNG.FEHLT);
  });

  it("une seule sorte garde sa sorte, comme avant", () => {
    const r = lis([inPruefung("ln-1", "2026-10-01")], [schicht("s1", "2026-10-01")]);
    expect(r.ergebnis).toBe(DECKUNG.PRUEFUNG);
  });

  it("et des qu'une Schicht est couverte, le melange reste TEILWEISE", () => {
    const r = lis([fertig("ln-1", "2026-10-01"), inPruefung("ln-2", "2026-10-02")],
      [schicht("s1", "2026-10-01"), schicht("s2", "2026-10-02")]);
    expect(r.anteil.gedeckt).toBe(1);
    expect(r.ergebnis).toBe(DECKUNG.TEILWEISE);
  });
});
