// ============================================================
//  BUGS-947 · LOT L09 — LE POSTFACH : CE QUI COUVRE, CE QUI N'EST PAS MESURÉ,
//  ET UNE PÉRIODE QUI NE SE COUPE PLUS EN SILENCE.
//
//  S159-8 (`postfach.js` L1073-1080, 1144-1147) — `deckung` rangeait TOUS les
//  dossiers dans les listes couvrantes, refus compris. `deckungsStandVon`
//  rendait alors PRUEFUNG_ERWARTET dès qu'une pièce existait, même refusée :
//  l'attente ne devenait JAMAIS `LN_FEHLT`, la prestation confirmée sans
//  Nachweis valable sortait de la file, et la clôture de la semaine la
//  comptait couverte.
//
//  S160-1 (`postfach.js` L1231) — sans plan lu, un dépôt du flux classique
//  sort sans chantier ni période (il les tient de la clé positionnelle du
//  plan) et passait le filtre `lnScanOhneZuordnung` : la file annonçait des
//  scans non rangés là où rien n'avait été mesuré.
//
//  S160-2 (`postfach.js` L163-178) — la boucle s'arrêtait à 400 jours et
//  rendait la liste COUPÉE, sans signal, alors que son propre commentaire
//  promet « il le DIT en s'arrêtant plutôt qu'en tronquant ». La liste
//  coupée pilotait ensuite la couverture et le libellé « bis ».
// ============================================================
import { describe, it, expect } from "vitest";
import {
  tageZwischen, MAX_TAGE_JE_LN, deckung, dossierAbgelehnt, postfachQuellen,
  postfachLesen, attentenAusPlan, kwSchliessbar,
  ERWARTUNG_STAND, KONTROLLE_ABGELEHNT, KONTROLLE_ANGENOMMEN, NICHT_GEMESSEN,
  HERKUNFT_KLASSISCH, Z_ABGELEHNT,
} from "../../../modules/ln/postfach.js";

// ------------------------------------------------------------
describe("S160-2 — une période aberrante s'arrête, elle ne se coupe pas", () => {
  it("une période plus longue que la borne rend [] — plus une liste coupée", () => {
    const t = tageZwischen("2026-01-01", "2030-01-01");
    expect(t, "c'était exactement le relevé S160-2 : 400 jours rendus en silence")
      .toEqual([]);
  });

  it("exactement la borne passe encore — la limite n'a pas bougé", () => {
    const t = tageZwischen("2026-01-01", "2027-02-04"); // 400 jours bornes comprises
    expect(t.length).toBe(MAX_TAGE_JE_LN);
    expect(t[0]).toBe("2026-01-01");
    expect(t[t.length - 1]).toBe("2027-02-04");
  });

  it("un jour de plus que la borne ne rend plus 400 jours", () => {
    expect(tageZwischen("2026-01-01", "2027-02-05")).toEqual([]);
  });

  it("une période ordinaire est inchangée, bornes comprises", () => {
    expect(tageZwischen("2026-08-17", "2026-08-23")).toEqual([
      "2026-08-17", "2026-08-18", "2026-08-19", "2026-08-20",
      "2026-08-21", "2026-08-22", "2026-08-23"]);
    expect(tageZwischen("2026-08-17", "2026-08-17")).toEqual(["2026-08-17"]);
    expect(tageZwischen("2026-08-23", "2026-08-17"), "à l'envers : déjà []").toEqual([]);
  });
});

