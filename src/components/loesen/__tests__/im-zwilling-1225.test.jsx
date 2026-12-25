// JUMEAU-2 (25.12.2026) · « Im Zwilling ansehen » nur mit Schalter, nur wer Stadt und Sache sehen darf.
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ImZwilling from "../ImZwilling.jsx";
const T = (x = {}) => ({ an: () => true, zeigen: () => true, wer: () => ({ drole: "chefin", id: "k" }), oeffnen: () => true, bauen: async () => null, ...x }), L = { ursache: "beleg", dinge: [{ id: "anfrage:1" }] }, h = (t, l = L) => renderToStaticMarkup(<ImZwilling loesen={l} tuer={t} />);
describe("Im Zwilling ansehen", () => { it("steht nur, wo es aufgeht", () => { expect(h(T())).toContain("Im Zwilling ansehen"); for (const t of [T({ an: () => false }), T({ zeigen: () => false }), T({ wer: () => ({ drole: null }) }), T({ wer: () => ({ drole: "unterkunft", id: "k" }) })]) expect(h(t)).toBe(""); expect(h(T(), null)).toBe(""); }); });
