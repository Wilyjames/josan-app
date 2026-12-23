// P1-PROJEKTE (23.12.2026) — Kaution « 1.250 » tapée : 1250 €, pas 1,25 €. On tape dans le champ rendu. Données inventées.
import { it, expect, vi, beforeEach } from "vitest";
import { miniReact, rendern, finden, zuruecksetzen } from "../../anforderungen/__tests__/miniHooks.js";
vi.mock("react", async (orig) => miniReact(await orig()));
const buchen = vi.hoisted(() => vi.fn(async () => ({})));
vi.mock("../kautionSchluessel.js", async (orig) => ({ ...(await orig()), kautionBuchen: buchen }));
const R = await import("react");
const { default: KautionSchluessel } = await import("../components/KautionSchluessel.jsx");
beforeEach(() => { zuruecksetzen(); buchen.mockClear(); });

it.each([["1.250", 1250], ["1.250,50", 1250.5], ["900", 900], ["abc", 0]])("« %s » → %s", async (tipp, soll) => {
  const el = <KautionSchluessel vertrag={{ id: "v" }} drole="verwaltung" />;
  let b = await rendern(el, R);
  finden(b, "data-anker", "unterkunft.kaution-buchen")[0].props.onClick(); b = await rendern(el, R);
  finden(b, "inputMode", "decimal")[0].props.onChange({ target: { value: tipp } }); b = await rendern(el, R);
  finden(b, "className", "btn-prim")[0].props.onClick();
  expect(Number(buchen.mock.calls[0][1].betrag) || 0).toBe(soll);
});
