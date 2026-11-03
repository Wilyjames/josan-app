import { describe, it, expect } from "vitest";
import { praesenzDiagnose } from "../logic.js";

describe("praesenzDiagnose — die Zeile der Diagnose", () => {
  it("Kanal nie geöffnet", () => {
    expect(praesenzDiagnose(null, {}).text).toBe("nicht geöffnet · 0 online");
  });
  it("SUBSCRIBED mit Anwesenden, ohne Grund", () => {
    const d = praesenzDiagnose({ status: "SUBSCRIBED", grund: "alt" }, { personen: [{ email: "a@x" }, { email: "b@x" }] });
    expect(d).toMatchObject({ status: "SUBSCRIBED", grund: null, online: 2 });
    expect(d.text).toBe("SUBSCRIBED · 2 online");
  });
  it("CHANNEL_ERROR nennt seinen Grund", () => {
    expect(praesenzDiagnose({ status: "CHANNEL_ERROR", grund: "Unauthorized" }, {}).text).toBe("CHANNEL_ERROR Unauthorized · 0 online");
  });
});
