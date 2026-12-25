import { describe, expect, it } from "vitest";
import { fuehrerscheinSperrTextFuerZeitraum, fuehrerscheinSperrText } from "../logic.js";
const tag = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10), de = (s) => s.split("-").reverse().join(".");
describe("ein Schein, der erst später endet, ist heute nicht abgelaufen", () => {
  it("die Periode geht über das Ende hinaus : « nur gültig bis »", () => {
    const t = fuehrerscheinSperrTextFuerZeitraum({ nummer: "B-1", klassen: "B", gueltigBis: tag(20) }, "Enno", tag(5), tag(40));
    expect(t).toContain(`Führerschein nur gültig bis ${de(tag(20))}`); expect(t).not.toContain("abgelaufen seit");
  });
  it("wirklich abgelaufen bleibt « abgelaufen seit »", () => {
    expect(fuehrerscheinSperrText({ nummer: "B-1", klassen: "B", gueltigBis: tag(-3) }, "Enno")).toContain(`abgelaufen seit ${de(tag(-3))}`);
  });
});
