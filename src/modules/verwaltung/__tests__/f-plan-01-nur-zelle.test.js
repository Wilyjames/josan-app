// F-PLAN-01 (fix-plan 11.11) — l'écran envoie `nurZelle` : le magasin pose la
// case nommée sur SON type écrit, et rien d'autre (un retrait fait par un autre
// poste n'est pas ressuscité par un écran périmé). Cas inventé.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { STUFE, stufeVon, typMitStufe } from "../plansperreFunktion.js";
import { verwaltungRepository } from "../repository.js";

describe("F-PLAN-01 · nurZelle", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true); setSchreibRechteAktuell(null);
    setVerlaufAkteur({ name: "Verwaltung (fiktiv)", rolle: "Verwaltung", drole: "verwaltung" });
  });
  afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

  it("poste A retire 100, poste B (écran d'avant) règle 200 : 100 reste retiré", async () => {
    const t0 = await verwaltungRepository.dokumentTypSpeichern({ name: "Unterweisung (fiktiv)", kategorie: "schein",
      pflicht: false, voraussetzungFuerFunktionen: ["100"], warnungTage: "30, 7" });
    const setzen = (t, code, stufe) => verwaltungRepository.dokumentTypSpeichern({ ...typMitStufe(t, code, stufe),
      akteur: "Verwaltung (fiktiv)", plansperreZelle: { funktion: code, stufe, nurZelle: true } });
    await setzen(t0, "100", STUFE.AUS);      // poste A
    await setzen(t0, "200", STUFE.STRENG);   // poste B, écran pas rafraîchi
    const gelesen = (await verwaltungRepository.uebersicht()).dokumentTypen.find((x) => x.id === t0.id);
    expect(stufeVon(gelesen, "100")).toBe(STUFE.AUS);
    expect(stufeVon(gelesen, "200")).toBe(STUFE.STRENG);
    expect(gelesen).not.toHaveProperty("plansperreZelle");
  });
});
