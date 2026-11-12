// ============================================================
//  PR-dispo-c-03 (MAJEUR, 11.11.2026) — « Fahrt bearbeiten » : le formulaire resté ouvert écrasait en silence
//  le champ changé par l'autre Disponent (heure 06:00 → 07:15 par A, perdue quand B ne changeait QUE le
//  conducteur). Désormais : seuls les champs touchés partent, avec leur valeur d'ouverture (`erwartet`) ;
//  champs différents → les deux survivent ; même champ → refus KOLLISION_MELDUNG, rien n'est écrit.
//  ROUGE avant (la porte ignorait `erwartet` et l'écran envoyait tout), VERT après.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo, KOLLISION_MELDUNG } from "../../lib/storage.js";
import { fahrgemeinschaftRepository } from "../../modules/fahrgemeinschaft/repository.js";

const TAG = "2026-11-11";
const FLOTTE = [{ id: "fz-1", kennzeichen: "BK-DC 1", typ: "auto", status: "verfuegbar", tuevBis: "2027-12-31" }];
const SCHEINE = Object.fromEntries(["ma-a", "ma-b"].map((id) => [id, { nummer: "B-" + id, klasse: "B", gueltigBis: "2029-01-01" }]));
beforeEach(() => { setDemo(true); setGlobalDemo(false); Object.keys(MEM).forEach((k) => delete MEM[k]); });

async function welt() {
  return fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: "Bank A", fahrerId: "ma-a", fahrerName: "A", fahrzeugId: "fz-1", abfahrtZeit: "06:00", fahrzeuge: FLOTTE, fuehrerscheine: SCHEINE }, "Dispo A");
}

describe("PR-dispo-c-03 — deux formulaires ouverts sur la même Fahrt", () => {
  it("champs différents : l'heure de A et le conducteur de B survivent tous les deux", async () => {
    const f = await welt();
    await fahrgemeinschaftRepository.aendern(f.id, { abfahrtZeit: "07:15", erwartet: { abfahrtZeit: "06:00" } }, "Dispo A");
    await fahrgemeinschaftRepository.aendern(f.id, { fahrerId: "ma-b", fahrerName: "B", erwartet: { fahrerId: "ma-a" }, fuehrerscheine: SCHEINE }, "Dispo B");
    const g = (await fahrgemeinschaftRepository.liste()).find((x) => x.id === f.id);
    expect(g).toMatchObject({ abfahrtZeit: "07:15", fahrerId: "ma-b" });
    expect(g.erwartet).toBeUndefined();
  });
  it("même champ : le second lit le conflit, rien n'est écrit", async () => {
    const f = await welt();
    await fahrgemeinschaftRepository.aendern(f.id, { abfahrtZeit: "07:15", erwartet: { abfahrtZeit: "06:00" } }, "Dispo A");
    await expect(fahrgemeinschaftRepository.aendern(f.id, { abfahrtZeit: "08:00", erwartet: { abfahrtZeit: "06:00" } }, "Dispo B")).rejects.toThrow(KOLLISION_MELDUNG);
    expect((await fahrgemeinschaftRepository.liste()).find((x) => x.id === f.id).abfahrtZeit).toBe("07:15");
  });
  it("l'écran garde la photo d'ouverture et n'envoie que les champs touchés", () => {
    const src = readFileSync(new URL("../../modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx", import.meta.url), "utf8");
    expect(src).toContain('basis: { fahrerId: f.fahrerId || "", fahrzeugId: f.fahrzeugId || "", abfahrtZeit: f.abfahrtZeit || "", abfahrtOrt: f.abfahrtOrt || "", plaetze: f.plaetze ?? "" }');
    expect(src).toMatch(/const felder = \["fahrerId", "fahrzeugId", "abfahrtZeit", "abfahrtOrt", "plaetze"\]\.filter\(\(k\) => k in voll && geaendert\(k\)\)/);
    expect(src).toContain("erwartet: Object.fromEntries(felder.map((k) => [k, basis[k]]))");
  });
});
