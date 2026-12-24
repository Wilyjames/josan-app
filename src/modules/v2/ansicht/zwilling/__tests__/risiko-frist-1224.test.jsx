// JUMEAU-3 (24.12.2026) — « Was bleibt liegen, wenn im Büro jemand fehlt? » : la première échéance EN DANGER compte aussi ce qui va à une
// Vertretung dont la capacité n'est pas mesurée (correction du chapitre 11, szenario/arbeit11.js, clé concept:v2_audit11_1219 ; elle n'était appelée par aucun écran).
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_AUDIT11_SCHALTER } from "../../../szenario/arbeit11Tor.js";
import { bueroBild } from "../echt.js";

// fuhrpark (k3) absent : sa Vertretung « chefin » est là → « Kapazität offen », échéance le 19.12. ; unterkunft (k4) absent, sans Vertretung → « ohne Empfänger », le 20.12.
const ANTWORT = { profile: [
  { profil: "fuhrpark", konten: [{ id: "k3", name: "Testkonto Drei" }], vertretung: "chefin" },
  { profil: "unterkunft", konten: [{ id: "k4", name: "Testkonto Vier" }], vertretung: null },
  { profil: "chefin", konten: [{ id: "k5", name: "Testkonto Fünf" }], vertretung: null }],
offen: [
  { id: "f2", titel: "Fahrzeug prüfen", frist: "2026-12-19", schwere: "orange", profile: ["fuhrpark"], inhaber: [] },
  { id: "f3", titel: "Bett buchen", frist: "2026-12-20", schwere: "info", profile: ["unterkunft"], inhaber: [] }] };
afterEach(() => schalterLeserSetzen(null));

describe("première échéance en danger", () => {
  it("clé éteinte : le résultat d'hier, sans le champ", () => {
    schalterLeserSetzen(() => ({}));
    const b = bueroBild(ANTWORT, ["k3", "k4"]);
    expect(b.ersteFrist).toBe("2026-12-20"); expect("risiko" in b).toBe(false);
  });
  it("clé allumée : l'échéance la plus proche vient de « Kapazität offen », elle est dite ; « ohne Empfänger » reste", () => {
    schalterLeserSetzen(() => ({ [V2_AUDIT11_SCHALTER]: "an" }));
    const b = bueroBild(ANTWORT, ["k3", "k4"]);
    expect(b.ersteFrist).toBe("2026-12-20"); expect(b.risiko).toEqual({ frist: "2026-12-19", liste: "kapazitaet", titel: "Fahrzeug prüfen" });
    expect(bueroBild(ANTWORT, ["k4"]).risiko).toEqual({ frist: "2026-12-20", liste: "ohneEmpfaenger", titel: "Bett buchen" });
    expect("risiko" in bueroBild(ANTWORT, [])).toBe(false);   // personne ne manque : rien en danger
  });
});
