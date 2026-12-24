// S5-LAGE · 23.12.2026 — trois phrases fausses de la Lage, trouvées par A2 (clé josan:zwilling_eins_1223 ; éteinte, comme hier).
import { describe, it, expect, afterEach } from "vitest";
import { rechnungFehltQuelle } from "../../../lib/c2Quellen.js";
import { rechnungOffenListe } from "../../todo/logic.js";
import { profilRegelkreis } from "../../zwillingRegler/etape4/profilRegelkreis.js";
import * as F from "../../../data/backendFlag.js";
const an = () => F._readFromFuerBank({ "josan:zwilling_eins_1223": "an" });
afterEach(() => F._readFromFuerBank({}));
describe("nichts Unwahres in der Lage", () => {
  const kasten = (titel, tage) => ({ titles: [titel], days: [0, 1, 2, 3, 4, 5, 6].map((i) => (tage.includes(i) ? { uhrzeit: "07:00-15:00" } : {})) });
  const woche = { tag: "W", monday: "2030-01-07T00:00:00", blocks: [kasten("Vorbei", [0, 1]), kasten("Heute", [1, 2]), kasten("Kommt noch", [3])] };
  it("eine Rechnung fehlt erst, wenn der letzte Arbeitstag vorbei ist", () => {
    const l = rechnungOffenListe(woche); expect(rechnungFehltQuelle(l).length).toBe(3);
    expect(rechnungFehltQuelle(l, "2030-01-09", { nurVergangen: true }).map((x) => x.baustelle)).toEqual(["Vorbei"]);
    expect(rechnungFehltQuelle(l, "2030-01-11", { nurVergangen: true }).length).toBe(3);
  });
  it("« 0 unbesetzte Schichten » zählt auch, was der Server als Schicht ohne Besetzung meldet", () => {
    const k = { gelesen: true, stumm: [], aufgaben: [{ id: "a", regel: "ausfall", anzahl: 1 }, { id: "b", regel: "ausfall", anzahl: 1 }] };
    const ziel = () => profilRegelkreis("einsatzleiter", k).ziele.find((z) => z.id === "unbesetzt");
    expect(ziel().stand).toBe("erreicht"); an(); expect(ziel()).toMatchObject({ stand: "abweichung", faelle: 2 });
  });
});
