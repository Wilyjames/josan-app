// ============================================================
//  EXT-04 · DIE GESCHLOSSENE GLOCKE BLIEB IM FREMDEN POSTFACH (28.10.2026).
//
//  Weg (Nutzersicht, Administrator): Glocke öffnen → Postfach „👷
//  dorian-hellmann" wählen (Nur Ansicht) → Glocke schließen. Die Wahl lebte
//  im Zustand von `usePostfach` weiter, also blieb die Glocke „fremd" auch
//  GESCHLOSSEN — `quittiert` stand auf false:
//    · eigene neue Meldungen läuteten nicht mehr (Wortlaut 531, Karte unter
//      der Glocke), die Zahl verschwand aus dem Tab-Titel;
//    · beim nächsten Öffnen stand er wieder in Dorians Box, ohne „Alle als
//      gelesen", ohne Bestätigen — sein eigenes Postfach war still gelegt,
//      bis er es von Hand zurückwählte.
//  Die Wahl ist eine Ansicht des offenen Panels; eine geschlossene Glocke ist
//  immer die eigene.
//
//  Kein DOM (Hausbrauch): `usePostfach` wird mit auf ihre Hooks reduziertem
//  React aufgerufen; der Zustand „Box" steht auf der fremden Wahl.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";

const ADMIN = { art: "dispo", drole: "master" };
const FREMD = "ma:dorian-hellmann";

async function postfach({ gewaehlt, offen }) {
  vi.resetModules();
  const setBox = vi.fn();
  vi.doMock("react", async (orig) => ({ ...(await orig()), useState: () => [gewaehlt, setBox] }));
  vi.doMock("@tanstack/react-query", async (orig) => ({ ...(await orig()),
    useQuery: () => ({ data: { v2: [{ id: "d1", an: FREMD, titel: "Schicht", created_at: "2026-10-28T08:00:00Z" }],
      statusRaw: {} }, isLoading: false }) }));
  const { usePostfach: postfachHook } = await import("../postfach.js");
  return { pf: postfachHook(ADMIN, offen === undefined ? undefined : { offen }), setBox };
}

afterEach(() => { vi.resetModules(); vi.doUnmock("react"); vi.doUnmock("@tanstack/react-query"); });

describe("EXT-04 · eine geschlossene Glocke ist die eigene", () => {
  it("Kontrolle: im OFFENEN Panel bleibt Dorians Box gewählt (Nur Ansicht)", async () => {
    const { pf, setBox } = await postfach({ gewaehlt: FREMD, offen: true });
    expect(pf.box).toBe(FREMD);
    expect(pf.fremd).toBe(true);
    expect(setBox).not.toHaveBeenCalled();
  });

  it("Kontrolle: ohne Angabe (alte Aufrufer) bleibt das Verhalten offen-gleich", async () => {
    const { pf } = await postfach({ gewaehlt: FREMD });
    expect(pf.fremd).toBe(true);
  });

  it("geschlossen: die Glocke ist wieder die eigene, und die Wahl fällt zurück", async () => {
    const { pf, setBox } = await postfach({ gewaehlt: FREMD, offen: false });
    expect(pf.fremd, "geschlossen und noch fremd — die eigene Glocke läutet nicht mehr").toBe(false);
    expect(pf.box).toBe("dispo:master");
    expect(pf.liste, "geschlossen zählt die eigene Liste (useNotifications)").toBe(null);
    expect(setBox, "beim nächsten Öffnen stünde er wieder in Dorians Box").toHaveBeenCalledWith("dispo:master");
  });
});
