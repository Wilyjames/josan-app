// C2-ROLLEN16 · fix:aufgabe_wer_kann_1223 — « Rechnung fehlt » ne va qu'à qui peut y répondre.
import { describe, it, expect, vi, beforeEach } from "vitest";
const karte = vi.hoisted(() => ({ m: {} }));
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), schalterAn: (k) => karte.m[k] === "an", readFromKarte: () => karte.m }));
import { entscheidungenFuer, regelVon, WER_KANN_SCHALTER } from "../entscheidungen.js";
import { ansichtenVon } from "../roles.js";
const PROFILE = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"];
const welt = { rechnungFehlt: [{ id: "w1|0", schluessel: "w1|0", key: "w1|0", baustelle: "Erfundene Baustelle", tag: "2026-12-22", datum: "2026-12-22" }] };
const wer = () => PROFILE.filter((p) => entscheidungenFuer(p, welt).some((e) => e.regel === "rechnung_fehlt"));
beforeEach(() => { karte.m = { "entscheidungen:rechnung_fehlt": "an", "business:rechnung_fehlt_alle_wochen_1213": "an" }; });
describe("Rechnung fehlt", () => {
  it("clé éteinte : tout profil qui voit le Wochenplan, comme hier", () => {
    expect(wer()).toEqual(PROFILE.filter((p) => ansichtenVon(p).includes("plan"))); expect(wer()).toContain("fuhrpark");
  });
  it("clé allumée : seulement ceux qui portent un des deux droits", () => {
    karte.m[WER_KANN_SCHALTER] = "an"; expect(wer().sort()).toEqual([...regelVon("rechnung_fehlt").werKannFuer].sort());
  });
});