// ------------------------------------------------------------
describe("S159-8 — un LN refusé ne couvre rien", () => {
  const erwartung = () => attentenAusPlan([{
    sid: "s1", datum: "2026-08-20", baustelleKey: "k1", baustelle: "BAU-A",
    kunde: "InfraGo", bestaetigt: true,
  }]);
  const dossier = (o) => ({
    id: "d1", wurzel: "d1", herkunft: HERKUNFT_KLASSISCH, sids: ["s1"],
    baustelleKey: "k1", zeitraumBestaetigt: false, tage: null,
    nachweises: null, nachweise: { papier: true, digital: false },
    kontrolle: { stand: "offen" }, neuPruefen: null, zustand: null,
    freigabe: null, klassischZustand: null, empfangAm: "2026-08-24",
    aktion: { code: "", grund: null, besitzer: null }, ...o,
  });

  it("les trois formes du refus sont reconnues", () => {
    expect(dossierAbgelehnt(dossier({ kontrolle: { stand: KONTROLLE_ABGELEHNT } }))).toBe(true);
    expect(dossierAbgelehnt(dossier({ zustand: Z_ABGELEHNT }))).toBe(true);
    expect(dossierAbgelehnt(dossier({ klassischZustand: "abgelehnt" }))).toBe(true);
    expect(dossierAbgelehnt(dossier({}))).toBe(false);
    expect(dossierAbgelehnt(null)).toBe(false);
  });

  it("LE CAS MESURÉ : la prestation confirmée redevient `LN_FEHLT`", () => {
    for (const refus of [{ kontrolle: { stand: KONTROLLE_ABGELEHNT } },
      { zustand: Z_ABGELEHNT }, { klassischZustand: "abgelehnt" }]) {
      const d = deckung(erwartung(), [dossier(refus)]);
      expect(d.erwartungen[0].stand, JSON.stringify(refus)).toBe(ERWARTUNG_STAND.LN_FEHLT);
      expect(d.erwartungen[0].deckende).toEqual([]);
      expect(d.gedeckt).toBe(0);
      expect(d.offen).toBe(1);
    }
  });

  it("mais le refus NE DISPARAÎT PAS : il se nomme sur l'attente", () => {
    const d = deckung(erwartung(), [dossier({ kontrolle: { stand: KONTROLLE_ABGELEHNT } })]);
    expect(d.erwartungen[0].abgelehnte, "l'écran doit pouvoir dire pourquoi")
      .toEqual(["d1"]);
  });

  it("la file nomme alors la prestation sans Nachweis", () => {
    const deck = deckung(erwartung(), [dossier({ kontrolle: { stand: KONTROLLE_ABGELEHNT } })]);
    const q = postfachQuellen({ dossiers: [dossier({ kontrolle: { stand: KONTROLLE_ABGELEHNT } })],
      quellen: { plan: "gelesen" } }, deck);
    expect(q.lnLeistungOhneNachweis.map((x) => x.sid),
      "c'était exactement le relevé S159-8 : elle sortait de la file").toEqual(["s1"]);
  });

  it("et la semaine n'est plus clôturable sur un refus", () => {
    const deck = deckung(erwartung(), [dossier({ kontrolle: { stand: KONTROLLE_ABGELEHNT } })]);
    expect(kwSchliessbar(deck).moeglich).toBe(false);
  });

  it("un LN ACCEPTÉ couvre toujours — rien n'est devenu plus strict", () => {
    const d = deckung(erwartung(), [dossier({ kontrolle: { stand: KONTROLLE_ANGENOMMEN } })]);
    expect(d.erwartungen[0].stand).toBe(ERWARTUNG_STAND.GEDECKT);
    expect(d.gedeckt).toBe(1);
    expect(kwSchliessbar(d).moeglich).toBe(true);
  });

  it("un LN en attente de contrôle couvre encore l'attente comme avant", () => {
    const d = deckung(erwartung(), [dossier({})]);
    expect(d.erwartungen[0].stand).toBe(ERWARTUNG_STAND.PRUEFUNG_ERWARTET);
    expect(d.erwartungen[0].deckende).toEqual(["d1"]);
  });

  it("un refus à côté d'un LN accepté ne casse pas la couverture", () => {
    const d = deckung(erwartung(), [
      dossier({ id: "d1", kontrolle: { stand: KONTROLLE_ABGELEHNT } }),
      dossier({ id: "d2", wurzel: "d2", kontrolle: { stand: KONTROLLE_ANGENOMMEN } }),
    ]);
    expect(d.erwartungen[0].stand).toBe(ERWARTUNG_STAND.GEDECKT);
    expect(d.erwartungen[0].deckende).toEqual(["d2"]);
    expect(d.erwartungen[0].abgelehnte).toEqual(["d1"]);
    expect(d.ueberschneidungen, "un refus ne fabrique plus une double revendication")
      .toEqual([]);
  });
});

// ------------------------------------------------------------
describe("S160-1 — « scan sans Zuordnung » n'est pas « plan pas lu »", () => {
  // Un dépôt du flux classique : la carte brute de `state:ln`.
  const KLASSISCH = { "17.08-23.08.26|0|3": {
    st: "hochgeladen", quelle: "sakra", fileId: "f-1", fname: "ln.pdf",
    wer: "Ben", ts: "2026-08-24T08:00:00.000Z" } };

  it("LE CAS MESURÉ : sans plan lu, le compte n'est pas mesuré — jamais zéro", () => {
    const lesung = postfachLesen({ dokumente: [], klassisch: KLASSISCH, kaesten: null });
    expect(lesung.quellen.plan).toBe(NICHT_GEMESSEN);
    expect(lesung.dossiers.some((d) => d.herkunft === HERKUNFT_KLASSISCH)).toBe(true);
    const q = postfachQuellen(lesung, null);
    expect(q.lnScanOhneZuordnung,
      "la file annonçait des scans non rangés là où rien n'était mesuré").toBe(null);
  });

  it("avec le plan lu, la mesure se fait comme avant", () => {
    const kaesten = [{ key: "17.08-23.08.26|0", titel: "BAU-A", anr: "A-4711", kunde: "InfraGo" }];
    const lesung = postfachLesen({ dokumente: [], klassisch: KLASSISCH, kaesten });
    expect(lesung.quellen.plan).toBe("gelesen");
    expect(Array.isArray(postfachQuellen(lesung, null).lnScanOhneZuordnung)).toBe(true);
  });

  it("sans AUCUN dépôt classique, le plan ne change rien : les documents se mesurent", () => {
    const lesung = postfachLesen({ dokumente: [], klassisch: {}, kaesten: null });
    expect(lesung.dossiers.some((d) => d.herkunft === HERKUNFT_KLASSISCH)).toBe(false);
    expect(postfachQuellen(lesung, null).lnScanOhneZuordnung).toEqual([]);
  });

  it("et une lecture entièrement absente reste `null` partout, comme avant", () => {
    const q = postfachQuellen(null, null);
    expect(q.lnScanOhneZuordnung).toBe(null);
    expect(q.lnLeistungOhneNachweis).toBe(null);
  });
});
