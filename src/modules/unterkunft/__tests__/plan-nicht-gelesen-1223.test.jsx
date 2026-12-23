// C4 · 23.12.2026 — fällt der Wochenplan aus, schlägt die Unterkunft keine Kündigung vor und zählt niemanden als « 0 ».
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import UnterkunftZwillingPanel from "../../zwillingRegler/verhalten/UnterkunftZwilling.jsx";
import { NeueAnfragen } from "../components/UnterkunftBedarf.jsx";
import { wocheUngelesenMelden, _planUngelesenVergessen } from "../../../lib/planUngelesen.js";
import { queryClient } from "../../../data/queryClient.js";
import { UNTERKUNFT_QK } from "../repository.js";

const HEUTE = "2026-12-23", U = [{ id: "u", name: "Haus A", plaetze: 2, kostenMonat: 900, status: "Aktiv", belegungen: [{ id: "b", maId: "m", name: "Person A", von: "2026-12-01" }] }];
const panel = () => renderToStaticMarkup(<UnterkunftZwillingPanel unterkuenfte={U} weeks={[]} an heute={HEUTE} />);
const zahl = () => /data-anker="unterkunft\.neue-anfragen\.n">([^<]*)/.exec(renderToStaticMarkup(<NeueAnfragen weeks={[]} unterkuenfte={U} />))[1];
afterEach(() => { _planUngelesenVergessen(); vi.useRealTimers(); });

describe("der Plan ist nicht gelesen", () => {
  it("gelesen : das leere Bett steht da, und eine echte 0 bleibt 0", () => {
    vi.useFakeTimers({ now: new Date(`${HEUTE}T10:00:00Z`), toFake: ["Date"] }); queryClient.setQueryData(UNTERKUNFT_QK, U);
    expect(panel()).toMatch(/Keine Schicht mehr|keine Schicht in 14 Tagen/); expect(zahl()).toMatch(/^\(0/);
  });
  it("nicht gelesen : kein « Buchung beenden? », keine 0", () => {
    vi.useFakeTimers({ now: new Date(`${HEUTE}T10:00:00Z`), toFake: ["Date"] }); queryClient.setQueryData(UNTERKUNFT_QK, U);
    wocheUngelesenMelden("21.12-27.12.26"); const w = zahl(), p = panel();
    expect([p, w]).toEqual(["", "(–)"]);
  });
});
