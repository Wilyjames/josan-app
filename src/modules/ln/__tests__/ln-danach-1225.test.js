// ZWILLING-SMART-2 (25.12.2026) · Nachweis akzeptieren oder ablehnen : was danach offen bleibt. Erfundene Welt.
import { expect, it } from "vitest";
import { lnDanach } from "../zwillingLn1225.js";
const T = (key, bi, needsLn, mehr = {}) => ({ key, bi, needsLn, title: bi ? "Neustadt" : "Musterstadt", ...mehr }), e = T("a", 0, true);
it("akzeptieren : wie viele Nachweise dieser Baustelle in dieser Woche danach noch offen sind", () => {
  expect(lnDanach([e, T("b", 0, false), T("c", 1, true)], e, true)).toBe("Danach ist für Musterstadt in dieser Woche jeder Nachweis da."); expect(lnDanach([e, T("b", 0, true)], e, true)).toBe("Für Musterstadt ist in dieser Woche danach noch 1 Nachweis offen."); expect(lnDanach([e, T("b", 0, true), T("c", 0, true)], e, true)).toBe("Für Musterstadt sind in dieser Woche danach noch 2 Nachweise offen.");
  const mehrere = { ...e, rec: { zeitraum: { von: "2026-12-21", bis: "2026-12-23" } } }; expect(lnDanach([mehrere, T("b", 0, true)], mehrere, true)).toBe(""); expect(lnDanach([], null, true)).toBe("");
});
it("ablehnen : der Tag bleibt offen", () => { expect(lnDanach([e], e, false)).toBe("Der Tag bleibt ohne gültigen Nachweis und kann noch nicht abgerechnet werden."); });
