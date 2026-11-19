// ============================================================
//  R33 · FUHRPARK — DIE GRUND-FRAGE HIESS « 🗑 ZEITRAUM ÜBERSCHNEIDET SICH ».
//
//  Rolle Fuhrpark, Auto ↔ Mitarbeiter, « Aktueller Fahrer (sofort) » → ein
//  Mitarbeiter, der schon fährt (Browser-Probe Etappe 3) : die Box fragte den
//  Pflicht-Grund unter einem Lösch-Symbol und einem Zeitraum-Titel. Sie nennt
//  jetzt den Fall und ist keine Gefahr-Box.
// ============================================================
import { describe, it, expect } from "vitest";
import { periodeGrundKlaeren } from "../periodeGrund.js";
import { zweitesFahrzeugText } from "../logic.js";

const frageMit = (log) => async (o) => { log.push(o); return { ok: true, text: "Ersatz während Panne" }; };

describe("R33 — die Grund-Frage nennt den Fall", () => {
  it("Zweitwagen : « Zweites Fahrzeug », keine Gefahr-Box", async () => {
    const log = [];
    const r = await periodeGrundKlaeren({ fehler: zweitesFahrzeugText("Linus Tannreich", { kennzeichen: "GG-JS 88" }), frage: frageMit(log) });
    expect(r).toEqual({ ok: true, grund: "Ersatz während Panne" });
    expect(log[0].titel).toBe("Zweites Fahrzeug");
    expect(log[0].gefahr).toBe(false);
  });
  it("Überschneidung : der Zeitraum-Titel bleibt", async () => {
    const log = [];
    await periodeGrundKlaeren({ fehler: "Zeitraum überschneidet sich mit GG-JS 88 — Grund angeben", frage: frageMit(log) });
    expect(log[0].titel).toBe("Zeitraum überschneidet sich");
  });
});
