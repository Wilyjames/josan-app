// ZWILLING-SMART-2 (25.12.2026) · die fehlenden Tage als Sachen des Zwillings. Erfundene Welt.
import { expect, it } from "vitest";
import { lnSachen } from "../zwillingLn1225.js";
it("Montag, Kasten und Tag wie im Vertrag ; ohne Datum oder Platz : nicht dabei", () => {
  const t = (iso, bi, d, title = "Süd Bf") => ({ bi, d, title, dd: new Date(`${iso}T12:00:00`) });
  expect(lnSachen([t("2026-12-23", 2, 2), t("2026-12-27", 0, 6, "")])).toEqual([{ id: "ln:2026-12-21:2-2", name: "Süd Bf" }, { id: "ln:2026-12-21:0-6" }]);
  expect(lnSachen([{ bi: 1, d: 1 }, { ...t("2026-12-23", 2, 2), bi: null }, { ...t("2026-12-23", 2, 2), dd: new Date("x") }, null])).toEqual([]); expect(lnSachen(null)).toEqual([]);
});
