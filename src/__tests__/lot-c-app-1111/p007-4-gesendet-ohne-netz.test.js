// P007-4 (mineur, jumeau App.jsx) — hors ligne, le toast d'un message à la Disposition disait
// « … die zuständige Stelle sieht es sofort ». Attendu : « Gespeichert ({thema}) — wird gesendet, sobald wieder Netz da ist ».
// (Le texte allemand reste à valider par le propriétaire.)
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren } from "./_app.js";
import * as themen from "../../modules/schale/mitteilung-themen.js";

const z = zeile("themenSatz(GESENDET_AN_STELLE,TOPICS[dtopic])");
const m = /toast\((.*)\);\};\s*$/.exec(z);
const text = (onLine) => ausfuehren(`return ${m[1]};`, { navigator: { onLine }, themenSatz: (v, t) => String(v).replace("{thema}", t),
  GESENDET_AN_STELLE: themen.GESENDET_AN_STELLE, GESPEICHERT_OHNE_NETZ: themen.GESPEICHERT_OHNE_NETZ, TOPICS: { allg: "Allgemein" }, dtopic: "allg" });

describe("LOT C · P007-4 — le toast d'envoi dit la vérité hors ligne", () => {
  it("hors ligne : « Gespeichert … wird gesendet, sobald wieder Netz da ist »", () => {
    expect(text(false)).toBe("Gespeichert (Allgemein) — wird gesendet, sobald wieder Netz da ist");
  });
  it("en ligne : la phrase d'avant, inchangée", () => {
    expect(text(true)).toBe("Gesendet (Allgemein) — die zuständige Stelle sieht es sofort");
  });
});
