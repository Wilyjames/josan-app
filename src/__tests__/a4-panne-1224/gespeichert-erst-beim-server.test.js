// A4 24.12.2026 — pendant une panne du serveur, l'écriture reste dans la file du téléphone et `sSet` se résout : aucun écran du Fuhrpark ni
// du Kraftstoff ne dit alors « gespeichert » ou « gesendet ».
import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";

let FILE = [];
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), ausstehendeSchreibungen: () => FILE }));
const { nurAufGeraet, standOderWartet, WARTET_GERAET_TEXT } = await import("../../lib/ehrlicheRueckmeldung.js");
const { fzStand } = await import("../../modules/fuhrpark/fzStand.jsx");
const { kfStand } = await import("../../modules/kraftstoff/kfStand.js");
const { freigabeQuittung } = await import("../../modules/kraftstoff/freigabeQuittung.js");
const FZ = "state:fuhrpark", KF = "state:fuelreq";

describe("gespeichert erst, wenn der Server es hat", () => {
  beforeEach(() => { FILE = []; });

  it("le serveur a répondu : le texte et le ton d'avant, sans argument de plus", () => {
    expect(fzStand("✓ Kfz-Kosten gespeichert")).toEqual(["✓ Kfz-Kosten gespeichert"]);
    expect(kfStand("Begründung gespeichert", "warn")).toEqual(["Begründung gespeichert", "warn"]);
  });
  it("l'écriture attend : la phrase d'attente, en avertissement", () => {
    FILE = [{ key: FZ, grund: "netz" }, { key: KF, grund: "netz" }];
    expect(kfStand("Begründung gespeichert")).toEqual(["⚠ " + WARTET_GERAET_TEXT, "warn"]);
    expect(fzStand("✓ Kfz-Kosten gespeichert")[1]).toBe("warn");
    expect(JSON.stringify(fzStand("✓ Kfz-Kosten gespeichert"))).not.toContain("Kfz-Kosten gespeichert");
    expect(WARTET_GERAET_TEXT).toContain("automatisch gesendet, sobald er wieder antwortet");
  });
  it("une autre clé qui attend, ou un morceau refusé qui ne partira pas seul, ne change rien", () => {
    FILE = [{ key: "state:material", grund: "netz" }, { key: FZ, grund: "verweigert" }, { key: KF, grund: "netz", wartetAufBestaetigung: true }];
    expect(nurAufGeraet(FZ)).toBe(false); expect(nurAufGeraet(KF)).toBe(false);
    expect(standOderWartet(FZ, "a", undefined, "b")).toEqual(["a"]);
  });
  it("la Freigabe pendant une panne garde la carte ouverte et ne dit pas « Angenommen »", () => {
    const r = { betragFreigegeben: 10 };
    expect(freigabeQuittung(r).schliessen).toBe(true);
    const q = freigabeQuittung(r, { wartet: true });
    expect(q.schliessen).toBe(false); expect(q.text).toContain(WARTET_GERAET_TEXT); expect(q.text).not.toContain("Angenommen");
    expect(freigabeQuittung(r, { offline: true, wartet: true }).text).toContain("Offline gespeichert");
  });
  it("dans le Fuhrpark, seuls le PDF et la pièce jointe au formulaire gardent un « ✓ » direct", () => {
    const q = readFileSync("src/modules/fuhrpark/components/FuhrparkBereich.jsx", "utf8");
    const direkt = [...q.matchAll(/toast\(fz4Toast\("✓", ([^\n]{0,24})/g)].map((m) => m[1]);
    expect(direkt.filter((x) => !x.startsWith("name)") && !x.startsWith('tt("Datei angehängt")'))).toEqual([]);
  });
});
