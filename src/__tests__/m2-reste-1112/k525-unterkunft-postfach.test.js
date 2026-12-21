// ============================================================
//  M2.reste-non-fait · 12.11.2026 — WORTLAUT 525 : « … un unterkunftpoßfach ,
//  bref chaque profil doit avoir un postfach ». L'Unterkunft-Postfach sur la
//  coque commune. Rouge avant (absent), vert après. Données fictives.
//  Interrupteur AUS read_from["postfach:unterkunft"].
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const uk = () => import("../../modules/unterkunft/unterkunftPostfach.js");
const HAUS = [{ id: "h1", name: "Haus Nord" }];

describe("525 · l'Unterkunft-Postfach (unterkunftPostfach.js)", () => {
  it("① échéances : überfällig et fällig sont à faire (Frist = faelligAm), bezahlt récent est erledigt, geplant lointain n'entre pas", async () => {
    const { zahlungenQuelle } = await uk();
    const q = zahlungenQuelle([
      { id: "z1", unterkunftId: "h1", monat: "2026-10", faelligAm: "2026-10-03", betragSoll: 900, betragIst: 0 },
      { id: "z2", unterkunftId: "h1", monat: "2026-11", faelligAm: "2026-11-12", betragSoll: 900, betragIst: 0 },
      { id: "z3", unterkunftId: "h1", monat: "2026-09", faelligAm: "2026-09-03", betragSoll: 900, betragIst: 900 },
      { id: "z4", unterkunftId: "h1", monat: "2027-01", faelligAm: "2027-01-03", betragSoll: 900, betragIst: 0 }],
    { heuteIso: "2026-11-12", unterkuenfte: HAUS });
    expect(q.eintraege.map((e) => [e.id, e.stand, e.frist])).toEqual([
      ["zahlung:z1", "neu", "2026-10-03"], ["zahlung:z2", "neu", "2026-11-12"], ["zahlung:z3", "erledigt", null]]);
    expect(q.eintraege[0].titel).toMatch(/^Überfällig · Haus Nord · 2026-10/);
    expect(q.eintraege[0].geste).toEqual({ seg: "vertraege" });
  });
  it("② Verträge actifs qui finissent sous 30 jours", async () => {
    const { vertraegeQuelle } = await uk();
    const q = vertraegeQuelle([{ id: "v1", unterkunftId: "h1", status: "Aktiv", von: "2026-01-01", bis: "2026-12-01" },
      { id: "v2", status: "Aktiv", bis: "2027-06-30" }, { id: "v3", status: "Beendet", bis: "2026-11-20" }], { heuteIso: "2026-11-12", unterkuenfte: HAUS });
    expect(q.eintraege.map((e) => [e.id, e.frist])).toEqual([["vertrag:v1", "2026-12-01"]]);
  });
  it("③ une Unterkunft décidée, pas réservée, non retirée → « Buchung offen » vers l'onglet Entscheidung", async () => {
    const { buchungenQuelle } = await uk();
    const q = buchungenQuelle([
      { id: "e1", wahl: "unterkunft", mitarbeiterName: "MA-A", baustelle: "B-1", von: "2026-11-20", bis: "2026-11-27", gebucht: null },
      { id: "e2", wahl: "unterkunft", gebucht: true, von: "2026-11-20" }, { id: "e3", wahl: "pendeln", von: "2026-11-20" },
      { id: "e4", wahl: "unterkunft", zurueckgenommen: true, von: "2026-11-20" }], { heuteIso: "2026-11-12" });
    expect(q.eintraege.map((e) => e.id)).toEqual(["buchung:e1"]);
    expect(q.eintraege[0]).toMatchObject({ frist: "2026-11-20", geste: { seg: "entscheidung" } });
  });
  it("④ une source non chargée ou en échec est muette, jamais « rien »", async () => {
    const { zahlungenQuelle, vertraegeQuelle } = await uk();
    expect(zahlungenQuelle(null, { heuteIso: "2026-11-12" }).ok).toBe(false);
    expect(vertraegeQuelle([], { heuteIso: "2026-11-12", fehler: "HTTP 500" })).toMatchObject({ ok: false, grund: "HTTP 500" });
  });
  it("⑤ interrupteur AUS par défaut ; l'onglet et l'écran ne paraissent qu'allumés", async () => {
    const { ukPostfachAn, UK_POSTFACH_SCHALTER } = await uk();
    expect(UK_POSTFACH_SCHALTER).toBe("postfach:unterkunft");
    expect(ukPostfachAn({})).toBe(false);
    expect(ukPostfachAn({ "postfach:unterkunft": "an" })).toBe(true);
    const src = readFileSync(new URL("../../modules/unterkunft/components/UnterkunftBereich.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/\{ukPostfachAn\(readFromKarte\(\)\) && <button[^\n]{0,200}setSeg\("postfach"\)/);
    expect(src).toMatch(/seg === "postfach" && ukPostfachAn\(readFromKarte\(\)\) && <UnterkunftPostfach /);
  });
});
