// AUDIT 10.11.2026 · ÉCRANS m10 (décision A) — la cloche de la Lohnbuchhaltung montrait des tâches de la Disposition
// (« Kritische Schicht unbesetzt — SiPO-Besetzung prüfen », « Neue Krankmeldung — Ersatz prüfen »). Filtre
// d'affichage : aucun droit retiré, l'émetteur ne change pas. ROUGE sur 9e51b34016.
import { describe, it, expect } from "vitest";
import { wirdGeliefert } from "../logic.js";
import { demoSeed } from "../repository.js";

const LOHN = { art: "dispo", drole: "lohn" };
const EL = { art: "dispo", drole: "einsatzleiter" };
const seed = demoSeed(new Date("2026-11-10T08:00:00Z"));
const id = (x) => seed.find((n) => n.id === x);

describe("Écrans m10 · la cloche de la Lohnbuchhaltung sans les tâches de la Dispo", () => {
  it("① « Kritische Schicht unbesetzt » et « Neue Krankmeldung — Ersatz prüfen » ne vont plus chez la Lohnbuchhaltung", () => {
    expect(wirdGeliefert(id("dn01"), LOHN)).toBe(false);
    expect(wirdGeliefert(id("dn03"), LOHN)).toBe(false);
  });
  it("② la Disposition les reçoit toujours", () => {
    expect(wirdGeliefert(id("dn01"), EL)).toBe(true);
    expect(wirdGeliefert(id("dn03"), EL)).toBe(true);
  });
  it("③ ce qui est adressé à la Lohnbuchhaltung reste (dispo:lohn)", () => {
    expect(wirdGeliefert(id("dn08"), LOHN)).toBe(true);
  });
});
