// ============================================================
//  T40 voie (B) · étape 4 — LE LECTEUR PUR DIT CE QUE DIT backendFlag.
//  La règle lit ses interrupteurs (lohn:urlaub_ohne_vertrag_unbezahlt dans vertrag.js,
//  tuer_nachtschicht_ende dans einsatzsteuerung/logic.js) par schalterKarte.js. Dans l'app, backendFlag.js y pose
//  son lecteur : pour CHAQUE carte, schalterKarte.schalterAn === backendFlag.schalterAn, et la règle elle-même
//  (urlaubOhneVertragUnbezahlt, nachtschichtEndeAn…) suit la carte posée par la porte de banc de backendFlag.
//  Sans lecteur : AUS. Un lecteur qui lève : AUS.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { schalterAn as flagAn, readFromKarte as flagKarte, _readFromFuerBank } from "../../data/backendFlag.js";
import { schalterAn as karteAn, readFromKarte as karteKarte, schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { setVerlaufAkteur, verlaufAkteur as journalAkteur } from "../../lib/verlauf.js";
import { verlaufAkteur as karteAkteur, akteurLeserSetzen } from "../../lib/akteurKarte.js";
import { datevPnrSperre } from "../../lib/datevPersonalnr.js";
import { urlaubOhneVertragUnbezahlt, URLAUB_OHNE_VERTRAG_SCHALTER } from "../../lib/vertrag.js";

const KARTEN = [
  {},
  { [URLAUB_OHNE_VERTRAG_SCHALTER]: "an" },
  { [URLAUB_OHNE_VERTRAG_SCHALTER]: "aus", tuer_nachtschicht_ende: "an" },
  { tuer_nachtschicht_ende: "ein", "kraftstoff:alarm_server": "an" },
  { "geld_sicht.lohn": "ein", "funktion.sipo_425": "ein", "plansperre.je_funktion": "ein" },
];

afterEach(() => { _readFromFuerBank(null); });

describe("T40 B · schalterKarte = backendFlag", () => {
  it("pour chaque carte, même réponse que backendFlag.schalterAn, et la règle suit", () => {
    for (const k of KARTEN) {
      _readFromFuerBank(k);
      for (const d of [URLAUB_OHNE_VERTRAG_SCHALTER, "tuer_nachtschicht_ende", "kraftstoff:alarm_server", "gibt_es_nicht"]) {
        expect(karteAn(d), `${JSON.stringify(k)} ${d}`).toBe(flagAn(d));
      }
      expect(urlaubOhneVertragUnbezahlt(), JSON.stringify(k)).toBe(k[URLAUB_OHNE_VERTRAG_SCHALTER] === "an");
      expect(karteKarte(), JSON.stringify(k)).toEqual(flagKarte());                // la carte entière (clés « ein »)
    }
  });

  it("sans lecteur ou lecteur en panne : AUS ; un lecteur posé hors app (edge) est suivi", () => {
    schalterLeserSetzen(null);
    expect(karteAn("tuer_nachtschicht_ende")).toBe(false);
    expect(karteKarte()).toEqual({});
    schalterLeserSetzen(() => { throw new Error("carte illisible"); });
    expect([karteAn("tuer_nachtschicht_ende"), karteKarte()]).toEqual([false, {}]);
    schalterLeserSetzen(() => ({ tuer_nachtschicht_ende: "an", "geld_sicht.lohn": "ein" }));
    expect([karteAn("tuer_nachtschicht_ende"), karteAn("x"), karteKarte()["geld_sicht.lohn"]]).toEqual([true, false, "ein"]);
  });

  it("l'acteur : akteurKarte = verlauf.verlaufAkteur (posé par verlauf.js), et datevPnrSperre suit", () => {
    for (const a of [null, { name: "Erfunden", drole: "lohnbuchhaltung" }, { name: "Erfunden B", drole: "mitarbeiter" }]) {
      setVerlaufAkteur(a);
      expect(karteAkteur()).toEqual(journalAkteur());
    }
    const mit = datevPnrSperre();
    akteurLeserSetzen(null);
    expect(karteAkteur()).toBeNull();
    akteurLeserSetzen(() => { throw new Error("x"); });
    expect(karteAkteur()).toBeNull();
    expect(typeof mit).not.toBe("undefined");
  });
});
