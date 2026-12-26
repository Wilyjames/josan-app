// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest"; import { act } from "react"; import { createRoot } from "react-dom/client";
import AuditMeldung from "../components/AuditMeldung.jsx"; import { auditProbe } from "../../../lib/audit/probe.js";
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const probe = (jetzt) => auditProbe({ ziel: { art: "akte", id: "A-9001", bezeichnung: "Musterstadt Bf" }, zeitraum: { von: "2026-12-21", bis: "2026-12-27" }, jetzt });
let r, k; const zeige = (p) => act(async () => { if (!r) { k = document.body.appendChild(document.createElement("div")); r = createRoot(k); } r.render(<AuditMeldung {...p} />); });
const a = (x) => k.querySelector(`[data-anker="akte.audit-meldung${x}"]`), tipp = (x) => act(async () => { a(x).click(); });
const schreib = (e, v) => act(async () => { Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), "value").set.call(e, v); e.dispatchEvent(new Event("input", { bubbles: true })); });
afterEach(async () => { await act(async () => r && r.unmount()); r = null; document.body.innerHTML = ""; });
describe("Meldung vorbereiten in der Akte", () => {
  it("ohne Probe zieht der Knopf sie zuerst ; dann steht der Text da", async () => {
    const ziehen = vi.fn(); await zeige({ ziehen }); await tipp("-vorbereiten"); expect(ziehen).toHaveBeenCalledTimes(1); expect(a("-kopieren")).toBeNull();
    await zeige({ ziehen, probe: probe("2026-12-26T13:30:00.000Z") }); expect(k.querySelector("textarea").value).toContain("Musterstadt Bf"); expect(ziehen).toHaveBeenCalledTimes(1);
  });
  it("eigener Text bleibt, auch wenn eine jüngere Probe kommt ; der Hinweis schreibt ihn auf Wunsch neu", async () => {
    await zeige({ probe: probe("2026-12-26T13:30:00.000Z") }); await tipp("-vorbereiten"); await schreib(k.querySelector("textarea"), "Mein Text"); expect(a("-neu")).toBeNull();
    await zeige({ probe: probe("2026-12-26T15:00:00.000Z") }); expect(k.querySelector("textarea").value).toBe("Mein Text"); await tipp("-neu"); expect(k.querySelector("textarea").value).toContain("16:00 Uhr"); expect(a("-neu")).toBeNull();
  });
  it("kopieren : Betreff und Text ; geht es nicht, steht es da ; die E-Mail trägt denselben Text", async () => {
    const writeText = vi.fn().mockResolvedValue(); Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    await zeige({ probe: probe("2026-12-26T13:30:00.000Z") }); await tipp("-vorbereiten"); await tipp("-kopieren"); const t = k.querySelector("textarea").value; expect(writeText.mock.calls[0][0]).toBe(`${k.querySelector("input").value}\n\n${t}`); expect(a("-kopieren").textContent).toBe("Kopiert");
    expect(decodeURIComponent(a("-mail").getAttribute("href")).replace(/\r/gu, "")).toContain(t); writeText.mockRejectedValue(new Error("x")); await tipp("-kopieren"); expect(k.textContent).toContain("Markiere den Text");
  });
});
