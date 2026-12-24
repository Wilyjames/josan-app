// 24.12.2026 — les exports du Mitarbeiter-Verlauf refusent comme le Lohn-Monat : retenue pas lue, le fichier ne part pas.
import fs from "node:fs";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
const welt = vi.hoisted(() => ({ fehler: [], woche: false, ja: false }));
vi.mock("../../lib/leseFehlerHook.js", async (orig) => ({ ...(await orig()), useLeseFehler: () => (welt.fehler.length ? { key: welt.fehler[0] } : null) }));
vi.mock("../../lib/leseFehler.js", async (orig) => ({ ...(await orig()), leseFehlerListe: () => welt.fehler.map((key) => ({ key })) }));
vi.mock("../../lib/planUngelesen.js", async (orig) => ({ ...(await orig()), planZeitraumUngelesen: () => welt.woche, planUngeleseneKw: () => "KW 48" }));
vi.mock("../../lib/frage.js", async (orig) => ({ ...(await orig()), frage: async () => welt.ja }));
vi.mock("../../lib/verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: async () => {} }));
import { useVerlaufTor } from "../../modules/lohn/verlaufTor.js";
import { ABZUG_SPERRE_FEHLER, ABZUG_SPERRE_LAEDT, GRUNDLAGE_SPERRE_LAEDT } from "../../modules/lohn/abzugSperre.js";

const DA = { isSuccess: true }, toast = vi.fn(), los = vi.fn();
async function klick({ abzuege = [DA, DA, null], grundlagen = [DA, DA] } = {}) {
  let tor; const Schirm = () => { tor = useVerlaufTor({ abzuege, grundlagen, wochen: [], name: "MA-Probe", toast }); return null; };
  renderToStaticMarkup(<Schirm />); await tor("CSV-Export", los);
}
beforeEach(() => { vi.clearAllMocks(); Object.assign(welt, { fehler: [], woche: false, ja: false }); });

describe("Mitarbeiter-Verlauf · exports", () => {
  it("tout est lu : le fichier part, sans question", async () => { await klick(); expect(los).toHaveBeenCalledTimes(1); expect(toast).not.toHaveBeenCalled(); });
  it("une retenue tombée ou en cours de lecture : refus, avec la phrase du Lohn-Monat", async () => {
    await klick({ abzuege: [DA, { isError: true, error: new Error("500") }, null] }); expect(toast).toHaveBeenLastCalledWith(`${ABZUG_SPERRE_FEHLER} (500)`, "err");
    await klick({ abzuege: [{ isLoading: true }, DA, null] }); expect(toast).toHaveBeenLastCalledWith(ABZUG_SPERRE_LAEDT, undefined);
    await klick({ grundlagen: [{ isLoading: true }] }); expect(toast).toHaveBeenLastCalledWith(GRUNDLAGE_SPERRE_LAEDT, undefined);
    expect(los).not.toHaveBeenCalled();
  });
  it("lecture rendue par la copie de l'appareil (sGet ne lève pas) : refus, la source est nommée", async () => {
    welt.fehler = ["state:sonstige_antraege"]; await klick(); expect(los).not.toHaveBeenCalled(); expect(toast.mock.calls[0][0]).toMatch(/^Nicht gelesen: /);
  });
  it("semaine du plan pas lue : la question du Lohn-Monat ; non = rien, oui = le fichier", async () => {
    welt.woche = true; await klick(); expect(los).not.toHaveBeenCalled(); welt.ja = true; await klick(); expect(los).toHaveBeenCalledTimes(1);
  });
  it("les trois boutons passent par la porte", () => {
    const L = fs.readFileSync("src/modules/lohn/components/LohnBereich.jsx", "utf8"), V = L.slice(L.indexOf("function VerlaufTab("), L.indexOf("function KonditionenTab("));
    for (const s of ["tor(\"PDF-Export\", pdf)", "tor(\"PDF-Export\", pdfUebersicht)", "tor(\"CSV-Export\", csv)"]) expect(V).toContain(s);
    expect(V).not.toMatch(/onClick=\{(csv|pdf|pdfUebersicht)\}/);
  });
});
