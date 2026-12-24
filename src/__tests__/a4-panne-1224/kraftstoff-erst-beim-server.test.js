// A4 24.12.2026 — pendant une panne du serveur, l'écriture du Kraftstoff reste dans la file du téléphone et `sSet` se résout : le bureau ne dit
// alors ni « geprüft », ni « abgelehnt », ni « Angenommen ». (Le Fuhrpark : Z3, fz4Toast. Le Mitarbeiter : MA-3, mitVorbehalt.)
import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync, readdirSync } from "node:fs";

let FILE = [];
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), ausstehendeSchreibungen: () => FILE }));
const { WARTET_TEXT } = await import("../../lib/ehrlicheRueckmeldung.js");
const { kfWort } = await import("../../modules/kraftstoff/kfWort.js");
const { freigabeQuittung } = await import("../../modules/kraftstoff/freigabeQuittung.js");

describe("Kraftstoff : erst fertig, wenn der Server es hat", () => {
  beforeEach(() => { FILE = []; });

  it("le serveur a répondu, ou autre chose attend : le texte d'avant", () => {
    expect(kfWort("✓ Rückzahlung verbucht")).toBe("✓ Rückzahlung verbucht");
    FILE = [{ key: "state:material", grund: "netz" }];
    expect(kfWort("✓ Rückzahlung verbucht")).toBe("✓ Rückzahlung verbucht");
  });
  it("l'écriture attend : « Noch nicht gesendet », et rien d'autre", () => {
    FILE = [{ key: "state:fuelreq", grund: "netz" }];
    expect(kfWort("✓ Rückzahlung verbucht")).toBe("⚠ " + WARTET_TEXT);
  });
  it("la Freigabe pendant une panne garde la carte ouverte et ne dit pas « Angenommen »", () => {
    const r = { betragFreigegeben: 10 };
    expect(freigabeQuittung(r)).toMatchObject({ schliessen: true });
    const q = freigabeQuittung(r, { wartet: true });
    expect(q.schliessen).toBe(false); expect(q.text).toContain(WARTET_TEXT); expect(q.text).not.toContain("Angenommen");
    expect(freigabeQuittung(r, { offline: true, wartet: true }).text).toContain("Offline gespeichert");
  });
  it("au bureau, aucune confirmation « ✓ » ne contourne la file", () => {
    const D = "src/modules/kraftstoff/components/";
    const direkt = readdirSync(D).filter((f) => /^(Leitstand(Anfragen|Belege|Rueck|Doppel)|Rueckzahlung|Teilbelege|BelegAblehnen|BelegTeil)/.test(f) && f.endsWith(".jsx"))
      .flatMap((f) => [...readFileSync(D + f, "utf8").matchAll(/toast\((["`][✓✗✕🚫↩✎◐][^\n]{0,30})/gu)].map((m) => f + " " + m[1]));
    expect(direkt).toEqual([]);
  });
});
