// ============================================================
//  11.11.2026 · LOT G × paie E3 — la fusion de klaerung.js garde LES DEUX
//  sources serveur et le repli hors ligne. Avant la résolution, la fusion du
//  train sur le lot G était en conflit (ou perdait l'une des deux sources).
//  Données inventées.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { nummerVomServer } from "../../modules/lohn/klaerung.js";
import { nummerWaehlen } from "../../modules/lohn/klaerungNummer.js";

const SRC = readFileSync(new URL("../../modules/lohn/klaerung.js", import.meta.url), "utf8");

describe("Klärung : un numéro, trois sources dans l'ordre", () => {
  it("E3 a un numéro sûr : on le garde, nummer_ziehen n'est pas appelé", async () => {
    const ziehen = vi.fn(async () => "K-2026-11-009");
    const e3 = nummerWaehlen("K-2026-11-004", "K-2026-11-007", ["K-2026-11-003"]);
    expect(await nummerVomServer(e3, "K-2026-11-004", ziehen)).toBe("K-2026-11-007");
    expect(ziehen).not.toHaveBeenCalled();
  });
  it("E3 muet (hors ligne, migration pas posée) : nummer_ziehen du lot G décide", async () => {
    const ziehen = vi.fn(async () => "K-2026-11-008");
    const e3 = nummerWaehlen("K-2026-11-004", null, []);
    expect(await nummerVomServer(e3, "K-2026-11-004", ziehen)).toBe("K-2026-11-008");
    expect(ziehen).toHaveBeenCalledTimes(1);
  });
  it("les deux muets (interrupteur AUS, hors ligne) : le numéro du client, à l'octet", async () => {
    const ziehen = vi.fn(async () => "K-2026-11-004");   // fallNummerVergeben rend `lokal` quand nummerZiehen rend null
    expect(await nummerVomServer(nummerWaehlen("K-2026-11-004", null), "K-2026-11-004", ziehen)).toBe("K-2026-11-004");
  });
  it("le cas neuf passe par les deux, sur UNE ligne (les lignes au-dessus sont citées par numéro)", () => {
    expect(SRC).toMatch(/nummer: await nummerVomServer\(nummerWaehlen\(lokal, await serverNummer\(fallId, nm\), alt\.map\(\(x\) => x && x\.nummer\)\), lokal, \(\) => fallNummerVergeben\(alt, nm, \[clean\(name\), clean\(schicht\), clean\(grund\)\]\)\),/);
    expect(SRC).not.toMatch(/<<<<<<<|>>>>>>>/);
  });
});
