// LOT C (11.11.2026) — PR-gf-c-09, PR-lohn-c-03, PR-lohn-c-04 (relayées par M1.c-lohn1).
// src/modules/lohn/klaerung.js : un cas décidé ne retombe pas en « Frage gesendet » ;
// le même « geklärt » rejoué n'écrit pas deux fois ; un écran périmé n'écarte pas un cas
// qui a changé de statut depuis qu'il l'a lu (`erwartet`, dernier argument de fallVerwerfen).
// Avant (train @05b3aff10f) : ①, ② et ④ rouges.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { lohnKlaerungRepository as R } from "../../modules/lohn/klaerung.js";

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });
const neu = () => R.anlegen({ name: "LOTC-ERFUNDEN", monat: "2026-09", grund: "Stunden unklar (erfunden)" }, "Lohn");
const roh = async () => JSON.stringify(await sGet("state:lohnklaerung", null) ?? MEM);

describe("Klärung · une décision tient face à un écran périmé", () => {
  it("① PR-gf-c-09 : après « geklärt », une question est refusée et le cas reste geklärt", async () => {
    const f = await neu();
    await R.geklaert(f.id, "8 Stunden zählen (erfunden)", "A");
    await expect(R.fragen(f.id, "Wie viele Stunden?", "B")).rejects.toThrow(/neu laden/);
    expect((await R.liste()).find((x) => x.id === f.id).status).toBe("geklärt");
  });
  it("② PR-lohn-c-03 : le même « geklärt » deux fois = une seule écriture", async () => {
    const f = await neu();
    const g1 = await R.geklaert(f.id, "8 Stunden zählen (erfunden)", "A");
    const avant = await roh();
    await new Promise((r) => setTimeout(r, 5));   // une seconde écriture aurait une autre heure
    const g2 = await R.geklaert(f.id, "8 Stunden zählen (erfunden)", "A");
    expect(g2.geklaertTs).toBe(g1.geklaertTs);
    expect(await roh()).toBe(avant);
  });
  it("③ un autre texte reste une nouvelle décision", async () => {
    const f = await neu();
    await R.geklaert(f.id, "8 Stunden (erfunden)", "A");
    const g2 = await R.geklaert(f.id, "9 Stunden (erfunden)", "A");
    expect(g2.entscheidung).toBe("9 Stunden (erfunden)");
  });
  it("④ PR-lohn-c-04 : écran périmé (a vu « offen ») n'écarte pas un cas geklärt depuis", async () => {
    const f = await neu();
    const gesehen = f.status;
    await R.geklaert(f.id, "8 Stunden zählen (erfunden)", "A");
    await expect(R.fallVerwerfen(f.id, "Doppelt (erfunden)", "B", "lohn", null, gesehen)).rejects.toThrow(/inzwischen bearbeitet/);
    const x = (await R.liste()).find((y) => y.id === f.id);
    expect(!!x.verworfen).toBe(false);
  });
});

describe("Klärung · ce qui reste permis", () => {
  it("⑤ l'écran qui VOIT « geklärt » peut toujours écarter (S166-7)", async () => {
    const f = await neu();
    const g = await R.geklaert(f.id, "8 Stunden zählen (erfunden)", "A");
    const v = await R.fallVerwerfen(f.id, "Doppelt (erfunden)", "B", "lohn", null, g.status);
    expect(v.verworfen).toBe(true);
  });
});
