// P016-F2 / X1 (rev-koordination) — la Koordination du Teamleiter ne recevait que `week` : sans les
// semaines ni les Nachweise, son radar restait « Nicht gemessen ». Attendu : weeks et qualis passés.
import { describe, it, expect } from "vitest";
import { jsxElement, jsxAusfuehren } from "./_app.js";

describe("LOT C · P016-F2 — le TeamleiterBereich reçoit les semaines et les Nachweise", () => {
  it("weeks = toutes les semaines, qualis = les Nachweise de l'hôte ; le reste inchangé", async () => {
    const weeks = [{ tag: "KW46-26" }, { tag: "KW47-26" }], qualis = { m1: [] }, sd = { mitarbeiter: [{ id: "m1" }] };
    const el = await jsxAusfuehren(jsxElement("TeamleiterBereich", "einstellungen={data.stammdaten}"),
      { TeamleiterBereich: "TL", data: { weeks, stammdaten: sd }, props: { qualis, toast: null, lnState: null }, week: weeks[0], view: "tlkoord", drole: "teamleiter", allow: ["plan"], go: () => {} });
    expect(el.typ).toBe("TL");
    expect(el.props.weeks).toBe(weeks);
    expect(el.props.qualis).toBe(qualis);
    expect(el.props.week).toBe(weeks[0]);
    expect(el.props.einstellungen).toBe(sd);
    expect(el.props.mitarbeiter).toBe(sd.mitarbeiter);
  });
});
