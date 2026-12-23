// S1-FRAGEN · monde inventé des LEISTUNGSNACHWEISE : state:ln (clé semaine|bloc|jour), têtes des documents, Postfach.
import { LNW_VORLAGE_ID } from "../../../../lnwVordruck.js";
import { LNW_INFRAGO } from "../../../../kunden.js";
const L = "2026-12-";
export const quellen = () => ({
  lnMagazin: {
    lnState: {
      "KW50|0|0": { st: "geprueft", ts: `${L}08T08:00:00Z`, wer: "Max Muster", fileId: "x1" },
      "KW50|0|1": { st: "abgelehnt", grundId: "unterschrift_fehlt", motiv: "Unterschrift vom Kunden", anzahlAblehnungen: 2, ts: `${L}09T08:00:00Z`, pruefTs: `${L}10T08:00:00Z`, wer: "Max Muster", fileId: "x2" },
      "KW50|0|2": { st: "hochgeladen", ts: `${L}10T08:00:00Z`, wer: "Max Muster", fileId: "x3" },
      "KW51|1|0": { st: "hochgeladen", ts: `${L}15T08:00:00Z`, wer: "Beispiel Ben", fileId: "x4" },
    },
    dokumente: [{ id: "scan1", wurzel: "scan1", version: 1, vorlage: LNW_VORLAGE_ID(LNW_INFRAGO), vorlageVersion: "1", baustelle: null, zeitraum: null, felder: {}, zustand: "Entwurf", erstelltAm: `${L}15T09:00:00Z` }],
  },
  lnPostfach: { stand: { erwartungen: {}, ausnahmen: {} }, zeiger: [] },
});
