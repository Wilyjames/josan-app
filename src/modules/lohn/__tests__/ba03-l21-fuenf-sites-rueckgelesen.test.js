// M1.ba-03b · L21 part écran, les 5 autres sites (demande M2 …m3pz) : azkAuszahlung, urlaubsentgelt, upRegelAb,
// vmaAussendienstEur, aussendienst. `setStammdaten` ne rejette jamais ; avant, le journal disait « geändert » sur un
// « ok » muet du serveur. Attendu : journal seulement après relecture, toast rouge sinon. DONNÉES INVENTÉES.
import { describe, it, expect, vi } from "vitest";
vi.mock("../mindestGrund.js", async (orig) => ({ ...(await orig()), mindestStammdatenLesen: vi.fn() }));
import { mindestStammdatenLesen } from "../mindestGrund.js";
import { geprueftSchreiben, NICHT_GESPEICHERT_TEXT } from "../stammdatenRueckleser.js";
import { azkAuszahlungSetzen } from "../azkAuszahlungRegel.js";

describe("L21 · geprueftSchreiben", () => {
  it("valeur perdue : toast rouge, pas de journal", async () => {
    const toasts = [], ok = vi.fn();
    const st = await geprueftSchreiben(Promise.resolve(), () => false, { ok, toast: (t, a) => toasts.push([t, a]), was: "X", lesen: async () => ({}) });
    expect(st).toBe("verloren"); expect(ok).not.toHaveBeenCalled();
    expect(toasts).toEqual([[`X · ${NICHT_GESPEICHERT_TEXT}`, "err"]]);
  });
  it("valeur relue : ok() ; relecture tombée : ok() aussi (pas de faux rouge)", async () => {
    const ok = vi.fn();
    expect(await geprueftSchreiben(Promise.resolve(), () => true, { ok, lesen: async () => ({}) })).toBe("ok");
    expect(await geprueftSchreiben(Promise.resolve(), () => true, { ok, lesen: async () => null })).toBe("unpruefbar");
    expect(ok).toHaveBeenCalledTimes(2);
  });
});
describe("L21 · azkAuszahlungSetzen (azkAuszahlungRegel.js:203)", () => {
  it("serveur muet : aucune ligne « azk_auszahlung_geaendert », toast rouge", async () => {
    mindestStammdatenLesen.mockResolvedValue({});   // le serveur n'a rien écrit
    const journal = vi.fn(), toasts = [];
    await azkAuszahlungSetzen({}, () => Promise.resolve(), journal, "aufbauAusgezahlt", false, (t, a) => toasts.push(a));
    expect(journal).not.toHaveBeenCalled(); expect(toasts).toEqual(["err"]);
  });
  it("valeur relue : journal écrit", async () => {
    mindestStammdatenLesen.mockResolvedValue({ azkAuszahlung: { aufbauAusgezahlt: false } });
    const journal = vi.fn();
    await azkAuszahlungSetzen({}, () => Promise.resolve(), journal, "aufbauAusgezahlt", false, () => {});
    expect(journal).toHaveBeenCalledTimes(1);
  });
});
