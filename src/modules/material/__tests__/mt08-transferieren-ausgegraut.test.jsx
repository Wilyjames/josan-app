// ============================================================
//  TRAIN 41 · MT-08 (R33) — « ⇄ Transferieren » SANS le droit d'écriture :
//  le bouton reste VISIBLE, grisé, et dit pourquoi. Avant : il disparaissait
//  en silence, et le lecteur ne savait pas qu'un transfert existe ni ce qui
//  lui manque (même règle que la table des Einsätze).
//  Deux endroits dans MaterialVerfolgung : le bouton de la carte « dehors »
//  et le « ⇄ » de la liste des positions ouvertes.
//  INTERRUPTEUR AUS (PROTOCOLE §5) : `material:transfer_grau_mit_grund`.
//  AUS = l'écran d'aujourd'hui, le bouton reste CACHÉ sans le droit — c'est
//  ce que mesure aussi le banc p014 (Teamleiter en lecture seule, ordre du
//  propriétaire du 24.10) : les deux règles ne se contredisent plus.
//  Source : fix/r34-material-knopf. DONNÉES FICTIVES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

vi.mock("../../../data/backendFlag.js", () => ({ schalterAn: (k) => globalThis.__mt08 === k }));

const SRC = readFileSync(new URL("../components/MaterialVerfolgung.jsx", import.meta.url), "utf8");
const MOTIF = "Nur lesen — Transferieren braucht das Schreibrecht für Material.";

beforeEach(() => { globalThis.__mt08 = null; });

describe("MT-08 · l'interrupteur", () => {
  it("AUS par défaut, et EIN seulement sur sa clé", async () => {
    const { transferGrauAn, TRANSFER_GRAU_SCHALTER } = await import("../transferGrau.js");
    expect(TRANSFER_GRAU_SCHALTER).toBe("material:transfer_grau_mit_grund");
    expect(transferGrauAn()).toBe(false);
    globalThis.__mt08 = "material:transfer_grau_mit_grund";
    expect(transferGrauAn()).toBe(true);
  });
  it("le titre dit le motif quand le bouton est grisé, la phrase d'aujourd'hui sinon", async () => {
    const { ttTransfer } = await import("../transferGrau.js");
    expect(ttTransfer(true)).toBe(MOTIF);
    expect(ttTransfer(false)).toBe("Auf eine andere Baustelle transferieren");
  });
});

describe("MT-08 · l'écran", () => {
  it("les deux boutons ne sont plus cachés par le seul droit, mais par transferZeigen", () => {
    expect(SRC).not.toContain('{darfIchSchreiben && <button className="btn-ghost sm" data-anker="material-transferieren"');
    expect(SRC).not.toContain('{darfIchSchreiben && <button className="linkbtn no-print" style={{ marginLeft: 4 }}');
    expect(SRC.split("{transferZeigen && <button").length - 1).toBe(2);
  });
  it("les deux boutons portent disabled={transferAus} et le titre qui dit pourquoi", () => {
    expect(SRC.split("disabled={transferAus}").length - 1).toBe(2);
    expect(SRC.split("title={ttTransfer(transferAus)}").length - 1).toBe(2);
  });
  it("AUS : on cache comme aujourd'hui ; EIN : on montre et on grise", () => {
    expect(SRC).toContain("const transferGrau = transferGrauAn(), transferAus = !darfIchSchreiben, transferZeigen = darfIchSchreiben || transferGrau;");
  });
  it("le motif n'est écrit qu'à un seul endroit, dans le module de la clé", () => {
    expect(SRC).not.toContain(MOTIF);
    const MOD = readFileSync(new URL("../transferGrau.js", import.meta.url), "utf8");
    expect(MOD.split(MOTIF).length - 1).toBe(1);
  });
});
