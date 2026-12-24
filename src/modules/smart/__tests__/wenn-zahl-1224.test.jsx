// S5, 24.12.2026 : « Was wäre, wenn … » sous un nombre (Cockpit, Finanzen, Personal), et la semaine du plan enfin trouvée.
import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
const AN = vi.hoisted(() => new Set());
vi.mock("../../../data/backendFlag.js", async (echt) => ({ ...(await echt()), schalterAn: (k) => AN.has(k) }));
vi.mock("../../planspielFassung/josan/schalter.js", async (echt) => ({ ...(await echt()), zwillingEinsAn: () => AN.has("josan:zwilling_eins_1223") }));
import WennZahl from "../components/WennZahl.jsx";
import { wocheFuer } from "../../zwillingRegler/etape5/wasWaereJeAnsicht.js";

const KEYS = ["josan:zwilling_eins_1223", "zwilling:was_waere_ueberall_1213"];
const an = (l) => { AN.clear(); l.forEach((k) => AN.add(k)); };
afterEach(() => AN.clear());
const html = (view) => renderToStaticMarkup(<WennZahl view={view} zahl="Gewinn" />);

describe("« Was wäre, wenn … » unter einer Zahl", () => {
  it("steht zu, mit Namen der Zahl; ohne einen der zwei Schalter nichts", () => {
    an(KEYS); for (const v of ["cockpit", "gfcockpit", "rentab", "dokumente", "abwesenheiten"]) { const h = html(v); expect(h, v).toContain("Was wäre, wenn …"); expect(h).toContain('aria-expanded="false"'); expect(h).toContain("Gewinn"); expect(h).not.toContain("Nur simuliert"); }
    for (const k of KEYS) { an([k]); expect(html("cockpit")).toBe(""); }
  });
  it("auf den Lohnschirmen nie", () => { an(KEYS); for (const v of ["lohn", "lohnauto", "lohnmonat", "loehne"]) expect(html(v)).toBe(""); });
  it("die Woche des Plans wird gefunden, auch als Mitternacht Berlin in UTC gespeichert (Winter und Sommer)", () => {
    const w = (monday) => ({ monday, blocks: [] }), winter = w("2026-12-20T23:00:00.000Z"), sommer = w("2026-07-05T22:00:00.000Z");
    expect(wocheFuer([winter], "2026-12-24", "diese")).toBe(winter); expect(wocheFuer([winter], "2026-12-17", "naechste")).toBe(winter); expect(wocheFuer([sommer], "2026-07-08", "diese")).toBe(sommer); expect(wocheFuer([w("2026-12-21")], "2026-12-24", "diese")).toBeTruthy(); expect(wocheFuer([winter], "2026-12-29", "diese")).toBe(null);
  });
  it("sitzt an den Zahlen von Cockpit, Finanzen und Personal", () => {
    const l = (p) => readFileSync(p, "utf8");
    for (const [p, v] of [["src/legacy/App.jsx", "cockpit"], ["src/modules/koordination/components/GfCockpit.jsx", "gfcockpit"], ["src/modules/abwesenheit/components/AbwesenheitenView.jsx", "abwesenheiten"], ["src/modules/verwaltung/components/VerwaltungBereich.jsx", "dokumente"]]) expect(l(p), p).toContain(`<WennZahl view="${v}"`);
    expect(l("src/modules/zwillingRegler/verhalten/ZwillingBefund.jsx")).toContain('"zwilling.geld-wirtschaft": "rentab"');
  });
});
