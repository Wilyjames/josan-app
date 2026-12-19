// PLANSPIEL-2 · AUDIT C1 — lesen/fil.js : « Seit deinem letzten Blick » (E3). Données INVENTÉES, aucun nom réel.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { lesenFil, vonFuer, berlinZeit, AUDIT_PLANSPIEL_SCHALTER } from "../fil.js";
import { regelLeserDirekt, regelPaie, regelUi } from "../../__tests__/planspiel-1215-garde/_regeln.js";

const E = (id, ts, domaene = "planung", extra = {}) => ({ id, ts, domaene, aktion: "schicht_geaendert", akteur: "Anna Muster", rolle: "einsatzleiter",
  ref: { typ: "schicht", id: "s1" }, vorher: { stunden: 8 }, nachher: { stunden: 6 }, details: { betrag: 123.45 }, grund: "krank", ...extra });

describe("C1 · le fil", () => {
  it("clé AUS ; Verlauf non lu → « nicht gelesen », jamais 0", () => {
    expect(AUDIT_PLANSPIEL_SCHALTER).toBe("planspiel:audit_1218");
    const r = lesenFil({ verlauf: null }, { profil: "chefin" });
    expect(r.anzahl).toBeNull();
    expect(r.text).toBe("Verlauf nicht gelesen");
    expect(r.nichtGelesen[0].id).toBe("verlauf");
  });
  it("dédoublonné, trié, Berlin, nachgereicht, paie retirée et comptée", () => {
    const r = lesenFil({ letzterBlick: "2026-12-18T07:00:00Z", verlauf: [
      E("a", "2026-12-18T07:30:00Z"), E("a", "2026-12-18T07:30:00Z"), E("b", "2026-12-18T06:10:00Z", "ln"),
      E("c", "2026-12-18T08:00:00Z", "lohn_monat"), E("d", "2026-03-27T23:30:00Z", "unbekannt")] }, { profil: "chefin" });
    expect(r.eintraege.map((x) => x.id)).toEqual(["a", "b", "d"]);
    expect(r.lohnAusgeblendet).toBe(1);
    expect(r.text).toBe("Seit deinem letzten Blick: 3 Ereignisse");
    expect(r.eintraege[0]).toMatchObject({ bereich: "Planung", tag: "2026-12-18", uhrzeit: "08:30", nachgereicht: false, wer: "Anna Muster" });
    expect(r.eintraege[1].nachgereicht).toBe(true);
    expect(r.eintraege[2]).toMatchObject({ tag: "2026-03-28", uhrzeit: "00:30", bereich: "Sonstiges" });
  });
  it("jamais vorher, nachher, details, grund, ref ; nom seulement pour la Leitung", () => {
    const r = lesenFil({ verlauf: [E("a", "2026-12-18T07:30:00Z")] }, { profil: "einsatzleiter" });
    const s = JSON.stringify(r);
    expect(s).not.toMatch(/Anna|Muster|123|krank|stunden|vorher|nachher|details|"ref"/);
    expect(r.eintraege[0].wer).toBeNull();
    expect(r.eintraege[0].rolle).toBe("einsatzleiter");
    expect(r.text).toBe("Heute: 1 Ereignis");
  });
  it("heure d'été : nuit du changement d'heure ; marge de 2 min", () => {
    expect(berlinZeit("2027-03-28T00:59:00Z")).toEqual({ tag: "2027-03-28", uhrzeit: "01:59" });
    expect(berlinZeit("2027-03-28T01:00:00Z")).toEqual({ tag: "2027-03-28", uhrzeit: "03:00" });
    expect(berlinZeit("x")).toBeNull();
    expect(vonFuer("2026-12-18T07:00:00Z")).toBe("2026-12-18T06:58:00.000Z");
    expect(vonFuer(null)).toBeNull();
  });
  it("garde H4 : pur, sans paie ni écran", () => {
    const d = "src/modules/planspiel1215/lesen/fil.js", src = fs.readFileSync(d, "utf8");
    expect(regelLeserDirekt(d, src)).toEqual([]);
    expect(regelPaie(d, src)).toEqual([]);
    expect(regelUi(d, src)).toEqual([]);
  });
});
