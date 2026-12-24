// 24.12.2026 (RECETTE) — la pastille « Cockpit » disait 59, la liste « 67 ohne Aufgabe » : l'une compte la Lage, l'autre tous les écrans ; et le menu gardait l'ancienne file. Tout est inventé.
import { afterEach, describe, expect, it } from "vitest";
import { koordAufgabenBefund } from "../verhalten/qmZwilling.js";
import { kettenBefund } from "../verhalten/leitungZwilling.js";
import { zustandSetzen, zustandVersionMenue } from "../../zwillingZustand/zustand.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { zaehlerFuerMenue } from "../../../lib/entscheidungen.js";

afterEach(() => { _readFromFuerBank({}); zustandSetzen(null); });
const f = (id, ziel, x) => ({ id, ziel, regel: "ln_fehlt", schwere: "orange", text: id, anzahl: 1, ...x });

describe("Cockpit : pastille et liste", () => {
  it("la liste dit combien de ses cas sont dans la Lage ; une seule part : rien de plus", () => {
    const sub = (faelle) => koordAufgabenBefund({ faelle, todos: [] }).sub;
    expect(sub([f("a", "lage"), f("b", "lage"), f("c", "ln")])).toMatch(/^2 davon in der Lage, 1 in anderen Bereichen\. Aufgaben gegen/);
    expect(sub([f("a", "lage")])).toMatch(/^Aufgaben gegen/); expect(sub([f("c", "ln")])).toMatch(/^Aufgaben gegen/);
  });
  it("un fait médical publié par un autre poste compte dans la pastille du Teamleiter, sans nom ni jugement ici", () => {
    _readFromFuerBank({ "zwilling:ein_zustand_1213": "an", "zwilling:q2_konzept_1213": "an" });
    zustandSetzen({ ich: ["teamleiter"], fakten: ["1", "2"].map((n) => ({ id: `kompass:nachweis_laeuft_ab:x${n}`, quelle: "kompass", regel: "nachweis_laeuft_ab", titel: "Nachweis fehlt", schwere: "orange", inhaber: ["teamleiter"], daten: { ziel: "dokumente", anzahl: 1, objekte: ["medizinisch"], person: "A. Muster", tag: "2026-12-28" } })) });
    expect(zaehlerFuerMenue("teamleiter", {}).lage).toBe(2);
  });
  it("le menu suit chaque relecture de l'état commun ; sans état commun, rien ne bouge", () => {
    _readFromFuerBank({ "zwilling:ein_zustand_1213": "an" }); const a = zustandVersionMenue(); zustandSetzen({ ich: [], fakten: [] }); expect(zustandVersionMenue()).toBeGreaterThan(a);
    _readFromFuerBank({}); expect(zustandVersionMenue()).toBe(0); zustandSetzen({ ich: [], fakten: [] }); expect(zustandVersionMenue()).toBe(0);
  });
});
describe("Kette der Stunde : « Person in Regel »", () => {
  const zeile = (faelle) => kettenBefund({ heute: "2026-12-24", faelle, week: { monday: "2026-12-21T00:00:00.000Z", blocks: [] } }).zeilen.find((z) => z.key === "b|person_regel").grund;
  const n = (x) => ({ id: "n", regel: "nachweis_laeuft_ab", anzahl: 1, person: "A. Muster", ...x });
  it("une Schicht à venir n'est pas « ohne Bezug »", () => {
    expect(zeile([n({ tag: "2026-12-28", baustelle: "Musterstadt" })])).toBe("betrifft Schichten, die noch kommen — in Fällen gezählt");
    expect(zeile([n({})])).toBe("ohne Bezug zu einer Schicht — in Fällen gezählt"); expect(zeile([n({ tag: "2026-12-20" })])).toMatch(/^ohne Bezug/);
  });
});
