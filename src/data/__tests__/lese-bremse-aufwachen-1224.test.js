// MA-3 24.12.2026 — le téléphone dit que le réseau est revenu, ou l'app revient au premier plan : l'essai part tout de suite.
import { it, expect, vi, afterEach } from "vitest";
vi.stubGlobal("window", new EventTarget()); vi.stubGlobal("document", Object.assign(new EventTarget(), { visibilityState: "visible" }));
import { leseBremse, leseBremseSchalterSetzen, leseBremseVergessen } from "../leseBremse.js";
afterEach(() => { leseBremseVergessen(); leseBremseSchalterSetzen(null); vi.useRealTimers(); });
it.each([["online", () => window.dispatchEvent(new Event("online"))], ["premier plan", () => document.dispatchEvent(new Event("visibilitychange"))]])("%s", async (_n, wach) => {
  vi.useFakeTimers(); leseBremseSchalterSetzen(() => true); const netz = vi.fn(async () => new Response("{}", { status: 500 })), f = leseBremse(netz), u = (n) => "https://bank.test/rest/v1/app_state?key=eq.plan:week:" + n;
  await Promise.all([f(u(1), {}), f(u(2), {})]); await vi.advanceTimersByTimeAsync(15000); const n = netz.mock.calls.length; await vi.advanceTimersByTimeAsync(2500); const m = netz.mock.calls.length; expect(m - n).toBeLessThanOrEqual(1);
  if (m > n) await vi.advanceTimersByTimeAsync(2500); const vor = netz.mock.calls.length; wach(); wach(); await vi.advanceTimersByTimeAsync(600); expect(netz.mock.calls.length).toBe(vor + 1);
});
