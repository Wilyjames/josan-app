import { describe, expect, it } from "vitest";
import { heutigeZeilen } from "./_zitate.js";
const P = [[2, "Kopf A"], [3, "<b>"], [5, "Kopf B"], [6, "<b>"]], h = (t) => Object.fromEntries(heutigeZeilen(t.join("\n"), P));
describe("zitierte Zeilen am Inhalt", () => {
  it("verschoben, mit einer allgemeinen Zeile mehr dazwischen : jede findet ihre", () => {
    expect(h(["x", "Kopf A", "<b>", "y", "Kopf B", "<b>"])).toEqual({ 2: 2, 3: 3, 5: 5, 6: 6 });
    expect(h(["neu", "neu", "x", "Kopf A", "<b>", "y", "z", "Kopf B", "<b>", "<b>"])).toEqual({ 2: 4, 3: 5, 5: 8, 6: 9 });
  });
  it("weg, vertauscht oder nicht mehr dazwischen : rot", () => {
    expect(() => h(["Kopf A", "y", "Kopf B", "<b>", "<b>"])).toThrow("zwischen seinen Nachbarn"); expect(() => h(["Kopf A", "<b>", "<b>"])).toThrow("nicht mehr da"); expect(() => h(["Kopf B", "<b>", "Kopf A", "<b>"])).toThrow("Reihenfolge");
  });
});
