// 23.12.2026 — le Zwilling Fahrgemeinschaft disait « ruhig » pour une équipe sans aucune Fahrt ; et l'heure de la Schicht
// passait pour l'heure de départ.
import { describe, it, expect } from "vitest";
import { baustellenOhneFahrt, fahrgemeinschaftBefund } from "../verhalten/fahrgemeinschaftZwilling.js";
import { fgAlsFahrten } from "../../fahrgemeinschaft/logic.js";

const HEUTE = "2026-12-22";
const PLAN = {
  "2026-12-22": [["Ida", "Nord"], ["Kira", "Nord"], ["Solo", "Süd"]],
  "2026-12-23": [["Ida", "Nord"], ["Kira", "Nord"]],
  "2026-12-24": [["Ida", "Nord"], ["Kira", "Nord", "Storniert"]],
};
const planAm = (t) => (PLAN[t] || []).map(([name, baustelle, status = "Geplant"]) => ({ name, baustelle, status }));

describe("Baustellen ohne Fahrgemeinschaft", () => {
  it("2 Personen und keine Fahrt : genannt ; eine Person, ein stornierter Tag, ein Tag mit Fahrt : nicht", () => {
    expect(baustellenOhneFahrt({ planAm, heute: HEUTE, fahrgemeinschaften: [{ datum: "2026-12-23", baustelle: "nord", status: "Bestätigt" }] }))
      .toEqual([{ baustelle: "Nord", tage: ["2026-12-22"], personen: 2 }]);
    expect(baustellenOhneFahrt({ planAm, heute: HEUTE, fahrgemeinschaften: [{ datum: "2026-12-23", baustelle: "Nord", status: "Abgelehnt" }] })[0].tage).toHaveLength(2);
  });
  it("eine im Büro eingetragene Fahrt zählt ; gelöscht : nicht ; ohne die Liste : wie gestern", () => {
    const h = (x = {}) => [{ id: "h", datum: "2026-12-23", zielOrt: "Nord", fahrerId: "p1", fahrerName: "Ida", mitfahrer: [], ...x }];
    const W = [{ tag: "21.12-27.12.26", monday: "2026-12-21", blocks: [{ titles: ["", "", "Nord"], days: [{}, {}, { uhrzeit: "07:00-15:00" }], pers: ["Ida", "Kira"].map((n) => ({ perDay: [null, null, { gemeldet: n, abgerechnet: n }] })) }] }];
    const ohne = (handfahrten) => fahrgemeinschaftBefund({ weeks: W, heute: HEUTE, handfahrten }).zeilen.filter((z) => z.klein === "ohne Fahrt").map((z) => z.wer);
    expect(ohne(null)).toEqual(["Nord"]); expect(ohne(h())).toEqual([]); expect(ohne(h({ geloescht: true }))).toEqual(["Nord"]); expect(ohne(h({ datum: "2026-12-25" }))).toEqual(["Nord"]);
  });
  it("leerer Plan : ruhig wie gestern", () => {
    const b = fahrgemeinschaftBefund({ weeks: [], heute: HEUTE });
    expect(b.ruhig).toBe(true); expect(b.titel).toBe("Alle Fahrgemeinschaften passen zum Plan");
  });
  it("eine bestätigte Fahrt ohne Abfahrt zeigt keine Uhrzeit der Schicht", () => {
    const fg = { id: "1", status: "Bestätigt", baustelle: "Nord", datum: HEUTE, uhrzeit: "07:00" };
    expect(fgAlsFahrten([fg])[0].abfahrtZeit).toBe("");
    expect(fgAlsFahrten([{ ...fg, abfahrtEmpfohlen: "05:40" }])[0].abfahrtZeit).toBe("05:40");
  });
});
