// MA-3 · 24.12.2026 (J1, vu par MA-RECETTE) — « Beleg erhalten » alors que le Beleg était encore dans le téléphone. L'écran dit où il est.
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { wartendeBelegeMarkieren, OFFLINE_SCHALTER } from "../../kraftstoff/offlineWartend.js";
import { tankSatz } from "../../ma-design/infoSatz.js";
import TankBlattDetail from "../TankBlattDetail.jsx";

const A = { id: "a1", nummer: "KA-9", status: "beleg_erhalten", createdAt: "2026-12-23T08:00:00Z", betragFreigegeben: 40, transaktion: { id: "t1", betrag: 40 }, beleg: { id: "b1", status: "eingereicht", belegBetrag: 40, clientRequestId: "beleg-x" } };
const blatt = (a) => r(<TankBlattDetail anfrage={a} onClose={() => {}} onTeam={() => {}} onBeleg={() => {}} />);
afterEach(() => schalterLeserSetzen(null));

describe("der Beleg liegt noch auf dem Telefon", () => {
  it("nur diese Anfrage wird markiert; Status und Beleg bleiben", () => {
    schalterLeserSetzen(() => ({ [OFFLINE_SCHALTER]: "ein" })); const b = { ...A, id: "a2", beleg: { ...A.beleg, clientRequestId: "beleg-y" } };
    const [x, y] = wartendeBelegeMarkieren([A, b], "beleg-x"); expect(x).toEqual({ ...A, belegWartet: true }); expect(y).toBe(b);
    const l = [A]; expect(wartendeBelegeMarkieren(l, "")).toBe(l); schalterLeserSetzen(() => ({})); expect(wartendeBelegeMarkieren(l, "beleg-x")).toBe(l);
  });
  it("das Blatt sagt « wartet auf Netz », nicht « erhalten » ; beim Server angekommen, wie bisher", () => {
    const w = blatt({ ...A, belegWartet: true }); expect(w).toContain("Beleg wartet auf Netz"); expect(w).not.toContain("Beleg erhalten"); expect(w).toContain("noch auf deinem Telefon");
    expect(blatt(A)).toContain("Beleg erhalten"); expect(tankSatz(A)).toBe("Dein Beleg wird geprüft. Du musst nichts tun.");
  });
});
