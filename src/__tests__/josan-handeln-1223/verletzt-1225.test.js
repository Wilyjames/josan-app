// A5 (25.12.2026) : ein Verletzter geht vor allem anderen, auch wenn die Karten der Mitarbeiter geladen sind (wie in der App). Erfundene Namen.
import { it, expect, vi } from "vitest";
vi.mock("../../modules/assistent/handelnKonto.js", async (o) => ({ ...(await o()), kontoHandelnAn: () => true }));
await import("../../modules/assistent/voll1224/ma.js"); const { unterwegs } = await import("../../modules/assistent/unterwegs.js"); const { notfallJetzt } = await import("../../modules/assistent/unterwegsUnfall.js");
const u = (q, drole = null) => unterwegs(q, { welt: { maWochen: [] }, kontext: { person: { name: "Linus Probe", maId: "m1" }, drole }, faden: [], jetzt: new Date("2026-12-24T05:00:00Z") });
it("112 zuerst, im Büro und in der App der Mitarbeiter", () => { for (const q of ["Der Kollege ist verletzt", "kollege verletzt schnell", "Jemand ist verunglückt", "Ein Mann blutet"]) for (const d of [null, "teamleiter"]) expect(u(q, d).f.saetze[0].text, `${q} ${d}`).toBe("Zuerst helfen. Bei einer schweren Verletzung sofort 112 anrufen."); });
it("kein Notfall", () => { for (const q of ["Er hat die Ruhezeit verletzt", "Niemand ist verletzt", "Der Kollege ist nicht verletzt", "Wer war dieses Jahr verletzt?", "Die Lampe ist kaputt"]) expect(notfallJetzt(q), q).toBe(false); });
